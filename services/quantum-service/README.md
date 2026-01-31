# Quantum Service

A microservice that provides quantum-style coin flips with AGI planning and Git-Smarter integration.

## Features

- Quantum coin flips with real-time updates via Socket.IO
- AGI planning stub for workflow orchestration
- Git-Smarter integration for auto-committing results
- Complete workflow execution with multiple steps

## API Endpoints

### AGI Planning

```
POST /agi/plan
```

Create an AGI plan for quantum coin flips.

**Request Body:**
```json
{
  "params": {
    "flips": 3
  }
}
```

**Response:**
```json
{
  "workflowId": "1625097836452",
  "plan": [
    {
      "type": "quantumCoin",
      "params": {
        "flips": 3
      }
    }
  ]
}
```

### Quantum Coin Flips

```
POST /quantum/coin
```

Perform quantum-style coin flips.

**Request Body:**
```json
{
  "flips": 3,
  "workflowId": "1625097836452" // Optional
}
```

**Response:**
```json
{
  "id": "1625097836452",
  "timestamp": 1625097836452,
  "results": ["H", "T", "H"],
  "summary": {
    "heads": 2,
    "tails": 1
  }
}
```

### Git-Smarter Commit

```
POST /git/commit
```

Commit results to Git.

**Request Body:**
```json
{
  "path": "results/quantum_flip_1625097836452.json",
  "content": {
    "id": "1625097836452",
    "results": ["H", "T", "H"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "path": "results/quantum_flip_1625097836452.json"
}
```

### Get All Results

```
GET /quantum/results
```

Get all quantum results.

**Response:**
```json
[
  {
    "id": "1625097836452",
    "timestamp": 1625097836452,
    "results": ["H", "T", "H"],
    "summary": {
      "heads": 2,
      "tails": 1
    }
  }
]
```

### Get Specific Result

```
GET /quantum/results/:id
```

Get a specific quantum result.

**Response:**
```json
{
  "id": "1625097836452",
  "timestamp": 1625097836452,
  "results": ["H", "T", "H"],
  "summary": {
    "heads": 2,
    "tails": 1
  }
}
```

### Execute Workflow

```
POST /workflow/execute
```

Execute a complete workflow with multiple steps.

**Request Body:**
```json
{
  "workflow": {
    "name": "quantum-coin-demo",
    "steps": [
      {
        "name": "plan_flip",
        "type": "agiPlan",
        "params": {
          "goal": "Flip a quantum-style coin 3 times"
        }
      },
      {
        "name": "do_flip",
        "type": "quantumCoin",
        "params": {
          "flips": 3
        }
      },
      {
        "name": "commit_results",
        "type": "gitCommit",
        "params": {
          "path": "results/quantum_coin_${workflowId}.json"
        }
      }
    ]
  }
}
```

**Response:**
```json
{
  "workflowId": "1625097836452",
  "status": "completed",
  "results": [
    {
      "name": "plan_flip",
      "type": "agiPlan",
      "params": {
        "goal": "Flip a quantum-style coin 3 times"
      },
      "result": {
        "workflowId": "1625097836452",
        "plan": [
          {
            "type": "quantumCoin",
            "params": {
              "flips": 3
            }
          }
        ]
      },
      "timestamp": 1625097836452
    },
    {
      "name": "do_flip",
      "type": "quantumCoin",
      "params": {
        "flips": 3
      },
      "result": {
        "id": "1625097836452",
        "timestamp": 1625097836452,
        "results": ["H", "T", "H"],
        "summary": {
          "heads": 2,
          "tails": 1
        }
      },
      "timestamp": 1625097836452
    },
    {
      "name": "commit_results",
      "type": "gitCommit",
      "params": {
        "path": "results/quantum_coin_1625097836452.json"
      },
      "result": {
        "success": true,
        "path": "results/quantum_coin_1625097836452.json"
      },
      "timestamp": 1625097836452
    }
  ]
}
```

## Real-time Events

The service uses Socket.IO to broadcast real-time events:

- `quantum:flip` - Emitted when a quantum coin flip is performed
- `quantum:history` - Emitted when a client connects, containing the last 10 results
- `workflow:step` - Emitted when a workflow step is completed

## Running the Service

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the service:
   ```bash
   npm run dev
   ```

   The service will be available at http://localhost:6000# Quantum Service

A microservice that provides quantum-style coin flips with AGI planning and Git-Smarter integration.

## Features

- Quantum coin flips with real-time updates via Socket.IO
- AGI planning stub for workflow orchestration
- Git-Smarter integration for auto-committing results
- Complete workflow execution with multiple steps

## API Endpoints

### AGI Planning

```
POST /agi/plan
```

Create an AGI plan for quantum coin flips.

**Request Body:**
```json
{
  "params": {
    "flips": 3
  }
}
```

**Response:**
```json
{
  "workflowId": "1625097836452",
  "plan": [
    {
      "type": "quantumCoin",
      "params": {
        "flips": 3
      }
    }
  ]
}
```

### Quantum Coin Flips

```
POST /quantum/coin
```

Perform quantum-style coin flips.

**Request Body:**
```json
{
  "flips": 3,
  "workflowId": "1625097836452" // Optional
}
```

**Response:**
```json
{
  "id": "1625097836452",
  "timestamp": 1625097836452,
  "results": ["H", "T", "H"],
  "summary": {
    "heads": 2,
    "tails": 1
  }
}
```

### Git-Smarter Commit

```
POST /git/commit
```

Commit results to Git.

**Request Body:**
```json
{
  "path": "results/quantum_flip_1625097836452.json",
  "content": {
    "id": "1625097836452",
    "results": ["H", "T", "H"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "path": "results/quantum_flip_1625097836452.json"
}
```

### Get All Results

```
GET /quantum/results
```

Get all quantum results.

**Response:**
```json
[
  {
    "id": "1625097836452",
    "timestamp": 1625097836452,
    "results": ["H", "T", "H"],
    "summary": {
      "heads": 2,
      "tails": 1
    }
  }
]
```

### Get Specific Result

```
GET /quantum/results/:id
```

Get a specific quantum result.

**Response:**
```json
{
  "id": "1625097836452",
  "timestamp": 1625097836452,
  "results": ["H", "T", "H"],
  "summary": {
    "heads": 2,
    "tails": 1
  }
}
```

### Execute Workflow

```
POST /workflow/execute
```

Execute a complete workflow with multiple steps.

**Request Body:**
```json
{
  "workflow": {
    "name": "quantum-coin-demo",
    "steps": [
      {
        "name": "plan_flip",
        "type": "agiPlan",
        "params": {
          "goal": "Flip a quantum-style coin 3 times"
        }
      },
      {
        "name": "do_flip",
        "type": "quantumCoin",
        "params": {
          "flips": 3
        }
      },
      {
        "name": "commit_results",
        "type": "gitCommit",
        "params": {
          "path": "results/quantum_coin_${workflowId}.json"
        }
      }
    ]
  }
}
```

**Response:**
```json
{
  "workflowId": "1625097836452",
  "status": "completed",
  "results": [
    {
      "name": "plan_flip",
      "type": "agiPlan",
      "params": {
        "goal": "Flip a quantum-style coin 3 times"
      },
      "result": {
        "workflowId": "1625097836452",
        "plan": [
          {
            "type": "quantumCoin",
            "params": {
              "flips": 3
            }
          }
        ]
      },
      "timestamp": 1625097836452
    },
    {
      "name": "do_flip",
      "type": "quantumCoin",
      "params": {
        "flips": 3
      },
      "result": {
        "id": "1625097836452",
        "timestamp": 1625097836452,
        "results": ["H", "T", "H"],
        "summary": {
          "heads": 2,
          "tails": 1
        }
      },
      "timestamp": 1625097836452
    },
    {
      "name": "commit_results",
      "type": "gitCommit",
      "params": {
        "path": "results/quantum_coin_1625097836452.json"
      },
      "result": {
        "success": true,
        "path": "results/quantum_coin_1625097836452.json"
      },
      "timestamp": 1625097836452
    }
  ]
}
```

## Real-time Events

The service uses Socket.IO to broadcast real-time events:

- `quantum:flip` - Emitted when a quantum coin flip is performed
- `quantum:history` - Emitted when a client connects, containing the last 10 results
- `workflow:step` - Emitted when a workflow step is completed

## Running the Service

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the service:
   ```bash
   npm run dev
   ```

   The service will be available at http://localhost:6000# Quantum Service

A microservice that provides quantum-style coin flips with AGI planning and Git-Smarter integration.

## Features

- Quantum coin flips with real-time updates via Socket.IO
- AGI planning stub for workflow orchestration
- Git-Smarter integration for auto-committing results
- Complete workflow execution with multiple steps

## API Endpoints

### AGI Planning

```
POST /agi/plan
```

Create an AGI plan for quantum coin flips.

**Request Body:**
```json
{
  "params": {
    "flips": 3
  }
}
```

**Response:**
```json
{
  "workflowId": "1625097836452",
  "plan": [
    {
      "type": "quantumCoin",
      "params": {
        "flips": 3
      }
    }
  ]
}
```

### Quantum Coin Flips

```
POST /quantum/coin
```

Perform quantum-style coin flips.

**Request Body:**
```json
{
  "flips": 3,
  "workflowId": "1625097836452" // Optional
}
```

**Response:**
```json
{
  "id": "1625097836452",
  "timestamp": 1625097836452,
  "results": ["H", "T", "H"],
  "summary": {
    "heads": 2,
    "tails": 1
  }
}
```

### Git-Smarter Commit

```
POST /git/commit
```

Commit results to Git.

**Request Body:**
```json
{
  "path": "results/quantum_flip_1625097836452.json",
  "content": {
    "id": "1625097836452",
    "results": ["H", "T", "H"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "path": "results/quantum_flip_1625097836452.json"
}
```

### Get All Results

```
GET /quantum/results
```

Get all quantum results.

**Response:**
```json
[
  {
    "id": "1625097836452",
    "timestamp": 1625097836452,
    "results": ["H", "T", "H"],
    "summary": {
      "heads": 2,
      "tails": 1
    }
  }
]
```

### Get Specific Result

```
GET /quantum/results/:id
```

Get a specific quantum result.

**Response:**
```json
{
  "id": "1625097836452",
  "timestamp": 1625097836452,
  "results": ["H", "T", "H"],
  "summary": {
    "heads": 2,
    "tails": 1
  }
}
```

### Execute Workflow

```
POST /workflow/execute
```

Execute a complete workflow with multiple steps.

**Request Body:**
```json
{
  "workflow": {
    "name": "quantum-coin-demo",
    "steps": [
      {
        "name": "plan_flip",
        "type": "agiPlan",
        "params": {
          "goal": "Flip a quantum-style coin 3 times"
        }
      },
      {
        "name": "do_flip",
        "type": "quantumCoin",
        "params": {
          "flips": 3
        }
      },
      {
        "name": "commit_results",
        "type": "gitCommit",
        "params": {
          "path": "results/quantum_coin_${workflowId}.json"
        }
      }
    ]
  }
}
```

**Response:**
```json
{
  "workflowId": "1625097836452",
  "status": "completed",
  "results": [
    {
      "name": "plan_flip",
      "type": "agiPlan",
      "params": {
        "goal": "Flip a quantum-style coin 3 times"
      },
      "result": {
        "workflowId": "1625097836452",
        "plan": [
          {
            "type": "quantumCoin",
            "params": {
              "flips": 3
            }
          }
        ]
      },
      "timestamp": 1625097836452
    },
    {
      "name": "do_flip",
      "type": "quantumCoin",
      "params": {
        "flips": 3
      },
      "result": {
        "id": "1625097836452",
        "timestamp": 1625097836452,
        "results": ["H", "T", "H"],
        "summary": {
          "heads": 2,
          "tails": 1
        }
      },
      "timestamp": 1625097836452
    },
    {
      "name": "commit_results",
      "type": "gitCommit",
      "params": {
        "path": "results/quantum_coin_1625097836452.json"
      },
      "result": {
        "success": true,
        "path": "results/quantum_coin_1625097836452.json"
      },
      "timestamp": 1625097836452
    }
  ]
}
```

## Real-time Events

The service uses Socket.IO to broadcast real-time events:

- `quantum:flip` - Emitted when a quantum coin flip is performed
- `quantum:history` - Emitted when a client connects, containing the last 10 results
- `workflow:step` - Emitted when a workflow step is completed

## Running the Service

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the service:
   ```bash
   npm run dev
   ```

   The service will be available at http://localhost:6000