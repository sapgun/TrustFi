"use client"

import { motion } from "framer-motion"
import { Network, Link2, Shield, Zap, Wallet, Search, Gauge, Coins } from "lucide-react"

// TrustFi v2 Busan — 신뢰 레이어 설명 섹션.
// 파트너십 주장이 아니다. 아래 나열된 것은 실제 사용하는 공개 인프라와 그 용도다.
// - Helius devnet RPC: Solana devnet 읽기·전송 (데모 환경)
// - GoPlus 공개 API: 토큰 보안 검사 (무료 공개 엔드포인트, 키 불필요)
// - Solana Wallet Adapter: Phantom / Solflare 지갑 연결

export default function Ecosystem() {
  const steps = [
    {
      name: "지갑 연결",
      icon: Wallet,
      color: "teal",
      description: "Phantom·Solflare로 Solana devnet 지갑을 연결한다. Privy 로그인은 부산 데모에서 쓰지 않는다.",
    },
    {
      name: "토큰 보안 검사",
      icon: Search,
      color: "orange",
      description: "GoPlus 공개 API로 RWA 토큰의 동결·발행 권한, Transfer Hook 여부를 확인한다. 검사 결과는 그대로 보여준다.",
    },
    {
      name: "Trust Score",
      icon: Gauge,
      color: "blue",
      description: "지갑 나이, 거래 횟수, DeFi 활동 같은 온체인 데이터를 Helius devnet RPC로 읽어 점수를 매긴다.",
    },
    {
      name: "점수 기반 구매",
      icon: Coins,
      color: "purple",
      description: "Trust Score에 따라 담보 비율·금리가 달라지는 신용 조건으로 RWA 조각을 산다. 조건은 데모용 추정치다.",
    },
  ]

  const dataSources = [
    {
      name: "Helius devnet RPC",
      role: "Solana devnet 읽기·전송",
      icon: Network,
      color: "teal",
      description: "온체인 계정·트랜잭션 조회와 데모 전송에 쓴다. 데모 환경 전용이다.",
    },
    {
      name: "GoPlus 공개 API",
      role: "토큰 보안 검사",
      icon: Shield,
      color: "orange",
      description: "Solana 전용 엔드포인트(/solana/token_security)로 토큰의 위험 요소를 확인한다. 공개 API 사용이며 제휴가 아니다.",
    },
    {
      name: "Solana Wallet Adapter",
      role: "지갑 연결",
      icon: Link2,
      color: "indigo",
      description: "Phantom·Solflare 연결 표준. 서명은 사용자 지갑에서 직접 한다.",
    },
  ]

  const colorClasses = {
    teal: "from-teal-500/20 to-teal-500/5 border-teal-500/30",
    blue: "from-blue-500/20 to-blue-500/5 border-blue-500/30",
    indigo: "from-indigo-500/20 to-indigo-500/5 border-indigo-500/30",
    purple: "from-purple-500/20 to-purple-500/5 border-purple-500/30",
    orange: "from-orange-500/20 to-orange-500/5 border-orange-500/30",
  }

  return (
    <section className="py-32 bg-gradient-to-b from-black via-slate-950 to-black relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-500/10 border border-teal-500/20 rounded-full mb-6">
            <Network className="w-4 h-4 text-teal-400" />
            <span className="text-sm font-medium text-teal-400">신뢰 레이어 — 어떻게 동작하는가</span>
          </div>

          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight">
            부산 해양 RWA를
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-400">
              사기 전에 확인한다
            </span>
          </h2>
          <p className="text-xl text-slate-400 leading-relaxed max-w-3xl mx-auto">
            지갑을 연결하고, 토큰을 검사하고, 점수를 매기고, 그 점수에 맞는 조건으로 산다.
            <br />
            <span className="text-white font-semibold">네 단계가 한 흐름</span>이다
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {steps.map((step, idx) => {
            const Icon = step.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className={`bg-gradient-to-br ${
                  colorClasses[step.color as keyof typeof colorClasses]
                } border rounded-2xl p-8 hover:scale-[1.02] transition-transform`}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-1">STEP {idx + 1}</div>
                    <h3 className="text-xl font-bold text-white mb-1">{step.name}</h3>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">{step.description}</p>
              </motion.div>
            )
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-full mb-6">
              <Shield className="w-4 h-4 text-orange-400" />
              <span className="text-sm font-medium text-orange-400">실제 사용하는 공개 인프라</span>
            </div>
            <h3 className="text-4xl md:text-5xl font-bold text-white mb-4">
              파트너십이 아니라
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-400">
                실제로 호출하는 API
              </span>
            </h3>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              아래 인프라는 제휴가 아니라 코드에서 직접 호출하는 공개 서비스다.
              <br />
              <span className="text-white font-semibold">공식 파트너십은 없다.</span>
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {dataSources.map((source, idx) => {
              const Icon = source.icon
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.1 }}
                  className={`bg-gradient-to-br ${
                    colorClasses[source.color as keyof typeof colorClasses]
                  } border rounded-2xl p-8 hover:scale-[1.02] transition-transform`}
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white mb-1">{source.name}</h4>
                      <p className="text-sm text-slate-400">{source.role}</p>
                    </div>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">{source.description}</p>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-12 text-center"
        >
          <Zap className="w-16 h-16 text-teal-400 mx-auto mb-6" />
          <h3 className="text-3xl md:text-4xl font-bold text-white mb-6">
            데모는 데모라고
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-400">
              밝히고 보여준다
            </span>
          </h3>
          <p className="text-lg text-slate-400 max-w-3xl mx-auto leading-relaxed mb-8">
            TrustFi는 아직 미완성 데모다. 수익률과 신용 조건은 추정치로 표기하고,
            <br />
            시장 규모 수치만 공개 보도에서 확인된 실제 수치로 쓴다.
          </p>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                title: "실제 데이터",
                desc: "온체인 조회, GoPlus 검사 결과, 공개 시장 규모",
                value: "검증된 출처만 표기",
              },
              {
                title: "추정치",
                desc: "개별 자산 수익률, 신용 조건",
                value: "화면에 (추정) 표기",
              },
              {
                title: "없는 것",
                desc: "공식 파트너십, 확정된 금융 상품",
                value: "주장하지 않는다",
              },
            ].map((item, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-6">
                <h4 className="font-semibold text-white text-lg mb-2">{item.title}</h4>
                <p className="text-slate-400 text-sm mb-3">{item.desc}</p>
                <div className="text-teal-400 font-medium text-sm">{item.value}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
