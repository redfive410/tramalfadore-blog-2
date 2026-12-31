import Link from 'next/link'
import Layout from '@/components/Layout'
import Bio from '@/components/Bio'
import { pageMetadata, siteTitle } from '@/lib/metadata'
import { getAllPosts, getExcerpt } from '@/lib/posts'

export const metadata = pageMetadata('All posts', "Jimmy's React Experiment")

export default function BlogIndex() {
  const posts = getAllPosts()

  if (posts.length === 0) {
    return (
      <Layout title={siteTitle} isRootPath={true}>
        <Bio />
        <p>
          No blog posts found. Add markdown posts to &quot;content/blog&quot;.
        </p>
      </Layout>
    )
  }

  return (
    <Layout title={siteTitle} isRootPath={true}>
      <Bio />
      <ol style={{ listStyle: `none` }}>
        {posts.map(post => {
          const title = post.title || post.slug

          return (
            <li key={post.slug}>
              <article
                className="post-list-item"
                itemScope
                itemType="http://schema.org/Article"
              >
                <header>
                  <h2>
                    <Link href={`/${post.slug}`} itemProp="url">
                      <span itemProp="headline">{title}</span>
                    </Link>
                  </h2>
                  <small>{post.date}</small>
                </header>
                <section>
                  <p itemProp="description">{getExcerpt(post)}</p>
                </section>
              </article>
            </li>
          )
        })}
      </ol>
    </Layout>
  )
}
