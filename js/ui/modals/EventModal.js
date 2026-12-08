import { BaseView } from '../BaseView.js';
import { getChar } from '../../models/characters/index.js';
import { SKILL_CARDS } from '../../data/skillCards.js';
import { MAX_HAND_SIZE, CLOSING_COUNTDOWN_MS } from '../../config/constants.js';
import { $, esc, formatMoney } from '../../utils/helpers.js';

/**
 * หน้าต่างอีเวนต์ของเจ้าของอีเวนต์ (ผู้ที่เดินตกช่อง หรือผู้ที่แย่งดีลมา)
 * แสดงตัวละครที่ต้องใช้ ใครช่วยได้/ขาดอะไร และปุ่มเคลียร์ / จั่วการ์ด / ข้าม
 */
export class EventModal extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.el = $('event-modal');
    this.wasOpen = false;

    $('event-modal-reqs').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn || btn.disabled) return;
      const { act, char, owner, uid, via } = btn.dataset;
      if (act === 'deal') this.openDealOfferBox(char, owner, via === '1');
      else if (act === 'proxy') window.useProxyCard(uid);
      else if (act === 'buy') window.buyCharacterFromMarket(char);
    });
  }

  shouldShow() {
    const s = this.state;
    return s.phase === 'playing' && s.isInRoom() && s.hasPendingEvent() && s.isEventOwner();
  }

  hide() {
    this.el.classList.add('hidden');
    if (this.wasOpen) this.resetLocal();
    this.wasOpen = false;
  }

  resetLocal() {
    this.session.pendingDealCharId = null;
    this.session.pendingDealPlayerId = null;
    this.session.pendingDealViaCard = false;
    $('deal-offer-box').classList.add('hidden');
  }

  /** สถานะของแต่ละอาชีพที่อีเวนต์ต้องการ (สอดคล้องกับเงื่อนไขใน GameActions.completePendingEvent) */
  coverage(cid) {
    const { state } = this;
    const d = state.data;
    const myId = this.session.playerId;
    const ownerId = d.charOwners?.[cid] || null;

    if (ownerId === myId && !state.isCharStopped(cid, myId)) return { ok: true, kind: 'own' };
    const proxy = d.usedProxyChars?.[cid];
    if (proxy) return { ok: true, kind: 'proxy', by: proxy.usedByName };
    const h = d.acceptedHelpers?.[cid];
    if (h && state.isHelperValid(cid)) {
      return { ok: true, kind: 'helper', name: h.helperName, amount: Number(h.amount || 0), viaProxy: Boolean(h.viaProxy) };
    }
    return { ok: false, kind: ownerId === myId ? 'stopped_own' : 'missing', ownerId };
  }

  render() {
    if (!this.shouldShow()) {
      this.hide();
      return;
    }
    if (!this.wasOpen) {
      this.wasOpen = true;
      this.resetLocal();
    }
    this.el.classList.remove('hidden');

    const { state, session } = this;
    const d = state.data;
    const myId = session.playerId;
    const idx = state.pendingEventTile;
    const tile = state.tiles[idx];
    if (!tile) return;
    const reward = Number(tile.reward || 0);

    $('event-modal-badge').textContent = `ช่อง #${idx + 1}`;
    $('event-modal-reward').textContent = formatMoney(reward);
    $('event-modal-title').textContent = tile.title;
    $('event-modal-desc').textContent = tile.desc;

    const myProxyCards = state.myHand().filter(c => SKILL_CARDS[c.type]?.category === 'proxy');
    const me = state.me();
    const deal = d.activeDeal;
    let allCovered = true;

    const rows = (tile.requiredChars || []).map(cid => {
      const ch = getChar(cid);
      if (!ch) return '';
      const cov = this.coverage(cid);
      if (!cov.ok) allCovered = false;

      let status = '';
      let actions = '';
      let offersHtml = '';

      if (cov.kind === 'own') {
        status = '<span class="text-emerald-300">✅ คุณมีอาชีพนี้</span>';
      } else if (cov.kind === 'proxy') {
        status = `<span class="text-emerald-300">🎭 การ์ดตัวแทน (${esc(cov.by)})</span>`;
      } else if (cov.kind === 'helper') {
        status = `<span class="text-emerald-300">🤝 ${esc(cov.name)} ${cov.viaProxy ? 'ช่วยด้วยการ์ดตัวแทน' : 'ช่วย'} (ได้ ${formatMoney(cov.amount)})</span>`;
      } else {
        // ยังขาด: เสนอทางเลือกที่ทำได้
        const owner = cov.ownerId ? state.playerById(cov.ownerId) : null;
        const dealPendingHere = deal && deal.charId === cid;
        const stopped = Boolean(owner) && state.isCharStopped(cid, owner.id);
        const offers = state.proxyOffersFor(cid);

        if (cov.kind === 'stopped_own') {
          status = '<span class="text-rose-300">🛑 อาชีพของคุณถูก Stop</span>';
        } else if (dealPendingHere) {
          const t = state.playerById(deal.targetPlayerId);
          status = `<span class="text-amber-300">⏳ รอ ${esc(t?.name || 'เพื่อน')} ตอบรับ${deal.viaProxy ? ' (การ์ดตัวแทน)' : ''}</span>`;
        } else if (owner) {
          status = stopped
            ? `<span class="text-rose-300">🛑 ของ ${esc(owner.name)} ถูก Stop</span>`
            : `<span class="text-amber-300">ขาด — ${esc(owner.emoji)} ${esc(owner.name)} ถืออยู่</span>`;
        } else {
          status = '<span class="text-amber-300">ขาด — ยังไม่มีเจ้าของ (อยู่ในตลาด)</span>';
        }

        if (cov.kind !== 'stopped_own') {
          if (owner && !stopped && !dealPendingHere && !deal) {
            actions += `<button type="button" class="mini-btn" data-act="deal" data-char="${cid}" data-owner="${esc(owner.id)}">🤝 ขอดีลกับ ${esc(owner.name)}</button>`;
          }
          if (!owner && state.isMyTurn()) {
            const price = state.marketPrice(cid);
            const afford = (me?.money || 0) >= price;
            actions += `<button type="button" class="mini-btn amber" data-act="buy" data-char="${cid}" ${afford ? '' : 'disabled'}>🛒 ซื้อ ${formatMoney(price)}</button>`;
          }
        }
        const proxyCard = myProxyCards.find(c => SKILL_CARDS[c.type].charId === cid);
        if (proxyCard) {
          actions += `<button type="button" class="mini-btn emerald" data-act="proxy" data-uid="${esc(proxyCard.uid)}" title="ใช้ทันที ไม่ต้องแบ่งเงิน">🎭 ใช้การ์ดตัวแทนของคุณ</button>`;
        }
        // เพื่อนที่วางการ์ดตัวแทนเสนอช่วยไว้ (ทุกคนเห็นว่าใครวาง) — คุยนอกเกมแล้วเลือกขอดีลกับคนที่ต้องการ
        offers.forEach(o => {
          offersHtml += `
            <div class="flex items-center justify-between gap-2 rounded-lg bg-slate-900/60 border border-emerald-500/30 px-2 py-1.5">
              <span class="text-[11px] font-semibold text-emerald-300">🎭 ${esc(o.name)} วางการ์ดตัวแทนเสนอช่วย</span>
              ${deal ? '' : `<button type="button" class="mini-btn" data-act="deal" data-via="1" data-char="${cid}" data-owner="${esc(o.playerId)}">🤝 ขอดีล</button>`}
            </div>`;
        });
      }

      return `
        <div class="req-row ${cov.ok ? 'ok' : 'bad'}">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-white">${ch.emoji} ${esc(ch.name)}</span>
            <span class="text-[11px] font-semibold text-right">${status}</span>
          </div>
          ${actions ? `<div class="flex flex-wrap gap-1.5 mt-2">${actions}</div>` : ''}
          ${offersHtml ? `<div class="flex flex-col gap-1.5 mt-2">${offersHtml}</div>` : ''}
        </div>`;
    }).join('');
    const hint = allCovered ? '' : `
      <div class="text-[11px] text-slate-400 px-1 pt-1 leading-snug">
        💬 ขาดตัวละคร? คุยกับเพื่อนนอกเกมได้เลย — คนที่มีการ์ดตัวแทนตรงอาชีพจะ \"วางเสนอ\" ขึ้นมาที่นี่ (หลายคนพร้อมกันได้ และเสียการ์ดทันทีที่วาง) แล้วคุณกด \"ขอดีล\" ใส่จำนวนเงินให้คนที่ตกลงกัน
      </div>`;
    $('event-modal-reqs').innerHTML = rows + hint;

    // ปุ่มหลัก: ถ้ามีผู้เล่นอื่นในห้อง การกดเคลียร์จะเริ่มนับถอยหลังก่อน (ให้เพื่อนมีเวลา Stop) แล้วเคลียร์ให้อัตโนมัติเมื่อครบเวลา
    const closing = state.closingInfo();
    const completeBtn = $('event-complete-btn');
    completeBtn.disabled = !allCovered || Boolean(closing);
    completeBtn.textContent = closing
      ? '⏳ กำลังนับถอยหลัง... (เพื่อนยัง Stop ได้)'
      : state.closingRequired()
        ? `✅ เคลียร์อีเวนต์ (นับถอยหลัง ${Math.round(CLOSING_COUNTDOWN_MS / 1000)} วิ)`
        : '✅ เคลียร์อีเวนต์ & รับเงินรางวัล';
    const handFull = state.myHand().length >= MAX_HAND_SIZE;
    const drawBtn = $('event-draw-cards-btn');
    drawBtn.disabled = handFull;
    drawBtn.textContent = handFull
      ? `🃏 การ์ดเต็ม ${MAX_HAND_SIZE} ใบแล้ว (ตานี้ต้องดีลเท่านั้น)`
      : '🃏 จั่วการ์ดสกิล 2 ใบ (แทนการดีล)';

    // สถานะรอเพื่อนตอบ / กล่องเสนอดีล
    const waiting = deal && deal.fromPlayerId === myId;
    $('deal-waiting-box').classList.toggle('hidden', !waiting);
    if (waiting) {
      const target = state.playerById(deal.targetPlayerId);
      const ch = getChar(deal.charId);
      $('deal-waiting-text').textContent =
        `⏳ รอ ${target?.name || 'เพื่อน'} ตอบรับดีล ${ch ? ch.emoji + ' ' + ch.name : ''} (${formatMoney(deal.amount)})...`;
      $('deal-offer-box').classList.add('hidden');
    }
  }

  // ---------- กล่องใส่จำนวนเงินเสนอดีล ----------
  openDealOfferBox(charId, ownerId, viaProxy = false) {
    const { state, session } = this;
    if (state.data?.activeDeal) {
      this.toast.show('มีข้อเสนอดีลค้างอยู่ กรุณายกเลิกข้อเสนอเดิมก่อน', 'warning');
      return;
    }
    const maxAmount = state.maxNewDealAmount();
    if (maxAmount < 1) {
      this.toast.show('ส่วนแบ่งที่ตกลงไว้เต็มแล้ว ไม่สามารถเสนอดีลเพิ่มได้', 'warning');
      return;
    }
    const owner = state.playerById(ownerId);
    const ch = getChar(charId);
    if (!owner || !ch) return;

    session.pendingDealCharId = charId;
    session.pendingDealPlayerId = ownerId;
    session.pendingDealViaCard = Boolean(viaProxy);

    const input = $('deal-offer-amount');
    input.value = '';
    input.max = String(maxAmount);

    $('deal-offer-target-label').textContent = `เสนอเงินให้ ${owner.name} (${ch.emoji} ${ch.name}${viaProxy ? ' · การ์ดตัวแทน' : ''})`;
    $('deal-offer-max-label').textContent = `สูงสุด ${formatMoney(maxAmount)}`;
    $('deal-offer-box').classList.remove('hidden');
    this.updateDealAmount('');
    input.focus();
  }

  /** อัปเดตตัวอย่าง "เพื่อนได้ / คุณเหลือสุทธิ" ตามจำนวนเงินที่พิมพ์ */
  updateDealAmount(value) {
    const { state } = this;
    const tile = state.tiles[state.pendingEventTile];
    const reward = Number(tile?.reward || 0);
    const typed = Math.max(0, Math.floor(Number(String(value).replace(/,/g, '')) || 0));
    const committed = state.committedDealAmount();
    const maxAmount = state.maxNewDealAmount();

    $('deal-preview-friend').textContent = formatMoney(typed);
    $('deal-preview-self').textContent = formatMoney(Math.max(0, reward - committed - typed));

    const note = $('deal-preview-committed');
    const lines = [];
    if (committed > 0) lines.push(`หักส่วนแบ่งที่ตกลงไว้แล้ว ${formatMoney(committed)}`);
    const over = typed > maxAmount;
    if (over) lines.push(`⚠️ เกินจำนวนที่เสนอได้ (สูงสุด ${formatMoney(maxAmount)})`);
    note.textContent = lines.join(' · ');
    note.classList.toggle('hidden', lines.length === 0);
    note.classList.toggle('text-rose-300', over);
    note.classList.toggle('text-slate-400', !over);
  }
}
