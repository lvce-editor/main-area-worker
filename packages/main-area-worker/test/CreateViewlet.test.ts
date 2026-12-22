import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as CreateViewlet from '../src/parts/CreateViewlet/CreateViewlet.ts'

test('createViewlet should call Layout.createViewlet with correct parameters', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  await CreateViewlet.createViewlet('test.viewlet', 1, 2, { height: 100, width: 100, x: 0, y: 0 }, 'file:///test.ts')

  expect(mockRpc.invocations[0]).toStrictEqual([
    'Layout.createViewlet',
    'test.viewlet',
    1,
    2,
    { height: 100, width: 100, x: 0, y: 0 },
    'file:///test.ts',
  ])
})

test('createViewlet should handle different viewlet module ids', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  await CreateViewlet.createViewlet('Editor', 5, 10, { height: 200, width: 200, x: 10, y: 10 }, 'file:///path/to/file.ts')

  expect(mockRpc.invocations[0]).toStrictEqual([
    'Layout.createViewlet',
    'Editor',
    5,
    10,
    { height: 200, width: 200, x: 10, y: 10 },
    'file:///path/to/file.ts',
  ])
})

test('createViewlet should handle different editorUids', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  await CreateViewlet.createViewlet('test.viewlet', 42, 1, { height: 100, width: 100, x: 0, y: 0 }, 'file:///test.ts')

  expect(mockRpc.invocations[0]).toStrictEqual([
    'Layout.createViewlet',
    'test.viewlet',
    42,
    1,
    { height: 100, width: 100, x: 0, y: 0 },
    'file:///test.ts',
  ])
})

test('createViewlet should handle different tabIds', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  await CreateViewlet.createViewlet('test.viewlet', 1, 99, { height: 100, width: 100, x: 0, y: 0 }, 'file:///test.ts')

  expect(mockRpc.invocations[0]).toStrictEqual([
    'Layout.createViewlet',
    'test.viewlet',
    1,
    99,
    { height: 100, width: 100, x: 0, y: 0 },
    'file:///test.ts',
  ])
})

test('createViewlet should handle different bounds', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  const bounds = { height: 500, width: 500, x: 50, y: 50 }
  await CreateViewlet.createViewlet('test.viewlet', 1, 2, bounds, 'file:///test.ts')

  expect(mockRpc.invocations[0]).toStrictEqual(['Layout.createViewlet', 'test.viewlet', 1, 2, bounds, 'file:///test.ts'])
})

test('createViewlet should handle different uris', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  await CreateViewlet.createViewlet('test.viewlet', 1, 2, { height: 100, width: 100, x: 0, y: 0 }, 'file:///path/to/another/file.js')

  expect(mockRpc.invocations[0]).toStrictEqual([
    'Layout.createViewlet',
    'test.viewlet',
    1,
    2,
    { height: 100, width: 100, x: 0, y: 0 },
    'file:///path/to/another/file.js',
  ])
})

test('createViewlet should be awaitable', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  const result = await CreateViewlet.createViewlet('test.viewlet', 1, 2, { height: 100, width: 100, x: 0, y: 0 }, 'file:///test.ts')

  expect(result).toStrictEqual({ actionsUid: 0, title: undefined })
  expect(mockRpc.invocations[0]).toStrictEqual([
    'Layout.createViewlet',
    'test.viewlet',
    1,
    2,
    { height: 100, width: 100, x: 0, y: 0 },
    'file:///test.ts',
  ])
})

test('createViewlet should handle empty uri string', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  await CreateViewlet.createViewlet('test.viewlet', 1, 2, { height: 100, width: 100, x: 0, y: 0 }, '')

  expect(mockRpc.invocations[0]).toStrictEqual(['Layout.createViewlet', 'test.viewlet', 1, 2, { height: 100, width: 100, x: 0, y: 0 }, ''])
})

test('createViewlet should handle null bounds', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  await CreateViewlet.createViewlet('test.viewlet', 1, 2, null, 'file:///test.ts')

  expect(mockRpc.invocations[0]).toStrictEqual(['Layout.createViewlet', 'test.viewlet', 1, 2, null, 'file:///test.ts'])
})

test('createViewlet should return a title rendered by the provider', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.getTitle': async () => 'Atom One Dark Theme',
  })

  const result = await CreateViewlet.createViewlet('ExtensionDetail', 1, 2, null, 'extension-detail:///builtin.theme-atom-one-dark')

  expect(result.title).toBe('Atom One Dark Theme')
  expect(mockRpc.invocations.slice(0, 2)).toStrictEqual([
    ['Layout.createViewlet', 'ExtensionDetail', 1, 2, null, 'extension-detail:///builtin.theme-atom-one-dark'],
    ['Viewlet.getTitle', 1],
  ])
})

test('createViewlet should preserve the fallback title when the provider has no title', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.getTitle': async () => '',
  })

  const result = await CreateViewlet.createViewlet('EditorText', 1, 2, null, 'file:///test.ts')

  expect(result.title).toBeUndefined()
})

test('createViewlet should return the actions root of the editor', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.getActionsUid': async () => 77,
    'Viewlet.getTitle': async () => '',
  })

  const result = await CreateViewlet.createViewlet('DiffEditor2', 1, 2, null, 'diff://a<->b')

  expect(result).toStrictEqual({ actionsUid: 77, title: undefined })
  expect(mockRpc.invocations).toContainEqual(['Viewlet.getActionsUid', 1])
})

test('createViewlet should return no actions root when the editor has none', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.getActionsUid': async () => 0,
    'Viewlet.getTitle': async () => '',
  })

  const result = await CreateViewlet.createViewlet('EditorText', 1, 2, null, 'file:///test.ts')

  expect(result.actionsUid).toBe(0)
})

test('createViewlet should return no actions root when the renderer worker does not support editor actions', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.getActionsUid': async () => {
      throw new Error('command Viewlet.getActionsUid not found')
    },
    'Viewlet.getTitle': async () => '',
  })

  const result = await CreateViewlet.createViewlet('EditorText', 1, 2, null, 'file:///test.ts')

  expect(result.actionsUid).toBe(0)
})
