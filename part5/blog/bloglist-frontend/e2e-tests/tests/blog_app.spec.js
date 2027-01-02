import { test, expect } from '@playwright/test'
import { resetDb, createUser, loginWith, createBlog } from './helper'

const testUser = {
  username: 'tester',
  name: 'Test User',
  password: 'test123'
}

const secondUser = {
  username: 'other',
  name: 'Other User',
  password: 'other123'
}

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    await resetDb(request)
    await createUser(request, testUser)
    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, testUser.username, testUser.password)
      await expect(page.getByText(`${testUser.name} logged in`)).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, testUser.username, 'wrong-password')
      await expect(page.getByText('invalid username or password')).toBeVisible()
      await expect(page.getByText(`${testUser.name} logged in`)).not.toBeVisible()
    })
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await loginWith(page, testUser.username, testUser.password)
    })

    test('a new blog can be created', async ({ page }) => {
      const newBlog = {
        title: 'E2E testing with Playwright',
        author: 'Test Author',
        url: 'https://example.com/playwright'
      }

      await createBlog(page, newBlog)

      await expect(
        page.getByText(`${newBlog.title} ${newBlog.author}`, { exact: false })
      ).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      const newBlog = {
        title: 'A blog to like',
        author: 'Test Author',
        url: 'https://example.com/like'
      }

      await createBlog(page, newBlog)

      const blogItem = page.locator('.blog', { hasText: newBlog.title })
      await blogItem.getByRole('button', { name: 'view' }).click()
      await expect(blogItem.getByText('likes 0')).toBeVisible()
      await blogItem.getByRole('button', { name: 'like' }).click()
      await expect(blogItem.getByText('likes 1')).toBeVisible()
    })

    test('a blog can be deleted by its creator', async ({ page }) => {
      const newBlog = {
        title: 'A blog to delete',
        author: 'Test Author',
        url: 'https://example.com/delete'
      }

      await createBlog(page, newBlog)

      const blogItem = page.locator('.blog', { hasText: newBlog.title })
      await blogItem.getByRole('button', { name: 'view' }).click()

      page.once('dialog', dialog => dialog.accept())
      await blogItem.getByRole('button', { name: 'remove' }).click()

      await expect(blogItem).toHaveCount(0)
    })

    test('only the creator sees the remove button', async ({ page, request }) => {
      const newBlog = {
        title: 'A blog with a single owner',
        author: 'Test Author',
        url: 'https://example.com/owner'
      }

      await createBlog(page, newBlog)

      const blogItem = page.locator('.blog', { hasText: newBlog.title })
      await blogItem.getByRole('button', { name: 'view' }).click()
      await expect(blogItem.getByRole('button', { name: 'remove' })).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await createUser(request, secondUser)
      await loginWith(page, secondUser.username, secondUser.password)

      await blogItem.getByRole('button', { name: 'view' }).click()
      await expect(blogItem.getByRole('button', { name: 'remove' })).toHaveCount(0)
    })

    test('blogs are ordered by likes, most liked first', async ({ page, request }) => {
      const loginResponse = await request.post('http://localhost:3001/api/login', {
        data: {
          username: testUser.username,
          password: testUser.password
        }
      })
      const { token } = await loginResponse.json()

      const blogs = [
        { title: 'Least liked blog', author: 'Author A', url: 'https://example.com/a', likes: 1 },
        { title: 'Most liked blog', author: 'Author B', url: 'https://example.com/b', likes: 10 },
        { title: 'Middle liked blog', author: 'Author C', url: 'https://example.com/c', likes: 5 }
      ]

      for (const blog of blogs) {
        await request.post('http://localhost:3001/api/blogs', {
          headers: { Authorization: `Bearer ${token}` },
          data: blog
        })
      }

      await page.reload()

      const blogItems = page.locator('.blog')
      await expect(blogItems).toHaveCount(3)
      await expect(blogItems.nth(0)).toContainText('Most liked blog')
      await expect(blogItems.nth(1)).toContainText('Middle liked blog')
      await expect(blogItems.nth(2)).toContainText('Least liked blog')
    })
  })
})
