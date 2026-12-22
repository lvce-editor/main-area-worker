import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { renderPendingEditorCommands } from '../src/parts/RenderPendingEditorCommands/RenderPendingEditorCommands.ts'
import { withPendingEditorRenderCommands } from '../src/parts/WithPendingEditorRenderCommands/WithPendingEditorRenderCommands.ts'

test('withPendingEditorRenderCommands returns the same state when there are no commands', () => {
  const state = createDefaultState()

  expect(withPendingEditorRenderCommands(state, [])).toBe(state)
})

test('withPendingEditorRenderCommands appends commands to already pending commands', () => {
  const state = { ...createDefaultState(), pendingEditorRenderCommands: [['Viewlet.commitPending', 1, 1]] as const }

  const newState = withPendingEditorRenderCommands(state, [['Viewlet.commitPending', 2, 2]])

  expect(newState.pendingEditorRenderCommands).toStrictEqual([
    ['Viewlet.commitPending', 1, 1],
    ['Viewlet.commitPending', 2, 2],
  ])
  expect(state.pendingEditorRenderCommands).toStrictEqual([['Viewlet.commitPending', 1, 1]])
})

test('renderPendingEditorCommands does not add commands to the main area transaction', () => {
  const state = { ...createDefaultState(), pendingEditorRenderCommands: [['Viewlet.commitPending', 1, 1]] as const }

  expect(renderPendingEditorCommands(state, state)).toStrictEqual([])
})
