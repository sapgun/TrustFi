import Link from "next/link"
import { Shield } from "lucide-react"

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/50 bg-black py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="text-white font-bold">TrustFi</div>
              <div className="text-xs text-slate-500">
                부산 해양 RWA 투자자용 신뢰 레이어 — Solana devnet 데모
              </div>
            </div>
          </div>

          <nav aria-label="프로젝트 정보" className="flex flex-col gap-1">
            <Link
              href="/history"
              className="min-h-[44px] flex items-center text-sm text-slate-300 hover:text-teal-400 transition-colors"
            >
              Project Evolution — 우리의 시작 알아보기
            </Link>
            <Link
              href="/verify"
              className="min-h-[44px] flex items-center text-sm text-slate-300 hover:text-teal-400 transition-colors"
            >
              검증 패널
            </Link>
            <Link
              href="/market"
              className="min-h-[44px] flex items-center text-sm text-slate-300 hover:text-teal-400 transition-colors"
            >
              부산 RWA 마켓 (devnet)
            </Link>
          </nav>
        </div>

        <div className="mt-8 border-t border-slate-800/50 pt-4 text-xs text-slate-500">
          TrustFi v2 — 부산 블록체인 해커톤 2026 출품작. 마켓 거래는 devnet
          데모이며 실제 USDC는 이동하지 않습니다.
        </div>
      </div>
    </footer>
  )
}
