"""
Chart Analyzer - Computer Vision Engine

Analyzes captured chart images and produces Buy / Sell / Hold signals
using OpenCV-based pattern detection:

  * Trend detection        -> Hough transform for diagonal trend lines
  * Support / Resistance   -> Horizontal projection for price levels
  * Candlestick structure  -> Contour analysis for body/wick shapes
  * Signal synthesis       -> Weighted confluence score

NOTE: This is a rule-based CV prototype. For production-grade accuracy,
replace / augment with a vision-language model (GPT-4o, Claude 3.5 Vision, etc.)
via the /analyze endpoint.
"""

from __future__ import annotations

import cv2
import numpy as np
from typing import Dict, List, Tuple


def _resize_for_analysis(image: np.ndarray, max_dim: int = 1200) -> np.ndarray:
    h, w = image.shape[:2]
    scale = min(1.0, max_dim / max(h, w))
    if scale < 1.0:
        return cv2.resize(image, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    return image


# ---------------------------------------------------------------------------
# Trend detection (Hough line transform)
# ---------------------------------------------------------------------------

def _detect_trend_lines(gray: np.ndarray) -> Dict:
    edges = cv2.Canny(gray, 50, 150, apertureSize=3)
    lines = cv2.HoughLinesP(edges, 1, np.pi / 180, threshold=60, minLineLength=60, maxLineGap=10)

    up_lines: List[float] = []
    down_lines: List[float] = []
    horizontal_lines: List[float] = []

    if lines is not None:
        for l in lines[:, 0, :]:
            x1, y1, x2, y2 = l
            dx = x2 - x1
            dy = y2 - y1
            if abs(dx) < 5:
                continue
            slope = dy / dx
            angle = np.degrees(np.arctan2(dy, dx))

            if abs(angle) < 12:
                horizontal_lines.append(angle)
            elif slope < -0.15:
                up_lines.append(slope)
            elif slope > 0.15:
                down_lines.append(slope)

    up_strength = len(up_lines)
    down_strength = len(down_lines)
    horiz_strength = len(horizontal_lines)

    if up_strength > down_strength and up_strength > horiz_strength:
        trend = "uptrend"
    elif down_strength > up_strength and down_strength > horiz_strength:
        trend = "downtrend"
    else:
        trend = "sideways"

    return {
        "trend": trend,
        "up_lines": up_strength,
        "down_lines": down_strength,
        "horizontal_lines": horiz_strength,
        "confidence": min(100, (up_strength + down_strength + horiz_strength) * 10),
    }


# ---------------------------------------------------------------------------
# Support / Resistance (horizontal projection)
# ---------------------------------------------------------------------------

def _detect_support_resistance(gray: np.ndarray) -> Dict:
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    projection = np.sum(thresh, axis=1)

    peaks: List[int] = []
    for i in range(1, len(projection) - 1):
        if projection[i] > projection[i - 1] and projection[i] > projection[i + 1]:
            if projection[i] > np.max(projection) * 0.3:
                peaks.append(i)

    zones: List[Dict] = []
    if peaks:
        current_cluster = [peaks[0]]
        for p in peaks[1:]:
            if p - current_cluster[-1] < 15:
                current_cluster.append(p)
            else:
                zones.append({"y": int(np.mean(current_cluster)), "strength": len(current_cluster)})
                current_cluster = [p]
        zones.append({"y": int(np.mean(current_cluster)), "strength": len(current_cluster)})

    zones.sort(key=lambda z: z["strength"], reverse=True)
    top_zones = zones[:5]

    return {
        "zones": top_zones,
        "count": len(top_zones),
    }


# ---------------------------------------------------------------------------
# Candlestick structure (basic contour analysis)
# ---------------------------------------------------------------------------

def _detect_candlestick_patterns(gray: np.ndarray) -> Dict:
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    candles = []
    for c in contours:
        x, y, w, h = cv2.boundingRect(c)
        area = cv2.contourArea(c)
        if w < 8 or h < 8 or area < 30:
            continue
        aspect = h / w if w > 0 else 0
        if 0.5 < aspect < 15 and 100 < area < 5000:
            candles.append({"x": x, "y": y, "w": w, "h": h, "area": area})

    candles.sort(key=lambda c: c["x"])

    recent = candles[-3:] if len(candles) >= 3 else candles
    momentum = "neutral"
    if len(recent) >= 2:
        first_y = recent[0]["y"] + recent[0]["h"] / 2
        last_y = recent[-1]["y"] + recent[-1]["h"] / 2
        if last_y < first_y - 5:
            momentum = "bullish"
        elif last_y > first_y + 5:
            momentum = "bearish"

    return {
        "candle_count": len(candles),
        "recent_momentum": momentum,
    }


# ---------------------------------------------------------------------------
# Main analysis entry point
# ---------------------------------------------------------------------------

def analyze_chart_image(image: np.ndarray) -> Dict:
    cv_image = _resize_for_analysis(image)
    gray = cv2.cvtColor(cv_image, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (5, 5), 0)

    trend_info = _detect_trend_lines(gray)
    sr_info = _detect_support_resistance(gray)
    candle_info = _detect_candlestick_patterns(gray)

    score = 0
    reasons: List[str] = []

    trend = trend_info["trend"]
    if trend == "uptrend":
        score += 30
        reasons.append("Uptrend detected (rising trend lines)")
    elif trend == "downtrend":
        score -= 30
        reasons.append("Downtrend detected (falling trend lines)")
    else:
        reasons.append("Sideways / consolidation")

    momentum = candle_info["recent_momentum"]
    if momentum == "bullish":
        score += 25
        reasons.append("Recent candles show bullish momentum")
    elif momentum == "bearish":
        score -= 25
        reasons.append("Recent candles show bearish momentum")
    else:
        reasons.append("Candle momentum is neutral")

    sr_count = sr_info["count"]
    if sr_count >= 3:
        score += 10
        reasons.append(f"{sr_count} support/resistance zones identified")

    conf = trend_info["confidence"]
    score = int(score * (conf / 100.0))
    score = max(-100, min(100, score))

    if score >= 40:
        signal = "BUY"
        strength = "Strong" if score >= 70 else "Moderate"
    elif score <= -40:
        signal = "SELL"
        strength = "Strong" if score <= -70 else "Moderate"
    else:
        signal = "HOLD"
        strength = "Neutral"

    return {
        "signal": signal,
        "strength": strength,
        "score": score,
        "trend": trend,
        "momentum": momentum,
        "trend_confidence": conf,
        "support_resistance_zones": sr_info["zones"],
        "sr_count": sr_info["count"],
        "candle_count": candle_info["candle_count"],
        "reasons": reasons,
        "image_size": {"width": int(image.shape[1]), "height": int(image.shape[0])},
    }