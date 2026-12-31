import { PatchType, ViewletCommand } from '@lvce-editor/constants'
import { diffTree } from '@lvce-editor/virtual-dom-worker'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
type Patches = ReturnType<typeof diffTree>
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { renderItems } from '../RenderItems/RenderItems.ts'
import { getTabImageNode } from '../RenderTab/RenderTab.ts'

const avoidRootReplacement = (patches: Patches): Patches => {
  if (
    patches.length !== 1 ||
    patches[0].type !== PatchType.Add ||
    patches[0].nodes?.length !== 1 ||
    patches[0].nodes[0].className !== ClassNames.DragOverlay
  ) {
    return patches
  }
  return [{ index: 0, type: PatchType.NavigateChild }, { type: PatchType.NavigateParent }, ...patches]
}

// Browsers keep painting the previous picture of an <img> until the new source has loaded, so a reused
// element would show the icon of the previous file next to the new title. A new element starts empty.
const replaceImages = (patches: Patches): Patches => {
  return patches.map((patch) =>
    patch.type === PatchType.SetAttribute && patch.key === 'src' ? { nodes: [getTabImageNode(patch.value)], type: PatchType.Replace } : patch,
  )
}

export const renderIncremental = (oldState: MainAreaState, newState: MainAreaState): readonly [typeof ViewletCommand.SetPatches, number, Patches] => {
  const oldDom = renderItems(oldState, oldState)[2]
  const newDom = renderItems(newState, newState)[2]
  const patches = replaceImages(avoidRootReplacement(diffTree(oldDom, newDom)))
  return [ViewletCommand.SetPatches, newState.uid, patches]
}
