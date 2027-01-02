import { useState, useEffect, useRef } from 'react'
import Blog from './components/Blog'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import BlogForm from './components/BlogForm'
import Toggleable from './components/Togglable'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const blogFormRef = useRef()

  const notificationTimer = useRef(null)

  const notify = (message, isError = false) => {
    setNotification({ message, isError })
    clearTimeout(notificationTimer.current)
    notificationTimer.current = setTimeout(() => setNotification(null), 5000)
  }

  useEffect(() => {
    return () => clearTimeout(notificationTimer.current)
  }, [])


  const handleLogin = async event => {
    event.preventDefault()
    try {
      const user = await loginService.login({ username, password })
      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(user))
      setUser(user)
      blogService.setToken(user.token)
      setUsername('')
      setPassword('')
    } catch (error) {
      notify(error.response?.data?.error ?? error.message, true)
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      const blogs = await blogService.getAll()
      setBlogs(blogs)
    }
    fetchData()
  }, [])

  useEffect(() => {
    const loggedUser = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUser) {
      const user = JSON.parse(loggedUser)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const handleLogout = () => {
    setUser(null)
    blogService.setToken(null)
    window.localStorage.removeItem('loggedBlogappUser')
  }

  const createBlog = async (blog) => {
    try {
      const newBlog = await blogService.create(blog)
      setBlogs(prev => prev.concat(newBlog))
      blogFormRef.current.toggleVisibility()
      notify(`a new blog ${newBlog.title} by ${newBlog.author} added`)
      return true
    } catch (error) {
      notify(error.response?.data?.error ?? error.message, true)
      return false
    }
  }

  const updateBlog = async (blog) => {
    try {
      const updatedBlog = await blogService.update(blog)
      setBlogs(prev => prev.map(blog => blog.id === updatedBlog.id ? updatedBlog : blog))
      notify(`updated ${updatedBlog.title} success`)
    } catch (error) {
      notify(error.response?.data?.error ?? error.message, true)
      return false
    }
  }

  const deleteBlog = async (toRemoveBlog) => {
    if (!window.confirm(`Remove ${toRemoveBlog.title} by ${toRemoveBlog.author}`)) {
      return
    }

    try {
      await blogService.remove(toRemoveBlog.id)
      setBlogs(prev => prev.filter(blog => blog.id !== toRemoveBlog.id))
      notify(`remove ${toRemoveBlog.title} by ${toRemoveBlog.author} success`)
    } catch (error) {
      notify(error.response?.data?.error ?? error.message, true)
      return false
    }
  }

  return (
    <div>
      {!user && (
        <div>
          <h2> log in to application </h2>
          <Notification notification={notification} />
          <LoginForm
            username={username}
            password={password}
            setUsername={setUsername}
            setPassword={setPassword}
            handleLogin={handleLogin} />
        </div>
      )}
      {user &&
        (
          <div>
            <h2>blogs</h2>
            <Notification notification={notification} />
            <div>
              <label>
                {user.name} logged in <button onClick={handleLogout}>logout</button>
              </label>
            </div>
            <Toggleable buttonLabel='create new blog' ref={blogFormRef}>
              <BlogForm createBlog={createBlog} />
            </Toggleable>
            {
              [...blogs]
                .sort((aBlog, bBlog) => bBlog.likes - aBlog.likes)
                .map(blog =>
                  <Blog
                    key={blog.id}
                    blog={blog}
                    user={user}
                    updateBlog={updateBlog}
                    deleteBlog={deleteBlog}
                  />)
            }
          </div>
        )
      }
    </div>
  )
}

export default App
