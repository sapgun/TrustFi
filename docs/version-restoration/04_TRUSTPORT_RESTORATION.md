# 04 — TrustPort Restoration (Phase 4)

- 작성일: 2026-11-30
- 브랜치: legacy/trustport @ 567469c (orphan, 루트 커밋 0bc4ac2 → 수정 567469c)
- Source Commit SHA: 원본 소스 없음 — 재구성 기준은 아카이브의 PNG 20장 + Notion MD 2건
- 검증 상태: 로컬 빌드·런타임 PASS, Vercel 배포 SUCCESS (공개 접근은 SSO 벽 때문에 BLOCKED)

## 복원 내용 (RECONSTRUCTED)

- 최소 Next.js 16 App Router 정적 갤러리 (시스템 폰트만, 외부 폰트 fetch 없음).
- 헤더 "TrustPort / The Origin · 2025".
- 히어로에 "Historical Prototype / 역사적 아카이브 — this is not a working app" 고지.
- "The idea" 섹션: 두 Notion 문서를 근거로 PASS → DID 지갑 → Trust Score → Web3 서비스, B2G 게이트웨이 구상을 요약. 전부 계획·구상 단계로 라벨링.
- 이미지 갤러리 20장 (원본 파일명 유지, lazy loading).
- ORIGINAL / RECONSTRUCTED / UNAVAILABLE 구분 섹션.
- 푸터: TrustFi v2 (https://trust-port.vercel.app/)로 돌아가는 링크. v1은 별도 복원 중이라고만 표기하고 v1 URL은 연결하지 않음 (당시 v1 배포 상태를 확정할 수 없었기 때문 — 이후 v1 배포 완료).
- 상태: 작동하는 앱이 아니라 역사적 아카이브임을 명시. 어떤 파트너십·성과도 주장하지 않음.

## PATCHED 변경점

| 변경 | 이유 |
|---|---|
| next 16.0.0 → 16.0.10, 락파일 재생성 | 첫 Vercel 배포 실패 후 v2에서 검증된 버전으로 맞춤 |
| engines.node 24.x | 로컬 검증된 툴체인(24.22.1)과 일치 |
| pnpm-workspace.yaml allowBuilds | v2와 동일한 postinstall 승인 목록 (이 브랜치에는 네이티브 의존성 없음, 일관성 목적) |

원본 디자인·카피는 건드리지 않았다 (재구성이라 원본 디자인이란, Notion 문서와 이미지에서 도출한 최소 표현이다).

## 검증 증거

- `npx next build --webpack` exit 0 (8.9초).
- 로컬 런타임: / 200, 이미지 20개 URL 전부 200.
- Vercel: 첫 배포 dpl_9im8KCyATANTPxFaT7r1cL4mP2Ym FAILED → 수정 커밋 567469c 배포 SUCCESS (https://vercel.com/sapgun-s-projects/trust-port/ARJjRUUvBPWMAYwKbtFkSiqkDv5X). 프리뷰 URL https://trust-port-git-legacy-trustport-sapgun-s-projects.vercel.app/ — 배포 존재하나 SSO 로그인 벽.
- 빌드 실패 원인은 로그 조회 불가(Vercel MCP 403)로 미확정. 로컬 재현에서 --frozen-lockfile 설치 통과, 락파일 동기화 확인됨. 수정 후 성공했으므로 원인은 Next 버전 또는 Node 버전 차이로 추정 (확정 아님).

## 알려진 quirks

- `%28`로 인코딩된 괄호 파일명 URL은 Next 정적 서빙에서 404가 나지만, 페이지는 괄호를 문자 그대로 렌더링하고 브라우저도 그 형태로 요청하므로 실제 사용에는 문제없다.
- 비밀정보 커밋 없음. `.gitignore`가 node_modules/.next/.env*/tsbuildinfo를 제외한다.

## UNAVAILABLE

- 원본 TrustPort 소스코드, 실제 배포본, PASS 인증·DID·지갑 추상화 구현체, trustport-security-modules.zip (아카이브에서 미회수).
