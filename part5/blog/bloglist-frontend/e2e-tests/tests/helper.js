const backendUrl = 'http://localhost:3001'

const resetDb = async (request) => {
  await request.post(`${backendUrl}/api/testing/reset`)
}

const createUser = async (request, { username, name, password }) => {
  await request.post(`${backendUrl}/api/users`, {
    data: { username, name, password }
  })
}

const loginWith = async (page, username, password) => {
  await page.getByRole('link', { name: 'login' }).click()
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, { title, author, url }) => {
  await page.getByRole('link', { name: 'new blog' }).click()
  await page.getByLabel(/title/i).fill(title)
  await page.getByLabel(/author/i).fill(author)
  await page.getByLabel(/url/i).fill(url)
  await page.getByRole('button', { name: 'create', exact: true }).click()
}

export { resetDb, createUser, loginWith, createBlog }
