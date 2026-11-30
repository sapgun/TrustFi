"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { BUSAN_ASSETS, TRANSFER_HOOK, type BusanAsset } from "@/data/busan-assets"
import { WalletConnectButton } from "@/components/solana/WalletConnectButton"
import {
  ASSET_CLASS_LABEL,
  DEVNET_RPC_URL,
  USDC_MINT,
  confirmSignatureByPolling,
  explorerAddressUrl,
  explorerTxUrl,
  purchasePda,
  recordPurchaseInstruction,
  whitelistPda,
  type ConfirmResult,
} from "@/lib/solana/trustfi-rwa"
import { checkTokenWithGoPlus, type GoPlusResult } from "@/lib/solana/goplus"
import { computeTrustScore, type TrustScoreResult } from "@/lib/solana/trust-score"

// TrustFi v2 Busan — 마켓 (devnet 데모). 얇은 한 조각:
// 자산 선택 → 금액 입력 → 화이트리스트 확인 → 구매 기록 (온체인) → RPC 폴링으로 확정 확인.
// 실제 USDC 이동은 없다. 구매 내역만 온체인에 기록한다. 그 점은 화면에 밝힌다.

type BuyState =
  | { stage: "idle" }
  | { stage: "sending" }
  | { stage: "confirming"; signature: string }
  | {
      stage: "done"
      signature: string
      confirm: ConfirmResult
      purchaseAddress: string
      slot: number | null
    }
  | { stage: "error"; message: string }

function parseSlotFromPurchaseAccount(data: Uint8Array): number | null {
  // Purchase 레이아웃: discriminator 8 + buyer 32 + asset 32 + amount 8 + slot 8 + bump 1
  if (data.length < 88) return null
  const view = new DataView(data.buffer, data.byteOffset + 80, 8)
  return Number(view.getBigUint64(0, true))
}

export default function MarketPage() {
  const { connection } = useConnection()
  const { publicKey, sendTransaction, connected } = useWallet()
  const [selected, setSelected] = useState<BusanAsset>(BUSAN_ASSETS[0])
  const [amountUsdc, setAmountUsdc] = useState("100")
  const [whitelisted, setWhitelisted] = useState<boolean | null>(null)
  const [whitelistBusy, setWhitelistBusy] = useState(false)
  const [whitelistMsg, setWhitelistMsg] = useState("")
  const [goplus, setGoplus] = useState<GoPlusResult | null>(null)
  const [score, setScore] = useState<TrustScoreResult | null>(null)
  const [scoreLoading, setScoreLoading] = useState(false)
  const [buy, setBuy] = useState<BuyState>({ stage: "idle" })

  const amountUnits = useMemo(() => {
    const n = Number(amountUsdc)
    if (!Number.isFinite(n) || n <= 0) return null
    return BigInt(Math.round(n * 1_000_000))
  }, [amountUsdc])

  // GoPlus 실시간 검사 — 결제 토큰 USDC (mainnet mint). 키 없이 공개 호출.
  useEffect(() => {
    let alive = true
    checkTokenWithGoPlus(USDC_MINT).then((r) => {
      if (alive) setGoplus(r)
    })
    return () => {
      alive = false
    }
  }, [])

  // 지갑 연결 시: 화이트리스트 상태 + 온체인 Trust Score를 실측한다.
  const refreshWalletState = useCallback(async () => {
    if (!publicKey) {
      setWhitelisted(null)
      setScore(null)
      return
    }
    const [entry] = whitelistPda(publicKey)
    try {
      const info = await connection.getAccountInfo(entry)
      setWhitelisted(info != null && info.data.length > 40 && info.data[40] === 1)
    } catch {
      setWhitelisted(null)
    }
    setScoreLoading(true)
    try {
      const s = await computeTrustScore(publicKey.toBase58())
      setScore(s)
    } catch {
      setScore(null)
    } finally {
      setScoreLoading(false)
    }
  }, [publicKey, connection])

  useEffect(() => {
    refreshWalletState()
  }, [refreshWalletState])

  async function registerWhitelist() {
    if (!publicKey) return
    setWhitelistBusy(true)
    setWhitelistMsg("")
    try {
      const res = await fetch("/api/whitelist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: publicKey.toBase58() }),
      })
      const json = await res.json()
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error ?? "화이트리스트 등록 실패")
      }
      setWhitelistMsg(
        json.already
          ? "이미 화이트리스트에 등록된 지갑입니다."
          : `화이트리스트 등록 완료 (서명 ${json.signature.slice(0, 12)}…)`
      )
      await refreshWalletState()
    } catch (e) {
      setWhitelistMsg(e instanceof Error ? e.message : "화이트리스트 등록 실패")
    } finally {
      setWhitelistBusy(false)
    }
  }

  async function handleBuy() {
    if (!publicKey || !connected || amountUnits == null) return
    setBuy({ stage: "sending" })
    try {
      const nonce =
        BigInt(Date.now()) * BigInt(1000) +
        BigInt(Math.floor(Math.random() * 1000))
      const { tx, purchase } = recordPurchaseInstruction(
        publicKey,
        selected.assetClass,
        amountUnits,
        nonce
      )
      tx.feePayer = publicKey
      tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
      const signature = await sendTransaction(tx, connection)
      setBuy({ stage: "confirming", signature })
      const confirm = await confirmSignatureByPolling(
        DEVNET_RPC_URL,
        signature,
        60_000
      )
      if (confirm === "failed") {
        setBuy({ stage: "error", message: "트랜잭션이 실패했습니다." })
        return
      }
      if (confirm === "timeout") {
        setBuy({
          stage: "error",
          message: `확정 확인 시간 초과. 서명은 ${signature} 입니다. 익스플로러에서 직접 확인하세요.`,
        })
        return
      }
      let slot: number | null = null
      try {
        const info = await connection.getAccountInfo(purchase)
        if (info) slot = parseSlotFromPurchaseAccount(info.data)
      } catch {
        // 기록 확인 실패는 결과 표시만 약해진다
      }
      setBuy({
        stage: "done",
        signature,
        confirm,
        purchaseAddress: purchase.toBase58(),
        slot,
      })
    } catch (e) {
      setBuy({
        stage: "error",
        message: e instanceof Error ? e.message : "구매 중 오류가 발생했습니다.",
      })
    }
  }

  const canBuy =
    connected &&
    publicKey != null &&
    whitelisted === true &&
    amountUnits != null &&
    buy.stage !== "sending" &&
    buy.stage !== "confirming"

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/" className="text-teal-400 hover:text-teal-300 text-sm">
          ← TrustFi 홈으로
        </Link>
        <header className="mt-4 mb-2">
          <h1 className="text-3xl font-bold">부산 RWA 마켓</h1>
          <p className="mt-2 text-slate-400">
            부산 해양 현금흐름 자산 3종을 devnet에서 조각으로 사는 데모입니다.
            구매 내역만 온체인에 기록하고, 실제 USDC는 이동하지 않습니다.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            devnet 전용 · 지갑: Phantom / Solflare · 확인은 RPC 폴링으로 합니다
            (websocket 미사용)
          </p>
        </header>

        {/* 자산 선택 */}
        <section className="mt-8">
          <h2 className="text-lg font-semibold mb-3">1. 자산 선택</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {BUSAN_ASSETS.map((asset) => (
              <button
                key={asset.id}
                onClick={() => setSelected(asset)}
                className={`text-left rounded-xl border p-4 transition-colors ${
                  selected.id === asset.id
                    ? "border-teal-400 bg-teal-400/10"
                    : "border-slate-700 bg-slate-900 hover:border-slate-500"
                }`}
              >
                <div className="text-xs text-teal-400 font-semibold">
                  {ASSET_CLASS_LABEL[asset.assetClass]}
                </div>
                <div className="mt-1 font-bold">{asset.name}</div>
                <div className="mt-1 text-sm text-slate-400">{asset.description}</div>
                <div className="mt-3 text-sm">
                  예상 수익률{" "}
                  <span className="font-semibold text-white">
                    {asset.estimatedYield}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {asset.estimatedYieldNote}
                </div>
                <ul className="mt-3 space-y-1 text-xs text-slate-400">
                  {asset.marketFacts.map((f) => (
                    <li key={f}>· {f}</li>
                  ))}
                </ul>
              </button>
            ))}
          </div>
        </section>

        {/* 금액 + 지갑 */}
        <section className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h2 className="text-lg font-semibold mb-3">2. 금액 입력 (USDC, 데모)</h2>
            <label className="text-sm text-slate-400" htmlFor="amount">
              구매 금액
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                id="amount"
                inputMode="decimal"
                value={amountUsdc}
                onChange={(e) => setAmountUsdc(e.target.value.replace(/[^0-9.]/g, ""))}
                className="w-40 rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 text-white"
              />
              <span className="text-slate-400">USDC</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              데모 기록용 수치입니다. 실제 USDC는 이동하지 않습니다.
            </p>
            <div className="mt-4">
              <h3 className="text-sm font-semibold mb-2">3. 지갑 연결</h3>
              <WalletConnectButton />
              {connected && publicKey && (
                <p className="mt-2 text-xs text-slate-400 break-all">
                  {publicKey.toBase58()}
                </p>
              )}
            </div>
          </div>

          {/* Trust Score */}
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h2 className="text-lg font-semibold mb-1">온체인 Trust Score</h2>
            <p className="text-xs text-slate-500 mb-3">
              지갑의 실제 devnet 활동으로 계산합니다. 신용등급이 아닙니다.
            </p>
            {!connected || !publicKey ? (
              <p className="text-sm text-slate-400">
                지갑을 연결하면 점수를 계산합니다.
              </p>
            ) : scoreLoading ? (
              <p className="text-sm text-slate-400">온체인 데이터를 읽는 중…</p>
            ) : score ? (
              <div>
                <div className="text-3xl font-bold">
                  {score.score}
                  <span className="text-base text-slate-400"> / 1000</span>
                </div>
                <ul className="mt-3 space-y-2 text-sm">
                  {score.breakdown.map((b) => (
                    <li key={b.label} className="flex justify-between gap-3">
                      <span className="text-slate-300">
                        {b.label}{" "}
                        <span className="text-xs text-slate-500">{b.detail}</span>
                      </span>
                      <span className="font-semibold whitespace-nowrap">
                        {b.points} / {b.max}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                점수를 계산하지 못했습니다. RPC를 다시 확인하세요.
              </p>
            )}
          </div>
        </section>

        {/* GoPlus 실시간 검사 */}
        <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-1">보안 검사 (GoPlus 공개 API)</h2>
          <p className="text-xs text-slate-500 mb-3">
            결제 토큰 USDC를 GoPlus 솔라나 API로 실시간 검사합니다. 파트너십이
            아니라 공개 API 호출입니다. 자산 토큰(RWA)은 devnet에 발행됐습니다.
            GoPlus는 mainnet 토큰 위주라 devnet 민트 데이터는 없을 수 있습니다.
          </p>
          {goplus == null ? (
            <p className="text-sm text-slate-400">검사 중…</p>
          ) : !goplus.ok ? (
            <p className="text-sm text-amber-400">
              검사 실패: {goplus.error ?? "알 수 없는 오류"}
            </p>
          ) : goplus.noData || !goplus.check ? (
            <p className="text-sm text-slate-400">
              GoPlus에 해당 토큰 데이터가 없습니다.
            </p>
          ) : (
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <dt className="text-slate-500">토큰</dt>
                <dd className="font-semibold">
                  {goplus.check.name ?? "USDC"} ({goplus.check.symbol ?? "-"})
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">동결 가능</dt>
                <dd className="font-semibold">
                  {goplus.check.freezable === "1"
                    ? `예 (권한 ${goplus.check.freezableAuthorityCount}개)`
                    : "아니오"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">추가 발행 가능</dt>
                <dd className="font-semibold">
                  {goplus.check.mintable === "1" ? "예" : "아니오"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">보유자 수</dt>
                <dd className="font-semibold">
                  {goplus.check.holderCount != null
                    ? Number(goplus.check.holderCount).toLocaleString()
                    : "-"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">총 발행량</dt>
                <dd className="font-semibold">
                  {goplus.check.totalSupply != null
                    ? Number(goplus.check.totalSupply).toLocaleString()
                    : "-"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">GoPlus 신뢰 표시</dt>
                <dd className="font-semibold">
                  {goplus.check.trustedToken === 1 ? "표시됨" : "없음"}
                </dd>
              </div>
            </dl>
          )}
        </section>

        {/* Transfer Hook (Token-2022) — devnet 검증 완료 */}
        <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-1">
            전송 제한 (Transfer Hook)
          </h2>
          <p className="text-xs text-slate-500 mb-3">
            RWA 토큰은 Token-2022로 발행됐고, 전송할 때마다 이 프로그램이
            출발·도착 지갑이 모두 화이트리스트에 있는지 검사합니다. 미등록
            지갑으로는 보낼 수도 받을 수도 없습니다. devnet에서 직접 검증한
            결과입니다.
          </p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-slate-500">Hook 프로그램</dt>
              <dd className="font-mono text-xs break-all">
                <Link
                  className="text-teal-400 underline"
                  href={explorerAddressUrl(TRANSFER_HOOK.programId)}
                  target="_blank"
                >
                  {TRANSFER_HOOK.programId}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">RWA 토큰 mint (devnet)</dt>
              <dd className="font-mono text-xs break-all">
                <Link
                  className="text-teal-400 underline"
                  href={explorerAddressUrl(TRANSFER_HOOK.mint)}
                  target="_blank"
                >
                  {TRANSFER_HOOK.mint}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">화이트리스트 전송 (성공)</dt>
              <dd className="font-mono text-xs break-all">
                <Link
                  className="text-teal-400 underline"
                  href={explorerTxUrl(TRANSFER_HOOK.verifiedPassTx)}
                  target="_blank"
                >
                  Finalized 확인
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">미등록 지갑 전송 (차단)</dt>
              <dd className="text-sm">{TRANSFER_HOOK.verifiedBlockNote}</dd>
            </div>
          </dl>
        </section>

        {/* 화이트리스트 + 구매 */}
        <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-lg font-semibold mb-3">4. 화이트리스트와 구매</h2>
          {!connected || !publicKey ? (
            <p className="text-sm text-slate-400">
              먼저 지갑을 연결하세요.
            </p>
          ) : (
            <>
              <p className="text-sm">
                화이트리스트 상태:{" "}
                {whitelisted == null ? (
                  <span className="text-slate-400">확인 중…</span>
                ) : whitelisted ? (
                  <span className="text-teal-400 font-semibold">등록됨</span>
                ) : (
                  <span className="text-amber-400 font-semibold">미등록</span>
                )}
              </p>
              {whitelisted === false && (
                <div className="mt-3">
                  <button
                    onClick={registerWhitelist}
                    disabled={whitelistBusy}
                    className="rounded-lg bg-slate-700 hover:bg-slate-600 px-4 py-2 font-semibold disabled:opacity-50"
                  >
                    {whitelistBusy ? "등록 중…" : "데모 화이트리스트 등록"}
                  </button>
                  <p className="mt-2 text-xs text-slate-500">
                    데모 KYC입니다. 한 번의 확인으로 이 지갑을 화이트리스트에
                    올립니다. (운영자 키로 서명하는 서버 경유)
                  </p>
                </div>
              )}
              {whitelistMsg && (
                <p className="mt-2 text-sm text-slate-300">{whitelistMsg}</p>
              )}
              <div className="mt-4">
                <button
                  onClick={handleBuy}
                  disabled={!canBuy}
                  className="rounded-lg bg-teal-500 hover:bg-teal-400 text-black px-6 py-3 font-bold disabled:opacity-40"
                >
                  {selected.name} {amountUsdc || "0"} USDC 구매 기록하기
                </button>
                {!canBuy && whitelisted !== true && connected && (
                  <p className="mt-2 text-xs text-slate-500">
                    화이트리스트 등록이 먼저 필요합니다.
                  </p>
                )}
              </div>
            </>
          )}

          {/* 구매 결과 */}
          {buy.stage === "sending" && (
            <p className="mt-4 text-sm text-slate-300">
              지갑 서명을 기다리는 중…
            </p>
          )}
          {buy.stage === "confirming" && (
            <p className="mt-4 text-sm text-slate-300">
              트랜잭션 전송됨. 확정 확인 중… (RPC 폴링)
              <br />
              <span className="text-xs text-slate-500 break-all">
                {buy.signature}
              </span>
            </p>
          )}
          {buy.stage === "done" && (
            <div className="mt-4 rounded-lg bg-teal-400/10 border border-teal-400/40 p-4 text-sm">
              <p className="font-bold text-teal-300">
                구매 기록 완료 ({buy.confirm === "finalized" ? "Finalized" : "Confirmed"})
              </p>
              <p className="mt-2 break-all">
                서명:{" "}
                <a
                  className="text-teal-400 underline"
                  href={explorerTxUrl(buy.signature)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {buy.signature}
                </a>
              </p>
              <p className="mt-1 break-all">
                구매 기록 계정:{" "}
                <a
                  className="text-teal-400 underline"
                  href={explorerAddressUrl(buy.purchaseAddress)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {buy.purchaseAddress}
                </a>
                {buy.slot != null && ` (슬롯 ${buy.slot})`}
              </p>
            </div>
          )}
          {buy.stage === "error" && (
            <p className="mt-4 text-sm text-red-400">{buy.message}</p>
          )}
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
            ·{" "}
            <Link className="text-teal-400 underline" href="/verify">
              데이터 검증 패널에서 온체인 실측 확인하기
            </Link>
          </p>
        </footer>
      </div>
    </div>
  )
}
