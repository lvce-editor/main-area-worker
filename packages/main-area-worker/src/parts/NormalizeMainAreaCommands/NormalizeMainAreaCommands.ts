import { ViewletCommand } from '@lvce-editor/constants'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import { getCss } from '../GetCss/GetCss.ts'

// The old state is the last rendered state, so its css is the css that renderer process already received.
// An initial state has not published any css yet, so its css is always sent.
const getRenderedCss = (oldState: MainAreaState): string | undefined => {
  if (oldState.initial) {
    return undefined
  }
  return getCss(oldState.layout, oldState.width, oldState.dragOverlay, oldState.tabHeight)
}

// Drops commands that would not change what is rendered: patches without any change and css equal to the css
// that was rendered last. Main area sends its commands directly to renderer process, so this filter runs here
// instead of relying on renderer worker to drop them.
export const normalizeMainAreaCommands = (oldState: MainAreaState, commands: readonly RenderCommand[]): readonly RenderCommand[] => {
  let renderedCss: string | undefined | null = null
  return commands.filter((command) => {
    if (command[0] === ViewletCommand.SetPatches) {
      return (command[2] as readonly unknown[]).length > 0
    }
    if (command[0] === ViewletCommand.SetCss) {
      if (renderedCss === null) {
        renderedCss = getRenderedCss(oldState)
      }
      return command[2] !== renderedCss
    }
    return true
  })
}
