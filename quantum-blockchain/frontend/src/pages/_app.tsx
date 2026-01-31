import type { AppProps } from 'next/app'
import { WalletAdapterProvider } from '@solana/wallet-adapter-react'
import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets'
import { WalletProvider } from '../contexts/WalletContext'
import '../styles/globals.css'

const wallets = [
  new PhantomWalletAdapter(),
  new SolflareWalletAdapter()
]

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <WalletAdapterProvider wallets={wallets} autoConnect>
      <WalletProvider>
        <Component {...pageProps} />
      </WalletProvider>
    </WalletAdapterProvider>
  )
}

export default MyApp