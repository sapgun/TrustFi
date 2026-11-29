// Devnet 구매 검증 — TrustFi v2 Busan (1회성).
// payer를 구매자로 해서 record_purchase를 실제로 보내고, 구매 기록 계정이 생겼는지 확인한다.
// UI가 만드는 것과 같은 instruction 바이트를 쓴다.
// 사용법:
//   DEVNET_PAYER_PATH=~/tmp/devnet-payer.json node scripts/devnet-purchase-test.mjs [carbon|vessel|port_logistics] [USDC금액]
// 확인은 HTTP 폴링으로 한다 (websocket 미사용). 키를 출력하지 않는다.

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

const CLASS_BYTE = { carbon: 0, vessel: 1, port_logistics: 2 }
const assetArg = process.argv[2] ?? "carbon"
const usdcAmount = Number(process.argv[3] ?? "100")
if (!(assetArg in CLASS_BYTE)) throw new Error("자산은 carbon|vessel|port_logistics 중 하나")
if (!Number.isFinite(usdcAmount) || usdcAmount <= 0) throw new Error("금액이 잘못됐습니다")

function disc(name) {
  return createHash("sha256").update(`global:${name}`).digest().subarray(0, 8)
}
function u64le(v) {
  const b = Buffer.alloc(8)
  b.writeBigUInt64LE(BigInt(v))
  return b
}

const payerPath = process.env.DEVNET_PAYER_PATH
if (!payerPath) throw new Error("DEVNET_PAYER_PATH가 필요합니다")
const payer = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync(payerPath, "utf-8")))
)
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

const cls = CLASS_BYTE[assetArg]
const [asset] = PublicKey.findProgramAddressSync(
  [Buffer.from("asset"), Buffer.from([cls])],
  PROGRAM_ID
)
const [whitelistEntry] = PublicKey.findProgramAddressSync(
  [Buffer.from("whitelist"), payer.publicKey.toBuffer()],
  PROGRAM_ID
)
const amount = BigInt(Math.round(usdcAmount * 1_000_000))
const nonce = BigInt(Date.now()) * 1000n + BigInt(Math.floor(Math.random() * 1000))
const [purchase] = PublicKey.findProgramAddressSync(
  [Buffer.from("purchase"), asset.toBuffer(), payer.publicKey.toBuffer(), u64le(nonce)],
  PROGRAM_ID
)

const data = Buffer.concat([
  Buffer.from(disc("record_purchase")),
  Buffer.from([cls]),
  u64le(amount),
  u64le(nonce),
])
const tx = new Transaction().add(
  new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: asset, isSigner: false, isWritable: true },
      { pubkey: whitelistEntry, isSigner: false, isWritable: false },
      { pubkey: purchase, isSigner: false, isWritable: true },
      { pubkey: payer.publicKey, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data,
  })
)
tx.feePayer = payer.publicKey
tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
const sig = await connection.sendTransaction(tx, [payer])
console.log("전송됨:", sig)
const status = await confirm(sig)
console.log("확정 상태:", status)

const info = await connection.getAccountInfo(purchase)
if (!info) throw new Error("구매 기록 계정을 찾을 수 없습니다")
const slot = Number(new DataView(info.data.buffer, info.data.byteOffset + 80, 8).getBigUint64(0, true))
const storedAmount = new DataView(info.data.buffer, info.data.byteOffset + 72, 8).getBigUint64(0, true)
console.log("구매 기록 계정:", purchase.toBase58())
console.log("기록된 슬롯:", slot)
console.log("기록된 금액(최소 단위):", storedAmount.toString())
console.log("구매 검증 완료")
console.log("서명:", sig)
