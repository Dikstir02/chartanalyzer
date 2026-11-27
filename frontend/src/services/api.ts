export interface ChartAnalysisResult {
  signal: "BUY" | "SELL" | "HOLD"
  strength: "Strong" | "Moderate" | "Neutral"
  score: number
  trend: "uptrend" | "downtrend" | "sideways"
  momentum: "bullish" | "bearish" | "neutral"
  trend_confidence: number
  support_resistance_zones: Array<{ y: number; strength: number }>
  sr_count: number
  candle_count: number
  reasons: string[]
  image_size: { width: number; height: number }
}

const API_BASE = import.meta.env.VITE_API_BASE ?? "/api"

export async function analyzeChart(imageFile: File): Promise<ChartAnalysisResult> {
  const formData = new FormData()
  formData.append("file", imageFile)

  const response = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error")
    throw new Error(`Analysis failed (${response.status}): ${errorText}`)
  }

  return response.json()
}

export async function healthCheck(): Promise<{ status: string }> {
  const response = await fetch(`${API_BASE}/health`)
  if (!response.ok) throw new Error("Backend health check failed")
  return response.json()
}