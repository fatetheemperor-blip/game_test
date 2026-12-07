import { Modal } from '../Modal.js';
import { formatMoney } from '../../utils/helpers.js';

/** หน้าต่างตลาดตัวละคร */
export class MarketModal extends Modal {
  constructor(ctx) {
    super(ctx, 'market-modal');
  }

  render() {
    const state = this.state;
    const marketChars = state.marketChars();
    const listEl = this.$('market-cards-list');
    const me = state.me();

    if (marketChars.length === 0) {
      listEl.innerHTML = `<div class="col-span-full text-center py-8 text-sm text-slate-400">ไม่มีการ์ดเหลือในตลาดแล้ว</div>`;
      return;
    }

    listEl.innerHTML = marketChars.map(c => {
      const price = state.marketPrice(c.id);
      const canBuy = state.isMyTurn() && me && (me.money || 0) >= price;
      let priceBadge = `<span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">🟡 ราคากลาง</span>`;
      if (price <= 1200) {
        priceBadge = `<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">🟢 ตานี้ถูก!</span>`;
      } else if (price >= 1800) {
        priceBadge = `<span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold">🔴 ตานี้แพง!</span>`;
      }

      return `
        <div class="bg-slate-900/85 border border-slate-700 rounded-2xl p-3.5 flex flex-col justify-between gap-2.5">
          <div>
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="text-3xl">${c.emoji}</span>
              ${priceBadge}
            </div>
            <div class="text-base font-extrabold text-white">${c.name}</div>
            <div class="text-xs text-slate-400 mt-0.5">${c.trait}</div>
          </div>
          <button onclick="buyCharacterFromMarket('${c.id}')" ${!canBuy ? 'disabled' : ''}
            class="btn-game w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs disabled:opacity-40 disabled:cursor-not-allowed">
            🛒 ซื้อราคา ${formatMoney(price)}
          </button>
        </div>
      `;
    }).join('');
  }
}
