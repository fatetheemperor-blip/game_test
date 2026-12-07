import { BaseView } from './BaseView.js';
import { SKILL_CARDS } from '../data/skillCards.js';
import { MAX_HAND_SIZE, STEAL_STAFF_REQUIRED } from '../config/constants.js';
import { $, esc, toggle } from '../utils/helpers.js';

const COLORS = {
  cyan: '#22d3ee', amber: '#f59e0b', purple: '#a855f7', emerald: '#10b981', rose: '#f43f5e',
  orange: '#fb923c', red: '#ef4444', yellow: '#facc15', violet: '#8b5cf6'
};

/** แถบการ์ดสกิลบนมือของผู้เล่น (กดใช้ได้ทุกเมื่อ แม้ไม่ใช่เทิร์นตัวเอง) */
export class SkillHand extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.bar = $('skill-hand-bar');
    this.list = $('skill-hand-cards');

    this.list.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn || btn.disabled) return;
      const { act, uid } = btn.dataset;
      if (act === 'proxy') this.useProxy(uid);
      else if (act === 'hijack') window.useHijackCard(uid);
      else if (act === 'stop') this.views.skillTarget.openStop(uid);
      else if (act === 'steal') window.openStealStaffModal();
    });
  }

  hide() {
    toggle(this.bar, false);
  }

  /** เจ้าของอีเวนต์ = ใช้การ์ดของตัวเองทันที / คนอื่น = วางเสนอช่วย (การ์ดหายทันที จึงขอยืนยันก่อน) */
  useProxy(uid) {
    const { state } = this;
    if (state.isEventOwner()) {
      window.useProxyCard(uid);
      return;
    }
    const card = state.myHand().find(c => c.uid === uid);
    const def = card && SKILL_CARDS[card.type];
    const owner = state.playerById(state.eventOwnerId());
    const ok = window.confirm(
      `วางการ์ด "${def?.name || 'ตัวแทน'}" เสนอช่วย ${owner?.name || 'เจ้าของอีเวนต์'} ?\n\n` +
      'การ์ดจะถูกใช้ไปทันที ไม่ว่าเจ้าของอีเวนต์จะเลือกดีลกับคุณหรือไม่ และไม่สามารถเอาคืนได้'
    );
    if (ok) window.offerProxyCard(uid);
  }

  render() {
    const { state } = this;
    const visible = state.phase === 'playing' && state.isInRoom();
    toggle(this.bar, visible);
    if (!visible) return;

    const hand = state.myHand();
    const stealCount = hand.filter(c => c.type === 'steal_staff').length;
    const hasEvent = state.hasPendingEvent();
    const isOwner = state.isEventOwner();
    const tile = hasEvent ? state.tiles[state.pendingEventTile] : null;

    $('skill-hand-count').textContent = `${hand.length} / ${MAX_HAND_SIZE} ใบ`;

    const stealBtn = $('steal-staff-combo-btn');
    stealBtn.textContent = `🕵️ ขโมยพนักงาน (${Math.min(stealCount, 99)}/${STEAL_STAFF_REQUIRED})`;
    stealBtn.disabled = stealCount < STEAL_STAFF_REQUIRED;

    if (hand.length === 0) {
      this.list.innerHTML = `<div class="text-xs text-slate-400 py-3 px-1">ยังไม่มีการ์ดบนมือ — เลือก "จั่วการ์ดสกิล" แทนการดีลเพื่อรับการ์ดเพิ่ม</div>`;
      return;
    }

    // การ์ดขโมยพนักงานรวมเป็นกองเดียว (ใช้ครั้งละ 3 ใบอยู่แล้ว) ส่วนใบอื่นแสดงทีละใบ
    const cards = [];
    let stealShown = false;
    hand.forEach(card => {
      if (card.type === 'steal_staff') {
        if (!stealShown) { cards.push({ ...card, count: stealCount }); stealShown = true; }
      } else {
        cards.push(card);
      }
    });

    this.list.innerHTML = cards.map(card => this.cardHtml(card, { hasEvent, isOwner, tile })).join('');
  }

  cardHtml(card, { hasEvent, isOwner, tile }) {
    const def = SKILL_CARDS[card.type];
    if (!def) return '';
    const color = COLORS[def.color] || '#6366f1';
    let btn = '';

    if (def.category === 'proxy') {
      // เจ้าของอีเวนต์: ใช้การ์ดของตัวเองทันที (ฟรี) | คนอื่น: วางเสนอช่วย เจ้าของจะเลือกขอดีลกับคนที่ต้องการ
      const needed = Boolean(tile?.requiredChars?.includes(def.charId));
      const covered = hasEvent && needed && this.state.isEventCharCovered(def.charId);
      const ownerName = this.state.playerById(this.state.eventOwnerId())?.name || 'เจ้าของอีเวนต์';
      const ok = hasEvent && needed && !covered;
      let label = isOwner ? '🎭 ใช้แทน' : '🎭 วางเสนอ';
      let why = isOwner ? 'ใช้การ์ดทันที (ไม่ต้องแบ่งเงิน)'
        : `วางการ์ดเสนอช่วย ${ownerName} — การ์ดหายทันที ไม่ว่าจะถูกเลือกหรือไม่`;
      if (!hasEvent) { label = '🎭 รออีเวนต์'; why = 'ใช้ได้เมื่อมีอีเวนต์'; }
      else if (!needed) { label = '🎭 ไม่ต้องใช้'; why = 'อีเวนต์นี้ไม่ต้องการอาชีพนี้'; }
      else if (covered) { label = '🎭 ครบแล้ว'; why = 'อาชีพนี้ครบแล้ว'; }
      btn = `<button type="button" data-act="proxy" data-uid="${esc(card.uid)}" ${ok ? '' : 'disabled'} title="${esc(why)}" class="mini-btn emerald justify-center">${label}</button>`;
    } else if (def.type === 'stop') {
      btn = `<button type="button" data-act="stop" data-uid="${esc(card.uid)}" ${hasEvent ? '' : 'disabled'} title="${hasEvent ? '' : 'ใช้ได้เมื่อมีอีเวนต์'}" class="mini-btn rose justify-center">🛑 Stop</button>`;
    } else if (def.type === 'hijack') {
      const ok = hasEvent && !isOwner;
      btn = `<button type="button" data-act="hijack" data-uid="${esc(card.uid)}" ${ok ? '' : 'disabled'} title="${!hasEvent ? 'ใช้ได้เมื่อมีอีเวนต์' : isOwner ? 'คุณเป็นเจ้าของอีเวนต์อยู่แล้ว' : ''}" class="mini-btn amber justify-center">⚡ แย่งดีล</button>`;
    } else if (def.type === 'steal_staff') {
      const ok = card.count >= STEAL_STAFF_REQUIRED;
      btn = `<button type="button" data-act="steal" ${ok ? '' : 'disabled'} title="${ok ? '' : `ต้องสะสมครบ ${STEAL_STAFF_REQUIRED} ใบ`}" class="mini-btn violet justify-center">🕵️ ใช้ ${STEAL_STAFF_REQUIRED} ใบ</button>`;
    }

    return `
      <div class="skill-card" style="--c:${color}">
        ${card.count ? `<span class="sc-count">×${card.count}</span>` : ''}
        <span class="sc-emoji">${def.emoji}</span>
        <span class="sc-name">${esc(def.name)}</span>
        <span class="sc-desc">${esc(def.desc)}</span>
        ${btn}
      </div>`;
  }
}
