import { BaseView } from '../BaseView.js';
import { $, esc, formatMoney, uniqueSvg } from '../../utils/helpers.js';

/** ตลาดตัวละคร: ซื้อการ์ดอาชีพที่ยังไม่มีเจ้าของ ในเทิร์นของตัวเองเท่านั้น */
export class MarketModal extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.el = $('market-modal');
    this.isOpen = false;

    $('market-cards-list').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-char-id]');
      if (btn && !btn.disabled) window.buyCharacterFromMarket(btn.dataset.charId);
    });
  }

  open() {
    this.isOpen = true;
    this.render();
  }

  close() {
    this.isOpen = false;
    this.el.classList.add('hidden');
  }

  hide() {
    this.close();
  }

  render() {
    if (!this.isOpen) return;
    const { state } = this;
    this.el.classList.remove('hidden');

    const me = state.me();
    const canBuy = state.isMyTurn();
    const market = state.marketChars();

    $('market-cards-list').innerHTML = market.map(c => {
      const price = state.marketPrice(c.id);
      const afford = (me?.money || 0) >= price;
      const disabled = !canBuy || !afford;
      const label = !canBuy ? 'ซื้อได้ในเทิร์นของคุณ' : afford ? `ซื้อ ${formatMoney(price)}` : `เงินไม่พอ (${formatMoney(price)})`;
      return `
        <div class="rounded-2xl p-[2px]" style="background:${c.borderGradient}">
          <div class="rounded-[14px] p-2.5 flex gap-2.5 items-center h-full" style="background:${c.cardBg}">
            <div class="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/10">${uniqueSvg(c.svg)}</div>
            <div class="min-w-0 flex-1">
              <div class="text-sm font-extrabold text-white">${c.emoji} ${esc(c.name)}</div>
              <div class="text-[10px] text-slate-300 leading-tight mb-1.5">${esc(c.trait)}</div>
              <button type="button" data-char-id="${c.id}" ${disabled ? 'disabled' : ''}
                class="mini-btn amber">${label}</button>
            </div>
          </div>
        </div>`;
    }).join('') || '<div class="col-span-full text-center text-sm text-slate-400 py-6">ตัวละครทุกใบมีเจ้าของแล้ว</div>';
  }
}
