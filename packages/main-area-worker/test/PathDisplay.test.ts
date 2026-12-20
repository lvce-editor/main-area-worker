import { expect, test } from '@jest/globals'
import * as PathDisplay from '../src/parts/PathDisplay/PathDisplay.ts'

test.each([
  { expected: '', homeDir: 'file:///home/user', name: 'return empty string for empty uri', uri: '' },
  { expected: 'file:///some/path/file.txt', homeDir: '', name: 'return uri when homeDir is empty', uri: 'file:///some/path/file.txt' },
  {
    expected: 'file:///other/path/file.txt',
    homeDir: 'file:///home/user',
    name: 'return uri when uri does not start with homeDir',
    uri: 'file:///other/path/file.txt',
  },
  {
    expected: '~/documents/file.txt',
    homeDir: 'file:///home/user',
    name: 'replace homeDir uri with ~ when file uri starts with homeDir uri',
    uri: 'file:///home/user/documents/file.txt',
  },
  {
    expected: '~/documents/file.txt',
    homeDir: 'file:///home/user/',
    name: 'normalize a trailing slash in the home directory',
    uri: 'file:///home/user/documents/file.txt',
  },
  { expected: '~', homeDir: 'file:///home/user', name: 'handle exact match with homeDir', uri: 'file:///home/user' },
  { expected: '~/', homeDir: 'file:///home/user', name: 'handle uri that is just homeDir with trailing slash', uri: 'file:///home/user/' },
  { expected: '/home/user/documents/file.txt', homeDir: 'file:///home/user', name: 'not replace plain paths', uri: '/home/user/documents/file.txt' },
  {
    expected: 'file:///home/user2/documents/file.txt',
    homeDir: 'file:///home/user',
    name: 'not replace similar sibling paths',
    uri: 'file:///home/user2/documents/file.txt',
  },
  {
    expected: '~/repo/small/greeter.ts (Working Tree)',
    homeDir: 'file:///home/user',
    name: 'show the path and version of a source control working tree diff',
    uri: 'diff://scm://?provider=git&group=working-tree&ref=HEAD&root=file%3A%2F%2F%2Fhome%2Fuser%2Frepo&file=small%2Fgreeter.ts<->file:///home/user/repo/small/greeter.ts',
  },
  {
    expected: '~/repo/staged.ts (Index)',
    homeDir: 'file:///home/user',
    name: 'show the path and version of a staged source control diff',
    uri: 'diff://scm://?provider=git&group=index&ref=HEAD&root=file%3A%2F%2F%2Fhome%2Fuser%2Frepo&file=staged.ts<->file:///home/user/repo/staged.ts',
  },
  {
    expected: '/workspace/deleted-file.ts (Deleted)',
    homeDir: 'file:///home/user',
    name: 'show the path of a deleted file from the source control uri',
    uri: 'diff://scm://?provider=git&group=working-tree&ref=HEAD&root=%2Fworkspace&file=deleted-file.ts<->untitled://',
  },
] as const)('getTitle should $name', ({ expected, homeDir, uri }) => {
  expect(PathDisplay.getTitle(uri, homeDir)).toBe(expected)
})

test.each([
  { expected: 'Settings', name: 'return Settings for settings:// uri', uri: 'settings://general' },
  { expected: 'Settings', name: 'return Settings for settings:// uri with path', uri: 'settings://editor/preferences' },
  { expected: 'Simple Browser', name: 'return Simple Browser for simple-browser:// uri', uri: 'simple-browser://example.com' },
  { expected: 'Simple Browser', name: 'return Simple Browser for simple-browser:// uri with path', uri: 'simple-browser://example.com/page' },
  { expected: 'Process Explorer', name: 'return Process Explorer for process-explorer:// uri', uri: 'process-explorer://' },
  { expected: 'Process Explorer', name: 'return Process Explorer for process-explorer:// uri with path', uri: 'process-explorer://main' },
  { expected: 'Running Extensions', name: 'return Running Extensions for running-extensions:// uri', uri: 'running-extensions://' },
  { expected: 'Import Firefox Cookies', name: 'return Import Firefox Cookies for cookie-import-view:// uri', uri: 'cookie-import-view:///' },
  {
    expected: 'Import Firefox Cookies',
    name: 'return Import Firefox Cookies for nested cookie-import-view:// uri',
    uri: 'cookie-import-view:///firefox/default',
  },
  { expected: 'Keyboard Shortcuts', name: 'return Keyboard Shortcuts for app://keybindings', uri: 'app://keybindings' },
  { expected: 'file.txt', name: 'return basename for regular file path', uri: '/path/to/file.txt' },
  { expected: '', name: 'return empty string for empty uri', uri: '' },
  { expected: 'file.txt', name: 'return basename for other protocol schemes', uri: 'file:///path/to/file.txt' },
  {
    expected: 'file.txt (Working Tree)',
    name: 'return working tree label for inline diff uri',
    uri: 'inline-diff://data://before<->/path/to/file.txt',
  },
  { expected: 'file.ts (Working Tree)', name: 'format inline diffs without an explicit base uri', uri: 'inline-diff://file:///workspace/file.ts' },
  {
    expected: 'greeter.ts (Working Tree)',
    name: 'return working tree label for source control diff uri',
    uri: 'diff://scm://?provider=git&group=working-tree&ref=HEAD&root=%2Fworkspace&file=src%2Fgreeter.ts<->/workspace/src/greeter.ts',
  },
  {
    expected: 'untracked.ts (Working Tree)',
    name: 'return working tree label for untracked files',
    uri: 'diff://scm://?provider=git&group=untracked&ref=HEAD&root=%2Fworkspace&file=untracked.ts<->/workspace/untracked.ts',
  },
  {
    expected: 'staged.ts (Index)',
    name: 'return index label for staged source control diff uri',
    uri: 'diff://scm://?provider=git&group=index&ref=HEAD&root=%2Fworkspace&file=staged.ts<->/workspace/staged.ts',
  },
  {
    expected: 'deleted-file.ts (Deleted)',
    name: 'return deleted label for a deleted working tree file',
    uri: 'diff://scm://?provider=git&group=working-tree&ref=HEAD&root=%2Fworkspace&file=deleted-file.ts<->untitled://',
  },
  {
    expected: 'deleted-file.ts (Deleted)',
    name: 'return deleted label for a staged deletion',
    uri: 'diff://scm://?provider=git&group=index&ref=HEAD&root=%2Fworkspace&file=deleted-file.ts<->untitled://',
  },
  { expected: 'file.txt', name: 'keep basename labels of data diff uris', uri: 'diff://data://before<->/workspace/file.txt' },
] as const)('getLabel should $name', ({ expected, uri }) => {
  expect(PathDisplay.getLabel(uri)).toBe(expected)
})

test.each([
  { expected: 'MaskIconDebugAlt2', name: 'return the debug icon for Workers view', uri: 'workers:///1' },
  { expected: 'MaskIconRecordKey', name: 'return MaskIconRecordKey for app://keybindings', uri: 'app://keybindings' },
  { expected: 'MaskIconExtensions', name: 'return MaskIconExtensions for extension-detail:/// uri', uri: 'extension-detail:///extension-id' },
  {
    expected: 'MaskIconExtensions',
    name: 'return MaskIconExtensions for extension-detail:/// uri with path',
    uri: 'extension-detail:///extension-id/details',
  },
  { expected: 'MaskIconDebugAlt2', name: 'return MaskIconDebugAlt2 for process-explorer:// uri', uri: 'process-explorer://' },
  { expected: 'MaskIconDebugAlt2', name: 'return MaskIconDebugAlt2 for process-explorer:// uri with path', uri: 'process-explorer://main' },
  { expected: 'MaskIconExtensions', name: 'return MaskIconExtensions for running-extensions:// uri', uri: 'running-extensions://' },
  { expected: 'MaskIconRecordKey', name: 'return MaskIconRecordKey for cookie-import-view:// uri', uri: 'cookie-import-view:///' },
  { expected: 'MaskIconSearch', name: 'return MaskIconSearch for search-editor:// uri', uri: 'search-editor://42-123/Search' },
  { expected: '', name: 'return empty string for regular file path', uri: '/path/to/file.txt' },
  { expected: '', name: 'return empty string for empty uri', uri: '' },
  { expected: '', name: 'return empty string for other protocol schemes', uri: 'file:///path/to/file.txt' },
  { expected: 'MaskIconSettingsGear', name: 'return MaskIconSettingsGear for settings:// uri', uri: 'settings://general' },
  { expected: 'MaskIconSettingsGear', name: 'return MaskIconSettingsGear for settings:// uri with path', uri: 'settings://editor/preferences' },
  { expected: '', name: 'return empty string for simple-browser:// uri', uri: 'simple-browser://example.com' },
] as const)('getFileIcon should $name', ({ expected, uri }) => {
  expect(PathDisplay.getFileIcon(uri)).toBe(expected)
})
test('getLabel should return labels for chat debug and language models uris', () => {
  expect(PathDisplay.getLabel('chat-debug://session')).toBe('Chat Debug')
  expect(PathDisplay.getLabel('language-models://installed')).toBe('Language Models')
})
