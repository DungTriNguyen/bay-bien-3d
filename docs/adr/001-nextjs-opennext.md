# ADR-001: Next.js và OpenNext trên Cloudflare Workers

- **Trạng thái:** Đã chấp nhận, 29/12/2026. Chủ shop quyết định.

## Bối cảnh

Web trưng bày, khách xếp kệ rồi nhắn tin để chốt. Cần chạy trên Cloudflare Workers, cần Google đọc tốt, và một shop nhỏ phải tự nuôi được lâu dài. Chủ shop đã có web khác chạy Next.js với OpenNext, nên repo này chép khung từ đó rồi thay nhận diện, câu chữ và viết mới phần cái kệ.

## Các hướng đã xét

| | Next.js với OpenNext | vinext |
|---|---|---|
| Khung | Next.js chính thức | Viết lại phần lớn cách dùng của Next.js trên Vite, chưa bảo đảm đủ mọi tính năng |
| Kinh nghiệm có sẵn | Có, kèm bộ SEO và bài thử dùng lại được | Ít hơn |
| Hướng của Cloudflare | Vẫn hỗ trợ, bản gần nhất ngày 18/12/2026 | [Khuyên dùng cho dự án Next.js mới](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) |
| Điểm yếu | Thêm một bước chuyển đổi sau khi build. `proxy.ts` còn thử nghiệm | Phải viết lại phần cấu hình và kiểm tra |

## Quyết định

- Dùng Next.js 16.5.3 (App Router), `@opennextjs/cloudflare` 1.21.2, Wrangler 4.177. Worker tên `shelf-3d`.
- Không dùng Next.js dưới 16.5.2, vì [bản vá bảo mật ngày 15/12/2026](https://nextjs.org/blog/december-2026-security-release) chỉ có từ bản này trở lên trong dòng 16.
- TypeScript 6.0.3 và ESLint 9, vì `eslint-config-next` 16.5.3 chỉ nhận TypeScript dưới 6.1, còn các bộ luật đi kèm mới khai báo hỗ trợ tới ESLint 9.
- Trang công khai dựng sẵn lúc build, phục vụ từ bộ nhớ đệm tĩnh của OpenNext. Chưa bật Cache Components. Bản đầu không có `proxy.ts`.
- Kéo thả trên kệ tự viết bằng Pointer Events, không thêm thư viện.

## Ba lỗi đã gặp ở khung gốc, nay là quy tắc

1. Kiểm `SITE_URL` trong code trang làm mọi trang ra lỗi 500 khi chạy, dù build vẫn xanh. Phải kiểm trong `next.config.ts`.
2. Chạy thẳng `wrangler` thì các trang dựng sẵn không được chép vào bộ nhớ đệm. Phải dùng `opennextjs-cloudflare preview` và `opennextjs-cloudflare deploy`.
3. Ép `force-static` cho trang đọc tham số trên link thì React báo lỗi khi mở trang. `/mon/<slug>?mau=…` và `/xem-ke?k=…` đọc tham số ở trình duyệt.

Web chạy trên máy chủ thật của Cloudflare từ 01/01/2027. Repo nối với Cloudflare, nên gộp vào `main` là web đổi theo. Worker trên Cloudflare đang tên `bay-bien-3d`, khác tên `shelf-3d` trong `wrangler.jsonc`, và lúc đưa lên Cloudflare dùng tên của nó.

## Hệ quả

- **Dễ hơn:** dùng lại cấu hình, kiến trúc tầng, bộ hàm SEO và cách đưa lên.
- **Khó hơn:** đổi nội dung là phải dựng lại web. Trang quản trị cũng đi theo đường đó (ADR-008).
- **Xem lại khi:** OpenNext ngừng theo kịp Next.js, hoặc khi cần nội dung đổi ngay trong vài giây. Code giữ đúng chuẩn Next.js để còn đường đổi.
