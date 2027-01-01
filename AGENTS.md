# Quy tắc cho người và AI làm trong repo này

Đọc `docs/ke-hoach.md` trước. Đụng tới cái kệ thì đọc `docs/trai-nghiem.md`, đụng tới giao diện hay lời lẽ thì đọc `brand/README.md`. Trả lời chủ shop bằng tiếng Việt.

- Chỉ commit, push, deploy khi chủ shop đồng ý. Mỗi việc một nhánh và PR, không đẩy thẳng `main`. Gộp vào `main` là web đổi theo.
- **Repo công khai:** không để giá vốn, lợi nhuận, nhà cung cấp, thông tin khách, khóa bí mật. Những thứ đó để ở thư mục `rieng/` trên máy, Git đã bỏ qua, không bao giờ đưa lên GitHub.
- Không bịa đánh giá, số đã bán, chứng nhận, thông số. Dữ liệu mẫu gắn `demo: true`.
- **Không dùng lại mã.** Mã món (`P4-04`), id màu nhựa và id màu tường nằm trong link kệ khách đã gửi đi. Món nghỉ bán thì mã nghỉ theo, không gán cho món khác. Xem ADR-005.
- Món có điện chưa có kết luận hợp quy thì không mở bán, không ghi chữ nào về chứng nhận. Đồ cho trẻ nhỏ cũng vậy.
- Chưa in thử thì không nói chậu, bình giữ được nước.
- Không dùng nhân vật, logo, ảnh của người khác khi chưa có quyền. Mẫu in theo ADR-003. Ảnh món thật là ảnh shop chụp, ảnh của tác giả mẫu phải có nhãn "Ảnh tác giả", hình dựng ghi "Hình xem thử".
- Tên thương hiệu chỉ viết ở `brand/brand.json` và `src/shared/config/brand.ts`. Mã món và Worker (`shelf-3d`) không mang tên thương hiệu.
- Màu, phông chữ, đường dẫn logo lấy từ `brand/`. Không viết mã màu cứng trong giao diện. Sáu màu tường, kể cả hồng, chỉ làm tường phía sau món. Bố cục theo mục "Bố cục web" trong `brand/README.md`, không chép bố cục web khác của shop.
- **Techstack đã chốt:** Next.js 16 và OpenNext trên Cloudflare Workers, Worker tên `shelf-3d`. Next.js 16 khác các bản cũ, đọc tài liệu trong `node_modules/next/dist/docs/` trước khi viết code. Ba lỗi dễ gặp ghi ở ADR-001.
- **Mobile first.** Viết giao diện cho 360 px trước rồi mở rộng. Ô nhập từ 16 px, vùng bấm từ 44 px. Kéo thả hay rê chuột thì phải có nút hoặc phím làm được cùng việc đó.
- **SEO là yêu cầu chính** (ADR-002). Trang mới phải có tiêu đề, mô tả, địa chỉ chuẩn, ảnh chia sẻ, có trong sitemap hoặc có `noindex`. Địa chỉ đã lên mạng thì không đổi, buộc phải đổi thì ghi `slugCu` để web chuyển hướng.
- Đổi thư viện, kiến trúc hay nguồn dữ liệu thì ghi lý do vào `docs/adr/` trước khi code.
- Kế hoạch chỉ có một bản. Đổi gì sửa thẳng vào `docs/ke-hoach.md` và ghi nhật ký cuối file.

## Lời lẽ

Câu ngắn, cụ thể, có số đo. Xưng "shop" và "bạn". Không dấu chấm than, không biểu tượng cảm xúc. Tránh: xinh, yêu, bé, đồ chơi, phải có, nâng tầm.

## Code nằm ở đâu

```
src/app → src/features → src/shared → src/domain
src/app → src/data → src/content/*.json
```

- `domain/`: luật và kiểu dữ liệu, không biết gì về React. Luật mới thì viết bài thử trong `tests/don-vi/` trước. Luật của cái kệ ở `ke.ts`, kệ bày sẵn ở `ke-bay-san.ts`, lời nhắn cả kệ ở `tin-ke.ts`.
- `data/`: nơi duy nhất đọc `content/`. Trang đọc dữ liệu ở `app/` rồi truyền xuống, `features/` không tự đọc. Phần kiểm và ghép nội dung nằm ở `domain/kho.ts`, vì trang quản trị cũng chạy nó.
- `features/<tên>/`: chỉ dùng qua `index.ts`. `features/ke` chỉ vẽ và bắt thao tác, phép tính để ở `domain/ke.ts`.
- `shared/config/`: câu chữ, link liên hệ, thương hiệu. Không viết câu chữ thẳng trong giao diện.
- **Nhóm món** (hộp đựng bút, chậu cây) trong code tên là `dip`, địa chỉ là `/chu-de/<slug>`, vì có nhóm gắn với ngày lễ như Tết, Noel. Nhóm dưới 3 món nhận đặt thì tự ẩn.
- **Thêm một món hay một kệ chỉ là thêm dữ liệu và ảnh**, không sửa code. Code và bài thử không gọi cứng slug của món nào.
- **Hai ngôn ngữ** (ADR-004): tiếng Việt ở địa chỉ gốc và là mặc định, tiếng Anh thêm `/en`. Trang viết một lần ở `src/app/_trang/`, nhận `nn`; tệp trong `(vi)` và `(en)/en` chỉ gọi lại, thêm trang thì thêm cả hai.
- Sửa chữ tiếng Việt thì sửa luôn bản tiếng Anh cùng tên: `src/content/en/*.json`, `src/shared/config/*.en.ts`. Thiếu câu thì build dừng.
- Con số cam kết (cọc, số ngày báo lỗi, số lần sửa hình, ngày giao) chỉ nằm ở `src/content/dieu-khoan.json`. Trong bài viết `{baoLoiNgay}`, web tự điền. Link kênh chat và người bán nằm ở `src/content/shop.json`.
- **Trang quản trị** (ADR-008, ADR-009, ADR-010): `/quan-tri`, chỉ tiếng Việt, luôn `noindex`, không link tới từ trang của khách. Nó là chỗ duy nhất được ghi thẳng `main`, và chỉ ghi tệp JSON trong `src/content/` với ảnh mới trong `anh-shop/`. Không xóa ảnh trong `anh-shop/`, vì lấy lại bản cũ cần tới nó. Muốn cho nó làm thêm việc gì trên GitHub thì sửa `src/domain/quan-tri.ts` kèm bài thử. Không thêm ô cho giá vốn, nhà cung cấp, khách hàng. Thêm trường vào `monSchema` thì xem có cần thêm ô ở `domain/bieu-mau-mon.ts` không. Kệ bày sẵn, hỏi đáp, chính sách dùng chung `domain/bieu-mau-muc.ts` và `features/quan-tri/dung-soan.ts`, thêm trường vào thì thêm ô ở màn tương ứng. Trước khi sửa `src/content/` bằng tay thì lấy `main` mới nhất, vì chủ shop có thể vừa sửa trên web.
- Link trong web dùng `LienKet`, không dùng `next/link`. Chữ ở phần chạy trên trình duyệt lấy bằng `useChu()`.
- Trang mới lấy tiêu đề và mô tả từ `pageMetadata()`, luật lên Google ở `domain/len-google.ts`.
- Không dùng CSS module, vì bộ xử lý Tailwind đang nhận mọi tệp `.css`.

## Bài thử

- `tests/don-vi/`: thử luật bằng dữ liệu giả ở `tests/mau/`. Không import `src/content/*.json`, vì `next build` kiểm kiểu cả thư mục này và đổi hàng là hỏng bài thử. Chỉ `du-lieu-that.test.ts` đọc hàng thật, để chắc dữ liệu hợp lệ.
- `tests/trinh-duyet/`: chạy trên web thật, lấy món và nhóm qua `trang.ts`.

## Trước khi commit

```bash
npm run typecheck && npm run lint && npm test
npm run preview                     # để chạy, mở cửa sổ khác cho hai lệnh dưới
npm run kiem-seo && npm run e2e
```

Đụng tới giao diện thì tự xem ở 390 px và 1440 px. Commit theo Conventional Commits.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
