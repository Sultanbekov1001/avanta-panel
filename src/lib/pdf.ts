// PDF brauzerning o'zida yasaladi (serverga hech narsa yuborilmaydi). 1 mm = 72/25.4 pt.
import { LineCapStyle, LineJoinStyle, PDFDocument, rgb, setLineJoin, type PDFFont, type PDFPage, type RGB } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { fontBytes, measure, type FontKey } from './fonts';
import { ICONS, ICON_STROKE } from './icons';
import type { Prim } from './label';
import type { Sheet } from './sheets';

const MM = 72 / 25.4;

function hex(c: string): RGB {
  const n = parseInt(c.replace('#', ''), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function draw(page: PDFPage, H: number, p: Prim, fonts: Record<FontKey, PDFFont>): void {
  const Y = (y: number) => (H - y) * MM;
  switch (p.t) {
    case 'rect':
      page.drawRectangle({
        x: p.x * MM, y: Y(p.y + p.h), width: p.w * MM, height: p.h * MM,
        color: p.fill ? hex(p.fill) : undefined,
        borderColor: p.stroke ? hex(p.stroke) : undefined,
        borderWidth: p.stroke ? (p.sw ?? 0.2) * MM : 0,
      });
      return;
    case 'text': {
      const w = measure(p.font, p.s, p.size);
      const x = p.anchor === 'middle' ? p.x - w / 2 : p.anchor === 'end' ? p.x - w : p.x;
      page.drawText(p.s, { x: x * MM, y: Y(p.y), size: p.size * MM, font: fonts[p.font], color: hex(p.fill) });
      return;
    }
    case 'line':
      page.drawLine({
        start: { x: p.x1 * MM, y: Y(p.y1) }, end: { x: p.x2 * MM, y: Y(p.y2) },
        thickness: p.sw * MM, color: hex(p.stroke), dashArray: p.dash?.map(d => d * MM),
      });
      return;
    case 'poly': {
      const d = p.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
      page.drawSvgPath(d, { x: 0, y: H * MM, scale: MM, borderColor: hex(p.stroke), borderWidth: p.sw });
      return;
    }
    case 'icon': {
      const parts = ICONS[p.name];
      if (!parts) return;
      const s = (p.size / 24) * MM;
      for (const part of parts) {
        page.drawSvgPath(part.d, {
          x: p.x * MM, y: Y(p.y), scale: s,
          borderColor: hex(p.color), borderWidth: ICON_STROKE, borderLineCap: LineCapStyle.Round,
          color: part.fill ? hex(p.color) : undefined,
          borderDashArray: part.dash ? [2.2, 2.4] : undefined,
        });
      }
    }
  }
}

export async function makePdf(sheets: Sheet[], title: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(title);
  doc.setCreator('Avanta · Shchit konstruktori');
  doc.setProducer('Avanta');
  const fonts = {
    label: await doc.embedFont(fontBytes('label'), { subset: true }),
    labelM: await doc.embedFont(fontBytes('labelM'), { subset: true }),
    mono: await doc.embedFont(fontBytes('mono'), { subset: true }),
  } as Record<FontKey, PDFFont>;
  for (const sh of sheets) {
    const page = doc.addPage([sh.w * MM, sh.h * MM]);
    page.pushOperators(setLineJoin(LineJoinStyle.Round));
    for (const p of sh.prims) draw(page, sh.h, p, fonts);
  }
  return doc.save();
}

export function downloadPdf(bytes: Uint8Array, name: string): void {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
