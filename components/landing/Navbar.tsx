"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Shield, Menu, X, ChevronDown, History } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import { WalletConnectButton } from "@/components/solana/WalletConnectButton"
import { NAVIGABLE_VERSIONS } from "@/data/versions"

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isVersionsOpen, setIsVersionsOpen] = useState(false)
  const versionsButtonRef = useRef<HTMLButtonElement>(null)
  const versionsMenuRef = useRef<HTMLDivElement>(null)

  // 바깥 클릭 / Escape 키로 버전 드롭다운 닫기
  useEffect(() => {
    if (!isVersionsOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (
        versionsMenuRef.current &&
        !versionsMenuRef.current.contains(event.target as Node) &&
        versionsButtonRef.current &&
        !versionsButtonRef.current.contains(event.target as Node)
      ) {
        setIsVersionsOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsVersionsOpen(false)
        versionsButtonRef.current?.focus()
      }
    }
    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [isVersionsOpen])

  const sections = [
    { id: "demo", label: "데모", labelEn: "Demo" },
    { id: "proof-of-trust", label: "Proof of Trust", labelEn: "" },
    { id: "ecosystem", label: "신뢰 레이어", labelEn: "Trust Layer" },
    { id: "technology", label: "기술 스택", labelEn: "Technology" },
    { id: "multi-layer", label: "멀티레이어", labelEn: "Multi-Layer" },
    { id: "features", label: "핵심 기능", labelEn: "Features" },
    { id: "security", label: "보안 OS", labelEn: "Security" },
    { id: "privacy", label: "프라이버시", labelEn: "Privacy" },
    { id: "partnership", label: "부산 RWA 마켓", labelEn: "Busan RWA" },
    { id: "rewards", label: "신용 조건", labelEn: "Credit Terms" },
    { id: "trust-points", label: "Trust Points", labelEn: "" },
    { id: "pools", label: "풀 라인업", labelEn: "Pools" },
    { id: "roadmap", label: "로드맵", labelEn: "Roadmap" },
  ]

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      const navbarHeight = 64 // h-16 = 64px
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset
      const offsetPosition = elementPosition - navbarHeight

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      })
      setIsMenuOpen(false)
    }
  }

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 right-0 z-50 bg-black/50 backdrop-blur-xl border-b border-slate-800/50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <Shield className="w-5 h-5 text-black" />
            </div>
            <span className="text-xl font-bold text-white">TrustFi</span>
          </Link>

          <div className="flex items-center gap-4">
            {/* 데스크톱 버전 드롭다운 */}
            <div className="relative hidden lg:block" ref={versionsMenuRef}>
              <button
                ref={versionsButtonRef}
                type="button"
                onClick={() => setIsVersionsOpen(!isVersionsOpen)}
                aria-haspopup="true"
                aria-expanded={isVersionsOpen}
                aria-label="버전 선택"
                className="flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-medium text-slate-300 hover:text-teal-400 transition-colors"
              >
                Versions
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${isVersionsOpen ? "rotate-180" : ""}`}
                />
              </button>
              {/* 데스크톱 버전 드롭다운 — 닫혀 있을 때도 DOM에 남아
                  서버 렌더 HTML에 버전 항목이 포함되도록 한다.
                  hidden 상태에서는 포커스도 받지 않는다. */}
              <div
                aria-hidden={!isVersionsOpen}
                className={`absolute right-0 top-full mt-2 w-80 rounded-xl border border-slate-800 bg-black/95 backdrop-blur-xl shadow-xl shadow-black/50 overflow-hidden ${
                  isVersionsOpen ? "" : "hidden"
                }`}
              >
                    <div className="px-4 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Versions
                    </div>
                    {NAVIGABLE_VERSIONS.map((version) => (
                      <Link
                        key={version.id}
                        href={version.url as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isVersionsOpen ? 0 : -1}
                        onClick={() => setIsVersionsOpen(false)}
                        className="flex min-h-[44px] flex-col justify-center px-4 py-2.5 hover:bg-slate-800/60 transition-colors"
                      >
                        <span className="flex items-center gap-2 text-sm font-medium text-white">
                          {version.displayName}
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              version.status === "live"
                                ? "bg-teal-500/15 text-teal-400"
                                : "bg-slate-700/60 text-slate-300"
                            }`}
                          >
                            {version.status === "live" ? "Current" : "Legacy"}
                          </span>
                        </span>
                        <span className="text-xs text-slate-400">
                          {version.subtitle}
                          {version.loginRequired && " · Vercel 로그인 필요"}
                        </span>
                      </Link>
                    ))}
                    <Link
                      href="/history"
                      tabIndex={isVersionsOpen ? 0 : -1}
                      onClick={() => setIsVersionsOpen(false)}
                      className="flex min-h-[44px] items-center gap-2 border-t border-slate-800 px-4 py-2.5 text-sm text-teal-400 hover:bg-slate-800/60 transition-colors"
                    >
                      <History className="w-4 h-4" />
                      Project Evolution — 변천사 보기
                    </Link>
              </div>
            </div>
            <div className="hidden sm:block">
              <WalletConnectButton />
            </div>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-expanded={isMenuOpen}
              aria-label="메뉴"
              className="p-2 text-white hover:text-teal-400 transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <Link href="/market">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 sm:px-6 py-2 bg-teal-500 hover:bg-teal-400 text-black font-semibold rounded-lg transition-colors text-sm sm:text-base"
              >
                마켓 (devnet)
              </motion.button>
            </Link>
            <Link href="/app">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 sm:px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors text-sm sm:text-base"
              >
                시작하기
              </motion.button>
            </Link>
          </div>
        </div>
      </div>

      {/* 접이식 메뉴 — 닫혀 있을 때도 DOM에 남아 서버 렌더 HTML에
          섹션·버전 항목이 포함되도록 한다. 닫힌 상태는 visibility:hidden이라
          키보드 포커스를 받지 않는다. */}
      <motion.div
        initial={false}
        animate={{
          opacity: isMenuOpen ? 1 : 0,
          height: isMenuOpen ? "auto" : 0,
        }}
        aria-hidden={!isMenuOpen}
        className={`bg-black/95 backdrop-blur-xl border-b border-slate-800/50 overflow-hidden ${
          isMenuOpen ? "" : "invisible"
        }`}
      >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="grid grid-cols-2 gap-2">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className="min-h-[44px] text-left px-4 py-3 rounded-lg hover:bg-slate-800/50 transition-colors group"
                  >
                    <div className="text-white font-medium group-hover:text-teal-400 transition-colors">
                      {section.label}
                    </div>
                    {section.labelEn && (
                      <div className="text-xs text-slate-500 group-hover:text-teal-500/70 transition-colors">
                        {section.labelEn}
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* 모바일 버전 메뉴 */}
              <div className="mt-4 border-t border-slate-800/70 pt-4">
                <div className="px-4 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Versions
                </div>
                {NAVIGABLE_VERSIONS.map((version) => (
                  <Link
                    key={version.id}
                    href={version.url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex min-h-[44px] flex-col justify-center px-4 py-2.5 rounded-lg hover:bg-slate-800/50 transition-colors"
                  >
                    <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-white">
                      {version.displayName}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          version.status === "live"
                            ? "bg-teal-500/15 text-teal-400"
                            : "bg-slate-700/60 text-slate-300"
                        }`}
                      >
                        {version.status === "live" ? "Current" : "Legacy"}
                      </span>
                    </span>
                    <span className="text-xs text-slate-400 break-words">
                      {version.subtitle}
                      {version.loginRequired && " · Vercel 로그인 필요"}
                    </span>
                  </Link>
                ))}
                <Link
                  href="/history"
                  tabIndex={isMenuOpen ? 0 : -1}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex min-h-[44px] items-center gap-2 px-4 py-2.5 rounded-lg text-sm text-teal-400 hover:bg-slate-800/50 transition-colors"
                >
                  <History className="w-4 h-4 shrink-0" />
                  Project Evolution — 변천사 보기
                </Link>
              </div>
            </div>
      </motion.div>
    </motion.nav>
  )
}
