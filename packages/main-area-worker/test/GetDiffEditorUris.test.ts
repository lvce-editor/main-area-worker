import { expect, test } from '@jest/globals'
import { getDiffEditorUris } from '../src/parts/GetDiffEditorUris/GetDiffEditorUris.ts'

test('returns the uris of a diff editor input', () => {
  expect(getDiffEditorUris({ type: 'diff-editor', uriLeft: '/a.txt', uriRight: '/b.txt' })).toStrictEqual(['/a.txt', '/b.txt'])
})

test('parses source control diff uris', () => {
  expect(getDiffEditorUris({ type: 'editor', uri: 'diff://data://before<->/workspace/file.txt' })).toStrictEqual([
    'data://before',
    '/workspace/file.txt',
  ])
})

test('parses source control inline diff uris', () => {
  expect(getDiffEditorUris({ type: 'editor', uri: 'inline-diff://data://before<->/workspace/file.txt' })).toStrictEqual([
    'data://before',
    '/workspace/file.txt',
  ])
})

test('ignores diff uris without a separator', () => {
  expect(getDiffEditorUris({ type: 'editor', uri: 'diff://data://before' })).toBeUndefined()
})

test('ignores query diff uris opened as text', () => {
  expect(getDiffEditorUris({ type: 'editor', uri: 'diff://?left=a&right=b' })).toBeUndefined()
})

test('ignores diff uris reopened with the text editor', () => {
  expect(getDiffEditorUris({ forceText: true, type: 'editor', uri: 'diff://data://before<->/workspace/file.txt' })).toBeUndefined()
})

test('ignores normal editors', () => {
  expect(getDiffEditorUris({ type: 'editor', uri: '/workspace/file.txt' })).toBeUndefined()
  expect(getDiffEditorUris(undefined)).toBeUndefined()
})
