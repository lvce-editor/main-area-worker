import { PlainMessagePortRpc } from '@lvce-editor/rpc'
import { RendererWorker, RendererProcess } from '@lvce-editor/rpc-registry'

export const handleMessagePort = async (
  port: MessagePort,
  viewletCommandMap: Readonly<Record<string, unknown>>,
  setAsRendererProcessFallback = true,
): Promise<void> => {
  const executeViewletCommand = async (uid: number, command: string, ...args: readonly unknown[]): Promise<void> => {
    const fn = viewletCommandMap[`MainArea.${command}`]
    if (typeof fn !== 'function') {
      throw new TypeError(`Viewlet command not found: ${command}`)
    }
    await fn(uid, ...args)
    await RendererWorker.invoke('Viewlet.requestRender', uid)
  }

  const rpc = await PlainMessagePortRpc.create({
    commandMap: {
      'MainArea.hasOpenTextEditor': async (uid: number): Promise<boolean> => {
        const fn = viewletCommandMap['MainArea.hasOpenTextEditor']
        if (typeof fn !== 'function') {
          throw new TypeError('Viewlet getter not found: hasOpenTextEditor')
        }
        return fn(uid)
      },
      'Viewlet.executeViewletCommand': executeViewletCommand,
    },
    messagePort: port,
  })
  if (setAsRendererProcessFallback) {
    RendererProcess.set(rpc)
  }
}
