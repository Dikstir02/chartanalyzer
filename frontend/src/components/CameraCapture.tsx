import React, { useRef, useState, useCallback, useEffect } from "react"
import { Camera, Photo, Image as ImageIcon, X, CheckCircle2, AlertCircle } from "lucide-react"

interface CameraCaptureProps {
  onCaptured: (blob: Blob) => void
  isAnalyzing: boolean
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCaptured, isAnalyzing }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [isCameraOn, setIsCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null)

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setIsCameraOn(true)
    } catch (err) {
      console.error("Camera access error:", err)
      setCameraError(
        "Unable to access camera. Please allow camera permissions or upload an image instead.",
      )
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsCameraOn(false)
    setCapturedPhoto(null)
  }, [])

  useEffect(() => {
    return () => stopCamera()
  }, [stopCamera])

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.drawImage(video, 0, 0)
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob)
          setCapturedPhoto(url)
        }
      },
      "image/jpeg",
      0.92,
    )
  }, [])

  const retake = useCallback(() => {
    setCapturedPhoto(null)
  }, [])

  const submitPhoto = useCallback(() => {
    if (!capturedPhoto) return
    fetch(capturedPhoto)
      .then((res) => res.blob())
      .then((blob) => {
        onCaptured(blob)
        setCapturedPhoto(null)
      })
  }, [capturedPhoto, onCaptured])

  if (cameraError) {
    return (
      <div className="glass-panel p-6 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-3" />
        <h3 className="text-lg font-semibold text-red-700 mb-2">Camera access denied</h3>
        <p className="text-sm text-red-600 mb-4">{cameraError}</p>
        <button
          onClick={startCamera}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          Try again
        </button>
      </div>
    )
  }

  if (capturedPhoto) {
    return (
      <div className="relative flex flex-col items-center gap-4">
        <div className="relative rounded-lg overflow-hidden shadow-lg border border-slate-200">
          <img src={capturedPhoto} alt="Captured chart" className="block max-w-md max-h-[600px]" />
        </div>
        <div className="flex gap-3">
          <button onClick={retake} className="px-5 py-2 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 transition flex items-center gap-2">
            <X className="h-4 w-4" /> Retake
          </button>
          <button
            onClick={submitPhoto}
            disabled={isAnalyzing}
            className="px-5 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 transition flex items-center gap-2"
          >
            <CheckCircle2 className="h-4 w-4" /> Analyze Chart
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative rounded-lg overflow-hidden shadow-lg border border-slate-200 bg-slate-100 aspect-video min-h-[400px]">
      {!isCameraOn && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
          <Camera className="h-16 w-16 mb-3" />
          <p>Camera is off</p>
          <button
            onClick={startCamera}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Turn on camera
          </button>
        </div>
      )}
      {isCameraOn && (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
            style={{ transform: "scaleX(-1)" }}
          />
          <canvas ref={canvasRef} className="hidden" />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative">
              <div className="absolute inset-0 border-2 border-white/80 rounded-lg animate-pulse" />
              <div className="absolute inset-0 border border-white/40 rounded-lg" />
            </div>
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            <button
              onClick={stopCamera}
              className="px-4 py-2 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 transition"
            >
              <ImageIcon className="h-4 w-4 mr-2" /> Upload instead
            </button>
            <button
              onClick={capturePhoto}
              className="px-6 py-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition shadow-lg ring-4 ring-red-200"
            >
              <span className="sr-only">Capture photo</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}