// PATCHED (Phase 8, 2026-11-30): real-money movement disabled in this
// historical restoration. The original component broadcast a real EVM
// transaction via wagmi useSendTransaction. This build only simulates the
// execution and shows a demo receipt: no wallet signing request, no
// broadcast, no funds move. (This component is currently not imported by any
// page — dead code kept for the historical record — but it must not be
// re-enableable into a live broadcast.)
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

export default function SendTransaction() {
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [demoHash, setDemoHash] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSend = async () => {
    if (!to || !amount) return;

    // Demo simulation only — no broadcast.
    setIsSimulating(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    const hash = `0xdemo${Array.from({ length: 60 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('')}`;
    setDemoHash(hash);
    setIsSimulating(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 max-w-md">
      <h3 className="text-xl font-bold text-gray-900 mb-4">
        Send Transaction
      </h3>

      {/* PATCHED (Phase 8): Demo Mode Indicator — no real funds move. */}
      <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">
        DEMO — 시뮬레이션 전용: 실제 자금이 이동하지 않으며, 지갑 서명 요청도 보내지 않습니다.
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recipient Address
          </label>
          <input
            type="text"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="0x..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount (ETH)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.001"
            step="0.001"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSend}
          disabled={isSimulating || !to || !amount}
          className="w-full py-3 bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSimulating ? 'Simulating...' : 'Send (Demo)'}
        </motion.button>

        {demoHash && (
          <div className="text-sm">
            <div className="text-gray-600">Demo Hash (시뮬레이션):</div>
            <div className="font-mono text-xs text-teal-600 break-all">
              {demoHash}
            </div>
          </div>
        )}

        {demoHash && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700">
            ✅ Demo transaction simulated — no funds moved.
          </div>
        )}
      </div>
    </div>
  );
}
