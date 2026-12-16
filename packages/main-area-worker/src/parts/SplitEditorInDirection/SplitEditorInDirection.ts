import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { MainAreaState, SplitDirection, Tab } from '../MainAreaState/MainAreaState.ts'
import { getMenuTarget } from '../GetMenuTarget/GetMenuTarget.ts'
import { handleResize } from '../HandleResize/HandleResize.ts'
import { getNormalizedOpenEditorInput } from '../NormalizeTabEditorInput/NormalizeTabEditorInput.ts'
import { openInputWithContext } from '../OpenInput/OpenInput.ts'
import { splitEditorGroup } from '../SplitEditorGroup/SplitEditorGroup.ts'
import { withPendingEditorRenderCommands } from '../WithPendingEditorRenderCommands/WithPendingEditorRenderCommands.ts'

export const getCopyEditorInput = (tab: Tab): EditorInput | undefined => {
  if (tab.terminal) {
    // A terminal session cannot be duplicated into another group.
    return undefined
  }
  if (tab.editorInput) {
    return tab.editorInput
  }
  if (tab.uri) {
    return getNormalizedOpenEditorInput(tab.uri)
  }
  return undefined
}

// Splits the group of a tab in the given direction and opens a copy of the tab in the new group, like VS Code.
export const splitEditorInDirection = async (
  context: AsyncCommandContext<MainAreaState>,
  direction: SplitDirection,
  groupId?: number,
  tabId?: number,
): Promise<void> => {
  const state = context.getState()
  const target = getMenuTarget(state, groupId, tabId)
  if (!target) {
    return
  }
  const editorInput = getCopyEditorInput(target.tab)
  if (!editorInput) {
    return
  }
  const groupCount = state.layout.groups.length
  const splitState = await context.updateState((latestState) => splitEditorGroup(latestState, target.group.id, direction))
  if (splitState.layout.groups.length === groupCount) {
    // The layout cannot represent this split.
    return
  }
  const commands = await handleResize(splitState, splitState)
  await context.updateState((latestState) => withPendingEditorRenderCommands(latestState, commands))
  await openInputWithContext(context, {
    editorInput,
    focus: true,
    preview: false,
    reuseExisting: false,
  })
}
