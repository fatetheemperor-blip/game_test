import { View } from './View.js';
import { getChar } from '../models/characters/index.js';
import { getTileGridPosition } from '../utils/helpers.js';

/** กระดาน 36 ช่องรอบนอก (ช่องตรงกลาง .board-center ถูกคงไว้เสมอ) */
export class Board extends View {
  constructor(ctx) {
    super(ctx, 'board-grid');
  }

  render() {
    const boardGrid = this.root;
    const tiles = this.state.tiles;
    const players = this.state.players();
    const curPlayer = this.state.currentPlayer();

    // ลบช่องเก่าออกโดยคง .board-center ไว้
    boardGrid.querySelectorAll('.board-tile').forEach(el => el.remove());

    tiles.forEach((tile, idx) => {
      const pos = getTileGridPosition(idx);
      const isSideTile = (pos.col === 1 || pos.col === 10) && (pos.row > 1 && pos.row < 10);
      const reqs = tile.requiredChars || [];
      const reqLen = reqs.length;

      // สีจุดระดับรางวัลตามจำนวนคนที่ต้องใช้
      let tierDotColor = 'bg-cyan-400';
      let borderStyle = 'border-slate-700/90 bg-slate-800/90';
      if (reqLen >= 5) {
        tierDotColor = 'bg-amber-400';
        borderStyle = 'border-amber-500/50 bg-amber-950/35';
      } else if (reqLen >= 3) {
        tierDotColor = 'bg-purple-400';
        borderStyle = 'border-purple-500/45 bg-indigo-950/45';
      }

      // สัญลักษณ์ตัวละครในช่อง
      let centerIconHtml = '';
      if (tile.cleared) {
        centerIconHtml = `<span class="text-base sm:text-2xl leading-none">✅</span>`;
      } else if (reqLen <= 2) {
        centerIconHtml = `<div class="flex items-center justify-center gap-0.5 text-base sm:text-2xl leading-none">${reqs.map(cid => getChar(cid)?.emoji || '').join('')}</div>`;
      } else if (reqLen === 6) {
        centerIconHtml = `<span class="px-1.5 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-rose-500 text-white font-extrabold text-[10px] sm:text-xs leading-none">👑6</span>`;
      } else {
        centerIconHtml = `<span class="px-1.5 py-0.5 rounded-md bg-purple-500/30 border border-purple-400/50 text-purple-200 font-extrabold text-[10px] sm:text-xs leading-none">👥${reqLen}</span>`;
      }

      // หมากผู้เล่นที่ยืนอยู่ในช่องนี้
      const playersHere = players.filter(p => (p.position || 0) === idx);
      const tokensHtml = playersHere.length > 0
        ? `<div class="flex flex-wrap items-center justify-center gap-0.5">
            ${playersHere.map(p => `
              <span class="w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[10px] sm:text-xs ${curPlayer?.id === p.id ? 'token-current' : ''}"
                style="background:${p.color}" title="${p.name}">
                ${p.emoji}
              </span>
            `).join('')}
          </div>`
        : `<div class="h-3 sm:h-4"></div>`;

      const isActiveTile = curPlayer && (curPlayer.position || 0) === idx && !tile.cleared;
      const tileEl = document.createElement('div');
      tileEl.style.gridRow = String(pos.row);
      tileEl.style.gridColumn = String(pos.col);
      tileEl.onclick = () => this.ctx.views.tilePreview.openFor(idx);
      tileEl.className = `board-tile rounded-xl sm:rounded-2xl border p-1 sm:p-1.5 flex ${
        isSideTile ? 'flex-row items-center justify-between' : 'flex-col items-center justify-between'
      } ${borderStyle} ${tile.cleared ? 'tile-cleared' : ''} ${isActiveTile ? 'tile-active' : ''}`;

      tileEl.innerHTML = `
        <div class="flex items-center gap-1 leading-none">
          <span class="text-[9px] sm:text-[11px] font-extrabold text-slate-300">${idx + 1}</span>
          <span class="w-1.5 h-1.5 rounded-full ${tierDotColor}"></span>
        </div>
        ${centerIconHtml}
        ${tokensHtml}
      `;

      boardGrid.appendChild(tileEl);
    });
  }
}
