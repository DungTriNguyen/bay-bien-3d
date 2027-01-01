# ADR-005: Cả cái kệ nằm trong link, không lưu trên máy chủ

- **Trạng thái:** Đã chấp nhận, 29/12/2026.

## Bối cảnh

- Khách xếp kệ xong thì gửi cho bạn bè xem, hoặc gửi cho shop để đặt. Shop phải mở ra đúng cái kệ đó.
- Tên trên kệ và chữ khắc thường là tên người thật.
- Web chưa có trang quản trị và chưa có nơi lưu dữ liệu.
- Link đi qua nhiều app chat. App có thể cắt link dài, tự đổi ký tự có dấu, hoặc gắn thêm tham số vào cuối.

## Quyết định

**1. Link chứa đủ cái kệ.** Trang `/xem-ke` đọc link ngay trong trình duyệt. Luật ghi và đọc nằm ở `src/domain/ke.ts`, bài thử ở `tests/don-vi/ke.test.ts`.

```
/xem-ke?k=1.<tường>.<tên>.(<số mã>.<màu>.<tầng và chỗ>.<chữ khắc>)*.<mã đối chiếu>
```

| Phần | Ghi gì |
|---|---|
| `1` | Phiên bản của định dạng |
| Tường | `hong` `troi` `bo` `la` `reu` `man` |
| Tên | Tên trên kệ, tối đa 16 ký tự. `-` là để trống |
| Số mã | Mã món bỏ phần `P4-`, ví dụ `P4-04` ghi là `04` |
| Màu | id màu nhựa trong `mau-nhua.json` |
| Tầng và chỗ | `a` là tầng trên, `b` là tầng dưới, rồi ba chữ số từ `000` đến `999` tính theo bề ngang phần để món |
| Chữ khắc | Tối đa 20 ký tự. `-` là không khắc |
| Mã đối chiếu | 4 ký tự, băm từ tường, món, màu, tầng, chữ khắc và thứ tự |

- Bốn phần trong ngoặc lặp lại cho từng món, tối đa 18 món.
- Link chỉ dùng chữ không dấu, số và ba ký tự `.` `-` `_`. Tên và chữ khắc ghi bằng base64url, nên app chat không tự đổi được. Base64url không phải mã hóa: ai có link cũng đọc được.
- Chỗ đứng tính theo phần nghìn, không theo điểm ảnh. Điện thoại và máy tính mở cùng một link thì thấy cùng thứ tự món.
- Nhích một món mà không đổi thứ tự thì mã đối chiếu giữ nguyên. Đổi tên trên kệ cũng không đổi mã.

**2. Người lạ có thể sửa link, nên sai phần nào bỏ phần đó.** Màu tường lạ thì về màu hồng. Món nghỉ bán hoặc hết màu thì bỏ khỏi kệ và báo cho người xem (`biBo`). Món chưa mở bán (`sap-co`) vẫn vẽ trên kệ, nhưng không tính tiền, không vào mã và lời nhắn, kèm câu báo (`tachCho`, thêm ngày 01/01/2027). Mã ở cuối thiếu hoặc không khớp thì báo link bị thiếu (`thieu`). Giá không nằm trong link, luôn tính lại từ dữ liệu của shop.

**3. Không dùng lại mã.** Mã món, id màu nhựa và id màu tường nằm trong link đã gửi đi. Gán lại cho thứ khác thì link cũ mở ra món khác mà không báo gì. Món nghỉ bán thì mã nghỉ theo. Màu bỏ thì id bỏ theo.

**4. Không ghi địa chỉ khách mở.** `wrangler.jsonc` để `invocation_logs: false`, vì nhật ký truy cập ghi cả địa chỉ, mà địa chỉ có tên khách. Lỗi của Worker vẫn được ghi. Code cũng không được tự in địa chỉ hay nội dung kệ ra nhật ký.

**5. `/xem-ke` luôn `noindex`** và không có trong sitemap.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Lưu kệ ở máy chủ, link chỉ có mã ngắn | Link gọn hơn, nhưng shop phải giữ tên khách, phải lo xóa, chống phá và sao lưu |
| Ghi JSON rồi mã hóa cả khối | Dài hơn, và mất một ký tự là hỏng cả kệ. Cách đang dùng còn giữ được các món phía trước |
| Để kệ sau dấu `#` | Phần này không gửi lên máy chủ nên kín hơn. Chưa thử xem các app chat có giữ nguyên phần sau `#` không |

## Hệ quả

- Không tốn tiền lưu trữ, không giữ dữ liệu của khách. Kệ đang xếp chỉ nằm trong trình duyệt của khách.
- Shop không biết có bao nhiêu kệ được xếp. Không sửa hay thu hồi được link đã gửi.
- Chưa tính tên miền, kệ 6 món dài khoảng 160 ký tự, 18 món khoảng 390, 18 món đều khắc tên dài khoảng 1.000. Trước khi mở bán phải gửi thử qua Zalo và Messenger thật.
- Đổi định dạng thì tăng số phiên bản, và phải giữ code đọc phiên bản cũ.
- **Xem lại khi:** app chat thật cắt link, hoặc shop cần lưu đơn hàng.
