# 14 — Agent Handoff (다음 에이전트용 인계)

- 작성일: 2026-11-30
- 이전 작업: 코디네이터 서브에이전트 세션 78ae5e1e-823f-4d36-8cb4-bc4c11b76665 (Phases 1-13)

## 현재 상태 한 줄 요약

- main(8c5354f, Busan v2 프로덕션 live)은 untouched. legacy/trustfi-v1 @ 33b79a8, legacy/trustport @ 567469c, feat/version-navigation @ ac7cc2a 모두 Vercel 배포 SUCCESS이나, 전 프리뷰가 SSO 로그인 벽 뒤에 있어 공개 검증은 사용자 대시보드 해제 후에만 가능.

## 다음에 할 일 (우선순위 순)

1. **사용자에게 SSO 해제 요청** (12_KNOWN_ISSUES.md K1): 해제 후 프리뷰 3개 URL을 브라우저로 열어 공개 검증 — Versions 메뉴 동작, /history 렌더링, v1 배너, TrustPort 갤러리, 크로스 버전 이동, 멀티 뷰포트 스크린샷 촬영.
2. **K5**: v1 ↔ TrustPort 직접 링크 추가 여부 결정 (배너·푸터에 "Explore Other Versions").
3. **K7**: Vercel에 NEXT_PUBLIC_PRIVY_APP_ID 설정 여부 확인 (v1 /app 동작 범위 결정).
4. **K9**: pnpm audit 실행.
5. **feat/version-navigation 머지**: 사용자 "머지해" 한 마디가 있어야만 가능. 머지 전 프리뷰 공개 검증 완료가 선행 조건.
6. **보안 강화 (사용자 "나중에" 항목)**: 제출·데모 영상 이후에 재개. /api/whitelist 속도 제한·서명 요구, 키 분리, 민트 권한 비활성화, LICENSE.
7. **해커톤 제출 (2026-12-09 낮)**: Discord 제출 형식은 사용자가 직접 확인.

## 작업 시 주의사항 (반드시 지킬 것)

- main에 직접 푸시·머지 금지. 머지는 사용자만 한다.
- logo-landing-flow 브랜치(e8a5433, 미푸시)는 건드리지 않는다 — 사용자 승인 대기 중.
- 강제 푸시·브랜치 삭제·배포 삭제·데이터 삭제 금지.
- 비밀정보를 git·로그·출력에 남기지 않는다. Helius 키·페이어 키는 값 절대 출력 금지.
- PASS 보고는 실행한 테스트에만. 스크린샷은 실제 캡처만 사용 (오류 페이지 PNG는 증거가 아님).
- pnpm 락파일 쓰기 EPERM 시: 락파일 삭제 후 `pnpm install --lockfile-only --ignore-scripts`로 재생성.
- /tmp는 100% 찼다 — TMPDIR=~/tmp 사용. `source ~/workspace/tools/env.sh` 후 CLI 호출.
- 로컬넷 Solana 테스트 불가 (UDP 차단) — devnet만, 확인은 `solana confirm`/HTTP 폴링.
- Vercel MCP는 팀 스코프 403 — 배포 상태는 `gh api repos/sapgun/TrustFi/commits/<sha>/status`로 확인 (컨텍스트 "Vercel – trust-port").
- Chrome 157 로컬 스크린샷 불가 (Local Network Access 차단, 해제 불가) — 시각 검증은 클라우드 브라우저(Environment 2)로.

## 주요 파일·위치

- 상태 파일: ~/workspace/trustfi-archive/restoration-status.md
- 포렌식 보고서: ~/workspace/trustfi-archive/phase1-forensics.md
- 빌드 보고서: ~/workspace/trustfi-archive/*-build-report.md, *-build.log
- 아카이브: ~/workspace/trustfi-archive/TrustFi_TrustPort_Archive (+ manifest.csv)
- 문서: 본 레포 docs/version-restoration/ (feat/version-navigation 브랜치)
- 작업트리: ~/workspace/trustfi-archive/v1-tip, v1-phase8, tp-tip, frozen-test-v1, frozen-test-tp (정리 대상 — 작업 완료 후 worktree remove 검토)
- .env.local: ~/workspace/trustfi-repo/.env.local (복원 완료, chmod 600)

## 검증된 핵심 사실 (재확인 없이 인용 가능)

- 프로덕션 https://trust-port.vercel.app/ live (배포 DKVXFEnCULYYpr7HSSCdg61Vn9Nf).
- devnet 프로그램 Gd23DRLgam6LC2uYw8C6o9DU6HjcmRbNH5Swmvb7dyMK, 훅 민트 9ukY8RzhrFoFXGgueSWL47MwwQ3qLqrKHAtvtMFF1fpg (공급량 1,000).
- 검증된 트랜잭션 5건은 02_VERSION_SOURCE_MAP.md 참조.
- TrustPort 소스 없음. v0 프리뷰 402 사망. 방화벽·6-Layer는 목업. DB증권·Chainlink 등 파트너십 없음.
