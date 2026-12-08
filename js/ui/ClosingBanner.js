import { BaseView } from './BaseView.js';
import { $, toggle } from '../utils/helpers.js';

const TICK_MS = 200;      // ความถี่ในการอัปเดตตัวเลข/แถบ
const RETRY_MS = 2500;    // ถ้าเคลียร์ตอนครบเวลาไม่สำเร็จ (เช่นเน็ตสะดุด) ลองใหม่ทุกกี่ ms
const MAX_ATTEMPTS = 3;   // ลองซ้ำได้สูงสุดกี่ครั้งต่อการนับ 1 รอบ (กันวนไม่รู้จบ)

/**
 * แถบนับถอยหลังก่อนเคลียร์อีเวนต์ — แสดงให้ทุกคนในห้องเห็น (ติดบนสุดของหน้าจอ อยู่เหนือหน้าต่างทุกบาน)
 * ใช้เวลาตามเซิร์ฟเวอร์ Firebase เพื่อให้ตัวนับของทุกคนตรงกัน
 * เมื่อครบเวลา "ฝั่งเจ้าของอีเวนต์" จะเรียกเคลียร์อีเวนต์ให้อัตโนมัติ (ฝั่งอื่นแค่แสดงผล)
 */
export class ClosingBanner extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.el = $('closing-banner');
    this.timer = null;
    this.closing = null;
    this.attemptsFor = null;   // startedAt ของรอบการนับที่กำลังนับจำนวนครั้งที่ลอง
    this.attempts = 0;
    this.lastAttemptAt = 0;
  }

  hide() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    this.closing = null;
    toggle(this.el, false);
  }

  render() {
    const closing = this.state.closingInfo();
    if (!closing) { this.hide(); return; }

    this.closing = closing;
    toggle(this.el, true);
    this.tick();
    if (!this.timer) this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  tick() {
    const c = this.closing;
    if (!c) return;
    const { state, session } = this;

    const total = Math.max(1, c.endsAt - c.startedAt);
    const remain = c.endsAt - this.repo.serverNow();
    const secs = Math.max(0, Math.ceil(remain / 1000));
    const owner = state.playerById(c.byPlayerId);
    const isOwner = c.byPlayerId === session.playerId && state.isEventOwner();
    const eventNo = (state.pendingEventTile ?? 0) + 1;

    let title;
    let sub;
    if (isOwner) {
      title = `⏳ กำลังเคลียร์อีเวนต์ #${eventNo} ใน ${secs} วิ`;
      sub = 'เพื่อนๆ ยังใช้การ์ด Stop ขัดได้ก่อนหมดเวลา';
    } else {
      title = `⏳ ${owner?.name || 'เจ้าของอีเวนต์'} กำลังเคลียร์อีเวนต์ #${eventNo} ใน ${secs} วิ`;
      const hasStop = state.isInRoom() && state.myHand().some(card => card.type === 'stop');
      sub = hasStop ? '🛑 คุณมีการ์ด Stop — ใช้ก่อนหมดเวลาถ้าจะขัด!' : 'คนที่มีการ์ด Stop ยังขัดได้ก่อนหมดเวลา';
    }
    $('closing-banner-title').textContent = title;
    $('closing-banner-sub').textContent = sub;
    $('closing-banner-bar').style.width = `${Math.max(0, Math.min(100, (remain / total) * 100))}%`;
    this.el.classList.toggle('urgent', secs <= 2);

    if (isOwner && remain <= 0) this.fire(c);
  }

  /** ครบเวลาแล้ว: เจ้าของอีเวนต์เรียกเคลียร์ (ลองซ้ำได้จำกัดจำนวนครั้ง ถ้ารอบก่อนไม่สำเร็จ) */
  fire(c) {
    if (this.attemptsFor !== c.startedAt) {
      this.attemptsFor = c.startedAt;
      this.attempts = 0;
      this.lastAttemptAt = 0;
    }
    const now = Date.now();
    if (this.attempts >= MAX_ATTEMPTS || now - this.lastAttemptAt < RETRY_MS) return;
    this.attempts += 1;
    this.lastAttemptAt = now;
    window.completePendingEvent();
  }
}
