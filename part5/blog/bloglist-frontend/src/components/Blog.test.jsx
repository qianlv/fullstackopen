import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import Blog from './Blog'

const blog = {
  id: '1',
  title: 'Component testing is done with react-testing-library',
  author: 'Test Author',
  url: 'https://example.com/component-testing',
  likes: 5,
  user: {
    id: 'u1',
    username: 'creator',
    name: 'Creator'
  }
}

describe('Blog', () => {
  it('shows blog info and likes to unauthenticated users, but no buttons', () => {
    render(
      <Blog
        blog={blog}
        user={null}
        updateBlog={vi.fn()}
        deleteBlog={vi.fn()}
      />
    )

    expect(screen.getByText(blog.title)).toBeInTheDocument()
    expect(screen.getByText(blog.author)).toBeInTheDocument()
    expect(screen.getByText(blog.url)).toBeInTheDocument()
    expect(screen.getByText(`likes ${blog.likes}`)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'like' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'remove' })).not.toBeInTheDocument()
  })

  it('shows only the like button to a logged-in user who is not the creator', () => {
    render(
      <Blog
        blog={blog}
        user={{ username: 'other' }}
        updateBlog={vi.fn()}
        deleteBlog={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'remove' })).not.toBeInTheDocument()
  })

  it('shows both the like and remove buttons to the creator', () => {
    render(
      <Blog
        blog={blog}
        user={{ username: 'creator' }}
        updateBlog={vi.fn()}
        deleteBlog={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'remove' })).toBeInTheDocument()
  })
})
