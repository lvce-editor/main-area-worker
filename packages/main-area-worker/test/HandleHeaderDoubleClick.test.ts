import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleHeaderDoubleClick } from '../src/parts/HandleHeaderDoubleClick/HandleHeaderDoubleClick.ts'

test('handleHeaderDoubleClick should return state unchanged when groupIndexRaw is empty', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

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
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = await handleHeaderDoubleClick(state, 'NotMainTabs', '')

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('handleHeaderDoubleClick should create a new untitled file when valid groupIndex is provided', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.focusSelector': async () => {},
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
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = await handleHeaderDoubleClick(state, 'MainTabs', '0')

  expect(result).not.toBe(state)
  expect(result.layout.groups[0].tabs.length).toBeGreaterThan(1)
  expect(
    mockRpc.invocations.filter(([command]) =>
      ['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending', 'Viewlet.focusSelector'].every((method) => method !== command),
    ),
  ).toHaveLength(1)
  expect(mockRpc.invocations[0][0]).toBe('Layout.createViewlet')
  expect(mockRpc.invocations).toContainEqual(['Viewlet.focusSelector', result.layout.groups[0].tabs[1].editorUid, '[name="editor"]'])
})

test('handleHeaderDoubleClick should add untitled tab to the active group', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.focusSelector': async () => {},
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
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = await handleHeaderDoubleClick(state, 'MainTabs', '0')

  const newTabs = result.layout.groups[0].tabs
  const untitledTab = newTabs.find((tab) => tab.title === 'Untitled')

  expect(untitledTab).toBeDefined()
  expect(untitledTab?.uri).toContain('untitled://')
  expect(
    mockRpc.invocations.filter(([command]) =>
      ['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending', 'Viewlet.focusSelector'].every((method) => method !== command),
    ),
  ).toHaveLength(1)
  expect(mockRpc.invocations[0][0]).toBe('Layout.createViewlet')
  expect(mockRpc.invocations).toContainEqual(['Viewlet.focusSelector', untitledTab?.editorUid, '[name="editor"]'])
})
