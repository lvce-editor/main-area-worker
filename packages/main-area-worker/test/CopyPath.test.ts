import { expect, test } from '@jest/globals'
import { ClipBoardWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { copyPath } from '../src/parts/CopyPath/CopyPath.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'

test('copyPath should copy the file path to clipboard', async () => {
  using mockRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': async (text: string) => {
      return undefined
    },
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    uid: 1,
  }

  const path = '/home/user/project/test.ts'
  const result = await copyPath(state, path)

  expect(result).toBe(state)
  expect(mockRpc.invocations).toHaveLength(1)
  expect(mockRpc.invocations[0]).toStrictEqual(['ClipBoard.writeText', path])
})

test.each([
  { name: 'copyPath should handle absolute paths', path2: '/absolute/path/to/file.js' },
  { name: 'copyPath should handle Windows paths', path2: 'C:\\Users\\test\\file.txt' },
  { name: 'copyPath should handle file URIs', path2: 'file:///home/user/document.md' },
] as const)('$name', async ({ path2 }) => {
  using mockRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': async (text: string) => {
      return undefined
    },
  })

  const state: MainAreaState = createDefaultState()
  const path = path2

  await copyPath(state, path)

  expect(mockRpc.invocations).toHaveLength(1)
  expect(mockRpc.invocations[0][1]).toBe(path)
})

test('copyPath should return the same state', async () => {
  using mockRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': async (text: string) => {
      return undefined
    },
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
    uid: 123,
  }

  const path = '/path/to/file.ts'
  const result = await copyPath(state, path)

  expect(result).toBe(state)
  expect(result.uid).toBe(123)
  expect(result.layout.activeGroupId).toBe(1)
  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', path]])
})

test('copyPath should handle empty string path', async () => {
  using mockRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': async (text: string) => {
      return undefined
    },
  })

  const state: MainAreaState = createDefaultState()
  const path = ''

  await copyPath(state, path)

  expect(mockRpc.invocations).toHaveLength(1)
  expect(mockRpc.invocations[0][1]).toBe('')
})
