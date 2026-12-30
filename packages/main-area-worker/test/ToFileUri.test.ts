import { expect, test } from '@jest/globals'
import { toFileUri } from '../src/parts/ToFileUri/ToFileUri.ts'

test.each([
  ['/workspace/my file.txt', 'file:///workspace/my file.txt'],
  [String.raw`C:\workspace\file.txt`, 'file:///C:/workspace/file.txt'],
  ['C:/workspace/file.txt', 'file:///C:/workspace/file.txt'],
  ['file:///workspace/file.txt', 'file:///workspace/file.txt'],
  ['memfs:///workspace/file.txt', 'memfs:///workspace/file.txt'],
  ['remote-ssh://host/workspace/file.txt', 'remote-ssh://host/workspace/file.txt'],
  ['', ''],
])('toFileUri - %s', (uri, expected) => {
  expect(toFileUri(uri)).toBe(expected)
})
