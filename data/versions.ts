// TrustFi 버전 레지스트리 — 단일 소스 오브 트루스 (Single Source of Truth)
//
// 모든 버전 URL은 이 파일에만 존재한다. 어떤 컴포넌트도 버전 URL을
// 하드코딩하지 않는다. 상태는 2026-11-30 기준 검증된 사실만 반영한다.
//
// - v2: 프로덕션 라이브 (HTTP 200 확인)
// - v1 / TrustPort: Vercel 프리뷰 배포는 완료됐으나, trust-port 프로젝트의
//   Deployment Protection(SSO)이 켜져 있어 익명 접근 시 Vercel 로그인
//   페이지로 리다이렉트된다. 공개 접근이 아니다. UI는 반드시
//   "Vercel 로그인 필요"로 표기한다.
// - v0: 402 DEPLOYMENT_DISABLED — 배포 비활성화. URL을 어디에도 노출하지 않는다.

export type VersionId = "v2" | "v1" | "trustport" | "v0"

export type VersionStatus = "live" | "deployed-login-required" | "unavailable"

export interface VersionEntry {
  id: VersionId
  /** 화면 표시 이름 */
  displayName: string
  /** 한 줄 설명 */
  subtitle: string
  /** 출시 시기 */
  releasePeriod: string
  /** 접근 URL. null이면 링크를 만들지 않는다 (v0) */
  url: string | null
  status: VersionStatus
  /** 상태 라벨 (UI 표시용) */
  statusLabel: string
  /** 접근 가능 여부 안내 문구 */
  availability: string
  /** Vercel 로그인이 필요한지 여부 */
  loginRequired: boolean
  /** 출처: 브랜치 + 커밋 SHA */
  sourceReference: {
    branch: string
    commit: string
  }
}

export const VERSIONS: VersionEntry[] = [
  {
    id: "v2",
    displayName: "TrustFi v2",
    subtitle: "부산 RWA 신뢰 레이어",
    releasePeriod: "2026-11 — 현재",
    url: "https://trust-port.vercel.app/",
    status: "live",
    statusLabel: "현재 버전",
    availability: "공개 접근 가능",
    loginRequired: false,
    sourceReference: {
      branch: "main",
      commit: "8c5354f939a39387de924f713f5e448e9d9aa441",
    },
  },
  {
    id: "v1",
    displayName: "TrustFi v1",
    subtitle: "오리지널 보안 게이트웨이",
    releasePeriod: "2025-10",
    url: "https://trust-port-git-legacy-trustfi-v1-sapgun-s-projects.vercel.app/",
    status: "deployed-login-required",
    statusLabel: "Legacy",
    availability: "Vercel 로그인 필요",
    loginRequired: true,
    sourceReference: {
      branch: "legacy/trustfi-v1",
      commit: "33b79a8",
    },
  },
  {
    id: "trustport",
    displayName: "TrustPort",
    subtitle: "The Origin",
    releasePeriod: "2025-06",
    url: "https://trust-port-git-legacy-trustport-sapgun-s-projects.vercel.app/",
    status: "deployed-login-required",
    statusLabel: "Legacy",
    availability: "Vercel 로그인 필요",
    loginRequired: true,
    sourceReference: {
      branch: "legacy/trustport",
      commit: "567469c",
    },
  },
  {
    id: "v0",
    displayName: "TrustPort (v0 프리뷰)",
    subtitle: "v0 초기 프리뷰",
    releasePeriod: "2025-06",
    url: null,
    status: "unavailable",
    statusLabel: "이용 불가",
    availability: "배포 비활성화 (402 DEPLOYMENT_DISABLED)",
    loginRequired: false,
    sourceReference: {
      branch: "TrustFi-update",
      commit: "27534ea",
    },
  },
]

/** 네비게이션에 노출하는 버전 (링크가 있는 버전만) */
export const NAVIGABLE_VERSIONS: VersionEntry[] = VERSIONS.filter(
  (v) => v.url !== null,
)

export function getVersion(id: VersionId): VersionEntry {
  const entry = VERSIONS.find((v) => v.id === id)
  if (!entry) throw new Error(`Unknown version id: ${id}`)
  return entry
}
