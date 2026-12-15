import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { Bounds, EditorGroupContentBounds } from '../GetEditorGroupBounds/GetEditorGroupBounds.ts'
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

const findBounds = (bounds: readonly EditorGroupContentBounds[], groupId: number): EditorGroupContentBounds | undefined => {
  return bounds.find((item) => item.groupId === groupId)
}

// Resizes the editors of every group whose content bounds differ between the two states.
// Returns the render commands of the resized editors, which the caller must apply.
export const resizeChangedEditorGroups = async (oldState: MainAreaState, newState: MainAreaState): Promise<readonly RenderCommand[]> => {
  const oldBounds = getEditorGroupContentBounds(oldState.layout, oldState, oldState.tabHeight)
  const newBounds = getEditorGroupContentBounds(newState.layout, newState, newState.tabHeight)
  const resizePromises: Promise<readonly RenderCommand[]>[] = []
  for (const group of newState.layout.groups) {
    const bounds = findBounds(newBounds, group.id)
    if (!bounds) {
      continue
    }
    const previousBounds = findBounds(oldBounds, group.id)
    if (previousBounds && isSameBounds(previousBounds, bounds)) {
      continue
    }
    const { height, width, x, y } = bounds
    for (const tab of group.tabs) {
      if (tab.editorUid === -1) {
        continue
      }
      resizePromises.push(resizeEditor(tab.editorUid, { height, width, x, y }))
    }
  }
  const resizeCommands = await Promise.all(resizePromises)
  return resizeCommands.flat()
}
