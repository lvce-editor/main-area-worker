import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { WorkspaceChanges, WorkspaceRefresh } from '../WorkspaceChanges/WorkspaceChanges.ts'
import * as ClosedTabsStorage from '../ClosedTabsStorage/ClosedTabsStorage.ts'
import { closeTabWithViewlet } from '../CloseTabWithViewlet/CloseTabWithViewlet.ts'
import { convertDiffTabToEditor, getUnchangedDiffTabs } from '../ConvertUnchangedDiffTabs/ConvertUnchangedDiffTabs.ts'
import { getDiffEditorUris } from '../GetDiffEditorUris/GetDiffEditorUris.ts'
import { handleUriChange } from '../HandleUriChange/HandleUriChange.ts'

const filePrefix = 'file://'

// File system events can use encoded file uris (for example after a git discard),
// while tabs often use plain paths.
const toComparableUri = (uri: string): string => {
  if (!uri.startsWith(filePrefix)) {
    return uri
  }
  const path = uri.slice(filePrefix.length)
  try {
    return decodeURIComponent(path)
  } catch {
    return path
  }
}

const getEditorInputUris = (editorInput: EditorInput | undefined): readonly string[] => {
  const diffUris = getDiffEditorUris(editorInput)
  if (diffUris) {
    return diffUris
  }
  switch (editorInput?.type) {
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
    uris.some((editorUri) => changedUris.has(toComparableUri(editorUri))) ||
    (uri && uris.length === 0 && changedUris.has(toComparableUri(uri)))
  ) {
    return editorUid
  }
  return undefined
}

const reloadChangedEditors = async (
  state: MainAreaState,
  changed: readonly string[],
  reloadAll: boolean,
  skippedEditorUids: ReadonlySet<number>,
): Promise<void> => {
  if (!reloadAll && changed.length === 0) {
    return
  }
  const changedUris = new Set(changed.map(toComparableUri))
  const editorUids = new Set<number>()
  for (const group of state.layout.groups) {
    for (const tab of group.tabs) {
      const editorUid = getChangedEditorUid(tab.editorUid, tab.editorInput, tab.uri, changedUris, reloadAll)
      if (editorUid !== undefined && !skippedEditorUids.has(editorUid)) {
        editorUids.add(editorUid)
      }
    }
  }
  await Promise.allSettled(Array.from(editorUids, (editorUid) => RendererWorker.invoke('Viewlet.reload', editorUid)))
}

const getChanges = (refresh: WorkspaceRefresh): WorkspaceChanges => {
  return Array.isArray(refresh) ? { deleted: refresh } : (refresh as WorkspaceChanges)
}

const refreshWorkspace = async (state: MainAreaState, refresh: WorkspaceRefresh, skippedEditorUids: ReadonlySet<number>): Promise<MainAreaState> => {
  const changes = getChanges(refresh)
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
  await reloadChangedEditors(newState, changed, reloadAll, skippedEditorUids)
  return newState
}

export const handleWorkspaceRefresh = async (state: MainAreaState, refresh: WorkspaceRefresh = {}): Promise<MainAreaState> => {
  return refreshWorkspace(state, refresh, new Set())
}

export const handleWorkspaceRefreshWithContext = async (
  context: AsyncCommandContext<MainAreaState>,
  refresh: WorkspaceRefresh = {},
): Promise<void> => {
  const initialState = context.getState()
  const changes = getChanges(refresh)
  const { changed = [] } = changes
  const changedUris = new Set(changed.map(toComparableUri))
  const reloadAll = changes.reloadAll === true
  // A source control diff whose file matches the original content again, for example
  // after discarding the changes, has no changes left to show. Show a normal editor instead.
  const unchangedDiffTabs = await getUnchangedDiffTabs(initialState, (uri) => reloadAll || changedUris.has(toComparableUri(uri)))
  const skippedEditorUids = new Set(unchangedDiffTabs.map((item) => item.editorUid).filter((editorUid) => editorUid !== -1))
  const state = context.getState()
  const newState = await refreshWorkspace(state, refresh, skippedEditorUids)
  if (newState !== state) {
    await context.updateState(() => newState)
  }
  for (const item of unchangedDiffTabs) {
    await convertDiffTabToEditor(context, item)
  }
}
