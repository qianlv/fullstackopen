import {
  Routes, Route, Link
} from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import BlogForm from './components/BlogForm'
import blogService from './services/blogs'
import BlogList from './components/BlogList'
import Blog from './components/Blog'
import { useNavigate, useMatch } from 'react-router-dom'

import { Box, AppBar, Toolbar, Button, Typography } from '@mui/material'

const App = () => {
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const [blogs, setBlogs] = useState([])
  const navigate = useNavigate()
  const notificationTimer = useRef(null)

  const notify = (text, type = 'error') => {
    setNotification({ text, type })
    clearTimeout(notificationTimer.current)
    notificationTimer.current = setTimeout(() => setNotification(null), 5000)
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const blogs = await blogService.getAll()
        setBlogs(blogs)
      } catch (error) {
        setNotification({
          text: error.response?.data?.error ?? error.message,
          type: 'error'
        })
        clearTimeout(notificationTimer.current)
        notificationTimer.current = setTimeout(() => setNotification(null), 5000)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    return () => clearTimeout(notificationTimer.current)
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
    navigate('/')
  }

  const createBlog = async (blog) => {
    try {
      const newBlog = await blogService.create(blog)
      setBlogs(prev => prev.concat(newBlog))
      notify(`a new blog ${newBlog.title} by ${newBlog.author} added`, 'success')
      navigate('/')
      return true
    } catch (error) {
      notify(error.response?.data?.error ?? error.message)
      return false
    }
  }

  const updateBlog = async (blog) => {
    try {
      const updatedBlog = await blogService.update(blog)
      setBlogs(prev => prev.map(blog => blog.id === updatedBlog.id ? updatedBlog : blog))
      notify(`updated ${updatedBlog.title} success`, 'success')
    } catch (error) {
      notify(error.response?.data?.error ?? error.message)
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
      notify(`removed ${toRemoveBlog.title} by ${toRemoveBlog.author}`, 'success')
      navigate('/')
    } catch (error) {
      notify(error.response?.data?.error ?? error.message)
      return false
    }
  }

  const match = useMatch('/blogs/:id')
  const blog = match
    ? blogs.find(blog => blog.id === match.params.id)
    : null

  const hoverStyle = { '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' } }

  return (
    <Box sx={{ p: 2 }}>
      <AppBar position='static'>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Blog App
          </Typography>
          <Button color="inherit" component={Link} to="/" sx={hoverStyle}>blogs</Button>
          {
            user &&
            <Button color="inherit" component={Link} to="/create" sx={hoverStyle}>new blog</Button>
          }
          {
            user === null ?
              <Button color="inherit" component={Link} to="/login" sx={hoverStyle}>login</Button>
              :
              <Button color="inherit" onClick={handleLogout}>logout</Button>
          }
        </Toolbar>
      </AppBar>

      <Box sx={{ mt: 2 }}>
        <Notification notification={notification} />

        <Routes>
          <Route path="/blogs/:id" element={
            <Blog user={user} blog={blog} updateBlog={updateBlog} deleteBlog={deleteBlog} />
          } />
          <Route path='/' element={
            <BlogList user={user} blogs={blogs} />
          } />
          <Route path='/create' element={
            <BlogForm createBlog={createBlog} />
          } />
          <Route path='/login' element={
            <LoginForm setUser={setUser} notify={notify} />
          } />
        </Routes>
      </Box>
    </Box>
  )

}

export default App
