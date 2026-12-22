import { afterEach, expect, test } from '@jest/globals'
import { DialogWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import type { Tab } from '../src/parts/Tab/Tab.ts'
import { canCloseTab, closeTabAndSave } from '../src/parts/CloseTabAndSave/CloseTabAndSave.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as MainAreaStates from '../src/parts/MainAreaStates/MainAreaStates.ts'

afterEach(() => {
  const defaultState = createDefaultState()
  MainAreaStates.set(0, defaultState, defaultState)
})

test('closeTabAndSave should save a dirty tab before closing it using the renderer confirmation', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => 'save',
    'Main.handleModifiedStatusChange': async () => undefined,
    'Viewlet.dispose': async () => undefined,
    'Viewlet.save': async () => ({ modified: false }),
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
              editorUid: 123,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: true,
              isPreview: false,
              language: 'typescript',
              loadingState: 3,
              title: 'test.ts',
              uri: 'file:///test.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabAndSave(state, 1, 1)

  expect(mockRpc.invocations.filter(([command]) => !command.startsWith('CacheStorage.'))).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to test.ts?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to test.ts?',
        title: 'Save Changes',
      },
    ],
    ['Viewlet.save', 123],
    ['Main.handleModifiedStatusChange', 'file:///test.ts', false],
  ])
  expect(result.layout.groups).toHaveLength(0)
  expect(result.pendingViewletUpdate).toStrictEqual({ disposal: 123, focus: undefined })
})

test('closeTabAndSave should save an editor-backed tab before closing it', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.handleModifiedStatusChange': async () => undefined,
    'Viewlet.dispose': async () => undefined,
    'Viewlet.save': async () => ({ modified: false }),
  })
  using mockDialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => 'save',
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
              editorUid: 123,
              icon: '',
              id: 1,
              isDirty: true,
              isPreview: false,
              title: 'test.ts',
              uri: 'file:///test.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabAndSave(state, 1, 1)

  expect(mockDialogRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to test.ts?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to test.ts?',
        title: 'Save Changes',
      },
    ],
  ])
  expect(mockRpc.invocations.filter(([command]) => !command.startsWith('CacheStorage.'))).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to test.ts?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to test.ts?',
        title: 'Save Changes',
      },
    ],
    ['Viewlet.save', 123],
    ['Main.handleModifiedStatusChange', 'file:///test.ts', false],
  ])
  expect(result.layout.groups).toHaveLength(0)
  expect(result.pendingViewletUpdate).toStrictEqual({ disposal: 123, focus: undefined })
})

test('closeTabAndSave should keep a modified untitled tab open when saving is canceled', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.save': async () => ({ modified: true }),
  })
  using mockDialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => 'save',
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
              editorUid: 123,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: true,
              isPreview: false,
              language: 'plaintext',
              loadingState: 3,
              title: 'Untitled',
              uri: 'untitled:///1',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabAndSave(state, 1, 1)

  expect(mockDialogRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to Untitled?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to Untitled?',
        title: 'Save Changes',
      },
    ],
  ])
  expect(mockRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to Untitled?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to Untitled?',
        title: 'Save Changes',
      },
    ],
    ['Viewlet.save', 123],
  ])
  expect(result).toBe(state)
})

test('closeTabAndSave should keep a dirty tab open when saving fails', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.save': async () => undefined,
  })
  using mockDialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => 'save',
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
              editorUid: 123,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: true,
              isPreview: false,
              language: 'typescript',
              loadingState: 3,
              title: 'test.ts',
              uri: 'file:///test.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabAndSave(state, 1, 1)

  expect(mockDialogRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to test.ts?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to test.ts?',
        title: 'Save Changes',
      },
    ],
  ])
  expect(mockRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to test.ts?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to test.ts?',
        title: 'Save Changes',
      },
    ],
    ['Viewlet.save', 123],
  ])
  expect(result).toBe(state)
})

test('closeTabAndSave should keep a dirty tab open when closing is canceled', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({})
  using mockRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => 'cancel',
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
              editorUid: 123,
              icon: '',
              id: 1,
              isDirty: true,
              isPreview: false,
              title: 'test.ts',
              uri: 'file:///test.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabAndSave(state, 1, 1)

  expect(rendererRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to test.ts?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to test.ts?',
        title: 'Save Changes',
      },
    ],
  ])
  expect(mockRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to test.ts?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to test.ts?',
        title: 'Save Changes',
      },
    ],
  ])
  expect(result).toBe(state)
})

test('canCloseTab falls back to the two-step prompt for older dialog workers', async () => {
  let promptCount = 0
  using rendererRpc = RendererWorker.registerMockRpc({
    'ConfirmPrompt.prompt': async () => {
      promptCount++
      return promptCount === 2
    },
    'ConfirmPrompt.prompt3': async () => {
      throw new Error('Command not found ConfirmPrompt.prompt3')
    },
  })
  using _dialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => undefined,
  })
  await expect(
    canCloseTab({
      editorUid: 123,
      isDirty: true,
      title: 'test.ts',
    } as Tab),
  ).resolves.toBe(true)
  expect(rendererRpc.invocations.map(([command]) => command)).toStrictEqual(['ConfirmPrompt.prompt3', 'ConfirmPrompt.prompt', 'ConfirmPrompt.prompt'])
})

test('canCloseTab falls back when an older dialog worker returns a boolean', async () => {
  let promptCount = 0
  using rendererRpc = RendererWorker.registerMockRpc({
    'ConfirmPrompt.prompt': async () => {
      promptCount++
      return promptCount === 2
    },
    'ConfirmPrompt.prompt3': async () => {
      throw new Error('Command not found ConfirmPrompt.prompt3')
    },
  })
  using _dialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => false,
  })
  await expect(
    canCloseTab({
      editorUid: 123,
      isDirty: true,
      title: 'test.ts',
    } as Tab),
  ).resolves.toBe(true)
  expect(rendererRpc.invocations.map(([command]) => command)).toStrictEqual(['ConfirmPrompt.prompt3', 'ConfirmPrompt.prompt', 'ConfirmPrompt.prompt'])
})

test('canCloseTab falls back when an older renderer worker returns undefined', async () => {
  let promptCount = 0
  using rendererRpc = RendererWorker.registerMockRpc({
    'ConfirmPrompt.prompt': async () => {
      promptCount++
      return promptCount === 2
    },
    'ConfirmPrompt.prompt3': async () => undefined,
  })
  using _dialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => undefined,
  })
  await expect(
    canCloseTab({
      editorUid: 123,
      isDirty: true,
      title: 'test.ts',
    } as Tab),
  ).resolves.toBe(true)
  expect(rendererRpc.invocations.map(([command]) => command)).toStrictEqual(['ConfirmPrompt.prompt3', 'ConfirmPrompt.prompt', 'ConfirmPrompt.prompt'])
})

test('canCloseTab saves when older dialog workers confirm the first prompt', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({
    'ConfirmPrompt.prompt': async () => true,
    'ConfirmPrompt.prompt3': async () => {
      throw new Error('Command not found ConfirmPrompt.prompt3')
    },
    'Viewlet.save': async () => ({ modified: false }),
  })
  using _dialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => {
      throw new Error('Command not found ConfirmPrompt.prompt3')
    },
  })
  await expect(
    canCloseTab({
      editorUid: 123,
      isDirty: true,
      title: 'test.ts',
    } as Tab),
  ).resolves.toBe(true)
  expect(rendererRpc.invocations.map(([command]) => command)).toStrictEqual(['ConfirmPrompt.prompt3', 'ConfirmPrompt.prompt', 'Viewlet.save'])
})

test('closeTabAndSave should close a dirty tab without saving when changes are discarded', async () => {
  RendererWorker.registerMockRpc({
    'Viewlet.dispose': async () => undefined,
  })
  using mockRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => 'discard',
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
              editorUid: 123,
              icon: '',
              id: 1,
              isDirty: true,
              isPreview: false,
              title: 'test.ts',
              uri: 'file:///test.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabAndSave(state, 1, 1)

  expect(mockRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to test.ts?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to test.ts?',
        title: 'Save Changes',
      },
    ],
  ])
  expect(result.layout.groups).toHaveLength(0)
  expect(result.pendingViewletUpdate).toStrictEqual({ disposal: 123, focus: undefined })
})

test('closeTabAndSave should skip saving tabs without editor instances', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.handleModifiedStatusChange': async () => undefined,
    'Viewlet.save': async () => ({ modified: false }),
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
              title: 'test.ts',
              uri: 'file:///test.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabAndSave(state, 1, 1)

  expect(mockRpc.invocations.filter(([command]) => !command.startsWith('CacheStorage.'))).toStrictEqual([])
  expect(result.layout.groups).toHaveLength(0)
})

test('closeTabAndSave should return unchanged state when the tab does not exist', async () => {
  const state = createDefaultState()

  await expect(closeTabAndSave(state, 1, 1)).resolves.toBe(state)
})

test('closeTabAndSave should propagate unexpected dialog errors', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({})
  using mockRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => {
      throw new Error('dialog unavailable')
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
          tabs: [
            {
              editorUid: 1,
              icon: '',
              id: 1,
              isDirty: true,
              isPreview: false,
              title: 'file.ts',
            },
          ],
        },
      ],
    },
  }

  await expect(closeTabAndSave(state, 1, 1)).rejects.toThrow('dialog unavailable')
  expect(rendererRpc.invocations).toHaveLength(1)
  expect(mockRpc.invocations).toHaveLength(1)
})

test('closeTabAndSave should save and close a dirty tab without a uri', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({
    'Viewlet.save': async () => ({ modified: false }),
  })
  using dialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt3': async () => 'save',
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
              editorUid: 1,
              icon: '',
              id: 1,
              isDirty: true,
              isPreview: false,
              title: 'Untitled',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabAndSave(state, 1, 1)

  expect(result.layout.groups).toHaveLength(0)
  expect(rendererRpc.invocations.filter(([command]) => !command.startsWith('CacheStorage.'))).toStrictEqual([
    [
      'ConfirmPrompt.prompt3',
      'Do you want to save the changes you made to Untitled?',
      {
        cancelMessage: 'Cancel',
        confirmMessage: 'Save',
        discardMessage: "Don't Save",
        discardPrompt: 'Discard the changes you made to Untitled?',
        title: 'Save Changes',
      },
    ],
    ['Viewlet.save', 1],
  ])
  expect(dialogRpc.invocations).toHaveLength(1)
})

test('closeTabAndSave should dispose a Settings editor after switching to the replacement editor', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.dispose': async () => undefined,
  })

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
              editorUid: 122,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'workspace-file.txt',
              uri: 'file:///workspace-file.txt',
            },
            {
              editorUid: 123,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'settings.json',
              uri: 'app://settings.json',
            },
          ],
        },
      ],
    },
  }

  const result = await closeTabAndSave(state, 1, 2)

  expect(result.layout.groups[0].activeTabId).toBe(1)
  expect(result.pendingViewletUpdate).toStrictEqual({ disposal: 123, focus: 122 })
  expect(mockRpc.invocations.filter(([command]) => !command.startsWith('CacheStorage.'))).toStrictEqual([])
})
