import { afterEach, expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as MainAreaStates from '../src/parts/MainAreaStates/MainAreaStates.ts'
import { openUri } from '../src/parts/OpenUri/OpenUri.ts'

afterEach(() => {
  const state = createDefaultState()
  MainAreaStates.set(state.uid, state, state)
})

const webviewUri = 'file:///tmp/lvce-vscode-webviews/1/Claude Code.vscode-webview'

test('openUri uses the explicit title as the tab label instead of the uri label', async () => {
  using rpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
    'Viewlet.focusSelector': async () => {},
  })
  const state = await openUri(createDefaultState(), {
    focus: false,
    title: 'Claude Code',
    uri: webviewUri,
  })
  const tab = state.layout.groups[0].tabs[0]
  expect(tab.uri).toBe(webviewUri)
  expect(tab.title).toBe('Claude Code')
  // The title is a tab option, not a viewlet argument.
  expect(JSON.stringify(rpc.invocations)).not.toContain('"title"')
})

test('openUri derives the tab label from the uri without an explicit title', async () => {
  const state = await openUri(createDefaultState(), {
    focus: false,
    uri: webviewUri,
  })
  expect(state.layout.groups[0].tabs[0].title).toBe('Claude Code.vscode-webview')
})

test('reopening a tab keeps its explicit title', async () => {
  using rpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
    'Viewlet.focusSelector': async () => {},
  })
  const first = await openUri(createDefaultState(), {
    focus: false,
    title: 'Claude Code',
    uri: webviewUri,
  })
  expect(first.layout.groups[0].tabs[0].editorUid).not.toBe(-1)
  const second = await openUri(first, {
    focus: true,
    uri: webviewUri,
  })
  expect(rpc.invocations.filter(([method]) => method === 'Layout.createViewlet')).toHaveLength(1)
  const tabs = second.layout.groups.flatMap((group) => group.tabs)
  expect(tabs).toHaveLength(1)
  expect(tabs[0].title).toBe('Claude Code')
})

test('an explicit title does not change ordinary file tab labels', async () => {
  const state = await openUri(createDefaultState(), {
    focus: false,
    uri: 'file:///path/to/file.ts',
  })
  expect(state.layout.groups[0].tabs[0].title).toBe('file.ts')
})
