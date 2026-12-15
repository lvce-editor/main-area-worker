import type { Renderer } from '../Renderer/Renderer.ts'
import * as DiffType from '../DiffType/DiffType.ts'
import { renderActiveTabVisibility } from '../RenderActiveTabVisibility/RenderActiveTabVisibility.ts'
import { renderCss } from '../RenderCss/RenderCss.ts'
import { renderDragData } from '../RenderDragData/RenderDragData.ts'
import { renderIncremental } from '../RenderIncremental/RenderIncremental.ts'
import * as RenderItems from '../RenderItems/RenderItems.ts'
import { renderPendingEditorCommands } from '../RenderPendingEditorCommands/RenderPendingEditorCommands.ts'
import { renderPendingViewletUpdate } from '../RenderPendingViewletUpdate/RenderPendingViewletUpdate.ts'

export const getRenderer = (diffType: number): Renderer => {
  switch (diffType) {
    case DiffType.RenderActiveTabVisibility:
      return renderActiveTabVisibility
    case DiffType.RenderCss:
      return renderCss
    case DiffType.RenderDragData:
      return renderDragData
    case DiffType.RenderIncremental:
      return renderIncremental
    case DiffType.RenderItems:
      return RenderItems.renderItems
    case DiffType.RenderPendingEditorCommands:
      return renderPendingEditorCommands
    case DiffType.RenderPendingViewletUpdate:
      return renderPendingViewletUpdate
    default:
      throw new Error('unknown renderer')
  }
}
