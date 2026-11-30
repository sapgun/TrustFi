"use client"

import dynamic from "next/dynamic"

// WalletMultiButton은 브라우저 전용이라 SSR을 끄고 불러온다.
const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((mod) => mod.WalletMultiButton),
  { ssr: false }
)

export function WalletConnectButton() {
  return <WalletMultiButton />
}
