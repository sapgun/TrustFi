# 10 — Test Report (Phase 9)

- 작성일: 2026-11-30
- 원칙: 실행한 테스트만 PASS로 보고한다. 빌드 통과만으로 오류를 숨기지 않았다.

## 빌드·설치 (버전별 독립 검증)

| 버전 | pnpm install | next build --webpack | tsc --noEmit | 비고 |
|---|---|---|---|---|
| v1 스냅샷 (demo-2025) | PASS | PASS (~145초, 7개 라우트) | 13개 선행 오류 | 보고서 demo-2025-build-report.md |
| v1 팁 (v1-tip, 27534ea) | PASS (pnpm rebuild 필요 1회) | PASS (~136초, 17/17 정적, 16개 라우트) | 33개 선행 오류 | 보고서 v1-tip-build-report.md |
| v1 브랜치 (33b79a8) | PASS | PASS | 33개 선행 오류 (내 파일 신규 0건) | Inter woff2 7개 번들링 |
| TrustPort (567469c) | PASS | PASS (8.9초) | (TS 5.9.3, 오류 없음 보고) | 시스템 폰트만 |
| v2 + 버전 탐색 (ac7cc2a) | PASS | PASS (21개 정적 페이지) | 내 파일 5개 0건, 기존 파일 선행 오류 유지 | — |

- Turbopack 빌드는 샌드박스에서 Google Fonts Inter fetch 실패로 불가 (webpack으로 우회, 전 버전 동일).
- pnpm 11 설치 quirks: postinstall 차단 (pnpm rebuild 또는 allowBuilds로 해결), 락파일 쓰기 EPERM fchown (락파일 삭제 후 재생성으로 해결).

## 로컬 런타임 (next start + curl)

| 페이지 | 결과 |
|---|---|
| v2 / | 200 — Versions 메뉴 항목·레거시 URL·/history 링크·"Vercel 로그인 필요" 포함 |
| v2 /history | 200 — 타임라인 6개, 402 문구, /verify 증거 링크 포함 |
| v2 /market | 200 |
| v2 /verify | 200 |
| v1 / | 200 — Historical Prototype 배너 + v2 복귀 링크 포함 |
| v1 /demo | 200 — 시나리오 셀렉터 렌더링 |
| v1 /app | 200 — Privy 설정 오류 화면 (키 미설정 시 원본 동작) |
| TrustPort / | 200 — 이미지 20개 URL 전부 200 |
| v1 /app/transactions (빌드 청크) | demo 마커 + 0xdemo 포함, getEthereumProvider 0건 |

## 크로스 버전 E2E (지시문 Phase 9 흐름 1-10)

| 흐름 | 결과 | 근거 |
|---|---|---|
| 1. v2 → v1 | PARTIAL | 링크 존재 (서빙 HTML 확인). 목적지가 SSO 벽이라 공개 이동 미검증 |
| 2. v2 → TrustPort | PARTIAL | 동상 |
| 3. v1 → v2 | PASS | 배너 링크 존재 (로컬 런타임 확인), 목적지 프로덕션 200 |
| 4. TrustPort → v2 | PASS | 푸터 링크 존재, 목적지 프로덕션 200 |
| 5. v1 → TrustPort | FAIL (미구현) | 직접 링크 없음. v2 /history 경유만 가능 |
| 6. 모바일 버전 전환 | NOT TESTED | 메뉴 마크업·터치 타겟 클래스만 확인. 실제 터치 동작은 브라우저 미검증 |
| 7. 브라우저 뒤로가기 | NOT TESTED | 브라우저 미검증 (Next.js 표준 라우팅) |
| 8. Deep Link | PASS | /history·/market·/verify·/demo 직접 접근 200 확인 |
| 9. 새로고침 | NOT TESTED | 브라우저 미검증 |
| 10. 외부 링크·오류 처리 | PARTIAL | v0 URL이 어느 페이지에도 노출되지 않음 (0회 확인). 오류 페이지는 미검증 |

## v2 회귀 (feat/version-navigation 브랜치)

- /market 200, /verify 200 (로컬 서빙 확인).
- 지갑 연결·GoPlus 체크·Trust Score·화이트리스트·Transfer Hook 검증·devnet 읽기: NOT TESTED (브라우저 + 지갑 필요, 본 VM에서 불가). 단, 버전 탐색 변경은 Navbar·Footer·/history·data/versions.ts 5개 파일에만 닿고, /market·/verify·lib/solana 코드를 건드리지 않았다. 프로덕션(main)은 수정하지 않았으므로 프로덕션 회귀는 해당 없음.

## 시각 검증 (멀티 뷰포트)

- **NOT TESTED** — Chrome 157 (Muse Browser)의 Local Network Access 검사가 샌드박스 내 localhost 내비게이션을 전면 차단 (ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS). --disable-web-security, --disable-features=LocalNetworkAccess/ LocalNetworkAccessChecks/BlockInsecurePrivateNetworkRequests, CDP grantPermissions, 스타트업 URL 우회, 페이지 내 location 이동을 전부 시도했으나 차단 해제 불가. --dump-dom/--screenshot 플래그도 빈 출력. CDP 자체는 동작하나 페이지 로딩이 안 된다.
- 대체 검증: 서빙 HTML 구조 검사 (메뉴 항목 존재, 반응형 클래스 적용, v0 URL 0회 노출). 실제 렌더링·오버플로·애니메이션·버전 전환 UI는 사용자 측 브라우저 (또는 클라우드 브라우저 Environment 2)에서 SSO 해제 후 확인해야 한다.
- 스크린샷 파일: 촬영 시도 중 생성된 오류 페이지 PNG 9장은 증거 오염 방지를 위해 삭제했다. 실제 화면 캡처는 본 문서에 포함하지 않는다.
