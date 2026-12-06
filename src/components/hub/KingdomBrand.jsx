import React, { useEffect, useState } from "react";

const SOURCE =
  "https://media.base44.com/images/public/6ac40db708d83e8619ab9efd/cc0d210fc_social-kingdom-wordmark.jpg";

/* The wordmark artwork arrives on a white rectangular backdrop. It is trimmed
   once, in the browser, down to the exact bounds of the crown and the letters,
   with every white pixel made transparent — so the logo can sit anywhere over
   the header without ever covering the avatar, the name or the verified seal. */
let trimmed = null;
let pending = null;

function trimWordmark() {
  if (trimmed) return Promise.resolve(trimmed);
  if (pending) return pending;
  pending = new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const { width, height } = canvas;
        const data = ctx.getImageData(0, 0, width, height);
        const px = data.data;
        let minX = width;
        let minY = height;
        let maxX = -1;
        let maxY = -1;
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            if (px[i] > 240 && px[i + 1] > 240 && px[i + 2] > 240) {
              px[i + 3] = 0;
              continue;
            }
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
        ctx.putImageData(data, 0, 0);
        const out = document.createElement("canvas");
        out.width = Math.max(1, maxX - minX + 1);
        out.height = Math.max(1, maxY - minY + 1);
        out.getContext("2d").drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
        trimmed = { url: out.toDataURL("image/png"), ratio: out.width / out.height };
        resolve(trimmed);
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = reject;
    img.src = SOURCE;
  });
  return pending;
}

export default function KingdomBrand() {
  const [art, setArt] = useState(trimmed);

  useEffect(() => {
    let active = true;
    trimWordmark()
      .then((result) => active && setArt(result))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <h1 className="kingdom-brand">
      <img
        src={art ? art.url : SOURCE}
        alt="Social Kingdom"
        className="kingdom-brand-art"
        style={art ? { aspectRatio: art.ratio } : undefined}
      />
    </h1>
  );
}