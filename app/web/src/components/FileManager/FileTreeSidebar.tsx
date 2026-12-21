import { useEffect, useState } from 'react'
import { Button, Layout, Tag, Tree } from 'antd'
import { HomeOutlined, DeleteOutlined, MinusCircleOutlined, PlusCircleOutlined, ClockCircleOutlined } from '@ant-design/icons'
import type { DataNode } from 'antd/es/tree'
import { theme } from 'antd'
import SidebarVersionFooter from './SidebarVersionFooter'
import { isFileDrag, resolveDropPath, setDropEffectForDrag } from '../../utils/dragUtils'
import {
  clearRecentFolders,
  loadRecentFolders,
  pushRecentFolder,
  recentFolderLabel,
} from '../../utils/recentFolders'

const { Sider } = Layout

function getAllKeys(nodes: DataNode[]): React.Key[] {
  const keys: React.Key[] = []
  for (const n of nodes) {
    if (n.key != null) keys.push(n.key)
    if (n.children?.length) keys.push(...getAllKeys(n.children as DataNode[]))
  }
  return keys
}

interface FileTreeSidebarProps {
  treeData: DataNode[]
  trashTreeData: DataNode[]
  trashTreeHydrated: boolean
  onTreeLoadData: (node: DataNode) => Promise<void>
  onTreeSelect: (keys: React.Key[]) => void
  currentPath: string
  onDrop: (e: React.DragEvent, targetPath: string) => void
  activeDropPath?: string | null
  onActiveDropPathChange?: (path: string | null, isUpload?: boolean) => void
}

export default function FileTreeSidebar({
  treeData,
  trashTreeData,
  trashTreeHydrated,
  onTreeLoadData,
  onTreeSelect,
  currentPath,
  onDrop,
  activeDropPath,
  onActiveDropPathChange,
}: FileTreeSidebarProps) {
  const { token } = theme.useToken()
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])
  const [recent, setRecent] = useState<string[]>(() => loadRecentFolders())

  useEffect(() => {
    setRecent(pushRecentFolder(currentPath))
  }, [currentPath])

  useEffect(() => {
    if (!currentPath) {
      setExpandedKeys([''])
      return
    }
    const parts = currentPath.split('/').filter(Boolean)
    const ancestors: string[] = []
    for (let i = 0; i < parts.length; i++) {
      ancestors.push(parts.slice(0, i + 1).join('/'))
    }
    setExpandedKeys((prev) => {
      const next = new Set(prev)
      next.add('')
      ancestors.forEach((a) => next.add(a))
      return Array.from(next)
    })
  }, [currentPath])

  const wrapWithDropTarget = (key: string, title: React.ReactNode) => (
    <span
      data-drop-path={key}
      style={
        activeDropPath === key
          ? {
              background: token.colorPrimaryBg,
              color: token.colorPrimary,
              borderRadius: 4,
              padding: '0 4px',
              display: 'inline-block',
            }
          : undefined
      }
    >
      {title}
    </span>
  )

  const wrapTreeData = (nodes: DataNode[]): DataNode[] =>
    nodes.map((n) => ({
      ...n,
      title: wrapWithDropTarget(String(n.key ?? ''), n.title as React.ReactNode),
      children: n.children ? wrapTreeData(n.children as DataNode[]) : undefined,
    }))

  const homeRoot: DataNode = {
    key: '',
    title: wrapWithDropTarget('', 'Home'),
    icon: <HomeOutlined />,
    isLeaf: treeData.length === 0,
    children: treeData.length ? wrapTreeData(treeData) : undefined,
  }

  const trashRoot: DataNode = {
    key: '.trash',
    title: wrapWithDropTarget(
      '.trash',
      <span style={{ color: token.colorWarning }}>Trash</span>,
    ),
    icon: <DeleteOutlined style={{ color: token.colorWarning }} />,
    isLeaf: trashTreeHydrated && trashTreeData.length === 0,
    children: !trashTreeHydrated
      ? undefined
      : trashTreeData.length
        ? wrapTreeData(trashTreeData)
        : [],
  }

  const homeTreeData = [homeRoot]
  const trashTreeNodes = [trashRoot]

  const handleExpandAll = () =>
    setExpandedKeys([...getAllKeys(homeTreeData), ...getAllKeys(trashTreeNodes)])

  const handleCollapseAll = () => setExpandedKeys([])

  const selectedKeys = currentPath ? [currentPath] : ['']

  const treeShared = {
    showIcon: true as const,
    blockNode: true as const,
    expandedKeys,
    onExpand: (keys: React.Key[]) => setExpandedKeys(keys),
    onSelect: onTreeSelect,
    selectedKeys,
  }

  return (
    <Sider
      width={220}
      style={{
        background: token.colorBgContainer,
        alignSelf: 'stretch',
        overflow: 'hidden',
        height: '100%',
      }}
    >
      {/* ant-layout-sider-children is not a flex column; inner wrapper pins footer to the bottom */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: 0,
          overflow: 'hidden',
          padding: 8,
        }}
      >
        <div
          style={{ flex: 1, minHeight: 0, overflow: 'auto' }}
          onDragOver={(e) => {
            e.preventDefault()
            setDropEffectForDrag(e.dataTransfer)
            onActiveDropPathChange?.(resolveDropPath(e, currentPath), isFileDrag(e.dataTransfer))
          }}
          onDrop={(e) => {
            const targetPath = resolveDropPath(e, currentPath)
            onActiveDropPathChange?.(null)
            onDrop(e, targetPath)
          }}
        >
          {recent.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                  fontSize: 11,
                  color: token.colorTextSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                <span>
                  <ClockCircleOutlined style={{ marginRight: 4 }} />
                  Recent
                </span>
                <Button
                  type="link"
                  size="small"
                  style={{ padding: 0, height: 'auto', fontSize: 11 }}
                  onClick={() => {
                    clearRecentFolders()
                    setRecent([])
                  }}
                >
                  Clear
                </Button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {recent.map((path) => (
                  <a
                    key={path || 'home'}
                    href="#"
                    title={path || 'Home'}
                    onClick={(e) => {
                      e.preventDefault()
                      onTreeSelect([path])
                    }}
                    style={{
                      fontSize: 12,
                      padding: '2px 4px',
                      borderRadius: 4,
                      color: path === currentPath ? token.colorPrimary : token.colorText,
                      background: path === currentPath ? token.colorPrimaryBg : 'transparent',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {recentFolderLabel(path)}
                  </a>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <Tag
              color="blue"
              icon={<PlusCircleOutlined />}
              onClick={handleExpandAll}
              style={{
                cursor: 'pointer',
                margin: 0,
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1'
              }}
            >
              Expand
            </Tag>
            <Tag
              color="blue"
              icon={<MinusCircleOutlined />}
              onClick={handleCollapseAll}
              style={{
                cursor: 'pointer',
                margin: 0,
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1'
              }}
            >
              Collapse
            </Tag>
          </div>
          <Tree
            {...treeShared}
            treeData={homeTreeData}
            loadData={(node) => {
              if ((node.key as string) === '') return Promise.resolve()
              return onTreeLoadData(node)
            }}
            style={{ marginTop: 8 }}
          />
          <Tree
            {...treeShared}
            treeData={trashTreeNodes}
            loadData={(node) => onTreeLoadData(node)}
            style={{ marginTop: 12 }}
          />
        </div>
        <SidebarVersionFooter />
      </div>
    </Sider>
  )
}
