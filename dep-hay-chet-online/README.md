# Đẹp Hay Chết Online

Ban ngày mua đồ, tập gym, spa, ném trứng để tăng độ đẹp. Đồ đã mua và điểm tập/spa được giữ lại và cộng dồn qua từng ngày (tiền cũng cộng dồn: ngày đầu có 120k, các ngày sau giữ nguyên số dư, tăng hay giảm tùy người chơi mua bán, ném trứng, tặng hoặc đút lót; sự kiện 💰 Lễ thưởng cộng thêm 60k). Sống sót qua đêm (phe Người không bị Ma bắt, kể cả người được cứu) được thưởng +80k vào đầu ngày sau; người bị bắt và người làm Ma không có thưởng. Chỉnh bằng hằng số `SURV` trong `game.js`. 18:00 công bố, người đẹp thấp nhất bị ma đuổi giữa thành phố vào ban đêm.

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
- **Gym:** phòng có máy chạy bộ, ghế đẩy tạ, giàn tạ, giá tạ đơn, bao cát. Đứng trong vòng sáng cạnh thiết bị thì nhân vật tự tập liên tục nếu nút 🔁 Tự tập đang BẬT (mặc định), làm đúng động tác của thiết bị đó (khoảng 1,5 giây mỗi lần). Muốn đi ra thì bấm 🔁 Tự tập để TẮT (lượt đang tập bị hủy, đi được ngay); khi TẮT vẫn bấm nút tập để tập từng lần: 🏃 máy chạy bộ thì bước lên băng chuyền và chạy tại chỗ; 🏋️ ghế đẩy tạ và giàn tạ thì hạ người, kéo tạ đòn lên ngực rồi đẩy lên cao; 💪 giá tạ đơn thì hai tay luân phiên nâng tạ đơn; 🥊 bao cát thì bước sát bao, đấm 6 cú trái phải luân phiên và bao cát đung đưa theo từng cú. Loại thiết bị nằm ở tham số thứ 4 của `spot(...)` trong `mkInterior` (0 chạy bộ, 1 ghế đẩy, 2 giàn tạ, 3 tạ đơn, 4 bao cát).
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

## Tối ưu mạng và chống văng (bản vá)
- **Giảm tải gói tin:** ban đêm gói nhẹ ~25 gói/giây (trước đây ~60), gói đầy đủ ~3 lần/giây; ban ngày và phòng chờ ~2 lần/giây (trước đây 10). Client gửi vị trí 30 lần/giây. Băng thông ban đêm còn khoảng 3,5 KB/s mỗi người.
- **Chống nghẽn:** người nào có hàng đợi gửi đầy thì server bỏ qua gói đó thay vì dồn lại (dồn lại làm ping tăng dần); kết nối nghẽn quá 1 MB bị ngắt.
- **Tự nối lại:** rớt mạng giữa ván thì client tự nối lại bằng token (`resume`), giữ nguyên nhân vật, đồ, điểm. Server giữ chỗ 30 giây trong ván, 60 giây ở phòng chờ. Trong lúc rớt mạng, nhân vật tự chạy trốn ban đêm (máy điều khiển). Có heartbeat 2 chiều để phát hiện kết nối chết sớm.
- **Server không sập:** thêm `ws.on('error')`, bắt lỗi trong vòng lặp từng phòng (lỗi 3 lần liên tiếp thì phòng tự về sảnh), chặn spam gói tin, `uncaughtException` chỉ ghi log. Hằng số chỉnh: `TICK`, `GRACE_GAME`, `GRACE_LOBBY` trong `server.js`.

## Bot trong chế độ online
Ở phòng chờ, chủ phòng có hai nút **🤖 Thêm bot** và **➖ Bớt bot** (tối đa 8 người kể cả bot). Bot chơi như chế độ offline: ban ngày mua đồ, tập, ném trứng; ban đêm chạy trốn hoặc làm Ma do máy điều khiển. Chỉ cần 1 người thật + 1 bot là bắt đầu được. Bot không làm chủ phòng, và phòng chỉ còn bot thì tự đóng.

## Tính năng mở rộng
- **Chỗ trốn:** 18 thùng rác trên phố (vòng sáng xanh). Đứng gần bấm **E/H** hoặc nút 🫥 để trốn tối đa 7 giây, sau đó phải ra và chờ 4 đến 5 giây mới trốn lại. Ma chỉ phát hiện người trốn khi đi sát (dưới 90px).
- **Đồ ban đêm** (mua ở 🕶️, tối đa 3 mỗi loại, phím 1/2/3): ⚡ nước tăng lực, 🍌 bẫy chuối (Ma choáng 2,5s), 🔦 đèn pin (làm Ma chậm một nửa 3s, cần Ma trong 260px).
- **Ma có năng lực mỗi đêm:** thường, tàng hình khi đứng yên, tốc độ (không dịch chuyển), khứu giác (bỏ qua chỗ trốn).
- **Cứu đồng đội:** người bị bắt nằm lại 8 giây, đồng đội chạm vào khoảng 1,2 giây để cứu, Ma bị choáng 3s. Hết 8 giây không ai cứu thì đêm kết thúc.
- **Sự kiện mỗi ngày:** giảm giá 50%, spa miễn phí, bão đóng một cửa hàng, lễ thưởng +60k, trứng nặng.
- **Chợ đen:** tặng tiền, đút lót từ 20k (người nhận không ném trứng bạn cả ngày), rao bán đồ cho người khác.
- **Chat nhanh** (nút 💬 hoặc phím C), **danh hiệu cuối ván**, **ngoại hình:** chọn màu áo và kiểu tóc ở phòng chờ, mua mũ (cộng điểm đẹp).

## Thành phố và cửa hàng
- Bốn cửa hàng nay cách nhau 600px (trước đây 260px), rải từ tây sang đông trên phố chính. Trên màn hình ban ngày có **la bàn** chỉ hướng và khoảng cách tới từng cửa hàng, và mỗi cửa hàng có chùm sáng cao nhìn thấy từ xa. Vị trí chỉnh ở mảng `SH` trong `index.html`.
- Đồ họa: vỉa hè quanh khối nhà, đèn đường, hàng cây, vạch qua đường ở ngã tư, sao trời ban đêm. Tất cả dùng InstancedMesh nên rất nhẹ.

## Chat tự do
Bấm **Enter** (hoặc nút 💬, phím C) để mở khung chat, gõ tối đa 80 ký tự rồi Enter để gửi. Tin nhắn hiện cho cả phòng và nằm trong lịch sử của khung chat. Mỗi người gửi cách nhau tối thiểu 1 giây. Khi đang gõ, các phím W/A/S/D không làm nhân vật di chuyển. Các câu nhanh vẫn còn bên dưới khung gõ.

## Hai chế độ Ma
Chủ phòng chọn ở phòng chờ (cả online lẫn offline):
- **👻 Ma là một người chơi:** mỗi đêm hệ thống chọn ngẫu nhiên một người (hoặc bot) làm Ma. Cần ít nhất 2 người.
- **🤖 Ma do máy điều khiển:** không ai làm Ma, mọi người đều là phe Người cùng chạy trốn, Ma do máy tự đuổi. Chơi một mình với 1 người cũng được.

## Toàn màn hình
Màn hình menu, vào phòng, offline và phòng chờ đều phủ kín cả cửa sổ trình duyệt. Nút ⛶ ở góc phải trên bật hoặc tắt toàn màn hình thật của trình duyệt (cũng dùng được phím F11). Game không còn tự vào toàn màn hình khi bấm nút, chỉ vào khi bạn bấm ⛶ hoặc F11.

## Thấy nhau ban ngày
Người chơi thật không còn là "bot đi lang thang" trong mắt nhau. Client gửi vị trí thật (ngoài phố hoặc bên trong cửa hàng nào, đứng ở đâu) khoảng 10 lần/giây, server chuyển cho cả phòng, nên mọi người thấy nhau đi lại theo thời gian thực, thấy nhau bước vào cửa hàng, và nếu cùng ở trong một cửa hàng thì thấy nhau và thấy cả động tác tập gym. Ở góc phải trên có bảng "ai đang ở đâu, đang làm gì". Bot vẫn đi dạo như cũ.

## Kiếm tiền và mẹo thám tử (mới)
- **💼 Làm thêm:** mở 🕶️ Túi đồ và chợ đen, bấm Nhận ca. Mỗi ca 25 giây, trả 25k, tối đa 4 ca mỗi ngày. Đang làm thì không mua đồ, tập gym, spa, ném trứng hay soi gương được; ca chưa xong khi hết ngày thì mất tiền công. Người khác thấy bạn "💼 đang làm thêm" trong danh sách bên phải.
- **👑 Hoa hậu:** lúc 18:00 người đẹp nhất ngày hôm đó (bằng điểm thì chia chung) nhận +60k và có vương miện 👑 cạnh tên. Hôm sau ai ném trứng trúng Hoa hậu được thưởng +15k (bù lại tiền trứng). Cuối ván có danh hiệu Hoa hậu và Chăm chỉ nhất.
- **🪞 Gương soi thám tử:** 25k một lần, xem điểm đẹp chính xác của một người ngay lúc soi, kết quả hiện cạnh tên họ trong danh sách bên phải đến hết ngày. Cửa hàng đóng cửa (sự kiện bão) thì không soi được.
- Chỉnh số liệu ở đầu `game.js`: `WORK_PAY, WORK_T, WORK_MAX, MIRP, CROWN, BOUNTY`.

## Skin cho Ma
Mỗi đêm chỉ có **1 con Ma** đuổi người, và skin của nó được **random mỗi đêm** trong 11 skin (👻 Cổ điển, 🔥 Ma lửa, 🧊 Ma băng, 🧪 Ma độc, 🎃 Ma bí ngô, 😇 Thiên thần, 😈 Ác quỷ, 🐱 Ma mèo, và 3 skin ảnh 📸 Ma ảnh, 🍦 Kem ốc quế, 🖐️ Bàn tay ma: tấm ảnh phẳng luôn quay mặt về người chơi). Server chọn `r.gsk` ở hoàng hôn (`toDusk` trong `game.js`) và gửi `gsk` cho mọi người, cánh tay ma góc nhìn thứ nhất cũng đổi màu theo skin. Thêm skin mới: thêm một dòng vào `GSK` (`game.js`) và một mục cùng thứ tự vào `GSKIN` (`index.html`). Skin ảnh: thêm ảnh vào mảng `GPHOTOS` rồi tạo skin `k:'photo'` trỏ `ph` tới nó.

## Thông tin bí mật của Ma
Chỉ người làm Ma biết **ai là người xấu nhất** (mục tiêu) và thấy điểm đẹp của mọi người lúc 18:00; mục tiêu chỉ biết "bạn đứng chót", những người còn lại không biết ai bị nhắm và chỉ thấy điểm của chính mình. Server lọc trong `snap` (`T` và `s` ở `game.js`), nên client không thể lấy được thông tin này.

## Đồ họa
Nút ✨ Cao / ⚡ Thấp ở góc phải trên (dưới nút ⛶), nhớ lựa chọn trong trình duyệt. **Cao** (mặc định trên máy tính): bóng đổ mềm theo mặt trời và mặt trăng, bám theo người chơi (`syncSun`, `shadowPass` trong `index.html`). **Thấp** (mặc định trên điện thoại): không bóng đổ, nhẹ hơn. Cả hai đều có thêm ánh sáng bầu trời `HemisphereLight` để cảnh bớt phẳng. Chất liệu vẽ bằng code, không cần ảnh ngoài (`procTex`: nhựa đường, cỏ), cây thông 3 tầng mỗi cây một sắc lá, nhà có gờ mái, gờ tầng và thiết bị trên mái, quầng sáng đèn đường lúc chiều tối và ban đêm (`lampGlow`). Chế độ Cao còn có viền tối nhẹ ở rìa màn hình và chỉnh màu (`#vg`, class `hq` trong CSS).
