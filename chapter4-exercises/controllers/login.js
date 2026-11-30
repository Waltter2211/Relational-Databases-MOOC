const jwt = require('jsonwebtoken')
const router = require('express').Router()

const { SECRET } = require('../util/config')
const { User, Session } = require('../models/index')
const { tokenExtractor } = require('../util/middlewares')

router.post('/', async (req, res) => {
  const body = req.body

  const user = await User.findOne({
    where: {
      username: body.username
    }
  })

  const passwordCorrect = body.password === user.password

  if (!(user && passwordCorrect)) {
    return res.status(401).json({
      error: 'invalid username or password'
    })
  }

  const userForToken = {
    name: user.name,
    username: user.username,
    id: user.id,
  }

  const token = jwt.sign(userForToken, SECRET)

  await Session.destroy({
    where: {
      userId: user.id
    }
  })
  await Session.create({ token: token, userId: user.id })

  res
    .status(200)
    .send({ token, username: user.username, name: user.name })
})

router.delete('/logout', tokenExtractor, async (req, res) => {
  await Session.destroy({
    where: {
      userId: req.decodedToken.id
    }
  })

  res.send({ message: 'logged out' })
})

module.exports = router