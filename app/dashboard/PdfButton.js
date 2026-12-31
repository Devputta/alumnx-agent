'use client';
import { useRef } from 'react';

export default function ExportMenu() {
  const menu = useRef(null);
  const close = () => menu.current.removeAttribute('open');
  return (
    <details className="menu" ref={menu} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}>
      <summary className="back">Export ▾</summary>
      <div>
        <button onClick={() => { close(); window.print(); }}>Report as PDF</button>
        <a href="/dashboard/export" download onClick={close}>Data as CSV</a>
      </div>
    </details>
  );
}
