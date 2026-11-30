# 01 — Historical Discovery (Phase 1 포렌식 요약)

- 작성일: 2026-11-30
- 원본 보고서: `~/workspace/trustfi-archive/phase1-forensics.md` (전체 증거는 해당 파일 참조)
- Source Commit SHA: main 8c5354f (2026-11-30 00:18 UTC PR #7 머지)

## 조사 범위

- 원격 브랜치 5개, 태그 0개
- PR #1-#7 매핑 (PR #7: +13,260/-1,854, 44개 파일)
- 배포 URL curl 확인 (텍스트 fetch만; JS 렌더·지갑·온체인 동작은 미검증)
- 아카이브 매니페스트 대조 (65/65 항목, SHA-256 불일치 0건, 고유 해시 57개)
- 로컬 클론 shallow/grafted 문제 발견 → refspec 수정 (`+refs/heads/*:refs/remotes/origin/*`), 전 브랜치 fetch 완료

## 브랜치·커밋 기준점

| 브랜치 | 팁 | 날짜 | 비고 |
|---|---|---|---|
| main | 8c5354f | 2026-11-30 | PR #7 머지, Busan v2 |
| TrustFi-update | 27534ea | 2025-10-26 06:38 UTC | 127 blobs, 가장 완전한 v1 — 복원 기준점 |
| busan-v2 | abb8836 | 2026-11-30 | PR #7에 머지됨 |
| feat-implement-trust-score-and-transaction | 8701a39 | — | PR #4 머지 |
| feature-interactive-demo | 4a2c62d | — | PR #6 머지 |
| genesis | d5cb2b6 | 2025-06-01 | "Initialized repository for project Trustport website guide" |

## 핵심 판정

- **TrustPort 소스 없음**: GitHub 코드 검색에서 TrustPort/trustport 0건. 2025-06 코드가 삭제된 것이 아니라 제자리에서 덮어씌워짐 (2026-05-27 마이그레이션 커밋 6bf2707은 app/wagmi-config.ts, dev-server.log, package-lock.json만 제거하고 ~150개 파일 추가). TrustPort는 이미지·문서 기반 재구성만 가능.
- **demo zip은 브랜치 팁이 아님**: trustfi-demo.zip (2025-10-25, 107개 파일)은 당일 중간 수출본. TrustFi-update 팁과 상호 부분집합 관계 — 팁에 있고 zip에 없는 파일 40개 (/demo, NFT, Alchemy libs, 랜딩 섹션), zip에 있고 팁에 없는 파일 ~50개 (주로 shadcn/ui 51개 대 6개).
- **v1 환경변수**: 스냅샷 코드 기준 NEXT_PUBLIC_PRIVY_APP_ID만 존재. Alchemy 키는 커밋 2826e11에 잠깐 포함됐다가 607eb71에서 제거됨 (09_SECURITY_REVIEW.md 참조).
- **배포 상태 (2026-11-30 curl)**: 프로덕션 200 live v2 (/market·/verify 200). v0 프리뷰 402 DEPLOYMENT_DISABLED (사망). v2 프리뷰 8uef4p454는 200이지만 Vercel 로그인으로 리다이렉트 (SSO 벽). Manus 아티팩트는 200이나 JS 셸만 있고 원문 HTML에 TrustPort/TrustFi 언급 0건 — 내용 미검증.
- **미해결 질문 10건** (원본 보고서 §8): trustport-security-modules.zip 미회수, Drive PDF 2건 링크 전용, Vercel 프로젝트 상태, Manus 내용 등.

## v2 베이스라인 (보호 대상)

- main 8c5354f, 프로덕션 live, devnet 프로그램 Gd23DRLgam6LC2uYw8C6o9DU6HjcmRbNH5Swmvb7dyMK, 훅 민트 9ukY8RzhrFoFXGgueSWL47MwwQ3qLqrKHAtvtMFF1fpg (공급량 1,000).
- 본 작업은 main을 한 번도 수정하지 않았고, v2 변경은 feat/version-navigation 브랜치에서만 수행했다.
