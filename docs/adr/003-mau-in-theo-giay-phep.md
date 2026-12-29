# ADR-003: Lấy mẫu in từ Printables theo giấy phép Creative Commons

- **Trạng thái:** Đã chấp nhận, 29/12/2026.

## Bối cảnh

- Shop chưa in món nào, chưa có ảnh chụp, nhưng cần hàng thật để dựng web và chọn món in thử.
- Lấy ảnh và mẫu từ web của shop khác là dùng đồ của người khác khi chưa được phép. Repo này công khai nên càng lộ rõ.
- Nhiều người vẽ mẫu đăng lên [Printables](https://www.printables.com) kèm ảnh bản in của họ và ghi rõ giấy phép.

## Quyết định

1. **Chỉ nhận ba giấy phép:** CC0, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Ba loại này cho bán và cho sửa. Bản có NC cấm bán. Bản có ND cấm sửa, mà đổi cỡ theo kệ của khách hay thêm chữ là sửa. Luật nằm ở `GIAY_PHEP` trong `src/domain/mon.ts`, sai thì build dừng.
2. **Mỗi món ghi đủ:** tên mẫu gốc, tác giả, link, giấy phép, và cả mẫu mà tác giả đã dựa vào. Trang món và trang `/nguon-mau` hiện các thông tin này, kèm phần shop đã đổi.
3. **Dùng ảnh của tác giả, có nhãn "Ảnh tác giả".** Loại ảnh là `tac-gia`. Ảnh bày trên kệ là ảnh đó đã tách nền, trang `/nguon-mau` nói rõ việc này. Trong ảnh có cây, hoa, bút thì món ghi `khongKem`, web hiện "không bán kèm".
4. **Vẫn là `demo: true`.** Giá, số đo và số ngày làm là ước lượng. Món chỉ bỏ `demo` khi shop đã in thử và thay bằng ảnh của mình. Món thật mà còn ảnh `tac-gia` thì build dừng.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Lấy ảnh từ shop in 3D khác | Vi phạm bản quyền, khách dễ tưởng là hàng của shop |
| Mua gói mẫu có giấy phép bán (Patreon, Cults) | Tốn tiền trước khi biết món nào bán được. Có thể thêm sau |
| Tự vẽ hết | Tốn thời gian, chưa biết khách thích món nào |

## Hệ quả

- Có 12 món để dựng web. Danh sách ở mục 3 của kế hoạch.
- Trước khi bán món nào phải mở lại link gốc xem giấy phép còn như cũ và đúng bản 4.0, tải tệp, in thử, chụp ảnh, đo lại, tính lại giá.
- Tệp đã chỉnh từ mẫu CC BY-SA mà đưa cho người khác thì phải giữ giấy phép đó.
- Giấy phép Creative Commons không gồm quyền nhãn hiệu hay quyền hình ảnh nhân vật. Mẫu có nhân vật, logo thì vẫn không nhận dù giấy phép ghi được bán.
