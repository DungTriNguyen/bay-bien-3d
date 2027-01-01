# Bày Biện

Web trưng bày đồ in 3D để bày kệ, bày bàn. Khách tự xếp món lên một cái kệ, đổi màu tường, rồi nhắn shop đặt cả kệ. Không giỏ hàng, không thanh toán. Tiếng Việt là mặc định, tiếng Anh ở `/en`.

Đang dựng, chưa mở bán. Giá, số đo và điều khoản trên web còn là số tạm.

## Chạy trên máy Windows

Cần [Node.js](https://nodejs.org) bản 22 trở lên và [Git](https://git-scm.com). Mở PowerShell ở thư mục của repo:

```powershell
npm install
copy .env.example .env
npm run dev
```

Mở http://localhost:3000. Sửa tệp là trang tự đổi. Muốn tắt thì bấm Ctrl+C.

| Lệnh | Làm gì |
|---|---|
| `npm run dev` | Chạy web để sửa |
| `npm test` | Thử luật: giá, xếp kệ, link, dữ liệu |
| `npm run typecheck`, `npm run lint` | Kiểm kiểu và cách viết |
| `npm run anh` | Thu nhỏ ảnh gốc trong `assets-src/` và `anh-shop/`, dựng lại ảnh chia sẻ |
| `npm run preview` | Build rồi chạy trên trình giả lập của Cloudflare, ở http://localhost:8787 |
| `npm run kiem-seo`, `npm run e2e` | Kiểm SEO và bấm thử web. Cần `npm run preview` đang chạy |

`npm run preview` mà lỗi trên Windows thì chạy trong [WSL](https://learn.microsoft.com/windows/wsl/install). `npm run e2e` lần đầu cần `npx playwright install chromium`.

Tệp `.env` chỉ nằm trên máy. `DEPLOY_ENV=preview` thì mọi trang chặn Google.

## Trang quản trị

Mở `/quan-tri` trên web, làm theo ba bước để tạo khóa GitHub và dán vào, mỗi máy một lần. Ở đó sửa được link chat, người bán, con số cam kết, món và ảnh, kệ bày sẵn, hỏi đáp, chính sách, và xem số lượt. Bấm "Đưa lên web" là thành một commit trên `main`, khoảng 2 phút sau khách thấy bản mới. Cuối trang có các bản cũ để lấy lại.

Mất máy hay lộ khóa thì xóa khóa ở [danh sách khóa của GitHub](https://github.com/settings/personal-access-tokens).

## Thêm món, thêm kệ

Làm ở `/quan-tri` là đủ. Muốn sửa thẳng trong tệp thì:

1. Món ở `src/content/mon.json`, kệ ở `src/content/ke.json`, phần chữ tiếng Anh ở tệp cùng tên trong `src/content/en/`.
2. Ảnh gốc làm trên máy tính thì để vào `assets-src/` rồi chạy `npm run anh`. Ảnh tải lên từ `/quan-tri` nằm ở `anh-shop/`, web tự làm các cỡ mỗi lần dựng.
3. Chạy `npm test`. Thiếu ảnh, thiếu bản dịch, sai mã hay trùng địa chỉ thì có câu báo chỗ sai.

Mã món đã dùng thì không dùng lại cho món khác, kể cả khi món cũ nghỉ bán.

## Tài liệu

- [Kế hoạch](docs/ke-hoach.md): hàng, trang, từ khóa, việc còn chờ
- [Trải nghiệm](docs/trai-nghiem.md): cái kệ chạy ra sao, câu chữ, màu
- [Bộ nhận diện](brand/README.md): logo, màu, phông chữ, lời lẽ
- [Quyết định kỹ thuật](docs/adr/): vì sao chọn cách này
- [Quy tắc khi sửa repo](AGENTS.md)

Repo này công khai. Giá vốn, nhà cung cấp, thông tin khách để ở thư mục `rieng/` trên máy, Git đã bỏ qua.
