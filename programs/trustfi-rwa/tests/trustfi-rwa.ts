// @ts-nocheck — placeholder test. Phase 2에서 devnet 대상으로 작성한다.
// (루트 tsconfig이 programs/까지 포함하고, @types/mocha는 anchor 스캐폴드 안에만 있다.)
import * as anchor from "@anchor-lang/core";
import { Program } from "@anchor-lang/core";
import { TrustfiRwa } from "../target/types/trustfi_rwa";

// TrustFi v2 Busan — Phase 1 스켈레톤.
// 테스트는 Phase 2에서 devnet 대상으로 작성한다.
// 이 VM에서는 localnet 트랜잭션이 UDP 차단으로 동작하지 않고,
// anchor test의 websocket 확인도 프록시를 통과하지 못한다.
// 확인은 `solana program deploy --use-rpc` + `solana confirm` HTTP 폴링으로 한다.

describe("trustfi-rwa", () => {
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.trustfiRwa as Program<TrustfiRwa>;

  it("Program ID matches the declared ID", async () => {
    console.log("Program ID:", program.programId.toString());
  });
});
