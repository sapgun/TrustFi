# 07 — Asset Manifest (Phase 10)

- 작성일: 2026-11-30
- 검증 상태: 로컬 아카이브 매니페스트 대조 완료 (65/65 항목, SHA-256 불일치 0건)

## 로컬 아카이브

- 원본 ZIP: `~/workspace/user/files/TrustFi_TrustPort_Archive_2026-11-30_16_rllf.zip` (87MB, 69개 파일)
- 추출 위치: `~/workspace/trustfi-archive/TrustFi_TrustPort_Archive` (README + manifest.csv + asset_gallery.html 포함)
- 작업 기록: `~/workspace/trustfi-archive/` (phase1-forensics.md, 빌드 보고서·로그, screenshots/ 시도 기록, cdp-shot.mjs)

## 아카이브 구성

| 폴더 | 내용 |
|---|---|
| originals/ | TrustFi Drive 파일 25개 (덱 PDF·PPTX, TrustFi.pdf 정본, Gateway 이미지, TrustFi-01~19.png, pdf2png.zip, trustfi-demo.zip) |
| trustport_legacy/ | 22개 (PNG 20장 + Notion MD 2건) |
| legacy_documents/ | 9개 (BDACS 신청서, Trust Port Lite 개발 가이드 PDF, 0바이트 TrustFi.bin) |
| phone_backup_1/ | 5개 |
| phone_backup_3/ | 2개 |
| related/ | 2개 |

- 미회수: trustport-security-modules.zip, Drive PDF 2건 링크 전용 (파일 ID 1iWz0lz8SF_xbSQOyJmd8ORjkvclbSVkT, 1ikjIaRcAVt4z1dYr5-fgita0dznLfFLJ).
- BDACS 신청서에는 개인정보가 포함될 수 있어 아카이브는 비공개 유지.

## Google Drive (기준 저장소)

- TrustFi 폴더: https://drive.google.com/drive/folders/1aYvtD4RI_f2IR4O2XjOFC4VHY__J6Ym2 (25개 파일, 2026-11-29 정리 완료)
- TrustPort 레거시 폴더: https://drive.google.com/drive/folders/1QqemrA2sygKbaIrV-T8awxLKo0zALqwb
- 지시문의 TRUSTFI_PROJECT_HQ 구조(00_MASTER_INDEX/ … 13_VERSION_RESTORATION/ … 99_LEGACY_ORIGINALS/)는 제안 구조로 기록만 한다. 기존 Drive 폴더를 임의로 이동·삭제하지 않았고, 본 작업의 신규 기록은 레포의 docs/version-restoration/이 기준 저장소다. Drive로의 업로드는 미수행 (후속 조치로 기록).

## GitHub (코드 기준 저장소)

- https://github.com/sapgun/TrustFi (공개). 브랜치·커밋 목록은 02_VERSION_SOURCE_MAP.md 참조.
- 라이선스 파일 없음 (2026-11-30 확인) — 공개 조회는 가능하나 법적으로는 무권리 보유 상태. 라이선스 추가는 사용자 결정 사항 (보안 강화 항목과 함께 보류 중).

## 브랜드 에셋

- 현재 로고: shield-n 마크 + "TrustFi" 워드마크 SVG (logo-landing-flow 브랜치의 public/trustfi-logo.svg — 해당 브랜치는 미푸시, 사용자 승인 대기).
- Drive TrustFi 로고: 둥근 사각형 + 검은 방패 (Gateway 스크린샷 네비게이션바에만 존재, 단독 파일 없음).
- 네온 shield-n 마크는 Drive에 없고 사용자가 업로드한 TrustPort 이미지에서만 존재.
- 업로드 이미지의 옛 목업 문구(방화벽·승인 지연·패닉 취소·PASS KYC·Chainlink/Goldfinch·Maple 파트너십·시장 수치)는 미검증 목업 카피로, 사실로 표기하지 않는다.

## 복원 중 생성된 작업물

- v1 스냅샷 작업본: ~/workspace/trustfi-archive/demo-2025 (빌드 PASS, 보고서 demo-2025-build-report.md)
- v1 팁 작업트리: ~/workspace/trustfi-archive/v1-tip (보고서 v1-tip-build-report.md)
- TrustPort 보고서: ~/workspace/trustfi-archive/trustport-build-report.md
- Phase 5-6 작업: feat/version-navigation 브랜치
- Phase 8 수정 작업트리: ~/workspace/trustfi-archive/v1-phase8
- 빌드 로그: ~/workspace/trustfi-archive/*-build*.log, v1-tip-build.log, demo-2025-build.log
