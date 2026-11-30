# 02 — Version Source Map (버전별 기준점)

- 작성일: 2026-11-30
- 검증 상태: 아래 표의 커밋·배포·라우트는 전부 실행 테스트로 확인됨

## TrustPort — The Origin (2025-06)

| 항목 | 내용 |
|---|---|
| 소스 | 없음 (GitHub·아카이브·Drive 어디에도 소스코드 없음) |
| 자료 | PNG 20장 + Notion MD 2건 (TrustPort_Notion_Template.md, TrustPort_Pitch_Notion.md) + dev-guide PDF |
| 복원 브랜치 | legacy/trustport @ 567469c (orphan, 재구성 갤러리) |
| 프레임워크 | Next.js 16.0.10, React 18.3.1, TypeScript 5.9.3, 시스템 폰트만 |
| 라우트 | / (정적 갤러리 1개) |
| 환경변수 | 불필요 |
| 상태 | RECONSTRUCTED (원본 코드 없음 — 이미지·문서 기반 재구성임을 명시) |

## TrustFi v1 — Original Security Gateway (2025-10)

| 항목 | 내용 |
|---|---|
| 소스 기준점 | TrustFi-update 팁 27534ea (2025-10-26) — 127 blobs, 가장 완전한 v1 |
| 복원 브랜치 | legacy/trustfi-v1 @ 33b79a8 |
| 프레임워크 | Next.js 16.0.10, React ^18.2.0 (락파일 18.3.1), TypeScript 5.0.2, Tailwind 4.1.9 |
| 라우트 | 16개: /, /demo, /app, /app/multichain, /app/onboarding, /app/transactions, /app/trust-score, /app/analytics, /app/earn, /app/leaderboard, /app/notifications, /app/pools, /app/profile, /app/vault, /api/webhooks/alchemy, /_not-found |
| 환경변수 | NEXT_PUBLIC_PRIVY_APP_ID (/app 동작에 필요), NEXT_PUBLIC_SUPABASE_URL/_ANON_KEY, ALCHEMY_API_KEY, ALCHEMY_WEBHOOK_SIGNING_KEY, 선택: OPENAI_API_KEY, GITCOIN_API_KEY/_SCORER_ID, TALLY_API_KEY. 빌드는 환경변수 0개로 통과 |
| 구현 기능 | 온보딩, 지갑 연결 데모, 트랜잭션 시뮬레이션, Trust Score, 멀티체인 대시보드, Vault, Earn, Pools, Analytics, 알림, 프로필, 리더보드, 인터랙티브 데모, Trust NFT (Supabase 기록만 — 온체인 민트 아님) |
| Mock/미완성 | Signing Firewall·6-Layer Security OS는 규칙 기반 휴리스틱(lib/security/security-layers.ts) — 실제 방화벽 코드 없음. Trust Score 계산의 breakdown 필드 등 33개 tsc 오류 (선행 오류, ignoreBuildErrors로 가려짐) |
| 상태 | ORIGINAL + PATCHED (아래 05 문서 참조) |

## TrustFi v2 — Busan RWA Trust Layer (2026-11, 현재)

| 항목 | 내용 |
|---|---|
| 브랜치 | main @ 8c5354f (PR #7 머지) |
| 프레임워크 | Next.js 16.0.10, React 18.2, Tailwind, Anchor 0.32.3 프로그램 |
| 라우트 | /, /market, /verify, /demo, /app/*, /history (feat/version-navigation에서 추가) |
| 온체인 (devnet) | 프로그램 Gd23DRLgam6LC2uYw8C6o9DU6HjcmRbNH5Swmvb7dyMK, 훅 민트 9ukY8RzhrFoFXGgueSWL47MwwQ3qLqrKHAtvtMFF1fpg (공급량 1,000), 페이어 4ReyXcbLd23LC9wW9576kxeU5hzJEJQk2aMiQp16dLhv |
| 검증된 트랜잭션 5건 | 구매 P2 5b1z5VVHnW7w6xBpJuhCoC3uqCKsnD7YqjJkvFPphNw1ynohynnPwQgzXXaa9R89AUMJPJsLkNYEzMQPBKNhbXnn · 훅 통과 P3 3ZQqHfkCd4TW2uFFHZkU4x32FcA3j5GJuj6ppPkKuCxgxrbCq9uSkEKnqfgjntbdnXs1EtBuq5ph7eeCQMpGXmV6 · 구매 P4 3QJuhCrnziJUfVKcYHRzb8HcscMSeXQADb9RYmeqz8RBU7r87Bp9gmwJCHSazuZzrx9piwTn6KvjVMmzjtL13WXx · 훅 통과 P4 5s6SDAvXioCayz4Ppx9wMxcjGK3PhQEZmLPh4niA9LukUyRVPHga8sYYkbhax5FDJrABzgxf6xzUDeiocLHsS9Rk · 훅 차단 P4 3cx8XzCaWsPMARW2JcHkW6fHjuoVGpHMZQApYYCGxXP1pkHSXx6khL75foHtQgqY1vwoZDqFCvEry9xTURe95shn (NotWhitelisted 6001) |
| 환경변수 (Vercel) | TRUSTFI_AUTHORITY_KEYPAIR_JSON, HELIUS_API_KEY (Production + Preview, 2026-11-30 설정) |

## TrustPort v0 프리뷰 (사망)

| 항목 | 내용 |
|---|---|
| URL | https://v0-trustport-website-guide-git-trustfi-update-trenchclub.vercel.app/ |
| 상태 | 402 DEPLOYMENT_DISABLED — UNAVAILABLE, 어떤 레지스트리에도 링크 없음 |
