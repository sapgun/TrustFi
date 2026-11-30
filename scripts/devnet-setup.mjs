// Devnet setup — TrustFi v2 Busan (1회성).
// 프로그램 배포 후: 레지스트리 초기화, 자산 3종 등록, payer 지갑 화이트리스트.
// 사용법:
//   DEVNET_PAYER_PATH=~/tmp/devnet-payer.json HELIUS_API_KEY=<key> node scripts/devnet-setup.mjs
// HELIUS_API_KEY가 없으면 공개 devnet RPC를 쓴다. 이미 존재하는 계정은 건너뛴다.
// 확인은 getSignatureStatuses HTTP 폴링으로 한다 (websocket 미사용).
// 이 스크립트는 키를 출력하지 않는다.

import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js"

const PROGRAM_ID = new PublicKey("Gd23DRLgam6LC2uYw8C6o9DU6HjcmRbNH5Swmvb7dyMK")
const RPC_URL = process.env.HELIUS_API_KEY
  ? `https://devnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`
  : "https://api.devnet.solana.com"

function disc(name) {
  return createHash("sha256").update(`global:${name}`).digest().subarray(0, 8)
}
function u64le(v) {
  const b = Buffer.alloc(8)
  b.writeBigUInt64LE(BigInt(v))
  return b
}
function u16le(v) {
  const b = Buffer.alloc(2)
  b.writeUInt16LE(v)
  return b
}

// lib/solana/trustfi-rwa.ts의 하드코드 값과 대조한다.
const EXPECTED = {
  initialize_registry: [189, 181, 20, 17, 174, 57, 249, 59],
  register_asset: [21, 80, 155, 149, 117, 207, 235, 16],
  add_to_whitelist: [157, 211, 52, 54, 144, 81, 5, 55],
  record_purchase: [107, 25, 137, 125, 231, 17, 11, 60],
}
for (const [name, bytes] of Object.entries(EXPECTED)) {
  const got = [...disc(name)]
  if (got.join(",") !== bytes.join(",")) {
    throw new Error(`discriminator 불일치: ${name}`)
  }
}
console.log("discriminator 대조 OK (IDL 기준)")

const payerPath = process.env.DEVNET_PAYER_PATH
if (!payerPath) throw new Error("DEVNET_PAYER_PATH가 필요합니다")
const payer = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync(payerPath, "utf-8")))
)
console.log("payer:", payer.publicKey.toBase58())

const connection = new Connection(RPC_URL, "confirmed")

async function confirm(sig) {
  const start = Date.now()
  while (Date.now() - start < 60_000) {
    const { value } = await connection.getSignatureStatuses([sig], {
      searchTransactionHistory: true,
    })
    const st = value[0]
    if (st) {
      if (st.err) throw new Error(`tx 실패: ${sig} ${JSON.stringify(st.err)}`)
      if (st.confirmationStatus === "finalized" || st.confirmationStatus === "confirmed")
        return st.confirmationStatus
    }
    await new Promise((r) => setTimeout(r, 2000))
  }
  throw new Error(`확정 시간 초과: ${sig}`)
}

async function send(ixs) {
  const tx = new Transaction().add(...ixs)
  tx.feePayer = payer.publicKey
  tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
  const sig = await connection.sendTransaction(tx, [payer])
  const status = await confirm(sig)
  return { sig, status }
}

const [registry] = PublicKey.findProgramAddressSync([Buffer.from("registry")], PROGRAM_ID)
const assetPda = (cls) =>
  PublicKey.findProgramAddressSync(
    [Buffer.from("asset"), Buffer.from([cls])],
    PROGRAM_ID
  )[0]
const whitelistPda = (wallet) =>
  PublicKey.findProgramAddressSync(
    [Buffer.from("whitelist"), wallet.toBuffer()],
    PROGRAM_ID
  )[0]

// 1) 레지스트리
if (await connection.getAccountInfo(registry)) {
  console.log("registry: 이미 존재, 건너뜀")
} else {
  const { sig, status } = await send([
    new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: registry, isSigner: false, isWritable: true },
        { pubkey: payer.publicKey, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data: Buffer.from(disc("initialize_registry")),
    }),
  ])
  console.log(`registry: 초기화 완료 (${status}) ${sig}`)
}

// 2) 자산 3종 (이름 32바이트 이하, 수익률은 추정치 bp)
const assets = [
  { cls: 0, name: "carbon-revenue", yieldBps: 700, label: "탄소 수익권" },
  { cls: 1, name: "vessel-revenue", yieldBps: 600, label: "선박 운항 수익권" },
  { cls: 2, name: "port-logistics", yieldBps: 500, label: "항만·물류 수익권" },
]
for (const a of assets) {
  const asset = assetPda(a.cls)
  if (await connection.getAccountInfo(asset)) {
    console.log(`asset ${a.label}: 이미 존재, 건너뜀 (${asset.toBase58()})`)
    continue
  }
  const nameBytes = Buffer.from(a.name, "utf-8")
  const data = Buffer.concat([
    Buffer.from(disc("register_asset")),
    Buffer.from([a.cls]),
    Buffer.from([nameBytes.length, 0, 0, 0]),
    nameBytes,
    u16le(a.yieldBps),
  ])
  const { sig, status } = await send([
    new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: registry, isSigner: false, isWritable: true },
        { pubkey: asset, isSigner: false, isWritable: true },
        { pubkey: payer.publicKey, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data,
    }),
  ])
  console.log(`asset ${a.label}: 등록 완료 (${status}) ${sig} -> ${asset.toBase58()}`)
}

// 3) payer 지갑 화이트리스트 (데모 구매 테스트용)
const entry = whitelistPda(payer.publicKey)
const existing = await connection.getAccountInfo(entry)
if (existing && existing.data.length > 40 && existing.data[40] === 1) {
  console.log("whitelist: payer 이미 등록됨, 건너뜀")
} else {
  const { sig, status } = await send([
    new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: registry, isSigner: false, isWritable: false },
        { pubkey: entry, isSigner: false, isWritable: true },
        { pubkey: payer.publicKey, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data: Buffer.concat([
        Buffer.from(disc("add_to_whitelist")),
        payer.publicKey.toBuffer(),
      ]),
    }),
  ])
  console.log(`whitelist: payer 등록 완료 (${status}) ${sig}`)
}

console.log("setup 완료")
console.log("registry:", registry.toBase58())
for (const a of assets) console.log(`asset ${a.label}:`, assetPda(a.cls).toBase58())
