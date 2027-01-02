# BÀY BIỆN: KẾ HOẠCH WEB (v1.1)

> Cập nhật: 02/01/2027. dung đã giao tự lên kế hoạch và tự làm, nên bản này **đang được làm theo**, không chờ duyệt.
>
> ❓ chỉ dung trả lời được. 🧪 số tạm, phải thay trước khi bán.
>
> Repo này công khai. Giá vốn, so giá đối thủ và rủi ro kinh doanh nằm ở thư mục `rieng/` trên máy dung, đã chặn trong `.gitignore`, không đưa lên GitHub.

## 1. Tóm tắt

- **Làm gì:** web trưng bày đồ in 3D để bày kệ, bày bàn. Khách tự xếp món lên một cái kệ, đổi màu tường, rồi nhắn shop đặt cả kệ. Không giỏ hàng, không thanh toán.
- **Repo:** https://github.com/DungTriNguyen/bay-bien-3d, công khai. Thư mục trên máy: `D:\bay-bien-3d`.
- **Cách làm:** phần kỹ thuật (SEO, hai ngôn ngữ, luật giá, bài thử) chép từ web Khắc. **Phần nhìn thấy theo bộ nhận diện Bày Biện, không theo Khắc**, kể cả đầu trang.
- **Đang ở đâu:** web đã ở địa chỉ tạm https://bay-bien-3d.nguyentridung21032003.workers.dev, chưa lên Google. Repo nối thẳng với Cloudflare, **gộp vào `main` là web đổi theo**.
- **Đang làm:** phần khách xem và trang quản trị đã xong, dung tự sửa được mọi nội dung trên điện thoại. Việc kế tiếp cần hàng thật: in thử, chụp ảnh.
- **Mở web:** sau Khắc, khi đủ 6 món mở bán đã in thật và có ảnh. Mốc nhắm tới là cuối tháng 4/2027.

## 2. Đã chốt

| Việc | Chốt | Vì sao |
|---|---|---|
| Cách bán | Bán theo kệ, món lẻ vẫn mua được | Khách trả cho công phối, không phải cho từng cái bình |
| Giảm giá khi mua cả kệ | Không. Tổng luôn bằng cộng từng món. Đổi màu cho hợp nhau thì miễn phí | Khách tự thêm bớt món, có giảm giá thì phải giải thích lúc nào mất |
| Chia hàng với Khắc | Một mẫu in và một từ khóa chính chỉ ở một web | Hai web không giành khách của nhau |
| Khắc chữ | Để sẵn trong web, chưa mở cho món nào | Chưa in thử nên chưa biết chữ nhỏ nhất đọc được |
| Tầng của kệ | Luôn hai tầng để món | Một link mở ở máy nào cũng ra cùng một kệ |
| Vị trí món | Tỉ lệ trong vùng để món của tầng, không phải cả bề ngang | Trên máy tính, chữ chiếm nửa tầng |
| Tên trên kệ | Tối đa 16 ký tự | "Nguyễn Phượng" dài 13 |
| Điện thoại | Vuốt dọc luôn cuộn trang. Kéo ngang thì dời. Giữ 200 ms thì nhấc sang tầng khác. Có nút dời cho người không kéo được | Món phủ khoảng nửa cái kệ, vuốt để đọc tiếp rất dễ trúng món |
| Xóa hết | "Dọn trống" chạy ngay, có "Hoàn tác" | Nhanh hơn hỏi lại |
| Mở link kệ của người khác | Chỉ xem. Bấm "Sửa kệ này" mới chép sang, và hoàn tác được | Không làm mất kệ của người nhận |
| Màu tường | Không đổi theo sáng tối | Hai người mở cùng link phải thấy cùng cái kệ |
| Hình dáng web | Bốn web của shop phải nhìn khác nhau ngay từ đầu trang. Mỗi web theo bộ nhận diện của nó | dung yêu cầu ngày 30/12/2026 |
| Màu tường | Sáu màu chỉ làm tường phía sau món: kệ, ô tủ, mảng trang chủ. Chữ, nút, nền trang giữ mận, son, kem hồng | Đây là nét riêng của bộ nhận diện |
| Nhật ký máy chủ | Không ghi địa chỉ trang khách mở | Link kệ có tên khách |
| Đếm lượt | Đếm lượt mở trang, lượt mở hộp nhắn, lượt gửi. Không biết ai, không có tên hay kệ của khách. Xem số ở trang quản trị, mục Số lượt (ADR-010) | Biết món nào đáng in tiếp mà vẫn giữ lời hứa không theo dõi khách |
| Trang quản trị | Ở `/quan-tri`, lưu thẳng vào GitHub, khoảng 2 phút sau web đổi. Không có ô cho giá vốn hay thông tin khách, vì repo công khai. Lý do ở ADR-008 | Trang của khách vẫn nhanh, lùi lại được bản cũ, không tốn thêm tiền |
| Mã món, id màu, id tường | Không bao giờ dùng lại mã cũ cho món khác | Link khách đã gửi phải còn đúng |

## 3. Sáu món mở bán, sáu món sắp có

**Mở bán trước:** hai chậu P4-04 và P4-05, hai bình P4-07 và P4-08, ống bút P4-02, bục P4-12. Sáu món còn lại vẫn có trang, ghi "Sắp có", chưa đặt được và không có trên khay.

- Chọn chậu P4-05 thay cho P4-06 vì P4-06 mới có một màu và có người báo tệp lỗi khi cắt lớp.
- Chọn ống bút P4-02 vì giá vừa tầm nhất để ghép kệ ba món khoảng 350.000đ.
- **Chậu phải giữ nước qua đêm không thấm rồi mới bán.** Chưa thử thì web không nói chậu giữ được nước.
- Thêm một món vào đợt bán: đổi `trangThai` của món đó trong `mon.json` thành `nhan-dat`.

Mẫu đều là CC0, CC BY hoặc CC BY-SA. Số đo và giá là số tạm 🧪 cho tới khi in thử. Chưa món nào được shop in.

| Mã | Món | Mẫu gốc | Giấy phép | Giá 🧪 |
|---|---|---|---|---|
| P4-01 | Ống bút mây đan | [JamesThePrinter](https://www.printables.com/model/202588-woven-pencil-holder) | CC0 | 149.000đ |
| P4-02 | Ống bút gân xoắn | [DonaldSayers](https://www.printables.com/model/198024-tactile-spiral-vase-pen-cup) | CC BY-SA 4.0 | 99.000đ |
| P4-03 | Hộp bút vuông bo góc | [GuideHarbour Studio](https://www.printables.com/model/1962702-rounded-square-pen-pot-desk-organiser) | CC BY 4.0 | 79.000đ |
| P4-04 | Chậu sáu cạnh liền đĩa | [Catdad Workshop](https://www.printables.com/model/225682-hexagonal-planter-v2-vase-mode) | CC BY-SA 4.0 | 129.000đ |
| P4-05 | Chậu sáu cạnh gân sóng | [hitchhiker4200](https://www.printables.com/model/230192-a-self-watering-planter-one-print-in-spiral-vase) | CC0 | 109.000đ |
| P4-06 | Chậu sen đá có khay | [justbuchanan](https://www.printables.com/model/157629-succulent-planter-with-drainage-tray) | CC BY 4.0 | 139.000đ |
| P4-07 | Bình xoáy bầu | [KPV](https://www.printables.com/model/195315-twisted-vase) | CC BY 4.0 | 189.000đ |
| P4-08 | Bình xoắn sáu cạnh | [Steve DeGroof](https://www.printables.com/model/283152-centerpiece-vase-bud-vase-7-variations) | CC0 | 119.000đ |
| P4-09 | Lọ gân nhỏ | [MARGRAF ITALY](https://www.printables.com/model/1892778-reedarc-small-fluted-vase-for-dried-stems-110-mm) | CC BY 4.0 | 89.000đ |
| P4-10 | Đồng hồ để bàn kiểu xưa | [gleonard3](https://www.printables.com/model/334766-mid-century-modern-desk-clock-scaled-to-56) | CC BY 4.0 | 279.000đ |
| P4-11 | Khối vòng Mobius | [roman_hegglin](https://www.printables.com/model/256082-interlocking-3d-moebius-sculpture) | CC BY 4.0 | 149.000đ |
| P4-12 | Bục kê chữ U | [Hotend](https://www.printables.com/model/378020-customisable-display-shelf-riser) | CC0 | 79.000đ |

- **In thử trước tiên: P4-04, chậu sáu cạnh liền đĩa.** Thử được nước, tách nền và chiều cao có cây trong một lần.
- Giấy phép và số phiên bản lấy từ trang mẫu trên Printables, xem ngày 29/12/2026. Lưu ảnh chụp trang mẫu trước khi in để bán.
- Mẫu P4-06 và P4-12 đều ghi là tác giả tự vẽ, xem ngày 30/12/2026. Với P4-06 có người báo tệp bị lỗi khi cắt lớp bằng PrusaSlicer, phải mở tệp kiểm trước khi in.
- **Đồng hồ P4-10 không phải hợp quy**, theo cách đọc của Claude, chưa hỏi luật sư. [Thông tư 36/2026/TT-BKHCN](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/36-bkhcn.signed.pdf) có hiệu lực từ 01/07/2026. Hai mục về thiết bị điện (mục 4 và mục 9) loại thiết bị chỉ chạy pin, và cả danh mục không có đồng hồ. Chỉ đúng khi dùng máy kim thường, không thu phát sóng.
- Bản xem thử dùng ảnh của tác giả, có nhãn "Ảnh tác giả". Bốn món P4-03, P4-05, P4-08, P4-12 dùng hình dựng từ mẫu, có nhãn "Hình xem thử". Mở bán thì thay hết bằng ảnh shop tự chụp.
- **Chưa bán:** đèn, thú nhỏ, món có khớp cử động.
- Trang Noel và Tết 2028 lên từ tháng 10/2027.

**Sáu kệ bày sẵn**, mỗi kệ một màu tường, chỉ dùng sáu món mở bán. Giá 🧪 là cộng từng món, không giảm.

| Kệ | Số món | Tổng 🧪 |
|---|---|---|
| Bàn làm việc, mở sẵn trên trang chủ | 3 | 347.000đ |
| Phòng khách | 5 | 635.000đ |
| Bệ cửa sổ | 3 | 317.000đ |
| Kệ sách | 3 | 307.000đ |
| Kệ tivi | 5 | 665.000đ |
| Phòng ngủ | 3 | 327.000đ |

**Ảnh mỗi món:** chụp ngang tầm món, nền trắng hoặc xám trơn, bóng đổ sang phải, cùng tầm máy, cạnh dài từ 1.000 px. Thêm ảnh trên tay, cận chất nhựa, trong phòng thật. Đo bằng thước, ghi milimét.

## 4. Trang và từ khóa

Lượt tìm trung bình mỗi tháng ở Việt Nam, Google Ads qua DataForSEO, tra 29/12/2026, đã làm tròn. Bảng đầy đủ ở `docs/tu-khoa-decor-2026-12-29.csv`.

| Trang | Từ khóa chính | Lượt tìm | Từ đi kèm |
|---|---|---|---|
| `/` | Bày Biện (tên shop) | 90 | đồ bày kệ in 3D |
| `/mon` | đồ decor | 1.900 | đồ trang trí 1.000 |
| `/ke/ban-lam-viec` | decor bàn làm việc | 1.300 | trang trí bàn làm việc 880, đồ decor bàn làm việc 320 |
| `/ke/phong-khach` | đồ decor phòng khách | 390 | decor phòng khách 1.600, đồ trang trí phòng khách 210 |
| `/ke/phong-ngu` | đồ decor phòng ngủ | 390 | decor phòng ngủ 5.400 |
| `/ke/ke-tivi` | trang trí kệ tivi | 320 | decor kệ tivi 110 |
| `/ke/ke-sach` | trang trí kệ sách | 170 | |
| `/ke/goc-cay` | góc chậu cây trong nhà | chưa tra | Tên trên kệ là "Bệ cửa sổ" |
| `/ke/nha-moi`, chưa làm | đồ trang trí nhà cửa | 110 | Không nhắm "quà tân gia", từ đó của Khắc |
| `/chu-de/hop-dung-but` | hộp đựng bút | 1.900 | ống đựng bút 390, hộp đựng bút để bàn 320 |
| `/chu-de/chau-cay` | chậu cây để bàn | 880 | chậu cây nhựa 590, chậu cây mini 320 |
| `/mon/chau-sen-da` | chậu sen đá | 720 | |
| `/chu-de/dong-ho` | đồng hồ decor | 480 | đồng hồ trang trí 390, đồng hồ để bàn 1.900 |
| `/chu-de/binh-hoa` | bình hoa để bàn | 260 | lọ hoa để bàn 210, bình hoa decor 140 |
| `/chu-de/tuong` | tượng decor | 320 | tượng trang trí 210 |
| `/chu-de/noel`, từ 10/2027 | đồ trang trí Noel | 720, tháng 12: 5.400 | cây thông mini 390 |
| `/chu-de/tet`, từ 10/2027 | đồ trang trí Tết | 3.600, tháng 1: 18.100 | trang trí Tết 22.200 |

Tôi đã xem trang kết quả của 11 từ khóa. Điều nên biết trước:

- Shopee có mặt ở hầu hết từ khóa về món. Sau đó là các shop decor và shop văn phòng phẩm.
- "Chậu cây để bàn" và "chậu cây mini" ra nhiều trang bán **cây**, không phải chậu. Lượt tìm thật cho chậu thấp hơn con số.
- "Đồng hồ để bàn" ra nhiều shop chuyên đồng hồ với hàng trăm mẫu, khó chen. Vì vậy trang đồng hồ nhắm "đồng hồ decor".
- "Decor bàn làm việc" và "trang trí kệ tivi" chủ yếu ra **bài gợi ý**. Trang kệ bày sẵn phải có đoạn hướng dẫn cách bày viết riêng, không chỉ liệt kê món.
- Tên miền mới cần nhiều tháng để lên. Thời gian đầu khách đến từ Zalo và mạng xã hội là chính.

**Trang khác, không nhắm từ khóa:** `/lam-rieng`, `/cach-dat`, `/hoi-dap`, `/lien-he`, `/nguon-mau`, `/chinh-sach/[slug]`. **Không lên Google:** `/xem-ke`, `/danh-sach`. Mỗi trang có bản tiếng Anh ở `/en`, như Khắc.

Nhóm nào dưới 3 món thì trang nhóm tự ẩn. Với 6 món mở bán thì chưa nhóm nào đủ, nên lúc mở web **chưa có trang hộp đựng bút, chậu cây, bình hoa**. Trang nào đủ 3 món thì tự hiện lại. Trang chậu cây và bình hoa chỉ thiếu một món mỗi trang.

## 5. Trang chủ

Cái kệ, ba kệ bày sẵn, ảnh thật cạnh hình xem thử (ẩn cho tới khi có ảnh shop chụp), từng món, thước đo kệ nhà bạn, cách đặt và khi nào nhận, hỏi đáp.

Màn đầu trên điện thoại phải thấy đủ cái kệ, khay món, tổng tiền và nút "Nhắn shop cả kệ" ở cỡ 390 × 664. Chi tiết ở `docs/trai-nghiem.md`.

## 6. Kỹ thuật

- Next.js 16.5.3, React 19.3.1, OpenNext 1.21.2, Wrangler 4.177. Worker tên `shelf-3d`, không trùng web khác.
- `src/domain/ke.ts` giữ mọi phép tính của kệ và link. `src/features/ke` chỉ vẽ và bắt thao tác. Không thêm thư viện kéo thả.
- Màu đặt tên theo việc, có bài thử tương phản cho cả sáng và tối.
- Thêm một món hay một kệ chỉ là thêm dữ liệu và ảnh.
- Chỉ tiêu: LCP dưới 2,5 giây, INP dưới 200 ms, CLS dưới 0,1, ảnh màn đầu trên điện thoại dưới 300 KB.

## 7. Thứ tự làm

| Phần | Nội dung | Chờ |
|---|---|---|
| 1. Bản đầu | Nhận diện, sáng tối, 12 món mẫu, 6 kệ bày sẵn, cái kệ kéo thả, `/xem-ke`, lời nhắn cả kệ, "Bày thử lên kệ", thước đo kệ nhà bạn, chính sách nháp, hai ngôn ngữ | |
| 2. Soát trên máy | Tốc độ, giấy phép, hợp quy. Xong | |
| 3. Theo bộ nhận diện | Làm lại phần nhìn thấy. Xong | |
| 4. Mở bán 6 món | Kệ 3 món, trang chủ nhẹ hơn, khối người bán. Xong | |
| 5. Đếm lượt | Đếm lượt xem và lượt nhắn shop, sửa kế hoạch cho khớp việc web đã lên mạng. Xong | |
| 6. Nốt phần khách xem | Món bày chung, link từng món ở chân trang, món to hơn khi kệ ít món. Xong | |
| 7. Quản trị: thông tin shop | Đăng nhập, link chat, người bán, con số cam kết, nút "Đưa lên web", lấy lại bản cũ. Xong | |
| 8. Quản trị: món | Sửa tên, lời, giá, màu, số đo, nhóm của món đang có, chuyển "Sắp có" sang nhận đặt, cả tiếng Anh. Xong | |
| 9. Quản trị: ảnh và món mới | Tải ảnh từ điện thoại, web tự thu nhỏ và tách nền cho kệ (ADR-009). Thêm món mới, vì món nào cũng cần ảnh. Xong | |
| 10. Quản trị: phần còn lại | Sửa, thêm, bỏ, xếp thứ tự kệ bày sẵn, lấy kệ từ link. Sửa hỏi đáp, chính sách. Xem số lượt (ADR-010). Xong | |
| 11. Hàng thật | In thử P4-04 và thử nước qua đêm, thay ảnh, số đo, giá. Ổn thì làm 5 món còn lại của đợt mở bán | dung in và chụp |
| 12. Soát trên mạng | Tốc độ: xong, Lighthouse 100 điểm, LCP 1,1 giây. Còn Safari trên iPhone và trình duyệt trong Zalo | dung mở thử trên điện thoại |
| 13. Mở web | Tên miền, link chat, người bán, chính sách, bỏ chữ nháp, mở cho Google | Các câu ở mục 8 |
| 14. Đợt hai | In thêm P4-01 và P4-03 để đủ ba ống bút, trang "hộp đựng bút" tự hiện | Sáu món đầu bán ổn |

dung tự gộp từng PR. Chưa đưa lên tên miền thật và chưa mở cho Google khi còn dữ liệu mẫu.

**Địa chỉ `workers.dev` không bao giờ lên Google**, web tự chặn. Muốn có khách từ Google thì phải có tên miền riêng, nên mua trước tháng 4/2027. Link kệ khách đã gửi bằng địa chỉ tạm vẫn phải mở được sau khi đổi, nên giữ địa chỉ tạm và chuyển hướng sang tên miền.

## 8. Cần dung ❓

Không câu nào chặn việc viết code.

| Câu hỏi | Đang làm theo | Cần trước |
|---|---|---|
| Tự in hay đặt xưởng, máy gì, khổ, mấy màu? | Tự in, FDM, khổ 256 mm | In thử |
| Link Zalo, Messenger, Instagram, Telegram? | Để trống, có nút chép lời nhắn. Có lúc nào thì tự điền ở trang quản trị | Mở web |
| Tên, địa chỉ, mã số thuế của người bán? | Để trống, web ghi "đang cập nhật". Tự điền ở trang quản trị | Mở web |
| Cọc, đổi trả, giao hàng? | Nháp: cọc 50%, báo lỗi trong 7 ngày, sửa hình 2 lần, giao 1 đến 3 ngày. Trang ghi rõ là nháp | Mở web |
| Gửi hình cho khách duyệt trước khi in? | Có | Mở web |
| Khi nào mở? | Cuối tháng 4/2027 | Hẹn lịch chụp |
| Tên miền nào? | Chưa mua, dùng địa chỉ tạm | Đầu tháng 4/2027 |
| Web có phải thông báo với Sở Công Thương? | Coi là không, vì web không nhận đặt hàng hay thanh toán. "Nhắn shop cả kệ" nằm sát ranh giới nên hỏi Sở một lần. Đây là cách đọc của Claude, chưa hỏi luật sư | Mở web |

## 9. Chưa làm ở bản đầu

Sổ đơn hàng, thanh toán, giỏ hàng, đánh giá, đồ Tết và Noel, thú nhỏ, đèn, giảm giá theo bộ, bài gợi ý ngoài trang kệ.

## Nhật ký

- **v1.1 (02/01/2027):** trang quản trị có thêm kệ bày sẵn, hỏi đáp, chính sách và số lượt xem, lượt nhắn (ADR-010). Kệ xếp được bằng cách kéo thả ở trang chủ rồi dán link vào. Bỏ một kệ thì link cũ của nó mở sang kệ mở sẵn.
- **v1.0 (02/01/2027):** trang quản trị tải được ảnh từ điện thoại, tự tách nền cho hình trên kệ và thêm được món mới (ADR-009). Món tự hết là hàng mẫu khi có ngày in thử, ảnh món shop in, hình trên kệ và không còn ảnh tác giả. Bỏ 53 mục ảnh thừa chép từ web Khắc.
- **v0.9 (02/01/2027):** trang quản trị sửa được món. Trang chạy đúng phần kiểm lúc dựng web trước khi đưa lên, nên phần kiểm chuyển từ `data/` sang `domain/kho.ts`. Thêm món mới dời sang phần 9 cho đi cùng phần tải ảnh.
- **v0.8 (02/01/2027):** dung chưa có tên miền, chưa in, chưa chốt kênh chat, muốn xong phần khách xem rồi làm trang quản trị. Chia trang quản trị thành bốn phần, chọn lưu vào GitHub (ADR-008). Link chat và người bán chuyển sang `src/content/shop.json`.
- **v0.7 (01/01/2027):** web đã lên địa chỉ tạm vì repo được nối với Cloudflare, gộp vào `main` là web đổi theo. Đo tốc độ trên mạng xong, còn thử iPhone và Zalo. Thêm đếm lượt xem và lượt nhắn shop, không lưu gì về khách (ADR-007). Thêm hai câu cần dung: tên miền và hỏi Sở Công Thương. Ghi sẵn đợt hai.
- **v0.6 (01/01/2027):** mở bán 6 món thay vì 12. Kệ mở sẵn còn 3 món, 347.000đ. Sáu kệ bày sẵn soạn lại thành loại 3 món và 5 món. Link kệ cũ có món chưa mở bán vẫn hiện đủ kệ, chỉ tính tiền và đặt phần đang bán. Món nhún khi chạm kệ, tổng tiền chạy số. Thêm khối người bán để trống. Trang chủ bớt bận máy (ADR-006).
- **v0.5 (30/12/2026):** dung thấy web khác bộ nhận diện và giống web Khắc. Làm lại đầu trang, trang chủ, danh sách món, đầu trang món và chân trang theo bộ nhận diện. Đưa lại các mảng màu, ô tủ nhiều màu, vệt nắng và mảng đỏ mà bản đầu đã bỏ. Ba kệ bày sẵn ở trang chủ thành năm trên máy tính, không lặp cái kệ đầu trang.
- **v0.4 (30/12/2026):** dung chưa muốn đưa web lên mạng, nên phần soát trên mạng lùi xuống sau in thử. Chốt nguồn gốc hai mẫu và kết luận hợp quy của đồng hồ.
- **v0.3 (29/12/2026):** gộp ba PR đầu thành một bản đầu, vì tách ra thì PR nào cũng chỉ có nửa web. Đối chiếu giấy phép trên trang mẫu. Kệ "Góc cây" đổi tên thành "Bệ cửa sổ", địa chỉ giữ nguyên.
- **v0.2 (29/12/2026):** dung giao tự quyết. Chốt 12 món, giá tạm, cách kéo trên điện thoại, repo công khai, thứ tự PR.
- **v0.1 (29/12/2026):** bản đầu.
