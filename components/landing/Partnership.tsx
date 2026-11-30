"use client"

import { motion } from "framer-motion"
import { Ship, Anchor, Container, TrendingUp, Shield, Info } from "lucide-react"
import { BUSAN_ASSETS, BUSAN_MARKET_FACTS, DB_PILOT_NOTE, type AssetClass } from "@/data/busan-assets"

// TrustFi v2 Busan — 부산 해양 RWA 마켓 섹션.
// 기존 BDACS x 우리은행 네오뱅크 섹션을 대체한다.
// 수익률은 추정치로 표기하고, 시장 규모만 공개 보도 기준 실제 수치로 쓴다.

const assetIcons: Record<AssetClass, typeof Ship> = {
  carbon: Ship,
  vessel: Anchor,
  port_logistics: Container,
}

export default function Partnership() {
  return (
    <section className="py-32 bg-black relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full mb-6">
            <Ship className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium text-blue-400">부산 해양 RWA 마켓</span>
          </div>

          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight">
            부산의 바다에서 나오는
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-400">
              수익을 조각으로 산다
            </span>
          </h2>
          <p className="text-xl text-slate-400 leading-relaxed max-w-3xl mx-auto">
            탄소·선박·항만, 세 가지 자산군. 같은 프로그램, 같은 구매 흐름,
            <br />
            <span className="text-white font-semibold">달라지는 건 자산의 종류뿐</span>이다
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {BUSAN_ASSETS.map((asset, idx) => {
            const Icon = assetIcons[asset.assetClass]
            return (
              <motion.div
                key={asset.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-8"
              >
                <div className="w-16 h-16 mx-auto rounded-xl bg-teal-500/10 flex items-center justify-center mb-4">
                  <Icon className="w-8 h-8 text-teal-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1 text-center">{asset.name}</h3>
                <p className="text-slate-500 text-xs mb-4 text-center">{asset.nameEn}</p>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">{asset.description}</p>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-slate-400">예상 수익률</span>
                    <span className="text-lg font-bold text-teal-400">{asset.estimatedYield}</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{asset.estimatedYieldNote}</p>
                </div>
                <div className="space-y-2">
                  {asset.marketFacts.map((fact, factIdx) => (
                    <div key={factIdx} className="flex items-start gap-2 text-sm text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-2 flex-shrink-0" />
                      {fact}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-600 mt-4">출처: {asset.sourceNote}</p>
              </motion.div>
            )
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-12 mb-12"
        >
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">이미 돈이 도는 시장이다</h3>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              아래 수치는 공개 보도에서 확인된 실제 시장 규모다. 개별 자산 수익률과는 다르다.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {BUSAN_MARKET_FACTS.map((fact, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="bg-slate-950 border border-slate-800 rounded-xl p-6 text-center"
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-teal-400" />
                </div>
                <div className="text-2xl font-bold text-white mb-2">{fact.value}</div>
                <div className="text-sm text-slate-400 mb-1">{fact.label}</div>
                <div className="text-xs text-slate-600">출처: {fact.source}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-slate-950 border border-slate-800 rounded-2xl p-8"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
              <Info className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-blue-400" />
                <h4 className="font-semibold text-white">DB증권 실증과의 관계</h4>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{DB_PILOT_NOTE}</p>
              <p className="text-slate-500 text-xs mt-3">
                이 데모는 부산 블록체인 해커톤 2026 제출용이다. 토큰증권 제도 시행 전이라 확정된
                금융 상품이 아니며, 실제 투자 상품이 아니다.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
