# 05 — TrustFi v1 Restoration (Phase 3)

- 작성일: 2026-11-30
- 브랜치: legacy/trustfi-v1 @ 33b79a8
- Source Commit SHA: TrustFi-update 팁 27534ea (2025-10-26 06:38 UTC)
- 검증 상태: 로컬 빌드·런타임 PASS, Vercel 배포 SUCCESS (공개 접근은 SSO 벽 때문에 BLOCKED)

## 기준점 선택

- TrustFi-update 팁 27534ea를 선택한 이유: 127 blobs, 가장 완전한 v1 (라우트 16개, /demo, Trust Score NFT, Alchemy libs 포함).
- demo zip (2025-10-25, 107개 파일)은 당일 중간 수출본이라 /demo·NFT·Alchemy가 빠져 있어 기준점으로 부적합. 참고용으로만 보관 (`~/workspace/trustfi-archive/demo-2025`, 빌드 PASS 별도 확인).

## ORIGINAL (원본 그대로)

- 랜딩 섹션 전체, 다크 보안 중심 UI, 네온 액센트, 대시보드 레이아웃, Trust Score 표시, Vault/Earn/Pools/Analytics/알림/프로필/리더보드, 인터랙티브 데모(/demo 시나리오 셀렉터), Trust NFT (Supabase 기록 — 온체인 민트가 아님).
- 원본 디자인·타이포·컬러를 임의 변경하지 않았다.

## PATCHED (최소 호환성 수정)

| 변경 | 이유 |
|---|---|
| build 스크립트 `next build` → `next build --webpack`, vercel.json buildCommand 동일 지정 | Turbopack은 샌드박스에서 Google Fonts Inter fetch 실패. webpack 빌드는 Inter를 woff2 7개로 번들링 |
| pnpm.onlyBuiltDependencies (package.json) + pnpm-workspace.yaml allowBuilds | pnpm 10/11은 postinstall 스크립트를 기본 차단. @tailwindcss/oxide 바이너리 다운로드 승인 (v2의 allowBuilds 목록 + oxide) |
| engines.node 24.x | 로컬 검증된 툴체인(24.22.1)과 일치 |
| next 16.0.0 → 16.0.10, 락파일 재생성 | 첫 두 Vercel 배포 실패 후 v2·TrustPort에서 검증된 버전으로 맞춤 (결정적 수정) |
| Historical Navigation Layer (components/legacy-banner.tsx + app/layout.tsx 스페이서) | 하단 고정 바: "Historical Prototype — TrustFi v1 · Oct 2025 · Demo only" + "Back to TrustFi v2 →" 링크. 원본 컴포넌트·페이지는 미수정 |
| Phase 8 실자금 이동 비활성화 (33b79a8) | SecureSendTransaction의 eth_sendTransaction 방송과 SendTransaction의 wagmi sendTransaction을 시뮬레이션으로 교체 (0xdemo... 영수증, DEMO 표시). 상세는 09_SECURITY_REVIEW.md |

## 검증 증거

- 팁 빌드 테스트 (작업트리 v1-tip, 보고서 v1-tip-build-report.md): `next build --webpack` exit 0 (~136초), 정적 17/17 페이지, 라우트 16개. Inter 번들링 확인.
- 브랜치 빌드 (33b79a8): `next build --webpack` exit 0. tsc 33개 선행 오류 (TrustScoreDisplay.tsx breakdown 누락 17건 포함, Privy 3.x API drift, Alchemy enum drift, 고아 TransactionSimulator import) — ignoreBuildErrors로 가려져 빌드에 영향 없음. 내 수정 파일의 신규 오류 0건.
- 로컬 런타임 (next start): / 200 (한국어 히어로, 배너 표시), /demo 200 (시나리오 셀렉터 렌더링), /app 200이나 Privy 설정 오류 화면 (NEXT_PUBLIC_PRIVY_APP_ID 미설정 시 원본 동작).
- Vercel: dpl_FmDst7tkV7Le2pRUMsyoUztsxDhH FAILED → dpl_DXqowC3YzycQT5dEpps9oE65GC3q FAILED → 4f83a32 SUCCESS (CFbREQxEEeZe9iFU1f4xYh935xgz) → 33b79a8 SUCCESS (EcCTWiLEBihpwkLS57iXUMHbV3FM). 프리뷰 URL https://trust-port-git-legacy-trustfi-v1-sapgun-s-projects.vercel.app/ — 배포 존재하나 SSO 로그인 벽.
- 빌드 실패 원인: 로그 조회 불가(Vercel MCP 403)로 미확정. allowBuilds+Node 수정 후에도 실패했고 Next 16.0.10 교체 후 성공했으므로, Next 버전 차이가 결정적이었던 것으로 추정 (확정 아님).

## DEMO / Mock 구분

- Signing Firewall·6-Layer Security OS: 규칙 기반 휴리스틱 (lib/security/security-layers.ts) — 실제 방화벽 코드 없음. UI에 "6-Layer Security OS"로 표시되는 원본 카피는 목업 수준임을 /history에서 명시.
- 트랜잭션 시뮬레이션: Alchemy 시뮬레이터 기반 (데모).
- Trust Score: 온체인 데이터 기반 계산이나 breakdown 타입 불일치 등 선행 결함 있음.
- NFT: Supabase 행 저장만 수행, 온체인 민트 없음. contracts/TrustScoreNFT.sol은 소스만 존재하고 앱에서 호출하지 않음.

## UNAVAILABLE

- 원본 v1의 실제 운영 환경변수 (Privy/Supabase/Alchemy 키는 Vercel 프로젝트에 미확인 — 빌드는 키 없이 통과, /app은 키 없으면 설정 오류 화면).
- v0 시절 TrustPort의 실제 동작 (소스 없음).
