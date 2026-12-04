import { ViewletCommand } from '@lvce-editor/constants'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import { getCss } from '../GetCss/GetCss.ts'

export const renderCss = (oldState: MainAreaState, newState: MainAreaState): RenderCommand => {
  const css = getCss(newState.layout, newState.width, newState.dragOverlay, newState.tabHeight)
  return [ViewletCommand.SetCss, newState.uid, css]
}
