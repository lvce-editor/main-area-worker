import { afterEach, expect, jest, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { modules } from '../src/parts/DiffModules/DiffModules.ts'
import { renderPendingViewletUpdate } from '../src/parts/RenderPendingViewletUpdate/RenderPendingViewletUpdate.ts'

afterEach(() => {
  jest.useRealTimers()
})

test('pending viewlet update focuses the replacement, schedules disposal, and is cleared', async () => {
  jest.useFakeTimers()
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.dispose': async () => undefined,
  })
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    pendingViewletUpdate: {
      disposal: 123,
      focus: 122,
    },
  }

  expect(modules[2](oldState, newState)).toBe(false)
  expect(renderPendingViewletUpdate(oldState, newState)).toStrictEqual(['Viewlet.setFocusContext', 122, 12, 0, 122, 'Editor'])
  expect(newState.pendingViewletUpdate).toBeUndefined()
  expect(modules[2](oldState, newState)).toBe(true)

  await jest.advanceTimersByTimeAsync(60)

  expect(mockRpc.invocations).toStrictEqual([['Viewlet.dispose', 123]])
})

test('pending viewlet update without replacement only schedules disposal', async () => {
  jest.useFakeTimers()
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.dispose': async () => undefined,
  })
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    pendingViewletUpdate: {
      disposal: 123,
    },
  }

  expect(renderPendingViewletUpdate(oldState, newState)).toStrictEqual([])
  expect(newState.pendingViewletUpdate).toBeUndefined()

  await jest.advanceTimersByTimeAsync(60)

  expect(mockRpc.invocations).toStrictEqual([['Viewlet.dispose', 123]])
})

test('stale pending viewlet updates are ignored after the first render', async () => {
  jest.useFakeTimers()
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.dispose': async () => undefined,
  })
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    pendingViewletUpdate: {
      disposal: 123,
      focus: 122,
    },
  }

  expect(renderPendingViewletUpdate(oldState, newState)).toStrictEqual(['Viewlet.setFocusContext', 122, 12, 0, 122, 'Editor'])
  expect(renderPendingViewletUpdate(oldState, newState)).toStrictEqual([])

  await jest.advanceTimersByTimeAsync(60)

  expect(mockRpc.invocations).toStrictEqual([['Viewlet.dispose', 123]])
})
