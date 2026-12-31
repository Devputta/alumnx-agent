'use client';
import { useEffect, useRef } from 'react';

export default function PdfView({ url }) {
  const box = useRef(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
        const pdf = await pdfjs.getDocument({ url }).promise;
        const pages = [];
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n);
          const viewport = page.getViewport({ scale: 2 });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport }).promise;
          pages.push(canvas);
        }
        if (!cancelled) box.current.replaceChildren(...pages);
      } catch (e) {
        console.error(e);
        if (!cancelled) box.current.textContent = 'Could not show this PDF. Use Download instead.';
      }
    })();
    return () => { cancelled = true; };
  }, [url]);
  return <div className="pages" ref={box}>Loading…</div>;
}
