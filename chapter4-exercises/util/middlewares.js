const { Blog, User, Session } = require('../models/index')
const { SECRET } = require('../util/config')
const jwt = require('jsonwebtoken')

const blogFinder = async (req, res, next) => {
  try {
    req.blog = await Blog.findByPk(req.params.id)
    if (!req.blog) {
      const error = new Error()
      error.name = 'BlogNotFoundError'
      throw error
    }
    next()
  } catch (error) {
    next(error)
  }
}

const tokenExtractor = async (req, res, next) => {
  const authorization = req.get('authorization')
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    try {
      req.decodedToken = jwt.verify(authorization.substring(7), SECRET)
      const token = authorization.substring(7)
      const validSession = await Session.findOne({
        where: {
          token: token,
          userId: req.decodedToken.id
        },
        include: {
          model: User,
          attributes: ['disabled']
        }
      })
      if (!validSession || validSession.user.disabled) {
        return res.status(401).json({ error: 'session is invalid or user is disabled' })
      }
    } catch {
      return res.status(401).json({ error: 'token invalid' })
    }
  } else {
    return res.status(401).json({ error: 'token missing' })
  }
  next()
}

const yearValidator = (req, res, next) => {
  try {
    const setYear = req.body.yearWritten
    if (setYear < 1991) {
      return res.status(401).json({ error: 'year too low' })
    }
    if (setYear > new Date().getFullYear()) {
      return res.status(401).json({ error: 'year too high' })
    }
    next()
  } catch (error) {
    return res.status(401).json({ error: 'please enter a year' })
  }
}

const errorHandler = (error, request, response, next) => {
  console.error(error.name)

  if (error.name === 'TypeError') {
    return response.status(400).send({ error: 'malformatted id' })
  }

  if (error.name === 'BlogIdNotFoundError') {
    return response.status(400).send({ error: 'blog with this id was not found' })
  }

  if (error.name === 'UserIdNotFoundError') {
    return response.status(400).send({ error: 'user with this id was not found' })
  }

  if (error.name === 'BlogNotFoundError') {
    return response.status(404).send({ error: 'blog was not found' })
  }

  if (error.name === 'UserNotFoundError') {
    return response.status(404).send({ error: 'user was not found' })
  }

  if (error.name === 'BlogAlreadyExistsError') {
    return response.status(400).send({ error: 'this blog already exists in the reading list' })
  }

  if (error.name === 'SequelizeValidationError') {
    return response.status(400).send({ error: 'blog body has a wrong format' })
  }

  if (error.name === 'SequelizeDatabaseError') {
    return response.status(400).send({ error: 'request url is wrong format' })
  }

  if (error.name === 'UserCreationError') {
    if (error.errors[0].type === 'unique violation')
      return response.status(400).send({ error: 'email is not unique' })
    else if (error.errors[0].type === 'Validation error')
      return response.status(400).send({ error: 'username must be a valid email address' })
  }

  if (error.name === 'ReadingListNotFoundError') {
    return response.status(404).send({ error: 'reading list was not found' })
  }

  if (error.name === 'NotCorrectUserForDeletionError') {
    return response.status(400).send({ error: 'user cannot delete this blog' })
  }

  if (error.name === 'NotCorrectUserForMarkingReadError') {
    return response.status(401).send({ error: 'user cannot mark this blog as read' })
  }

  next(error)
}

module.exports = { blogFinder, errorHandler, tokenExtractor, yearValidator }