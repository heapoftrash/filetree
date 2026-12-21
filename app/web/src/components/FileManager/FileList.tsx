import { Spin } from 'antd'
import { theme } from 'antd'
import type { Entry } from '../../types'
import FileListTable from './FileListTable'
import FileListGrid from './FileListGrid'

interface FileListProps {
  entries: Entry[]
  loading: boolean
  viewMode: 'list' | 'grid'
  sortField?: string
  sortOrder: 'ascend' | 'descend' | null
  onSortChange: (field: string | undefined, order: 'ascend' | 'descend' | null) => void
  selectedRowKeys: React.Key[]
  onSelectionChange: (keys: React.Key[]) => void
  previewPath: string | null
  searchQuery: string
  onNavigate: (path: string) => void
  onOpenPreview: (record: Entry) => void
  onRename: (record: Entry) => void
  onDelete: (path: string) => void
  onRestore?: (path: string) => void
  onCopySignedLink?: (path: string) => void
  onCopyPath?: (path: string) => void
  onDownload?: (path: string) => void
  onStartCopy?: (record: Entry) => void
  onStartMove?: (record: Entry) => void
  onDragStart: (e: React.DragEvent, record: Entry) => void
  onUpload?: (file: File) => boolean | Promise<boolean>
  listParentPath: string
  activeDropPath?: string | null
}

export default function FileList({
  entries,
  loading,
  viewMode,
  sortField,
  sortOrder,
  onSortChange,
  selectedRowKeys,
  onSelectionChange,
  previewPath,
  searchQuery,
  onNavigate,
  onOpenPreview,
  onRename,
  onDelete,
  onRestore,
  onCopySignedLink,
  onCopyPath,
  onDownload,
  onStartCopy,
  onStartMove,
  onDragStart,
  onUpload,
  listParentPath,
  activeDropPath,
}: FileListProps) {
  const { token } = theme.useToken()

  const contextActions = {
    onRename,
    onDelete,
    onRestore,
    onCopySignedLink,
    onCopyPath,
    onDownload,
    onStartCopy,
    onStartMove,
  }

  return (
    <Spin spinning={loading}>
      {viewMode === 'list' ? (
        <FileListTable
          entries={entries}
          loading={false}
          sortField={sortField}
          sortOrder={sortOrder}
          onSortChange={onSortChange}
          selectedRowKeys={selectedRowKeys}
          onSelectionChange={onSelectionChange}
          previewPath={previewPath}
          searchQuery={searchQuery}
          token={token}
          onNavigate={onNavigate}
          onOpenPreview={onOpenPreview}
          onRename={onRename}
          onDelete={onDelete}
          onRestore={onRestore}
          onCopySignedLink={onCopySignedLink}
          contextActions={contextActions}
          onUpload={onUpload}
          listParentPath={listParentPath}
          activeDropPath={activeDropPath}
        />
      ) : (
        <FileListGrid
          entries={entries}
          searchQuery={searchQuery}
          selectedRowKeys={selectedRowKeys}
          previewPath={previewPath}
          token={token}
          listParentPath={listParentPath}
          onNavigate={onNavigate}
          onOpenPreview={onOpenPreview}
          onSelectionChange={onSelectionChange}
          onDragStart={onDragStart}
          contextActions={contextActions}
          onUpload={onUpload}
          activeDropPath={activeDropPath}
        />
      )}
    </Spin>
  )
}
