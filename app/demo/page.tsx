import DemoContainer from "@/components/demo/DemoContainer"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function DemoPage() {
  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold text-base">뒤로가기</span>
        </Link>
      </div>
      {/* </CHANGE> */}

      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
          TrustFi 6-Layer Security OS - Interactive Demo
        </h1>
        <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
          다양한 트랜잭션 시나리오를 선택하고 TrustFi의 다층 보안 시스템이 어떻게 실시간으로 위협을 탐지하고 방어하는지
          직접 체험해보세요.
        </p>
        <div className="mt-4 mx-auto max-w-2xl rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
          고정된 예시 데이터입니다. 아래 6개 시나리오의 위험 점수(12/18/75/99/88/35)는
          미리 정해진 값이며, 실제 검증 로직이 아닙니다. 실제 온체인 구매와 실시간
          검사는{" "}
          <Link href="/market" className="font-semibold underline">
            부산 RWA 마켓
          </Link>
          에서 할 수 있습니다.
        </div>
      </header>
      <main>
        <DemoContainer />
      </main>
    </div>
  )
}
