# 13 — Rollback Guide (롤백 절차)

- 작성일: 2026-11-30

## 원칙

- 본 작업은 main(프로덕션)을 한 번도 수정하지 않았다. 롤백은 브랜치·프리뷰 범위에서 수행한다.
- 강제 푸시 금지. 삭제는 사용자 승인 후에만 수행한다.
- 비밀정보·데이터 삭제는 하지 않는다.

## 버전별 롤백

### TrustFi v1 (legacy/trustfi-v1, 현재 33b79a8)

| 되돌릴 지점 | 방법 |
|---|---|
| Phase 8 수정만 되돌리기 | `git revert 33b79a8` 후 푸시 (실자금 방송이 복원되므로 권장하지 않음 — 되돌리려면 Phase 8 사유를 먼저 재검토할 것) |
| Next 16.0.10 교체 되돌리기 | `git revert 4f83a32` 후 푸시 (Vercel 배포가 다시 실패할 가능성이 높음) |
| 브랜치 전체 되돌리기 | `git revert`로 커밋을 역순 되돌리기 (bcd2326까지). 또는 브랜치 삭제는 사용자 승인 후 `gh api -X DELETE repos/sapgun/TrustFi/branches/legacy/trustfi-v1` (되돌릴 수 없으므로 신중히) |
| 프리뷰 배포 되돌리기 | Vercel 대시보드에서 해당 배포를 삭제하거나, 이전 커밋으로 되돌린 뒤 푸시하면 새 프리뷰가 생성된다 |

### TrustPort (legacy/trustport, 현재 567469c)

| 되돌릴 지점 | 방법 |
|---|---|
| 수정 커밋 되돌리기 | `git revert 567469c` 후 푸시 (Next 16.0.0으로 돌아가 Vercel 배포 실패 가능성) |
| 브랜치 전체 되돌리기 | `git revert` 역순 또는 사용자 승인 후 브랜치 삭제 |

### 버전 탐색 (feat/version-navigation, 현재 ac7cc2a)

| 되돌릴 지점 | 방법 |
|---|---|
| 레지스트리 SHA 수정 되돌리기 | `git revert ac7cc2a` 후 푸시 |
| 기능 전체 되돌리기 | `git revert 961e4bc` 후 푸시 (Navbar·/history·레지스트리 제거) |
| 머지 후 되돌리기 | main에서 `git revert <머지 커밋>` (머지 자체는 사용자만 수행) |

### v2 프로덕션

- 본 작업이 프로덕션을 변경하지 않았으므로 롤백 대상 없음.
- 만일 feat/version-navigation 머지 후 문제가 생기면: Vercel 대시보드에서 이전 프로덕션 배포(DKVXFEnCULYYpr7HSSCdg61Vn9Nf, 커밋 8c5354f)로 즉시 롤백 (Promote to Production) 또는 main에서 revert 후 재배포.

## 배포 롤백 (Vercel)

1. Vercel 대시보드 → trust-port → Deployments에서 대상 배포를 찾는다.
2. 이전의 정상 배포 (예: v1은 4f83a32/CFbREQxEEeZe9iFU1f4xYh935xgz)에 대해 "Promote to Production"은 프로덕션에만 적용되므로 프리뷰에는 해당 없음. 프리뷰는 커밋 revert + 푸시로 재생성한다.
3. 배포 삭제는 대시보드에서만 가능하고 되돌릴 수 없다.

## 데이터 롤백

- 온체인 devnet 데이터 (프로그램·민트·구매 기록·화이트리스트)는 되돌리지 않는다. devnet 자산이라 실제 자금 영향 없음.
- Supabase (v1 Trust NFT 기록)는 본 작업에서 건드리지 않았다.

## 긴급 연락·권한

- Vercel 팀 sapgun-s-projects, 프로젝트 trust-port. 대시보드 접근은 사용자 본인.
- GitHub sapgun/TrustFi. 머지는 사용자만 수행.
