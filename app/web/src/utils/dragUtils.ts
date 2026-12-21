/** True when the drag payload includes OS files (not in-app move/copy JSON). */
export function isFileDrag(dataTransfer: DataTransfer): boolean {
  return Array.from(dataTransfer.types).includes('Files')
}

/** Prefer copy for OS file drops; move for in-app entry drags. */
export function setDropEffectForDrag(dataTransfer: DataTransfer): void {
  dataTransfer.dropEffect = isFileDrag(dataTransfer) ? 'copy' : 'move'
}

type DropPathEvent = {
  target: EventTarget | null
  currentTarget: EventTarget
  clientX: number
  clientY: number
}

/**
 * Resolve the drop folder: nearest `[data-drop-path]` under the event target
 * (or under the pointer), otherwise `currentPath` (pane / empty space).
 */
export function resolveDropPath(e: DropPathEvent, currentPath: string): string {
  const el = e.target as HTMLElement | null
  if (el && el !== e.currentTarget && typeof el.closest === 'function') {
    const closest = el.closest('[data-drop-path]') as HTMLElement | null
    if (closest) {
      return closest.getAttribute('data-drop-path') ?? currentPath
    }
  }
  if (typeof document !== 'undefined') {
    const hit = document
      .elementsFromPoint(e.clientX, e.clientY)
      .find(
        (node): node is HTMLElement =>
          node instanceof HTMLElement && node.hasAttribute('data-drop-path')
      )
    if (hit) {
      return hit.getAttribute('data-drop-path') ?? currentPath
    }
  }
  return currentPath
}
