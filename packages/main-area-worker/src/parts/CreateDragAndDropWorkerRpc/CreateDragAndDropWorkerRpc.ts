import { LazyTransferMessagePortRpcParent, type Rpc } from '@lvce-editor/rpc'
import { RendererProcess } from '@lvce-editor/rpc-registry'

export const send = async (port: MessagePort): Promise<void> => {
  await RendererProcess.invokeAndTransfer('DragAndDrop.handleMessagePort', port)
}

export const createDragAndDropWorkerRpc = async (): Promise<Rpc> => {
  return LazyTransferMessagePortRpcParent.create({ commandMap: {}, send })
}
