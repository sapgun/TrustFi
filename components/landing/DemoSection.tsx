"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Play, Sparkles, Lock, Coins, ArrowRight } from "lucide-react"

export default function DemoSection() {
  return (
    <section className="py-32 bg-gradient-to-b from-black via-slate-950 to-black border-y border-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-500/10 border border-teal-500/20 rounded-full mb-6">
            <Play className="w-4 h-4 text-teal-400" />
            <span className="text-sm font-medium text-teal-400">실시간 데모 (devnet)</span>
            <span className="text-xs text-slate-500">Live Demo</span>
          </div>

          <h2 className="text-5xl md:text-6xl font-bold text-white mb-2 tracking-tight">30초면 충분합니다</h2>
          <p className="text-sm text-slate-500 mb-6">30 Seconds is All You Need</p>

          <p className="text-xl text-slate-400 mb-2 leading-relaxed max-w-2xl mx-auto">
            지갑 연결부터 자산 구매 기록, 온체인 확인까지
            <br />
            지금 바로 경험해보세요
          </p>
          <p className="text-sm text-slate-500/70 mb-12 max-w-2xl mx-auto">
            From wallet connection to asset purchase record and onchain confirmation
            <br />
            Experience it now
          </p>

          <Link href="/market">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group inline-flex items-center gap-3 px-10 py-5 bg-teal-500 hover:bg-teal-400 text-black font-semibold text-xl rounded-lg transition-all shadow-lg shadow-teal-500/20"
            >
              <Play className="w-5 h-5" />
              마켓에서 실제 구매 해보기
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </Link>
          <div className="mt-4">
            <Link href="/demo" className="text-sm text-slate-400 underline hover:text-teal-400">
              시나리오 데모 보기 (고정된 예시 데이터)
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Sparkles,
              title: "무료 온보딩",
              titleEn: "Free Onboarding",
              desc: "신용카드 없이 즉시 시작",
              descEn: "Start instantly without credit card",
            },
            {
              icon: Lock,
              title: "6단계 보안",
              titleEn: "6-Layer Security",
              desc: "AI 기반 실시간 보호",
              descEn: "AI-powered real-time protection",
            },
            {
              icon: Coins,
              title: "행동 기반 보상",
              titleEn: "Activity-Based Rewards",
              desc: "Trust Score NFT 획득",
              descEn: "Earn Trust Score NFT",
            },
          ].map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="bg-slate-950 border border-slate-800 rounded-xl p-6 hover:border-teal-500/30 transition-colors"
              >
                <div className="w-12 h-12 rounded-lg bg-teal-500/10 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-teal-400" />
                </div>
                <h3 className="font-semibold text-white text-lg mb-1">{item.title}</h3>
                <p className="text-xs text-slate-500/70 mb-2">{item.titleEn}</p>
                <p className="text-slate-400 text-sm mb-1">{item.desc}</p>
                <p className="text-slate-500/70 text-xs">{item.descEn}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
