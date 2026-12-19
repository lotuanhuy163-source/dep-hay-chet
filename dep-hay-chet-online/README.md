# Đẹp Hay Chết Online

Ban ngày mua đồ, tập gym, spa, ném trứng để tăng độ đẹp. 18:00 công bố, người đẹp thấp nhất bị ma đuổi giữa thành phố vào ban đêm.

## Chạy
```
npm install
npm start
```
Mở http://localhost:3000 rồi chọn chế độ:
- **Chơi online**: tạo phòng, gửi link cho bạn bè (2 đến 8 người).
- **Chơi offline**: chơi một mình với 1 đến 7 bot, chạy ngay trong trình duyệt, không cần server.

Trên điện thoại có cần điều khiển ảo ở góc trái dưới màn hình ban đêm (kéo để chạy, thả ra để dừng); vẫn chạm hoặc kéo trực tiếp lên màn hình để chạy tới điểm đó.

Chế độ offline cũng chạy được bằng cách mở thẳng `index.html` (cần `game.js` nằm cùng thư mục và có mạng để tải Three.js).

## File
- `server.js`: server HTTP + WebSocket cho chế độ online.
- `game.js`: lõi trò chơi (luật, bản đồ, ma, bot) dùng chung cho server và trình duyệt.
- `index.html`: giao diện + đồ họa 3D (Three.js).
- Biến môi trường: `PORT` (mặc định 3000).
