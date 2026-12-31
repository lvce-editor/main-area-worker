import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { closeEditorGroup } from '../CloseEditorGroup/CloseEditorGroup.ts'
import { getActiveGroup } from '../GetActiveGroup/GetActiveGroup.ts'
import { handleClickTogglePreview } from '../HandleClickTogglePreview/HandleClickTogglePreview.ts'
import * as InputName from '../InputName/InputName.ts'
import { openBinaryAsText } from '../OpenBinaryAsText/OpenBinaryAsText.ts'
import { openLargeFile } from '../OpenLargeFile/OpenLargeFile.ts'
import { openUri } from '../OpenUri/OpenUri.ts'
import { parseRawGroupId } from '../ParseRawGroupId/ParseRawGroupId.ts'
import { restoreClosedTab } from '../RestoreClosedTab/RestoreClosedTab.ts'
import { retryOpen } from '../RetryOpen/RetryOpen.ts'
import { splitRightAndCopy } from '../SplitRightAndCopy/SplitRightAndCopy.ts'

export const handleClickAction = async (state: MainAreaState, action: string, rawGroupId?: string): Promise<MainAreaState> => {
  const { layout } = state
  const { activeGroupId, groups } = layout
  if (!action) {
    return state
  }

  if (action === InputName.RestoreClosedTab) {
    return restoreClosedTab(state)
  }

  if (activeGroupId === -1) {
    return state
  }

  const activeGroup = getActiveGroup(groups, activeGroupId)
  if (!activeGroup) {
    return state
  }

  switch (action) {
    case InputName.CloseGroup: {
      const groupId = parseRawGroupId(rawGroupId)
      if (groupId === undefined) {
        return state
      }
      return closeEditorGroup(state, groupId)
    }
    case InputName.ConfigureLargeFileLimit:
      return openUri(state, 'app:///settings.json')
    case InputName.OpenInTextEditor:
      return openBinaryAsText(state)
    case InputName.OpenLargeFile:
      return openLargeFile(state)
    case InputName.RetryOpen:
      return retryOpen(state)
    case InputName.TogglePreview:
      return handleClickTogglePreview(state)
    default:
      return state
  }
}

const getSplitGroupId = (state: MainAreaState, rawGroupId?: string): number | undefined => {
  const groupId = parseRawGroupId(rawGroupId)
  if (groupId !== undefined && state.layout.groups.some((group) => group.id === groupId)) {
    return groupId
  }
  const { activeGroupId } = state.layout
  return getActiveGroup(state.layout.groups, activeGroupId)?.id
}

export const handleClickActionWithContext = async (
  context: AsyncCommandContext<MainAreaState>,
  action: string,
  rawGroupId?: string,
): Promise<void> => {
  if (action === InputName.SplitRight) {
    // Splitting copies the active tab of the clicked group into the new group, which needs to open an editor.
    const groupId = getSplitGroupId(context.getState(), rawGroupId)
    if (groupId === undefined) {
      return
    }
    await splitRightAndCopy(context, groupId)
    return
  }
  const state = context.getState()
  const newState = await handleClickAction(state, action, rawGroupId)
  if (newState === state) {
    return
  }
  // Like wrapSerialCommand, merge the result into the latest state.
  await context.updateState((latestState) => ({ ...latestState, ...newState }))
}
