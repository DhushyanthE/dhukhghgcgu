# Quantum Widget

A React widget for interacting with the Quantum Service, displaying real-time quantum coin flips and executing workflows.

## Features

- Real-time display of quantum coin flips using Socket.IO
- Execute quantum coin flip workflows
- Auto-commit results to Git via Git-Smarter
- Execute complete workflows with multiple steps

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

   The widget will be available at http://localhost:3000

## Configuration

The widget can be configured using environment variables in a `.env` file:

```
REACT_APP_API_URL=http://localhost:6000
```

## Usage

### Running a Quantum Coin Workflow

1. Enter the number of flips you want to perform
2. Click the "Run Quantum Coin Workflow" button
3. The results will be displayed in real-time as they are received from the server

### Executing a Full Workflow

1. Enter the number of flips you want to perform
2. Click the "Execute Full Workflow" button
3. The workflow will execute all steps (AGI planning, quantum coin flips, and Git commit)
4. The workflow status will be updated as steps are completed

## Integration with Other Services

This widget can be integrated with other services in the Kontour Coin platform:

- **AGI Orchestrator**: Replace the AGI planning stub with a real AGI orchestrator
- **Git-Smarter**: Enhance the auto-commit functionality with more advanced Git operations
- **IoT**: Add IoT data visualization
- **Genomics**: Add genomic data verification
- **ML**: Add ML model training and inference

## Component Structure

The widget consists of the following components:

- **App**: The main component that manages state and renders the UI
- **Control Panel**: Contains the form for configuring and executing workflows
- **Results Panel**: Displays the results of quantum coin flips in real-time

## Real-time Events

The widget listens for the following Socket.IO events:

- `quantum:flip`: Received when a quantum coin flip is performed
- `workflow:step`: Received when a workflow step is completed# Quantum Widget

A React widget for interacting with the Quantum Service, displaying real-time quantum coin flips and executing workflows.

## Features

- Real-time display of quantum coin flips using Socket.IO
- Execute quantum coin flip workflows
- Auto-commit results to Git via Git-Smarter
- Execute complete workflows with multiple steps

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

   The widget will be available at http://localhost:3000

## Configuration

The widget can be configured using environment variables in a `.env` file:

```
REACT_APP_API_URL=http://localhost:6000
```

## Usage

### Running a Quantum Coin Workflow

1. Enter the number of flips you want to perform
2. Click the "Run Quantum Coin Workflow" button
3. The results will be displayed in real-time as they are received from the server

### Executing a Full Workflow

1. Enter the number of flips you want to perform
2. Click the "Execute Full Workflow" button
3. The workflow will execute all steps (AGI planning, quantum coin flips, and Git commit)
4. The workflow status will be updated as steps are completed

## Integration with Other Services

This widget can be integrated with other services in the Kontour Coin platform:

- **AGI Orchestrator**: Replace the AGI planning stub with a real AGI orchestrator
- **Git-Smarter**: Enhance the auto-commit functionality with more advanced Git operations
- **IoT**: Add IoT data visualization
- **Genomics**: Add genomic data verification
- **ML**: Add ML model training and inference

## Component Structure

The widget consists of the following components:

- **App**: The main component that manages state and renders the UI
- **Control Panel**: Contains the form for configuring and executing workflows
- **Results Panel**: Displays the results of quantum coin flips in real-time

## Real-time Events

The widget listens for the following Socket.IO events:

- `quantum:flip`: Received when a quantum coin flip is performed
- `workflow:step`: Received when a workflow step is completed# Quantum Widget

A React widget for interacting with the Quantum Service, displaying real-time quantum coin flips and executing workflows.

## Features

- Real-time display of quantum coin flips using Socket.IO
- Execute quantum coin flip workflows
- Auto-commit results to Git via Git-Smarter
- Execute complete workflows with multiple steps

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

   The widget will be available at http://localhost:3000

## Configuration

The widget can be configured using environment variables in a `.env` file:

```
REACT_APP_API_URL=http://localhost:6000
```

## Usage

### Running a Quantum Coin Workflow

1. Enter the number of flips you want to perform
2. Click the "Run Quantum Coin Workflow" button
3. The results will be displayed in real-time as they are received from the server

### Executing a Full Workflow

1. Enter the number of flips you want to perform
2. Click the "Execute Full Workflow" button
3. The workflow will execute all steps (AGI planning, quantum coin flips, and Git commit)
4. The workflow status will be updated as steps are completed

## Integration with Other Services

This widget can be integrated with other services in the Kontour Coin platform:

- **AGI Orchestrator**: Replace the AGI planning stub with a real AGI orchestrator
- **Git-Smarter**: Enhance the auto-commit functionality with more advanced Git operations
- **IoT**: Add IoT data visualization
- **Genomics**: Add genomic data verification
- **ML**: Add ML model training and inference

## Component Structure

The widget consists of the following components:

- **App**: The main component that manages state and renders the UI
- **Control Panel**: Contains the form for configuring and executing workflows
- **Results Panel**: Displays the results of quantum coin flips in real-time

## Real-time Events

The widget listens for the following Socket.IO events:

- `quantum:flip`: Received when a quantum coin flip is performed
- `workflow:step`: Received when a workflow step is completed