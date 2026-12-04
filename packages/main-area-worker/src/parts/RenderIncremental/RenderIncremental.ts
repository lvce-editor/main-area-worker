import { PatchType, ViewletCommand } from '@lvce-editor/constants'
import { diffTree } from '@lvce-editor/virtual-dom-worker'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
type Patches = ReturnType<typeof diffTree>
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { renderItems } from '../RenderItems/RenderItems.ts'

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

export const renderIncremental = (oldState: MainAreaState, newState: MainAreaState): readonly [typeof ViewletCommand.SetPatches, number, Patches] => {
  const oldDom = renderItems(oldState, oldState)[2]
  const newDom = renderItems(newState, newState)[2]
  const patches = avoidRootReplacement(diffTree(oldDom, newDom))
  return [ViewletCommand.SetPatches, newState.uid, patches]
}
