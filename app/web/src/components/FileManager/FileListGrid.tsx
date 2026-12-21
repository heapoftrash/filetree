import { Card } from 'antd'
import { FolderOutlined } from '@ant-design/icons'
import type { Entry } from '../../types'
import { getFileIcon, formatSize } from '../../utils/fileUtils'
import { listDisplayName } from '../../utils/pathUtils'
import { getPreviewCategory } from '../../preview'
import type { GlobalToken } from 'antd/es/theme'
import FileEntryContextMenu, { type FileEntryContextActions } from './FileEntryContextMenu'
import GridImageThumb from './GridImageThumb'
import EmptyFolderDropZone from './EmptyFolderDropZone'

interface FileListGridProps {
  entries: Entry[]
  searchQuery: string
  selectedRowKeys: React.Key[]
  previewPath: string | null
  token: GlobalToken
  listParentPath: string
  onNavigate: (path: string) => void
  onOpenPreview: (record: Entry) => void
  onSelectionChange: (keys: React.Key[]) => void
  onDragStart: (e: React.DragEvent, record: Entry) => void
  contextActions?: Omit<FileEntryContextActions, 'onOpen'>
  onUpload?: (file: File) => boolean | Promise<boolean>
  activeDropPath?: string | null
}

export default function FileListGrid({
  entries,
  searchQuery,
  selectedRowKeys,
  previewPath,
  token,
  listParentPath,
  onNavigate,
  onOpenPreview,
  onSelectionChange,
  onDragStart,
  contextActions,
  onUpload,
  activeDropPath,
}: FileListGridProps) {
  if (entries.length === 0) {
    return (
      <div style={{ width: '100%' }}>
        <EmptyFolderDropZone
          searchQuery={searchQuery}
          onUpload={onUpload}
          isActiveDropTarget={activeDropPath === listParentPath}
        />
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {entries.map((record) => {
        const label = listDisplayName(record, listParentPath)
        const isDropTarget = activeDropPath === record.path
        const isSelected =
          selectedRowKeys.includes(record.path) || previewPath === record.path || isDropTarget
        const card = (
        <Card
          key={record.path}
          size="small"
          hoverable
          draggable
          {...(record.isDir ? { 'data-drop-path': record.path } : {})}
          style={{
            flex: '1 1 140px',
            minWidth: 140,
            maxWidth: 220,
            cursor: 'pointer',
            textAlign: 'center',
            ...(isSelected
              ? { borderColor: token.colorPrimary, borderWidth: 2, backgroundColor: token.colorPrimaryBg }
              : {}),
          }}
          onDragStart={(e) => onDragStart(e, record)}
          onClick={(e) => {
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault()
              onSelectionChange(
                selectedRowKeys.includes(record.path)
                  ? selectedRowKeys.filter((k) => k !== record.path)
                  : [...selectedRowKeys, record.path]
              )
            } else {
              if (record.isDir) onNavigate(`/files/${record.path}`)
              else onOpenPreview(record)
            }
          }}
          onDoubleClick={() => record.isDir && onNavigate(`/files/${record.path}`)}
        >
          {!record.isDir && getPreviewCategory(record.name) === 'image' ? (
            <GridImageThumb path={record.path} token={token} />
          ) : (
            <div style={{ fontSize: 36, marginBottom: 8 }}>
              {record.isDir ? (
                <FolderOutlined style={{ color: token.colorWarning }} />
              ) : (
                getFileIcon(record.name, token)
              )}
            </div>
          )}
          <div
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: 12,
            }}
          >
            <span title={record.name !== label ? record.name : undefined}>{label}</span>
          </div>
          {!record.isDir && (
            <div style={{ fontSize: 11, color: token.colorTextTertiary, marginTop: 4 }}>
              {formatSize(record.size ?? 0)}
            </div>
          )}
        </Card>
        )
        if (!contextActions) return card
        return (
          <FileEntryContextMenu
            key={record.path}
            record={record}
            onOpen={(r) => (r.isDir ? onNavigate(`/files/${r.path}`) : onOpenPreview(r))}
            {...contextActions}
          >
            {card}
          </FileEntryContextMenu>
        )
      })}
    </div>
  )
}
