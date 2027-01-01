# ADR-008: Trang quản trị lưu thẳng vào GitHub

- **Trạng thái:** Đã chấp nhận, 02/01/2027.

## Bối cảnh

Chủ shop muốn tự sửa link Zalo, thông tin người bán, điều khoản, rồi món, ảnh và kệ, làm được trên điện thoại. Hiện mọi nội dung nằm trong `src/content/*.json`, muốn đổi phải sửa tệp và gộp PR. Web dựng sẵn lúc build nên nhanh và Google đọc tốt, trang quản trị không được làm mất điều đó.

## Các hướng đã xét

| | Lưu vào GitHub | D1 và R2 của Cloudflare |
|---|---|---|
| Nội dung ở đâu | Vẫn là các tệp JSON đang có | Chép sang cơ sở dữ liệu |
| Sửa xong bao lâu thì web đổi | Khoảng 2 phút, vì phải dựng lại | Vài giây |
| Trang của khách | Giữ nguyên, dựng sẵn | Phải đổi cách dựng và cách nhớ đệm |
| Lùi lại bản cũ | Có sẵn trong lịch sử Git | Phải tự làm |
| Nhập sai | Phần kiểm lúc build chặn lại, web giữ bản cũ | Phải tự chặn |
| Cần bật thêm | Một khóa GitHub | R2 phải qua bước thanh toán, mã tự đưa lên của Cloudflare chưa có quyền D1 |

## Quyết định

**Lưu vào GitHub.** Trang `/quan-tri` đọc các tệp JSON trên nhánh `main`, chủ shop sửa trên biểu mẫu, bấm "Đưa lên web" thì thành một commit trên `main`. Cloudflare tự dựng lại web như khi gộp PR. Đây là chỗ duy nhất được ghi thẳng vào `main`, vì người bấm là chủ shop và chỉ sửa được nội dung.

Làm theo bốn phần: thông tin shop; món; ảnh và món mới; kệ bày sẵn, hỏi đáp, chính sách và số lượt xem.

### Đăng nhập

- Chủ shop tạo một [khóa GitHub loại fine-grained](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens), chỉ mở repo này, chỉ quyền Contents, rồi dán vào trang một lần cho mỗi máy.
- Máy chủ cất khóa trong cookie `HttpOnly`, `Secure`, `SameSite=Strict`, chỉ gửi tới `/api/quan-tri`, nhớ 30 ngày. Mã trên trang không đọc được khóa. Không khóa nào nằm trong repo hay trên Cloudflare.
- Khóa cũ loại `ghp_` mở được mọi repo nên trang không nhận.
- Mất máy thì xóa khóa trên GitHub là máy đó hết vào được.

### Đường đi của dữ liệu

Trình duyệt → `/api/quan-tri/github/…` → GitHub. Chặng giữa chỉ gắn khóa và lọc theo `src/domain/quan-tri.ts`:

- Chỉ nhận lời gọi từ chính web này, chỉ tới đúng repo này, chỉ vài việc đã liệt kê.
- Chỉ ghi được tệp JSON trong `src/content/`, từ ADR-009 thêm ảnh mới trong `anh-shop/`. Không sửa được code, không ép ghi đè lịch sử, không xóa được tệp.
- Lúc ghi, trang so tệp trên GitHub với tệp lúc mở. Có người sửa trước thì lấy bản mới, giữ phần đang gõ, và để chủ shop xem lại.

### Nội dung

- Link kênh chat và người bán chuyển từ `src/shared/config/` sang `src/content/shop.json`, đọc qua `data/` như nội dung khác.
- Biểu mẫu kiểm bằng cùng luật trong `domain/` mà lúc build dùng.
- `dieu-khoan.json` thêm `capNhat`, tự đổi khi sửa con số, để sitemap báo đúng ngày.
- Phần món tải trọn bộ tệp nội dung, ghép chỗ vừa sửa vào rồi chạy `kiemTep` trong `domain/kho.ts`, đúng phần kiểm lúc dựng web ở cả hai ngôn ngữ. Nhờ vậy giá, kệ bày sẵn, nhóm và tiêu đề trùng nhau được báo ngay, không phải đợi bản dựng hỏng.
- Món đang đứng trên kệ bày sẵn thì chưa chuyển sang "Sắp có" hay bỏ màu đang dùng trên kệ được. Món rời nhóm thì thứ tự đứng đầu của nhóm vẫn giữ, để lấy lại bản cũ là món về đúng chỗ.
- Kệ bày sẵn, hỏi đáp và chính sách là danh sách mục, dùng chung một cách nhớ, kiểm và ghi. Nơi khác vừa sửa mục khác thì hai phần được ghép lại theo từng trường.
- Bỏ một kệ thì địa chỉ của nó chuyển vào `slugCu` của kệ mở sẵn, để link khách đã lưu vẫn mở được. Kệ mở sẵn thì không bỏ được.
- Đổi chiều cao món thì `caoAnhMm` của ảnh trên kệ đổi theo cùng tỉ lệ.
- Đổi câu tiếng Việt mà chưa sửa câu tiếng Anh thì trang nhắc, không chặn. Thiếu câu tiếng Anh, lệch số đoạn hoặc còn chữ tiếng Việt thì chặn.
- Trang chỉ có tiếng Việt, không thuộc ADR-004, và luôn `noindex`.
- Lúc build, mã commit được ghi vào máy chủ để trang biết web đang chạy bản nào và đã có lần sửa vừa rồi chưa. Khóa fine-grained không đọc được kết quả dựng trên GitHub, nên đây là cách báo "web đã đổi".

Không chọn:

- **Đẩy thẳng từ trình duyệt tới GitHub:** khóa phải nằm trong tầm của mã trên trang.
- **Nút "Đăng nhập bằng GitHub":** tiện hơn, nhưng phải đăng ký một ứng dụng và cất khóa bí mật trên Cloudflare. Thêm sau được mà không đổi phần còn lại.
- **Dịch vụ quản trị có sẵn:** thêm một bên thứ ba giữ quyền ghi vào repo.

## Hệ quả

- **Repo công khai, nên mọi thứ gõ vào đây ai cũng đọc được, kể cả bản cũ.** Trang nhắc điều này và không có ô nào cho giá vốn, nhà cung cấp hay khách hàng.
- Mã số thuế 12 số cũng là số định danh cá nhân. Trang nhắc trước khi chủ shop điền.
- Mỗi lần đưa lên tốn khoảng một phút trong 3.000 phút dựng miễn phí mỗi tháng, nên trang gom các chỗ sửa thành một lần.
- Nội dung sai luật thì bản dựng dừng và web giữ bản cũ.
- Sổ đơn hàng có tên và số điện thoại khách thì không được dùng cách này. Lúc cần thì làm riêng bằng D1, viết ADR mới.
