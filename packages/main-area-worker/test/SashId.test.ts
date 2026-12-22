import { expect, test } from '@jest/globals'
import * as SashId from '../src/parts/SashId/SashId.ts'

test('create should return sash id in before:after format', () => {
  const result = SashId.create(1, 2)
  expect(result).toBe('1:2')
})

test('parse should parse valid sash id', () => {
  const result = SashId.parse('1:2')
  expect(result).toStrictEqual({
    afterGroupId: 2,
    beforeGroupId: 1,
  })
})

test.each([
  { name: 'parse should return undefined for empty string', value: '' },
  { name: 'parse should return undefined when before group id is missing', value: ':2' },
  { name: 'parse should return undefined when after group id is missing', value: '1:' },
  { name: 'parse should return undefined for non-numeric before group id', value: 'abc:2' },
  { name: 'parse should return undefined for non-numeric after group id', value: '1:abc' },
  { name: 'parse should return undefined for infinity values', value: 'Infinity:2' },
] as const)('$name', ({ value }) => {
  const result = SashId.parse(value)
  expect(result).toBeUndefined()
})
