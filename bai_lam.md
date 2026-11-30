# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Nguyễn Hoàng Minh Nhật
- **Lớp:** KS24-CNTT1
- **Link repository:** https://github.com/MinhNhat161006/HCM-KS24-CNTT1_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** macOS
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 80ad873
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Gắn tạm hook useProductSearch từ file src/ai/useProductSearch_ai.js vào trang danh sách và chạy server bằng lệnh npm run api:cham.
2. Mở http://localhost:5173/products, gõ từ khoá "tieu" vào ô tìm kiếm và chờ khoảng 500ms để request GET /api/products?q=tieu được gửi đi (request này bị làm trễ 2,5 giây).
3. Trong lúc request "tieu" vẫn đang chờ phản hồi (Pending), xoá nhanh ô tìm kiếm và gõ "sach" (hoặc để trống), chờ 500ms để request thứ hai gửi đi (request này chỉ trễ 0,1 giây).
```

Kết quả hiển thị:

```text
Ban đầu request "sach" trả về trước sau 0,1 giây nên bảng hiển thị đúng các sản phẩm của "sach". Khoảng 2 giây sau, request cũ "tieu" mới trả về và ghi đè lên danh sách, dẫn đến ô tìm kiếm đang là "sach" nhưng bảng lại hiện các sản phẩm khớp từ khoá "tieu".
```

Kết quả đúng:

```text
Danh sách trên bảng phải luôn khớp với từ khoá mới nhất là "sach". Request cũ của từ khoá "tieu" phải bị huỷ bỏ ngay khi từ khoá thay đổi và không được ghi đè kết quả.
```

#### b) Vì sao hook hiển thị sai

Hook trong `src/ai/useProductSearch_ai.js` gặp lỗi tranh chấp bất đồng bộ (race condition) do gọi API trong `useEffect` nhưng không dùng `AbortController` để huỷ request cũ trong hàm cleanup khi tham số thay đổi. Khi request gửi trước (`q=tieu`) mất nhiều thời gian phản hồi hơn request gửi sau (`q=sach`), kết quả đến sau của request cũ vẫn chạy lệnh cập nhật state và ghi đè lên dữ liệu mới nhất.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI                                                                                                  | Đoạn mã hoặc ý AI đưa ra (file)                                                                                                                                           | Quyết định (giữ/sửa/loại bỏ) | Lý do                                                                                                                                                                                                                                                           | Bằng chứng kiểm chứng (chạy thử gì, kết quả)                                                                                                                                                                              |
| --- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Viết custom hook `useDebounce` trong React chỉ dùng `useState` và `useEffect` để chờ ngừng gõ 500ms mới trả về giá trị mới | Tạo `src/hooks/useDebounce.js` dùng `setTimeout` với độ trễ 500ms và trả về hàm dọn dẹp `clearTimeout`                                                                    | Giữ                          | Gọn nhẹ, không phụ thuộc thư viện ngoài và dọn timer đúng khi người dùng gõ liên tục nên tránh gọi thừa API                                                                                                                                                     | Chạy `npm run api`, mở DevTools tab Network, gõ liền chữ `tieu` vào ô tìm kiếm: chỉ có đúng 1 request `GET /api/products?page=1&limit=8&q=tieu` được gửi sau khi ngừng gõ 500ms                                           |
| 2   | Sửa hook tìm kiếm sản phẩm để huỷ request cũ bằng `AbortController` khi từ khoá hoặc bộ lọc thay đổi                       | Gợi ý `src/hooks/useProductSearch.js` truyền `signal: controller.signal` vào `api.get`, gọi `controller.abort()` trong cleanup và đặt `setLoading(false)` trong `finally` | Sửa                          | Nếu để `setLoading(false)` trong `finally` thì khi request cũ bị huỷ nó vẫn tắt trạng thái đang tải trong lúc request mới chưa trả về. Đã bỏ `finally`, đưa `setLoading(false)` vào cuối `try` và nhánh `catch` lỗi thật (bỏ qua lỗi khi `axios.isCancel(err)`) | Chạy `npm run api:cham`, gõ `tieu` rồi đổi nhanh sang `sach`: tab Network hiển thị request `q=tieu` có trạng thái `canceled`, giao diện giữ đúng trạng thái đang tải cho tới khi `q=sach` trả về 200 và hiện đúng dữ liệu |
| 3   | Cách đồng bộ ô tìm kiếm, bộ lọc và phân trang với URL bằng `useSearchParams` trong React Router v6                         | Gợi ý trong `src/pages/ProductListPage.jsx` gọi trực tiếp `setSearchParams` ngay bên trong `onChange` của ô `search-input`                                                | Loại bỏ                      | Cập nhật URL ngay khi gõ từng ký tự làm `searchParams` đổi liên tục, phá vỡ cơ chế debounce 500ms và sinh nhiều lịch sử thừa khi bấm Back/Forward. Đã tách state `searchInput` đi qua `useDebounce(searchInput, 500)` rồi mới cập nhật URL và đưa `page` về `1` | Gõ `truyen`, chọn danh mục `comic`, sang trang 2: URL thành `/products?q=truyen&category=comic&page=2`; mở thẳng URL này ở tab mới và bấm Back/Forward đều đồng bộ đúng ô tìm kiếm, bộ lọc và số trang                    |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ gồm khoảng trắng (ví dụ `"   "`):** Chuẩn hoá bằng `.trim()` trước khi ghi lên URL và gọi API; nếu sau khi trim là chuỗi rỗng thì xoá tham số `q` khỏi URL để không gọi request thừa.
- **Số trang trên URL không hợp lệ (`page=-3`, `page=0`, `page=abc`):** Kiểm tra bằng `Number.isInteger(rawPage) && rawPage >= 1`, nếu sai tự động quy về trang `1`.
- **Số trang vượt quá tổng số trang (`page=999`):** Sau khi API trả về `total`, tính `totalPages = Math.max(1, Math.ceil(total / 8))`; nếu `page > totalPages` thì tự động chuyển về `totalPages` bằng `setSearchParams(next, { replace: true })`.
