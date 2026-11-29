// Devnet Phase 4 재테스트 — TrustFi v2 Busan.
// Phase 2/3에서 통과했던 흐름이 그대로 동작하는지 다시 확인한다.
// 1) 화이트리스트 상태 확인 (payer/B 등록, C 미등록)
// 2) record_purchase 1건 (vessel, 10 USDC)
// 3) Hook 통과 전송 (payer ATA -> B ATA, 10토큰) — 성공해야 함
// 4) Hook 차단 전송 (payer ATA -> C ATA, 10토큰) — 실패해야 함 (skipPreflight로 제출해 서명 확보)
// 사용법:
//   DEVNET_PAYER_PATH=~/tmp/devnet-payer.json HELIUS_API_KEY=<key> node scripts/devnet-phase4-retest.mjs
// 확인은 getSignatureStatuses HTTP 폴링으로 한다 (websocket 미사용). 키를 출력하지 않는다.

import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js"

const PROGRAM_ID = new PublicKey("Gd23DRLgam6LC2uYw8C6o9DU6HjcmRbNH5Swmvb7dyMK")
const MINT = new PublicKey("9ukY8RzhrFoFXGgueSWL47MwwQ3qLqrKHAtvtMFF1fpg")
const TOKEN_2022 = new PublicKey("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb")
const ATA_PROGRAM = new PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL")
const RPC_URL = process.env.HELIUS_API_KEY
  ? `https://devnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`
  : "https://api.devnet.solana.com"

const CLASS_BYTE = { carbon: 0, vessel: 1, port_logistics: 2 }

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
const walletB = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync("/home/hatch/tmp/hook-wallet-b.json", "utf-8")))
)
const walletC = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync("/home/hatch/tmp/hook-wallet-c.json", "utf-8")))
)
const connection = new Connection(RPC_URL, "confirmed")

async function confirm(sig, expectFail = false) {
  const start = Date.now()
  while (Date.now() - start < 60_000) {
    const { value } = await connection.getSignatureStatuses([sig], {
      searchTransactionHistory: true,
    })
    const st = value[0]
    if (st) {
      if (st.err) {
        if (expectFail) return { status: st.confirmationStatus, err: st.err }
        throw new Error(`tx 실패: ${sig} ${JSON.stringify(st.err)}`)
      }
      if (st.confirmationStatus === "finalized" || st.confirmationStatus === "confirmed")
        return { status: st.confirmationStatus, err: null }
    }
    await new Promise((r) => setTimeout(r, 2000))
  }
  throw new Error(`확정 시간 초과: ${sig}`)
}

async function send(ixs, opts = {}) {
  const tx = new Transaction().add(...ixs)
  tx.feePayer = payer.publicKey
  tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
  const sig = await connection.sendTransaction(tx, [payer], opts)
  return sig
}

const whitelistPda = (wallet) =>
  PublicKey.findProgramAddressSync([Buffer.from("whitelist"), wallet.toBuffer()], PROGRAM_ID)[0]
const ata = (owner) =>
  PublicKey.findProgramAddressSync(
    [owner.toBuffer(), TOKEN_2022.toBuffer(), MINT.toBuffer()],
    ATA_PROGRAM
  )[0]

async function tokenBalance(addr) {
  const r = await connection.getTokenAccountBalance(addr, "confirmed")
  return r.value.uiAmountString
}

console.log("payer:", payer.publicKey.toBase58())
console.log("wallet B:", walletB.publicKey.toBase58())
console.log("wallet C:", walletC.publicKey.toBase58())
const balBefore = await connection.getBalance(payer.publicKey, "confirmed")
console.log("payer SOL (전):", balBefore / 1e9)

// --- 1) 화이트리스트 상태 확인 ---
for (const [label, wallet, expect] of [
  ["payer", payer.publicKey, true],
  ["B", walletB.publicKey, true],
  ["C", walletC.publicKey, false],
]) {
  const info = await connection.getAccountInfo(whitelistPda(wallet), "confirmed")
  const listed = info != null && info.data.length > 40 && info.data[40] === 1
  console.log(`1) 화이트리스트 ${label}: ${listed ? "등록됨" : "없음"} (예상: ${expect ? "등록됨" : "없음"})`)
  if (listed !== expect) throw new Error(`화이트리스트 상태 회귀: ${label}`)
}
console.log("1) 화이트리스트 확인 PASS")

// --- 2) 구매 (vessel, 10 USDC) ---
const cls = CLASS_BYTE.vessel
const [asset] = PublicKey.findProgramAddressSync(
  [Buffer.from("asset"), Buffer.from([cls])],
  PROGRAM_ID
)
const amount = 10_000_000n
const nonce = BigInt(Date.now()) * 1000n + BigInt(Math.floor(Math.random() * 1000))
const [purchase] = PublicKey.findProgramAddressSync(
  [Buffer.from("purchase"), asset.toBuffer(), payer.publicKey.toBuffer(), u64le(nonce)],
  PROGRAM_ID
)
const buyData = Buffer.concat([
  Buffer.from(disc("record_purchase")),
  Buffer.from([cls]),
  u64le(amount),
  u64le(nonce),
])
const buySig = await send([
  new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: asset, isSigner: false, isWritable: true },
      { pubkey: whitelistPda(payer.publicKey), isSigner: false, isWritable: false },
      { pubkey: purchase, isSigner: false, isWritable: true },
      { pubkey: payer.publicKey, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data: buyData,
  }),
])
const buyConfirm = await confirm(buySig)
const purchaseInfo = await connection.getAccountInfo(purchase, "confirmed")
if (!purchaseInfo) throw new Error("구매 기록 계정을 찾을 수 없습니다")
const slot = Number(new DataView(purchaseInfo.data.buffer, purchaseInfo.data.byteOffset + 80, 8).getBigUint64(0, true))
console.log(`2) 구매 PASS (${buyConfirm.status}) ${buySig}`)
console.log(`   구매 기록 계정: ${purchase.toBase58()} 슬롯 ${slot}`)

// --- 3) Hook 통과 전송 (payer -> B, 10토큰) ---
const payerAta = ata(payer.publicKey)
const bAta = ata(walletB.publicKey)
const cAta = ata(walletC.publicKey)
for (const [label, addr] of [["payer ATA", payerAta], ["B ATA", bAta], ["C ATA", cAta]]) {
  const info = await connection.getAccountInfo(addr, "confirmed")
  console.log(`   ${label}: ${addr.toBase58()} ${info ? "존재" : "없음"}`)
}
// C 토큰 계정이 없으면 차단 테스트가 다른 이유로 실패하므로 미리 만든다.
if (!(await connection.getAccountInfo(cAta, "confirmed"))) {
  const createSig = await send([
    new TransactionInstruction({
      programId: ATA_PROGRAM,
      keys: [
        { pubkey: payer.publicKey, isSigner: true, isWritable: true },
        { pubkey: cAta, isSigner: false, isWritable: true },
        { pubkey: walletC.publicKey, isSigner: false, isWritable: false },
        { pubkey: MINT, isSigner: false, isWritable: false },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        { pubkey: TOKEN_2022, isSigner: false, isWritable: false },
        { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
      ],
      data: Buffer.alloc(0),
    }),
  ])
  await confirm(createSig)
  console.log(`   C ATA 생성 완료 ${createSig}`)
}
const [extraMetas] = PublicKey.findProgramAddressSync(
  [Buffer.from("extra-account-metas"), MINT.toBuffer()],
  PROGRAM_ID
)
function transferIx(source, dest, sourceOwner, destOwner, tokens) {
  // 계정 순서 (Phase 3 통과 트랜잭션 3ZQqHfkC…에서 직접 확인한 그대로):
  // [출발, mint, 도착, 권한자, 출발 화이트리스트, 도착 화이트리스트, Hook 프로그램, extra metas]
  // spl-token CLI가 만드는 순서와 같다. extra metas를 권한자 바로 뒤에 두면
  // 토큰 프로그램이 "An account required by the instruction is missing"으로 실패한다.
  const data = Buffer.concat([Buffer.from([12]), u64le(BigInt(tokens) * 1_000_000n), Buffer.from([6])])
  return new TransactionInstruction({
    programId: TOKEN_2022,
    keys: [
      { pubkey: source, isSigner: false, isWritable: true },
      { pubkey: MINT, isSigner: false, isWritable: false },
      { pubkey: dest, isSigner: false, isWritable: true },
      { pubkey: payer.publicKey, isSigner: true, isWritable: false },
      { pubkey: whitelistPda(sourceOwner), isSigner: false, isWritable: false },
      { pubkey: whitelistPda(destOwner), isSigner: false, isWritable: false },
      { pubkey: PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: extraMetas, isSigner: false, isWritable: false },
    ],
    data,
  })
}
console.log(`   전송 전 잔액: payer ${await tokenBalance(payerAta)} / B ${await tokenBalance(bAta)} / C ${await tokenBalance(cAta)}`)
const passSig = await send([transferIx(payerAta, bAta, payer.publicKey, walletB.publicKey, 10)])
const passConfirm = await confirm(passSig)
console.log(`3) Hook 통과 전송 PASS (${passConfirm.status}) ${passSig}`)
console.log(`   전송 후 잔액: payer ${await tokenBalance(payerAta)} / B ${await tokenBalance(bAta)}`)

// --- 4) Hook 차단 전송 (payer -> C, 10토큰) — 실패해야 함 ---
const blockSig = await send(
  [transferIx(payerAta, cAta, payer.publicKey, walletC.publicKey, 10)],
  { skipPreflight: true }
)
const blockConfirm = await confirm(blockSig, true)
if (!blockConfirm.err) throw new Error(`차단 테스트 회귀: C로의 전송이 성공했습니다 ${blockSig}`)
console.log(`4) Hook 차단 전송 PASS (실패 확인, ${blockConfirm.status}) ${blockSig}`)
console.log(`   실패 사유: ${JSON.stringify(blockConfirm.err)}`)
console.log(`   차단 후 잔액: payer ${await tokenBalance(payerAta)} / C ${await tokenBalance(cAta)}`)

const balAfter = await connection.getBalance(payer.publicKey, "confirmed")
console.log("payer SOL (후):", balAfter / 1e9)
console.log("=== Phase 4 재테스트 요약 ===")
console.log("구매 서명:", buySig)
console.log("구매 기록 계정:", purchase.toBase58(), "슬롯:", slot)
console.log("통과 전송 서명:", passSig)
console.log("차단 전송 서명:", blockSig)
console.log("재테스트 완료 (회귀 없음)")
