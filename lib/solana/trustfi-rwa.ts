// TrustFi v2 Busan — RWA 프로그램 클라이언트.
// Anchor IDL 기준. instruction discriminator는 sha256("global:<이름>") 앞 8바이트다.
// (값은 개발 시 node crypto로 계산해 하드코드했고, scripts/devnet-setup.mjs가 IDL과 대조한다.)
// Transfer Hook은 범위 밖이다 (12월 3일 관문).
// 트랜잭션 확인은 websocket이 아니라 HTTP 폴링(getSignatureStatuses)으로 한다.
// 샌드박스 이그레스 프록시가 websocket을 통과시키지 못하기 때문이다.

import {
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js"
import type { AssetClass } from "@/data/busan-assets"

export const TRUSTFI_RWA_PROGRAM_ID = new PublicKey(
  "Gd23DRLgam6LC2uYw8C6o9DU6HjcmRbNH5Swmvb7dyMK"
)

export const DEVNET_RPC_URL = "https://api.devnet.solana.com"

/** USDC 결제 토큰 (mainnet mint). GoPlus 실시간 검사 대상이다. */
export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"

export const ASSET_CLASS_BYTE: Record<AssetClass, number> = {
  carbon: 0,
  vessel: 1,
  port_logistics: 2,
}

export const ASSET_CLASS_LABEL: Record<AssetClass, string> = {
  carbon: "탄소 수익권",
  vessel: "선박 운항 수익권",
  port_logistics: "항만·물류 수익권",
}

// Anchor discriminators: sha256("global:<name>")[..8]
const DISCRIMINATOR = {
  initialize_registry: Buffer.from([189, 181, 20, 17, 174, 57, 249, 59]),
  register_asset: Buffer.from([21, 80, 155, 149, 117, 207, 235, 16]),
  add_to_whitelist: Buffer.from([157, 211, 52, 54, 144, 81, 5, 55]),
  record_purchase: Buffer.from([107, 25, 137, 125, 231, 17, 11, 60]),
}

function u64le(value: bigint): Buffer {
  const buf = Buffer.alloc(8)
  buf.writeBigUInt64LE(value)
  return buf
}

function u16le(value: number): Buffer {
  const buf = Buffer.alloc(2)
  buf.writeUInt16LE(value)
  return buf
}

export function registryPda(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("registry")],
    TRUSTFI_RWA_PROGRAM_ID
  )
}

export function assetPda(assetClass: AssetClass): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("asset"), Buffer.from([ASSET_CLASS_BYTE[assetClass]])],
    TRUSTFI_RWA_PROGRAM_ID
  )
}

export function whitelistPda(wallet: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("whitelist"), wallet.toBuffer()],
    TRUSTFI_RWA_PROGRAM_ID
  )
}

export function purchasePda(
  asset: PublicKey,
  buyer: PublicKey,
  nonce: bigint
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from("purchase"),
      asset.toBuffer(),
      buyer.toBuffer(),
      u64le(nonce),
    ],
    TRUSTFI_RWA_PROGRAM_ID
  )
}

export function initializeRegistryInstruction(authority: PublicKey) {
  const [registry] = registryPda()
  return new TransactionInstruction({
    programId: TRUSTFI_RWA_PROGRAM_ID,
    keys: [
      { pubkey: registry, isSigner: false, isWritable: true },
      { pubkey: authority, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data: DISCRIMINATOR.initialize_registry,
  })
}

export function registerAssetInstruction(
  authority: PublicKey,
  assetClass: AssetClass,
  name: string,
  estimatedYieldBps: number
) {
  const [registry] = registryPda()
  const [asset] = assetPda(assetClass)
  const nameBytes = Buffer.from(name, "utf-8")
  if (nameBytes.length > 32) throw new Error("자산 이름은 32바이트 이하여야 합니다")
  const data = Buffer.concat([
    DISCRIMINATOR.register_asset,
    Buffer.from([ASSET_CLASS_BYTE[assetClass]]),
    Buffer.from([nameBytes.length, 0, 0, 0]),
    nameBytes,
    u16le(estimatedYieldBps),
  ])
  return new TransactionInstruction({
    programId: TRUSTFI_RWA_PROGRAM_ID,
    keys: [
      { pubkey: registry, isSigner: false, isWritable: true },
      { pubkey: asset, isSigner: false, isWritable: true },
      { pubkey: authority, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data,
  })
}

export function addToWhitelistInstruction(authority: PublicKey, wallet: PublicKey) {
  const [registry] = registryPda()
  const [entry] = whitelistPda(wallet)
  const data = Buffer.concat([DISCRIMINATOR.add_to_whitelist, wallet.toBuffer()])
  return new TransactionInstruction({
    programId: TRUSTFI_RWA_PROGRAM_ID,
    keys: [
      { pubkey: registry, isSigner: false, isWritable: false },
      { pubkey: entry, isSigner: false, isWritable: true },
      { pubkey: authority, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data,
  })
}

/**
 * 구매 기록 트랜잭션을 만든다. 실제 USDC 이동은 없다.
 * amount는 데모 USDC 최소 단위(6 decimals) 기준의 기록용 수치다.
 * nonce는 같은 지갑이 같은 자산을 여러 번 살 수 있게 하는 일회성 값이다.
 */
export function recordPurchaseInstruction(
  buyer: PublicKey,
  assetClass: AssetClass,
  amount: bigint,
  nonce: bigint
) {
  const [asset] = assetPda(assetClass)
  const [whitelistEntry] = whitelistPda(buyer)
  const [purchase] = purchasePda(asset, buyer, nonce)
  const data = Buffer.concat([
    DISCRIMINATOR.record_purchase,
    Buffer.from([ASSET_CLASS_BYTE[assetClass]]),
    u64le(amount),
    u64le(nonce),
  ])
  const tx = new Transaction().add(
    new TransactionInstruction({
      programId: TRUSTFI_RWA_PROGRAM_ID,
      keys: [
        { pubkey: asset, isSigner: false, isWritable: true },
        { pubkey: whitelistEntry, isSigner: false, isWritable: false },
        { pubkey: purchase, isSigner: false, isWritable: true },
        { pubkey: buyer, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data,
    })
  )
  return { tx, purchase }
}

export type ConfirmResult = "finalized" | "confirmed" | "timeout" | "failed"

/**
 * 서명 상태를 HTTP 폴링으로 확인한다. websocket을 쓰지 않는다.
 * (이그레스 프록시가 websocket을 막기 때문에 web3.js의 기본 confirm은 타임아웃으로 실패한다.)
 */
export async function confirmSignatureByPolling(
  rpcUrl: string,
  signature: string,
  timeoutMs = 60_000
): Promise<ConfirmResult> {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    const res = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getSignatureStatuses",
        params: [[signature], { searchTransactionHistory: true }],
      }),
    })
    const json = await res.json()
    const status = json?.result?.value?.[0]
    if (status) {
      if (status.err) return "failed"
      if (status.confirmationStatus === "finalized") return "finalized"
      if (status.confirmationStatus === "confirmed") return "confirmed"
    }
    await new Promise((r) => setTimeout(r, 2000))
  }
  return "timeout"
}

export function explorerTxUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${signature}?cluster=devnet`
}

export function explorerAddressUrl(address: string): string {
  return `https://explorer.solana.com/address/${address}?cluster=devnet`
}
