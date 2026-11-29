use anchor_lang::prelude::*;

declare_id!("Gd23DRLgam6LC2uYw8C6o9DU6HjcmRbNH5Swmvb7dyMK");

// TrustFi v2 Busan — RWA 프로그램 뼈대 (Phase 1).
// 자산 3종(carbon / vessel / port_logistics)은 같은 구조로 등록되고,
// 같은 구매 흐름을 쓴다. 달라지는 건 asset_class 메타데이터뿐이다.
// estimated_yield_bps는 추정치다. 화면에 반드시 "(추정)"으로 표기한다.
// Transfer Hook은 Phase 1 범위 밖이다 (12월 3일 관문).
// 배포하지 않는다 (devnet deploy는 Phase 2).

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
}
