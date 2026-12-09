"use client";
import { useEffect, useRef } from "react";

const W = 800;
const H = 500; // 16:10, same as the public project cards

/**
 * Shows a picked cover image before upload.
 *
 * The file is decoded with createImageBitmap and painted on a canvas, so no
 * user-controlled URL (blob: or data:) is ever written into the DOM. That keeps
 * the DOM-XSS sink out of the picture entirely and avoids leaking object URLs.
 */
export function CoverPreview({ file, existingSrc }: { file: File | null; existingSrc: string | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    let bitmap: ImageBitmap | null = null;
    createImageBitmap(file)
      .then((bmp) => {
        bitmap = bmp;
        const ctx = canvasRef.current?.getContext("2d");
        if (cancelled || !ctx) return;
        // object-fit: cover, anchored to the top (screenshots look best that way)
        const scale = Math.max(W / bmp.width, H / bmp.height);
        const dw = bmp.width * scale;
        const dh = bmp.height * scale;
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(bmp, (W - dw) / 2, 0, dw, dh);
      })
      .catch(() => {
        // Not a decodable image: leave the canvas empty. The server validates the upload anyway.
      });
    return () => {
      cancelled = true;
      bitmap?.close();
    };
  }, [file]);

  const className = "mt-3 aspect-[16/10] w-full max-w-md rounded-xl border border-line object-cover object-top";

  if (file) {
    return <canvas ref={canvasRef} width={W} height={H} role="img" aria-label="Cover preview" className={className} />;
  }
  if (existingSrc) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={existingSrc} alt="Cover preview" className={className} />;
  }
  return null;
}
