import { expect, test } from 'vitest'
import { convertLength } from '../src/length'

test('metric conversions preserve decimal precision and include units', () => {
  expect(convertLength('1.25', 'km', 'm')).toBe('1250 m')
  expect(convertLength('1.25', 'km', 'cm')).toBe('125000 cm')
  expect(convertLength('125000', 'cm', 'km')).toBe('1.25 km')
  expect(convertLength(' .1 ', 'cm', 'km')).toBe('0.000001 km')
  expect(convertLength('000.0', 'm', 'cm')).toBe('0 cm')
  expect(convertLength('9007199254740993.011', 'm', 'cm')).toBe('900719925474099301.1 cm')
})

test('invalid, ambiguous and oversized lengths are not silently coerced', () => {
  for (const input of ['', '.', '-1', '1,250', '12m', '1e2', '2.5.0', '9'.repeat(65)]) {
    expect(convertLength(input, 'm', 'cm')).toBeUndefined()
  }
})
