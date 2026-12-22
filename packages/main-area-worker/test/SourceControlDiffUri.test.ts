import { expect, test } from '@jest/globals'
import {
  getSourceControlDiffDescription,
  getSourceControlDiffPath,
  isSourceControlUri,
  parseSourceControlDiffUri,
  parseSourceControlUri,
} from '../src/parts/SourceControlDiffUri/SourceControlDiffUri.ts'

test('parseSourceControlUri reads all parameters', () => {
  expect(parseSourceControlUri('scm://?provider=git&group=index&ref=HEAD&root=%2Fws&file=a%26b.ts')).toStrictEqual({
    file: 'a&b.ts',
    groupId: 'index',
    providerId: 'git',
    ref: 'HEAD',
    root: '/ws',
  })
})

test('parseSourceControlUri returns empty values without a query', () => {
  expect(parseSourceControlUri('scm://')).toStrictEqual({ file: '', groupId: '', providerId: '', ref: '', root: '' })
})

test('isSourceControlUri detects scm uris only', () => {
  expect(isSourceControlUri('scm://?file=a.ts')).toBe(true)
  expect(isSourceControlUri('data://scm://')).toBe(false)
})

test('parseSourceControlDiffUri splits the left source control uri and the right uri', () => {
  expect(parseSourceControlDiffUri('diff://scm://?provider=git&ref=HEAD&root=%2Fws&file=a.ts<->/ws/a.ts')).toStrictEqual({
    left: { file: 'a.ts', groupId: '', providerId: 'git', ref: 'HEAD', root: '/ws' },
    uriRight: '/ws/a.ts',
  })
})

test('parseSourceControlDiffUri ignores other diff uris and uris without a file', () => {
  expect(parseSourceControlDiffUri('diff://data://before<->/ws/a.ts')).toBeUndefined()
  expect(parseSourceControlDiffUri('diff://scm://?provider=git<->/ws/a.ts')).toBeUndefined()
})

test('parseSourceControlDiffUri treats a missing right side as empty', () => {
  expect(parseSourceControlDiffUri('diff://scm://?file=a.ts')?.uriRight).toBe('')
})

test('getSourceControlDiffPath joins root and file', () => {
  expect(getSourceControlDiffPath({ left: { file: 'src/a.ts', groupId: '', providerId: 'git', ref: 'HEAD', root: '/ws' }, uriRight: '' })).toBe(
    '/ws/src/a.ts',
  )
  expect(getSourceControlDiffPath({ left: { file: 'src/a.ts', groupId: '', providerId: 'git', ref: 'HEAD', root: '' }, uriRight: '' })).toBe(
    'src/a.ts',
  )
})

test('getSourceControlDiffDescription prefers Deleted over the group', () => {
  const left = { file: 'a.ts', groupId: 'index', providerId: 'git', ref: 'HEAD', root: '/ws' }
  expect(getSourceControlDiffDescription({ left, uriRight: '' })).toBe('Deleted')
  expect(getSourceControlDiffDescription({ left, uriRight: 'untitled://' })).toBe('Deleted')
  expect(getSourceControlDiffDescription({ left, uriRight: '/ws/a.ts' })).toBe('Index')
  expect(getSourceControlDiffDescription({ left: { ...left, groupId: 'merge' }, uriRight: '/ws/a.ts' })).toBe('Working Tree')
})
