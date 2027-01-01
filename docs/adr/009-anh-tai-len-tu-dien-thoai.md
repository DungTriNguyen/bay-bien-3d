# ADR-009: Ảnh tải lên từ điện thoại, thu nhỏ trên máy và lúc dựng web

- **Trạng thái:** Đã chấp nhận, 02/01/2027.

## Bối cảnh

Chủ shop cần tự thay ảnh và thêm món từ điện thoại. Cách đang có là đặt ảnh gốc vào `assets-src/`, chạy `npm run anh` trên máy tính rồi commit các cỡ ảnh. Mỗi ảnh cần năm hay sáu cỡ, hai định dạng AVIF và WebP. Ảnh trên kệ còn phải tách nền.

Giới hạn phải theo:

- Trình duyệt không xuất được AVIF, Safari không xuất được WebP.
- Worker gói miễn phí chỉ có 10 ms xử lý cho mỗi lần gọi, không thu nhỏ ảnh được.
- Ảnh điện thoại nặng 3 đến 8 MB và thường kèm tọa độ nơi chụp. Repo lại công khai.

## Quyết định

**1. Điện thoại thu nhỏ một lần, lúc dựng web mới làm đủ các cỡ.**

| Chặng | Việc |
|---|---|
| Trên điện thoại | Vẽ lại ảnh, cạnh dài tối đa 1.800 px, JPEG. Vẽ lại nên tọa độ và tên máy chụp mất theo. Tính luôn thông số ghi vào `anh.json` |
| Đưa lên | Ảnh vào `anh-shop/<tên>.<mã>.jpg` hoặc `.png`, cùng một commit với các tệp nội dung |
| Lúc dựng web | `scripts/anh-shop.ts` làm các cỡ AVIF và WebP vào `public/anh/`, không đưa lên Git |

Mã của ảnh tải lên bắt đầu bằng `s`, ví dụ `s1a2b3c4d`, tính từ nội dung ảnh. Nhờ chữ `s` mà lúc dựng web biết ảnh nào còn phải làm, và Git bỏ qua đúng các tệp đó.

**2. Chưa bấm "Đưa lên web" thì ảnh chưa rời khỏi điện thoại.** Ảnh đang chờ nằm trong bộ nhớ của trình duyệt (IndexedDB), đóng trang mở lại vẫn còn.

**3. Tách nền bằng Cloudflare Images**, lệnh [`segment: "foreground"`](https://developers.cloudflare.com/images/optimization/features/#segment), gọi qua binding `IMAGES`. Gói miễn phí cho [5.000 lượt mỗi tháng, hết lượt thì báo lỗi chứ không tính tiền](https://developers.cloudflare.com/images/pricing/#images-free). Máy chủ hỏi GitHub xem khóa có quyền ghi repo này không rồi mới tách, để người lạ không dùng ké lượt. Ảnh đã tách nền sẵn, ví dụ nhấn giữ vào món trong ứng dụng Ảnh của iPhone, thì dùng luôn. Trang tự cắt sát món, vì đáy ảnh là chỗ chạm mặt kệ.

**4. Không xóa ảnh cũ.** Tên ảnh có mã nên ảnh mới không đè ảnh cũ. Lấy lại bản cũ của món thì ảnh cũ về theo.

**5. Món hết là hàng mẫu khi đủ bốn thứ:** có ngày in thử, có ảnh món shop in, không còn ảnh tác giả, có hình trên kệ. Trang tự tính, chủ shop không phải nhớ luật. Thiếu một thứ thì món trở lại là hàng mẫu.

## Đường đi thêm trên GitHub

Thêm vào danh sách ở `src/domain/quan-tri.ts`:

- `POST git/blobs`, tối đa 3 MB. Máy chủ chuyển nguyên khối, không đọc bên trong vì chỉ có 10 ms. Khối chưa nằm trong commit nào thì chưa đổi gì trên repo.
- Trong `git/trees` được trỏ tới khối ảnh, nhưng chỉ ở `anh-shop/`, đuôi `.jpg` hoặc `.png`, tên đúng kiểu. Vẫn không xóa được tệp, không ghi được chỗ khác.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Cloudflare Images thu nhỏ ngay lúc khách xem | Hết 5.000 lượt trong tháng thì ảnh mới không hiện. Ảnh làm sẵn không có giới hạn đó |
| Cất ảnh ở R2 | Phải qua bước thanh toán, và ảnh tách khỏi lịch sử của món |
| Tách nền ngay trên điện thoại | Thư viện và mô hình nặng vài chục MB, loại hay dùng có giấy phép AGPL |
| Làm đủ các cỡ trên điện thoại | Không xuất được AVIF |

## Hệ quả

- Mỗi ảnh món thêm khoảng 2 đến 3 giây dựng web, ảnh trên kệ dưới 1 giây. Bản đã làm được cất trong `.next/cache/anh-shop/`, nên bật "Build cache" trên Cloudflare thì ảnh cũ không phải làm lại.
- Repo lớn dần, mỗi ảnh món khoảng 300 đến 700 KB.
- Ảnh đã đưa lên thì ở lại trong lịch sử của repo công khai, kể cả khi bỏ khỏi món. Trang nhắc điều này.
- Tách nền không chạy khi dựng thử trên máy, vì bản giả lập của Cloudflare không có lệnh này. Bài thử dùng máy chủ giả.
