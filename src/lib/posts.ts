import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { Nodes } from 'hast'
import { cache } from 'react'
import { remark } from 'remark'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeStringify from 'rehype-stringify'

const postsDirectory = path.join(process.cwd(), 'content/blog')
const markdown = remark()
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeStringify)

interface BlogPost {
  slug: string
  title: string
  date: string
  description?: string
  body: string
}

export const getAllPosts = cache((): BlogPost[] => {
  return fs.readdirSync(postsDirectory, { recursive: true, encoding: 'utf8' })
    .filter(file => path.basename(file) === 'index.md')
    .map(file => {
      const source = fs.readFileSync(path.join(postsDirectory, file), 'utf8')
      const { data, content } = matter(source)
      return {
        slug: path.dirname(file).split(path.sep).join('/'),
        title: data.title || 'Untitled',
        date: data.date instanceof Date ? data.date.toISOString() : data.date || '1970-01-01',
        description: data.description,
        body: content,
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date))
})

// Share the parsed tree between generateMetadata and the article renderer.
const parseMarkdown = cache((source: string) => markdown.runSync(markdown.parse(source)))

export function renderPost(post: BlogPost): string {
  return markdown.stringify(parseMarkdown(post.body))
}

function plainText(node: Nodes): string {
  if (node.type === 'text') return node.value
  if (node.type !== 'element') return ''
  if (node.tagName === 'br') return ' '
  if (['iframe', 'script', 'style', 'pre'].includes(node.tagName)) return ''
  return node.children.map(plainText).join('')
}

export function getExcerpt(post: BlogPost): string {
  const tree = parseMarkdown(post.description?.trim() || post.body)
  for (const node of tree.children) {
    if (node.type !== 'element' || node.tagName !== 'p') continue
    const text = plainText(node).replace(/\s+/g, ' ').trim()
    if (!text) continue
    const preview = Array.from(text).slice(0, 160).join('')
    if (preview === text) return text

    // Prefer a complete sentence, then a word boundary, leaving room for the ellipsis.
    const sentence = preview.match(/^.*[.!?](?=\s)/)
    if (sentence) return sentence[0]
    const end = preview.lastIndexOf(' ')
    return (end > 0 ? preview.slice(0, end) : Array.from(preview).slice(0, -1).join('')) + '…'
  }
  return post.title
}
