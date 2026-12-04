import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { ViewletCommand } from '@lvce-editor/constants'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { getMainAreaVirtualDom } from '../GetMainAreaVirtualDom/GetMainAreaVirtualDom.ts'

export const renderItems = (
  oldState: MainAreaState,
  newState: MainAreaState,
): readonly [typeof ViewletCommand.SetDom2, number, readonly VirtualDomNode[]] => {
  const { dragOverlay, initial, layout, splitButtonEnabled, tabDropIndicator, uid } = newState
  if (initial) {
    return [ViewletCommand.SetDom2, uid, []]
  }
  const dom = getMainAreaVirtualDom(layout, { dragOverlay, splitButtonEnabled, tabDropIndicator })
  return [ViewletCommand.SetDom2, uid, dom]
}
