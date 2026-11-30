# 12 — Known Issues (알려진 문제)

- 작성일: 2026-11-30

## BLOCKED (사용자만 해결 가능)

| # | 문제 | 영향 | 후속 조치 |
|---|---|---|---|
| K1 | Vercel Deployment Protection(SSO) ON | 모든 프리뷰 공개 접근 불가. 버전 레지스트리·/history·크로스 버전 이동의 공개 검증 불가 | 사용자가 Vercel 대시보드 Settings → Deployment Protection에서 Preview 보호 해제. 해제 후 프리뷰 URL 3개 재확인 |
| K2 | Vercel MCP 팀 스코프 403 | 빌드 로그·배포 상세 조회 불가. 배포 실패 원인을 로컬 재현으로만 추정 | 사용자가 Vercel 팀 접근 권한 승인 (authorize_team_access). 또는 대시보드에서 빌드 로그 직접 확인 |
| K3 | Alchemy API 키 Git 이력 노출 (2826e11) | 키가 이력에 남아 있음 (607eb71에서 팁에서는 제거). 로테이션 여부 미확인 | Alchemy 계정에서 해당 키 폐기·교체 여부 확인 |

## OPEN (후속 작업 필요)

| # | 문제 | 영향 | 후속 조치 |
|---|---|---|---|
| K4 | /api/whitelist 무인증 | 대량 등록 그리핑으로 페이어 devnet SOL 소진 가능 | 사용자 결정 "나중에" — 속도 제한 + 지갑 서명 요구, 키 분리 등과 함께 처리 |
| K5 | v1 ↔ TrustPort 직접 링크 — 구현 완료, 공개 검증 대기 | 2026-11-30 후속 조치로 양방향 링크 추가. v1 배너에 "TrustPort — The Origin →" (c9c86ca), TrustPort 푸터에 "TrustFi v1 — Original Security Gateway →" (3693f86). 로컬 빌드 HTML에서 링크 확인, 두 배포 모두 Vercel SUCCESS. 공개 검증은 SSO 벽(K1) 해제 후 | K1 해제 후 프리뷰 2개에서 링크 클릭·이동 확인 |
| K6 | v2 보안 헤더 없음 (CSP·X-Frame-Options) | 클릭재킹·인라인 스크립트 방어 부재 | next.config headers() 추가 검토 (프로덕션 영향 평가 후) |
| K7 | v1 /app Privy 키 미확인 | Vercel에 NEXT_PUBLIC_PRIVY_APP_ID 설정 여부가 미확인. 미설정 시 /app은 설정 오류 화면 | Vercel 환경변수 확인. 의도적으로 미설정이면 /app 진입 안내 문구 추가 검토 |
| K8 | 시각 검증 NOT TESTED | 멀티 뷰포트 렌더링·버전 전환 UI·터치 동작 미검증 | K1 해제 후 클라우드 브라우저(Environment 2)로 캡처·검증 |
| K9 | 의존성 취약점 스캔 BLOCKED (환경 제한) | 2026-11-30 시도: `pnpm audit`은 샌드박스 프록시 정책으로 npm audit 엔드포인트 POST가 403 차단 (`policy_denied`, `zz_managed_internal_spaces_package_registries`). `npm audit`은 package-lock 없음으로 불가. Dependabot alerts는 레포에서 비활성화 상태. OSV 직접 조회는 외부 POST 승인 요청이 시간 초과로 미실행 (재시도 금지, 사용자 승인 필요). 취약점 유무 자체는 미확인 | 환경 밖(사용자 PC·CI)에서 `pnpm audit` 실행, 또는 Dependabot 활성화 후 확인 |
| K10 | logo-landing-flow 브랜치 미푸시 | shield-n 로고 + 랜딩 CTA /market 변경이 미반영 | 사용자가 푸시 승인 시 별도 처리 (본 작업과 무관) |
| K11 | 레포 LICENSE 없음 | 공개 조회 가능하나 법적 무권리 보유 상태 | LICENSE 추가 여부 사용자 결정 |
| K12 | TrustPort %28 인코딩 괄호 404 | Next 정적 서빙에서 인코딩된 괄호 URL 404 (실제 사용에는 문제없음) | 파일명 정규화 검토 (원본 파일명 유지 원칙과 저울질) |
| K13 | 미회수 에셋 | trustport-security-modules.zip, Drive PDF 2건 링크 전용 | 회수 가능 여부 재확인 |
| K14 | TrustPort 갤러리 이미지 크롭 — 수정 완료, 공개 시각 확인 대기 | 2026-11-30 21:00 브라우저 검증 지적: 정사각형 썸네일(object-fit: cover)에서 와이드 원본 좌우가 잘림 ("TrustPort" 텍스트, "APPROVAL DELAY" 잘림). 수정: `app/globals.css` `.figure img`를 `object-fit: contain`으로 변경, 중립 배경(#e9e7e1)으로 레터박스. 갤러리 디자인 언어 변경 없음. legacy/trustport 82b42b2, `next build --webpack` PASS, 빌드된 CSS에서 `object-fit:contain` 확인 및 `cover` 0건 | K1 해제 후 프리뷰에서 갤러리 카드 전체 이미지 노출 여부 시각 확인 |
| K15 | /history 버전 상태 SHA 구식 — 수정 완료, 공개 검증 대기 | 버전 레지스트리(`data/versions.ts`, /history의 단일 소스)가 v1 33b79a8 / TrustPort 567469c를 표시했으나 실제 팁은 c9c86ca / 82b42b2였음 (TrustPort는 갤러리 수정 K14로 3693f86 → 82b42b2로 다시 이동). 레지스트리 2곳만 갱신, /history는 레지스트리를 읽어 자동 반영. feat/version-navigation 빌드 PASS | K1 해제 후 /history에서 표시 SHA가 현재 팁과 일치하는지 확인 |

## DEFERRED (사용자 결정 대기)

- 보안 강화 일괄 (키 분리 VEIL/TrustFi, 민트 권한 비활성화, 멀티시그 업그레이드 권한, /api/whitelist 속도 제한·서명 요구, LICENSE, SOPS/git-crypt): 2026-11-30 사용자 "나중에".
- 데모 영상 3분: 사용자 선택 대기 (폰 직접 촬영 vs VM 스크립트 캡처).
- Discord 제출 형식 확인: 사용자가 직접 Discord 가입 후 확인.
- 해커톤 제출: 2026-12-09 낮까지 (데모데이 2026-12-15).
