// 부산 해양 RWA 자산 3종 — TrustFi v2 Busan (Busan RWA 트랙)
// ------------------------------------------------------------------
// 사실 구분 규칙 (반드시 지킬 것):
// - `marketFacts`는 공개 보도에서 확인된 실제 시장 수치다.
// - `estimatedYield`는 개별 자산의 추정치다. 화면에 반드시 "추정"으로 표기한다.
// - 공식 파트너십은 없다. DB증권과의 연결은 "공개 보도된 실증 구조와 일치"로만 표현한다.

export type AssetClass = "carbon" | "vessel" | "port_logistics"

export interface BusanAsset {
  id: string
  assetClass: AssetClass
  name: string
  nameEn: string
  description: string
  /** 개별 자산의 예상 수익률 범위 — 추정치. 실측 데이터가 아니다. */
  estimatedYield: string
  estimatedYieldNote: string
  /** 이 자산군과 연결된 공개 시장 사실 (실측) */
  marketFacts: string[]
  /** 출처 메모 */
  sourceNote: string
}

export const BUSAN_ASSETS: BusanAsset[] = [
  {
    id: "carbon-01",
    assetClass: "carbon",
    name: "선박 탄소저감 수익권",
    nameEn: "Ship Carbon-Reduction Revenue Rights",
    description:
      "선박 탄소저감 설비에서 생기는 수익을 조각으로 나눈 자산. DB증권·마리나체인이 진행 중인 선박 탄소 STO 실증과 같은 구조다.",
    estimatedYield: "연 6-8% (추정)",
    estimatedYieldNote: "개별 선박의 탄소 감축량·수익률은 공개된 개별 수치가 없어 합리적 가정으로 만든 추정치다.",
    marketFacts: [
      "DB증권이 2026년 5월부터 과기정통부·KISA 지원으로 선박 탄소저감 설비를 기초자산으로 한 STO 실증을 진행 중이다.",
      "마리나체인이 실증 주관 기업, DB증권이 금융 구조 설계, 안암145가 보안 점검을 맡는다.",
    ],
    sourceNote: "실증 존재 사실은 공개 보도 기준. 개별 수익률은 추정치.",
  },
  {
    id: "vessel-01",
    assetClass: "vessel",
    name: "선박 운항 수익권",
    nameEn: "Vessel Charter & Operating Revenue Rights",
    description:
      "선박 운항·용선에서 생기는 수익을 조각으로 나눈 자산. 부산 해양금융 시장에서 이미 돈이 도는 현금흐름에 붙는다.",
    estimatedYield: "연 5-7% (추정)",
    estimatedYieldNote: "개별 선박의 운항 수익률은 공개된 개별 수치가 없어 합리적 가정으로 만든 추정치다.",
    marketFacts: [
      "한국해양진흥공사가 2018년 출범 이후 8년간 18조 4,176억 원의 정책금융을 공급했다.",
      "2025년 선박금융 미상환 잔액은 약 273억 달러다.",
    ],
    sourceNote: "시장 규모는 해진공 공개 발표 기준. 개별 수익률은 추정치.",
  },
  {
    id: "port-01",
    assetClass: "port_logistics",
    name: "항만·물류 수익권",
    nameEn: "Port & Logistics Infrastructure Revenue Rights",
    description:
      "항만 터미널·배후단지·물류센터에서 생기는 수익을 조각으로 나눈 자산. 부산 항만·물류 인프라 펀드와 같은 방향의 자산군이다.",
    estimatedYield: "연 4-6% (추정)",
    estimatedYieldNote: "개별 시설의 수익률은 공개된 개별 수치가 없어 합리적 가정으로 만든 추정치다.",
    marketFacts: [
      "한국해양진흥공사가 2026년 6월 2,231억 원 규모의 항만·물류 인프라 블라인드 펀드를 조성했다.",
      "BNK부산은행·신한은행이 LP로, 이지스자산운용·신한자산운용이 GP로 참여한다. 펀드 존속 기간 15년.",
    ],
    sourceNote: "펀드 조성 사실은 부산일보 2026-06-23 보도 기준. 개별 수익률은 추정치.",
  },
]

/** 부산 해양 RWA 시장 — 화면에 그대로 보여줘도 되는 공개 수치 */
export const BUSAN_MARKET_FACTS = [
  {
    value: "18조 4,176억 원",
    label: "해진공 정책금융 공급액 (2018-2026, 8년)",
    source: "한국해양진흥공사 공개 발표",
  },
  {
    value: "약 273억 달러",
    label: "선박금융 미상환 잔액 (2025년)",
    source: "해진공 2025년 선박금융 현황",
  },
  {
    value: "2,231억 원",
    label: "항만·물류 인프라 펀드 (2026년 6월 조성)",
    source: "부산일보 2026-06-23",
  },
]

/** DB증권 연결 문구 — 파트너십 주장이 아니다. 이 문장 그대로만 쓴다. */
export const DB_PILOT_NOTE =
  "이 상품의 구조는 DB증권이 마리나체인과 함께 공개적으로 진행 중인 선박 탄소 STO 실증과 같은 방향이다. DB증권과의 공식 파트너십은 없다."

/** 검증 패널에서 서명으로 직접 조회하는 트랜잭션들 (devnet 실측). */
export const VERIFIED_TXS = [
  {
    label: "구매 기록 (Phase 2)",
    signature:
      "5b1z5VVHnW7w6xBpJuhCoC3uqCKsnD7YqjJkvFPphNw1ynohynnPwQgzXXaa9R89AUMJPJsLkNYEzMQPBKNhbXnn",
    note: "carbon 자산 100 USDC 구매 기록. 구매 기록 계정 VjUKDEMPVdoxZ97WFWineLzAPRwr9fQhc2V7P3znZ9d, 슬롯 527648448.",
  },
  {
    label: "화이트리스트 전송 (Phase 3)",
    signature:
      "3ZQqHfkCd4TW2uFFHZkU4x32FcA3j5GJuj6ppPkKuCxgxrbCq9uSkEKnqfgjntbdnXs1EtBuq5ph7eeCQMpGXmV6",
    note: "Hook mint 100토큰을 화이트리스트 지갑으로 전송. Finalized.",
  },
  {
    label: "구매 기록 (Phase 4 재테스트)",
    signature:
      "3QJuhCrnziJUfVKcYHRzb8HcscMSeXQADb9RYmeqz8RBU7r87Bp9gmwJCHSazuZzrx9piwTn6KvjVMmzjtL13WXx",
    note: "vessel 자산 10 USDC 구매 기록. 구매 기록 계정 3ddt8fKzcwjWsC7GSyTKszxxGFJyntsMAnahHMfpauf1, 슬롯 527670848.",
  },
  {
    label: "화이트리스트 전송 (Phase 4 재테스트)",
    signature:
      "5s6SDAvXioCayz4Ppx9wMxcjGK3PhQEZmLPh4niA9LukUyRVPHga8sYYkbhax5FDJrABzgxf6xzUDeiocLHsS9Rk",
    note: "Hook mint 10토큰을 화이트리스트 지갑으로 전송. Finalized. 잔액 payer 890 / B 110.",
  },
  {
    label: "미등록 지갑 전송 (Phase 4 재테스트)",
    signature:
      "3cx8XzCaWsPMARW2JcHkW6fHjuoVGpHMZQApYYCGxXP1pkHSXx6khL75foHtQgqY1vwoZDqFCvEry9xTURe95shn",
    note: "Hook mint 10토큰을 미등록 지갑으로 전송 시도 — Hook이 NotWhitelisted(6001)로 차단. 이 트랜잭션의 '실패'가 정상 결과다. 잔액 payer 890 / C 0 그대로.",
  },
] as const

/** Token-2022 Transfer Hook — devnet 검증 완료 (2026-11-30, Phase 3).
 *  RWA 토큰 전송 시 출발·도착 지갑이 모두 화이트리스트에 있어야 통과한다.
 *  아래 서명은 devnet에서 직접 확인한 실제 트랜잭션이다. */
export const TRANSFER_HOOK = {
  programId: "Gd23DRLgam6LC2uYw8C6o9DU6HjcmRbNH5Swmvb7dyMK",
  mint: "9ukY8RzhrFoFXGgueSWL47MwwQ3qLqrKHAtvtMFF1fpg",
  mintDecimals: 6,
  /** 화이트리스트 지갑으로 전송 — 성공, Finalized (2026-11-30) */
  verifiedPassTx:
    "3ZQqHfkCd4TW2uFFHZkU4x32FcA3j5GJuj6ppPkKuCxgxrbCq9uSkEKnqfgjntbdnXs1EtBuq5ph7eeCQMpGXmV6",
  /** 미등록 지갑으로 전송 — Hook이 NotWhitelisted(6001)로 차단 (2026-11-30).
   *  트랜잭션 자체가 실패해서 서명은 없다. 차단 로그는 프로그램에서 확인됨. */
  verifiedBlockNote: "미등록 지갑 전송 시 Hook이 NotWhitelisted(6001) 에러로 차단함을 devnet에서 확인 (2026-11-30)",
  deployTx:
    "5jJvMUP1hLdwmPZXDtS1MT699tuM4BJDZNv3rRqpaEqN4VhsCKYYpjUxSkQt5HE9GbPny5DZvHWawLQjahssaV5e",
} as const
