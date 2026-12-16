import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { Bounds } from '../GetEditorGroupBounds/GetEditorGroupBounds.ts'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import { getEditorGroupContentBounds } from '../GetEditorGroupBounds/GetEditorGroupBounds.ts'

const isSameBounds = (a: Bounds, b: Bounds): boolean => {
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height
}

const resizeEditor = async (editorUid: number, bounds: Bounds): Promise<readonly RenderCommand[]> => {
  try {
    return (await RendererWorker.resizeViewlet(editorUid, bounds)) as readonly RenderCommand[]
  } catch {
    return []
  }
}

const getEditorBounds = (state: MainAreaState): ReadonlyMap<number, Bounds> => {
  const editorBounds = new Map<number, Bounds>()
  const groupBounds = getEditorGroupContentBounds(state.layout, state, state.tabHeight)
  for (const group of state.layout.groups) {
    const bounds = groupBounds.find((item) => item.groupId === group.id)
    if (!bounds) {
      continue
    }
    const { height, width, x, y } = bounds
    for (const tab of group.tabs) {
      if (tab.editorUid !== -1) {
        editorBounds.set(tab.editorUid, { height, width, x, y })
      }
    }
  }
  return editorBounds
}

// Resizes every editor whose content bounds differ between the two states, for example because
// its group was resized or because the editor was moved into another group.
// Returns the render commands of the resized editors, which the caller must apply.
export const resizeChangedEditorGroups = async (oldState: MainAreaState, newState: MainAreaState): Promise<readonly RenderCommand[]> => {
  const oldBounds = getEditorBounds(oldState)
  const newBounds = getEditorBounds(newState)
  const resizePromises: Promise<readonly RenderCommand[]>[] = []
  for (const [editorUid, bounds] of newBounds) {
    const previousBounds = oldBounds.get(editorUid)
    if (previousBounds && isSameBounds(previousBounds, bounds)) {
      continue
    }
    resizePromises.push(resizeEditor(editorUid, bounds))
  }
  const resizeCommands = await Promise.all(resizePromises)
  return resizeCommands.flat()
}
