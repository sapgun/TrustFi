"use client"

import { motion } from "framer-motion"
import { Trophy, Shield, TrendingUp, Award, Star, Target, Info } from "lucide-react"

// TrustFi v2 Busan — Trust Score 기반 신용 조건 섹션.
// 기존 RewardLayer(리더보드·Vault·LST 파트너십·목업 수치)를 대체한다.
// 아래 담보 비율·금리는 데모용 추정치다. 실제 대출 조건이 아니다.

export default function RewardLayer() {
  const creditTiers = [
    {
      name: "Platinum",
      icon: Trophy,
      color: "from-purple-500 to-pink-500",
      scoreRange: "Trust Score 800+",
      collateralRatio: "120%",
      rate: "연 4.5% (추정)",
      benefits: ["최저 담보 비율", "최저 금리", "전 자산군 구매 가능"],
    },
    {
      name: "Gold",
      icon: Award,
      color: "from-yellow-500 to-orange-500",
      scoreRange: "Trust Score 650-799",
      collateralRatio: "135%",
      rate: "연 6.0% (추정)",
      benefits: ["낮은 담보 비율", "전 자산군 구매 가능"],
    },
    {
      name: "Silver",
      icon: Star,
      color: "from-slate-400 to-slate-500",
      scoreRange: "Trust Score 500-649",
      collateralRatio: "150%",
      rate: "연 8.0% (추정)",
      benefits: ["표준 담보 비율", "탄소·선박 자산군 구매 가능"],
    },
    {
      name: "Bronze",
      icon: Target,
      color: "from-orange-700 to-orange-800",
      scoreRange: "Trust Score 500 미만",
      collateralRatio: "180%",
      rate: "연 11.0% (추정)",
      benefits: ["높은 담보 비율", "탄소 자산군만 구매 가능"],
    },
  ]

  const scoreInputs = [
    { value: "지갑 나이", label: "첫 거래 시점부터의 기간", icon: Shield },
    { value: "거래 횟수", label: "온체인 트랜잭션 수", icon: TrendingUp },
    { value: "DeFi 활동", label: "스왑·스테이킹·대출 참여", icon: Award },
    { value: "보안 검사", label: "GoPlus 검사 통과 여부", icon: Shield },
  ]

  return (
    <section className="py-32 bg-gradient-to-b from-black via-slate-950 to-black border-t border-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-teal-900/20 via-transparent to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/30 rounded-full px-4 py-2 mb-6"
          >
            <Trophy className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-medium text-purple-400">Trust Score 기반 신용 조건</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight"
          >
            점수가 높을수록
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-teal-400">
              조건이 좋아진다
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-xl text-slate-400 max-w-3xl mx-auto"
          >
            온체인 데이터로 매긴 Trust Score에 따라 RWA 구매의 담보 비율과 금리가 달라진다.
            <br />
            <span className="text-white font-semibold">아래 조건은 데모용 추정치다.</span>
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {creditTiers.map((tier, idx) => {
            const Icon = tier.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group bg-slate-950 border border-slate-800 hover:border-purple-500/50 rounded-xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10"
              >
                <div
                  className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tier.color} bg-opacity-10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h4 className="text-xl font-bold text-white mb-1">{tier.name}</h4>
                <div className="text-sm text-slate-400 mb-4">{tier.scoreRange}</div>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">담보 비율</span>
                    <span className="text-white font-semibold">{tier.collateralRatio}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">금리</span>
                    <span className="text-white font-semibold">{tier.rate}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {tier.benefits.map((benefit, benefitIdx) => (
                    <div key={benefitIdx} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                      <span className="text-sm text-slate-400">{benefit}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 rounded-xl p-8 mb-12"
        >
          <h4 className="text-xl font-bold text-white mb-6 text-center">점수는 무엇으로 매기나</h4>
          <div className="grid md:grid-cols-4 gap-6">
            {scoreInputs.map((input, idx) => {
              const Icon = input.icon
              return (
                <div key={idx} className="text-center">
                  <Icon className="w-8 h-8 text-purple-400 mx-auto mb-3" />
                  <div className="text-white font-semibold mb-1">{input.value}</div>
                  <div className="text-sm text-slate-400">{input.label}</div>
                </div>
              )
            })}
          </div>
          <p className="text-xs text-slate-500 text-center mt-6">
            Helius devnet RPC로 읽은 온체인 데이터를 쓴다. EVM·Alchemy·The Graph 기반의 기존
            계산기는 부산 빌드에서 쓰지 않는다.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-slate-950 border border-slate-800 rounded-2xl p-8"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
              <Info className="w-5 h-5 text-purple-400" />
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              이 섹션의 담보 비율과 금리는 데모용 추정치다. 실제 대출·투자 상품의 조건이 아니며,
              해커톤 데모에서 신용 조건이 점수에 따라 달라지는 구조를 보여주기 위한 것이다.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
