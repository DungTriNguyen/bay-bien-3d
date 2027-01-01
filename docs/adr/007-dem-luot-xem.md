# ADR-007: Đếm lượt xem và lượt nhắn shop

- **Trạng thái:** Đang đề xuất, 01/01/2027. Chốt khi chủ shop gộp PR.

## Bối cảnh

Shop cần biết trang nào có người xem và bao nhiêu người bấm "Nhắn shop", để chọn món in tiếp và chỗ cần sửa. Web đã hứa không theo dõi khách, và link kệ có tên khách nên không được lọt vào số đếm.

## Quyết định

Dùng [Workers Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/), sổ đếm có sẵn của Cloudflare. Trình duyệt gửi một lượt về `/api/dem`, máy chủ ghi đúng ba ô:

| Ô | Nội dung |
|---|---|
| `blob1` | `xem`: mở một trang. `nhan`: mở hộp "Nhắn shop". `gui`: chép lời nhắn hoặc mở khung chat |
| `blob2` | Địa chỉ trang, bỏ hết phần sau dấu hỏi |
| `blob3` | Với `gui`: `chep` hoặc tên kênh như `zalo`. Việc khác thì để trống |

- Không cookie, không mã khách, không ghi địa chỉ mạng, loại máy hay trang trước đó. Luật ở `src/domain/dem.ts`, sai một ô là bỏ cả lượt.
- Sổ thật tên `shelf_3d_dem`. Bản dựng thử của nhánh ghi vào `shelf_3d_dem_thu`, không lẫn vào số thật.
- Chạy trên máy mà không có Cloudflare thì không đếm, web vẫn chạy như thường.

Không chọn:

- **Google Analytics:** đặt cookie và theo dõi khách.
- **Cloudflare Web Analytics:** chỉ đếm lượt xem, không đếm được lượt bấm nút, và phải nhúng mã ngoài.
- **D1 hoặc KV:** mã tự đưa web lên mặc định không có quyền tạo D1. KV bản miễn phí chỉ ghi được 1.000 lần mỗi ngày.

## Cách xem số

Trang quản trị, mục Số lượt (ADR-010). Muốn hỏi kỹ hơn thì vào Cloudflare, mở Worker, tab Metrics, Edit, Add panel, Build panel, rồi dán:

```sql
SELECT blob1 AS viec, blob2 AS trang, COUNT(*) AS luot
FROM events.analyticsEngine.shelf_3d_dem
WHERE timestamp >= NOW() - INTERVAL '7' DAY
GROUP BY viec, trang
ORDER BY luot DESC
```

## Hệ quả

- **Tài khoản Cloudflare phải bật Analytics Engine một lần** (Workers & Pages, Analytics Engine, miễn phí). Chưa bật thì bước đưa lên báo lỗi 10089 và web giữ bản cũ.
- Số là lượt, không phải số người. Một người mở hai trang là hai lượt.
- Trình chặn quảng cáo có thể chặn, và ai cũng gửi được lượt giả. Dùng để so trang này với trang kia, không dùng làm số đã bán hay khoe trên web.
- Cloudflare giữ số ba tháng, bản miễn phí được 100.000 lượt mỗi ngày. Muốn giữ lâu hơn thì chép ra hằng tháng.
- Đổi thứ tự ba ô thì số cũ sai nghĩa. Muốn thêm thì thêm ô mới ở cuối, và sửa trang "Dữ liệu của bạn".
