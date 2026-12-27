<div align="center">

# 👗 Shopee Virtual Try-On (Atelier Try-On)

**Phòng Thử Đồ Ảo Kiểu EU Cho Đồ Shopee — Xem Trước Khi Chốt Đơn, Tự Tin Chuyển Khoản Trước Để Rẻ Hơn COD!**

*Thử đồ ngay trên trình duyệt, 100% riêng tư, tự động tách nền trắng ảnh sản phẩm Shopee & AI bắt dáng vai tự động.*

![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose%20AI-0097A7?style=for-the-badge)
![Privacy](https://img.shields.io/badge/Privacy-100%25%20Client--Side-1d4e3e?style=for-the-badge)

</div>

---

## 💡 Tại sao lại làm tool này?

Mua đồ trên Shopee **chuyển khoản trước (bank trước)** thường được voucher / giá tốt hơn **trả tiền khi nhận (COD)**. Vấn đề duy nhất là *sợ mặc lên không hợp form*.

**Atelier Try-On** mô phỏng trải nghiệm phòng thử đồ ảo kiểu các brand EU:
- ✂️ **Auto tách nền trắng Shopee**: Tải ảnh sản phẩm từ Shopee lên là tool tự xóa nền trắng/phông studio bằng thuật toán flood-fill + làm mềm viền, không cần API trả phí.
- 🤖 **AI Auto-Fit vào vai (MediaPipe Pose)**: Tự động bắt 33 điểm dáng người trên ảnh toàn thân hoặc **Camera AR Live**, căn đúng chiều rộng vai và góc nghiêng.
- ↔️ **Thanh trượt So Sánh Trước / Sau**: Kéo qua lại xem trước và sau khi mặc giống hệt các web thời trang châu Âu.
- 💸 **Tủ đồ so sánh & Tính tiền tiết kiệm**: Lưu link Shopee, nhập **Giá Bank trước** vs **Giá COD**, đánh giá (`Hợp, chốt!` / `Cân nhắc` / `Bỏ qua`) để biết mình **tiết kiệm được bao nhiêu khi bank trước**.
- 📸 **Xuất ảnh `.PNG`**: Lưu lại gửi bạn bè xem giúp trước khi xuống tiền!
- 🧵 **Cầu nối AI ghép nếp vải 3D (tuỳ chọn)**: Có sẵn lối tắt mở **IDM-VTON** nếu bạn muốn render vải nếp sâu bằng cloud GPU.
- 🔒 **Riêng tư 100%**: Ảnh cá nhân & camera xử lý hoàn toàn trên máy bạn, không gửi lên bất kỳ server nào.

---

## 🚀 Chạy nhanh trên máy

```bash
git clone https://github.com/shirmtry/shopee-virtual-tryon.git
cd shopee-virtual-tryon
npm install
npm run dev
```

Build bản production:

```bash
npm run build
npm run preview
```

---

## 🎮 Cách dùng

1. Mở app — mặc định đã có **người mẫu thử sẵn** và **4 món đồ demo** để test ngay.
2. Tải ảnh toàn thân của bạn lên (hoặc bấm **Bật Camera AR**).
3. Chụp màn hình / tải ảnh sản phẩm trên Shopee → **Chọn ảnh sản phẩm Shopee** (tool tự tách nền).
4. Bấm **AI Auto-Fit vào vai** rồi kéo chuột/cuộn để tinh chỉnh dáng, độ sáng, độ trong suốt.
5. Bật **So sánh Trước / Sau** và **Xuất ảnh so sánh .PNG**.
6. Nhập giá **Bank trước** vs **COD** + link Shopee để chốt đơn thông minh!

---

## ☕ Donate / Ủng hộ tác giả

Nếu thấy tool giúp bạn **chốt đơn chuẩn hơn & tiết kiệm tiền ship/COD**, mời tác giả ly cà phê nha **hẹ hẹ**!

| Ngân hàng | Số tài khoản |
| :--- | :--- |
| **MB Bank** | `0374756847` |

---

<div align="center">

Made with 👗 & Web AI · **Shopee Virtual Try-On**

</div>
