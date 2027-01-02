import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

describe('BlogForm', () => {
  it('calls createBlog with the right details when a new blog is created', async () => {
    const user = userEvent.setup()
    const createBlog = vi.fn().mockResolvedValue(true)
    render(<BlogForm createBlog={createBlog} />)

    await user.type(screen.getByLabelText(/title/i), 'Testing forms')
    await user.type(screen.getByLabelText(/author/i), 'Test Author')
    await user.type(screen.getByLabelText(/url/i), 'https://example.com/form')
    await user.click(screen.getByRole('button', { name: 'create' }))

    expect(createBlog).toHaveBeenCalledTimes(1)
    expect(createBlog).toHaveBeenCalledWith({
      title: 'Testing forms',
      author: 'Test Author',
      url: 'https://example.com/form'
    })
  })
})
