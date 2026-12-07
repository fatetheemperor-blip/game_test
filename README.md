# Deal & Dice (แยกเป็นโมดูล)

เปิดผ่านเซิร์ฟเวอร์ (ES Modules ใช้ไม่ได้กับการดับเบิลคลิกเปิดไฟล์ตรง ๆ):

    python -m http.server 8000      # แล้วเปิด http://localhost:8000

วางไฟล์ `doctor.jpg` ไว้ข้าง `index.html` เหมือนเดิม

## โครงสร้างและการสืบทอดคลาส

    Character                      -> Engineer, Banker, Detective, Medic, Diplomat, Explorer
    BaseActions                    -> LobbyActions, GameActions, DealActions, MarketActions, HostActions
    View -> Screen                 -> BannedScreen, JoinScreen, LobbyScreen, GameScreen, GameOverScreen
    View -> Modal                  -> EventModal, DealModal, MarketModal, KickConfirmModal,
                                      ResetConfirmModal, TilePreviewModal
    View                           -> Board

    js/main.js        จุดเริ่มต้น
    js/App.js         ประกอบทุกชิ้นส่วน + ผูก onclick เข้ากับ window + renderAll
    js/core/          RoomRepository (Firebase), GameState, LocalSession, TileFactory, roomFactory
    js/models/        Character และตัวละครลูก
    js/actions/       ตรรกะเกม (เขียน Firebase)
    js/ui/            View/Screen/Modal/Board/Toast
    js/config, data, utils
