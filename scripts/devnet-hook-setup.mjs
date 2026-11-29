// Devnet Transfer Hook setup — TrustFi v2 Busan Phase 3 (1회성).
// 1) initialize_hook_metas 호출로 mint의 extra account metas 목록 생성
// 2) 지갑 B를 화이트리스트에 등록 (지갑 C는 등록하지 않음 — 음성 테스트용)
// 사용법:
//   DEVNET_PAYER_PATH=~/tmp/devnet-payer.json HELIUS_API_KEY=<key> node scripts/devnet-hook-setup.mjs <MINT>
// 확인은 getSignatureStatuses HTTP 폴링으로 한다 (websocket 미사용).
// 이 스크립트는 키를 출력하지 않는다 (pubkey만 출력).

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

const MINT = new PublicKey(process.argv[2])
if (!MINT) throw new Error("mint 주소가 필요합니다")

function disc(name) {
  return createHash("sha256").update(`global:${name}`).digest().subarray(0, 8)
}

const payerPath = process.env.DEVNET_PAYER_PATH
if (!payerPath) throw new Error("DEVNET_PAYER_PATH가 필요합니다")
const payer = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync(payerPath, "utf-8")))
)
const walletB = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync("/home/hatch/tmp/hook-wallet-b.json", "utf-8")))
)
const walletC = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync("/home/hatch/tmp/hook-wallet-c.json", "utf-8")))
)
console.log("payer:", payer.publicKey.toBase58())
console.log("wallet B (화이트리스트 예정):", walletB.publicKey.toBase58())
console.log("wallet C (미등록):", walletC.publicKey.toBase58())
console.log("mint:", MINT.toBase58())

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
const whitelistPda = (wallet) =>
  PublicKey.findProgramAddressSync(
    [Buffer.from("whitelist"), wallet.toBuffer()],
    PROGRAM_ID
  )[0]
const [extraMetas] = PublicKey.findProgramAddressSync(
  [Buffer.from("extra-account-metas"), MINT.toBuffer()],
  PROGRAM_ID
)

// 1) extra account metas 목록 생성
if (await connection.getAccountInfo(extraMetas)) {
  console.log("extra metas: 이미 존재, 건너뜀", extraMetas.toBase58())
} else {
  const { sig, status } = await send([
    new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: extraMetas, isSigner: false, isWritable: true },
        { pubkey: MINT, isSigner: false, isWritable: false },
        { pubkey: payer.publicKey, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data: Buffer.from(disc("initialize_hook_metas")),
    }),
  ])
  console.log(`extra metas: 생성 완료 (${status}) ${sig} -> ${extraMetas.toBase58()}`)
}

// 2) 지갑 B 화이트리스트 등록
const entryB = whitelistPda(walletB.publicKey)
const existingB = await connection.getAccountInfo(entryB)
if (existingB && existingB.data.length > 40 && existingB.data[40] === 1) {
  console.log("whitelist B: 이미 등록됨, 건너뜀")
} else {
  const { sig, status } = await send([
    new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: registry, isSigner: false, isWritable: false },
        { pubkey: entryB, isSigner: false, isWritable: true },
        { pubkey: payer.publicKey, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data: Buffer.concat([
        Buffer.from(disc("add_to_whitelist")),
        walletB.publicKey.toBuffer(),
      ]),
    }),
  ])
  console.log(`whitelist B: 등록 완료 (${status}) ${sig}`)
}

// 3) 확인: extra metas 계정 내용 + C 미등록 확인
const metasInfo = await connection.getAccountInfo(extraMetas)
console.log("extra metas 계정 크기:", metasInfo?.data.length ?? 0, "바이트")
console.log("whitelist PDA (B):", entryB.toBase58())
console.log("whitelist PDA (C):", whitelistPda(walletC.publicKey).toBase58())
const entryC = await connection.getAccountInfo(whitelistPda(walletC.publicKey))
console.log("whitelist C 계정 존재 여부:", entryC ? "있음 (문제)" : "없음 (정상)")

console.log("hook setup 완료")
