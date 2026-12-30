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
    mark: 'Aa', availability: 'Available', aliases: ['uppercase', 'lowercase'],
    view: () => import('./CaseConverter.vue'),
    description: 'Switch text between uppercase and lowercase.',
  },
  {
    id: 'TXT2', name: 'Text formatter', category: 'Text', route: '/tools/text-formatter',
    mark: '¶', availability: 'Available', aliases: ['trim', 'clean whitespace'],
    view: () => import('./TextFormatter.vue'),
    description: 'Trim line edges and normalize line breaks.',
  },
  {
    id: 'DEV1', name: 'JSON Formatter and Validator', category: 'Developer', route: '/tools/json-formatter',
    mark: '{ }', availability: 'Available', aliases: ['pretty print', 'minify'],
    view: () => import('./JsonFormatter.vue'),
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

export function discoverable(entries: readonly Tool[], includeUpcoming = false) {
  return entries.filter(tool => includeUpcoming || tool.availability === 'Available')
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

// The development preview retains informational routes; launch excludes them.
export const tools = discoverable(catalog, true)
export const categories = ['All', ...new Set(tools.map(tool => tool.category))] as const
export type Category = typeof categories[number]

export function filterTools(query: string, category: Category) {
  const term = query.trim().toLowerCase()
  return tools.filter(tool => (category === 'All' || tool.category === category) &&
    [tool.name, tool.category, tool.description, ...tool.aliases].some(value => value.toLowerCase().includes(term)))
}
