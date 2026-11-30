# TrustFi 버전 복원 — 마스터 인덱스

- 작성일: 2026-11-30
- 지시문: TRUSTFI — LEGACY RESTORATION & VERSIONED PRODUCT ECOSYSTEM, Master Execution Directive v1.0 (2026-11-30 12:18 KST 사용자 전달)
- 코디네이터: 서브에이전트 세션 78ae5e1e-823f-4d36-8cb4-bc4c11b76665
- Source Commit SHA: main 8c5354f / legacy/trustfi-v1 33b79a8 / legacy/trustport 567469c / feat/version-navigation ac7cc2a
- 검증 상태: Phases 1-8 완료, Phase 9 부분 완료 (시각 검증 NOT TESTED — 아래 참조), Phases 10-13 본 문서로 완료
- 제한사항: 모든 프리뷰 배포는 Vercel Deployment Protection(SSO) 때문에 익명 공개 접근 불가 — 사용자만 대시보드에서 해제 가능 (최상위 BLOCKED 항목)

## 문서 목록

| 문서 | 내용 |
|---|---|
| 00_MASTER_INDEX.md | 본 인덱스 |
| 01_HISTORICAL_DISCOVERY.md | Phase 1 포렌식 요약 |
| 02_VERSION_SOURCE_MAP.md | 버전별 기준점 (브랜치·커밋·라우트·의존성) |
| 03_RESTORATION_ARCHITECTURE.md | Phase 2 버전 아키텍처 결정 |
| 04_TRUSTPORT_RESTORATION.md | Phase 4 TrustPort 복원 기록 |
| 05_TRUSTFI_V1_RESTORATION.md | Phase 3 TrustFi v1 복원 기록 |
| 06_VERSION_NAVIGATION.md | Phase 5-6 버전 탐색 + /history |
| 07_ASSET_MANIFEST.md | Phase 10 에셋 목록 |
| 08_DEPLOYMENT_MANIFEST.md | Phase 7 배포 목록 (SHA·배포 ID·URL·상태) |
| 09_SECURITY_REVIEW.md | Phase 8 보안 검토 |
| 10_TEST_REPORT.md | Phase 9 테스트 증거 |
| 11_VISUAL_COMPARISON.md | 원본 대 복원본 시각 비교 (스크린샷 NOT TESTED 포함) |
| 12_KNOWN_ISSUES.md | 알려진 문제 + 후속 조치 |
| 13_ROLLBACK_GUIDE.md | 롤백 절차 |
| 14_AGENT_HANDOFF.md | 다음 에이전트용 인계 |
| FINAL_REPORT.md | 최종 검증 보고서 (한국어) |

## 버전 계보

TrustPort (2025-06) → TrustFi v1 (2025-10) → TrustFi v2 Busan RWA (2026-11)

| 버전 | 브랜치 | 커밋 | 배포 | 상태 |
|---|---|---|---|---|
| TrustFi v2 (현재) | main | 8c5354f | 프로덕션 https://trust-port.vercel.app/ | LIVE (HTTP 200) |
| TrustFi v1 | legacy/trustfi-v1 | 33b79a8 | 프리뷰 (아래) | 배포 완료, SSO 로그인 벽 |
| TrustPort | legacy/trustport | 567469c | 프리뷰 (아래) | 배포 완료, SSO 로그인 벽 |
| TrustPort v0 프리뷰 | — | — | https://v0-trustport-website-guide-git-trustfi-update-trenchclub.vercel.app/ | 402 DEPLOYMENT_DISABLED (사망) |

## 상태 라벨 정의

- ORIGINAL: 원본 그대로 복원
- PATCHED: 원본에 최소 호환성 수정 적용
- RECONSTRUCTED: 역사적 자료 기반 재구성
- DEMO: 시뮬레이션 기반 기능
- UNAVAILABLE: 복원 불가

## 최상위 BLOCKED 항목 (사용자만 해결 가능)

1. **Vercel Deployment Protection(SSO) 해제** — trust-port 프로젝트의 Preview 배포 보호가 켜져 있어 모든 프리뷰(v1·TrustPort·feat/version-navigation)가 익명 접근 시 Vercel 로그인 페이지로 리다이렉트된다. 대시보드 Settings → Deployment Protection에서 해제해야 공개 검증이 가능하다. 레포·API로는 수정 불가 (Vercel MCP는 팀 스코프 403).
2. **Vercel 팀 스코프 접근 권한** — Vercel MCP가 sapgun-s-projects 스코프에서 403을 반환한다. 빌드 로그 조회가 안 돼, 배포 실패 원인 분석은 로컬 재현 + 추론으로 수행했다. 사용자가 팀 접근 권한을 승인해야 로그 조회가 가능하다.
