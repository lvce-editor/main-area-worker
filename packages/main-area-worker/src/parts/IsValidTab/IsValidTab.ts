import type { Tab } from '../MainAreaState/MainAreaState.ts'

export const isValidTab = (value: unknown): value is Tab => {
  if (!value || typeof value !== 'object') {
    return false
  }
  const tab = value as Partial<Tab>
  return (
    typeof tab.id === 'number' &&
    typeof tab.title === 'string' &&
    typeof tab.isDirty === 'boolean' &&
    typeof tab.isPreview === 'boolean' &&
    typeof tab.editorUid === 'number' &&
    typeof tab.icon === 'string' &&
    (tab.customIcon === undefined || typeof tab.customIcon === 'string') &&
    (tab.editorInput === undefined ||
      ['binary', 'diff-editor', 'editor', 'extension-detail-view', 'image', 'process-explorer', 'running-extensions', 'video', 'webview'].includes(
        tab.editorInput?.type ?? '',
      ))
  )
}
