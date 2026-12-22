import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { closeTabsByUris } from '../src/parts/CloseTabsByUris/CloseTabsByUris.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'

test('closeTabsByUris waits for inactive matching editors to be disposed', async () => {
  const disposal = Promise.withResolvers<void>()
  using mockRpc = RendererWorker.registerMockRpc({ 'Viewlet.dispose': () => disposal.promise })
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 2,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: 101,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'Delete Me',
              uri: '/workspace/delete-me.ts',
            },
            {
              editorUid: 102,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'Keep Me',
              uri: '/workspace/keep-me.ts',
            },
          ],
        },
      ],
    },
  }

  const closing = closeTabsByUris(state, ['/workspace/delete-me.ts'])
  let resolved = false
  void closing.then(() => {
    resolved = true
  })
  await Promise.resolve()
  expect(resolved).toBe(false)
  disposal.resolve()
  const result = await closing
  expect(mockRpc.invocations.filter(([command]) => !command.startsWith('CacheStorage.'))).toStrictEqual([['Viewlet.dispose', 101]])

  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].uri).toBe('/workspace/keep-me.ts')
  expect(result.layout.groups[0].activeTabId).toBe(2)
})

test('closeTabsByUris should remove empty groups after closing the last tab', async () => {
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
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'Delete Me',
              uri: '/workspace/delete-me.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabsByUris(state, ['/workspace/delete-me.ts'])

  expect(result.layout.groups).toHaveLength(0)
  expect(result.layout.activeGroupId).toBe(-1)
})
