import { PubSub } from 'apollo-server'
import amqp from 'amqplib'
export const pubsub = new PubSub()
const STEP_EVENT = 'STEP_EVENT'

// In-memory store for workflows
const workflows = new Map();

let channel
async function initAMQP() {
  try {
    const conn = await amqp.connect(process.env.RABBIT_URL)
    channel = await conn.createChannel()
    await channel.assertQueue(process.env.WORKFLOW_QUEUE)
    await channel.assertQueue(process.env.RESULTS_QUEUE)

    // Consume results → publish GraphQL subscription
    channel.consume(
      process.env.RESULTS_QUEUE,
      msg => {
        const evt = JSON.parse(msg.content.toString())
        pubsub.publish(STEP_EVENT, { stepEvent: evt })
        
        // Update workflow status if needed
        if (workflows.has(evt.workflowId)) {
          const workflow = workflows.get(evt.workflowId);
          if (evt.status) {
            workflow.status = evt.status;
          }
        }
        
        channel.ack(msg)
      }
    )
    console.log('AMQP connection established')
  } catch (error) {
    console.error('Failed to connect to AMQP:', error)
    console.log('Using in-memory event bus instead')
    
    // Setup fallback mechanism for demo purposes
    setInterval(() => {
      workflows.forEach((workflow, workflowId) => {
        if (workflow.status === 'RUNNING') {
          const stepEvent = {
            workflowId,
            stepName: `step-${Math.floor(Math.random() * 5) + 1}`,
            timestamp: Date.now(),
            result: { status: 'completed', data: { value: Math.random() } }
          }
          pubsub.publish(STEP_EVENT, { stepEvent })
        }
      })
    }, 5000)
  }
}
initAMQP()

export const resolvers = {
  Query: { 
    dummy: () => 'ok',
    workflows: () => Array.from(workflows.values()),
    workflow: (_, { id }) => workflows.get(id) || null
  },

  Mutation: {
    startWorkflow: async (_, { yaml }) => {
      const workflowId = Date.now().toString()
      const workflowRun = { workflowId, status: 'STARTED', yaml }
      
      workflows.set(workflowId, workflowRun)
      
      try {
        if (channel) {
          channel.sendToQueue(
            process.env.WORKFLOW_QUEUE,
            Buffer.from(JSON.stringify({ workflowId, yaml }))
          )
        } else {
          // Simulate workflow start for demo purposes
          setTimeout(() => {
            workflowRun.status = 'RUNNING'
            const stepEvent = {
              workflowId,
              stepName: 'initialization',
              timestamp: Date.now(),
              result: { status: 'started' }
            }
            pubsub.publish(STEP_EVENT, { stepEvent })
          }, 1000)
        }
      } catch (error) {
        console.error('Error starting workflow:', error)
        workflowRun.status = 'ERROR'
      }
      
      return workflowRun
    }
  },

  Subscription: {
    stepEvent: {
      subscribe: (_, { workflowId }) => pubsub.asyncIterator(STEP_EVENT),
      resolve: (payload, args) => {
        if (!args.workflowId || payload.stepEvent.workflowId === args.workflowId)
          return payload.stepEvent
        return null
      }
    }
  }
}