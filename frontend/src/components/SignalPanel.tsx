import React from "react"
import {
  ArrowTrendingUp,
  ArrowTrendingDown,
  Minus,
  ShieldAlert,
  Activity,
  TrendingUp,
  TrendingDown,
} from "lucide-react"

interface SignalPanelProps {
  result: {
    signal: "BUY" | "SELL" | "HOLD"
    strength: string
    score: number
    trend: string
    momentum: string
    trend_confidence: number
    reasons: string[]
  } | null
}

const signalConfig: Record<string, { color: string; bg: string; icon: any }> = {
  BUY: { color: "text-green-700", bg: "bg-green-50", icon: ArrowTrendingUp },
  SELL: { color: "text-red-700", bg: "bg-red-50", icon: ArrowTrendingDown },
  HOLD: { color: "text-amber-700", bg: "bg-amber-50", icon: Minus },
}

export const SignalPanel: React.FC<SignalPanelProps> = ({ result }) => {
  if (!result) return null

  const { signal, strength, score, trend, momentum, trend_confidence, reasons } = result
  const config = signalConfig[signal]

  return (
    <div className="glass-panel p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Trading Signal</h2>
          <p className="text-sm text-slate-500">Based on captured chart image analysis</p>
        </div>
        <div className={`px-4 py-2 rounded-lg font-bold text-lg ${config.bg} ${config.color} border border-opacity-50 border-current`}>
          {signal}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Strength</div>
          <div className="text-lg font-semibold text-slate-800">{strength}</div>
          <div className="w-full bg-slate-200 rounded-full h-2 mt-2 overflow-hidden">
            <div
              className={`h-full ${score >= 0 ? "bg-green-500" : "bg-red-500"}`}
              style={{ width: `${Math.abs(score)}%` }}
            />
          </div>
          <div className="text-xs text-slate-500 mt-1">Score: {score}</div>
        </div>
        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Trend</div>
          <div className="text-lg font-semibold text-slate-800 capitalize">{trend}</div>
          <div className="text-xs text-slate-500 mt-1">Confidence: {trend_confidence}%</div>
        </div>
        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Momentum</div>
          <div className="text-lg font-semibold text-slate-800 capitalize">{momentum}</div>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-sm font-medium text-slate-600 mb-3 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4" /> Why this signal?
        </h3>
        <ul className="space-y-2 text-sm text-slate-700">
          {reasons.map((reason, i) => (
            <li key={i} className="flex items-start gap-2 pl-2">
              <span className="text-slate-400">{i + 1}.</span>
              {reason}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-3 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium border border-blue-100">
          <Activity className="h-3 w-3" /> CV-based analysis
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-600 rounded text-xs font-medium border border-slate-200">
          <span className="text-red-500">⚠</span> Not financial advice
        </div>
      </div>
    </div>
  )
}