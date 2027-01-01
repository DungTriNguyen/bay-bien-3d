# Trải nghiệm và hình ảnh web Bày Biện

> 01/01/2027. Bản đang làm theo. Chỗ nào khác `ke-hoach.md` thì theo `ke-hoach.md`. Tương phản tính bằng script theo WCAG 2.x. Chưa thử trên điện thoại thật.

## Tóm tắt quyết định

1. Trang chủ có 8 phần, mỗi phần một mảng màu theo bộ nhận diện. Màn đầu chỉ có ba việc: bấm thêm món, đổi tường, nhắn shop.
2. Trên điện thoại: vuốt dọc luôn cuộn trang, kéo ngang thì dời món, **giữ 200 ms** mới nhấc món sang tầng khác.
3. Vị trí món lưu theo tỉ lệ của **vùng để món trong tầng**, không theo bề ngang cả kệ.
4. Bấm vào món thì thẻ hiện **ở bảng dưới kệ** trên điện thoại, không đè lên kệ. Thẻ có nút dời và đổi tầng.
5. Bảng tối: nền `#1c0a14`, chữ `#fbe9ea`, nút vẫn son `#d9291c`. Mọi cặp chữ đạt 4,5:1.
6. Bảng sáng có một token không đạt: `ke-dam`. Đổi thành `#a1727f`. Thêm token `chu-nhan` cho chữ màu đỏ.
7. Tên trên kệ cho 16 ký tự, không phải 12. "Nguyễn Phượng" dài 13 ký tự nên web mẫu cắt thành "Nguyễn Phượn".

## 1. Trang chủ

### Thứ tự

| # | Phần | Khách thấy gì | Vì sao ở đây |
|---|---|---|---|
| 1 | **Cái kệ** | Chữ "Bày một góc cho riêng mình", hai tầng món, khay món, sáu màu tường, tổng tiền, "Nhắn shop cả kệ" | Là lý do khách ở lại |
| 2 | **Kệ bày sẵn** | Năm kệ trên máy tính, ba trên điện thoại, mỗi kệ một mảng tường. Không lặp cái kệ mở sẵn ở đầu trang. Mỗi kệ ghi chỗ bày, số món, tổng tiền, "Bày thử" và link xem kệ. Có cả kệ 3 món và kệ 5 món | Trả lời "bày ở đâu, hết bao nhiêu" trước khi nói tới món lẻ |
| 3 | **Ảnh thật** | Một ảnh lớn shop tự chụp, chấm để xem từng món. Cạnh đó là chính bộ ấy trên kệ của web. **Chưa có ảnh nên chưa làm** | Hình xem thử chỉ đáng tin khi có ảnh thật đứng cạnh |
| 4 | **Tủ của shop** | Mảng mận, mỗi món một ô tủ sơn một màu tường. 6 món đang bán, có giá và số cm. Đủ 12 món thì hiện 8 trên máy tính, 6 trên điện thoại. Rồi "Xem cả" số món đang bán | Dành cho khách đã biết mình tìm món gì |
| 5 | **Một dáng, nhiều màu nhựa** | Mảng vàng bơ, một món bày đủ các màu đang có | Cho thấy đổi màu được, trước khi khách phải hỏi |
| 6 | **Kệ nhà bạn dài bao nhiêu?** | Mảng xanh trời, thước kéo, món vẽ đúng tỉ lệ | Bù cho kệ đầu trang đã chỉnh cỡ món |
| 7 | **Cách đặt và khi nào nhận** | Bốn bước đứng trên một mặt kệ: nhắn, duyệt hình, in, giao. Mỗi bước có số ngày đã chốt | Trả lời "khi nào có" ở một chỗ |
| 8 | **Hay được hỏi** | Bốn câu, nút "Hỏi shop". Dưới đó là mảng son "Góc nhà bạn cần món khác?" | Gỡ ngại rồi mới mời nhắn |

Chân trang giữ mảng mận và logo lớn tràn hai mép.

### Đầu trang là một mặt kệ

Nét ngang dưới logo kéo dài hết màn hình. Mục thực đơn và nút "Nhắn shop" đứng trên nét đó như món đứng trên kệ. Trang đang mở có một chấm son dưới nét. Không có hàng biểu tượng, không có dải thông báo khi không có dịp nào. Nút đổi sáng tối nằm ở chân trang và trong thực đơn. Trên điện thoại chỉ còn logo và chữ "Thực đơn", mở ra một trang mận kín màn hình.

**Khi chưa đủ hàng:** dưới 12 món đang bán thì phần 4 hiện 6 món. Dưới 6 món thì phần 2 đứng đầu trang. Món "Sắp có" không nằm trong khay và không tính vào số món. Phần 3 chưa có ảnh shop tự chụp thì **ẩn**, không dùng ảnh mượn.

### Màn đầu ở 390 px

Phải thiết kế cho **390 × 664**, không chỉ 390 × 844. Thanh địa chỉ và cửa sổ web trong Zalo, Facebook lấy bớt chiều cao; 664 là số tôi chọn để thử, cần đo lại trên máy thật. Ở cỡ này, nút "Nhắn shop cả kệ" của web mẫu bắt đầu ở y = 682, tức là **nằm ngoài màn hình**.

| Từ trên xuống | Cao khoảng |
|---|---|
| Đầu trang: logo, thực đơn | 58 px |
| Hai tầng chữ | 112 px |
| Hai tầng món, kèm dòng "Hình xem thử…" nhỏ ở mép dưới | 330 px |
| Khay món, thấy năm món và nửa món thứ sáu | 76 px |
| Tổng tiền và nút "Nhắn shop cả kệ" | 68 px |
| **Cộng** | **642 px** |
| Dưới đó, thấy ngay ở màn 844: màu tường, tên trên kệ, "Dàn đều", "Dọn trống", "Hoàn tác" | 140 px |

Lý do: thêm món và nhắn shop là hai việc chính. Các việc chỉnh sửa còn lại vẫn có, nhưng nằm sau.

### Bỏ khỏi web mẫu

- Phần "Tên bé nằm giữa ngôi sao": món vướng quy định đồ chơi, và là chỗ giống shop trẻ em nhất.
- Kệ "Đầu giường của bé", "Tết Đinh Mùi", "Hai người": năm kệ xếp dọc dài 2.151 px ở 390 px.
- Hình con thú ở phần các bước: thay bằng món đang bán.
- Hai bảng màu Rêu và Trời cho cả trang: đã có sáng, tối và sáu màu tường.

Trang chủ ở 390 px dài khoảng 8.700 px. Web mẫu dài 9.857 px.

**Đã đưa lại ngày 30/12/2026:** mảng đỏ, ô tủ nhiều màu, vệt nắng, món đứng ở phần các bước. Bản đầu bỏ bốn thứ này nên web mất nét riêng và nhìn giống web Khắc.

### Thanh đáy trên điện thoại

**Dùng lại thanh đáy của Khắc, đổi lúc hiện và nội dung.** Chỉ hiện khi nút "Nhắn shop cả kệ" đã trôi khỏi mép trên. Ẩn khi kệ hoặc chân trang trong màn hình, khi bàn phím mở, khi có hộp thoại. Nội dung là một dòng: "8 món, 780.000đ" và "Nhắn shop cả kệ". Kệ trống thì đổi thành "Xem các món" và "Nhắn shop". Chừa đáy trang bằng chiều cao thanh. Không thêm nút tròn Zalo nổi.

Lý do: khách luôn có đúng một chỗ để nhắn, và không có gì đè lên nội dung.

## 2. Cái kệ

### Hai tầng món, và cách lưu vị trí

**Luôn hai tầng món. Lưu `tầng`, `thứ tự` và `x` từ 0 đến 1 tính trong vùng để món của tầng đó.**

Trên máy tính, chữ chiếm khoảng nửa mỗi tầng: tầng trên chữ bên trái, tầng dưới chữ bên phải. Trên điện thoại món được dùng trọn bề ngang. Nếu lưu theo bề ngang cả kệ, món ở 20% trên điện thoại sẽ rơi trúng chữ trên máy tính.

- Vùng để món bị chặn hai đầu. Kéo hay bấm phím đều không đưa món vào chữ được.
- Trên điện thoại, hai tầng chữ **không nhận món**. Web mẫu cho thả lên đó nên món che nút thực đơn.
- Vẽ: đặt theo `x`, sau đó đẩy các món ra cho hết đè. Thiếu chỗ thì thu nhỏ đều cả kệ, thấp nhất 48%. Vẫn thiếu thì cho đè, mỗi món lộ ít nhất 60% bề ngang.
- Ước tính ở 390 px với món cỡ như web mẫu: 9 món một tầng, thu 70%, mỗi món đè khoảng 21%. Cần đo lại bằng món thật.
- Thu nhỏ và đẩy ra chỉ để vẽ, không ghi ngược vào dữ liệu. Nhờ vậy mở ở điện thoại rồi mở lại ở máy tính không làm kệ bị lệch.

### Cùng một link trên điện thoại và máy tính

| Giống nhau | Khác nhau |
|---|---|
| Món, màu, chữ khắc, tầng, thứ tự trái sang phải, màu tường, tên, tổng tiền, mã đối chiếu | Chữ nằm trên hai tầng riêng (điện thoại) hay cùng tầng với món (máy tính); khoảng cách và cỡ món |

Bề ngang tới 860 px dùng cách xếp điện thoại, như web mẫu. **Hệ số thu nhỏ phải tính theo cả bề ngang ở 768 px**: web mẫu để món bé ở giữa và trống hai bên.

`/xem-ke` mở ra ở chế độ xem: có tên kệ, món, giá, mã, và hai nút "Nhắn shop kệ này", "Sửa kệ này". **Mở link không ghi đè kệ khách đang lưu.** Chỉ khi bấm "Sửa kệ này" mới chép sang, và có "Hoàn tác". Lý do: người nhận link có thể đang có kệ của riêng họ.

### Kéo bằng ngón tay và cuộn trang

| Ngón tay làm gì | Kết quả |
|---|---|
| Vuốt dọc, bắt đầu ở bất cứ đâu, kể cả trên món | Trang cuộn |
| Kéo ngang quá 8 px trên món | Dời món. Khi đã dời thì kéo lên xuống cũng được |
| Giữ 200 ms trên món | Món nhấc lên 6 px, bóng dài ra. Kéo tự do, đổi tầng được |
| Chạm rồi thả, di chuyển dưới 8 px | Mở thẻ món |
| Thả | Món rơi xuống tầng gần nhất trong 190 ms. Thả lên vùng chữ thì về tầng trên |
| Hệ điều hành ngắt giữa chừng | Món về chỗ cũ, không tính là thả |

Lý do: món phủ khoảng 49% diện tích hai tầng ở 390 px, nên "vuốt chỗ trống vẫn cuộn" là chưa đủ.

Cách làm: `touch-action: pan-y` trên món, chặn `touchmove` (listener không passive) sau khi món đã nhấc. Tôi dựng mẫu nhỏ và thử trong Chrome giả lập cảm ứng, cả bốn trường hợp chạy đúng: vuốt nhanh cuộn 162 px, giữ rồi kéo dọc, kéo ngang, kéo ngang rồi dọc. **Safari trên iPhone chưa thử, phải thử trước khi chốt.** Nhớ tắt menu giữ lâu và bôi chọn (`-webkit-touch-callout`, `user-select`).

Chuột: kéo ngay khi di quá 6 px, không cần giữ.

### Thẻ món

- **Điện thoại:** thẻ thay chỗ khay và hàng tổng tiền ở bảng dưới kệ. Thẻ của web mẫu rộng 210 px đè lên chữ và hai món bên cạnh.
- **Máy tính:** thẻ nổi cạnh món, tự lật khi chạm mép.
- Món đang chọn có viền.
- Thứ tự trong thẻ: tên, giá, "Cao 16 cm, không kèm cây" → màu (khi có từ hai màu đã có ảnh) → ô chữ khắc (chỉ món khắc được) → hàng nút **‹ trái, phải ›, đổi tầng** → "Cất đi" và "Xem món".
- "Xong" hoặc phím Esc đóng thẻ. Con trỏ bàn phím quay lại món.
- Nút chính trong thẻ là "Xong". "Xem món" là link thường, vì bấm nhầm sẽ rời kệ.

Các nút dời là bắt buộc. WCAG 2.2 tiêu chí 2.5.7 đòi có cách không cần kéo, và cách đó phải dùng được bằng một lần chạm. Bàn phím không thay được. Web mẫu chưa có.

### Bàn phím

| Phím | Kết quả |
|---|---|
| Tab | Tới từng món: tầng trên trái sang phải, rồi tầng dưới. Trước kệ có link "Bỏ qua kệ" |
| ← → | Dời 2% vùng để món. Giữ Shift thì 10%. Món khác nhường chỗ theo luật đẩy |
| ↑ ↓ | Đổi tầng, giữ `x` |
| Enter, phím cách | Mở thẻ và **đưa con trỏ vào thẻ** |
| Delete, Backspace | Cất món, con trỏ sang món kế bên. Hết món thì sang khay |
| Ctrl+Z, ⌘Z | Hoàn tác, trừ khi đang gõ trong ô chữ |

- Thứ tự thẻ HTML phải theo thứ tự nhìn thấy sau mỗi lần dời.
- Đọc thành lời khi xong một việc: "Chậu đứng, tầng dưới, thứ 2 trong 4 món." Không đọc theo từng bước phím.
- Vị trí nằm trong tên món: "Chậu đứng, 149.000đ, tầng trên, thứ 1 trong 3 món."
- Bật giảm chuyển động: món đặt thẳng vào chỗ, không rơi.

### Dọn trống và hoàn tác

**Không hỏi "Bạn chắc chưa?". Dọn ngay, rồi cho hoàn tác.** Hỏi lại làm chậm mọi người; hoàn tác chỉ cần khi lỡ tay.

- Thông báo "Đã dọn 8 món. **Hoàn tác**" hiện 8 giây, dừng đếm khi con trỏ hoặc phím đang ở trong đó.
- Nút "Hoàn tác" ở hàng dưới còn dùng được tới lần đổi tiếp theo, nên lỡ 8 giây vẫn cứu được.
- Nhớ một bước, cho các việc: dọn trống, cất đi, dàn đều, lấy kệ bày sẵn, dời món, sửa kệ từ link. Trả lại đủ vị trí, chữ khắc, màu tường.
- Thông báo nằm **trên** hàng tổng tiền, không đè nút. Web mẫu đè lên cả giá lẫn nút nhắn shop.

"Đổi chỗ" xếp ngẫu nhiên, khách không đoán được kết quả. **Thay bằng "Dàn đều"**: giữ thứ tự, chia lại khoảng cách.

### Thêm từ khay

1. Bấm là thêm, không phải kéo. Khay không nhận kéo, để vuốt ngang không bị nhầm.
2. Chọn tầng còn trống nhiều hơn, đặt vào khe lớn nhất. Khe hẹp thì dàn lại tầng đó, giữ thứ tự.
3. Món rơi xuống trong 190 ms. Đọc: "Đã thêm chậu đứng vào tầng trên. 5 món."
4. Con trỏ bàn phím **ở lại khay** để thêm tiếp.
5. Cho thêm trùng món. Món đã có trên kệ thì ô khay ghi số "2".
6. Mỗi ô có tên ngắn dưới ảnh trên máy tính. Trên điện thoại tên nằm trong nhãn đọc và hiện trong thông báo.
7. Cuối khay có ô "Tất cả".

### Đủ 18 món

Không khóa khay. Bấm món thứ 19 thì hiện "Kệ đủ 18 món rồi. Cất bớt một món để thêm món này." Kệ không đổi. Lý do: nút xám không nói được vì sao. Từ món thứ 16, hàng tổng ghi "16 trong 18 món". Lấy kệ bày sẵn là **thay** kệ đang có, nên không bao giờ vượt.

### Kệ trống

Hai tầng và chữ vẫn ở đó. Tầng trên có câu "Kệ đang trống. Bấm một món ở dưới để bày lên." Tầng dưới có nút "Lấy một kệ bày sẵn", cuộn tới phần 2. Khay giữ nguyên. Nút nhắn shop đổi thành "Hỏi shop", không để nút xám. Tải lại trang thì kệ vẫn trống, vì khách đã cố ý dọn.

### Tên trên kệ

Cho **16 ký tự**, đếm sau khi gộp dấu (NFC) và cắt theo chữ nhìn thấy. Chữ co lại để vừa một dòng, không cắt dấu. Quá dài thì ghi "Tối đa 16 ký tự", không lẳng lặng bỏ chữ cuối.

## 3. Màu

### Bảng tối

| Token | Biến | Tối | Ghi chú |
|---|---|---|---|
| nền | `--nen` | `#1c0a14` | Mận rất sẫm, không phải đen |
| hộp | `--hop` | `#2c1320` | Hộp thoại, thanh đáy |
| ô nhập | `--o` | `#241019` | |
| chữ | `--chu` | `#fbe9ea` | Đã là chữ trên mảng mận |
| chữ phụ | `--phu` | `#cda9b6` | |
| đường kẻ | `--ke` | `#47263a` | Chỉ để ngăn, không dùng làm viền nút |
| đường kẻ đậm | `--ke-dam` | `#94697c` | Viền ô nhập, nút viền |
| nhấn | `--nhan` | `#d9291c` | Giữ son. Hover: `#bb2318` |
| chữ trên nhấn | `--tren-nhan` | `#ffffff` | |
| mảng đậm | `--tu` | `#3a1026` | Đúng màu mận, trong bảng tối nó sáng hơn nền |
| chữ trên mảng đậm | `--tu-chu` | `#fbe9ea` | |
| viền focus | `--vien-focus` | `#f4c6cf` | Hồng tường |
| **chữ nhấn (thêm)** | `--chu-nhan` | `#ff8f7d` | Link, chữ báo lỗi |

Token thêm là cần thiết: son làm **chữ** trên nền tối chỉ đạt 3,88:1, trên hộp 3,51:1. Son chỉ làm mảng nút.

Mảng mận và nền tối chỉ lệch 1,16:1, nên thêm một nét `--ke` ở mép trên mảng đậm.

**Tường không đổi theo sáng tối.** Màu tường là lựa chọn của khách và nằm trong link. Hai người mở cùng link phải thấy cùng cái kệ.

| Cặp, bảng tối | trên nền | trên hộp | trên ô nhập | Cần |
|---|---|---|---|---|
| chữ | 16,27 | 14,70 | 15,43 | 4,5 |
| chữ phụ | 9,02 | 8,15 | 8,55 | 4,5 |
| chữ nhấn | 8,59 | 7,76 | 8,15 | 4,5 |
| đường kẻ đậm | 4,14 | 3,74 | 3,93 | 3 |
| viền focus | 12,54 | 11,32 | 11,89 | 3 |
| mảng nút son | 3,88 | 3,51 | 3,68 | 3 |
| đường kẻ (trang trí) | 1,46 | 1,32 | 1,38 | không đòi |

| Cặp khác, dùng cho cả hai bảng | Tỉ lệ | Cần |
|---|---|---|
| chữ trên nhấn / nhấn | 4,90 | 4,5 |
| chữ trên nhấn / nhấn khi hover | 6,24 | 4,5 |
| chữ trên mảng đậm / mảng đậm | 14,00 | 4,5 |
| chữ trên mảng đậm ở 82% / mảng đậm | 9,72 | 4,5 |
| Logo nền tối: chữ `#f4c6cf` / dấu `#f0523c` trên `#1c0a14` | 12,54 / 5,42 | 3 |

### Bảng sáng đang có

| Cặp | trên nền `#fdf4f2` | trên hộp `#fff8f6` | trên ô `#ffffff` | Kết quả |
|---|---|---|---|---|
| chữ `#3a1026` (cũng là viền focus) | 15,13 | 15,61 | 16,38 | Đạt |
| chữ phụ `#7a5265` | 6,02 | 6,21 | 6,52 | Đạt |
| son `#d9291c` làm chữ | 4,53 | 4,67 | 4,90 | Đạt sát mức |
| **đường kẻ đậm `#b48c9a`** | **2,71** | **2,80** | **2,93** | **Không đạt 3:1** |
| đường kẻ `#ecd3d5` (trang trí) | 1,31 | 1,35 | 1,41 | Không đòi |

**Sửa:**

- `--ke-dam: #a1727f` → 3,71 / 3,83 / 4,02.
- Thêm `--chu-nhan: #b92015` → 5,91 / 6,10 / 6,40. Dùng cho chữ đỏ cỡ thường. Son giữ nguyên cho nút và dấu logo.

### Sáu màu tường

"Bảng" là dải điều khiển dưới kệ: màu tường trộn 12% mận.

| Tường | chữ / tường | dấu logo / tường | chữ / bảng | nút (tường trên chữ) | gợi ý mờ 72% / bảng | viền ô màu 45% / bảng | focus `#3a1026` / tường | chữ / ô khay |
|---|---|---|---|---|---|---|---|---|
| Hồng `#f4c6cf` | 10,78 | 3,23 | 8,61 | 10,78 | 4,65 | **2,45** | 10,78 | 10,87 |
| Xanh trời `#cfe0ef` | 10,99 | 3,44 | 8,70 | 10,99 | 4,52 | **2,37** | 12,14 | 10,54 |
| Vàng bơ `#f6d98a` | 11,86 | 3,55 | 9,41 | 11,86 | 4,95 | **2,53** | 11,86 | 11,46 |
| Xanh lá xám `#b9cfc0` | 7,55 | 3,50 | 6,03 | 7,55 | **3,51** | **2,08** | 9,94 | 7,88 |
| Xanh rêu `#0f4a40` | 8,87 | 5,70 | 9,68 | 8,87 | 5,86 | 3,25 | **1,62** | **3,61** |
| Đỏ mận `#5b1a33` | 10,49 | 6,37 | 10,83 | 10,49 | 6,29 | 3,36 | **1,28** | **3,92** |

Số **đậm** là không đạt. Cách sửa:

| Lỗi | Sửa | Sau khi sửa |
|---|---|---|
| Viền focus gần như biến mất trên rêu và mận | Trong khu kệ, viền focus dùng màu chữ của tường `--tc`, dày 3 px | 8,87 và 10,49. Thấp nhất trong sáu tường: 7,55 |
| Chữ gợi ý trong ô tên trên tường xanh lá xám | Độ mờ 72% → 88% | Thấp nhất 4,81 |
| Viền ô màu | 45% → 70% | Thấp nhất 3,39 |
| Chữ trên ô khay ở tường rêu, mận | Lỗi này chỉ xảy ra nếu thêm tên món vào ô. Đặt tên **dưới** ô, trên bảng | Thấp nhất 6,03 |

**Không dùng nút son trên tường hay trên bảng.** Son trên bảng chỉ đạt 2,25 đến 2,87 ở cả sáu màu. Trên tường, nó trượt ở lá xám (2,98), rêu (2,07) và mận (2,61). Nút "Nhắn shop cả kệ" giữ nền màu chữ, chữ màu tường, như web mẫu. Dấu trên logo tiếp tục đổi theo tường.

## 4. Giữ màu hồng khỏi thành shop đồ chơi

Nhìn web mẫu, cảm giác đồ chơi đến từ thú mắt to có mặt ở hầu hết các phần. Các mảng màu là nét riêng của bộ nhận diện, nên giữ.

**Màu**
1. Sáu màu tường, kể cả hồng, chỉ làm **tường phía sau món**: kệ, ô tủ, mảng trang chủ, và bao bì. Không làm nút, viền hay nền trang.
2. Mảng màu nào cũng có mặt kệ và món đứng trên đó. Không tô mảng trống.
3. Ô tủ lấy màu theo mã món (`tuongCuaMon`), nên một món ở trang nào cũng một màu.
4. Màu tường không đổi theo sáng tối.
5. Son cho nút chính, dấu logo, mép ô tủ và một mảng cuối trang chủ.

**Chữ**
6. Phudu 700 viết hoa chỉ cho H1, H2 và tên kệ. Nút, giá, tên món, nhãn dùng SN Pro.
7. Một phần chỉ có một dòng Phudu. Không nghiêng, không bóng, không viền chữ, không uốn theo hình.
8. Chữ nội dung từ 16 px, dòng 1,6, không quá 65 ký tự một dòng. Giá dùng số đều cột.

**Khoảng cách và hình khối**
9. Khoảng giữa hai phần: 64 px trên điện thoại, 112 đến 128 px trên máy tính. Bên trong phần thì dày: tên, giá, cm, màu đi sát nhau.
10. Bo góc nhiều nhất 6 px, ảnh và ô món không bo. Không viên thuốc, không vòng tròn trang trí.
11. Nét ngang của kệ là chi tiết trang trí duy nhất. Không hoa văn, đốm, tim, sao, mặt cười.
12. Món rơi thẳng xuống trong 190 ms, chạm kệ thì nhún một lần 250 ms rồi đứng yên, bóng hiện dần. Tổng tiền chạy tới số mới trong 300 ms. Không lắc, không pháo giấy. Máy bật giảm chuyển động thì tắt hết.

**Ảnh**
13. Mỗi phần có ảnh thì ít nhất một ảnh thật trong phòng. Ảnh thật rộng hết màn hình trên điện thoại.
14. Kệ mặc định có tối đa ba màu nhựa. Màu trầm (xám đá, kem, nâu đất, rêu) chiếm từ hai phần ba.
15. Kệ mặc định xen món cao, vừa, thấp. Có ít nhất một món dùng việc gì đó: hộp bút, chậu, đồng hồ.
16. Không món nào có mặt mũi ở trang chủ bản đầu.
17. Mỗi món có một ảnh cận thấy đường lớp in. Che đường lớp thì nhìn như nhựa đồ chơi đúc sẵn.

**Lời**
18. Nói chỗ đặt, số đo, việc món làm được: "Chậu cao 16 cm, có khay hứng nước."
19. Không dùng: bé, đồ chơi, xinh, yêu, cưng, quà nhỏ xinh. Không biểu tượng cảm xúc, không dấu chấm than.
20. Không gọi khách bằng tên thân mật. Xưng "shop" và "bạn".

**Phép thử trước khi duyệt:** chụp trang chủ rồi chuyển sang trắng đen. Nếu vẫn thấy rõ tiêu đề, món và nút thì bố cục đang đứng bằng chữ và ảnh, không nhờ màu.

## 5. Câu chữ cho kệ

`{…}` là chỗ web tự điền. Giá là ví dụ.

**Đầu kệ**

| Chỗ | Câu |
|---|---|
| Tiêu đề, chưa có tên | Bày một góc / cho riêng mình |
| Tiêu đề, có tên | Bày một góc / của {An Nhiên} |
| Ghi chú hình | Hình xem thử, cỡ món đã chỉnh cho dễ nhìn. Số cm ghi ở từng món. |
| Link cạnh ghi chú | Xem đúng tỉ lệ |
| Gợi ý lần đầu, điện thoại | Kéo ngang để dời. Giữ món rồi kéo để đổi tầng. |
| Gợi ý lần đầu, máy tính | Kéo món để dời, bấm vào món để xem. |

Gợi ý hiện dưới kệ, tắt hẳn sau lần dời đầu tiên.

**Nút và nhãn**

| Chỗ | Câu |
|---|---|
| Nhãn khay | Bấm để bày lên kệ |
| Ô cuối khay | Tất cả {12} món |
| Nhãn màu tường | Màu tường: {hồng} |
| Ô tên | Kệ của, gợi ý trong ô: Tên bạn |
| Chia lại khoảng cách | Dàn đều |
| Xóa hết | Dọn trống |
| Lùi một bước | Hoàn tác |
| Tổng | {8} món, {780.000đ}. Chưa gồm phí giao. |
| Nút chính | Nhắn shop cả kệ |
| Gửi cho người khác | Chép link kệ |
| Link bỏ qua | Bỏ qua kệ |

**Thẻ món**

| Chỗ | Câu |
|---|---|
| Thông tin | {Chậu đứng}, {149.000đ}. Cao {16} cm, không kèm cây. |
| Ô khắc | Khắc chữ (không bắt buộc). Tối đa {8} ký tự. |
| Dời | Sang trái, Sang phải |
| Đổi tầng | Xuống tầng dưới / Lên tầng trên |
| Bỏ khỏi kệ | Cất đi |
| Mở trang | Xem món |
| Đóng | Xong |

**Thông báo**

| Khi | Câu |
|---|---|
| Thêm món | Đã bày {chậu đứng} lên tầng {trên}. |
| Cất một món | Đã cất {chậu đứng}. **Hoàn tác** |
| Dọn trống | Đã dọn {8} món. **Hoàn tác** |
| Lấy kệ bày sẵn | Đã thay bằng kệ {Bàn làm việc}. **Hoàn tác** |
| Hoàn tác xong | Đã xếp lại như trước. |
| Đủ 18 món | Kệ đủ 18 món rồi. Cất bớt một món để thêm món này. |
| Món bắt đầu đè nhau | Tầng {dưới} hơi chật. Dời bớt lên tầng {trên} cho dễ nhìn. |
| Tên quá dài | Tối đa 16 ký tự. |
| Chép link xong | Đã chép link. Dán vào tin nhắn để gửi. |
| Không chép được | Máy không cho chép. Bấm giữ dòng dưới để chép. |
| Không lưu được trên máy | Trình duyệt đang chặn lưu. Chép link để giữ kệ này. |

**Kệ trống**

| Chỗ | Câu |
|---|---|
| Trên kệ | Kệ đang trống. Bấm một món ở dưới để bày lên. |
| Nút | Lấy một kệ bày sẵn |
| Tổng | Chưa có món nào |
| Nút nhắn | Hỏi shop |

**Mở link**

| Khi | Tiêu đề | Câu | Nút |
|---|---|---|---|
| Hỏng hết | Không mở được kệ này | Link bị thiếu hoặc bị cắt khi gửi. Nhờ người gửi chép lại link, hoặc bày kệ mới. | Bày kệ mới, Hỏi shop |
| Thiếu vài món | | {2} món trong link không còn bán nên không hiện. Các món khác vẫn đúng chỗ. | Hỏi món thay |
| Giá đã đổi | | Giá tính theo hôm nay, có thể khác lúc kệ được gửi. | |
| Bấm sửa khi đã có kệ | | Đã thay kệ của bạn bằng kệ này. **Hoàn tác** | |

Có món không còn thì mã đối chiếu phải tính lại từ các món còn hiện, và ghi mã mới.

**Trước khi nhắn shop:** "Màu và cỡ trên màn hình có thể lệch chút so với món thật. Shop gửi hình cho bạn duyệt trước khi in." Câu thứ hai là lời hứa, dung phải xác nhận trước khi lên web.

**Zalo, Instagram:** "Đã chép lời nhắn. Mở {Zalo} rồi dán vào khung chat."
