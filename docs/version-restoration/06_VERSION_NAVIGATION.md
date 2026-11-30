# 06 — Version Navigation (Phase 5-6)

- 작성일: 2026-11-30
- 브랜치: feat/version-navigation @ ac7cc2a (961e4bc + 레지스트리 SHA 수정 ac7cc2a)
- Source Commit SHA: origin/main 8c5354f에서 분기
- 검증 상태: 로컬 빌드·런타임 PASS, Vercel 배포 SUCCESS (공개 접근은 SSO 벽 때문에 BLOCKED)

## 중앙 레지스트리 (data/versions.ts)

- 유일한 URL 출처. 어떤 컴포넌트도 버전 URL을 하드코딩하지 않는다.
- v2: TrustFi v2 — 부산 RWA 신뢰 레이어, Current, https://trust-port.vercel.app/ (live).
- v1: TrustFi v1 — 오리지널 보안 게이트웨이, Legacy, 프리뷰 URL + "Vercel 로그인 필요" 표기, 출처 legacy/trustfi-v1 @ 33b79a8.
- TrustPort: The Origin, Legacy, 프리뷰 URL + "Vercel 로그인 필요" 표기, 출처 legacy/trustport @ 567469c.
- v0: UNAVAILABLE (402 DEPLOYMENT_DISABLED), URL 없음, 링크 없음.

## 데스크톱 네비게이션 (components/landing/Navbar.tsx)

- "Versions" 드롭다운 추가. v2 배지 "Current", v1/TrustPort 배지 "Legacy" + 로그인 필요 문구, /history 링크 포함.
- 키보드 접근: 포커스 가능 버튼, aria-haspopup/aria-expanded, Escape으로 닫고 버튼에 포커스 복귀, 바깥 클릭 시 닫힘, 닫힌 상태는 hidden + tabIndex=-1이라 포커스 트랩 없음.
- 로고·기존 CTA 링크는 그대로 (logo-landing-flow 브랜치와 무관).
- 편차: 처음에는 열릴 때만 렌더링하는 기존 패턴을 따랐으나, 그 상태로는 서버 렌더 HTML에 버전 항목이 없어 검증 기준을 만족할 수 없었다. 두 메뉴 모두 DOM에 상시 존재하되 닫힌 상태에서는 hidden/invisible + tabIndex=-1 + aria-hidden으로 숨긴다. 동작·애니메이션 의도는 유지되고 닫힌 메뉴의 링크는 키보드로 접근되지 않는다.

## 모바일 네비게이션

- 기존 접이식 메뉴 안에 동일 버전 항목 추가. 터치 타겟 min-h 44px, 텍스트 줄바꿈 처리 (break-words, flex-wrap).
- 실제 터치·스크린리더 동작은 브라우저 검증 NOT TESTED (10_TEST_REPORT.md 참조).

## 보조 진입점 (Footer, components/landing/Footer.tsx 신규)

- "Project Evolution — 우리의 시작 알아보기" → /history. 검증 패널·마켓 링크 포함.
- 히어로 CTA는 추가하지 않음 (RWA 흐름 방해 방지).

## /history 페이지 (app/history/page.tsx)

- 한국어 타임라인 6개 항목: TrustPort 2025-06 → BDACS Ideathon → TrustFi 리브랜드 2025-10-25 → Trust Score 구상 → 베이스 정리 2026-05-27 → Busan RWA v2 2026-11.
- 항목마다 문제·목적·실제 구현 범위·주요 기술·상태. 버전별 상태 카드 + v2 증거 링크(/verify).
- 검증된 사실만 사용: 수상·파트너십(DB증권·Chainlink 등)·사용자 수·수익률 수치 일절 없음. "6-Layer Security OS / NL Review"는 컨셉·목업 수준으로 명시.

## 역방향 네비게이션 (레거시 → v2)

- v1: 하단 고정 배너 "Back to TrustFi v2 →" (05 문서 참조).
- TrustPort: 푸터의 v2 링크.
- v1 ↔ TrustPort 직접 링크는 없음 — v2의 /history를 경유하는 구조. Phase 9 흐름 5번은 이 때문에 PARTIAL로 판정 (12_KNOWN_ISSUES.md 참조).

## 검증 증거

- `npx next build --webpack` exit 0. /history 포함 21개 정적 페이지.
- tsc: 내 파일 5개(data/versions.ts, Navbar.tsx, Footer.tsx, app/history/page.tsx, app/page.tsx) 오류 0건.
- 로컬 서버 curl: / 200 ("Versions", "TrustFi v2", "TrustFi v1", "TrustPort", "Current", "Legacy", "Vercel 로그인 필요", "Project Evolution" 포함). /history 200 (타임라인 6개, "이용 불가", "402 DEPLOYMENT_DISABLED", "Vercel 로그인 필요", "검증 패널에서 증거 확인하기" 포함). 레거시 URL은 /에 각 2회 (데스크톱 + 모바일), v0 URL은 /·/history 어디에도 0회.
- Vercel: 961e4bc SUCCESS (3UwsmVkQMHbwqQUxnjmAvZ6eX1Vq), ac7cc2a SUCCESS (FpvtSAmJM5bqxXNkcGGDN3E1QMGH). 프리뷰 https://trust-port-git-feat-version-navigation-sapgun-s-projects.vercel.app/ — SSO 로그인 벽.
