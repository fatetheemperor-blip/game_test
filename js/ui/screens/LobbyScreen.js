import { Screen } from '../Screen.js';
import { CHARACTERS, getChar } from '../../models/characters/index.js';

/** หน้าล็อบบี้: รายชื่อผู้เล่น + เลือกการ์ดตัวละคร + ปุ่มเริ่มเกม */
export class LobbyScreen extends Screen {
  constructor(ctx) {
    super(ctx, 'lobby-screen');
  }

  render() {
    const state = this.state;
    const players = state.players();
    const me = state.me();
    const myId = this.session.playerId;

    const nickInput = this.$('nickname-input');
    if (me && document.activeElement !== nickInput && nickInput.value !== me.name) {
      nickInput.value = me.name;
    }

    this.$('lobby-player-count').textContent = String(players.length);
    const myOwned = state.ownedCharsOf(myId);
    const myChar = myOwned.length > 0 ? getChar(myOwned[0]) : null;
    this.$('lobby-my-status').textContent = myChar
      ? `✅ คุณเลือก: ${myChar.emoji} ${myChar.name}`
      : '⚠️ กรุณาเลือกการ์ด 1 ใบ';

    this.renderPlayersList(players);
    this.renderCharacterGrid();
    this.renderMarketPreview();
    this.renderStartButton(players);
  }

  renderPlayersList(players) {
    const state = this.state;
    const myId = this.session.playerId;

    this.$('lobby-players-list').innerHTML = players.map(p => {
      const ownedIds = state.ownedCharsOf(p.id);
      const charObj = ownedIds.length > 0 ? getChar(ownedIds[0]) : null;
      const hostCrown = p.id === state.data.hostId ? `<span class="text-amber-300" title="หัวหน้าห้อง">👑</span>` : '';
      const meTag = p.id === myId ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">คุณ</span>` : '';
      const kickBtn = (state.isHost() && p.id !== myId)
        ? `<button onclick="openKickConfirmModal('${p.id}')" class="px-2 py-0.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 text-[11px] font-bold">เตะ</button>`
        : '';

      return `
        <div class="flex items-center justify-between gap-2 bg-slate-900/80 border border-slate-700/80 rounded-2xl px-3 py-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0" style="background:${p.color}">${p.emoji}</span>
            <div class="min-w-0">
              <div class="text-xs font-bold text-white truncate flex items-center gap-1">${hostCrown} ${p.name} ${meTag}</div>
              <div class="text-[11px] text-slate-400 truncate">${charObj ? `${charObj.emoji} ${charObj.name}` : 'กำลังเลือกตัวละคร...'}</div>
            </div>
          </div>
          ${kickBtn}
        </div>
      `;
    }).join('');
  }

  renderCharacterGrid() {
    const myId = this.session.playerId;

    this.$('lobby-characters-grid').innerHTML = CHARACTERS.map(c => {
      const owner = this.state.charOwnerPlayer(c.id);
      const isMine = owner?.id === myId;
      const isTakenByOther = Boolean(owner && !isMine);

      let statusBadge = `<span class="px-2.5 py-0.5 rounded-full bg-slate-900/80 border border-slate-600 text-slate-300 text-[11px] font-semibold">ว่าง • กดเลือก</span>`;
      if (isMine) {
        statusBadge = `<span class="px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold">✅ การ์ดของคุณ</span>`;
      } else if (isTakenByOther) {
        statusBadge = `<span class="px-2.5 py-0.5 rounded-full bg-slate-900/90 border border-slate-600 text-slate-300 text-[11px] font-semibold">🔒 ${owner.emoji} ${owner.name}</span>`;
      }

      return `
        <div onclick="selectCharacterInLobby('${c.id}')"
          class="role-card ${isTakenByOther ? 'card-disabled' : ''} ${isMine ? 'ring-4 ring-emerald-400 shadow-xl shadow-emerald-500/20' : ''}"
          style="background: ${c.borderGradient};">
          <div class="role-card-inner card-foil-shine p-3" style="background: ${c.cardBg};">
            <div class="flex items-center justify-between gap-1 mb-2">
              <span class="text-[10px] font-extrabold tracking-wider px-2 py-0.5 rounded-full ${c.badgeBg} border ${c.badgeBorder} ${c.textAccent}">
                ${c.roleEn}
              </span>
              <span class="text-2xl sm:text-3xl">${c.emoji}</span>
            </div>

            <div class="w-full aspect-square aspect-[3/4] mx-auto rounded-2xl overflow-hidden border border-white/10 mb-2.5 shadow-inner">
              ${c.svg}
            </div>

            <h3 class="text-base sm:text-lg font-extrabold text-white leading-tight">${c.name}</h3>
            <p class="text-[11px] text-slate-300/90 line-clamp-2 mt-0.5 mb-3 flex-1">${c.trait}</p>

            <div class="pt-1 flex justify-center">
              ${statusBadge}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  renderMarketPreview() {
    const marketChars = this.state.marketChars();
    this.$('lobby-market-count').textContent = `${marketChars.length} ใบ`;
    this.$('lobby-market-preview').innerHTML = marketChars.length > 0
      ? marketChars.map(c => `
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-xs font-semibold text-slate-200">
            <span class="text-base">${c.emoji}</span> ${c.name}
          </span>
        `).join('')
      : `<span class="text-xs text-slate-400">ผู้เล่นเลือกครบทั้ง 6 ตัวละครแล้ว</span>`;
  }

  renderStartButton(players) {
    const startBtn = this.$('start-game-btn');
    const waitBanner = this.$('waiting-host-banner');
    if (this.state.isHost()) {
      startBtn.classList.remove('hidden');
      waitBanner.classList.add('hidden');
      const readyToStart = players.length >= 1 && players.every(p => this.state.ownedCharsOf(p.id).length === 1);
      startBtn.disabled = !readyToStart;
    } else {
      startBtn.classList.add('hidden');
      waitBanner.classList.remove('hidden');
    }
  }
}
