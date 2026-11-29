"use client"

import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"

// TrustFi v2 Busan — 히어로.
// "99.9% 신원 검증" 같은 목업 수치는 제거했다.
// 한 문장 스토리: 부산 해양 RWA 투자자용 신뢰 레이어.

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden pt-16">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-teal-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20 sm:py-32">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold text-white mb-4 leading-[1.2] tracking-tight">
            <span className="block mb-1 sm:mb-2">부산 해양 RWA</span>
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-teal-400 via-cyan-400 to-teal-400">
              투자자용 신뢰 레이어
            </span>
          </h1>
          <p className="text-lg sm:text-2xl md:text-3xl text-slate-500/60 mb-6 sm:mb-8 font-light px-4">
            Busan Maritime RWA — Trust Layer for Investors
          </p>

          <p className="text-base sm:text-xl md:text-2xl text-slate-400 mb-2 sm:mb-3 max-w-3xl mx-auto leading-relaxed px-4">
            지갑을 연결하고, 토큰을 검사하고, 점수를 매기고, 그 점수에 맞는 조건으로 산다
          </p>
          <p className="text-sm sm:text-base md:text-lg text-slate-500/70 mb-4 sm:mb-6 max-w-3xl mx-auto px-4">
            Solana devnet 데모 — 부산 블록체인 해커톤 2026, Busan RWA 트랙
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-12 sm:mb-20 px-4">
            <a href="#partnership">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-teal-500 hover:bg-teal-400 text-black font-semibold text-base sm:text-lg rounded-lg transition-all flex items-center gap-2 justify-center"
              >
                <span>
                  자산 보기
                  <span className="block text-xs opacity-70 font-normal">View Busan RWA Assets</span>
                </span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </a>

            <a href="#ecosystem">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-transparent border border-slate-700 hover:border-slate-600 text-white font-semibold text-base sm:text-lg rounded-lg transition-all"
              >
                <span>
                  신뢰 레이어 보기
                  <span className="block text-xs opacity-60 font-normal">How It Works</span>
                </span>
              </motion.button>
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 max-w-4xl mx-auto px-4">
            {[
              { value: "3", label: "부산 RWA 자산군", labelEn: "Asset Classes" },
              { value: "devnet", label: "Solana 데모 환경", labelEn: "Demo Environment" },
              { value: "실시간", label: "토큰 보안 검사", labelEn: "Token Security Check" },
              { value: "Trust Score", label: "온체인 신용 점수", labelEn: "On-Chain Credit Score" },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 + idx * 0.1 }}
                className="text-center"
              >
                <div className="text-2xl sm:text-4xl font-bold text-white mb-1 sm:mb-2">{stat.value}</div>
                <div className="text-xs sm:text-sm text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 break-keep">
                  {stat.label}
                </div>
                <div className="text-[10px] sm:text-xs text-slate-600/70 uppercase tracking-wider break-keep">
                  {stat.labelEn}
                </div>
              </motion.div>
            ))}
          </div>

          <p className="text-xs text-slate-600 mt-10">
            해커톤 데모입니다. 공식 파트너십은 없으며, 수익률은 추정치로 표기합니다.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
