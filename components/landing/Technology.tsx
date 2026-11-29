"use client"

import { motion } from "framer-motion"
import { Layers, Zap, Shield, Network } from "lucide-react"

export default function Technology() {
  const techStack = [
    {
      category: "Solana",
      icon: Network,
      color: "teal",
      technologies: [
        {
          name: "@solana/kit 8.6.0",
          desc: "Solana JS SDK — 부산 빌드 표준",
          status: "사용 중",
        },
        {
          name: "Anchor 0.32.3",
          desc: "RWA 프로그램 (자산 등록·화이트리스트·구매 기록)",
          status: "사용 중",
        },
        {
          name: "Token-2022",
          desc: "수익권 토큰 — Transfer Hook은 12월 3일 관문",
          status: "개발 중",
        },
      ],
    },
    {
      category: "보안 & 신원",
      icon: Shield,
      color: "blue",
      technologies: [
        {
          name: "GoPlus 공개 API",
          desc: "Solana 토큰 보안 검사 — 공개 API 사용, 제휴 아님",
          status: "사용 중",
        },
        {
          name: "서명 가드",
          desc: "RWA 구매 전 트랜잭션 요약·위험 경고",
          status: "개발 중",
        },
        {
          name: "Trust Score",
          desc: "Solana 온체인 데이터 기반 신용 점수",
          status: "개발 중",
        },
      ],
    },
    {
      category: "데이터 & 인프라",
      icon: Layers,
      color: "purple",
      technologies: [
        {
          name: "Helius devnet RPC",
          desc: "온체인 조회·데모 전송 (devnet 전용)",
          status: "사용 중",
        },
        {
          name: "Solana Wallet Adapter",
          desc: "Phantom·Solflare 지갑 연결",
          status: "사용 중",
        },
        {
          name: "Supabase",
          desc: "자산 메타·탄소 데이터 스냅샷 저장",
          status: "개발 중",
        },
      ],
    },
  ]

  const statusColors = {
    "사용 중": "bg-green-500/10 text-green-400 border-green-500/30",
    "개발 중": "bg-blue-500/10 text-blue-400 border-blue-500/30",
    "관문": "bg-orange-500/10 text-orange-400 border-orange-500/30",
  }

  const colorClasses = {
    teal: "from-teal-500/20 to-teal-500/5 border-teal-500/30",
    blue: "from-blue-500/20 to-blue-500/5 border-blue-500/30",
    purple: "from-purple-500/20 to-purple-500/5 border-purple-500/30",
  }

  return (
    <section className="py-32 bg-black relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full mb-6">
            <Zap className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-medium text-purple-400">기술 스택</span>
          </div>

          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight">
            부산 해커톤 빌드에
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
              쓰는 기술 스택
            </span>
          </h2>
          <p className="text-xl text-slate-400 leading-relaxed max-w-3xl mx-auto">
            실제로 동작하는 것만 쓴다. 아래 &quot;사용 중&quot;은 코드에서 호출하는 것,
            <br />
            &quot;개발 중&quot;은 부산 빌드에서 만드는 것이다
          </p>
        </motion.div>

        {/* Tech Stack Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {techStack.map((stack, idx) => {
            const Icon = stack.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.2 }}
                className={`bg-gradient-to-br ${
                  colorClasses[stack.color as keyof typeof colorClasses]
                } border rounded-2xl p-8`}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">{stack.category}</h3>
                </div>

                <div className="space-y-4">
                  {stack.technologies.map((tech, techIdx) => (
                    <div key={techIdx} className="bg-slate-950/50 border border-slate-800 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-white">{tech.name}</h4>
                        <span
                          className={`text-xs px-2 py-1 rounded-full border ${
                            statusColors[tech.status as keyof typeof statusColors]
                          }`}
                        >
                          {tech.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400">{tech.desc}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-20 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-12"
        >
          <h3 className="text-3xl font-bold text-white text-center mb-12">부산 빌드 일정 — 2026-11-30 ~ 12-09</h3>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quarter: "11-30 ~ 12-03",
                title: "핵심 한 조각",
                items: ["지갑 연결·자산 3종·구매 흐름", "Trust Score 온체인 조회", "Transfer Hook 관문 (안 되면 축소)"],
              },
              {
                quarter: "12-04 ~ 12-06",
                title: "devnet 테스트",
                items: ["프로그램 devnet 배포", "구매·분배 플로우 검증", "서명 가드 장면"],
              },
              {
                quarter: "12-07 ~ 12-09",
                title: "데모·제출",
                items: ["3분 데모 영상", "피치 자료", "12-09 온라인 제출"],
              },
            ].map((phase, idx) => (
              <div key={idx} className="relative">
                {idx < 2 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-slate-700 to-transparent" />
                )}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
                  <div className="text-teal-400 font-semibold mb-2">{phase.quarter}</div>
                  <h4 className="text-xl font-bold text-white mb-4">{phase.title}</h4>
                  <ul className="space-y-2">
                    {phase.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="flex items-center gap-2 text-sm text-slate-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
