export interface Tool {
  id: string
  name: string
  description: string
  category: 'Text' | 'Developer'
  route: `/tools/${string}`
  availability: 'Upcoming'
  keywords: readonly string[]
  capabilities?: readonly string[]
}

export const tools = [
  {
    id: 'TXT1', name: 'Case converter', category: 'Text', route: '/tools/case-converter',
    availability: 'Upcoming', keywords: ['uppercase', 'lowercase'],
    description: 'Switch text between uppercase and lowercase.',
  },
  {
    id: 'TXT2', name: 'Text formatter', category: 'Text', route: '/tools/text-formatter',
    availability: 'Upcoming', keywords: ['trim', 'clean whitespace'],
    description: 'Trim line edges and normalize line breaks.',
  },
  {
    id: 'DEV1', name: 'JSON formatter and validator', category: 'Developer', route: '/tools/json',
    availability: 'Upcoming', keywords: ['pretty print', 'minify'],
    description: 'Check JSON syntax and adjust indentation or compact the text.',
  },
  {
    id: 'DEV2', name: 'Base64 text', category: 'Developer', route: '/tools/base64',
    availability: 'Upcoming', keywords: ['encode', 'decode'],
    description: 'Convert UTF-8 text to and from Base64.',
  },
  {
    id: 'DEV3', name: 'URL component', category: 'Developer', route: '/tools/url-component',
    availability: 'Upcoming', keywords: ['percent encode', 'decode'],
    description: 'Encode or decode one part of a web address.',
  },
  {
    id: 'DEV4', name: 'UUID generator', category: 'Developer', route: '/tools/uuid',
    availability: 'Upcoming', keywords: ['GUID', 'random ID'], capabilities: ['secure randomness'],
    description: 'Create a random version 4 identifier.',
  },
] as const satisfies readonly Tool[]

export const categories = ['All', ...new Set(tools.map(tool => tool.category))] as const
export type Category = typeof categories[number]

export function filterTools(query: string, category: Category) {
  const term = query.trim().toLowerCase()
  return tools.filter(tool => (category === 'All' || tool.category === category) &&
    [tool.name, tool.category, tool.description, ...tool.keywords].some(value => value.toLowerCase().includes(term)))
}
