import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { WorkspaceChanges, WorkspaceRefresh } from '../WorkspaceChanges/WorkspaceChanges.ts'
import * as ClosedTabsStorage from '../ClosedTabsStorage/ClosedTabsStorage.ts'
import { closeTabWithViewlet } from '../CloseTabWithViewlet/CloseTabWithViewlet.ts'
import { handleUriChange } from '../HandleUriChange/HandleUriChange.ts'

const getEditorInputUris = (editorInput: EditorInput | undefined): readonly string[] => {
  switch (editorInput?.type) {
    case 'diff-editor':
      return [editorInput.uriLeft, editorInput.uriRight]
    case 'editor':
    case 'image':
    case 'video':
    case 'webview':
      return [editorInput.uri]
    default:
      return []
  }
}

const getChangedEditorUid = (
  editorUid: number,
  editorInput: EditorInput | undefined,
  uri: string | undefined,
  changedUris: Set<string>,
  reloadAll: boolean,
) => {
  if (editorUid === -1) {
    return undefined
  }
  const uris = getEditorInputUris(editorInput)
  if (
    (reloadAll && (uri || uris.length > 0)) ||
    uris.some((editorUri) => changedUris.has(editorUri)) ||
    (uri && uris.length === 0 && changedUris.has(uri))
  ) {
    return editorUid
  }
  return undefined
}

const reloadChangedEditors = async (state: MainAreaState, changed: readonly string[], reloadAll: boolean): Promise<void> => {
  if (!reloadAll && changed.length === 0) {
    return
  }
  const changedUris = new Set(changed)
  const editorUids = new Set<number>()
  for (const group of state.layout.groups) {
    for (const tab of group.tabs) {
      const editorUid = getChangedEditorUid(tab.editorUid, tab.editorInput, tab.uri, changedUris, reloadAll)
      if (editorUid !== undefined) {
        editorUids.add(editorUid)
      }
    }
  }
  await Promise.allSettled(Array.from(editorUids, (editorUid) => RendererWorker.invoke('Viewlet.reload', editorUid)))
}

export const handleWorkspaceRefresh = async (state: MainAreaState, refresh: WorkspaceRefresh = {}): Promise<MainAreaState> => {
  const changes: WorkspaceChanges = Array.isArray(refresh) ? { deleted: refresh } : (refresh as WorkspaceChanges)
  const { changed = [], deleted = [], renamed = [] } = changes
  const reloadAll = changes.reloadAll === true
  let newState = state
  for (const [oldUri, newUri] of renamed) {
    newState = await handleUriChange(newState, oldUri, newUri)
  }
  const deletedUris = new Set(deleted)
  for (const group of newState.layout.groups) {
    for (const tab of group.tabs) {
      if (tab.editorInput?.type === 'editor' && deletedUris.has(tab.editorInput.uri)) {
        newState = await closeTabWithViewlet(newState, group.id, tab.id)
      }
    }
  }
  // Closing the deleted tabs above records them as closed tabs. Remove them, and earlier
  // entries for the deleted files, so that restoring a closed tab cannot reopen a missing file.
  // Closed tab storage operations are serialized, so this runs after those additions and before
  // any later restore, without delaying the file operation on cache storage.
  void ClosedTabsStorage.removeUris(state.uid, deleted)
  await reloadChangedEditors(newState, changed, reloadAll)
  return newState
}

export const handleWorkspaceRefreshWithContext = async (
  context: AsyncCommandContext<MainAreaState>,
  refresh: WorkspaceRefresh = {},
): Promise<void> => {
  const state = context.getState()
  const newState = await handleWorkspaceRefresh(state, refresh)
  if (newState !== state) {
    await context.updateState(() => newState)
  }
}
