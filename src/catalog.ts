import type { Component } from 'vue'
import type { RouteRecordRaw } from 'vue-router'

interface Metadata {
  id: string
  name: string
  description: string
  category: 'Text' | 'Developer'
  route: `/tools/${string}`
  mark: string
  aliases: readonly string[]
  capabilities?: readonly string[]
}

export type Tool = Readonly<Metadata & (
  | { availability: 'Upcoming'; view?: never }
  | { availability: 'Available'; view: () => Promise<{ default: Component }> }
)>

const catalog = [
  {
    id: 'TXT1', name: 'Case converter', category: 'Text', route: '/tools/case-converter',
    mark: 'Aa', availability: 'Upcoming', aliases: ['uppercase', 'lowercase'],
    description: 'Switch text between uppercase and lowercase.',
  },
  {
    id: 'TXT2', name: 'Text formatter', category: 'Text', route: '/tools/text-formatter',
    mark: '¶', availability: 'Upcoming', aliases: ['trim', 'clean whitespace'],
    description: 'Trim line edges and normalize line breaks.',
  },
  {
    id: 'DEV1', name: 'JSON formatter and validator', category: 'Developer', route: '/tools/json',
    mark: '{ }', availability: 'Upcoming', aliases: ['pretty print', 'minify'],
    description: 'Check JSON syntax and adjust indentation or compact the text.',
  },
  {
    id: 'DEV2', name: 'Base64 text', category: 'Developer', route: '/tools/base64',
    mark: '64', availability: 'Upcoming', aliases: ['encode', 'decode'],
    description: 'Convert UTF-8 text to and from Base64.',
  },
  {
    id: 'DEV3', name: 'URL component', category: 'Developer', route: '/tools/url-component',
    mark: '%', availability: 'Upcoming', aliases: ['percent encode', 'decode'],
    description: 'Encode or decode one part of a web address.',
  },
  {
    id: 'DEV4', name: 'UUID generator', category: 'Developer', route: '/tools/uuid',
    mark: '#', availability: 'Upcoming', aliases: ['GUID', 'random ID'], capabilities: ['secure randomness'],
    description: 'Create a random version 4 identifier.',
  },
] as const satisfies readonly Tool[]

// Until the first tool ships, the preview offers information pages only.
export function discoverable(entries: readonly Tool[]) {
  const available = entries.filter(tool => tool.availability === 'Available')
  return available.length ? available : entries
}

export function toolRoute(tool: Tool): RouteRecordRaw {
  return {
    path: tool.route,
    name: tool.id,
    component: tool.availability === 'Available' ? tool.view : () => import('./ToolPreview.vue'),
    props: { tool },
    meta: { title: tool.name },
  }
}

export const tools = discoverable(catalog)
export const preview = tools.every(tool => tool.availability === 'Upcoming')
export const categories = ['All', ...new Set(tools.map(tool => tool.category))] as const
export type Category = typeof categories[number]

export function filterTools(query: string, category: Category) {
  const term = query.trim().toLowerCase()
  return tools.filter(tool => (category === 'All' || tool.category === category) &&
    [tool.name, tool.category, tool.description, ...tool.aliases].some(value => value.toLowerCase().includes(term)))
}
