import { BaseActions } from './BaseActions.js';
import { createEmptyRoomData } from '../core/roomFactory.js';
import { removePlayerFromRoom } from '../core/turnLogic.js';
import { PLAYER_COLORS, PLAYER_EMOJIS, MAX_PLAYERS, STARTING_MONEY } from '../config/constants.js';

/** เข้า/ออกห้อง, ตั้งชื่อ, เลือกการ์ดตัวละครในล็อบบี้ */
export class LobbyActions extends BaseActions {
  globals() {
    return {
      joinRoom: () => this.joinRoom(),
      leaveRoom: () => this.leaveRoom(),
      enterSpectatorMode: () => this.enterSpectatorMode(),
      exitSpectatorMode: () => this.exitSpectatorMode(),
      handleNicknameInput: (v) => this.handleNicknameInput(v),
      selectCharacterInLobby: (id) => this.selectCharacterInLobby(id),
      selectAvatarInLobby: (emoji) => this.selectAvatarInLobby(emoji)
    };
  }

  async joinRoom() {
    const myId = this.session.playerId;
    try {
      const inputEl = document.getElementById('join-nickname-input');
      const rawName = (inputEl.value || '').trim();
      const finalName = rawName || 'ผู้เล่น_' + myId.slice(-4);
      this.session.saveName(finalName);

      let joinError = null;
      await this.repo.transaction((current) => {
        const room = current || createEmptyRoomData();
        if (room.bannedIds && room.bannedIds[myId]) {
          joinError = 'คุณถูกเชิญออกจากห้องนี้แล้ว';
          return;
        }
        if (room.phase !== 'lobby' && (!room.players || !room.players[myId])) {
          joinError = 'เกมเริ่มไปแล้ว สามารถเข้าดูแบบผู้ชมได้เท่านั้น';
          return;
        }
        if (!room.players) room.players = {};
        const existingCount = Object.keys(room.players).length;
        if (!room.players[myId] && existingCount >= MAX_PLAYERS) {
          joinError = 'ห้องเต็มแล้ว (สูงสุด 6 คน)';
          return;
        }

        if (!room.players[myId]) {
          const usedColors = Object.values(room.players).map(p => p.color);
          const usedEmojis = Object.values(room.players).map(p => p.emoji);
          const color = PLAYER_COLORS.find(c => !usedColors.includes(c)) || PLAYER_COLORS[existingCount % PLAYER_COLORS.length];
          const emoji = PLAYER_EMOJIS.find(e => !usedEmojis.includes(e)) || PLAYER_EMOJIS[existingCount % PLAYER_EMOJIS.length];

          room.players[myId] = {
            id: myId,
            name: finalName,
            color,
            emoji,
            money: STARTING_MONEY,
            position: 0,
            joinedAt: Date.now()
          };
        } else {
          room.players[myId].name = finalName;
        }

        if (!room.hostId || !room.players[room.hostId]) {
          room.hostId = myId;
        }
        return room;
      });

      if (joinError) {
        this.toast.show(joinError, 'warning');
      } else {
        this.session.isSpectator = false;
        this.toast.show(`ยินดีต้อนรับ ${finalName}!`, 'success');
      }
    } catch (err) {
      console.error('joinRoom error:', err);
      this.toast.show('ไม่สามารถเข้าร่วมห้องได้ กรุณาลองใหม่', 'error');
    }
  }

  async leaveRoom() {
    const myId = this.session.playerId;
    try {
      await this.repo.transaction((room) => {
        if (!room || !room.players || !room.players[myId]) return room;
        removePlayerFromRoom(room, myId); // ดูแลตัวละคร/การ์ด/เทิร์น/Host ให้ครบ
        return room;
      });
      this.toast.show('ออกจากห้องเรียบร้อยแล้ว', 'info');
    } catch (err) {
      console.error('leaveRoom error:', err);
    }
  }

  enterSpectatorMode() {
    this.session.isSpectator = true;
    this.render();
  }

  exitSpectatorMode() {
    this.session.isSpectator = false;
    this.render();
  }

  handleNicknameInput(value) {
    clearTimeout(this.session.nicknameDebounceTimer);
    this.session.nicknameDebounceTimer = setTimeout(async () => {
      const clean = value.trim();
      if (!clean || !this.state.isInRoom()) return;
      this.session.saveName(clean);
      try {
        await this.repo.updatePlayer(this.session.playerId, { name: clean });
      } catch (err) {
        console.error('Update name error:', err);
      }
    }, 350);
  }

  // เลือกตัวหมาก/โปรไฟล์ (อีโมจิ) ห้ามซ้ำกับคนอื่นในห้อง
  async selectAvatarInLobby(emoji) {
    if (!PLAYER_EMOJIS.includes(emoji)) return;
    if (!this.state.isInRoom() || this.state.phase !== 'lobby') return;
    const myId = this.session.playerId;
    try {
      let feedback = null;
      await this.repo.transaction((room) => {
        if (!room || room.phase !== 'lobby' || !room.players?.[myId]) return room;
        const takenBy = Object.values(room.players).find(p => p.id !== myId && p.emoji === emoji);
        if (takenBy) {
          feedback = { msg: `${takenBy.name} ใช้ตัวนี้อยู่แล้ว`, type: 'warning' };
          return;
        }
        room.players[myId].emoji = emoji;
        return room;
      });
      if (feedback) this.toast.show(feedback.msg, feedback.type);
    } catch (err) {
      console.error('selectAvatarInLobby error:', err);
      this.toast.show('เปลี่ยนโปรไฟล์ไม่สำเร็จ', 'error');
    }
  }

  // เลือก/เปลี่ยน/ยกเลิกการ์ดด้วย transaction ป้องกัน 1 คนถือหลายตัวละคร
  async selectCharacterInLobby(charId) {
    if (!this.state.isInRoom() || this.state.phase !== 'lobby') return;
    const myId = this.session.playerId;
    try {
      let feedback = null;
      await this.repo.transaction((room) => {
        if (!room || room.phase !== 'lobby' || !room.players?.[myId]) return room;
        if (!room.charOwners) room.charOwners = {};

        const currentOwner = room.charOwners[charId];
        if (currentOwner && currentOwner !== myId) {
          feedback = { msg: 'การ์ดใบนี้มีผู้เล่นอื่นเลือกไปแล้ว', type: 'warning' };
          return;
        }

        const wasMine = currentOwner === myId;
        // ล้างการ์ดเดิมของ ID นี้ออกทั้งหมดก่อนเสมอ
        Object.keys(room.charOwners).forEach(cid => {
          if (room.charOwners[cid] === myId) {
            delete room.charOwners[cid];
          }
        });

        if (!wasMine) {
          room.charOwners[charId] = myId;
        }
        return room;
      });
      if (feedback) this.toast.show(feedback.msg, feedback.type);
    } catch (err) {
      console.error('selectCharacterInLobby error:', err);
      this.toast.show('เกิดข้อผิดพลาดในการเลือกการ์ด', 'error');
    }
  }
}
