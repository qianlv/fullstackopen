import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const blog = {
  id: '1',
  title: 'Component testing is done with react-testing-library',
  author: 'Test Author',
  url: 'https://example.com/component-testing',
  likes: 5,
  user: {
    id: 'u1',
    username: 'tester',
    name: 'Test User'
  }
}

describe('Blog', () => {
  it('renders title and author but not url or likes by default', () => {
    render(
      <Blog
        blog={blog}
        user={{ username: 'other' }}
        updateBlog={vi.fn()}
        deleteBlog={vi.fn()}
      />
    )

    expect(screen.getByText(blog.title, { exact: false })).toBeInTheDocument()
    expect(screen.getByText(blog.author, { exact: false })).toBeInTheDocument()
    expect(screen.queryByText(blog.url)).not.toBeInTheDocument()
    expect(screen.queryByText(/likes/)).not.toBeInTheDocument()
  })

  it('shows url and likes when the view button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <Blog
        blog={blog}
        user={{ username: 'other' }}
        updateBlog={vi.fn()}
        deleteBlog={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: 'view' }))

    expect(screen.getByText(blog.url)).toBeInTheDocument()
    expect(screen.getByText(`likes ${blog.likes}`)).toBeInTheDocument()
  })

  it('calls the update handler twice when like is clicked twice', async () => {
    const user = userEvent.setup()
    const updateBlog = vi.fn().mockResolvedValue(true)
    render(
      <Blog
        blog={blog}
        user={{ username: 'other' }}
        updateBlog={updateBlog}
        deleteBlog={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: 'view' }))
    const likeButton = screen.getByRole('button', { name: 'like' })
    await user.click(likeButton)
    await user.click(likeButton)

    expect(updateBlog).toHaveBeenCalledTimes(2)
  })
})
