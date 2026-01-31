import { gql } from 'apollo-server'

export const typeDefs = gql`
  scalar JSON

  type WorkflowRun {
    workflowId: ID!
    status: String!
  }

  type StepEvent {
    workflowId: ID!
    stepName: String!
    timestamp: Float!
    result: JSON
  }

  type Mutation {
    startWorkflow(yaml: String!): WorkflowRun!
  }

  type Subscription {
    stepEvent(workflowId: ID): StepEvent!
  }

  type Query { 
    dummy: String 
    workflows: [WorkflowRun]
    workflow(id: ID!): WorkflowRun
  }
`