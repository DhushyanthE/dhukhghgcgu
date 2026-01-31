import React, { createContext, useContext, useEffect, useState } from 'react';
import { ApolloClient, InMemoryCache, ApolloProvider, split, HttpLink } from '@apollo/client';
import { getMainDefinition } from '@apollo/client/utilities';
import { WebSocketLink } from '@apollo/client/link/ws';
import { useWeb3 } from './Web3Provider';
import { useKontour } from './KontourProvider';

// Define the context type
interface RealtimeContextType {
  connected: boolean;
  lastBlockchainEvent: any | null;
  lastQuantumEvent: any | null;
  lastGenomicEvent: any | null;
  lastAgiEvent: any | null;
  subscribeToUserEvents: (userId: string) => void;
  unsubscribeFromUserEvents: () => void;
}

// Create the context
const RealtimeContext = createContext<RealtimeContextType>({
  connected: false,
  lastBlockchainEvent: null,
  lastQuantumEvent: null,
  lastGenomicEvent: null,
  lastAgiEvent: null,
  subscribeToUserEvents: () => {},
  unsubscribeFromUserEvents: () => {},
});

// Hook to use the realtime context
export const useRealtime = () => useContext(RealtimeContext);

// Provider component
export const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { account, token } = useWeb3();
  const { isInitialized } = useKontour();
  
  const [connected, setConnected] = useState(false);
  const [lastBlockchainEvent, setLastBlockchainEvent] = useState<any | null>(null);
  const [lastQuantumEvent, setLastQuantumEvent] = useState<any | null>(null);
  const [lastGenomicEvent, setLastGenomicEvent] = useState<any | null>(null);
  const [lastAgiEvent, setLastAgiEvent] = useState<any | null>(null);
  const [userSubscription, setUserSubscription] = useState<any | null>(null);
  
  // Create HTTP link
  const httpLink = new HttpLink({
    uri: process.env.REACT_APP_GRAPHQL_HTTP_URL || 'http://localhost:8030/graphql',
    headers: {
      authorization: token ? `Bearer ${token}` : '',
    },
  });
  
  // Create WebSocket link
  const wsLink = new WebSocketLink({
    uri: process.env.REACT_APP_GRAPHQL_WS_URL || 'ws://localhost:8030/graphql',
    options: {
      reconnect: true,
      connectionParams: {
        authorization: token ? `Bearer ${token}` : '',
      },
    },
  });
  
  // Split links based on operation type
  const splitLink = split(
    ({ query }) => {
      const definition = getMainDefinition(query);
      return (
        definition.kind === 'OperationDefinition' &&
        definition.operation === 'subscription'
      );
    },
    wsLink,
    httpLink
  );
  
  // Create Apollo Client
  const client = new ApolloClient({
    link: splitLink,
    cache: new InMemoryCache(),
  });
  
  // Handle WebSocket connection status
  useEffect(() => {
    const wsClient = (wsLink as any).subscriptionClient;
    
    const onConnected = () => {
      console.log('WebSocket connected');
      setConnected(true);
    };
    
    const onDisconnected = () => {
      console.log('WebSocket disconnected');
      setConnected(false);
    };
    
    wsClient.on('connected', onConnected);
    wsClient.on('disconnected', onDisconnected);
    
    return () => {
      wsClient.off('connected', onConnected);
      wsClient.off('disconnected', onDisconnected);
    };
  }, [wsLink]);
  
  // Subscribe to blockchain events
  useEffect(() => {
    if (!connected || !isInitialized) return;
    
    const blockchainSubscription = client.subscribe({
      query: gql`
        subscription BlockchainEvents {
          blockchainEvents {
            id
            type
            data
            timestamp
          }
        }
      `,
    }).subscribe({
      next: ({ data }) => {
        setLastBlockchainEvent(data.blockchainEvents);
      },
      error: (err) => console.error('Blockchain subscription error:', err),
    });
    
    return () => {
      blockchainSubscription.unsubscribe();
    };
  }, [connected, isInitialized, client]);
  
  // Subscribe to quantum events
  useEffect(() => {
    if (!connected || !isInitialized) return;
    
    const quantumSubscription = client.subscribe({
      query: gql`
        subscription QuantumEvents {
          quantumEvents {
            id
            type
            data
            timestamp
          }
        }
      `,
    }).subscribe({
      next: ({ data }) => {
        setLastQuantumEvent(data.quantumEvents);
      },
      error: (err) => console.error('Quantum subscription error:', err),
    });
    
    return () => {
      quantumSubscription.unsubscribe();
    };
  }, [connected, isInitialized, client]);
  
  // Subscribe to genomic events
  useEffect(() => {
    if (!connected || !isInitialized) return;
    
    const genomicSubscription = client.subscribe({
      query: gql`
        subscription GenomicEvents {
          genomicEvents {
            id
            type
            data
            timestamp
          }
        }
      `,
    }).subscribe({
      next: ({ data }) => {
        setLastGenomicEvent(data.genomicEvents);
      },
      error: (err) => console.error('Genomic subscription error:', err),
    });
    
    return () => {
      genomicSubscription.unsubscribe();
    };
  }, [connected, isInitialized, client]);
  
  // Subscribe to AGI events
  useEffect(() => {
    if (!connected || !isInitialized) return;
    
    const agiSubscription = client.subscribe({
      query: gql`
        subscription AgiEvents {
          agiEvents {
            id
            type
            data
            timestamp
          }
        }
      `,
    }).subscribe({
      next: ({ data }) => {
        setLastAgiEvent(data.agiEvents);
      },
      error: (err) => console.error('AGI subscription error:', err),
    });
    
    return () => {
      agiSubscription.unsubscribe();
    };
  }, [connected, isInitialized, client]);
  
  // Subscribe to user events
  const subscribeToUserEvents = (userId: string) => {
    if (!connected || !isInitialized) return;
    
    const userSubscription = client.subscribe({
      query: gql`
        subscription UserEvents($userId: ID!) {
          userEvents(userId: $userId) {
            id
            type
            data
            timestamp
          }
        }
      `,
      variables: { userId },
    }).subscribe({
      next: ({ data }) => {
        console.log('User event received:', data.userEvents);
        // Handle user events as needed
      },
      error: (err) => console.error('User events subscription error:', err),
    });
    
    setUserSubscription(userSubscription);
  };
  
  const unsubscribeFromUserEvents = () => {
    if (userSubscription) {
      userSubscription.unsubscribe();
      setUserSubscription(null);
    }
  };
  
  return (
    <RealtimeContext.Provider value={{
      connected,
      lastBlockchainEvent,
      lastQuantumEvent,
      lastGenomicEvent,
      lastAgiEvent,
      subscribeToUserEvents,
      unsubscribeFromUserEvents,
    }}>
      {children}
    </RealtimeContext.Provider>
  );
};
