const _ = require('lodash')

const dummy = () => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((total, blog) => {
    return total + blog.likes
  }, 0)
}

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }
  let mostLikeBlog = blogs[0]
  blogs.forEach((blog) => {
    if (mostLikeBlog.likes < blog.likes) {
      mostLikeBlog = blog
    }
  })
  return mostLikeBlog
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }
  const counts = _.countBy(blogs, 'author')
  const [author, count] = _.maxBy(_.entries(counts), ([, n]) => n)
  return {
    author,
    blogs: count
  }
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }
  const author2Blogs = _.groupBy(blogs, 'author')
  const authorLikes = _.map(author2Blogs, (authorBlogs, author) => {
    return {
      author,
      likes: _.sumBy(authorBlogs, 'likes')
    }
  })
  return _.maxBy(authorLikes, 'likes')
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}
