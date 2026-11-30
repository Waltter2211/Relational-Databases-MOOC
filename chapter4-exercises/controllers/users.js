const router = require('express').Router()
const { User, Blog } = require('../models/index')

router.post('/', async (req, res, next) => {
  try {
    const user = await User.create(req.body)
    res.json(user)
  } catch (error) {
    error.name = 'UserCreationError'
    next(error)
  }
})

router.get('/', async (req, res) => {
  const users = await User.findAll({
    include: {
      model: Blog,
      attributes: {
        exclude: ['userId']
      }
    }
  })
  res.json(users)
})

router.put('/:username', async (req, res, next) => {
  try {
    const user = await User.findOne({ where: { username: req.params.username } })
    user.name = req.body.name
    await user.save()
    res.json(user)
  } catch (error) {
    next(error)
  }
})

router.get('/:id', async (req, res) => {
  let where = {}

  if (req.query.read) {
    where = {
      readState: req.query.read
    }
  }

  const user = await User.findByPk(req.params.id, {
    include: [
      {
        model: Blog,
        as: 'marked_blog',
        through: {
          attributes: ['id', 'readState'],
          where,
        },
        attributes: {
          exclude: ['userId', 'createdAt', 'updatedAt']
        }
      }
    ],
    attributes: ['name', 'username']
  })
  if (user) {
    res.json(user)
  } else {
    res.status(404).end()
  }
})

module.exports = router