import { afterEach, expect, test } from '@jest/globals'
import { IconThemeWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { ensureActiveGroup } from '../src/parts/EnsureActiveGroup/EnsureActiveGroup.ts'
import { handleIconThemeChange } from '../src/parts/HandleIconThemeChange/HandleIconThemeChange.ts'
import * as MainAreaStates from '../src/parts/MainAreaStates/MainAreaStates.ts'
import { openUri } from '../src/parts/OpenUri/OpenUri.ts'
import { renderTab } from '../src/parts/RenderTab/RenderTab.ts'
import { saveState } from '../src/parts/SaveState/SaveState.ts'
import { setTabIcon } from '../src/parts/SetTabIcon/SetTabIcon.ts'

const uri = 'file:///tmp/Chat.vscode-webview'
const otherUri = 'file:///tmp/other.txt'
const icon = 'data:image/svg+xml;base64,PHN2Zy8+'
const otherIcon = 'data:image/png;base64,AAAA'

afterEach(() => {
  MainAreaStates.clear()
})

const registerRendererWorker = () =>
  RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'WebView',
  })

const registerIconThemeWorker = (themeIcon = 'theme.svg') =>
  IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async (requests: readonly unknown[]) => requests.map(() => themeIcon),
  })

const getTabs = (state: MainAreaState): readonly Tab[] => state.layout.groups.flatMap((group) => group.tabs)

const getRenderedIcons = (state: MainAreaState): readonly unknown[] => getTabs(state).map((tab) => renderTab(tab, true, 0, 0)[1].src)

test('openUri shows the icon of the options instead of the icon of the icon theme', async () => {
  using rendererWorker = registerRendererWorker()
  using _iconThemeWorker = registerIconThemeWorker()
  const state = await openUri(createDefaultState(), { focus: false, icon, uri })
  expect(getRenderedIcons(state)).toStrictEqual([icon])
  const createCall = rendererWorker.invocations.find(([method]) => method === 'Layout.createViewlet')
  expect(createCall).toBeDefined()
  expect(JSON.stringify(createCall)).not.toContain(icon)
})

test('openUri updates the icon of an open tab and keeps it without a new icon', async () => {
  using _rendererWorker = registerRendererWorker()
  using _iconThemeWorker = registerIconThemeWorker()
  const opened = await openUri(createDefaultState(), { focus: false, icon, uri })
  const updated = await openUri(opened, { focus: false, icon: otherIcon, uri })
  expect(getRenderedIcons(updated)).toStrictEqual([otherIcon])
  const revealed = await openUri(updated, { focus: false, uri })
  expect(getRenderedIcons(revealed)).toStrictEqual([otherIcon])
})

test('setTabIcon only changes the tabs of the uri and an empty icon restores the icon of the icon theme', async () => {
  using _rendererWorker = registerRendererWorker()
  using _iconThemeWorker = registerIconThemeWorker()
  const first = await openUri(createDefaultState(), { focus: false, uri })
  const second = await openUri(first, { focus: false, uri: otherUri })
  const changed = setTabIcon(second, uri, icon)
  expect(getRenderedIcons(changed)).toStrictEqual([icon, 'theme.svg'])
  expect(getRenderedIcons(setTabIcon(changed, uri, ''))).toStrictEqual(['theme.svg', 'theme.svg'])
})

test('setTabIcon returns the same state when nothing changes', async () => {
  using _rendererWorker = registerRendererWorker()
  using _iconThemeWorker = registerIconThemeWorker()
  const state = await openUri(createDefaultState(), { focus: false, icon, uri })
  expect(setTabIcon(state, uri, icon)).toBe(state)
  expect(setTabIcon(state, 'file:///tmp/missing', otherIcon)).toBe(state)
})

test('an icon theme change keeps the custom icon and updates the icon behind it', async () => {
  using _rendererWorker = registerRendererWorker()
  using _iconThemeWorker = registerIconThemeWorker()
  const state = await openUri(createDefaultState(), { focus: false, icon, uri })
  using _newIconThemeWorker = registerIconThemeWorker('new-theme.svg')
  const changed = await handleIconThemeChange(state)
  expect(getRenderedIcons(changed)).toStrictEqual([icon])
  expect(getRenderedIcons(setTabIcon(changed, uri, ''))).toStrictEqual(['new-theme.svg'])
})

test('the custom icon is saved with the tab', async () => {
  using _rendererWorker = registerRendererWorker()
  using _iconThemeWorker = registerIconThemeWorker()
  const state = await openUri(createDefaultState(), { focus: false, icon, uri })
  expect(saveState(state).layout.groups[0].tabs[0].customIcon).toBe(icon)
})

test('a file that replaces a preview tab does not get its custom icon', () => {
  const preview = setTabIcon(ensureActiveGroup(createDefaultState(), uri, { preview: true }), uri, icon)
  const replaced = ensureActiveGroup(preview, otherUri, { preview: true })
  expect(getTabs(replaced)).toHaveLength(1)
  expect(getTabs(replaced)[0].customIcon).toBeUndefined()
})
