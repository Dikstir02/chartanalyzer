import React, { useState, useCallback } from "react"
import { CameraCapture } from "./components/CameraCapture"
import { SignalPanel } from "./components/SignalPanel"
import { ChartAnalysis } from "./components/ChartAnalysis"
import { analyzeChart, healthCheck } from "./services/api"

export default function App() {
  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null)
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null)

  const checkBackend = useCallback(async () => {
    try {
      await healthCheck()
      setBackendConnected(true)
    } catch {
      setBackendConnected(false)
    }
  }, [])

  const handleCaptured = useCallback(
    async (blob: Blob) => {
      setIsAnalyzing(true)
      setAnalysisResult(null)

      const file = new File([blob], "chart-capture.jpg", { type: "image/jpeg" })

      try {
        const result = await analyzeChart(file)
        const url = URL.createObjectURL(blob)
        setCapturedImageUrl(url)
        setAnalysisResult(result)
      } catch (err) {
        console.error(err)
        alert(`Analysis failed: ${err instanceof Error ? err.message : String(err)}`)
      } finally {
        setIsAnalyzing(false)
      }
    },
    [],
  )

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <span className="text-xl font-bold text-slate-800">ChartAnalyzer</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs border border-slate-200">
              <span className={`w-2 h-2 rounded-full ${backendConnected === true ? "bg-green-500" : backendConnected === false ? "bg-red-500" : "bg-amber-500"} animate-pulse`} />
              {backendConnected === true ? "Backend connected" : backendConnected === false ? "Backend offline" : "Connecting..."}
            </div>
            <button
              onClick={checkBackend}
              className="text-xs text-slate-500 hover:text-slate-700 underline"
            >
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left column: Camera + Chart preview */}
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-panel p-5">
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Camera Capture
              </h3>
              <CameraCapture onCaptured={handleCaptured} isAnalyzing={isAnalyzing} />
            </div>

            {capturedImageUrl && (
              <div className="glass-panel p-5">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Captured Chart</h3>
                <ChartAnalysis imageUrl={capturedImageUrl} />
              </div>
            )}
          </div>

          {/* Right column: Signal panel */}
          <div className="lg:col-span-5 space-y-6">
            <SignalPanel result={analysisResult} />

            {!analysisResult && (
              <div className="glass-panel p-8 text-center">
                <svg className="mx-auto h-12 w-12 text-slate-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">No analysis yet</h3>
                <p className="text-sm text-slate-500">Capture a chart image to get a buy/sell/hold signal.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}