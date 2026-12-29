import { expect, test } from 'vitest'
import { filterTools, tools } from '../src/catalog'

test('aliases are case insensitive, trimmed and scoped to the selected category', () => {
  expect(filterTools('  TrIm  ', 'All').map(tool => tool.id)).toEqual(['TXT2'])
  expect(filterTools('GUID', 'Developer').map(tool => tool.id)).toEqual(['DEV4'])
  expect(filterTools('GUID', 'Text')).toEqual([])
  expect(filterTools('  ', 'All')).toEqual(tools)
})

test('each preview has its own stable identity and unambiguous path', () => {
  expect(new Set(tools.map(tool => tool.id)).size).toBe(tools.length)
  expect(new Set(tools.map(tool => tool.route.toLowerCase())).size).toBe(tools.length)
})
