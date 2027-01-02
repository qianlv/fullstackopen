import { useState } from 'react'

const Blog = ({ user, blog, updateBlog, deleteBlog }) => {
  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5
  }

  const [showDetail, setShowDetail] = useState(false)
  if (!showDetail) {
    return (
      <div className='blog' style={blogStyle}>
        {blog.title} {blog.author}
        <button onClick={() => setShowDetail(true)}>view</button>
      </div>
    )
  }

  const incLikes = async () => {
    await updateBlog({
      ...blog,
      likes: blog.likes + 1,
    })
  }

  return (
    <div className='blog' style={blogStyle}>
      <div>
        {blog.title}
        <button onClick={() => setShowDetail(false)}>hide</button>
      </div>
      <div>{blog.url}</div>
      <div>
        likes {blog.likes}
        <button onClick={incLikes}>like</button>
      </div>
      <div>{blog.author}</div>
      {
        user.username === blog.user?.username
        &&
        <div>
          <button onClick={() => deleteBlog(blog)}>remove</button>
        </div>
      }
    </div>
  )

}

export default Blog
