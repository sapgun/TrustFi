# 08 — Deployment Manifest (Phase 7)

- 작성일: 2026-11-30
- 프로젝트: trust-port (Vercel, 팀 sapgun-s-projects)
- 검증 방법: GitHub 커밋 상태 API (컨텍스트 "Vercel – trust-port") + curl. Vercel MCP/API는 팀 스코프 403이라 대시보드·로그 조회 불가.

## 프로덕션 (현재 제품)

| 항목 | 값 |
|---|---|
| URL | https://trust-port.vercel.app/ |
| 커밋 | main 8c5354f (PR #7 머지) |
| 배포 ID | DKVXFEnCULYYpr7HSSCdg61Vn9Nf |
| 배포 시각 | 2026-11-30 09:53:29 KST |
| 상태 | Ready, HTTP 200 (/market·/verify 200) |
| 비고 | 본 작업이 프로덕션을 건드리지 않음. 환경변수 TRUSTFI_AUTHORITY_KEYPAIR_JSON + HELIUS_API_KEY는 Production + Preview 스코프로 설정됨 |

## 프리뷰 배포 (브랜치별)

| 브랜치 | 커밋 | 배포 ID | 상태 | URL |
|---|---|---|---|---|
| busan-v2 | 811cf72 | (미기록) | SUCCESS | https://trust-port-5w5x9em9g-sapgun-s-projects.vercel.app (SSO 벽) |
| busan-v2 | abb8836 | (미기록) | SUCCESS | https://trust-port-8uef4p454-sapgun-s-projects.vercel.app (SSO 벽) |
| legacy/trustport | 0bc4ac2 | dpl_9im8KCyATANTPxFaT7r1cL4mP2Ym | FAILED | — |
| legacy/trustport | 567469c | ARJjRUUvBPWMAYwKbtFkSiqkDv5X | SUCCESS | https://trust-port-git-legacy-trustport-sapgun-s-projects.vercel.app (SSO 벽) |
| legacy/trustfi-v1 | bcd2326 | dpl_FmDst7tkV7Le2pRUMsyoUztsxDhH | FAILED | — |
| legacy/trustfi-v1 | 0a91a88 | dpl_DXqowC3YzycQT5dEpps9oE65GC3q | FAILED | — |
| legacy/trustfi-v1 | 4f83a32 | CFbREQxEEeZe9iFU1f4xYh935xgz | SUCCESS | https://trust-port-git-legacy-trustfi-v1-sapgun-s-projects.vercel.app (SSO 벽) |
| legacy/trustfi-v1 | 33b79a8 | EcCTWiLEBihpwkLS57iXUMHbV3FM | SUCCESS | 동상 (SSO 벽) |
| feat/version-navigation | 961e4bc | 3UwsmVkQMHbwqQUxnjmAvZ6eX1Vq | SUCCESS | https://trust-port-git-feat-version-navigation-sapgun-s-projects.vercel.app (SSO 벽) |
| feat/version-navigation | ac7cc2a | FpvtSAmJM5bqxXNkcGGDN3E1QMGH | SUCCESS | 동상 (SSO 벽) |

## 사망한 배포

| URL | 상태 |
|---|---|
| https://v0-trustport-website-guide-git-trustfi-update-trenchclub.vercel.app/ | 402 DEPLOYMENT_DISABLED |
| https://trust-port-5sul48794-sapgun-s-projects.vercel.app (f5dabe7) | FAILED (구 락파일 문제, 이후 재생성으로 해결) |

## 배포 안전 수칙 준수 여부

- 프로덕션 Alias 변경 없음. 레거시를 프로덕션에 덮어쓴 적 없음.
- 모든 브랜치 배포는 프리뷰로 먼저 검증 (빌드 PASS + 로컬 런타임 PASS 후 푸시).
- 각 버전의 커밋 SHA와 배포 ID를 본 문서에 기록.
- 실제 접근 가능한 URL만 레지스트리에 등록 — 단, 프리뷰는 SSO 벽 때문에 "Vercel 로그인 필요"로 표기하고 공개 접근으로 표시하지 않음.
- Deployment Protection 여부 확인 완료: Preview에 대해 ON (전 프리뷰 로그인 벽).
- 외부 사용자 접근 검증: 불가 (SSO 벽) — 사용자 대시보드 해제 후 재검증 필요.

## 도메인 후보 (제안만, 미사용)

- trustfi.trenchclub.dev, legacy.trustfi.trenchclub.dev, origin.trustfi.trenchclub.dev
- 소유권·DNS·인증서·비용·충돌 여부를 확인하지 않았으므로 사용하지 않았다. 사용하려면 사용자 확인이 먼저 필요하다.
