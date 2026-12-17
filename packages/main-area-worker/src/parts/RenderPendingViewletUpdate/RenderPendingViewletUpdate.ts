import { WhenExpression } from '@lvce-editor/constants'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

export const renderPendingViewletUpdate = (oldState: MainAreaState, newState: MainAreaState): RenderCommand | readonly [] => {
  const update = newState.pendingViewletUpdate
  // eslint-disable-next-line virtual-dom/no-state-mutation -- Take-once update: it must be consumed so the focus/disposal is not repeated on the next render.
  newState.pendingViewletUpdate = undefined
  if (!update) {
    return []
  }
  if (update.disposal !== undefined) {
    const { disposal } = update
    setTimeout(() => {
      void RendererWorker.disposeEditor(disposal).catch(() => {})
    }, 50)
  }
  return update.focus === undefined ? [] : ['Viewlet.setFocusContext', update.focus, WhenExpression.FocusEditorText, 0, update.focus, 'Editor']
}
