"use client";

import React, { useEffect, useRef, useState } from "react";
import { EyeOff, ImagePlus, ShieldCheck, Trash2 } from "lucide-react";

interface ScreenshotUploaderProps {
  onImageChange: (
    imageBase64: string | null,
    mimeType: string | null,
    extractedText: string
  ) => void;
  extractedText: string;
  onExtractedTextChange: (text: string) => void;
}

export default function ScreenshotUploader({
  onImageChange,
  extractedText,
  onExtractedTextChange,
}: ScreenshotUploaderProps) {
  const [rawDataUrl, setRawDataUrl] = useState<string | null>(null);
  const [maskTopBar, setMaskTopBar] = useState(true);
  const [blurBoxes, setBlurBoxes] = useState<
    Array<{ x: number; y: number; w: number; h: number }>
  >([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function renderMaskedCanvas(
    img: HTMLImageElement,
    topBar: boolean,
    boxes: Array<{ x: number; y: number; w: number; h: number }>
  ) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const maxWidth = 720;
    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#0F172A";
    if (topBar) {
      // Masks typical top chat header bar containing contact name, DP, and phone number
      const headerHeight = Math.round(canvas.height * 0.12);
      ctx.fillRect(0, 0, canvas.width, headerHeight);
      ctx.fillStyle = "#94A3B8";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText("Header Auto-Masked for Privacy", 14, Math.max(18, headerHeight / 2 + 4));
      ctx.fillStyle = "#0F172A";
    }

    for (const box of boxes) {
      ctx.fillRect(box.x, box.y, box.w, box.h);
    }

    const dataUrl = canvas.toDataURL("image/png");
    const base64 = dataUrl.split(",")[1] ?? null;
    onImageChange(base64, "image/png", extractedText);
  }

  useEffect(() => {
    if (!rawDataUrl) return;
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      renderMaskedCanvas(img, maskTopBar, blurBoxes);
    };
    img.src = rawDataUrl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawDataUrl, maskTopBar, blurBoxes]);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      setUploadError("Please select a PNG, JPG, or WEBP screenshot.");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setUploadError("Screenshot exceeds 6MB. Please crop or choose a smaller image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setBlurBoxes([]);
      setRawDataUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    dragStartRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (!canvas || !start) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const endX = (e.clientX - rect.left) * scaleX;
    const endY = (e.clientY - rect.top) * scaleY;

    const w = Math.abs(endX - start.x);
    const h = Math.abs(endY - start.y);
    if (w < 8 || h < 8) return;

    setBlurBoxes((prev) => [
      ...prev,
      {
        x: Math.min(start.x, endX),
        y: Math.min(start.y, endY),
        w,
        h,
      },
    ]);
  }

  function removeScreenshot() {
    setRawDataUrl(null);
    setBlurBoxes([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onImageChange(null, null, extractedText);
  }

  return (
    <div className="rounded-[18px] border-[1.5px] border-[#14281D]/15 bg-[#FFF8EC] p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#8C5A3C]">
            Chat Screenshot or Line (Optional)
          </h3>
          <p className="text-[11px] text-[#14281D]/70">
            Contact bar auto-masks locally; drag on image to redact more.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileSelect}
          className="hidden"
          id="screenshot-upload-input"
        />
        {!rawDataUrl && (
          <label
            htmlFor="screenshot-upload-input"
            className="ripen-btn cursor-pointer inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#14281D]/20 bg-white px-3 py-1.5 text-xs font-bold text-[#14281D] hover:border-[#14281D] shrink-0"
          >
            <ImagePlus className="h-3.5 w-3.5 text-[#8C5A3C]" />
            <span>Upload Image</span>
          </label>
        )}
      </div>

      {rawDataUrl && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-[#14281D]/15 px-3 py-1.5">
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#14281D] cursor-pointer">
              <input
                type="checkbox"
                checked={maskTopBar}
                onChange={(e) => setMaskTopBar(e.target.checked)}
                className="rounded border-[#14281D]/30 accent-[#14281D]"
              />
              <ShieldCheck className="h-3.5 w-3.5 text-[#14281D]" />
              <span>Mask contact header</span>
            </label>

            <div className="flex items-center gap-2">
              {blurBoxes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBlurBoxes([])}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8C5A3C] hover:text-[#14281D]"
                >
                  <EyeOff className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              )}
              <button
                type="button"
                onClick={removeScreenshot}
                className="inline-flex items-center gap-1 rounded-full bg-[#14281D] px-2.5 py-0.5 text-[11px] font-bold text-[#FFF8EC]"
              >
                <Trash2 className="h-3 w-3" />
                <span>Remove</span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#14281D]/15 bg-white">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              className="mx-auto max-h-52 w-auto cursor-crosshair touch-none"
            />
          </div>
        </div>
      )}

      {uploadError && (
        <p className="text-xs font-semibold text-[#F4502E]">{uploadError}</p>
      )}

      <input
        type="text"
        value={extractedText}
        onChange={(e) => onExtractedTextChange(e.target.value)}
        placeholder="Or paste the exact message line (e.g., Partner: haan dekh lunga)"
        className="w-full rounded-xl border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-2 text-xs sm:text-sm text-[#14281D] placeholder:text-[#14281D]/45 focus:border-[#14281D] focus:outline-none"
      />
    </div>
  );
}
