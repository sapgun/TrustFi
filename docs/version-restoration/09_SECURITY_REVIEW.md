# 09 — Security Review (Phase 8)

- 작성일: 2026-11-30
- 범위: 레거시 2개 브랜치 + v2 main + 교차 버전 격리. 읽기 전용 검토 + v1 실자금 이동 비활성화 1건 수정.

## 역사적 무결성 표시

| 표시 | v1 | TrustPort | v2 |
|---|---|---|---|
| Historical Prototype Notice | 하단 고정 배너 (레거시 배너) | 히어로 고지 | 해당 없음 (현재 제품) |
| Demo Mode Indicator | 송금 컴포넌트에 DEMO 표시 추가 (33b79a8) | "작동하는 앱이 아님" 명시 | /verify·시뮬레이션에 추정 라벨 |
| Testnet/Devnet Indicator | 해당 없음 (복원 상태에서 라이브 체인에 닿지 않음 — 데모는 시뮬레이션) | 해당 없음 (정적 갤러리) | devnet 명시 (/market·/verify) |
| Mock Data Indicator | 6-Layer·NL Review는 /history에서 컨셉·목업으로 명시 | 기획·구상 단계로 명시 | 수익 시뮬레이션은 추정으로 명시 |
| Read-only Mode | 실자금 이동 비활성화 (아래) | 쓰기 기능 없음 | 구매는 온체인 기록만, 실제 USDC 이동 없음 |

## 발견 1 — v1 실자금 이동 경로 (수정 완료)

- **내용**: SecureSendTransaction (/app/transactions, Privy 게이트 뒤)이 eth_sendTransaction으로 사용자 입력 수신자·금액을 실제 EVM 방송했고, SendTransaction (미사용 데드코드)은 wagmi useSendTransaction을 사용했다.
- **조치 (33b79a8)**: 두 컴포넌트 모두 시뮬레이션으로 교체 (0xdemo... 영수증, DEMO 표시, 서명 요청·방송 없음). 빌드된 /app/transactions 청크에서 demo 마커 + 0xdemo 확인, getEthereumProvider 0건. 남은 eth_sendTransaction 문자열은 viem/wagmi 라이브러리 청크 내부의 미호출 코드.
- **확인**: NFT '민트' (lib/nft/trust-nft.ts)는 Supabase 행 저장만 수행, 온체인 민트 없음. contracts/TrustScoreNFT.sol은 소스만 있고 앱에서 호출하지 않음.
- **배포**: 33b79a8 SUCCESS (EcCTWiLEBihpwkLS57iXUMHbV3FM).

## 발견 2 — /api/whitelist 무인증 (알려진 문제, 수정 보류)

- **내용** (v2 main, app/api/whitelist/route.ts): 인증·속도 제한·지갑 서명 요구 없음. 누구나 유효한 지갑 주소를 POST하면 운영자 키로 add_to_whitelist 트랜잭션에 서명한다.
- **남용 경로**: 대량 지갑 등록으로 페이어의 devnet SOL 소진 (화이트리스트 PDA 렌탈 포함). 실제 자금 피해는 devnet 한정.
- **양호한 점**: 운영자 키는 서버 환경변수에서만 읽고 클라이언트 노출 없음. RPC는 devnet으로 하드코딩 (Helius devnet 또는 api.devnet.solana.com) — 메인넷 경로 없음.
- **조치**: 사용자 결정 "나중에" (2026-11-30) — 속도 제한 + 지갑 서명 요구, 키 분리, 민트 권한 비활성화 등과 함께 보류. 본 작업에서 수정하지 않음.

## 발견 3 — Git 이력에 비밀정보 (로테이션 상태 미확인)

- Alchemy API 키가 커밋 2826e11에 포함됐다가 607eb71에서 제거됨 (Phase 1 확인). 키 값은 본 문서에 기록하지 않음. 로테이션 여부는 미확인 — Alchemy 계정 소유자(사용자)가 확인해야 한다.
- 그 외: 최근 50개 리비전 전수에서 개인키 자료 없음, .env/.pem/.key 파일 추적 없음.

## 발견 4 — v2 보안 헤더 없음

- main next.config.mjs에 headers() 설정이 없어 CSP·X-Frame-Options 등이 없다. 본 작업 범위 밖이라 수정하지 않고 기록만 한다.

## 교차 버전 격리

- **세션 누수 없음**: 각 버전이 별도 오리진 (프로덕션 도메인 vs 브랜치별 프리뷰 호스트)이라 localStorage는 오리진별로 분리. 공용 인증 쿠키 없음.
- **DB 격리**: v1 Supabase는 환경변수로 게이트 (키 없으면 동작 안 함). v2는 데모 경로에 DB를 쓰지 않고 온체인(devnet)만 사용. 공용 DB 없음.
- **비밀 공유**: 운영자 키(TRUSTFI_AUTHORITY_KEYPAIR_JSON)는 v2 Vercel 환경변수에만 있고, 레거시 브랜치 코드에서는 참조하지 않는다. 단, Vercel 프로젝트 환경변수는 브랜치 프리뷰 전체에 스코프가 공유되므로, 레거시 프리뷰가 실수로 해당 키를 읽을 수 있는 구조인 점은 참고 (레거시 코드가 키를 읽지 않음을 확인).

## 의존성 취약점

- `pnpm audit` 전면 실행은 미수행 (NOT TESTED). v1·TrustPort 모두 빌드·설치는 통과했고, 알려진 취약점 스캔은 후속 조치로 기록한다.

## 레거시 외부 링크

- v1의 외부 링크는 원본 그대로 (Alchemy·Privy·Gitcoin 등). TrustPort 갤러리는 외부 링크 없음 (푸터의 v2 링크만 내부 제품 링크).
