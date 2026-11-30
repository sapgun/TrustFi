# 11 — Visual Comparison (원본 대 복원본)

- 작성일: 2026-11-30
- 검증 상태: **스크린샷 기반 비교 NOT TESTED** — 아래 사유 참조. 코드·파일 수준 비교는 완료.

## 스크린샷 비교 불가 사유

- Chrome 157의 Local Network Access 검사가 샌드박스 내 localhost 내비게이션을 전면 차단한다 (ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS). --disable-web-security, --disable-features 3종, CDP grantPermissions, 스타트업 URL 우회, 페이지 내 location 이동을 모두 시도했으나 해제 불가. --dump-dom/--screenshot도 빈 출력.
- Vercel 프리뷰는 SSO 로그인 벽 뒤에 있어 외부 브라우저 캡처도 현재 불가.
- 따라서 본 문서에는 실제 화면 캡처를 포함하지 않는다. 캡처는 사용자가 Deployment Protection 해제 후 브라우저(클라우드 Environment 2)에서 수행해야 한다.
- 촬영 시도 중 생성된 오류 페이지 PNG 9장은 삭제했다 (증거 오염 방지).

## 파일 수준 비교 (실행 확인)

### v1: 팁 vs demo zip

| 구분 | TrustFi-update 팁 (27534ea) | demo zip (2025-10-25) |
|---|---|---|
| 라우트 | 16개 (/demo 포함) | 7개 (/demo 없음) |
| shadcn/ui 컴포넌트 | 6개 | 57개 |
| 고유 파일 | +75개 (TrustScoreNFT.sol, lib/alchemy/* 4개, Alchemy 데모 스크립트 7개, Trust Score 엔진, NFT 시스템, 랜딩 섹션 11개, Supabase libs, 문서·SQL 마이그레이션) | +51개 (주로 ui 컴포넌트, app/wagmi-config.ts) |
| tsc 오류 | 33개 | 13개 |
| 결론 | 팁이 기능 기준점, zip은 UI 컴포넌트 기준 참고본 | 상호 부분집합 — 어느 한쪽이 완전한 원본이 아님 |

### v1: 원본 vs 복원본 (33b79a8)

| 요소 | 원본 (27534ea) | 복원본 | 구분 |
|---|---|---|---|
| 랜딩·대시보드·/demo UI | 그대로 | 그대로 | ORIGINAL |
| 빌드 명령 | `next build` | `next build --webpack` (+ vercel.json) | PATCHED |
| pnpm postinstall 승인 | 없음 (pnpm 9 시절 기본 동작) | allowBuilds + onlyBuiltDependencies | PATCHED |
| Node 버전 | 미지정 | engines 24.x | PATCHED |
| Next 버전 | 16.0.0 | 16.0.10 | PATCHED |
| Historical 배너 | 없음 | 하단 고정 바 추가 | PATCHED |
| 송금 방송 (eth_sendTransaction / wagmi send) | 실제 방송 | 시뮬레이션 (0xdemo) | PATCHED (Phase 8) |
| Trust Score / NFT / 시뮬레이터 | 그대로 | 그대로 | ORIGINAL |

### TrustPort: 자료 vs 재구성본

| 요소 | 자료 | 재구성본 | 구분 |
|---|---|---|---|
| 이미지 20장 | 원본 PNG | 원본 파일명 유지, lazy loading | ORIGINAL (에셋) |
| Notion 문서 2건 | 원본 MD | "The idea" 요약의 근거 | ORIGINAL (문서) |
| 페이지 구조·레이아웃 | 없음 (소스 없음) | 최소 갤러리 (헤더·히어로 고지·갤러리·구분 섹션·푸터) | RECONSTRUCTED |
| PASS·DID·지갑 기능 | 구상만 존재 | 구현 없음, 구상으로만 표기 | UNAVAILABLE |

### v2: 원본 vs 버전 탐색 추가분

| 요소 | main (8c5354f) | feat/version-navigation (ac7cc2a) | 구분 |
|---|---|---|---|
| 랜딩·/market·/verify | 그대로 | 그대로 (5개 파일만 변경) | ORIGINAL |
| Versions 메뉴 | 없음 | Navbar 드롭다운 + 모바일 메뉴 추가 | PATCHED (신규 기능) |
| /history | 없음 | 신규 페이지 추가 | PATCHED (신규 기능) |
| Footer | 기존 푸터 | /history 링크 추가 | PATCHED |
| data/versions.ts | 없음 | 중앙 레지스트리 신규 | PATCHED (신규 기능) |

## 뷰포트 검증 계획 (SSO 해제 후)

- 360×800, 390×844, 768×1024, 1440×900, 1920×1080에서 Navbar·히어로·/history·버전 전환 메뉴·푸터·로딩/오류 상태·오버플로·에셋 로딩을 확인할 것.
- 원본과 복원본은 동일 뷰포트에서 비교하고 차이를 기록할 것.
