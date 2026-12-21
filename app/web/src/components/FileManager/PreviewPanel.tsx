import { Button, Dropdown, Input, Modal, message } from 'antd'
import type { MenuProps } from 'antd'
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CopyOutlined,
  SwapOutlined,
  DownloadOutlined,
  LinkOutlined,
  SnippetsOutlined,
  DeleteOutlined,
  UndoOutlined,
  InfoCircleOutlined,
  CloseOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  MoreOutlined,
} from '@ant-design/icons'
import { theme } from 'antd'
import type { Entry } from '../../types'
import { getFileIcon, formatSize, formatDate } from '../../utils/fileUtils'
import { isInTrash, isRestorableTrashPath, originalPathFromTrash } from '../../utils/pathUtils'
import { getPreviewCategory } from '../../preview'
import PreviewContent from './PreviewContent'

interface PreviewPanelProps {
  entry: Entry
  hasPrevFile: boolean
  hasNextFile: boolean
  copyableContent: string | null
  previewSearchQuery: string
  onPreviewSearchChange: (value: string) => void
  onCopyableContent: (content: string | null) => void
  onPrevFile: () => void
  onNextFile: () => void
  onCopyClick: () => void
  onMoveClick: () => void
  onDownloadClick: () => void
  onCopyContent: () => void
  onDeleteClick: () => void
  onRestoreClick: () => void
  onClose: () => void
  previewFullscreen: boolean
  onFullscreenToggle: () => void
  bulkDownloading: boolean
}

export default function PreviewPanel({
  entry,
  hasPrevFile,
  hasNextFile,
  copyableContent,
  previewSearchQuery,
  onPreviewSearchChange,
  onCopyableContent,
  onPrevFile,
  onNextFile,
  onCopyClick,
  onMoveClick,
  onDownloadClick,
  onCopyContent,
  onDeleteClick,
  onRestoreClick,
  onClose,
  previewFullscreen,
  onFullscreenToggle,
  bulkDownloading,
}: PreviewPanelProps) {
  const { token } = theme.useToken()
  const showSearch = ['markdown', 'json', 'csv', 'html', 'text'].includes(getPreviewCategory(entry.name))
  const showFullscreen = ['image', 'video'].includes(getPreviewCategory(entry.name))
  const restoreTarget = originalPathFromTrash(entry.path)

  const showFileInfo = () => {
    Modal.info({
      title: 'File info',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 220 }}>
          <div>
            <strong>Name:</strong> {entry.name}
          </div>
          <div>
            <strong>Path:</strong>{' '}
            <span style={{ wordBreak: 'break-all' }}>{entry.path || 'Home'}</span>
          </div>
          <div>
            <strong>Size:</strong> {entry.isDir ? '—' : formatSize(entry.size ?? 0)}
          </div>
          <div>
            <strong>Modified:</strong> {formatDate(entry.modified)}
          </div>
          <div>
            <strong>Type:</strong> {entry.isDir ? 'Folder' : 'File'}
          </div>
        </div>
      ),
      okText: 'Close',
    })
  }

  const confirmDelete = () => {
    Modal.confirm({
      title: isInTrash(entry.path) ? 'Permanently delete from trash?' : 'Delete this file?',
      content: isInTrash(entry.path) ? 'This cannot be undone.' : `Delete ${entry.name}?`,
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: onDeleteClick,
    })
  }

  const actionItems: MenuProps['items'] = [
    ...(!isInTrash(entry.path)
      ? [
          {
            key: 'copy',
            icon: <CopyOutlined />,
            label: 'Copy',
            onClick: onCopyClick,
          },
          {
            key: 'move',
            icon: <SwapOutlined />,
            label: 'Move',
            onClick: onMoveClick,
          },
        ]
      : []),
    {
      key: 'download',
      icon: <DownloadOutlined />,
      label: 'Download',
      disabled: bulkDownloading,
      onClick: onDownloadClick,
    },
    {
      key: 'open-tab',
      icon: <LinkOutlined />,
      label: 'Open in new tab',
      onClick: () => {
        const url = `/preview?path=${encodeURIComponent(entry.path)}`
        const w = window.open(url, '_blank', 'noopener,noreferrer')
        if (!w) message.warning('Popup blocked. Allow popups to open in new tab.')
      },
    },
    ...(copyableContent != null
      ? [
          {
            key: 'copy-content',
            icon: <SnippetsOutlined />,
            label: 'Copy content',
            onClick: onCopyContent,
          },
        ]
      : []),
    ...(showFullscreen
      ? [
          {
            key: 'fullscreen',
            icon: previewFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />,
            label: previewFullscreen ? 'Exit fullscreen' : 'Fullscreen',
            onClick: onFullscreenToggle,
          },
        ]
      : []),
    ...(isRestorableTrashPath(entry.path)
      ? [
          {
            key: 'restore',
            icon: <UndoOutlined />,
            label: restoreTarget ? `Restore to ${restoreTarget}` : 'Restore',
            onClick: onRestoreClick,
          },
        ]
      : []),
    { type: 'divider' as const },
    {
      key: 'info',
      icon: <InfoCircleOutlined />,
      label: 'Info',
      onClick: showFileInfo,
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      danger: true,
      label: isInTrash(entry.path) ? 'Delete permanently' : 'Delete',
      onClick: confirmDelete,
    },
  ]

  return (
    <div
      style={{
        background: token.colorBgContainer,
        padding: 16,
        borderRadius: 8,
        height: '100%',
        width: '100%',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          paddingBottom: 12,
          marginBottom: 12,
          borderBottom: `1px solid ${token.colorBorder}`,
          flexShrink: 0,
          flexWrap: 'nowrap',
          minWidth: 0,
        }}
      >
        <span style={{ fontSize: 18, flexShrink: 0 }}>{getFileIcon(entry.name, token)}</span>
        <span
          style={{
            flex: 1,
            fontWeight: 600,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
          }}
          title={entry.name}
        >
          {entry.name}
        </span>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={onPrevFile}
          disabled={!hasPrevFile}
          title="Previous file"
          style={{ flexShrink: 0 }}
        />
        <Button
          type="text"
          icon={<ArrowRightOutlined />}
          onClick={onNextFile}
          disabled={!hasNextFile}
          title="Next file"
          style={{ flexShrink: 0 }}
        />
        <Dropdown menu={{ items: actionItems }} trigger={['click']} placement="bottomRight">
          <Button
            type="text"
            icon={<MoreOutlined />}
            title="Actions"
            aria-label="Actions"
            style={{ flexShrink: 0 }}
          />
        </Dropdown>
        <Button
          type="text"
          icon={<CloseOutlined />}
          onClick={onClose}
          title="Close preview"
          style={{ flexShrink: 0 }}
        />
      </div>
      {showSearch && (
        <div style={{ flexShrink: 0, marginBottom: 8 }}>
          <Input.Search
            placeholder="Search in file..."
            value={previewSearchQuery}
            onChange={(e) => onPreviewSearchChange(e.target.value)}
            allowClear
            size="small"
            style={{ maxWidth: 240 }}
          />
        </div>
      )}
      <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
        <PreviewContent entry={entry} onCopyableContent={onCopyableContent} searchQuery={previewSearchQuery} />
      </div>
    </div>
  )
}
