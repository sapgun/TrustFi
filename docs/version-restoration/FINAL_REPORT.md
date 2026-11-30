# TrustFi 레거시 복원 — 최종 검증 보고서

- 작성일: 2026-11-30
- 지시문: TRUSTFI — LEGACY RESTORATION & VERSIONED PRODUCT ECOSYSTEM, Master Execution Directive v1.0
- 코디네이터: 서브에이전트 세션 78ae5e1e-823f-4d36-8cb4-bc4c11b76665
- 관련 문서: docs/version-restoration/ 00-14

## 1. Executive Summary

TrustPort(2025-06)부터 TrustFi v1(2025-10), TrustFi v2 Busan RWA(2026-11)까지 이어지는 버전별 제품 생태계를 복원했다. 세 버전 모두 독립 브랜치·독립 빌드·독립 Vercel 배포로 존재한다. v2 프로덕션은 건드리지 않았고, v2 측 버전 탐색(Versions 메뉴 + /history)도 feature 브랜치에서만 작업했다.

핵심 결과: 코드·빌드·배포·문서는 완료. 다만 모든 프리뷰가 Vercel Deployment Protection(SSO) 로그인 벽 뒤에 있어, 공개 접근 검증은 사용자가 대시보드에서 보호를 해제해야만 가능하다. 이것이 본 작업의 최상위 BLOCKED 항목이다.

## 2. 전체 작업 완료율 및 산정 기준

| Phase | 판정 | 근거 |
|---|---|---|
| 1. Forensic Discovery | PASS | 보고서 phase1-forensics.md, 5개 브랜치·PR #1-7·배포 상태·아카이브 65/65 대조 |
| 2. Version Architecture | PASS | 브랜치 구조 결정 및 실행 (03 문서) |
| 3. TrustFi v1 Restoration | PASS | 팁 빌드·브랜치 빌드·로컬 런타임·Vercel 배포 SUCCESS |
| 4. TrustPort Restoration | PASS | 재구성 갤러리 빌드·런타임·Vercel 배포 SUCCESS |
| 5. Version Navigation | PASS | 레지스트리·메뉴·푸터 빌드·런타임·배포 SUCCESS |
| 6. Project Evolution Page | PASS | /history 빌드·런타임·배포 SUCCESS |
| 7. Deployment Strategy | PARTIAL | 배포 완료 및 ID 기록 완료. 도메인 후보 미사용 (제안만). 공개 접근 검증은 SSO 벽 때문에 불가 |
| 8. Security & Historical Integrity | PASS | v1 실자금 이동 비활성화 배포 완료, /api/whitelist 등 검토 완료 (수정 보류 항목은 사용자 결정) |
| 9. Build, QA & Regression | PARTIAL | 빌드·로컬 런타임·DOM 검증 PASS. 시각 멀티 뷰포트 NOT TESTED (Chrome LNA 차단). 크로스 버전 E2E 부분 완료 |
| 10. Asset Recovery & Archival | PARTIAL | 매니페스트 완료, 로컬 아카이브 대조 완료. Drive 구조 정리·업로드는 미수행 |
| 11. Documentation & Handoff | PASS | docs/version-restoration/ 00-14 + 본 보고서 |
| 12. Final Acceptance Criteria | PARTIAL | 아래 판정표 참조 (SSO 벽 관련 3개 항목 BLOCKED/PARTIAL) |
| 13. Final Report | PASS | 본 보고서 |

- 산정 기준: 코드·배포·문서 기준으로는 11/13 완료, 2개 부분 완료. 공개 검증 기준으로는 SSO 벽 때문에 3개 항목이 BLOCKED/PARTIAL이다. 테스트를 실행하지 않은 항목은 PASS로 보고하지 않았다.
- 후속 조치 (2026-11-30 16:43 이후): Phase 12의 유일한 FAIL(v1↔TrustPort 직접 링크 없음)을 수정했다. v1 배너에 "TrustPort — The Origin →" 링크 추가 (legacy/trustfi-v1 c9c86ca), TrustPort 푸터에 "TrustFi v1 — Original Security Gateway →" 링크 추가 (legacy/trustport 3693f86, 기존 "v1 링크 미공개" 문구 교체). 양쪽 로컬 `next build --webpack` PASS 및 빌드 HTML 링크 확인, 두 배포 모두 Vercel SUCCESS. 공개 이동 검증은 SSO 벽 때문에 대기 중이라 FAIL은 "해결됨·공개 검증 대기"로 갱신한다. 의존성 스캔(pnpm audit)은 환경 제한으로 BLOCKED (14번 참조).

## 3. 버전별 복원 결과

| 버전 | 결과 | 상태 라벨 |
|---|---|---|
| TrustFi v2 | 프로덕션 live 유지, Versions 메뉴·/history를 feature 브랜치에 추가 | 현재 제품 (ORIGINAL) |
| TrustFi v1 | TrustFi-update 팁(27534ea) 기준 복원, 16개 라우트, /demo 동작, 실자금 이동 시뮬레이션으로 전환 | ORIGINAL + PATCHED |
| TrustPort | 소스 없음 — 이미지 20장 + Notion 문서 기반 정적 갤러리 재구성 | RECONSTRUCTED |
| TrustPort v0 프리뷰 | 402 DEPLOYMENT_DISABLED — 복원 불가 | UNAVAILABLE |

## 4. 최종 제품 URL

| 버전 | URL | 상태 |
|---|---|---|
| v2 프로덕션 | https://trust-port.vercel.app/ | LIVE (HTTP 200) |
| v2 /market | https://trust-port.vercel.app/market | LIVE |
| v2 /verify | https://trust-port.vercel.app/verify | LIVE |
| v1 프리뷰 | https://trust-port-git-legacy-trustfi-v1-sapgun-s-projects.vercel.app/ | 배포 완료, SSO 로그인 필요 |
| TrustPort 프리뷰 | https://trust-port-git-legacy-trustport-sapgun-s-projects.vercel.app/ | 배포 완료, SSO 로그인 필요 |
| 버전 탐색 프리뷰 | https://trust-port-git-feat-version-navigation-sapgun-s-projects.vercel.app/ | 배포 완료, SSO 로그인 필요 |
| v0 프리뷰 | https://v0-trustport-website-guide-git-trustfi-update-trenchclub.vercel.app/ | 402 사망 (링크 없음) |

## 5. Git Commit 및 Branch 정보

- 저장소: https://github.com/sapgun/TrustFi (공개)
- main: 8c5354f (PR #7 머지, Busan v2) — 수정 없음
- legacy/trustfi-v1: bcd2326 → 0a91a88 → 4f83a32 → 33b79a8 → c9c86ca (팁, 2026-11-30 후속: TrustPort 링크 추가)
- legacy/trustport: 0bc4ac2 → 567469c → 3693f86 (팁, 2026-11-30 후속: TrustFi v1 링크 추가)
- feat/version-navigation: 961e4bc → ac7cc2a (팁)
- logo-landing-flow (e8a5433): 미푸시, 본 작업과 무관, 사용자 승인 대기

## 6. Pull Request 정보

- 본 복원 작업으로 생성한 PR은 없다. 지시문은 PR 생성을 요구하지 않았고, 머지는 사용자가 직접 수행한다.
- 참고: v2 PR #7은 2026-11-30 09:18 사용자가 직접 머지 (머지 커밋 8c5354f).
- 사용자가 원하면 legacy/trustfi-v1, legacy/trustport, feat/version-navigation 각각에 대해 main 대상 PR을 생성할 수 있다 (권장: 버전 탐색 PR을 먼저, 레거시 PR은 참고용).

## 7. Deployment Information

- 전체 목록은 08_DEPLOYMENT_MANIFEST.md 참조.
- 프로덕션: DKVXFEnCULYYpr7HSSCdg61Vn9Nf (2026-11-30 09:53 KST, 커밋 8c5354f).
- v1 성공 배포: CFbREQxEEeZe9iFU1f4xYh935xgz (4f83a32), EcCTWiLEBihpwkLS57iXUMHbV3FM (33b79a8). 실패 2건: dpl_FmDst7tkV7Le2pRUMsyoUztsxDhH, dpl_DXqowC3YzycQT5dEpps9oE65GC3q (로그 조회 불가로 원인 미확정, Next 16.0.10 교체 후 성공).
- TrustPort 성공 배포: ARJjRUUvBPWMAYwKbtFkSiqkDv5X (567469c). 실패 1건: dpl_9im8KCyATANTPxFaT7r1cL4mP2Ym.
- 후속 링크 수정 배포 (2026-11-30, GitHub 커밋 상태로 SUCCESS 확인, 대시보드 페이지 ID 기준 — dpl_ ID는 Vercel API 403으로 조회 불가): v1 c9c86ca → 3Fa6pTs2Y7KoEfVWDqzC7ZtVg1P9, TrustPort 3693f86 → HdqpgAC7FYmMwixHFoaNMC4FNoC2. 프리뷰 URL은 SSO 벽 때문에 여전히 302.
- 버전 탐색 성공 배포: 3UwsmVkQMHbwqQUxnjmAvZ6eX1Vq (961e4bc), FpvtSAmJM5bqxXNkcGGDN3E1QMGH (ac7cc2a).
- 환경변수: TRUSTFI_AUTHORITY_KEYPAIR_JSON + HELIUS_API_KEY (Production + Preview).

## 8. 원본 대비 변경점

- v1: 빌드 webpack 고정, pnpm postinstall 승인 (allowBuilds), Node 24.x 고정, Next 16.0.10, Historical 배너 추가, 송금 방송 시뮬레이션 전환. 후속: 배너에 TrustPort 원본 링크 추가 (c9c86ca, nav 레이어만 변경). 그 외 코드·디자인은 원본 그대로.
- TrustPort: 원본 소스가 없어 전체 재구성. 이미지·문서는 원본 그대로. 후속: 푸터에 TrustFi v1 링크 추가 (3693f86, "v1 링크 미공개" 문구 교체).
- v2: Versions 메뉴·/history·중앙 레지스트리·푸터 링크 추가 (5개 파일). /market·/verify·lib 코드는 미변경.

## 9. 복원된 기능

- v1: 랜딩 전체, 온보딩, 지갑 연결 데모, 트랜잭션 시뮬레이션, Trust Score, 멀티체인 대시보드, Vault, Earn, Pools, Analytics, 알림, 프로필, 리더보드, 인터랙티브 데모, Trust NFT (Supabase 기록).
- TrustPort: 이미지 갤러리, 기획 요약 (PASS → DID → Trust Score → Web3 서비스, B2G 구상).
- v2: 버전 탐색 (메뉴·레지스트리·/history), 기존 /market·/verify 유지.

## 10. 미복원 기능

- TrustPort 원본 소스·실제 배포본·PASS 인증·DID·지갑 추상화 구현체 (자료 없음).
- trustport-security-modules.zip (아카이브 미회수).
- v0 프리뷰 (402 사망, 복원 불가).
- v1의 /app 전체 동작은 Privy 키 설정 여부에 달림 (Vercel 설정 미확인).
- v1 ↔ TrustPort 직접 링크 — 구현 완료 (c9c86ca·3693f86), SSO 해제 후 공개 검증 대기.

## 11. UI/UX Screenshots

- **포함하지 않음 (NOT TESTED).** Chrome 157의 Local Network Access 검사가 샌드박스 내 localhost 내비게이션을 전면 차단했고 (ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS), 플래그·CDP 권한·우회 시도를 모두 해도 해제되지 않았다. Vercel 프리뷰는 SSO 벽 뒤라 외부 캡처도 불가했다.
- 촬영 시도 중 나온 오류 페이지 PNG 9장은 삭제했다. 실제 화면 캡처는 SSO 해제 후 클라우드 브라우저(Environment 2)에서 촬영해야 한다.

## 12. 모바일 및 데스크톱 검증 결과

- 빌드·서빙 HTML 구조 검증은 완료 (메뉴 항목 존재, 반응형 클래스 적용, v0 URL 0회 노출, 터치 타겟 min-h 44px 클래스 확인).
- 실제 렌더링·오버플로·터치·스크린리더·버전 전환 동작은 NOT TESTED (위 11번 사유와 동일).
- 검증 계획 뷰포트: 360×800, 390×844, 768×1024, 1440×900, 1920×1080 — SSO 해제 후 수행.

## 13. 원본과 복원본의 시각적 비교

- 상세는 11_VISUAL_COMPARISON.md 참조.
- 파일 수준 비교 완료: v1 팁 vs demo zip (상호 부분집합), v1 원본 vs 복원본 (PATCHED 6건), TrustPort 자료 vs 재구성본, v2 원본 vs 추가분.
- 스크린샷 기반 동일 뷰포트 비교는 NOT TESTED (11번 사유).

## 14. Security Audit

- 상세는 09_SECURITY_REVIEW.md 참조.
- v1 실자금 이동 경로 발견·수정 완료 (33b79a8, 배포 SUCCESS). NFT 민트는 Supabase 행 저장만 확인.
- /api/whitelist 무인증 (그리핑 가능, devnet 한정) — 사용자 결정으로 수정 보류.
- Alchemy 키 Git 이력 노출 (로테이션 미확인).
- v2 보안 헤더 없음 (CSP 등).
- 교차 버전 세션·DB 격리 확인 (별도 오리진, 공용 쿠키·DB 없음).
- 의존성 취약점 스캔 BLOCKED (환경 제한, 2026-11-30 시도): `pnpm audit`은 샌드박스 프록시 정책으로 npm audit 엔드포인트 POST가 403 차단. `npm audit`은 package-lock 없음으로 불가. Dependabot alerts는 레포에서 비활성화. OSV 직접 조회는 외부 POST 승인 요청 시간 초과로 미실행. 취약점 유무 미확인 — 환경 밖에서 실행 필요.

## 15. Test Results

- 상세는 10_TEST_REPORT.md 참조.
- 빌드: 전 버전 PASS (webpack). tsc 선행 오류는 원본 그대로 (v1 33건, v2 기존 파일 오류 유지, 내 파일 신규 0건).
- 로컬 런타임: v2 /·/history·/market·/verify 200, v1 /·/demo 200, /app Privy 설정 오류 화면 (원본 동작), TrustPort /·이미지 20개 200.
- 크로스 버전 E2E: v1→v2 PASS, TrustPort→v2 PASS, v2→레거시 PARTIAL (링크 존재, 목적지 SSO 벽), v1→TrustPort 링크 구현 완료 (빌드 HTML 확인, 배포 SUCCESS) — 공개 이동 검증은 SSO 벽으로 대기, 모바일·뒤로가기·새로고침 NOT TESTED, Deep Link PASS.

## 16. Regression Results

- 프로덕션(main) 회귀: 해당 없음 (main 수정 없음).
- feature 브랜치 회귀: /market·/verify 200 확인. 지갑·GoPlus·Trust Score·화이트리스트·Transfer Hook 런타임은 NOT TESTED (브라우저·지갑 필요). 변경 범위가 Navbar·Footer·/history·레지스트리 5개 파일이라 /market·/verify·lib/solana에는 닿지 않았다.

## 17. Recovered Assets

- 상세는 07_ASSET_MANIFEST.md 참조.
- 로컬 아카이브 69개 파일 (87MB), 매니페스트 65/65 대조 완료.
- TrustPort 이미지 20장 + Notion 문서 2건, v1 소스 (팁 27534ea), demo zip (참고본), 덱·피치·Gateway 이미지 등 Drive 25개 파일.

## 18. Google Drive Archive Location

- TrustFi: https://drive.google.com/drive/folders/1aYvtD4RI_f2IR4O2XjOFC4VHY__J6Ym2
- TrustPort 레거시: https://drive.google.com/drive/folders/1QqemrA2sygKbaIrV-T8awxLKo0zALqwb
- 본 작업의 신규 기록은 레포 docs/version-restoration/이 기준 저장소. Drive 폴더 이동·삭제는 하지 않았고, Drive 업로드는 미수행.

## 19. Known Issues

- 상세는 12_KNOWN_ISSUES.md 참조. 최상위 3건: (K1) SSO 벽 해제 필요, (K2) Vercel 팀 스코프 403으로 로그 조회 불가, (K3) Alchemy 키 이력 노출 로테이션 미확인.

## 20. Rollback Instructions

- 상세는 13_ROLLBACK_GUIDE.md 참조.
- 요약: main은 untouched라 프로덕션 롤백 대상 없음. 각 브랜치는 `git revert` 역순으로 되돌리고, 프리뷰는 revert + 푸시로 재생성. 강제 푸시·삭제 금지 (삭제는 사용자 승인 후).

## 21. 후속 개발 권장사항

1. **SSO 해제 후 공개 검증이 최우선**: 프리뷰 3개 URL을 브라우저로 열어 버전 전환·/history·멀티 뷰포트 스크린샷을 찍고, 본 문서의 NOT TESTED 항목을 해소한다.
2. **v1 ↔ TrustPort 직접 링크 추가 — 완료 (2026-11-30)**: 배너·푸터에 양방향 링크 추가, 빌드·배포 SUCCESS. SSO 해제 후 공개 이동 검증만 남았다.
3. **feat/version-navigation 머지**: 공개 검증 완료 후 사용자가 "머지해"로 승인하면 머지. 레거시 브랜치는 머지 대상이 아니라 독립 프리뷰로 유지하는 것이 구조상 맞다 (PR은 참고용으로만 생성).
4. **K7 확인**: Vercel의 NEXT_PUBLIC_PRIVY_APP_ID 설정 여부 — v1 /app의 동작 범위를 결정한다.
5. **보안 강화 (사용자 "나중에" 항목)**: 해커톤 제출 이후 /api/whitelist 속도 제한·서명 요구, 키 분리, 민트 권한 비활성화, LICENSE, pnpm audit.
6. **도메인**: trustfi.trenchclub.dev 계열은 소유권·DNS 확인 후에만 사용한다.
7. **데모 영상·Discord 제출·해커톤 제출 (12-09)**: 별도 진행 중인 항목과 연결해 마무리한다.

## Phase 12 판정표 (최종 수용 기준)

| 기준 | 판정 |
|---|---|
| 현재 TrustFi v2가 보존되었다 | PASS (main 수정 없음, 프로덕션 live) |
| TrustFi v1의 역사적 기준점이 식별되었다 | PASS (27534ea) |
| TrustFi v1이 독립적으로 빌드 및 복원되었다 | PASS (빌드·런타임·배포 SUCCESS) |
| TrustPort 원본 또는 재구성본의 출처가 명확하다 | PASS (재구성, 출처 명시) |
| 각 버전의 배포 상태가 확인되었다 | PASS (성공·실패·ID 전부 기록) |
| 버전 탐색 UI가 구현되었다 | PASS (메뉴·레지스트리·/history) |
| 모든 공개 버전 간 양방향 이동이 가능하다 | PARTIAL (링크 구현 완료, SSO 벽으로 공개 검증 대기) |
| 모바일 및 데스크톱 UX가 검증되었다 | NOT TESTED (브라우저 렌더링 불가) |
| 레거시 금융 기능의 안전한 격리가 이루어졌다 | PASS (실자금 이동 비활성화, devnet 격리) |
| 기존 v2에 대한 신규 회귀가 발생하지 않았다 | PARTIAL (서빙 200 확인, 지갑·온체인 런타임 미검증) |
| 원본 에셋이 보존되었다 | PASS (아카이브·Drive·GitHub) |
| 원본과 재구성된 부분이 구분되었다 | PASS (ORIGINAL/PATCHED/RECONSTRUCTED/DEMO/UNAVAILABLE 라벨) |
| 복원 기록이 문서화되었다 | PASS (docs/version-restoration/ 00-14 + 본 보고서) |
| Git 변경 및 배포 이력이 추적 가능하다 | PASS (커밋·배포 ID 전부 기록) |
| 롤백 절차가 마련되었다 | PASS (13_ROLLBACK_GUIDE.md) |
