import { expect, test } from '@jest/globals'
import { ClipBoardWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { copyBreadcrumbsPath } from '../src/parts/CopyBreadcrumbsPath/CopyBreadcrumbsPath.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'

test('copyBreadcrumbsPath should copy the breadcrumbs path to clipboard', async () => {
  using clipboardRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': async (text: string) => {
      return undefined
    },
  })
  using rendererRpc = RendererWorker.registerMockRpc({
    'Workspace.pathBaseName': async (path: string) => {
      return 'src/test.ts'
    },
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    uid: 1,
  }

  const path = '/home/user/project/src/test.ts'
  const result = await copyBreadcrumbsPath(state, path)

  expect(result).toBe(state)
  expect(rendererRpc.invocations).toStrictEqual([['Workspace.pathBaseName', path]])
  expect(clipboardRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'src.test.ts']])
})

test.each([
  {
    description: 'copyBreadcrumbsPath should join nested segments with the breadcrumbs separator',
    expectedText: 'packages.build.src.measureMemoryConfig.ts',
    path: '/home/user/project/packages/build/src/measureMemoryConfig.ts',
    relativePath: 'packages/build/src/measureMemoryConfig.ts',
  },
  {
    description: 'copyBreadcrumbsPath should handle root level files',
    expectedText: 'README.md',
    path: '/home/user/project/README.md',
    relativePath: 'README.md',
  },
  {
    description: 'copyBreadcrumbsPath should handle file URIs',
    expectedText: 'docs.guide.md',
    path: 'file:///home/user/workspace/docs/guide.md',
    relativePath: 'docs/guide.md',
  },
  {
    description: 'copyBreadcrumbsPath should handle Windows paths',
    expectedText: 'src.main.ts',
    path: 'C:\\Users\\test\\workspace\\src\\main.ts',
    relativePath: 'src\\main.ts',
  },
] as const)('$description', async ({ expectedText, path, relativePath }) => {
  using clipboardRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': async (text: string) => {
      return undefined
    },
  })
  using rendererRpc = RendererWorker.registerMockRpc({
    'Workspace.pathBaseName': async (path: string) => {
      return relativePath
    },
  })

  const state: MainAreaState = createDefaultState()

  await copyBreadcrumbsPath(state, path)

  expect(rendererRpc.invocations).toStrictEqual([['Workspace.pathBaseName', path]])
  expect(clipboardRpc.invocations).toStrictEqual([['ClipBoard.writeText', expectedText]])
})

test('copyBreadcrumbsPath should not write to the clipboard when the path is empty', async () => {
  using clipboardRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': async (text: string) => {
      return undefined
    },
  })
  using rendererRpc = RendererWorker.registerMockRpc({
    'Workspace.pathBaseName': async (path: string) => {
      return ''
    },
  })

  const state: MainAreaState = createDefaultState()
  const result = await copyBreadcrumbsPath(state, '')

  expect(result).toBe(state)
  expect(rendererRpc.invocations).toStrictEqual([['Workspace.pathBaseName', '']])
  expect(clipboardRpc.invocations).toStrictEqual([])
})

test('copyBreadcrumbsPath should return the same state', async () => {
  using clipboardRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': async (text: string) => {
      return undefined
    },
  })
  using rendererRpc = RendererWorker.registerMockRpc({
    'Workspace.pathBaseName': async (path: string) => {
      return 'file.ts'
    },
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 2,
      direction: 2,
      groups: [
        {
          activeTabId: 5,
          direction: 2,
          id: 2,
          isEmpty: false,
          isFocused: true,
          size: 200,
          tabs: [],
        },
      ],
    },
    uid: 456,
  }

  const path = '/path/to/file.ts'
  const result = await copyBreadcrumbsPath(state, path)

  expect(result).toBe(state)
  expect(result.uid).toBe(456)
  expect(result.layout.activeGroupId).toBe(2)
  expect(rendererRpc.invocations).toStrictEqual([['Workspace.pathBaseName', path]])
  expect(clipboardRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'file.ts']])
})
