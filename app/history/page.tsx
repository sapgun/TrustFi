import type { Metadata } from "next"
import Link from "next/link"
import Navbar from "@/components/landing/Navbar"
import Footer from "@/components/landing/Footer"
import { VERSIONS, type VersionEntry } from "@/data/versions"

export const metadata: Metadata = {
  title: "Project Evolution — TrustFi의 변천사",
  description:
    "TrustPort에서 TrustFi v2까지. 검증된 기록으로만 정리한 TrustFi 프로젝트의 진화 과정.",
}

interface TimelineEntry {
  date: string
  title: string
  versionId: VersionEntry["id"] | null
  problem: string
  purpose: string
  scope: string[]
  tech: string
  statusNote: string
}

// 아래 내용은 phase1-forensics.md와 restoration-status.md의 검증된 사실만으로
// 작성했다. 수상, 파트너십, 사용자 수, 수익률 같은 수치는 확인된 기록이
// 없어 적지 않았다.
const TIMELINE: TimelineEntry[] = [
  {
    date: "2025-06",
    title: "TrustPort — 시작",
    versionId: "trustport",
    problem:
      "Web3 서비스를 처음 접하는 사용자가 지갑, 체인, 보안을 한눈에 이해하기 어려웠다.",
    purpose:
      "TrustPort 웹사이트 가이드를 만들어 Web3 게이트웨이의 사용법을 안내하는 것.",
    scope: [
      "레포 첫 커밋 d5cb2b6 (2025-06-01) — “Initialized repository for project Trustport website guide”",
      "다국어 지원, 인터랙티브 유스케이스 확장, SEO 최적화",
      "v0로 생성된 랜딩 사이트",
    ],
    tech: "v0 생성 Next.js 사이트",
    statusNote:
      "Legacy — 소스 코드는 현존하지 않는다. 아카이브에 이미지 20장, Notion 문서 2건, 개발 가이드 PDF만 남아 있어 디자인·콘텐츠 기준으로 복원했다.",
  },
  {
    date: "2025-06",
    title: "BDACS Ideathon 2025 — 팀 프로젝트",
    versionId: null,
    problem:
      "아이디어톤 출품을 위해 TrustPort 기획을 문서로 정리하고 팀 단위 결과물을 만들어야 했다.",
    purpose: "BDACS 아이디어톤에 TrustPort 기획을 팀 프로젝트로 출품하는 것.",
    scope: [
      "아카이브에 BDACS 신청서(.doc / .docx / .pdf) 3종 변형과 OT 자료가 남아 있다",
      "이후 Hero에서 “BDACS Ideathon” 배지가 제거됐다 (2025-10-25, 커밋 5c0e255)",
    ],
    tech: "기획 문서 · 신청서",
    statusNote:
      "수상 여부는 확인된 기록이 없다. 수상했다고 적지 않았다.",
  },
  {
    date: "2025-10-25",
    title: "TrustFi 리브랜드 — 보안 게이트웨이",
    versionId: "v1",
    problem:
      "단순한 안내 사이트를 넘어, 사용자가 실제로 지갑을 연결하고 거래의 위험을 확인할 수 있는 게이트웨이가 필요했다.",
    purpose:
      "TrustPort를 TrustFi로 이름을 바꾸고, 보안 중심의 Web3 게이트웨이 DApp으로 발전시키는 것.",
    scope: [
      "DApp 인증·스캐폴딩 구현 (PR #2, PR #3)",
      "Trust Score 시스템 및 트랜잭션 기능 구현 (PR #4)",
      "인터랙티브 보안 데모 페이지 구현 (PR #6)",
      "트랜잭션 데이터는 목업 데이터셋(data/*.json) 기반",
      "“6-Layer Security OS”, “NL Review”는 커밋에 등장하는 컨셉·목업 수준의 표현이다. 구축된 방화벽 제품이 아니다",
    ],
    tech: "Next.js 16 · Privy + Wagmi · Alchemy SDK · Solana Kit",
    statusNote:
      "Legacy — TrustFi-update 브랜치 팁 27534ea (2025-10-26)가 가장 완전한 v1 상태다.",
  },
  {
    date: "2025-10",
    title: "Trust Score와 금융 신뢰 인프라 구상",
    versionId: "v1",
    problem:
      "온체인 활동만으로는 사용자의 신뢰도를 설명하기 어려웠다. 점수와 보상을 연결하는 구조가 필요했다.",
    purpose:
      "Trust Score를 중심으로 신용 평가와 보상 구조를 갖춘 금융 신뢰 인프라를 구상하는 것.",
    scope: [
      "Trust Score NFT (contracts/TrustScoreNFT.sol)",
      "Trust Point / TPT UI, Reward Layer / Vault UI, 풀 라인업",
      "하이브리드 신용평가, Neo Bonds, MetaMask Snap, NeoBank 등은 로드맵에만 남은 계획으로, 구축되지 않았다",
    ],
    tech: "Trust Score NFT · Trust Point UI",
    statusNote:
      "UI·데모 수준으로 존재한다. 개별 기능이 실제 온체인 트랜잭션을 실행하는지는 미검증이다.",
  },
  {
    date: "2026-05-27",
    title: "베이스 구조 정리",
    versionId: null,
    problem:
      "v1 개발 브랜치와 main이 따로 놀아 기준이 되는 코드베이스가 불분명했다.",
    purpose:
      "TrustFi-update 내용을 main에 통합해 공식 베이스 구조로 정리하는 것.",
    scope: [
      "커밋 6bf2707 — “migrate to official TrustFi base structure”",
      "머지 2029424로 TrustFi-update를 main에 통합",
    ],
    tech: "Next.js 16 · shadcn/ui",
    statusNote: "정리 커밋. 기능 추가가 아니라 구조 통합이다.",
  },
  {
    date: "2026-11",
    title: "TrustFi v2 — 부산 RWA 신뢰 레이어 (현재)",
    versionId: "v2",
    problem:
      "부산 해양 RWA를 사기 전에, 그 자산과 거래 상대가 믿을 만한지 확인할 방법이 없었다.",
    purpose:
      "부산 해양 현금흐름 자산을 사기 전에 검증하는 신뢰 레이어를 Solana devnet 데모로 만드는 것. 부산 블록체인 해커톤 2026 출품작이다.",
    scope: [
      "/market, /verify 페이지 신설 (PR #7)",
      "devnet 구매 플로우, GoPlus 실시간 토큰 검사, 온체인 Trust Score",
      "Token-2022 Transfer Hook 화이트리스트 강제",
      "수익 시뮬레이션은 시뮬레이션이다. 실제 USDC는 이동하지 않고, 구매 내역만 온체인에 기록된다",
      "PR #7 보고 기준 devnet 테스트 4/4 PASS",
    ],
    tech: "Next.js 16 · Anchor (TrustFi RWA 프로그램) · Supabase · GoPlus",
    statusNote:
      "현재 버전 — 프로덕션 라이브. 검증 결과는 /verify에서 직접 확인할 수 있다.",
  },
]

function statusBadgeClass(status: VersionEntry["status"]): string {
  switch (status) {
    case "live":
      return "bg-teal-500/15 text-teal-400"
    case "deployed-login-required":
      return "bg-slate-700/60 text-slate-300"
    case "unavailable":
      return "bg-red-500/15 text-red-400"
  }
}

export default function HistoryPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <header className="mb-12">
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-400">
            Project Evolution
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold leading-tight">
            TrustPort에서 TrustFi v2까지
          </h1>
          <p className="mt-4 text-slate-400 leading-relaxed">
            2025년 6월의 웹사이트 가이드에서 2026년 11월의 부산 RWA 신뢰
            레이어까지. 이 페이지는 깃 기록과 배포 상태로 확인된 사실만으로
            정리했다.
          </p>
        </header>

        {/* 타임라인 */}
        <ol className="relative space-y-10 border-l border-slate-800 pl-6 sm:pl-8">
          {TIMELINE.map((entry) => {
            const version = entry.versionId
              ? VERSIONS.find((v) => v.id === entry.versionId)
              : null
            return (
              <li key={`${entry.date}-${entry.title}`} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-[31px] sm:-left-[39px] top-1.5 h-3 w-3 rounded-full bg-teal-400 ring-4 ring-black"
                />
                <p className="text-sm font-semibold text-teal-400">
                  {entry.date}
                </p>
                <h2 className="mt-1 text-xl font-bold">{entry.title}</h2>

                <dl className="mt-4 space-y-3 text-sm leading-relaxed">
                  <div>
                    <dt className="font-semibold text-slate-200">
                      어떤 문제를 풀려 했나
                    </dt>
                    <dd className="text-slate-400">{entry.problem}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-200">목적</dt>
                    <dd className="text-slate-400">{entry.purpose}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-200">
                      실제 구현 범위
                    </dt>
                    <dd>
                      <ul className="list-disc pl-5 text-slate-400 space-y-1">
                        {entry.scope.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-200">주요 기술</dt>
                    <dd className="text-slate-400">{entry.tech}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-200">상태</dt>
                    <dd className="text-slate-400">{entry.statusNote}</dd>
                  </div>
                </dl>

                {version && version.url && (
                  <p className="mt-4">
                    <Link
                      href={version.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-teal-400 hover:border-teal-400 transition-colors"
                    >
                      {version.displayName} 프리뷰 열기
                      {version.loginRequired && " (Vercel 로그인 필요)"}
                    </Link>
                  </p>
                )}
                {entry.versionId === "v2" && (
                  <p className="mt-3">
                    <Link
                      href="/verify"
                      className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-black hover:bg-teal-400 transition-colors"
                    >
                      검증 패널에서 증거 확인하기
                    </Link>
                  </p>
                )}
              </li>
            )
          })}
        </ol>

        {/* 버전별 상태 카드 */}
        <section aria-labelledby="version-status" className="mt-16">
          <h2
            id="version-status"
            className="text-2xl font-bold"
          >
            버전별 상태
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            v1과 TrustPort 프리뷰는 배포가 완료됐지만, 프로젝트의 Deployment
            Protection이 켜져 있어 Vercel 로그인이 필요하다. 공개 접근이
            아니다.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {VERSIONS.map((version) => (
              <article
                key={version.id}
                className="rounded-xl border border-slate-800 bg-slate-900/40 p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold">{version.displayName}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(version.status)}`}
                  >
                    {version.statusLabel}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {version.subtitle} · {version.releasePeriod}
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  {version.availability}
                </p>
                <p className="mt-1 text-xs text-slate-500 break-words">
                  {version.sourceReference.branch} @{" "}
                  {version.sourceReference.commit}
                </p>
                {version.url ? (
                  <Link
                    href={version.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-teal-400 hover:border-teal-400 transition-colors"
                  >
                    {version.id === "v2" ? "프로덕션 열기" : "프리뷰 열기"}
                    {version.loginRequired && " (Vercel 로그인 필요)"}
                  </Link>
                ) : (
                  <p className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-slate-800 px-4 py-2 text-sm text-slate-500">
                    링크 없음 — 배포 비활성화
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* 검증 기준 안내 */}
        <aside className="mt-12 rounded-xl border border-slate-800 bg-slate-900/40 p-5 text-sm leading-relaxed text-slate-400">
          <h2 className="font-bold text-slate-200">이 페이지의 작성 기준</h2>
          <p className="mt-2">
            수상, 파트너십, 사용자 수, 수익률 같은 수치는 확인된 기록이 없어
            적지 않았다. DB증권, Chainlink, Goldfinch, Maple 등은 파트너가
            아니다. 예전 “방화벽 / 6단 보안” 문구는 목업·컨셉 수준이며
            구축된 제품이 아니다. 출처는 깃 커밋 기록, PR #2–#7, 배포 상태
            확인(curl)이다.
          </p>
        </aside>
      </div>

      <Footer />
    </main>
  )
}
