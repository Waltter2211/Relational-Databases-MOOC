const express = require('express')
const router = express.Router()
const { sequelize } = require('../util/db')
const { Blog, User, Session, ReadingLists } = require('../models/index')

router.post('/', async (req, res) => {
  await Blog.destroy({ truncate: true, cascade: true, restartIdentity: true })
  await User.destroy({ truncate: true, cascade: true, restartIdentity: true })
  await ReadingLists.destroy({ truncate: true, cascade: true, restartIdentity: true })
  await Session.destroy({ truncate: true, cascade: true, restartIdentity: true })
  res.send('deleted')
})

module.exports = router