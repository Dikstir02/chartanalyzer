import React from "react"
import { Image as ImageIcon, ImageMinus, RotateCcw } from "lucide-react"

interface ChartAnalysisProps {
  imageUrl: string | null
}

export const ChartAnalysis: React.FC<ChartAnalysisProps> = ({ imageUrl }) => {
  if (!imageUrl) {
    return (
      <div className="glass-panel p-12 text-center flex flex-col items-center justify-center h-full">
        <ImageMinus className="h-12 w-12 text-slate-300 mb-3" />
        <p className="text-slate-500">No chart captured yet</p>
        <p className="text-xs text-slate-400 mt-1">Use the camera to capture a trading chart</p>
      </div>
    )
  }

  return (
    <div className="relative rounded-lg overflow-hidden shadow-lg border border-slate-200 bg-slate-100 aspect-video min-h-[400px]">
      <img
        src={imageUrl}
        alt="Captured chart"
        className="w-full h-full object-contain bg-white"
      />
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button className="p-2 bg-black/60 text-white rounded hover:bg-black/80 transition">
          <RotateCcw className="h-4 w-4" />
        </button>
        <button className="p-2 bg-black/60 text-white rounded hover:bg-black/80 transition">
          <ImageMinus className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}