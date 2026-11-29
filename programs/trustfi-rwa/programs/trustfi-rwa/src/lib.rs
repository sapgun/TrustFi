use anchor_lang::prelude::*;
use spl_tlv_account_resolution::account::ExtraAccountMeta;
use spl_tlv_account_resolution::seeds::Seed;
use spl_tlv_account_resolution::state::ExtraAccountMetaList;
use spl_transfer_hook_interface::instruction::ExecuteInstruction;

declare_id!("Gd23DRLgam6LC2uYw8C6o9DU6HjcmRbNH5Swmvb7dyMK");

// TrustFi v2 Busan — RWA 프로그램 (Phase 1 뼈대 + Phase 2 구매 + Phase 3 Transfer Hook).
// 자산 3종(carbon / vessel / port_logistics)은 같은 구조로 등록되고,
// 같은 구매 흐름을 쓴다. 달라지는 건 asset_class 메타데이터뿐이다.
// estimated_yield_bps는 추정치다. 화면에 반드시 "(추정)"으로 표기한다.
// Transfer Hook (Phase 3): 이 프로그램 자체가 Token-2022 Transfer Hook이다.
// execute는 spl-transfer-hook-interface의 Execute discriminator로 호출되며,
// 출발·도착 지갑이 모두 화이트리스트에 있어야 전송이 통과한다.
// 화이트리스트는 레지스트리의 WhitelistEntry PDA 하나만 쓴다 (별도 목록 없음).

#[program]
pub mod trustfi_rwa {
    use super::*;

    /// 레지스트리 생성. authority만 자산 등록·화이트리스트 관리를 할 수 있다.
    pub fn initialize_registry(ctx: Context<InitializeRegistry>) -> Result<()> {
        let registry = &mut ctx.accounts.registry;
        registry.authority = ctx.accounts.authority.key();
        registry.asset_count = 0;
        registry.bump = ctx.bumps.registry;
        Ok(())
    }

    /// 자산 1종 등록. asset_class는 Carbon / Vessel / PortLogistics 중 하나.
    pub fn register_asset(
        ctx: Context<RegisterAsset>,
        asset_class: AssetClass,
        name: String,
        estimated_yield_bps: u16,
    ) -> Result<()> {
        require!(name.len() <= 32, TrustFiError::NameTooLong);
        let asset = &mut ctx.accounts.asset;
        asset.asset_class = asset_class;
        asset.name = name;
        asset.estimated_yield_bps = estimated_yield_bps;
        asset.total_purchased = 0;
        asset.bump = ctx.bumps.asset;

        let registry = &mut ctx.accounts.registry;
        registry.asset_count = registry.asset_count.checked_add(1).ok_or(TrustFiError::Overflow)?;
        Ok(())
    }

    /// 화이트리스트에 지갑 추가 (KYC 완료 지갑만).
    pub fn add_to_whitelist(ctx: Context<AddToWhitelist>, wallet: Pubkey) -> Result<()> {
        let entry = &mut ctx.accounts.entry;
        entry.wallet = wallet;
        entry.whitelisted = true;
        entry.bump = ctx.bumps.entry;
        Ok(())
    }

    /// 화이트리스트에서 지갑 제거.
    pub fn remove_from_whitelist(ctx: Context<RemoveFromWhitelist>) -> Result<()> {
        let entry = &mut ctx.accounts.entry;
        entry.whitelisted = false;
        Ok(())
    }

    /// 구매 기록. 화이트리스트 지갑만 구매할 수 있다.
    /// amount는 구매 단위(데모에서는 USDC 최소 단위 기준)다.
    /// nonce는 같은 지갑이 같은 자산을 여러 번 살 수 있게 하는 일회성 값이다
    /// (클라이언트가 생성. 구매 PDA 시드에 들어간다).
    pub fn record_purchase(
        ctx: Context<RecordPurchase>,
        asset_class: AssetClass,
        amount: u64,
        nonce: u64,
    ) -> Result<()> {
        require!(ctx.accounts.whitelist_entry.whitelisted, TrustFiError::NotWhitelisted);
        require!(ctx.accounts.asset.asset_class == asset_class, TrustFiError::AssetClassMismatch);
        require!(amount > 0, TrustFiError::InvalidAmount);

        let purchase = &mut ctx.accounts.purchase;
        purchase.buyer = ctx.accounts.buyer.key();
        purchase.asset = ctx.accounts.asset.key();
        purchase.amount = amount;
        purchase.slot = Clock::get()?.slot;
        purchase.bump = ctx.bumps.purchase;

        let asset = &mut ctx.accounts.asset;
        asset.total_purchased = asset.total_purchased.checked_add(amount).ok_or(TrustFiError::Overflow)?;
        Ok(())
    }

    /// Transfer Hook Execute. Token-2022 프로그램이 전송 시 CPI로 호출한다.
    /// discriminator는 spl-transfer-hook-interface의 Execute와 같다
    /// (sha256("spl-transfer-hook-interface:execute")[..8]).
    /// 출발·도착 지갑이 모두 화이트리스트에 있어야 전송이 통과한다.
    /// 화이트리스트 검사는 핸들러에서 직접 한다. 토큰 계정의 owner 필드
    /// (데이터 오프셋 32, 32바이트)에서 지갑을 읽고, 해당 지갑의
    /// WhitelistEntry PDA를 유도해서 키·소유자·whitelisted 값을 확인한다.
    /// 화이트리스트에 없는 지갑은 PDA 계정 자체가 없거나 값이 false라서 실패한다.
    #[instruction(discriminator = [105, 37, 101, 197, 75, 251, 102, 26])]
    pub fn execute(ctx: Context<ExecuteTransferHook>, amount: u64) -> Result<()> {
        let _ = amount;
        check_whitelisted(&ctx.accounts.source, &ctx.accounts.whitelist_source, ctx.program_id)?;
        check_whitelisted(
            &ctx.accounts.destination,
            &ctx.accounts.whitelist_dest,
            ctx.program_id,
        )?;
        Ok(())
    }

    /// Transfer Hook용 extra account metas 목록 생성. mint마다 한 번 호출한다.
    /// 목록에는 출발 지갑의 화이트리스트 PDA와 도착 지갑의 화이트리스트 PDA가
    /// 들어간다. 시드는 토큰 계정 데이터의 owner 필드(오프셋 32, 32바이트)에서 온다.
    pub fn initialize_hook_metas(ctx: Context<InitializeHookMetas>) -> Result<()> {
        require!(
            mint_authority(&ctx.accounts.mint)? == ctx.accounts.authority.key(),
            TrustFiError::NotMintAuthority
        );
        let extra_metas = [
            ExtraAccountMeta::new_with_seeds(
                &[
                    Seed::Literal {
                        bytes: b"whitelist".to_vec(),
                    },
                    Seed::AccountData {
                        account_index: 0,
                        data_index: 32,
                        length: 32,
                    },
                ],
                false,
                false,
            )
            .map_err(|_| TrustFiError::HookMetasFailed)?,
            ExtraAccountMeta::new_with_seeds(
                &[
                    Seed::Literal {
                        bytes: b"whitelist".to_vec(),
                    },
                    Seed::AccountData {
                        account_index: 2,
                        data_index: 32,
                        length: 32,
                    },
                ],
                false,
                false,
            )
            .map_err(|_| TrustFiError::HookMetasFailed)?,
        ];
        let mut data = ctx.accounts.extra_account_metas.try_borrow_mut_data()?;
        ExtraAccountMetaList::init::<ExecuteInstruction>(&mut data, &extra_metas)
            .map_err(|_| TrustFiError::HookMetasFailed)?;
        Ok(())
    }
}

/// 부산 해양 RWA 자산 3종. 같은 프로그램, 같은 구매 흐름.
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq)]
pub enum AssetClass {
    /// 선박 탄소저감 설비 수익권 (DB증권 실증 구조와 같은 방향)
    Carbon,
    /// 선박 운항·용선 수익권
    Vessel,
    /// 항만 터미널·물류센터 수익권
    PortLogistics,
}

#[account]
pub struct Registry {
    pub authority: Pubkey,
    pub asset_count: u64,
    pub bump: u8,
}

#[account]
pub struct Asset {
    pub asset_class: AssetClass,
    pub name: String,
    /// 예상 수익률 (bp). 추정치다.
    pub estimated_yield_bps: u16,
    pub total_purchased: u64,
    pub bump: u8,
}

#[account]
pub struct WhitelistEntry {
    pub wallet: Pubkey,
    pub whitelisted: bool,
    pub bump: u8,
}

#[account]
pub struct Purchase {
    pub buyer: Pubkey,
    pub asset: Pubkey,
    pub amount: u64,
    pub slot: u64,
    pub bump: u8,
}

#[derive(Accounts)]
pub struct InitializeRegistry<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + 32 + 8 + 1,
        seeds = [b"registry"],
        bump
    )]
    pub registry: Account<'info, Registry>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(asset_class: AssetClass)]
pub struct RegisterAsset<'info> {
    #[account(
        mut,
        has_one = authority,
        seeds = [b"registry"],
        bump = registry.bump
    )]
    pub registry: Account<'info, Registry>,
    #[account(
        init,
        payer = authority,
        space = 8 + 1 + (4 + 32) + 2 + 8 + 1,
        seeds = [&b"asset"[..], &[asset_class as u8][..]],
        bump
    )]
    pub asset: Account<'info, Asset>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(wallet: Pubkey)]
pub struct AddToWhitelist<'info> {
    #[account(
        has_one = authority,
        seeds = [b"registry"],
        bump = registry.bump
    )]
    pub registry: Account<'info, Registry>,
    #[account(
        init,
        payer = authority,
        space = 8 + 32 + 1 + 1,
        seeds = [&b"whitelist"[..], wallet.as_ref()],
        bump
    )]
    pub entry: Account<'info, WhitelistEntry>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RemoveFromWhitelist<'info> {
    #[account(
        has_one = authority,
        seeds = [b"registry"],
        bump = registry.bump
    )]
    pub registry: Account<'info, Registry>,
    #[account(
        mut,
        seeds = [&b"whitelist"[..], entry.wallet.as_ref()],
        bump = entry.bump
    )]
    pub entry: Account<'info, WhitelistEntry>,
    #[account(mut)]
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
#[instruction(asset_class: AssetClass, amount: u64, nonce: u64)]
pub struct RecordPurchase<'info> {
    #[account(
        mut,
        seeds = [&b"asset"[..], &[asset_class as u8][..]],
        bump = asset.bump
    )]
    pub asset: Account<'info, Asset>,
    #[account(
        seeds = [&b"whitelist"[..], buyer.key().as_ref()],
        bump = whitelist_entry.bump
    )]
    pub whitelist_entry: Account<'info, WhitelistEntry>,
    #[account(
        init,
        payer = buyer,
        space = 8 + 32 + 32 + 8 + 8 + 1,
        seeds = [&b"purchase"[..], asset.key().as_ref(), buyer.key().as_ref(), &nonce.to_le_bytes()],
        bump
    )]
    pub purchase: Account<'info, Purchase>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

/// Transfer Hook Execute 계정. 순서는 Token-2022 프로그램이 CPI로 넘기는
/// 순서와 같아야 한다: source, mint, destination, authority,
/// extra_account_metas(목록 PDA), whitelist_source, whitelist_dest.
/// 토큰 계정과 화이트리스트 항목은 AccountInfo로 받아서 핸들러에서 직접 검증한다.
/// (anchor-spl을 쓰면 solana-zk-token-sdk 2.3.13의 SBF 빌드 버그를 밟는다.
 /// 2.3.13은 target_os=solana에서 Pedersen import가 빠져서 컴파일이 안 되고,
 /// 2.3.x에 수정 버전이 없다. 그래서 토큰 계정 파싱을 손으로 한다.)
#[derive(Accounts)]
pub struct ExecuteTransferHook<'info> {
    /// CHECK: 출발 토큰 계정. owner 필드는 핸들러에서 읽는다.
    pub source: AccountInfo<'info>,
    /// CHECK: RWA 토큰 mint.
    pub mint: AccountInfo<'info>,
    /// CHECK: 도착 토큰 계정. owner 필드는 핸들러에서 읽는다.
    pub destination: AccountInfo<'info>,
    /// CHECK: 전송 권한자. Token-2022 프로그램이 넘긴다.
    pub authority: AccountInfo<'info>,
    /// CHECK: extra account metas 목록 PDA. Token-2022 프로그램이 넘긴다.
    #[account(
        seeds = [b"extra-account-metas", mint.key().as_ref()],
        bump
    )]
    pub extra_account_metas: AccountInfo<'info>,
    /// CHECK: 출발 지갑의 화이트리스트 항목. 핸들러에서 PDA·소유자·값을 검증한다.
    pub whitelist_source: AccountInfo<'info>,
    /// CHECK: 도착 지갑의 화이트리스트 항목. 핸들러에서 PDA·소유자·값을 검증한다.
    pub whitelist_dest: AccountInfo<'info>,
}

#[derive(Accounts)]
pub struct InitializeHookMetas<'info> {
    #[account(
        init,
        payer = authority,
        space = ExtraAccountMetaList::size_of(2).unwrap(),
        seeds = [b"extra-account-metas", mint.key().as_ref()],
        bump
    )]
    /// CHECK: Transfer Hook extra account metas 목록. init으로 만든다.
    pub extra_account_metas: AccountInfo<'info>,
    /// CHECK: RWA 토큰 mint. mint_authority는 핸들러에서 읽는다.
    pub mint: AccountInfo<'info>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

/// 토큰 계정 데이터에서 owner(지갑) 읽기. TokenAccount 레이아웃:
/// mint(0..32), owner(32..64), amount(64..72), ...
fn token_account_owner(account: &AccountInfo) -> Result<Pubkey> {
    let data = account.try_borrow_data()?;
    require!(data.len() >= 64, TrustFiError::InvalidTokenAccount);
    Ok(Pubkey::new_from_array(
        data[32..64]
            .try_into()
            .map_err(|_| TrustFiError::InvalidTokenAccount)?,
    ))
}

/// Mint 데이터에서 mint_authority 읽기. Mint 레이아웃:
/// mint_authority COption(0..4 discriminant, 4..36 pubkey), ...
fn mint_authority(mint: &AccountInfo) -> Result<Pubkey> {
    let data = mint.try_borrow_data()?;
    require!(data.len() >= 36, TrustFiError::InvalidMint);
    require!(data[0] == 1, TrustFiError::NotMintAuthority);
    Ok(Pubkey::new_from_array(
        data[4..36]
            .try_into()
            .map_err(|_| TrustFiError::InvalidMint)?,
    ))
}

/// WhitelistEntry 레이아웃: discriminator(0..8), wallet(8..40),
/// whitelisted(40), bump(41). 총 42바이트.
fn check_whitelisted(
    token_account: &AccountInfo,
    whitelist_entry: &AccountInfo,
    program_id: &Pubkey,
) -> Result<()> {
    let owner = token_account_owner(token_account)?;
    let (expected_pda, _) =
        Pubkey::find_program_address(&[b"whitelist", owner.as_ref()], program_id);
    require!(
        whitelist_entry.key() == expected_pda,
        TrustFiError::NotWhitelisted
    );
    require!(
        whitelist_entry.owner == program_id,
        TrustFiError::NotWhitelisted
    );
    let data = whitelist_entry.try_borrow_data()?;
    require!(data.len() == 42, TrustFiError::NotWhitelisted);
    require!(
        Pubkey::new_from_array(
            data[8..40]
                .try_into()
                .map_err(|_| TrustFiError::NotWhitelisted)?,
        ) == owner,
        TrustFiError::NotWhitelisted
    );
    require!(data[40] != 0, TrustFiError::NotWhitelisted);
    Ok(())
}

#[error_code]
pub enum TrustFiError {
    #[msg("Name is too long (max 32 bytes)")]
    NameTooLong,
    #[msg("Wallet is not whitelisted")]
    NotWhitelisted,
    #[msg("Asset class does not match the asset account")]
    AssetClassMismatch,
    #[msg("Amount must be greater than zero")]
    InvalidAmount,
    #[msg("Arithmetic overflow")]
    Overflow,
    #[msg("Not the mint authority")]
    NotMintAuthority,
    #[msg("Failed to write hook extra account metas")]
    HookMetasFailed,
    #[msg("Invalid token account data")]
    InvalidTokenAccount,
    #[msg("Invalid mint account data")]
    InvalidMint,
}
