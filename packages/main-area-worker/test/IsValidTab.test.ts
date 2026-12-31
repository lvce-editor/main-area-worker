import { expect, test } from '@jest/globals'
import type { Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { isValidTab } from '../src/parts/IsValidTab/IsValidTab.ts'

test('isValidTab should return true for valid text tab', () => {
  const tab: Tab = {
    editorInput: { type: 'editor', uri: '/test/file.txt' },
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(true)
})

test('isValidTab should return true for valid custom tab', () => {
  const tab: Tab = {
    editorInput: { type: 'process-explorer' },
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Custom File',
  }
  expect(isValidTab(tab)).toBe(true)
})

test('isValidTab should return false for null', () => {
  expect(isValidTab(null)).toBeFalsy()
})

test('isValidTab should return false for undefined', () => {
  expect(isValidTab(undefined)).toBeFalsy()
})

test('isValidTab should return false for missing id', () => {
  const tab = {
    editorUid: -1,
    icon: '',
    isDirty: false,
    isPreview: false,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for invalid id type', () => {
  const tab = {
    editorUid: -1,
    icon: '',
    id: '1',
    isDirty: false,
    isPreview: false,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for missing title', () => {
  const tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for invalid title type', () => {
  const tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 123,
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for missing editorUid', () => {
  const tab = {
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for invalid editorUid type', () => {
  const tab = {
    editorUid: 'invalid',
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for missing isDirty', () => {
  const tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for invalid isDirty type', () => {
  const tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: 'true',
    isPreview: false,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for invalid editorInput type', () => {
  const tab = {
    editorInput: { type: 'invalid' },
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for missing icon', () => {
  const tab = {
    editorUid: -1,
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(false)
})

test('isValidTab should return false for invalid icon type', () => {
  const tab = {
    editorUid: -1,
    icon: 123,
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'File',
  }
  expect(isValidTab(tab)).toBe(false)
})

test.each([null, {}, { type: 1 }, { type: 'unknown' }])('isValidTab rejects malformed editor inputs: %j', (editorInput) => {
  expect(isValidTab({ editorInput, editorUid: -1, icon: '', id: 1, isDirty: false, isPreview: false, title: 'File' })).toBe(false)
})

test.each([
  ['data:image/png;base64,AAAA', true],
  [1, false],
])('isValidTab checks the custom icon %p', (customIcon, expected) => {
  const tab = { customIcon, editorUid: -1, icon: '', id: 1, isDirty: false, isPreview: false, title: 'File' }
  expect(isValidTab(tab)).toBe(expected)
})
