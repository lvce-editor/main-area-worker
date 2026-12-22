import { RendererWorker } from '@lvce-editor/rpc-registry'
import { registry } from '../MainAreaRegistry/MainAreaRegistry.ts'

const deferred = new Set<number>()

export const flushDeferredDisposals = async (): Promise<void> => {
  await disposeEditors([...deferred])
}

export const disposeEditors = async (editorUids: readonly number[]): Promise<void> => {
  const disposable = editorUids.filter((editorUid) => {
    const retained = registry
      .getKeys()
      .some((uid) => registry.get(uid).newState.layout.groups.some((group) => group.paintHold?.tab.editorUid === editorUid))
    if (retained) {
      deferred.add(editorUid)
      return false
    }
    deferred.delete(editorUid)
    return true
  })
  // Dispose all child viewlets in the renderer worker
  await Promise.all(
    disposable.map(async (editorUid) => {
      try {
        await RendererWorker.disposeEditor(editorUid)
      } catch {
        // Silently ignore errors during disposal
        // Viewlet may already be disposed or renderer worker may not be available
      }
    }),
  )
}
