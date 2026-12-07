import { BaseView } from '../BaseView.js';
import { getChar } from '../../models/characters/index.js';
import { SKILL_CARDS } from '../../data/skillCards.js';
import { STEAL_STAFF_REQUIRED } from '../../config/constants.js';
import { $, esc } from '../../utils/helpers.js';

/**
 * หน้าต่างเลือกเป้าหมายของการ์ดสกิล
 *  - โหมด stop: เลือกอาชีพ (ของผู้เล่นอื่น) ที่อีเวนต์ต้องการเพื่อ Stop
 *  - โหมด steal: เลือกตัวละครถาวร หรือการ์ดตัวแทนจากมือผู้เล่นอื่น เพื่อขโมย
 */
export class SkillTargetModal extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.el = $('skill-target-modal');
    this.mode = null; // { type: 'stop', uid } | { type: 'steal' }

    $('skill-target-list').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn || btn.disabled || !this.mode) return;
      const { act, char, player, uid } = btn.dataset;
      if (act === 'stop') window.useStopCard(this.mode.uid, char, player);
      else if (act === 'steal-perm') window.useStealStaffCards(player, 'permanent', char);
      else if (act === 'steal-proxy') window.useStealStaffCards(player, 'proxy', uid);
      else return;
      this.close();
    });
  }

  openStop(cardUid) {
    if (!this.state.hasPendingEvent()) {
      this.toast.show('ใช้การ์ด Stop ได้เมื่อมีอีเวนต์กำลังเปิดอยู่เท่านั้น', 'warning');
      return;
    }
    this.mode = { type: 'stop', uid: cardUid };
    this.render();
  }

  openSteal() {
    const count = this.state.myHand().filter(c => c.type === 'steal_staff').length;
    if (count < STEAL_STAFF_REQUIRED) {
      this.toast.show(`ต้องสะสมการ์ดขโมยพนักงานครบ ${STEAL_STAFF_REQUIRED} ใบ`, 'warning');
      return;
    }
    this.mode = { type: 'steal' };
    this.render();
  }

  close() {
    this.mode = null;
    this.el.classList.add('hidden');
  }

  render() {
    if (!this.mode) return;
    const { state, session } = this;
    const myId = session.playerId;

    if (this.mode.type === 'stop') {
      if (!state.hasPendingEvent()) { this.close(); return; }
      $('skill-target-icon').textContent = '🛑';
      $('skill-target-title').textContent = 'การ์ด Stop';
      $('skill-target-desc').textContent = 'เลือกอาชีพของผู้เล่นที่อีเวนต์นี้ต้องการ เพื่อหยุดไม่ให้ร่วมดีล (การ์ดตัวแทนไม่ถูก Stop)';

      const tile = state.tiles[state.pendingEventTile];
      const rows = (tile?.requiredChars || []).map(cid => {
        const ch = getChar(cid);
        const owner = state.charOwnerPlayer(cid);
        if (!ch) return '';
        let note = '';
        let ok = false;
        if (!owner) note = 'ยังไม่มีเจ้าของ (อยู่ในตลาด)';
        else if (owner.id === myId) note = 'อาชีพของคุณเอง';
        else if (state.data.stoppedChars?.[cid]) note = 'ถูก Stop ไปแล้ว';
        else ok = true;
        return this.row(
          `${ch.emoji} ${esc(ch.name)}`,
          owner ? `ของ ${esc(owner.emoji)} ${esc(owner.name)}` : 'ในตลาด',
          ok
            ? `<button type="button" class="mini-btn rose" data-act="stop" data-char="${cid}" data-player="${esc(owner.id)}">🛑 Stop</button>`
            : `<span class="text-[11px] text-slate-500">${esc(note)}</span>`
        );
      }).join('');
      $('skill-target-list').innerHTML = rows || this.empty('ไม่มีอาชีพที่ Stop ได้');
    } else {
      $('skill-target-icon').textContent = '🕵️';
      $('skill-target-title').textContent = 'ขโมยพนักงาน';
      $('skill-target-desc').textContent = `ใช้การ์ดขโมยพนักงาน ${STEAL_STAFF_REQUIRED} ใบ เพื่อขโมยตัวละครถาวร หรือการ์ดตัวแทนจากผู้เล่นอื่น 1 อย่าง`;

      const others = state.players().filter(p => p.id !== myId);
      const blocks = others.map(p => {
        const chars = state.ownedCharsOf(p.id).map(cid => {
          const ch = getChar(cid);
          return ch ? `<button type="button" class="mini-btn violet" data-act="steal-perm" data-player="${esc(p.id)}" data-char="${cid}">ขโมยอาชีพ ${ch.emoji} ${esc(ch.name)}</button>` : '';
        });
        const proxies = state.handOf(p.id)
          .filter(c => SKILL_CARDS[c.type]?.category === 'proxy')
          .map(c => `<button type="button" class="mini-btn violet" data-act="steal-proxy" data-player="${esc(p.id)}" data-uid="${esc(c.uid)}">ขโมยการ์ด ${SKILL_CARDS[c.type].emoji} ${esc(SKILL_CARDS[c.type].name)}</button>`);
        const all = [...chars, ...proxies].join('');
        return `
          <div class="req-row">
            <div class="text-sm font-bold text-white mb-1.5">${esc(p.emoji)} ${esc(p.name)}</div>
            <div class="flex flex-wrap gap-1.5">${all || '<span class="text-[11px] text-slate-500">ไม่มีอะไรให้ขโมย</span>'}</div>
          </div>`;
      }).join('');
      $('skill-target-list').innerHTML = blocks || this.empty('ไม่มีผู้เล่นคนอื่นในห้อง');
    }
    this.el.classList.remove('hidden');
  }

  row(left, sub, right) {
    return `
      <div class="req-row flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="text-sm font-bold text-white">${left}</div>
          <div class="text-[11px] text-slate-400">${sub}</div>
        </div>
        <div class="shrink-0">${right}</div>
      </div>`;
  }

  empty(text) {
    return `<div class="text-center text-sm text-slate-400 py-6">${esc(text)}</div>`;
  }
}
