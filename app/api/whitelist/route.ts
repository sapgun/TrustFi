// 데모 화이트리스트 등록 (서버 경유).
// 운영자(레지스트리 authority) 키로 add_to_whitelist에 서명한다.
// 키는 서버 환경변수(TRUSTFI_AUTHORITY_KEYPAIR_JSON)에만 있고, 절대 클라이언트에 노출하지 않는다.
// devnet 전용이다. 이미 등록된 지갑이면 새로 보내지 않고 ok를 반환한다.

import { NextResponse } from "next/server"
import { Connection, Keypair, PublicKey, Transaction } from "@solana/web3.js"
import {
  addToWhitelistInstruction,
  confirmSignatureByPolling,
  whitelistPda,
} from "@/lib/solana/trustfi-rwa"

export const runtime = "nodejs"

function getAuthority(): Keypair {
  const raw = process.env.TRUSTFI_AUTHORITY_KEYPAIR_JSON
  if (!raw) throw new Error("서버에 화이트리스트 운영자 키가 설정되지 않았습니다")
  const secret = Uint8Array.from(JSON.parse(raw) as number[])
  return Keypair.fromSecretKey(secret)
}

function getRpcUrl(): string {
  const key = process.env.HELIUS_API_KEY
  if (key) return `https://devnet.helius-rpc.com/?api-key=${key}`
  return "https://api.devnet.solana.com"
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const walletStr = body?.wallet
    if (typeof walletStr !== "string") {
      return NextResponse.json({ ok: false, error: "wallet이 필요합니다" }, { status: 400 })
    }
    let wallet: PublicKey
    try {
      wallet = new PublicKey(walletStr)
    } catch {
      return NextResponse.json({ ok: false, error: "잘못된 지갑 주소입니다" }, { status: 400 })
    }

    const rpcUrl = getRpcUrl()
    const connection = new Connection(rpcUrl, "confirmed")
    const [entry] = whitelistPda(wallet)
    const existing = await connection.getAccountInfo(entry)
    if (existing != null && existing.data.length > 40 && existing.data[40] === 1) {
      return NextResponse.json({ ok: true, already: true })
    }

    const authority = getAuthority()
    const tx = new Transaction().add(
      addToWhitelistInstruction(authority.publicKey, wallet)
    )
    tx.feePayer = authority.publicKey
    tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
    const signature = await connection.sendTransaction(tx, [authority])
    const confirm = await confirmSignatureByPolling(rpcUrl, signature, 60_000)
    if (confirm === "failed") {
      return NextResponse.json(
        { ok: false, error: "화이트리스트 트랜잭션이 실패했습니다" },
        { status: 500 }
      )
    }
    if (confirm === "timeout") {
      return NextResponse.json(
        { ok: false, error: `확정 확인 시간 초과 (서명 ${signature})` },
        { status: 500 }
      )
    }
    return NextResponse.json({ ok: true, already: false, signature })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "서버 오류" },
      { status: 500 }
    )
  }
}
