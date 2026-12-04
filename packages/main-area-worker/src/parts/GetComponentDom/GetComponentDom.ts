import { getComponentState } from '../GetComponentState/GetComponentState.ts'
import { renderItems } from '../RenderItems/RenderItems.ts'

export const getComponentDom = (uid: number): ReturnType<typeof renderItems>[2] => {
  const state = getComponentState(uid)
  return renderItems(state, state)[2]
}
