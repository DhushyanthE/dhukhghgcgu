# Quantum Blockchain Frontend

This is the frontend application for the Quantum Blockchain platform. It provides a user interface for interacting with the blockchain, quantum security features, and IoT integration.

## Features

- **Home Dashboard**: Overview of the blockchain network and key metrics
- **Blockchain Explorer**: Browse blocks, transactions, and blockchain data
- **Wallet**: Manage cryptocurrency assets and perform transactions
- **AI Lab**: Interact with AI prediction models for market analysis
- **Quantum Dashboard**: Monitor quantum security metrics and circuits
- **IoT Dashboard**: View and analyze IoT sensor data with blockchain integration
- **Workflow**: Manage and monitor quantum blockchain workflows

## Technologies Used

- React.js
- TypeScript
- React Router for navigation
- Chart.js for data visualization
- Ethers.js for blockchain interaction
- Axios for API requests

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the frontend directory
3. Install dependencies:

```bash
npm install
# or
yarn install
```

### Running the Development Server

```bash
npm start
# or
yarn start
```

The application will be available at http://localhost:3000.

### Building for Production

```bash
npm run build
# or
yarn build
```

## Project Structure

- `/src`: Source code
  - `/components`: Reusable UI components
  - `/contexts`: React context providers
  - `/pages`: Application pages
  - `/styles`: CSS styles
  - `/utils`: Utility functions
  - `App.tsx`: Main application component

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_CONTRACT_ADDRESS=your_contract_address
REACT_APP_KONTOUR_CONTRACT_ADDRESS=your_kontour_contract_address
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Submit a pull request

## License

This project is licensed under the MIT License.