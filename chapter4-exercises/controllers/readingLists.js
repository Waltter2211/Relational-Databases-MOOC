const router = require('express').Router()
const { User, Blog, ReadingLists } = require('../models/index')
const { tokenExtractor } = require('../util/middlewares')

router.get('/', async (req, res) => {
  try {
    const readingList = await ReadingLists.get(`${baseUrl}/users/${testData.users[0].id}`)
    return res.json(readingList)
  } catch (error) {
    console.log(error)
  }
})

router.post('/', async (req, res, next) => {
  try {

    if (!req.body.blogId) {
      const error = new Error()
      error.name = 'BlogIdNotFoundError'
      throw error
    }

    if (!req.body.userId) {
      const error = new Error()
      error.name = 'UserIdNotFoundError'
      throw error
    }

    const blog = await Blog.findByPk(req.body.blogId)
    if (!blog) {
      const error = new Error()
      error.name = 'BlogNotFoundError'
      throw error
    }

    const user = await User.findByPk(req.body.userId)
    if (!user) {
      const error = new Error()
      error.name = 'UserNotFoundError'
      throw error
    }

    const existingBlog = await ReadingLists.findOne({ where: { blogId: blog.id, userId: user.id } })

    if (existingBlog) {
      const error = new Error()
      error.name = 'BlogAlreadyExistsError'
      throw error
    }

    const readingList = { userId: user.id, blogId: blog.id }
    const response = await ReadingLists.create(readingList)
    res.json(response)
  } catch (error) {
    next(error)
  }
})

router.put('/:id', tokenExtractor, async (req, res, next) => {
  try {
    const readingList = await ReadingLists.findByPk(req.params.id)

    if (!readingList) {
      const error = new Error()
      error.name = 'ReadingListNotFoundError'
      throw error
    }

    if (readingList.userId !== req.decodedToken.id) {
      const error = new Error()
      error.name = 'NotCorrectUserForMarkingReadError'
      throw error
    }
    readingList.read = req.body.read
    await readingList.save()
    return res.json({ read: readingList.read })
  } catch (error) {
    next(error)
  }
})

module.exports = router