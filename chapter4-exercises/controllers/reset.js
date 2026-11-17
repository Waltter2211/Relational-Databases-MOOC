const express = require('express')
const router = express.Router()
const { sequelize } = require('../util/db')
const { Blog, User } = require('../models')

router.get('/', async (req, res) => {
    res.status(200).end('toimii')
})

router.post('/', async (req, res) => {
    /* await sequelize.truncate({ cascade: true }) */
    await Blog.destroy({ truncate: true, cascade: true, restartIdentity: true })
    await User.destroy({ truncate: true, cascade: true, restartIdentity: true })
    res.send('deleted')
})

module.exports = router