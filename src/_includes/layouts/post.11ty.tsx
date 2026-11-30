import { html } from 'jsx-async-runtime'
import { formatPostDate, isoDate } from '#lib/dates.ts'
import { postNeighbours } from '#lib/posts.ts'
import type { ListedPost } from '../components/post-list.tsx'
import { PostNeighbours } from '../components/post-neighbours.tsx'

interface PostData {
  title: string
  draft?: boolean
  content: string
  page: { date: Date; url: string }
  collections: { posts: ListedPost[] }
  tags?: string[]
  tagVocabulary: Record<string, string>
}

export default class PostLayout {
  data() {
    return { layout: 'layouts/base.11ty.tsx', isPost: true }
  }

  render(data: PostData) {
    const { date } = data.page
    return (
      <>
        <article class='prose'>
          <h1>{data.title}</h1>
          {data.draft === true ? <p>Draft</p> : null}
          <p>
            <time datetime={isoDate(date)}>{formatPostDate(date)}</time>
          </p>
          <ul>
            {(data.tags ?? []).map((tag) => (
              <li>
                <a href={`/writing/tags/${tag}/`}>{data.tagVocabulary[tag]}</a>
              </li>
            ))}
          </ul>
          {html(data.content)}
        </article>
        <PostNeighbours
          {...postNeighbours(data.collections.posts, data.page.url)}
        />
      </>
    )
  }
}
