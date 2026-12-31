import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import * as ApplicationRpc from '../ApplicationRpc/ApplicationRpc.ts'
import { createViewlet } from '../CreateViewlet/CreateViewlet.ts'
import { disposeEditors } from '../DisposeEditors/DisposeEditors.ts'
import { findTabById } from '../FindTabById/FindTabById.ts'
import { getDiffEditorUris } from '../GetDiffEditorUris/GetDiffEditorUris.ts'
import { getViewletModuleIdForEditorInput } from '../GetViewletModuleIdForEditorInput/GetViewletModuleIdForEditorInput.ts'
import * as PathDisplay from '../PathDisplay/PathDisplay.ts'
import { getSelectedTabBounds } from '../SelectTab/GetSelectedTabBounds/GetSelectedTabBounds.ts'
import { isSourceControlUri, parseSourceControlUri } from '../SourceControlDiffUri/SourceControlDiffUri.ts'
import { toFileUri } from '../ToFileUri/ToFileUri.ts'
import { updateTab } from '../UpdateTab/UpdateTab.ts'
import { getUriTitle } from '../UpdateTabUriTitles/UpdateTabUriTitles.ts'
import * as ViewletLifecycle from '../ViewletLifecycle/ViewletLifecycle.ts'

const dataPrefix = 'data://'
const headRef = 'HEAD'

export interface UnchangedDiffTab {
  readonly editorInput: EditorInput
  readonly editorUid: number
  readonly tabId: number
  readonly uri: string
}

interface DiffTabCandidate extends UnchangedDiffTab {
  readonly uriBefore: string
}

const readFile = async (applicationId: string | undefined, uri: string): Promise<string | undefined> => {
  try {
    const content = await ApplicationRpc.invoke(applicationId, 'FileSystem.readFile', uri)
    return typeof content === 'string' ? content : undefined
  } catch {
    return undefined
  }
}

const readSourceControlFileBefore = async (applicationId: string | undefined, uri: string): Promise<string | undefined> => {
  const { file, providerId, ref } = parseSourceControlUri(uri)
  if (!providerId || !file || ref !== headRef) {
    return undefined
  }
  try {
    const content = await ApplicationRpc.invoke(applicationId, 'ExtensionHostSourceControl.getFileBefore', providerId, file)
    return typeof content === 'string' ? content : undefined
  } catch {
    return undefined
  }
}

// The original content is either embedded in a data uri or the HEAD version named by a source control uri.
const readContentBefore = (applicationId: string | undefined, uriBefore: string): Promise<string | undefined> => {
  if (uriBefore.startsWith(dataPrefix)) {
    return Promise.resolve(uriBefore.slice(dataPrefix.length))
  }
  return readSourceControlFileBefore(applicationId, uriBefore)
}

const isSourceControlSnapshot = (uri: string): boolean => {
  return uri.startsWith(dataPrefix) || isSourceControlUri(uri)
}

const getCandidates = (state: MainAreaState, isChanged: (uri: string) => boolean): readonly DiffTabCandidate[] => {
  const candidates: DiffTabCandidate[] = []
  for (const group of state.layout.groups) {
    for (const tab of group.tabs) {
      const uris = getDiffEditorUris(tab.editorInput)
      if (!uris || tab.isDirty || !tab.editorInput) {
        continue
      }
      const [uriLeft, uriRight] = uris
      // Only source control diffs compare an original version with a file. Comparisons of
      // two files keep showing the diff even when both files have the same content.
      if (!uriRight || !isSourceControlSnapshot(uriLeft) || isSourceControlSnapshot(uriRight) || !isChanged(uriRight)) {
        continue
      }
      candidates.push({
        editorInput: tab.editorInput,
        editorUid: tab.editorUid,
        tabId: tab.id,
        uri: toFileUri(uriRight),
        uriBefore: uriLeft,
      })
    }
  }
  return candidates
}

// Finds source control diff tabs whose changed working tree file again matches
// the original content, for example after discarding the changes.
export const getUnchangedDiffTabs = async (state: MainAreaState, isChanged: (uri: string) => boolean): Promise<readonly UnchangedDiffTab[]> => {
  const candidates = getCandidates(state, isChanged)
  if (candidates.length === 0) {
    return []
  }
  const { applicationId } = state
  const [contents, contentsBefore] = await Promise.all([
    Promise.all(candidates.map((candidate) => readFile(applicationId, candidate.uri))),
    Promise.all(candidates.map((candidate) => readContentBefore(applicationId, candidate.uriBefore))),
  ])
  return candidates
    .filter((candidate, index) => contents[index] !== undefined && contents[index] === contentsBefore[index])
    .map(({ editorInput, editorUid, tabId, uri }) => ({ editorInput, editorUid, tabId, uri }))
}

const isSameTab = (state: MainAreaState, item: UnchangedDiffTab): boolean => {
  const found = findTabById(state, item.tabId)
  return Boolean(found && found.tab.editorUid === item.editorUid && found.tab.editorInput === item.editorInput && !found.tab.isDirty)
}

// Replaces the diff view of a tab with a normal editor for the working tree file.
export const convertDiffTabToEditor = async (context: AsyncCommandContext<MainAreaState>, item: UnchangedDiffTab): Promise<void> => {
  if (!isSameTab(context.getState(), item)) {
    return
  }
  const editorInput: EditorInput = {
    type: 'editor',
    uri: item.uri,
  }
  const hasViewlet = item.editorUid !== -1
  const viewletModuleId = hasViewlet ? await getViewletModuleIdForEditorInput(editorInput, context.getState().applicationId) : undefined
  const latestState = context.getState()
  if ((hasViewlet && !viewletModuleId) || !isSameTab(latestState, item)) {
    return
  }
  const { applicationId, fileIconCache, homeDirUri = '' } = latestState
  const found = findTabById(latestState, item.tabId)
  if (!found) {
    return
  }
  const { groupId, tab } = found
  const resetState = updateTab(latestState, item.tabId, {
    customIcon: undefined,
    editorInput,
    editorUid: -1,
    errorMessage: undefined,
    fileSize: undefined,
    icon: PathDisplay.getFileIcon(item.uri) || fileIconCache[item.uri] || tab.icon,
    isDeleted: undefined,
    largeFileLimit: undefined,
    title: PathDisplay.getLabel(item.uri),
    uri: item.uri,
    uriTitle: getUriTitle(item.uri, homeDirUri),
    viewletModuleId,
    ...(hasViewlet && { loadingState: undefined }),
  })
  if (!viewletModuleId || !hasViewlet) {
    // The tab has no rendered viewlet yet, it will open the editor when it is selected.
    await context.updateState(() => resetState)
    return
  }
  const bounds = getSelectedTabBounds(resetState, groupId)
  const stateWithViewlet = ViewletLifecycle.createViewletForTab(resetState, item.tabId, viewletModuleId, bounds)
  await context.updateState(() => stateWithViewlet)
  const editorUid = findTabById(stateWithViewlet, item.tabId)?.tab.editorUid ?? -1
  if (editorUid !== -1) {
    const created = await createViewlet(viewletModuleId, editorUid, item.tabId, bounds, item.uri, undefined, applicationId)
    await context.updateState((state) => ViewletLifecycle.handleViewletReady(state, editorUid, created.title, created.actionsUid))
  }
  await disposeEditors([item.editorUid])
}
