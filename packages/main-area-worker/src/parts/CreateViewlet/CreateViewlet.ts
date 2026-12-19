import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { Bounds } from '../ViewletCommand/ViewletCommand.ts'
import * as ApplicationRpc from '../ApplicationRpc/ApplicationRpc.ts'

export const getViewletTitle = async (editorUid: number): Promise<string | undefined> => {
  try {
    const title = await RendererWorker.invoke('Viewlet.getTitle', editorUid)
    return typeof title === 'string' && title ? title : undefined
  } catch {
    return undefined
  }
}

export const getViewletActionsUid = async (editorUid: number): Promise<number> => {
  try {
    const actionsUid = await RendererWorker.invoke('Viewlet.getActionsUid', editorUid)
    return typeof actionsUid === 'number' && actionsUid > 0 ? actionsUid : 0
  } catch {
    // Older renderer workers have no editor actions roots.
    return 0
  }
}

export interface CreatedViewlet {
  // Uid of the root the editor renders its header actions into, 0 when it has none.
  readonly actionsUid: number
  readonly title?: string
}

export const createViewletContent = async (
  viewletModuleId: string,
  editorUid: number,
  tabId: number,
  bounds: Bounds | null,
  uri: string,
  args?: readonly unknown[],
  applicationId?: string,
): Promise<void> => {
  if (args === undefined) {
    await ApplicationRpc.invoke(applicationId, 'Layout.createViewlet', viewletModuleId, editorUid, tabId, bounds, uri)
  } else {
    await ApplicationRpc.invoke(applicationId, 'Layout.createViewlet', viewletModuleId, editorUid, tabId, bounds, uri, args)
  }
}

export const createViewlet = async (
  viewletModuleId: string,
  editorUid: number,
  tabId: number,
  bounds: Bounds | null,
  uri: string,
  args?: readonly unknown[],
  applicationId?: string,
): Promise<CreatedViewlet> => {
  await createViewletContent(viewletModuleId, editorUid, tabId, bounds, uri, args, applicationId)
  const [title, actionsUid] = await Promise.all([getViewletTitle(editorUid), getViewletActionsUid(editorUid)])
  return { actionsUid, title }
}
