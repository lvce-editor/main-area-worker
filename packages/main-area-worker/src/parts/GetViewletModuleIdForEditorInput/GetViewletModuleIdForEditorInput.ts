import type { EditorInput } from '../EditorInput/EditorInput.ts'
import * as ApplicationRpc from '../ApplicationRpc/ApplicationRpc.ts'
import { getViewletModuleId } from '../GetViewletModuleId/GetViewletModuleId.ts'
import * as ViewletModuleId from '../ViewletModuleId/ViewletModuleId.ts'

export const getViewletModuleIdForEditorInput = async (editorInput: EditorInput, applicationId?: string): Promise<string | undefined> => {
  switch (editorInput.type) {
    case 'binary':
      return undefined
    case 'diff-editor':
      return ViewletModuleId.DiffEditor
    case 'editor':
      return editorInput.forceText ? ViewletModuleId.EditorText : getViewletModuleId(editorInput.uri, undefined, applicationId)
    case 'extension-detail-view':
      return ViewletModuleId.ExtensionDetail
    case 'image':
    case 'video':
      return getViewletModuleId(editorInput.uri, undefined, applicationId)
    case 'process-explorer':
      return ViewletModuleId.ProcessExplorer
    case 'running-extensions':
      return ViewletModuleId.RunningExtensions
    case 'webview':
      return getViewletModuleId(editorInput.uri, editorInput.providerId, applicationId)
  }
}

interface EditorViewlet {
  readonly largeFileLimit?: number
  readonly moduleId?: string
}

export const resolveEditorViewlet = async (editorInput: EditorInput, applicationId?: string): Promise<EditorViewlet> => {
  if (editorInput.type !== 'editor' || editorInput.forceText) {
    return { moduleId: await getViewletModuleIdForEditorInput(editorInput, applicationId) }
  }
  try {
    const viewlet: string | EditorViewlet | undefined = await ApplicationRpc.invoke(applicationId, 'Layout.getModuleId', editorInput.uri, null, true)
    return typeof viewlet === 'string' ? { moduleId: viewlet } : (viewlet ?? {})
  } catch {
    return {}
  }
}
