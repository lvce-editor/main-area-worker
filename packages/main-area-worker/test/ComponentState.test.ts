import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getComponentDom } from '../src/parts/GetComponentDom/GetComponentDom.ts'
import { getComponentState } from '../src/parts/GetComponentState/GetComponentState.ts'
import * as MainAreaStates from '../src/parts/MainAreaStates/MainAreaStates.ts'
import { setComponentState } from '../src/parts/SetComponentState/SetComponentState.ts'

beforeEach(() => {
  MainAreaStates.clear()
})

afterEach(() => {
  jest.useRealTimers()
})

test('gets and sets the live component state', async () => {
  const uid = 101
  const oldState = { ...createDefaultState(), tabHeight: 35, uid }
  const newState = { ...oldState, tabHeight: 41 }
  MainAreaStates.set(uid, oldState, oldState)

  expect(getComponentState(uid)).toBe(oldState)
  await setComponentState(uid, newState)

  expect(MainAreaStates.get(uid)).toStrictEqual({ newState, oldState, scheduledState: newState })
})

test('preserves numeric editor limits after a JSON round trip', async () => {
  const uid = 103
  const oldState = { ...createDefaultState(), uid }
  const json = JSON.stringify({ ...oldState, tabHeight: 41 })
  const jsonState = JSON.parse(json)
  MainAreaStates.set(uid, oldState, oldState)

  await setComponentState(uid, jsonState)

  expect(getComponentState(uid)).toMatchObject({
    maxOpenEditorGroups: -1,
    maxOpenEditors: -1,
    tabHeight: 41,
  })
})

test('sets component state while a serial command is running', async () => {
  jest.useFakeTimers()
  const uid = 104
  const oldState = { ...createDefaultState(), tabHeight: 35, uid }
  const newState = { ...oldState, tabHeight: 41 }
  MainAreaStates.set(uid, oldState, oldState)

  const { promise, resolve } = Promise.withResolvers<void>()
  const command = MainAreaStates.wrapSerialCommand(async (state) => {
    await promise
    return MainAreaStates.get(uid).newState
  })
  const runningCommand = command(uid)
  await Promise.resolve()
  const settingState = setComponentState(uid, newState)

  try {
    const waitForSettingState = async (): Promise<true> => {
      await settingState
      return true
    }
    const completion = Promise.race([waitForSettingState(), new Promise<false>((resolveTimeout) => setTimeout(resolveTimeout, 100, false))])
    await jest.advanceTimersByTimeAsync(100)
    const completedWithoutWaitingForTheSerialCommand = await completion
    expect(completedWithoutWaitingForTheSerialCommand).toBe(true)
    expect(getComponentState(uid)).toMatchObject({ tabHeight: 41 })
  } finally {
    resolve()
    await Promise.all([runningCommand, settingState])
  }
})

test('rejects an invalid live component state', async () => {
  const uid = 102
  const state = { ...createDefaultState(), uid }
  MainAreaStates.set(uid, state, state)

  await expect(setComponentState(uid, { ...state, uid: 103 })).rejects.toThrow('Main Area state uid must remain 102')
  await expect(setComponentState(uid, [] as unknown)).rejects.toThrow('Main Area state must be an object')
})

test('inspects the current virtual DOM without advancing rendered state', () => {
  const uid = 104
  const oldState = { ...createDefaultState(), uid }
  const newState = { ...oldState, initial: false }
  MainAreaStates.set(uid, oldState, newState)
  const before = MainAreaStates.get(uid)
  const dom = getComponentDom(uid)

  expect(Array.isArray(dom)).toBe(true)
  expect(dom.length).toBeGreaterThan(0)
  expect(dom[0]).toStrictEqual(expect.objectContaining({ childCount: expect.any(Number), type: expect.any(Number) }))
  expect(MainAreaStates.get(uid)).toStrictEqual(before)
  expect(MainAreaStates.get(uid).oldState).toBe(oldState)
  expect(MainAreaStates.get(uid).newState).toBe(newState)
})
