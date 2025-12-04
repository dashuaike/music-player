"use client";

import { useEffect, useRef } from "react";

interface VisualizerProps {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
}

export function Visualizer({ analyser, isPlaying }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    if (!canvasRef.current || !analyser) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size to match display size
    const resizeCanvas = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!isPlaying) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Draw a flat line or idle state
        ctx.beginPath();
        ctx.strokeStyle = "#4ade80"; // Green pixel color
        ctx.lineWidth = 4;
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
        return;
      }

      animationRef.current = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      // Pixel style: disable anti-aliasing
      ctx.imageSmoothingEnabled = false;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i]; // Scale if needed

        // Use pixel colors (green/black theme or variable)
        // Simple gradient or solid color
        const r = barHeight + (25 * (i / bufferLength));
        const g = 250 * (i / bufferLength);
        const b = 50;

        // ctx.fillStyle = `rgb(${r},${g},${b})`;
        // Pixel art style: Solid green blocks
        ctx.fillStyle = `rgb(74, 222, 128)`; // Tailwind green-400

        // Draw quantized bars (blocks)
        const quantizedHeight = Math.floor((barHeight / 255) * canvas.height / 10) * 10;

        ctx.fillRect(x, canvas.height - quantizedHeight, barWidth, quantizedHeight);

        x += barWidth + 2; // Gap
      }
    };

    if (isPlaying) {
      draw();
    } else {
      cancelAnimationFrame(animationRef.current);
      // Draw initial state
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.beginPath();
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 4;
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    }

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationRef.current);
    };
  }, [analyser, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-32 bg-black border-4 border-gray-700 rounded-sm pixel-canvas"
    />
  );
}

