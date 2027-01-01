# ADR-006: Giảm thời gian máy bận của trang chủ

- **Trạng thái:** Đang đề xuất, 01/01/2027. Chốt khi chủ shop gộp PR.

## Bối cảnh

Lúc mở trang chủ trên điện thoại chậm, máy bận chừng 0,3 giây nên chạm vào kệ bị trễ. Mục tiêu là dưới 200 ms. Phần lớn thời gian đó là trình duyệt dịch hai tệp khung (React DOM và phần chạy của Next.js, khoảng 400 KB chưa nén), không phải mã của shop.

## Quyết định

1. **Kệ bày sẵn và thước đo chỉ chạy mã khi cuộn gần tới** (`shared/ui/khi-toi.tsx`). HTML vẫn có đủ từ đầu, nên Google và người tắt JavaScript vẫn đọc được. Không dùng `Suspense`, vì React dời phần lớn hơn 12 KB xuống cuối trang và cần JavaScript mới đưa về chỗ.
2. **Gợi ý trình duyệt dịch sẵn tệp khung.** Sau `next build`, `scripts/goi-y-bien-dich.ts` thêm một dòng [`//# allFunctionsCalledOnLoad`](https://v8.dev/blog/explicit-compile-hints) vào đầu các tệp trên 100 KB. Chrome từ bản 136 dịch chúng ở luồng phụ trong lúc tải. Trình duyệt khác coi đó là chú thích thường.

## Số đo

Lighthouse, trang chủ, cỡ điện thoại, cùng một máy, lấy trung vị. TBT là tổng phần quá 50 ms của các lúc máy bận. Chưa đo trên điện thoại thật.

| Máy chậm đi | Trước | Chỉ có mục 1 | Có cả mục 1 và 2 |
|---|---|---|---|
| 4 lần, mức chuẩn của Lighthouse | 110 ms | 103 ms | 46 ms |
| 6 lần | 266 ms | 264 ms | 119 ms |

Mục 1 gần như không giảm thời gian bận, nhưng trang nhẹ đi từ 639 còn 570 KB.

## Hệ quả

- Safari và Firefox không được lợi từ mục 2.
- Dịch sẵn cả những hàm không chạy tới nên tốn thêm bộ nhớ. Vì vậy chỉ làm với tệp lớn.
- Tên tệp do Next.js đặt theo nội dung trước khi thêm dòng này. Đổi cách thêm dòng mà mã không đổi thì tên tệp vẫn cũ, khách quay lại có thể dùng bản đã lưu. Không sai, vì mã giống nhau.
- Không tệp nào trên 100 KB thì build dừng, để biết mà xem lại.
- **Xem lại khi:** Next.js tự thêm gợi ý này, hoặc nâng bản Next.js. Lúc đó đo lại trước khi giữ.
