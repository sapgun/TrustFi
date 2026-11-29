// 온체인 Trust Score — 솔라나 실측 데이터로만 계산한다.
// EVM/Alchemy/TheGraph 경로는 폐기했다. Helius 키는 클라이언트에 노출하지 않으므로
// 공개 devnet RPC(https://api.devnet.solana.com)만 쓴다.
// 모델은 단순하고 투명하다. 입력값을 점수 옆에 그대로 보여준다.
// 신용등급이 아니다. "온체인 활동 점수"로만 표기한다.

export interface TrustScoreInput {
  /** 첫 활동 기준 지갑 나이 (일). 최근 1,000건 서명 기준. */
  walletAgeDays: number | null
  /** 확인된 트랜잭션 수 (최대 1,000건까지 셈) */
  txCount: number
  /** 1,000건 조회가 잘렸는지 (true면 txCount는 하한이다) */
  txCountCapped: boolean
  /** 샘플 트랜잭션에서 확인된 DeFi 프로그램 종류 수 */
  defiProgramKinds: number
  /** 샘플로 파싱한 트랜잭션 수 */
  defiSampled: number
}

export interface TrustScoreResult {
  /** 0-1000점 */
  score: number
  breakdown: { label: string; points: number; max: number; detail: string }[]
  input: TrustScoreInput
}

const KNOWN_DEFI: [string, string][] = [
  ["JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4", "Jupiter"],
  ["675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8", "Raydium"],
  ["whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc", "Orca"],
  ["MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7a", "Marinade"],
  ["9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVZRdeM", "Solend"],
  ["JUP4Fb2cqiRUcaTHdrPC8h2gNsA2ETXiPDDt3jyGNuJf", "Jupiter v4"],
]

const RPC_URL = "https://api.devnet.solana.com"

async function rpcCall(method: string, params: unknown[]): Promise<unknown> {
  const res = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  })
  const json = await res.json()
  if (json?.error) throw new Error(json.error.message ?? "RPC 오류")
  return json?.result
}

export async function computeTrustScore(
  walletAddress: string
): Promise<TrustScoreResult> {
  // 1) 최근 서명 최대 1,000건 (1회 호출)
  const sigs = (await rpcCall("getSignaturesForAddress", [
    walletAddress,
    { limit: 1000 },
  ])) as { signature: string; blockTime: number | null }[]
  const txCount = sigs.length
  const txCountCapped = txCount >= 1000
  const oldest = sigs.length > 0 ? sigs[sigs.length - 1] : null
  const walletAgeDays =
    oldest?.blockTime != null
      ? Math.max(
          0,
          Math.floor((Date.now() / 1000 - oldest.blockTime) / 86400)
        )
      : null

  // 2) DeFi 활동: 최근 트랜잭션 최대 20건을 파싱해 프로그램 종류를 센다
  const sample = sigs.slice(0, 20)
  const found = new Set<string>()
  for (const s of sample) {
    try {
      const tx = (await rpcCall("getTransaction", [
        s.signature,
        { encoding: "jsonParsed", maxSupportedTransactionVersion: 0 },
      ])) as {
        transaction?: { message?: { instructions?: { programId?: string }[] } }
      } | null
      const instructions = tx?.transaction?.message?.instructions ?? []
      for (const ix of instructions) {
        const hit = KNOWN_DEFI.find(([id]) => id === ix.programId)
        if (hit) found.add(hit[1])
      }
    } catch {
      // 파싱 실패한 건은 건너뛴다
    }
  }

  const input: TrustScoreInput = {
    walletAgeDays,
    txCount,
    txCountCapped,
    defiProgramKinds: found.size,
    defiSampled: sample.length,
  }

  // 3) 점수 (0-1000). 가중치는 화면에 그대로 공개한다.
  const agePoints =
    walletAgeDays == null ? 0 : Math.min(300, Math.floor(walletAgeDays * 2))
  const txPoints = Math.min(400, txCount * 2)
  const defiPoints = Math.min(300, found.size * 100)
  const score = agePoints + txPoints + defiPoints

  return {
    score,
    breakdown: [
      {
        label: "지갑 나이",
        points: agePoints,
        max: 300,
        detail:
          walletAgeDays == null
            ? "활동 기록 없음"
            : `첫 활동으로부터 ${walletAgeDays}일 (최근 1,000건 기준)`,
      },
      {
        label: "트랜잭션 수",
        points: txPoints,
        max: 400,
        detail: `${txCount}건${txCountCapped ? " (1,000건 상한 — 하한값)" : ""}`,
      },
      {
        label: "DeFi 활동",
        points: defiPoints,
        max: 300,
        detail:
          found.size > 0
            ? `${[...found].join(", ")} (${input.defiSampled}건 샘플에서 확인)`
            : `${input.defiSampled}건 샘플에서 DeFi 프로그램 상호작용 없음`,
      },
    ],
    input,
  }
}
