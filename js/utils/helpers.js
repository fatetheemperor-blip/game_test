/** ฟังก์ชันช่วยทั่วไปที่ใช้ร่วมกันทั้งเกม */

/** สลับลำดับอาร์เรย์แบบสุ่ม (Fisher-Yates) คืนอาร์เรย์ใหม่ */
export function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** แสดงจำนวนเงินเช่น ฿1,500 */
export function formatMoney(n) {
  return '฿' + Math.round(Number(n) || 0).toLocaleString('en-US');
}

/** หมุนลูกเต๋า 3 มิติให้หงายหน้าที่ต้องการ (CSS อ่านจาก data-face) */
export function setDice3DFace(n) {
  const cube = document.getElementById('dice-cube');
  if (cube) cube.dataset.face = String(n);
}

/** escape ข้อความจากผู้เล่น (ชื่อ ฯลฯ) ก่อนใส่ลง innerHTML กัน XSS */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

export const $ = (id) => document.getElementById(id);

/** แสดง/ซ่อน element ด้วยคลาส hidden ของ Tailwind */
export function toggle(el, visible) {
  if (el) el.classList.toggle('hidden', !visible);
}

/**
 * SVG ของตัวละครถูกวาดซ้ำหลายที่ในหน้าเดียว (ล็อบบี้ ตลาด ฯลฯ) จึงต้องทำ id ของ gradient ให้ไม่ซ้ำ
 * ไม่เช่นนั้นถ้าชุดแรกอยู่ในส่วนที่ถูกซ่อน (display:none) ชุดอื่นจะไม่แสดงสีพื้นหลัง
 */
let svgSeq = 0;
export function uniqueSvg(svg) {
  const n = ++svgSeq;
  return String(svg || '')
    .replace(/\bid="([^"]+)"/g, (m, id) => `id="${id}-${n}"`)
    .replace(/url\(#([^)]+)\)/g, (m, id) => `url(#${id}-${n})`);
}
