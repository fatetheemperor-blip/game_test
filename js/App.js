import { RoomRepository } from './core/RoomRepository.js';
import { LocalSession } from './core/LocalSession.js';
import { GameState } from './core/GameState.js';
import { createEmptyRoomData } from './core/roomFactory.js';

import { Toast } from './ui/Toast.js';
import { Board } from './ui/Board.js';
import { BannedScreen } from './ui/screens/BannedScreen.js';
import { JoinScreen } from './ui/screens/JoinScreen.js';
import { LobbyScreen } from './ui/screens/LobbyScreen.js';
import { GameScreen } from './ui/screens/GameScreen.js';
import { GameOverScreen } from './ui/screens/GameOverScreen.js';
import { EventModal } from './ui/modals/EventModal.js';
import { DealModal } from './ui/modals/DealModal.js';
import { MarketModal } from './ui/modals/MarketModal.js';
import { KickConfirmModal } from './ui/modals/KickConfirmModal.js';
import { ResetConfirmModal } from './ui/modals/ResetConfirmModal.js';
import { TilePreviewModal } from './ui/modals/TilePreviewModal.js';

import { LobbyActions } from './actions/LobbyActions.js';
import { GameActions } from './actions/GameActions.js';
import { DealActions } from './actions/DealActions.js';
import { MarketActions } from './actions/MarketActions.js';
import { HostActions } from './actions/HostActions.js';

/**
 * ตัวประกอบทุกชิ้นส่วนเข้าด้วยกัน:
 *  - สร้าง ctx กลาง (repo, state, session, toast, views)
 *  - สร้าง Views และ Actions โดยส่ง ctx ให้
 *  - subscribe ข้อมูลห้องจาก Firebase แล้วสั่งวาดหน้าจอ
 */
export class App {
  constructor() {
    const session = new LocalSession();
    const state = new GameState(session);

    this.ctx = {
      repo: new RoomRepository(),
      state,
      session,
      toast: new Toast(),
      render: () => this.renderAll(),
      views: {}
    };
    const ctx = this.ctx;

    // ---- Views ----
    ctx.views = {
      board: new Board(ctx),
      eventModal: new EventModal(ctx),
      dealModal: new DealModal(ctx),
      marketModal: new MarketModal(ctx),
      kickModal: new KickConfirmModal(ctx),
      resetModal: new ResetConfirmModal(ctx),
      tilePreview: new TilePreviewModal(ctx)
    };

    this.screens = {
      banned: new BannedScreen(ctx),
      join: new JoinScreen(ctx),
      lobby: new LobbyScreen(ctx),
      game: new GameScreen(ctx),
      gameover: new GameOverScreen(ctx)
    };

    // ---- Actions ----
    this.actions = [
      new LobbyActions(ctx),
      new GameActions(ctx),
      new DealActions(ctx),
      new MarketActions(ctx),
      new HostActions(ctx)
    ];
  }

  start() {
    this.bindGlobals();
    this.watchConnection();
    this.watchRoom();
  }

  /**
   * HTML ใช้ onclick="..." ซึ่งหา function จาก window
   * จึงต้องผูกเมธอดของ Actions/Views ไว้ที่ window ตรงนี้ที่เดียว
   */
  bindGlobals() {
    const v = this.ctx.views;
    const fromActions = Object.assign({}, ...this.actions.map(a => a.globals()));

    Object.assign(window, fromActions, {
      // โมดอลตลาด
      openMarketModal: () => v.marketModal.open(),
      closeMarketModal: () => v.marketModal.close(),
      // โมดอลเตะผู้เล่น
      openKickConfirmModal: (id) => v.kickModal.openFor(id),
      closeKickConfirmModal: () => v.kickModal.close(),
      // โมดอลรีเซ็ตห้อง
      openResetConfirmModal: () => v.resetModal.open(),
      closeResetConfirmModal: () => v.resetModal.close(),
      // โมดอลดูรายละเอียดช่อง
      openTilePreviewModal: (idx) => v.tilePreview.openFor(idx),
      closeTilePreviewModal: () => v.tilePreview.close(),
      // กล่องเสนอดีลในหน้าต่างอีเวนต์
      openDealOfferBox: (charId, ownerId) => v.eventModal.openDealOfferBox(charId, ownerId),
      updateDealSlider: (val) => v.eventModal.updateDealSlider(val)
    });
  }

  watchConnection() {
    this.ctx.repo.onConnection((isConnected) => {
      const dot = document.getElementById('connection-dot');
      const text = document.getElementById('connection-text');
      if (isConnected) {
        dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
        text.textContent = 'ออนไลน์';
      } else {
        dot.className = 'w-2 h-2 rounded-full bg-amber-400 animate-pulse';
        text.textContent = 'กำลังเชื่อมต่อ...';
      }
    });
  }

  watchRoom() {
    const { repo, state, session } = this.ctx;

    repo.onRoom(async (data) => {
      if (!data) {
        try {
          await repo.set(createEmptyRoomData());
        } catch (err) {
          console.error('Init room error:', err);
        }
        return;
      }

      state.update(data);

      // หากยังไม่มี Host แต่มีผู้เล่นในห้อง ให้แต่งตั้งคนแรกเป็น Host อัตโนมัติ
      const players = state.players();
      if (players.length > 0 && (!data.hostId || !data.players?.[data.hostId])) {
        if (players[0].id === session.playerId) {
          repo.update({ hostId: session.playerId }).catch(() => {});
        }
      }

      this.renderAll();
    });
  }

  renderAll() {
    const { state, session } = this.ctx;
    const s = this.screens;
    if (!state.ready) return;

    // ซ่อนทุกหน้าจอก่อน
    Object.values(s).forEach(screen => screen.hide());
    document.getElementById('header-reset-btn').classList.toggle('hidden', !state.isHost());

    // 1. ถูกเตะออกจากห้อง
    if (state.isBanned()) {
      s.banned.enter();
      return;
    }

    // 2. หน้าจบเกม
    if (state.phase === 'gameover') {
      s.gameover.enter();
      return;
    }

    // 3. หน้ากระดานเกม (ผู้เล่นในห้อง หรือ โหมดผู้ชม)
    if (state.phase === 'playing' && (state.isInRoom() || session.isSpectator)) {
      s.game.enter();
      return;
    }

    // 4. หน้าล็อบบี้ (ผู้เล่นที่เข้าร่วมห้องแล้ว)
    if (state.phase === 'lobby' && state.isInRoom()) {
      s.lobby.enter();
      return;
    }

    // 5. หน้ากรอกชื่อเข้าห้อง / เลือกโหมดผู้ชม
    s.join.enter();
  }
}
