import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { MainAreaState } from '../../MainAreaState/MainAreaState.ts'
import type { DropAction } from '../DropAction/DropAction.ts'
import * as ApplicationRpc from '../../ApplicationRpc/ApplicationRpc.ts'
import * as EditorSplitDirection from '../../EditorSplitDirection/EditorSplitDirection.ts'
import { focusEditorGroup } from '../../FocusEditorGroup/FocusEditorGroup.ts'
import { openUrisWithContext } from '../../OpenUris/OpenUris.ts'
import { updateStateAndResizeEditors } from '../../UpdateStateAndResizeEditors/UpdateStateAndResizeEditors.ts'
import { splitForDrop } from '../SplitForDrop/SplitForDrop.ts'

export const applyDropAction = async (
  context: AsyncCommandContext<MainAreaState>,
  action: DropAction,
  splitDirection: number,
  targetGroupId?: number,
): Promise<void> => {
  switch (action.command) {
    case 'openFiles': {
      let didSplit = false
      if (action.uris.length > 0 && splitDirection !== EditorSplitDirection.None) {
        // Splitting shrinks the target group, so its editors are resized as well.
        await updateStateAndResizeEditors(context, (state) => {
          const splitState = splitForDrop(state, splitDirection, targetGroupId)
          didSplit = splitState !== state
          if (!didSplit && targetGroupId !== undefined) {
            // The layout cannot represent this split, so open the files in the group under the pointer instead.
            return focusEditorGroup(state, targetGroupId)
          }
          return splitState
        })
      } else if (targetGroupId !== undefined && action.uris.length > 0) {
        await context.updateState((state) => focusEditorGroup(state, targetGroupId))
      }
      await openUrisWithContext(context, action.uris, !didSplit)
      break
    }
    case 'setPath':
      void ApplicationRpc.invoke(context.getState().applicationId, 'Workspace.setPath', action.value).catch(() => {})
      break
    case 'setUri':
      void ApplicationRpc.invoke(context.getState().applicationId, 'Workspace.setUri', action.value).catch(() => {})
      break
  }
}
