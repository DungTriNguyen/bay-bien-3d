# ADR-010: Xem số lượt ngay trong trang quản trị

- **Trạng thái:** Đang đề xuất, 02/01/2027. Chốt khi chủ shop gộp PR.

## Bối cảnh

ADR-007 đã đếm lượt xem và lượt nhắn vào Workers Analytics Engine, nhưng muốn xem thì phải vào Cloudflare và dán câu SQL. Chủ shop cần mở điện thoại là thấy.

## Quyết định

**1. Đọc sổ bằng [binding Analytics SQL](https://developers.cloudflare.com/analytics/sql-api/workers-binding/)** của Worker, tên `SO_DEM`. Binding này không cần khóa nào thêm, và chỉ đọc được số trong tài khoản đang chạy Worker.

**2. Địa chỉ `GET /api/quan-tri/so-luot?ngay=7`**, chỉ nhận 7, 30 hoặc 90 ngày. Câu SQL viết cứng ở `src/domain/so-luot.ts`, trang không gửi SQL lên. Muốn đọc thì khóa GitHub trong cookie phải ghi được repo này, giống lúc tách nền ảnh.

**3. Khai binding dưới `unsafe` trong `wrangler.jsonc`.** Khai đúng kiểu chính thức (`"analytics": {…}`) thì Wrangler 4.177 đòi khóa Cloudflare ngay khi chạy thử trên máy, nên `npm run preview` hỏng với người không có khóa. Khai dưới `unsafe` thì phần gửi lên Cloudflare vẫn y hệt, còn trên máy thì binding không có và trang báo là chưa đọc được. Wrangler in một dòng nhắc lúc đưa lên, bỏ qua được. Khi Wrangler chạy thử được mà không đòi khóa thì đổi về kiểu chính thức.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Gọi SQL API bằng khóa Cloudflare cất trong Worker | Chủ shop phải tạo thêm một khóa và giữ nó, lộ ra thì người khác đọc được mọi số của tài khoản |
| Ghi thêm số vào D1 hay KV để đọc lại | Hai nơi cùng đếm một việc, KV miễn phí chỉ ghi được 1.000 lần mỗi ngày |
| Để link sang Cloudflare | Vẫn phải dán SQL, trên điện thoại rất khó |

## Hệ quả

- Số là lượt, không phải số người, và có cả lượt chủ shop tự mở. Trang ghi rõ hai điều này.
- Cloudflare chỉ giữ ba tháng, nên không xem xa hơn 90 ngày.
- SQL API còn là bản thử (beta). Cloudflare đổi cách gọi thì chỉ màn này hỏng, phần đếm và web của khách không bị gì.
- Bản dựng thử của nhánh đọc sổ thật nhưng không ai mở được, vì bản thử không có địa chỉ.
