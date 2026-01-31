import { ApolloServer } from 'apollo-server'
import dotenv from 'dotenv'
import { typeDefs } from './schema.js'
import { resolvers } from './resolvers.js'

dotenv.config()
const server = new ApolloServer({
  typeDefs,
  resolvers,
  subscriptions: { path: '/subscriptions' },
  context: ({ req, connection }) => {
    // For subscriptions, the context is connection
    if (connection) {
      return connection.context;
    }
    
    // For queries and mutations, the context is req
    return { req };
  }
})

server.listen(process.env.PORT || 7000).then(({ url, subscriptionsUrl }) => {
  console.log(`🚀 Mariner API ready at ${url}`)
  console.log(`🚀 Subscriptions at ${subscriptionsUrl}`)
})