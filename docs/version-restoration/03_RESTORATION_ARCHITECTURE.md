# 03 — Restoration Architecture (Phase 2 결정)

- 작성일: 2026-11-30
- 결정일: 2026-11-30

## 구조

```
TrustPort (2025-06) → TrustFi v1 (2025-10) → TrustFi v2 (2026-11, 현재)
```

| 브랜치 | 용도 | 기준 |
|---|---|---|
| main | TrustFi v2 (현재 제품) | 8c5354f, 수정 없음 |
| legacy/trustfi-v1 | 복원된 TrustFi v1 | TrustFi-update 팁 27534ea (demo zip 아님 — zip은 중간 수출본) |
| legacy/trustport | 복원된 TrustPort | orphan 브랜치, 재구성 정적 갤러리 (소스 없음) |
| feat/version-navigation | 버전 전환 기능 (v2 측) | origin/main에서 분기, Versions 메뉴 + /history + 중앙 레지스트리 |

## 원칙 (지시문 Phase 2 준수)

- 각 버전은 독립 빌드·독립 배포·독립 환경변수·독립 지갑/Auth 설정.
- 기존 URL·라우트 보존. 프로덕션과 역사적 데모의 데이터 격리 (v1 Supabase env 게이트, v2 온체인 devnet 전용, 서로 다른 오리진이라 localStorage 공유 없음).
- 하나의 Next.js 앱에 과거 코드를 복사해 충돌을 만들지 않음.
- 모노레포 전환·대규모 리팩터링 없음.
- Version Registry (`data/versions.ts`, feat/version-navigation): 버전 ID·표시 이름·설명·출시 시기·URL·상태·가용성·출처(브랜치+커밋)를 중앙 관리. URL 하드코딩 금지. 검증된 라이브 URL만 등록하고, 로그인 벽 뒤에 있는 프리뷰는 "Vercel 로그인 필요"로 표기하며, 사망한 v0는 링크 없이 UNAVAILABLE로 표기.

## 결정 근거

- v1 기준점을 demo zip이 아닌 TrustFi-update 팁으로 잡은 이유: 팁이 라우트 9개·파일 75개 더 많고 (/demo, Trust Score NFT, Alchemy libs, Trust Score 엔진), 데모 zip은 당일 중간본이라 /demo·NFT·Alchemy가 빠져 있다. zip은 참고용으로만 보관.
- TrustPort를 orphan 브랜치로 만든 이유: 원본 소스가 없어 main의 v2 코드와 섞을 수 없고, 독립 정적 갤러리로 만드는 것이 가장 정직한 복원이다.
- 버전 탐색을 v2 측 feature 브랜치에 둔 이유: main(프로덕션)을 건드리지 않고 프리뷰로 먼저 검증하기 위해서. 머지는 사용자 몫이다.
