import { BaseScreen } from './BaseScreen.js';
import { CHARACTERS, getChar } from '../../models/characters/index.js';
import { MAX_PLAYERS, PLAYER_EMOJIS } from '../../config/constants.js';
import { pixelSprite } from '../pixelTokens.js';
import { $, esc, toggle, uniqueSvg } from '../../utils/helpers.js';

/** ล็อบบี้: เลือกการ์ดตัวละคร ดูรายชื่อผู้เล่น และปุ่มเริ่มเกมของ Host */
export class LobbyScreen extends BaseScreen {
  constructor(ctx) {
    super(ctx, 'lobby-screen');
    $('lobby-characters-grid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-char-id]');
      if (card && !card.disabled) window.selectCharacterInLobby(card.dataset.charId);
    });
    $('lobby-avatar-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-avatar]');
      if (btn && !btn.disabled) window.selectAvatarInLobby(btn.dataset.avatar);
    });
  }

  render() {
    const { state, session } = this;
    const myId = session.playerId;
    const players = state.players();
    const me = state.me();

    // ชื่อเล่น (ไม่ทับตอนกำลังพิมพ์)
    const nick = $('nickname-input');
    if (me && document.activeElement !== nick && nick.value !== me.name) nick.value = me.name;

    // สถานะการ์ดของฉัน
    const myChar = getChar(state.ownedCharsOf(myId)[0]);
    const status = $('lobby-my-status');
    status.textContent = myChar ? `✅ เลือก ${myChar.emoji} ${myChar.name} แล้ว` : 'ยังไม่ได้เลือกการ์ด';
    status.className = 'text-xs font-medium ' + (myChar ? 'text-emerald-300' : 'text-amber-300');

    // ตัวเลือกโปรไฟล์ (ตัวหมากพิกเซล)
    $('lobby-avatar-picker').innerHTML = PLAYER_EMOJIS.map(emo => {
      const owner = players.find(p => p.emoji === emo);
      const mine = owner?.id === myId;
      const taken = Boolean(owner) && !mine;
      return `
        <button type="button" data-avatar="${emo}" ${taken ? 'disabled' : ''}
          class="avatar-opt ${mine ? 'mine' : ''} ${taken ? 'taken' : ''}"
          title="${taken ? `${esc(owner.name)} ใช้อยู่` : mine ? 'ตัวของคุณ' : 'เลือกตัวนี้'}">
          ${pixelSprite(emo) || emo}
        </button>`;
    }).join('');

    // รายชื่อผู้เล่น
    $('lobby-player-count').textContent = String(players.length);
    $('lobby-players-list').innerHTML = players.map(p => {
      const c = getChar(state.ownedCharsOf(p.id)[0]);
      return `
        <div class="flex items-center gap-2 rounded-2xl bg-slate-900/70 border px-3 py-2" style="border-color:${esc(p.color)}">
          <span class="avatar-mini">${pixelSprite(p.emoji) || esc(p.emoji)}</span>
          <div class="min-w-0 flex-1">
            <div class="text-sm font-bold text-white truncate">${esc(p.name)}${state.data.hostId === p.id ? ' 👑' : ''}${p.id === myId ? ' <span class="text-[10px] text-amber-300">(คุณ)</span>' : ''}</div>
            <div class="text-[11px] ${c ? 'text-emerald-300' : 'text-slate-500'}">${c ? `${c.emoji} ${esc(c.name)}` : 'ยังไม่เลือกการ์ด'}</div>
          </div>
        </div>`;
    }).join('') || '<div class="text-xs text-slate-500">ยังไม่มีผู้เล่น</div>';

    // การ์ดตัวละครทั้ง 6 ใบ
    $('lobby-characters-grid').innerHTML = CHARACTERS.map(c => {
      const owner = state.charOwnerPlayer(c.id);
      const mine = owner?.id === myId;
      const taken = Boolean(owner) && !mine;
      const label = mine ? '✅ คุณเลือกใบนี้ (แตะอีกครั้งเพื่อยกเลิก)'
        : taken ? `🔒 ${esc(owner.name)} เลือกแล้ว`
        : 'แตะเพื่อเลือก';
      return `
        <button type="button" data-char-id="${c.id}" ${taken ? 'disabled' : ''}
          class="char-card ${mine ? 'mine' : ''} ${taken ? 'taken' : ''}" style="background:${c.borderGradient}">
          <div class="char-card-inner" style="background:${c.cardBg}">
            <div class="char-art">${uniqueSvg(c.svg)}</div>
            <span class="self-start border rounded-full px-2 py-0.5 text-[10px] font-bold ${c.badgeBg} ${c.badgeBorder} ${c.textAccent}">${c.emoji} ${esc(c.roleEn)}</span>
            <div class="char-name">${esc(c.name)}</div>
            <div class="char-trait">${esc(c.trait)}</div>
            <div class="char-status">${label}</div>
          </div>
        </button>`;
    }).join('');

    // ปุ่มเริ่มเกม / ข้อความรอ Host
    const isHost = state.isHost();
    const allPicked = players.length >= 1 && players.every(p => state.ownedCharsOf(p.id).length === 1);
    const startBtn = $('start-game-btn');
    toggle(startBtn, isHost);
    startBtn.disabled = !allPicked;
    startBtn.textContent = allPicked ? '🚀 เริ่มเกมเลย!' : '⏳ รอผู้เล่นทุกคนเลือกการ์ดให้ครบ';
    toggle($('waiting-host-banner'), !isHost);

    $('lobby-player-count').title = `สูงสุด ${MAX_PLAYERS} คน`;
  }
}
