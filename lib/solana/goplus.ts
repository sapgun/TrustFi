// GoPlus Security API — 솔라나 전용 엔드포인트만 쓴다.
// 일반 엔드포인트(/api/v1/token_security/101)는 솔라나를 지원하지 않는다
// ("The main chain is not supported"). 키 없이 공개 호출이 된다.
// UI에는 "GoPlus 공개 API"로 표기한다. 파트너십이 아니다.

export interface GoPlusTokenCheck {
  mint: string
  name: string | null
  symbol: string | null
  /** 동결 가능 여부 (1 = 가능) */
  freezable: string | null
  freezableAuthorityCount: number
  /** 추가 발행 가능 여부 (1 = 가능) */
  mintable: string | null
  /** 보유자 수 */
  holderCount: string | null
  /** 총 발행량 */
  totalSupply: string | null
  /** GoPlus 신뢰 토큰 표시 (1 = 표시됨) */
  trustedToken: number | null
  /** Transfer Hook 존재 여부 */
  transferHook: unknown[]
  /** 원본 응답 (디버그용) */
  raw: unknown
}

export interface GoPlusResult {
  ok: boolean
  /** GoPlus에 해당 mint 데이터가 없을 때 true */
  noData: boolean
  check: GoPlusTokenCheck | null
  error: string | null
}

const GOPLUS_SOLANA_URL =
  "https://api.gopluslabs.io/api/v1/solana/token_security"

export async function checkTokenWithGoPlus(mint: string): Promise<GoPlusResult> {
  try {
    const res = await fetch(
      `${GOPLUS_SOLANA_URL}?contract_addresses=${encodeURIComponent(mint)}`
    )
    if (!res.ok) {
      return { ok: false, noData: false, check: null, error: `HTTP ${res.status}` }
    }
    const json = await res.json()
    if (json?.code !== 1) {
      return {
        ok: false,
        noData: false,
        check: null,
        error: json?.message ?? "GoPlus 응답 오류",
      }
    }
    const data = json?.result?.[mint]
    if (!data) {
      return { ok: true, noData: true, check: null, error: null }
    }
    const freezableAuthority = Array.isArray(data.freezable?.authority)
      ? data.freezable.authority
      : []
    const check: GoPlusTokenCheck = {
      mint,
      name: data.metadata?.name ?? null,
      symbol: data.metadata?.symbol ?? null,
      freezable: data.freezable?.status ?? null,
      freezableAuthorityCount: freezableAuthority.length,
      mintable: data.mintable?.status ?? null,
      holderCount: data.holder_count ?? null,
      totalSupply: data.total_supply ?? null,
      trustedToken: data.trusted_token ?? null,
      transferHook: Array.isArray(data.transfer_hook) ? data.transfer_hook : [],
      raw: data,
    }
    return { ok: true, noData: false, check, error: null }
  } catch (e) {
    return {
      ok: false,
      noData: false,
      check: null,
      error: e instanceof Error ? e.message : "네트워크 오류",
    }
  }
}
