import { expect, test } from '@jest/globals'
import { ClipBoardWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { copyRelativePath } from '../src/parts/CopyRelativePath/CopyRelativePath.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'

test('copyRelativePath should copy the relative path to clipboard', async () => {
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
  const result = await copyRelativePath(state, path)

  expect(result).toBe(state)
  expect(rendererRpc.invocations).toStrictEqual([['Workspace.pathBaseName', path]])
  expect(clipboardRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'src/test.ts']])
})

test.each([
  {
    description: 'copyRelativePath should handle nested paths',
    expectedPath: 'src/components/Button/Button.tsx',
    path: '/home/user/project/src/components/Button/Button.tsx',
  },
  { description: 'copyRelativePath should handle root level files', expectedPath: 'README.md', path: '/home/user/project/README.md' },
  { description: 'copyRelativePath should handle file URIs', expectedPath: 'docs/guide.md', path: 'file:///home/user/workspace/docs/guide.md' },
  { description: 'copyRelativePath should handle Windows paths', expectedPath: 'src\\main.ts', path: 'C:\\Users\\test\\workspace\\src\\main.ts' },
] as const)('$description', async ({ expectedPath, path }) => {
  using clipboardRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': async (text: string) => {
      return undefined
    },
  })
  using rendererRpc = RendererWorker.registerMockRpc({
    'Workspace.pathBaseName': async (path: string) => {
      return expectedPath
    },
  })

  const state: MainAreaState = createDefaultState()

  await copyRelativePath(state, path)

  expect(rendererRpc.invocations).toStrictEqual([['Workspace.pathBaseName', path]])
  expect(clipboardRpc.invocations).toStrictEqual([['ClipBoard.writeText', expectedPath]])
})

test('copyRelativePath should return the same state', async () => {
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
  const result = await copyRelativePath(state, path)

  expect(result).toBe(state)
  expect(result.uid).toBe(456)
  expect(result.layout.activeGroupId).toBe(2)
  expect(rendererRpc.invocations).toStrictEqual([['Workspace.pathBaseName', path]])
  expect(clipboardRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'file.ts']])
})
