import type { Component } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import type { IconName } from './icons'

export const categoryLabels = {
  All: 'All tools',
  Image: 'Image Tools',
  Media: 'Video and Music/Audio Tools',
  Text: 'Text Tools',
  PDF: 'PDF Tools',
  Developer: 'Coding Tools',
  Security: 'Security Tools',
  Codes: 'QR & Barcode Tools',
  Math: 'Math & Conversion',
} as const
export type Category = keyof typeof categoryLabels
const categoryIcons = {
  All: 'apps', Image: 'image', Media: 'video', Text: 'text-font', PDF: 'document-pdf',
  Developer: 'code', Security: 'shield', Codes: 'qr-code', Math: 'calculator',
} as const satisfies Record<Category, IconName>

interface Metadata {
  id: string
  name: string
  description: string
  category: Exclude<Category, 'All'>
  route: `/tools/${string}`
  mark: IconName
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
    mark: 'text-case-title', availability: 'Available', aliases: ['uppercase', 'lowercase'],
    view: () => import('./CaseConverter.vue'),
    description: 'Switch text between uppercase and lowercase.',
  },
  {
    id: 'TXT2', name: 'Text formatter', category: 'Text', route: '/tools/text-formatter',
    mark: 'text-align-left', availability: 'Available', aliases: ['trim', 'clean whitespace'],
    view: () => import('./TextFormatter.vue'),
    description: 'Trim line edges and normalize line breaks.',
  },
  {
    id: 'DEV1', name: 'JSON Formatter and Validator', category: 'Developer', route: '/tools/json-formatter',
    mark: 'braces', availability: 'Available', aliases: ['pretty print', 'minify'],
    view: () => import('./JsonFormatter.vue'),
    description: 'Check JSON syntax and adjust indentation or compact the text.',
  },
  {
    id: 'DEV2', name: 'Base64 text', category: 'Developer', route: '/tools/base64',
    mark: 'document-data', availability: 'Available', aliases: ['encode', 'decode'],
    view: () => import('./Base64Text.vue'),
    description: 'Convert UTF-8 text to and from Base64.',
  },
  {
    id: 'DEV3', name: 'URL component', category: 'Developer', route: '/tools/url-component',
    mark: 'link', availability: 'Available', aliases: ['percent encode', 'decode'],
    view: () => import('./UrlComponent.vue'),
    description: 'Encode or decode one part of a web address.',
  },
  {
    id: 'DEV4', name: 'UUID generator', category: 'Developer', route: '/tools/uuid',
    mark: 'fingerprint', availability: 'Available', aliases: ['GUID', 'random ID'], capabilities: ['secure randomness'],
    view: () => import('./UuidGenerator.vue'),
    description: 'Create a random version 4 identifier.',
  },
  {
    id: 'CODE1', name: 'QR code generator', category: 'Codes', route: '/tools/qr-code',
    mark: 'qr-code', availability: 'Available', aliases: ['qrcode', 'square code', 'png'],
    view: () => import('./QrGenerator.vue'),
    description: 'Turn text or a link into a scannable PNG image.',
  },
  {
    id: 'MATH1', name: 'Length converter', category: 'Math', route: '/tools/length',
    mark: 'ruler', availability: 'Available', aliases: ['distance', 'metric', 'metres', 'km', 'cm'],
    view: () => import('./LengthConverter.vue'),
    description: 'Convert between kilometers, meters and centimeters.',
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
export const categories = (Object.keys(categoryLabels) as Category[]).map(name => ({
  name, label: categoryLabels[name], icon: categoryIcons[name], count: filterTools('', name).length,
}))

export function filterTools(query: string, category: Category) {
  const term = query.trim().toLowerCase()
  return tools.filter(tool => (category === 'All' || tool.category === category) &&
    [tool.name, tool.category, categoryLabels[tool.category], tool.description, ...tool.aliases].some(value => value.toLowerCase().includes(term)))
}
