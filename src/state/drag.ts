// Sudrab qo'yish: katalogdan yangi qurilma yoki shchitdagi qurilmani ko'chirish.
import type { PointerEvent as RPE } from 'react';
import { create } from 'zustand';
import { useApp } from './store';

export type Target = { row: number; index: number };
export type Payload = { kind: 'new'; deviceId: string } | { kind: 'move'; id: string };

interface DragState { active: boolean; payload: Payload | null; x: number; y: number; target: Target | null }
export const useDrag = create<DragState>(() => ({ active: false, payload: null, x: 0, y: 0, target: null }));

let hit: ((x: number, y: number) => Target | null) | null = null;
export const setHitTest = (fn: typeof hit) => { hit = fn; };

export function startDrag(payload: Payload, e: RPE, onClick: () => void): void {
  if (e.button !== 0) return;
  const sx = e.clientX, sy = e.clientY;
  let moved = false;
  const move = (ev: PointerEvent) => {
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
    moved = true;
    useDrag.setState({ active: true, payload, x: ev.clientX, y: ev.clientY, target: hit?.(ev.clientX, ev.clientY) ?? null });
  };
  const end = (ok: boolean) => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
    const t = useDrag.getState().target;
    useDrag.setState({ active: false, payload: null, target: null });
    if (!ok) return;
    if (!moved) { onClick(); return; }
    if (!t) return;
    const app = useApp.getState();
    if (payload.kind === 'new') app.addDevice(payload.deviceId, t);
    else app.moveItem(payload.id, t.row, t.index);
  };
  const up = () => end(true);
  const cancel = () => end(false);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', cancel);
}
