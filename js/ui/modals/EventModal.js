import { Modal } from '../Modal.js';
import { getChar } from '../../models/characters/index.js';
import { formatMoney } from '../../utils/helpers.js';

/**
 * หน้าต่างอีเวนต์เมื่อเดินตกช่อง (แสดงเฉพาะเครื่องของผู้เล่นที่ถึงเทิร์น)
 * รวมกล่องเลือกเปอร์เซ็นต์เสนอดีลไว้ด้วย
 */
export class EventModal extends Modal {
  constructor(ctx) {
    super(ctx, 'event-modal');
  }

  // ---------- กล่องเสนอดีล ----------
  openDealOfferBox(charId, ownerId) {
    const state = this.state;
    if (!state.isMyTurn()) return;
    const tile = state.tiles[state.pendingEventTile];
    const targetPlayer = state.playerById(ownerId);
    const char = getChar(charId);
    if (!tile || !targetPlayer || !char) return;

    this.session.pendingDealCharId = charId;
    this.session.pendingDealPlayerId = ownerId;

    const committed = state.committedDealPercent();
    const maxAvailable = Math.max(5, 95 - committed);
    const defaultPercent = Math.min(20, maxAvailable);

    const slider = this.$('deal-offer-slider');
    slider.max = String(maxAvailable);
    slider.value = String(defaultPercent);

    this.$('deal-offer-target-label').textContent =
      `เสนอส่วนแบ่งให้ ${targetPlayer.emoji} ${targetPlayer.name} (${char.emoji} ${char.name})`;
    this.$('deal-offer-box').classList.remove('hidden');

    this.updateDealSlider(defaultPercent);
  }

  updateDealSlider(val) {
    const state = this.state;
    const percent = Number(val || 20);
    const tile = state.tiles[state.pendingEventTile];
    const reward = Number(tile?.reward || 0);
    const committedPercent = state.committedDealPercent();
    const committedAmount = Math.round((reward * committedPercent) / 100);
    const friendAmount = Math.round((reward * percent) / 100);
    const selfAmount = Math.max(0, reward - committedAmount - friendAmount);

    this.$('deal-offer-percent-label').textContent = `${percent}%`;
    this.$('deal-preview-friend').textContent = formatMoney(friendAmount);
    this.$('deal-preview-self').textContent = formatMoney(selfAmount);

    const committedEl = this.$('deal-preview-committed');
    if (committedPercent > 0) {
      committedEl.classList.remove('hidden');
      committedEl.textContent = `* แบ่งให้เพื่อนคนก่อนหน้าไปแล้ว ${committedPercent}% (${formatMoney(committedAmount)})`;
    } else {
      committedEl.classList.add('hidden');
    }
  }

  // ---------- วาดหน้าต่าง ----------
  render() {
    const state = this.state;
    const myId = this.session.playerId;
    const tileIdx = state.pendingEventTile;
    const activeDeal = state.data?.activeDeal;

    if (!(state.isMyTurn() && tileIdx !== null && tileIdx !== undefined)) {
      this.hide();
      this.$('deal-offer-box').classList.add('hidden');
      return;
    }

    const tile = state.tiles[tileIdx];
    if (!tile) {
      this.hide();
      return;
    }

    this.show();
    this.$('event-modal-badge').textContent = `ช่อง #${tileIdx + 1}`;
    this.$('event-modal-reward').textContent = formatMoney(tile.reward);
    this.$('event-modal-title').textContent = tile.title;
    this.$('event-modal-desc').textContent = tile.desc;

    const myChars = state.ownedCharsOf(myId);
    const helpers = state.data?.acceptedHelpers || {};
    const me = state.me();
    const hasPendingDeal = Boolean(activeDeal && activeDeal.status === 'pending');

    let allReady = true;
    this.$('event-modal-reqs').innerHTML = (tile.requiredChars || []).map(cid => {
      const c = getChar(cid);
      const owner = state.charOwnerPlayer(cid);
      const helperInfo = helpers[cid];

      if (myChars.includes(cid)) {
        return `
          <div class="flex items-center justify-between bg-emerald-500/15 border border-emerald-400/40 rounded-2xl px-3 py-2.5">
            <div class="flex items-center gap-2">
              <span class="text-2xl">${c?.emoji}</span>
              <span class="text-xs sm:text-sm font-bold text-white">${c?.name}</span>
            </div>
            <span class="text-xs font-extrabold text-emerald-300">✅ คุณมีตัวนี้</span>
          </div>
        `;
      }

      if (helperInfo) {
        return `
          <div class="flex items-center justify-between bg-indigo-500/15 border border-indigo-400/40 rounded-2xl px-3 py-2.5">
            <div class="flex items-center gap-2">
              <span class="text-2xl">${c?.emoji}</span>
              <div>
                <div class="text-xs sm:text-sm font-bold text-white">${c?.name}</div>
                <div class="text-[11px] text-indigo-300">🤝 ${helperInfo.helperName} ตกลงช่วย (${helperInfo.percent}%)</div>
              </div>
            </div>
            <span class="text-xs font-extrabold text-indigo-300">✅ พร้อม</span>
          </div>
        `;
      }

      allReady = false;

      if (owner) {
        return `
          <div class="flex items-center justify-between gap-2 bg-slate-900/80 border border-slate-700 rounded-2xl px-3 py-2.5">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-2xl shrink-0">${c?.emoji}</span>
              <div class="min-w-0">
                <div class="text-xs sm:text-sm font-bold text-white truncate">${c?.name}</div>
                <div class="text-[11px] text-slate-400 truncate">ถือโดย ${owner.emoji} ${owner.name}</div>
              </div>
            </div>
            <button onclick="openDealOfferBox('${cid}', '${owner.id}')" ${hasPendingDeal ? 'disabled' : ''}
              class="btn-game px-3 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs shrink-0 disabled:opacity-40">
              🤝 ขอดีล
            </button>
          </div>
        `;
      }

      // อยู่ในตลาด
      const price = state.marketPrice(cid);
      const canAfford = (me?.money || 0) >= price;
      return `
        <div class="flex items-center justify-between gap-2 bg-slate-900/80 border border-amber-400/30 rounded-2xl px-3 py-2.5">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-2xl shrink-0">${c?.emoji}</span>
            <div class="min-w-0">
              <div class="text-xs sm:text-sm font-bold text-white truncate">${c?.name}</div>
              <div class="text-[11px] text-amber-300">🛒 ตลาด (${formatMoney(price)})</div>
            </div>
          </div>
          <button onclick="buyCharacterFromMarket('${cid}')" ${!canAfford || hasPendingDeal ? 'disabled' : ''}
            class="btn-game px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shrink-0 disabled:opacity-40">
            ซื้อ ${formatMoney(price)}
          </button>
        </div>
      `;
    }).join('');

    // กล่องรอเพื่อนตอบดีล
    const waitingBox = this.$('deal-waiting-box');
    if (hasPendingDeal && activeDeal.fromPlayerId === myId) {
      const targetP = state.playerById(activeDeal.targetPlayerId);
      this.$('deal-waiting-text').textContent =
        `⏳ กำลังรอ ${targetP?.name || 'เพื่อน'} ตอบรับข้อเสนอ (${activeDeal.percent}%)...`;
      waitingBox.classList.remove('hidden');
      this.$('deal-offer-box').classList.add('hidden');
    } else {
      waitingBox.classList.add('hidden');
    }

    this.$('event-complete-btn').disabled = !allReady || hasPendingDeal;
    this.$('event-skip-btn').disabled = hasPendingDeal;
  }
}
