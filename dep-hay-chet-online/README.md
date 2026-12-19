# Đẹp Hay Chết Online

Ban ngày mua đồ, tập gym, spa, ném trứng để tăng độ đẹp. Đồ đã mua và điểm tập/spa được giữ lại và cộng dồn qua từng ngày (mỗi ngày chỉ được cấp lại 120k). 18:00 công bố, người đẹp thấp nhất bị ma đuổi giữa thành phố vào ban đêm.

## Góc nhìn thứ nhất
Toàn bộ game (phố ban ngày, bên trong 4 cửa hàng, ban đêm bị ma đuổi, cả khi bạn làm Ma) đều nhìn từ mắt nhân vật:
- **Nhìn quanh:** máy tính bấm vào màn hình để khóa chuột rồi di chuột (Esc để nhả chuột, kéo chuột khi chưa khóa cũng xoay được); điện thoại vuốt trên màn hình.
- **Đi:** W/↑ tiến, S/↓ lùi, A/← sang trái, D/→ sang phải, tất cả theo hướng đang nhìn; cần ảo trên điện thoại cũng vậy (đẩy lên là tiến).
- **Tay:** một cánh tay phải dạng khối vuông ở góc dưới bên phải màn hình (kiểu Minecraft), đung đưa khi chạy và vung ra khi bấm chuột. Tập gym thì tay làm đúng động tác (chạy bộ, đẩy tạ đòn, nâng tạ đơn, đấm bao cát) và camera tự quay mặt về phía thiết bị. Làm Ma thì tay là cánh tay ma giơ về phía trước.
- **Nút trên điện thoại:** cần ảo để đi, vuốt màn hình để nhìn, nút ✋ Tương tác (ban ngày: vung tay và bấm hành động trong cửa hàng, giống phím E), nút ⚡ Dịch chuyển khi làm Ma; các nút mua đồ, tập, spa, ném trứng hiện ở bảng dưới màn hình.
- **Ma dịch chuyển (⚡ / Space):** dịch chuyển 110px về phía trước mặt bạn.
- **Bản đồ nhỏ** có mũi tên chỉ hướng bạn đang nhìn.
- **Quầy ném trứng:** bấm phím số 1 đến 9 để chọn người ném (nút trên màn hình ghi sẵn số); phím E dùng cho nút đầu tiên ở các chỗ còn lại.
- **Bị ma gần:** màn hình đỏ và rung nhẹ. **Bị bắt:** camera ngã xuống đất.
- Tham số: tầm nhìn `PerspectiveCamera(70, ...)` và độ nhạy chuột `.0024`, vuốt `.006` trong `index.html`.

## Thời gian
Ban ngày 5 phút, ban đêm 2 phút, có đồng hồ đếm ngược trên màn hình (ban ngày: ⏳ đến 18:00; ban đêm: ⏳ còn lại). Chỉnh bằng biến môi trường `T_DAY` và `T_NIGHT` (giây), hoặc hằng số `TD`, `TN` trong `game.js`.

## Hai phe
Cuối mỗi ngày (18:00) game chọn **ngẫu nhiên 1 người còn sống làm Ma** (phe Ma), những người còn lại là **phe Người**.
- Người đẹp thấp nhất trong phe Người là mục tiêu. Chỉ mục tiêu mới bị Ma bắt được, bị bắt là bị loại. **Ma bắt được 1 người là đêm kết thúc ngay** (nếu có nhiều mục tiêu bằng điểm, những người còn lại sống sót); hết giờ mà chưa bắt được ai thì Ma hụt.
- Người làm Ma tự điều khiển con ma: đứng yên 10 giây đầu, sau đó đuổi theo. Ma có nút ⚡ (phím Space hoặc E) để dịch chuyển chớp nhoáng 110px, hồi chiêu 5 giây, theo hướng bạn đang nhìn.
- Nếu người làm Ma là bot (chế độ offline) hoặc người đó thoát giữa đêm, máy sẽ điều khiển con ma như trước.
- Chỉnh độ khó trong `game.js`: `GH_SP` (tốc độ Ma), `BLINK`, `BLINK_CD`.

## Chạy
```
npm install
npm start
```
Mở http://localhost:3000 rồi chọn chế độ:
- **Chơi online**: tạo phòng, gửi link cho bạn bè (2 đến 8 người).
- **Chơi offline**: chơi một mình với 1 đến 7 bot, chạy ngay trong trình duyệt, không cần server.

Trên điện thoại có cần điều khiển ảo ở góc trái dưới màn hình ban đêm (kéo để chạy, thả ra để dừng); vuốt trên màn hình để nhìn quanh (xem phần Góc nhìn thứ nhất).

## Thành phố buổi sáng
Ban ngày (và lúc hoàng hôn, rạng sáng) phía trên khu mua sắm là cảnh thành phố 3D, dùng chung bản đồ với ban đêm:
- Bầu trời, mặt trời, mây và ánh sáng đổi theo đồng hồ trong game, từ sáng sớm 6:00 (trời hồng) qua trưa nắng đến 18:00 (hoàng hôn cam, cửa sổ nhà bật đèn dần).
- Mọi người chơi (và bot) đi dạo trên phố. Bạn nhìn thành phố bằng chính mắt nhân vật của mình (góc nhìn thứ nhất) và tự đi bằng WASD, mũi tên hoặc cần ảo; đây chỉ là hiệu ứng hình ảnh, không ảnh hưởng luật chơi.
- Bấm mua đồ, tập gym, spa hay ném trứng thì biểu tượng tương ứng nổi lên trước mặt bạn.

Chế độ offline cũng chạy được bằng cách mở thẳng `index.html` (cần `game.js` nằm cùng thư mục và có mạng để tải Three.js).

## Cửa hàng thật trên phố
Trên phố có 4 căn nhà mặt tiền: 🛍️ Cửa hàng, 🏋️ Phòng gym, 💆 Spa, 🥚 Ném trứng. Đi vào cửa là màn hình tối lại và bạn vào bên trong:
- **Cửa hàng:** 5 kệ hàng nhiều tầng (mỗi nhóm đồ một kệ, mỗi kệ 2 món có giá), quầy thu ngân, bàn trưng bày. Đứng vào vòng hồng trước món cần mua rồi bấm Mua.
- **Gym:** phòng có máy chạy bộ, ghế đẩy tạ, giàn tạ, giá tạ đơn, bao cát. Đứng trong vòng sáng cạnh thiết bị là nhân vật tự tập liên tục, làm đúng động tác của thiết bị đó (khoảng 1,5 giây mỗi lần, không cần bấm; bước ra khỏi vòng là dừng): 🏃 máy chạy bộ thì bước lên băng chuyền và chạy tại chỗ; 🏋️ ghế đẩy tạ và giàn tạ thì hạ người, kéo tạ đòn lên ngực rồi đẩy lên cao; 💪 giá tạ đơn thì hai tay luân phiên nâng tạ đơn; 🥊 bao cát thì bước sát bao, đấm 6 cú trái phải luân phiên và bao cát đung đưa theo từng cú. Loại thiết bị nằm ở tham số thứ 4 của `spot(...)` trong `mkInterior` (0 chạy bộ, 1 ghế đẩy, 2 giàn tạ, 3 tạ đơn, 4 bao cát).
- **Spa / Ném trứng:** đứng vào vòng sáng cạnh máy tập, bồn spa hoặc quầy trứng rồi bấm nút hiện ra (hoặc phím E).
- Muốn ra thì bước lên tấm thảm xanh 🚪 gần cửa. Hết giờ ban ngày thì tự bị đưa ra phố.

Vị trí các nhà nằm trong `SH` (`index.html`).

## Ném trứng
Bị ném trứng thì quả trứng bay thẳng vào mặt bạn, vỡ trên màn hình rồi biến mất sau chưa đầy 2 giây (kèm rung, âm thanh, rung điện thoại). Người khác trong thành phố thấy quả trứng bay từ người ném tới người bị ném.

## Cơ thể thay đổi theo từng ngày
Mỗi lần tập hoặc làm đẹp đều để lại dấu vết trên nhân vật, cộng dồn suốt ván (không bị đặt lại khi sang ngày mới, chỉ đặt lại khi bắt đầu ván mới). Ai cũng nhìn thấy ngoại hình của người khác, cả ban ngày lẫn ban đêm:
- 🏃 **Máy chạy bộ:** chân (và bàn chân) to ra.
- 🏋️ **Ghế đẩy tạ:** ngực nở, hiện hai khối cơ ngực dưới áo.
- 🏋️ **Giàn tạ:** vai rộng ra, hai tay dang ra xa thân hơn.
- 💪 **Tạ đơn:** bắp tay nổi cuộn và cánh tay to hơn.
- 🥊 **Bao cát:** nắm đấm to ra.
- 💆 **Spa, 💄 Son môi, 🪞 Makeup full:** da mặt sáng và hồng hào dần, má hồng to hơn, mi dài hiện ra, đạt mức cao thì có ✨ lấp lánh quanh đầu.

Mỗi lần tập cộng một chút và tăng chậm dần (khoảng 28 lần cùng loại là đạt ~63% mức tối đa, chân to nhất gấp khoảng 1,9 lần). Server đếm trong `p.tr` (5 loại tập) và `p.spn` (số lần spa), gửi cho mọi người qua trường `bd` trong gói tin; `bodyFx` trong `index.html` đổi kích thước. Chỉnh độ nhanh chậm bằng các hằng số `28` và `5` trong `bodyFx`, hoặc độ to tối đa bằng các hệ số như `.9` (chân), `.22` (ngực), `.13` (bắp tay).

## Chạy bộ làm chạy nhanh hơn
Mỗi lần tập 🏃 máy chạy bộ cộng dồn suốt ván và làm tốc độ chạy ban đêm tăng chậm dần, tối đa +25% (150 → ~187 px/s; 28 lần đạt khoảng +16%). Áp dụng cho cả người chơi và bot; server cũng nới giới hạn chống gian lận tương ứng. Chỉnh bằng `RUN_BONUS` và hằng số `28` trong `RUNK` (`game.js`).

## Nhân vật
Nhân vật có dáng người thật nhưng vẫn bựa: đầu hơi to, có cổ, tai, mũi, lông mày, mắt có tròng, môi, răng thỏ (người chơi id chẵn), áo có tay ngắn, quần dài, giày thể thao, bàn tay có ngón. Khung xương (độ cao hông, vai, độ dài tay, chốt đầu) nằm ở các hằng số `TY, HIPY, SHY, ARML, HEADY` trong `index.html`; 5 kiểu tóc nằm trong `mkPlayer`.

## File
- `server.js`: server HTTP + WebSocket cho chế độ online.
- `game.js`: lõi trò chơi (luật, bản đồ, ma, bot) dùng chung cho server và trình duyệt.
- `index.html`: giao diện + đồ họa 3D (Three.js).
- Biến môi trường: `PORT` (mặc định 3000).
