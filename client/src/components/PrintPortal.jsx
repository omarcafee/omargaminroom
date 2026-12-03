import React from 'react';
import { createPortal } from 'react-dom';

export function getSafePageWidthMm(paperWidth) {
  const w = Number(paperWidth);
  if (w === 40) return 38;
  if (w === 57) return 48;
  return 72; // 80mm thermal printers (e.g., U.POS UP300) have a 72mm printable head width
}

/**
 * Renders printable content directly under document.body so modal overlays,
 * transforms, scroll containers, and app layout cannot clip or offset print output.
 */
export default function PrintPortal({ paperWidth = 80, children }) {
  if (typeof document === 'undefined') return null;

  const pageWidthMm = getSafePageWidthMm(paperWidth);

  return createPortal(
    <div className="print-only-portal">
      <style>{`
        @media print {
          @page {
            size: ${pageWidthMm}mm auto;
            margin: 0;
          }
        }
      `}</style>
      {children}
    </div>,
    document.body
  );
}
