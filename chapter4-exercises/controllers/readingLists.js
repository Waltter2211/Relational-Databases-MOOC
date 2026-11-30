const router = require('express').Router()
const { User, Blog, ReadingLists } = require('../models/index')
const { tokenExtractor } = require('../util/middlewares')

router.post('/', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.body.userId)
    if (!user) {
      const error = new Error()
      error.name = 'UserNotFoundError'
      throw error
    }
    const blog = await Blog.findByPk(req.body.blogId)
    if (!blog) {
      const error = new Error()
      error.name = 'BlogNotFoundError'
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
    if (readingList.userId !== req.decodedToken.id) {
      const error = new Error()
      error.name = 'NotCorrectUserForMarkingReadError'
      throw error
    }
    readingList.readState = req.body.read
    await readingList.save()
    return res.json({ readState: readingList.readState })
  } catch (error) {
    next(error)
  }
})

module.exports = router