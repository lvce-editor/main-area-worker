import { ClipBoardWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import * as ApplicationRpc from '../ApplicationRpc/ApplicationRpc.ts'
import * as Assert from '../Assert/Assert.ts'

// VS Code copies the breadcrumb labels joined with `breadcrumbs.symbolPathSeparator`, whose default is '.'.
const SEPARATOR = '.'

const PATH_SEPARATOR_REGEX = /[/\\]/

export const copyBreadcrumbsPath = async (state: MainAreaState, path: string): Promise<MainAreaState> => {
  Assert.string(path)
  const relativePath = await ApplicationRpc.invoke<string>(state.applicationId, 'Workspace.pathBaseName', path)
  const segments = relativePath.split(PATH_SEPARATOR_REGEX).filter(Boolean)
  if (segments.length === 0) {
    return state
  }
  await ClipBoardWorker.writeText(segments.join(SEPARATOR))
  return state
}
