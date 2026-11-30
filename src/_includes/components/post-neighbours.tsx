import { postNeighbours } from '#lib/posts.ts'
import type { ListedPost } from './post-list.tsx'

function NeighbourLink({
  className,
  label,
  post
}: {
  className: string
  label: string
  post: ListedPost
}) {
  return (
    <li class={className}>
      <a href={post.url}>
        <span>{label}</span> <strong>{post.data.title}</strong>
      </a>
    </li>
  )
}

export function PostNeighbours({
  posts,
  url
}: {
  posts: ListedPost[]
  url: string
}) {
  const { older, newer } = postNeighbours(posts, url)
  return (
    <nav class='post-neighbours no-print' aria-label='More writing'>
      <ul>
        {older ? (
          <NeighbourLink
            className='post-neighbours-older'
            label='Older'
            post={older}
          />
        ) : null}
        <li class='post-neighbours-index'>
          <a href='/writing/'>Index</a>
        </li>
        {newer ? (
          <NeighbourLink
            className='post-neighbours-newer'
            label='Newer'
            post={newer}
          />
        ) : null}
      </ul>
    </nav>
  )
}
