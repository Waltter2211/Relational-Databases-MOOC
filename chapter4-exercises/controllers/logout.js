const router = require('express').Router()
const { Session } = require("../models/index")
const { tokenExtractor } = require("../util/middlewares")

router.delete('/', tokenExtractor, async (req, res) => {
  await Session.destroy({
    where: {
      userId: req.decodedToken.id
    }
  })

  res.status(204).json({ message: 'logged out' })
})

module.exports = router