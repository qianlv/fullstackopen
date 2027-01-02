import { test, expect } from '@playwright/test'
import { resetDb, createUser, loginWith, createBlog } from './helper'

const testUser = {
  username: 'tester',
  name: 'Test User',
  password: 'test123'
}

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    await resetDb(request)
    await createUser(request, testUser)
    await page.goto('/')
  })

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, testUser.username, testUser.password)

      await expect(page).toHaveURL('/')
      await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
      await expect(page.getByRole('link', { name: 'login' })).toHaveCount(0)
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, testUser.username, 'wrong-password')

      await expect(page.getByText('invalid username or password')).toBeVisible()
      await expect(page).toHaveURL(/\/login$/)
      await expect(page.getByRole('button', { name: 'logout' })).toHaveCount(0)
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

      await expect(page).toHaveURL('/')
      await expect(page.getByRole('link', { name: newBlog.title })).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      const newBlog = {
        title: 'A blog to like',
        author: 'Test Author',
        url: 'https://example.com/like'
      }

      await createBlog(page, newBlog)
      await page.getByRole('link', { name: newBlog.title }).click()

      await expect(page).toHaveURL(/\/blogs\/.+$/)
      await expect(page.getByText('likes 0')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('a blog can be deleted by its creator', async ({ page }) => {
      const newBlog = {
        title: 'A blog to delete',
        author: 'Test Author',
        url: 'https://example.com/delete'
      }

      await createBlog(page, newBlog)
      await page.getByRole('link', { name: newBlog.title }).click()

      page.once('dialog', dialog => dialog.accept())
      await page.getByRole('button', { name: 'remove' }).click()

      await expect(page).toHaveURL('/')
      await expect(page.getByRole('link', { name: newBlog.title })).toHaveCount(0)
    })
  })
})
