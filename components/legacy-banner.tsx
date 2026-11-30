// PATCHED (restoration layer, 2026-11-30): minimal Historical Navigation Layer.
// Not part of the original TrustFi v1 (Oct 2025) design. A thin fixed bar that
// marks this deployment as a historical prototype and links back to the current
// product. It does not touch any original component or page.
export default function LegacyBanner() {
  return (
    <div className="fixed bottom-0 inset-x-0 z-[100] bg-black/95 border-t border-teal-500/40">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-[12px] leading-5 text-slate-300">
        <span className="font-semibold text-teal-400">Historical Prototype</span>
        <span>TrustFi v1 · Oct 2025 · Demo only, not the current product.</span>
        <a
          href="https://trust-port.vercel.app/"
          className="font-semibold text-teal-400 underline underline-offset-2 hover:text-teal-300"
        >
          Back to TrustFi v2 →
        </a>
        <a
          href="https://trust-port-git-legacy-trustport-sapgun-s-projects.vercel.app/"
          className="font-semibold text-teal-400 underline underline-offset-2 hover:text-teal-300"
        >
          TrustPort — The Origin →
        </a>
      </div>
    </div>
  )
}
