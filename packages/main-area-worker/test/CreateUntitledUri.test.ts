import { expect, test } from '@jest/globals'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { createUntitledUri } from '../src/parts/CreateUntitledUri/CreateUntitledUri.ts'

const untitledUriRegex = /^untitled:\/\/\/\d+$/

const getNumber = (uri: string): number => Number(uri.slice('untitled:///'.length))

test('createUntitledUri returns a new uri on every call', () => {
  const state = createDefaultState()
  const first = createUntitledUri(state)
  const second = createUntitledUri(state)
  expect(first).toMatch(untitledUriRegex)
  expect(second).toMatch(untitledUriRegex)
  expect(getNumber(second)).toBeGreaterThan(getNumber(first))
})

test('createUntitledUri skips uris of open tabs', () => {
  const next = getNumber(createUntitledUri(createDefaultState())) + 1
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
          tabs: [{ editorUid: -1, icon: '', id: 1, isDirty: false, isPreview: false, title: 'Untitled', uri: `untitled:///${next}` }],
        },
      ],
    },
  }
  expect(createUntitledUri(state)).toBe(`untitled:///${next + 1}`)
})
