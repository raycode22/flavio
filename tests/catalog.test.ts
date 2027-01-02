import { expect, test, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { discoverable, filterTools, toolRoute, tools, type Tool } from '../src/catalog'

test('aliases are case insensitive, trimmed and scoped to the selected category', () => {
  expect(filterTools('  TrIm  ', 'All').map(tool => tool.id)).toEqual(['TXT2'])
  expect(filterTools('GUID', 'Developer').map(tool => tool.id)).toEqual(['DEV4'])
  expect(filterTools(' Random ID ', 'All').map(tool => tool.id)).toEqual(['DEV4'])
  expect(filterTools('GUID', 'Text')).toEqual([])
  expect(filterTools('  ', 'All')).toEqual(tools)
})

test('each entry has its own stable identity and unambiguous path', () => {
  expect(new Set(tools.map(tool => tool.id)).size).toBe(tools.length)
  expect(new Set(tools.map(tool => tool.route.toLowerCase())).size).toBe(tools.length)
})

test('names, categories and shared aliases match in catalog order', () => {
  const ids = (query: string) => filterTools(query, 'All').map(tool => tool.id)
  expect(ids('  CASE Converter ')).toEqual(['TXT1'])
  expect(ids('uppercase')).toEqual(['TXT1'])
  expect(ids('LOWERCASE')).toEqual(['TXT1'])
  expect(ids('pretty print')).toEqual(['DEV1'])
  expect(ids('MINIFY')).toEqual(['DEV1'])
  expect(ids('  CODING tools ')).toEqual(['DEV1', 'DEV2', 'DEV3', 'DEV4'])
  expect(ids('Text Tools')).toEqual(['TXT1', 'TXT2'])
  expect(ids('developer')).toEqual(['DEV1', 'DEV2', 'DEV3', 'DEV4'])
  expect(ids('percent encode')).toEqual(['DEV3'])
  expect(ids('decode')).toEqual(['DEV2', 'DEV3'])
})

test('working entries exclude previews and resolve only the selected view', async () => {
  const first = vi.fn(async () => ({ default: { name: 'First' } }))
  const second = vi.fn(async () => ({ default: { name: 'Second' } }))
  const fixture = { category: 'Text', mark: 'text-font', aliases: [], description: 'Test only', availability: 'Available' } as const
  const entries: Tool[] = [
    ...tools,
    { ...fixture, id: 'C', name: 'Preview', route: '/tools/preview', availability: 'Upcoming' },
    { ...fixture, id: 'A', name: 'First', route: '/tools/first', view: first },
    { ...fixture, id: 'B', name: 'Second', route: '/tools/second', view: second },
  ]
  const routes = discoverable(entries).map(toolRoute)
  expect(routes.map(route => route.name)).toEqual(['TXT1', 'TXT2', 'DEV1', 'DEV2', 'DEV3', 'DEV4', 'CODE1', 'MATH1', 'A', 'B'])
  const router = createRouter({ history: createMemoryHistory(), routes })
  expect(first).not.toHaveBeenCalled()
  await router.push('/tools/first')
  expect(first).toHaveBeenCalledOnce()
  expect(second).not.toHaveBeenCalled()
  await router.push('/tools/second')
  expect(second).toHaveBeenCalledOnce()
})
