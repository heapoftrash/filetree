package config

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"golang.org/x/crypto/bcrypt"
	"gopkg.in/yaml.v3"
)

func unsetBootstrapEnv(t *testing.T) {
	t.Helper()
	for _, k := range []string{
		"AUTO_BOOTSTRAP_ADMIN",
		"LOCAL_AUTH_ENABLED",
		"DEFAULT_ADMIN_USERNAME",
		"DEFAULT_ADMIN_PASSWORD",
		"GOOGLE_CLIENT_ID",
		"GOOGLE_CLIENT_SECRET",
		"GITHUB_CLIENT_ID",
		"GITHUB_CLIENT_SECRET",
		"CONFIG_FILE",
	} {
		t.Setenv(k, "")
		_ = os.Unsetenv(k)
	}
}

func TestBootstrapUsers_EmptyAuthCreatesAdmin(t *testing.T) {
	unsetBootstrapEnv(t)
	cfg, err := Load("")
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if err := BootstrapUsers(cfg); err != nil {
		t.Fatalf("BootstrapUsers: %v", err)
	}
	if !cfg.Auth.LocalAuthEnabled {
		t.Fatal("expected LocalAuthEnabled")
	}
	if cfg.Users.DefaultAdmin == nil {
		t.Fatal("expected DefaultAdmin")
	}
	if cfg.Users.DefaultAdmin.Username != "admin" {
		t.Fatalf("username = %q, want admin", cfg.Users.DefaultAdmin.Username)
	}
	if !isBcryptHash(cfg.Users.DefaultAdmin.Password) {
		t.Fatal("expected bcrypt hash in memory")
	}
}

func TestBootstrapUsers_OptOut(t *testing.T) {
	unsetBootstrapEnv(t)
	t.Setenv("AUTO_BOOTSTRAP_ADMIN", "false")
	cfg, err := Load("")
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if err := BootstrapUsers(cfg); err != nil {
		t.Fatalf("BootstrapUsers: %v", err)
	}
	if cfg.Auth.LocalAuthEnabled {
		t.Fatal("expected LocalAuthEnabled false when opted out")
	}
	if cfg.Users.DefaultAdmin != nil {
		t.Fatal("expected no DefaultAdmin when opted out")
	}
}

func TestBootstrapUsers_EnvLocalAdminWithoutFile(t *testing.T) {
	unsetBootstrapEnv(t)
	t.Setenv("LOCAL_AUTH_ENABLED", "true")
	t.Setenv("DEFAULT_ADMIN_USERNAME", "ops")
	t.Setenv("DEFAULT_ADMIN_PASSWORD", "s3cret-pass")
	cfg, err := Load("")
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if !cfg.Auth.LocalAuthEnabled {
		t.Fatal("expected LocalAuthEnabled from env")
	}
	if cfg.Users.DefaultAdmin == nil || cfg.Users.DefaultAdmin.Username != "ops" {
		t.Fatalf("DefaultAdmin = %+v", cfg.Users.DefaultAdmin)
	}
	if err := BootstrapUsers(cfg); err != nil {
		t.Fatalf("BootstrapUsers: %v", err)
	}
	if err := bcrypt.CompareHashAndPassword([]byte(cfg.Users.DefaultAdmin.Password), []byte("s3cret-pass")); err != nil {
		t.Fatalf("password hash mismatch: %v", err)
	}
}

func TestBootstrapUsers_WritableConfigRoundTrip(t *testing.T) {
	unsetBootstrapEnv(t)
	dir := t.TempDir()
	path := filepath.Join(dir, "config.yaml")
	if err := os.WriteFile(path, []byte("server:\n  root_path: ./data\n"), 0600); err != nil {
		t.Fatalf("write: %v", err)
	}
	cfg, err := Load(path)
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if err := BootstrapUsers(cfg); err != nil {
		t.Fatalf("BootstrapUsers: %v", err)
	}
	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("read: %v", err)
	}
	var written Config
	if err := yaml.Unmarshal(data, &written); err != nil {
		t.Fatalf("unmarshal: %v", err)
	}
	if !written.Auth.LocalAuthEnabled {
		t.Fatal("expected local_auth_enabled written")
	}
	if written.Users.DefaultAdmin == nil || !isBcryptHash(written.Users.DefaultAdmin.Password) {
		t.Fatalf("expected hashed default_admin in file, got %+v", written.Users.DefaultAdmin)
	}
	if strings.Contains(string(data), "password: admin") || !strings.Contains(string(data), "$2") {
		t.Fatalf("file should contain bcrypt hash, not plaintext:\n%s", data)
	}
}

func TestBootstrapUsers_OAuthUnchanged(t *testing.T) {
	unsetBootstrapEnv(t)
	t.Setenv("GOOGLE_CLIENT_ID", "google-client")
	cfg, err := Load("")
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if !OAuthProviderActive(cfg) {
		t.Fatal("expected OAuth active")
	}
	if err := BootstrapUsers(cfg); err != nil {
		t.Fatalf("BootstrapUsers: %v", err)
	}
	if cfg.Auth.LocalAuthEnabled {
		t.Fatal("should not enable local auth when OAuth is active")
	}
	if cfg.Users.DefaultAdmin != nil {
		t.Fatal("should not create default admin when OAuth is active")
	}
}

func TestBootstrapUsers_ExistingUsersUnchanged(t *testing.T) {
	unsetBootstrapEnv(t)
	dir := t.TempDir()
	path := filepath.Join(dir, "config.yaml")
	content := `
auth:
  local_auth_enabled: true
users:
  default_admin:
    username: existing
    password: already-set
`
	if err := os.WriteFile(path, []byte(content), 0600); err != nil {
		t.Fatalf("write: %v", err)
	}
	cfg, err := Load(path)
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if err := BootstrapUsers(cfg); err != nil {
		t.Fatalf("BootstrapUsers: %v", err)
	}
	if cfg.Users.DefaultAdmin.Username != "existing" {
		t.Fatalf("username = %q", cfg.Users.DefaultAdmin.Username)
	}
	if err := bcrypt.CompareHashAndPassword([]byte(cfg.Users.DefaultAdmin.Password), []byte("already-set")); err != nil {
		t.Fatalf("existing password should be hashed, not replaced: %v", err)
	}
}
