import type { ListedPost } from './_includes/components/post-list.tsx'
import { SocialLinks } from './_includes/components/social-links.tsx'

export default class Home {
  data() {
    return {
      layout: 'layouts/base.11ty.tsx',
      title: 'Michael Moser',
      permalink: '/'
    }
  }

  render(data: { collections: { featuredPosts: ListedPost[] } }) {
    const { featuredPosts } = data.collections
    return (
      <>
        <h1>Michael Moser</h1>
        <p>
          I'm Michael Moser, a Staff Software Engineer in Montana. At Uplisting
          my job is less about any one feature and more about how the whole
          engineering team builds and ships: the architecture, the delivery
          pipeline and, lately, the setup AI agents work in as much as the one
          people work in. The part I find most interesting is usually what
          happens after something ships: whether a team can realistically run
          it, support it and keep changing it.
        </p>
        <p>This is where I write about building and running software.</p>
        <p class='social-links'>
          <SocialLinks />
        </p>
        {featuredPosts.length > 0 ? (
          <section id='featured'>
            <h2>Featured</h2>
            <ul>
              {featuredPosts.map((post) => (
                <li>
                  <a href={post.url}>{post.data.title}</a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </>
    )
  }
}
