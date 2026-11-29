"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useConnection } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import {
  BUSAN_ASSETS,
  TRANSFER_HOOK,
  VERIFIED_TXS,
  type BusanAsset,
} from "@/data/busan-assets"
import {
  ASSET_CLASS_LABEL,
  TRUSTFI_RWA_PROGRAM_ID,
  assetPda,
  explorerAddressUrl,
  explorerTxUrl,
  registryPda,
} from "@/lib/solana/trustfi-rwa"

// TrustFi v2 Busan — 데이터 검증 패널 (devnet).
// 이 페이지의 모든 수치는 devnet RPC에서 직접 읽은 것이다. 모의 수치는 없다.
// "온체인 실측"과 "추정치"를 행마다 구분해서 보여주는 게 이 페이지의 목적이다.
// 수익 분배 계산기는 시뮬레이션 전용이다. 실제 지급은 devnet에서 일어나지 않는다.

const MINT = new PublicKey(TRANSFER_HOOK.mint)

interface AssetRow {
  assetClass: string
  name: string
  yieldBps: number
  totalPurchased: bigint
  address: string
  exists: boolean
}

interface WhitelistRow {
  wallet: string
  whitelisted: boolean
  address: string
}

interface PurchaseRow {
  buyer: string
  asset: string
  amount: bigint
  slot: number
  address: string
}

interface VerifiedTxRow {
  label: string
  signature: string
  note: string
  slot: number | null
  blockTime: number | null
  failed: boolean | null
}

interface VerifyData {
  slot: number
  readAt: string
  program: {
    executable: boolean
    lamports: number
    dataLen: number
    exists: boolean
  }
  registry: { authority: string; assetCount: number; exists: boolean }
  assets: AssetRow[]
  mint: {
    supply: string
    decimals: number
    dataLen: number
    hookProgram: string | null
    extensionTypes: number[]
    exists: boolean
  }
  whitelist: WhitelistRow[]
  purchases: PurchaseRow[]
  txs: VerifiedTxRow[]
}

function u64(data: Uint8Array, offset: number): bigint {
  return new DataView(data.buffer, data.byteOffset + offset, 8).getBigUint64(0, true)
}

function u32(data: Uint8Array, offset: number): number {
  return new DataView(data.buffer, data.byteOffset + offset, 4).getUint32(0, true)
}

function u16(data: Uint8Array, offset: number): number {
  return new DataView(data.buffer, data.byteOffset + offset, 2).getUint16(0, true)
}

function pubkeyAt(data: Uint8Array, offset: number): string {
  return new PublicKey(data.slice(offset, offset + 32)).toBase58()
}

function parseAsset(data: Uint8Array, address: string, assetClass: string): AssetRow {
  const nameLen = u32(data, 9)
  const name = new TextDecoder().decode(data.slice(13, 13 + nameLen))
  const yieldBps = u16(data, 13 + nameLen)
  const totalPurchased = u64(data, 15 + nameLen)
  return { assetClass, name, yieldBps, totalPurchased, address, exists: true }
}

/** Token-2022 mint 계정의 TLV 확장을 걷는다. TransferHook(타입 14)을 찾는다.
 *  이 mint는 base 82바이트 뒤에 0으로 채워진 여유 공간이 있고 그 뒤에
 *  TransferHook 항목이 있다 (spl-token CLI가 만든 형태, 2026-11-30 실측).
 *  항목 길이가 계정을 벗어나면 패딩으로 보고 4바이트씩 전진하며 계속 찾는다.
 *  TransferHook 데이터는 authority Pubkey 32바이트 + programId 32바이트다. */
function parseMintExtensions(data: Uint8Array): {
  hookProgram: string | null
  extensionTypes: number[]
} {
  const extensionTypes: number[] = []
  let hookProgram: string | null = null
  let offset = 82
  while (offset + 4 <= data.length) {
    const type = u16(data, offset)
    const len = u16(data, offset + 2)
    if (type === 14 && offset + 4 + 64 <= data.length) {
      extensionTypes.push(type)
      hookProgram = pubkeyAt(data, offset + 4 + 32)
      break
    }
    if (type !== 0 && offset + 4 + len <= data.length) {
      extensionTypes.push(type)
      offset += 4 + len
    } else {
      offset += 4
    }
  }
  return { hookProgram, extensionTypes }
}

const EXPLORER_NOTE = "explorer.solana.com (devnet 클러스터)"

export default function VerifyPage() {
  const { connection } = useConnection()
  const [data, setData] = useState<VerifyData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const readAll = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const slot = await connection.getSlot("confirmed")
      const readAt = new Date().toLocaleString("ko-KR", {
        timeZone: "Asia/Seoul",
      })

      const [programInfo, registryInfo] = await Promise.all([
        connection.getAccountInfoAndContext(TRUSTFI_RWA_PROGRAM_ID, "confirmed"),
        connection.getAccountInfoAndContext(registryPda()[0], "confirmed"),
      ])

      const assetInfos = await Promise.all(
        BUSAN_ASSETS.map((a) => connection.getAccountInfo(assetPda(a.assetClass)[0], "confirmed"))
      )

      const [supplyRes, mintInfo] = await Promise.all([
        connection.getTokenSupply(MINT, "confirmed"),
        connection.getAccountInfo(MINT, "confirmed"),
      ])

      const [whitelistAccounts, purchaseAccounts] = await Promise.all([
        connection.getProgramAccounts(TRUSTFI_RWA_PROGRAM_ID, {
          commitment: "confirmed",
          filters: [{ dataSize: 42 }],
        }),
        connection.getProgramAccounts(TRUSTFI_RWA_PROGRAM_ID, {
          commitment: "confirmed",
          filters: [{ dataSize: 89 }],
        }),
      ])

      const txRows: VerifiedTxRow[] = []
      for (const t of VERIFIED_TXS) {
        try {
          const tx = await connection.getTransaction(t.signature, {
            commitment: "confirmed",
            maxSupportedTransactionVersion: 0,
          })
          txRows.push({
            label: t.label,
            signature: t.signature,
            note: t.note,
            slot: tx?.slot ?? null,
            blockTime: tx?.blockTime ?? null,
            failed: tx ? tx.meta?.err != null : null,
          })
        } catch {
          txRows.push({
            label: t.label,
            signature: t.signature,
            note: t.note,
            slot: null,
            blockTime: null,
            failed: null,
          })
        }
      }

      const assets: AssetRow[] = BUSAN_ASSETS.map((a, i) => {
        const info = assetInfos[i]
        if (!info) {
          return {
            assetClass: a.assetClass,
            name: a.name,
            yieldBps: 0,
            totalPurchased: BigInt(0),
            address: assetPda(a.assetClass)[0].toBase58(),
            exists: false,
          }
        }
        return parseAsset(info.data, assetPda(a.assetClass)[0].toBase58(), a.assetClass)
      })

      const mintExt =
        mintInfo != null ? parseMintExtensions(mintInfo.data) : { hookProgram: null, extensionTypes: [] }

      const registry = registryInfo?.value
        ? {
            authority: pubkeyAt(registryInfo.value.data, 8),
            assetCount: Number(u64(registryInfo.value.data, 40)),
            exists: true,
          }
        : { authority: "-", assetCount: 0, exists: false }

      setData({
        slot,
        readAt,
        program: programInfo?.value
          ? {
              executable: programInfo.value.executable,
              lamports: programInfo.value.lamports,
              dataLen: programInfo.value.data.length,
              exists: true,
            }
          : { executable: false, lamports: 0, dataLen: 0, exists: false },
        registry,
        assets,
        mint: {
          supply: supplyRes.value.amount,
          decimals: supplyRes.value.decimals,
          dataLen: mintInfo?.data.length ?? 0,
          hookProgram: mintExt.hookProgram,
          extensionTypes: mintExt.extensionTypes,
          exists: mintInfo != null,
        },
        whitelist: whitelistAccounts.map((a) => ({
          wallet: pubkeyAt(a.account.data, 8),
          whitelisted: a.account.data[40] === 1,
          address: a.pubkey.toBase58(),
        })),
        purchases: purchaseAccounts
          .map((a) => ({
            buyer: pubkeyAt(a.account.data, 8),
            asset: pubkeyAt(a.account.data, 40),
            amount: u64(a.account.data, 72),
            slot: Number(u64(a.account.data, 80)),
            address: a.pubkey.toBase58(),
          }))
          .sort((x, y) => y.slot - x.slot),
        txs: txRows,
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : "데이터를 읽지 못했습니다.")
    } finally {
      setLoading(false)
    }
  }, [connection])

  useEffect(() => {
    readAll()
  }, [readAll])

  // --- 수익 분배 시뮬레이션 (프론트 계산만, 온체인 이동 없음) ---
  const [simAsset, setSimAsset] = useState<BusanAsset>(BUSAN_ASSETS[0])
  const [simAmount, setSimAmount] = useState("1000")
  const [simMonths, setSimMonths] = useState(12)
  const liveBps = useMemo(() => {
    const row = data?.assets.find((a) => a.assetClass === simAsset.assetClass)
    return row && row.exists ? row.yieldBps : null
  }, [data, simAsset])
  const sim = useMemo(() => {
    const amount = Number(simAmount)
    if (!Number.isFinite(amount) || amount <= 0 || liveBps == null) return null
    const annualRate = liveBps / 10000
    const monthly = (amount * annualRate) / 12
    const total = monthly * simMonths
    return { annualRate, monthly, total }
  }, [simAmount, simMonths, liveBps])

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/market" className="text-teal-400 hover:text-teal-300 text-sm">
          ← 마켓으로
        </Link>
        <header className="mt-4 mb-2">
          <h1 className="text-3xl font-bold">데이터 검증 패널</h1>
          <p className="mt-2 text-slate-400">
            이 페이지의 수치는 전부 devnet RPC에서 방금 읽은 것입니다. 모의
            수치는 없습니다. 각 행에 온체인 실측인지 추정치인지 표시합니다.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            devnet 전용 · 공개 RPC(api.devnet.solana.com) · 확인은 RPC 폴링으로
            합니다 (websocket 미사용) · 주소·서명은 {EXPLORER_NOTE}로 연결됩니다
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <button
              onClick={readAll}
              disabled={loading}
              className="rounded-lg bg-teal-500 hover:bg-teal-400 text-black px-4 py-2 font-bold disabled:opacity-40"
            >
              {loading ? "읽는 중…" : "지금 다시 읽기"}
            </button>
            {data && (
              <span className="text-slate-400">
                읽은 시각 {data.readAt} (KST) · 슬롯 {data.slot.toLocaleString()}
              </span>
            )}
          </div>
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        </header>

        {/* 프로그램 + 레지스트리 */}
        <section className="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-1">프로그램과 레지스트리</h2>
          <p className="text-xs text-slate-500 mb-3">온체인 실측</p>
          {data == null ? (
            <p className="text-sm text-slate-400">읽는 중…</p>
          ) : (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-slate-500">프로그램</dt>
                <dd className="font-mono text-xs break-all">
                  <a
                    className="text-teal-400 underline"
                    href={explorerAddressUrl(TRUSTFI_RWA_PROGRAM_ID.toBase58())}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {TRUSTFI_RWA_PROGRAM_ID.toBase58()}
                  </a>
                </dd>
                <dd className="mt-1">
                  {data.program.exists
                    ? data.program.executable
                      ? "실행 가능 (Executable: true)"
                      : "존재하지만 실행 불가"
                    : "계정을 찾을 수 없음"}
                  {data.program.exists &&
                    ` · ${data.program.dataLen.toLocaleString()} 바이트 · ${data.program.lamports.toLocaleString()} lamports`}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">레지스트리</dt>
                <dd className="font-mono text-xs break-all">
                  <a
                    className="text-teal-400 underline"
                    href={explorerAddressUrl(registryPda()[0].toBase58())}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {registryPda()[0].toBase58()}
                  </a>
                </dd>
                <dd className="mt-1">
                  {data.registry.exists
                    ? `등록된 자산 ${data.registry.assetCount}종 · 관리자 ${data.registry.authority.slice(0, 8)}…`
                    : "계정을 찾을 수 없음"}
                </dd>
              </div>
            </dl>
          )}
        </section>

        {/* 자산 3종 */}
        <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-1">등록된 자산 3종</h2>
          <p className="text-xs text-slate-500 mb-3">
            온체인 실측 (계정 존재 여부, 수익률 bp, 누적 구매 기록) · 수익률
            자체는 추정치입니다
          </p>
          {data == null ? (
            <p className="text-sm text-slate-400">읽는 중…</p>
          ) : (
            <div className="space-y-3">
              {data.assets.map((a) => {
                const meta = BUSAN_ASSETS.find((b) => b.assetClass === a.assetClass)
                return (
                  <div key={a.assetClass} className="rounded-lg bg-slate-800 p-3 text-sm">
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="font-bold">
                        {ASSET_CLASS_LABEL[a.assetClass as keyof typeof ASSET_CLASS_LABEL]} · {a.name}
                      </span>
                      <span className={a.exists ? "text-teal-400" : "text-red-400"}>
                        {a.exists ? "등록됨" : "없음"}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-slate-400 break-all">
                      <a
                        className="text-teal-400 underline"
                        href={explorerAddressUrl(a.address)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {a.address}
                      </a>
                    </p>
                    {a.exists && (
                      <p className="mt-1 text-slate-300">
                        예상 수익률 {(a.yieldBps / 100).toFixed(1)}% (연, 추정 · 온체인
                        기록 {a.yieldBps} bp) · 누적 구매 기록{" "}
                        {(Number(a.totalPurchased) / 1_000_000).toLocaleString()} USDC
                      </p>
                    )}
                    {meta && (
                      <p className="mt-1 text-xs text-slate-500">
                        공개 범위 {meta.estimatedYield} · {meta.estimatedYieldNote}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Hook mint */}
        <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-1">RWA 토큰 mint (Token-2022)</h2>
          <p className="text-xs text-slate-500 mb-3">온체인 실측</p>
          {data == null ? (
            <p className="text-sm text-slate-400">읽는 중…</p>
          ) : (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-slate-500">mint 주소</dt>
                <dd className="font-mono text-xs break-all">
                  <a
                    className="text-teal-400 underline"
                    href={explorerAddressUrl(TRANSFER_HOOK.mint)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {TRANSFER_HOOK.mint}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">총 발행량</dt>
                <dd>
                  {data.mint.exists
                    ? `${(Number(data.mint.supply) / 10 ** data.mint.decimals).toLocaleString()} 토큰 (decimals ${data.mint.decimals})`
                    : "계정을 찾을 수 없음"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Transfer Hook 프로그램</dt>
                <dd className="font-mono text-xs break-all">
                  {data.mint.hookProgram ? (
                    <a
                      className="text-teal-400 underline"
                      href={explorerAddressUrl(data.mint.hookProgram)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {data.mint.hookProgram}
                    </a>
                  ) : (
                    "확장에서 찾지 못함"
                  )}
                </dd>
                <dd className="mt-1 text-xs text-slate-500">
                  mint 계정 {data.mint.dataLen} 바이트 · 확장 타입 [
                  {data.mint.extensionTypes.join(", ")}]
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">검증된 전송 결과</dt>
                <dd>
                  화이트리스트 전송 성공 · 미등록 지갑 전송 차단 (Phase 3 devnet
                  검증, 아래 서명 참조)
                </dd>
              </div>
            </dl>
          )}
        </section>

        {/* 화이트리스트 */}
        <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-1">화이트리스트 등록 현황</h2>
          <p className="text-xs text-slate-500 mb-3">
            온체인 실측 (프로그램 계정 스캔) · {data?.whitelist.length ?? 0}개
            항목
          </p>
          {data == null ? (
            <p className="text-sm text-slate-400">읽는 중…</p>
          ) : data.whitelist.length === 0 ? (
            <p className="text-sm text-slate-400">등록된 항목이 없습니다.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {data.whitelist.map((w) => (
                <li key={w.address} className="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-800 px-3 py-2">
                  <span className="font-mono text-xs break-all">
                    <a
                      className="text-teal-400 underline"
                      href={explorerAddressUrl(w.address)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {w.wallet}
                    </a>
                  </span>
                  <span className={w.whitelisted ? "text-teal-400" : "text-amber-400"}>
                    {w.whitelisted ? "등록됨" : "미등록"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 구매 기록 */}
        <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-1">구매 기록 (온체인)</h2>
          <p className="text-xs text-slate-500 mb-3">
            온체인 실측 (프로그램 계정 스캔, 슬롯 내림차순) · {data?.purchases.length ?? 0}건 ·
            실제 USDC 이동은 없습니다. 구매 내역 기록만 합니다
          </p>
          {data == null ? (
            <p className="text-sm text-slate-400">읽는 중…</p>
          ) : data.purchases.length === 0 ? (
            <p className="text-sm text-slate-400">구매 기록이 없습니다.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {data.purchases.map((p) => (
                <li key={p.address} className="rounded-lg bg-slate-800 px-3 py-2">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span>
                      {(Number(p.amount) / 1_000_000).toLocaleString()} USDC · 슬롯{" "}
                      {p.slot.toLocaleString()}
                    </span>
                    <span className="font-mono text-xs text-slate-400 break-all">
                      구매자 {p.buyer.slice(0, 8)}…
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-400 break-all">
                    <a
                      className="text-teal-400 underline"
                      href={explorerAddressUrl(p.address)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {p.address}
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 검증된 트랜잭션 */}
        <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-1">검증된 트랜잭션</h2>
          <p className="text-xs text-slate-500 mb-3">
            온체인 실측 (서명 조회) · 실패한 트랜잭션은 서명이 없어도 아래
            차단 기록으로 확인합니다
          </p>
          {data == null ? (
            <p className="text-sm text-slate-400">읽는 중…</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {data.txs.map((t) => (
                <li key={t.signature} className="rounded-lg bg-slate-800 px-3 py-2">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="font-bold">{t.label}</span>
                    <span
                      className={
                        t.failed === false
                          ? "text-teal-400"
                          : t.failed === true
                            ? "text-red-400"
                            : "text-slate-400"
                      }
                    >
                      {t.failed === false
                        ? "성공"
                        : t.failed === true
                          ? "실패"
                          : "조회 불가"}
                      {t.slot != null && ` · 슬롯 ${t.slot.toLocaleString()}`}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-300">{t.note}</p>
                  <p className="mt-1 font-mono text-xs break-all">
                    <a
                      className="text-teal-400 underline"
                      href={explorerTxUrl(t.signature)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t.signature}
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 수익 분배 시뮬레이션 */}
        <section className="mt-6 rounded-xl border border-amber-400/50 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-1">
            수익 분배 시뮬레이션{" "}
            <span className="text-xs font-bold text-amber-400 border border-amber-400 rounded px-2 py-0.5 align-middle">
              SIMULATION · 추정
            </span>
          </h2>
          <p className="text-xs text-slate-500 mb-3">
            프론트엔드 계산만 합니다. 실제 지급은 devnet에서 일어나지 않습니다.
            수익률은 온체인에 기록된 추정치(bp)를 그대로 씁니다.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            {BUSAN_ASSETS.map((a) => (
              <button
                key={a.id}
                onClick={() => setSimAsset(a)}
                className={`text-left rounded-xl border p-3 transition-colors ${
                  simAsset.id === a.id
                    ? "border-amber-400 bg-amber-400/10"
                    : "border-slate-700 bg-slate-800 hover:border-slate-500"
                }`}
              >
                <div className="text-xs text-amber-400 font-semibold">
                  {ASSET_CLASS_LABEL[a.assetClass]}
                </div>
                <div className="mt-1 font-bold text-sm">{a.name}</div>
                <div className="mt-1 text-xs text-slate-400">
                  예상 {a.estimatedYield}
                </div>
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm text-slate-400" htmlFor="sim-amount">
                보유 금액 (USDC)
              </label>
              <input
                id="sim-amount"
                inputMode="decimal"
                value={simAmount}
                onChange={(e) => setSimAmount(e.target.value.replace(/[^0-9.]/g, ""))}
                className="mt-1 w-40 rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="text-sm text-slate-400" htmlFor="sim-months">
                보유 기간
              </label>
              <select
                id="sim-months"
                value={simMonths}
                onChange={(e) => setSimMonths(Number(e.target.value))}
                className="mt-1 rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 text-white"
              >
                {[1, 3, 6, 12].map((m) => (
                  <option key={m} value={m}>
                    {m}개월
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4 rounded-lg bg-slate-800 p-4 text-sm">
            {sim == null ? (
              <p className="text-slate-400">
                {liveBps == null
                  ? "온체인 수익률을 아직 읽지 못했습니다. 위에서 다시 읽기를 눌러주세요."
                  : "금액을 입력하세요."}
              </p>
            ) : (
              <>
                <p>
                  적용 수익률{" "}
                  <span className="font-bold">
                    연 {(sim.annualRate * 100).toFixed(1)}% (추정 · 온체인 기록{" "}
                    {liveBps} bp)
                  </span>
                </p>
                <p className="mt-2 text-2xl font-bold">
                  {simMonths}개월 추정 분배{" "}
                  <span className="text-amber-400">
                    {sim.total.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDC
                  </span>
                </p>
                <p className="mt-1 text-slate-400">
                  월 추정 {sim.monthly.toLocaleString(undefined, { maximumFractionDigits: 2 })}{" "}
                  USDC · 원금 {Number(simAmount).toLocaleString()} USDC 기준
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  이 숫자는 추정치입니다. 실제 수익은 자산의 실제 현금흐름에
                  따라 달라지고, devnet 데모에서는 지급이 일어나지 않습니다.
                </p>
              </>
            )}
          </div>
        </section>

        <footer className="mt-8 text-xs text-slate-500 space-y-1">
          <p>
            · 이 페이지는 devnet 데모입니다. 실제 USDC 이동, 실제 수익 분배,
            실제 신용등급 산정이 아닙니다.
          </p>
          <p>
            · 자산별 예상 수익률은 추정치입니다. 시장 규모 수치는 공개 보도
            기준 실측입니다.
          </p>
          <p>· DB증권·마리나체인과의 공식 파트너십은 없습니다.</p>
          <p>
            · <Link className="text-teal-400 underline" href="/market">마켓으로 돌아가기</Link>
          </p>
        </footer>
      </div>
    </div>
  )
}
