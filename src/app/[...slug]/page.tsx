import Link from 'next/link'
import { notFound } from 'next/navigation'
import Layout from '@/components/Layout'
import Bio from '@/components/Bio'
import { pageMetadata, siteTitle } from '@/lib/metadata'
import { getAllPosts, getExcerpt, renderPost } from '@/lib/posts'

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
}

interface BlogPostPageProps {
  params: Promise<{
    slug: string[]
  }>
}

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({
    slug: slug.split('/')
  }))
}

async function resolvePost(params: BlogPostPageProps['params']) {
  const slug = (await params).slug.join('/')
  const posts = getAllPosts()
  const index = posts.findIndex(post => post.slug === slug)
  if (index === -1) notFound()
  return { post: posts[index], previous: posts[index + 1], next: posts[index - 1] }
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { post } = await resolvePost(params)
  return pageMetadata(post.title, getExcerpt(post), post.date)
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { post, previous, next } = await resolvePost(params)

  return (
    <Layout title={siteTitle} isRootPath={false}>
      <article
        className="blog-post"
        itemScope
        itemType="http://schema.org/Article"
      >
        <header>
          <h1 itemProp="headline">{post.title}</h1>
          <p>{formatDate(post.date)}</p>
        </header>
        <section
          dangerouslySetInnerHTML={{ __html: renderPost(post) }}
          itemProp="articleBody"
        />
        <hr />
        <footer>
          <Bio />
        </footer>
      </article>
      <nav className="blog-post-nav">
        <ul
          style={{
            display: `flex`,
            flexWrap: `wrap`,
            justifyContent: `space-between`,
            listStyle: `none`,
            padding: 0,
          }}
        >
          <li>
            {previous && (
              <Link href={`/${previous.slug}`} rel="prev">
                ← {previous.title}
              </Link>
            )}
          </li>
          <li>
            {next && (
              <Link href={`/${next.slug}`} rel="next">
                {next.title} →
              </Link>
            )}
          </li>
        </ul>
      </nav>
    </Layout>
  )
}
