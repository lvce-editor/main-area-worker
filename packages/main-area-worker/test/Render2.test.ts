import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { createMockRpc } from '@lvce-editor/rpc'
import { RendererWorker, RendererProcess } from '@lvce-editor/rpc-registry'
import * as ApplyRender from '../src/parts/ApplyRender/ApplyRender.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { diff2 } from '../src/parts/Diff2/Diff2.ts'
import * as Diff from '../src/parts/Diff/Diff.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'
import { ensureActiveGroup } from '../src/parts/EnsureActiveGroup/EnsureActiveGroup.ts'
import * as MainAreaStates from '../src/parts/MainAreaStates/MainAreaStates.ts'
import * as Render2 from '../src/parts/Render2/Render2.ts'

beforeEach(() => {
  MainAreaStates.clear()
})

afterEach(() => {
  jest.useRealTimers()
})

test('render2 returns renderer commands when no direct renderer is connected', () => {
  const uid = 1
  const oldState = createDefaultState()
  const newState = ensureActiveGroup({ ...oldState, uid }, 'file:///test.txt')
  const expectedCommands = ApplyRender.applyRender(oldState, newState, Diff.diff(oldState, newState))
  MainAreaStates.set(uid, oldState, newState)

  expect(Render2.render2(uid, [DiffType.RenderItems])).toStrictEqual(expectedCommands)
})

test('render2 includes state changes made after the caller computed its diff', () => {
  const uid = 4
  const oldState = { ...createDefaultState(), uid }
  MainAreaStates.set(uid, oldState, oldState)
  const staleDiff = diff2(uid)
  const newState = ensureActiveGroup(oldState, 'file:///third.txt')
  MainAreaStates.set(uid, oldState, newState)
  const expected = ApplyRender.applyRender(oldState, newState, Diff.diff(oldState, newState))

  expect(Render2.render2(uid, staleDiff)).toStrictEqual(expected)
})

test('render2 does not repeat a pending viewlet update that was already consumed', () => {
  const uid = 5
  const oldState = { ...createDefaultState(), uid }
  MainAreaStates.set(uid, oldState, { ...oldState, pendingViewletUpdate: { disposal: 42 } })
  const staleDiff = diff2(uid)
  MainAreaStates.set(uid, oldState, oldState)

  expect(Render2.render2(uid, staleDiff)).toStrictEqual([])
})

test('render2 queues renderer commands and returns a lightweight commit marker', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 17)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 2
  const oldState = createDefaultState()
  const newState = ensureActiveGroup({ ...oldState, uid }, 'file:///test.txt')
  const expectedCommands = ApplyRender.applyRender(oldState, newState, Diff.diff(oldState, newState))
  MainAreaStates.set(uid, oldState, newState)

  const result = await Render2.render2(uid, [DiffType.RenderItems])

  expect(queueCommands).toHaveBeenCalledWith(uid, expectedCommands)
  expect(result).toStrictEqual([['Viewlet.commitPending', uid, 17]])
})

test('render2 returns focus commands to the renderer worker when rendering directly', async () => {
  jest.useFakeTimers()
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.dispose': async () => undefined,
  })
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 17)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 3
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    pendingViewletUpdate: {
      disposal: 4,
      focus: 5,
    },
    uid,
  }
  MainAreaStates.set(uid, oldState, newState)

  const result = await Render2.render2(uid, [DiffType.RenderPendingViewletUpdate])

  expect(queueCommands).toHaveBeenCalledWith(uid, [])
  expect(result).toStrictEqual([
    ['Viewlet.setFocusContext', 5, 12, 0, 5, 'Editor'],
    ['Viewlet.commitPending', uid, 17],
  ])
  await jest.advanceTimersByTimeAsync(60)
  expect(mockRpc.invocations).toStrictEqual([['Viewlet.dispose', 4]])
})

test('unchanged active group render does not queue an empty renderer transaction', async () => {
  const queueCommands = jest.fn(() => 1)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 1001
  const state = ensureActiveGroup({ ...createDefaultState(), uid }, 'file:///active.txt')
  MainAreaStates.set(uid, state, state)
  expect(await Render2.render2(uid, [])).toStrictEqual([])
  expect(queueCommands).not.toHaveBeenCalled()
})

test('render2 applies pending editor commands outside of the main area transaction', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 21)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 1002
  const oldState = createDefaultState()
  const activeState = ensureActiveGroup({ ...oldState, uid }, 'file:///test.txt')
  const newState = { ...activeState, pendingEditorRenderCommands: [['Viewlet.commitPending', 11, 3]] as const }
  const expectedCommands = ApplyRender.applyRender(oldState, activeState, Diff.diff(oldState, activeState))
  MainAreaStates.set(uid, oldState, newState)

  const result = await Render2.render2(uid, [DiffType.RenderItems, DiffType.RenderPendingEditorCommands])

  expect(queueCommands).toHaveBeenCalledWith(uid, expectedCommands)
  expect(result).toStrictEqual([
    ['Viewlet.commitPending', 11, 3],
    ['Viewlet.commitPending', uid, 21],
  ])
  expect(MainAreaStates.get(uid).newState.pendingEditorRenderCommands).toBeUndefined()
  expect(diff2(uid)).toStrictEqual([])
})

test('render2 applies pending editor commands without queueing an empty main area transaction', async () => {
  const queueCommands = jest.fn(() => 1)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 1003
  const state = { ...createDefaultState(), uid }
  MainAreaStates.set(uid, state, { ...state, pendingEditorRenderCommands: [['Viewlet.commitPending', 11, 4]] })

  expect(diff2(uid)).toStrictEqual([DiffType.RenderPendingEditorCommands])
  expect(await Render2.render2(uid, [DiffType.RenderPendingEditorCommands])).toStrictEqual([['Viewlet.commitPending', 11, 4]])
  expect(queueCommands).not.toHaveBeenCalled()
  expect(diff2(uid)).toStrictEqual([])
})
