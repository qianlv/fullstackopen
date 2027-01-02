import { Card, CardContent, Typography, Stack, Button, Link } from '@mui/material'

const Blog = ({ user, blog, updateBlog, deleteBlog }) => {
  if (!blog) {
    return null
  }

  const incLikes = async () => {
    await updateBlog({
      ...blog,
      likes: blog.likes + 1,
    })
  }

  return (
    <Card className='blog' sx={{ mt: 2 }}>
      <CardContent>
        <Typography variant='h5' component='h2' gutterBottom>
          {blog.title}
        </Typography>
        <Typography variant='subtitle1' color='text.secondary' gutterBottom>
          {blog.author}
        </Typography>
        <Link href={blog.url} target='_blank' rel='noopener noreferrer' sx={{ display: 'block', mb: 1 }}>
          {blog.url}
        </Link>
        <Stack direction='row' spacing={2} alignItems='center'>
          <Typography variant='body1'>
            likes {blog.likes}
          </Typography>
          {
            user && (
              <Button variant='contained' size='small' onClick={incLikes}>
                like
              </Button>
            )
          }
          {
            user?.username === blog.user?.username && (
              <Button variant='outlined' color='error' size='small' onClick={() => deleteBlog(blog)}>
                remove
              </Button>
            )
          }
        </Stack>
      </CardContent>
    </Card>
  )
}

export default Blog
