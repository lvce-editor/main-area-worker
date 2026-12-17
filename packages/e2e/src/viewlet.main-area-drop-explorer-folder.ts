import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-drop-explorer-folder'

const windowsDrivePrefix = /^\/(?=[a-zA-Z]:\/)/

const assert = (condition: boolean, message: string): void => {
  if (!condition) {
    throw new Error(message)
  }
}

export const test: Test = async ({ Command, DragAndDrop, FileSystem, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const folderPath = `${tmpDir}/explorer-folder`
  const expectedWorkspacePath = decodeURIComponent(new URL(folderPath).pathname).replace(windowsDrivePrefix, '')

  await FileSystem.mkdir(folderPath)
  await Workspace.setUri(tmpDir)
  const dropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: folderPath }])

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', dropId)

  let workspacePath = await Command.execute('Workspace.getPath')
  for (let attempt = 0; workspacePath !== expectedWorkspacePath && attempt < 60; attempt++) {
    await new Promise(requestAnimationFrame)
    workspacePath = await Command.execute('Workspace.getPath')
  }
  assert(workspacePath === expectedWorkspacePath, `Expected workspace path ${expectedWorkspacePath}, got ${workspacePath}`)
}
