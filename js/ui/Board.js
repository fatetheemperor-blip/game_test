import { BaseView } from './BaseView.js';
import { getChar } from '../models/characters/index.js';
import { esc, formatMoney } from '../utils/helpers.js';
import { pixelSprite } from './pixelTokens.js';

/**
 * ตำแหน่งช่องบนกริด 12x8 เรียงตามเข็มนาฬิกา เริ่มมุมซ้ายบน
 */
export function tilePosition(i) {
  if (i <= 11) return { row: 1, col: i + 1 };
  if (i <= 17) return { row: i - 10, col: 12 };
  if (i <= 29) return { row: 8, col: 12 - (i - 18) };
  return { row: 8 - (i - 29), col: 1 };
}

/** กระดานเกม: สร้างช่องรอบนอกและอัปเดตสถานะ/หมากผู้เล่นทุกครั้งที่ข้อมูลห้องเปลี่ยน */
export class Board extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.grid = document.getElementById('board-grid');
    this.cells = [];

    this.grid.addEventListener('click', (e) => {
      const cell = e.target.closest('[data-tile]');
      if (cell) window.openTilePreviewModal(Number(cell.dataset.tile));
    });
  }

  ensureCells(count) {
    if (this.cells.length === count) return;
    this.cells.forEach(c => c.remove());
    this.cells = [];
    const center = this.grid.querySelector('.board-center');
    for (let i = 0; i < count; i++) {
      const cell = document.createElement('div');
      cell.className = 'tile';
      cell.dataset.tile = String(i);
      const p = tilePosition(i);
      cell.style.gridRow = String(p.row);
      cell.style.gridColumn = String(p.col);
      this.grid.insertBefore(cell, center);
      this.cells.push(cell);
    }
  }

  render() {
    const { state } = this;
    const tiles = state.tiles;
    this.ensureCells(tiles.length);

    const players = state.players();
    const turnId = state.currentPlayer()?.id;
    const pending = state.hasPendingEvent() ? state.pendingEventTile : null;

    tiles.forEach((tile, i) => {
      const cell = this.cells[i];
      const chars = (tile.requiredChars || []).map(getChar).filter(Boolean);
      const emojis = chars.map(c => c.emoji).join('');
      const compact = chars.length > 3 ? `👥${chars.length}` : emojis;

      const here = players.filter(p => (p.position || 0) === i);
      const tokens = here.map(p => {
        const sprite = pixelSprite(p.emoji);
        return `<i class="token ${sprite ? 'pixel' : ''} ${p.id === turnId ? 'turn' : ''}" style="--c:${esc(p.color)}" title="${esc(p.name)}">${sprite || esc(p.emoji)}</i>`;
      }).join('');

      cell.className = 'tile' + (tile.cleared ? ' cleared' : '') + (pending === i ? ' pending' : '');
      cell.dataset.tier = String(chars.length);
      cell.innerHTML = `
        <span class="tile-num">${i + 1}</span>
        <span class="tile-emojis"><span class="sm:hidden">${compact}</span><span class="hidden sm:inline">${emojis}</span></span>
        <span class="tile-title">${esc(tile.title)}</span>
        <span class="tile-reward">${tile.cleared ? '✅' : formatMoney(tile.reward)}</span>
        <span class="tile-tokens">${tokens}</span>`;
    });
  }
}
