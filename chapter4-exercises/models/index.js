const Blog = require('./blog')
const ReadingLists = require('./readingList')
const Session = require('./session')
const User = require('./user')

const syncModels = async () => {
  await User.sync({ alter: true })
  await Blog.sync({ alter: true })
}

User.hasMany(Blog)
Blog.belongsTo(User)

User.hasOne(Session)
Session.belongsTo(User)

User.belongsToMany(Blog, { through: ReadingLists, as: 'marked_blog' })
Blog.belongsToMany(User, { through: ReadingLists, as: 'reading_users' })

module.exports = {
  Blog, User, ReadingLists, Session, syncModels
}