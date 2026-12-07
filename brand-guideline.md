# Brand Guideline — Landing page Vinhomes Global Gate Hạ Long (Hạ Long Xanh)

> **Tài liệu này dành cho Claude Code.** Đọc toàn bộ trước khi dựng bất kỳ section nào.
> Luôn dùng `token.css` (import ở `<head>`), không viết hex hoặc font trực tiếp.

## 0. Nguồn gốc và độ tin cậy (đọc trước)

Đây KHÔNG phải bộ nhận diện chính thức của chủ đầu tư. Nó được suy ra từ: avatar fanpage, banner Facebook ngang, 2 ảnh chính sách/sự kiện (Symphony of Heritage, Chính sách bán hàng áp dụng từ 19/11/2026) và slide đào tạo 12 trang (PDF).

| Nhãn | Ý nghĩa |
|---|---|
| **[A]** | Lấy mẫu trực tiếp từ pixel, đáng tin |
| **[B]** | Gom cụm màu, làm tròn, sai lệch nhỏ |
| **[C]** | Đề xuất của người làm guideline, chưa có nguồn xác nhận |

Nếu sau này chủ đầu tư gửi guideline chính thức, thay giá trị trong `token.css`, giữ nguyên tên token.

## 1. Vai trò của trang và quy tắc minh bạch (bắt buộc)

- Trang do **đơn vị phân phối độc lập** dựng để thu lead. Đây **không phải website chính thức của chủ đầu tư**.
- Header/footer phải nêu rõ: tên đơn vị phân phối (NovaSky hoặc thương hiệu của người dùng) cùng hotline và thông tin liên hệ của họ.
- Không dùng logo Vinhomes / Global Gate làm **logo của chính trang** hay thay thế logo đơn vị phân phối. Logo dự án chỉ xuất hiện như hình ảnh minh họa dự án đang giới thiệu, khi đã được phép sử dụng.
- Không viết "website chính thức", "cổng thông tin chính thức của chủ đầu tư" hoặc câu có thể gây hiểu nhầm là do Vinhomes vận hành.
- Mọi ảnh phối cảnh phải kèm chú thích **"Hình ảnh minh họa"** (ảnh gốc cũng có dòng này).
- Số liệu ưu đãi, lãi suất, tiến độ: chỉ dùng số **người dùng cung cấp hoặc đã có ở ấn phẩm hiện hành**, ghi rõ "Áp dụng có điều kiện" và ngày áp dụng. Không tự suy diễn con số. Ưu đãi hết hạn phải gỡ.
- Tuân thủ chính sách quảng cáo Google Ads cho bất động sản và các hạn chế pháp lý theo tình trạng pháp lý hiện tại của dự án (xem skill `vgg-halong-landing-page-ai` nếu có trong môi trường). Không cam kết lợi nhuận, không hứa tăng giá.

## 2. Tinh thần thương hiệu

Từ khóa hình ảnh: **thành phố kỳ quan bên vịnh di sản · xanh · thoáng · sang trọng quốc tế · ánh vàng bình minh**.
Thông điệp lặp lại trong ấn phẩm: "Thành phố kỳ quan", "Kết nối toàn cầu bên Vịnh di sản quốc tế", "Chuẩn sống ESG++", "Hà Nội mới bên vịnh di sản".

Cảm giác tổng thể: **teal biển đậm + vàng đồng sáng + nhiều không khí**. Sang nhưng thân thiện, không lòe loẹt.

## 3. Màu sắc

### 3.1 Bảng màu chính
| Vai trò | Token | Hex | Nguồn | Dùng cho |
|---|---|---|---|---|
| Primary (xanh vịnh) | `--color-primary` | #016481 | [A] | Header, link, nút phụ, nền hero ảnh |
| Brand section | `--color-bg-brand` | #137065 | [B] | Section nền xanh, chữ thường đạt AA |
| Dark | `--color-bg-dark` | #083219 | [B] | Footer, section tối, slide số liệu |
| Accent (vàng đồng) | `--color-accent` | #D5BB8A | [B] | Số liệu lớn, viền, icon |
| Vàng sáng | `--gold-200` | #F4DCAD | [B] | Tiêu đề trên nền tối |
| Kem | `--color-bg-soft` | #F3F4E1 | [B] | Nền section sáng, chữ trên nền tối |
| Trời nhạt | `--color-bg-tint` | #E0FAF9 | [A] | Nền nhẹ, vùng nhấn |

### 3.2 Màu gốc trên banner (sống động, hạn chế dùng)
Aqua `#06AFA7` và teal `#028982` là nền thật của ảnh chính sách, nhưng chữ trắng trên đó chỉ đạt **2,7:1 – 4,3:1**. Chỉ dùng làm nền trang trí hoặc cho chữ **lớn (≥24px hoặc đậm ≥19px)**. Với chữ thân bài dùng `--gradient-hero` (đậm hơn).

### 3.3 Tỷ lệ gợi ý
Teal các sắc độ ~65% · Kem/trắng ~25% · Vàng đồng ~8% · Xanh lá/đỏ nhấn ~2%. Vàng phải **ít mà sáng**: dành cho con số, đường viền và CTA, không phủ cả khối lớn.

### 3.4 Độ tương phản đã kiểm (WCAG)
- Kem `#F3F4E1` trên `#083219`: 12,7:1 ✔
- Vàng `#F4DCAD` trên `#083219`: 10,6:1 ✔
- Chữ `#083219` trên nút vàng `#D5BB8A`: 7,6:1 ✔
- Trắng trên `#016481`: 6,7:1 ✔
- Kem trên `#137065`: 5,3:1 ✔ (vàng `#F4DCAD` trên `#137065`: 4,4:1, chỉ cho chữ lớn)
- Kem trên `#028982`: 3,8:1 ✘ cho chữ thường

## 4. Typography

Font gốc **chưa xác nhận**. Biết chắc một điều: PDF slide nhúng **Fahkwang Bold** (phần còn lại của slide là ảnh). Logo "GLOBAL GATE" dùng sans hình học chữ HOA; tiêu đề banner dùng serif hoa trang trọng; "Symphony of Heritage" và câu phụ dùng chữ trang trí/script (đây là chữ vẽ riêng cho chiến dịch, không tái tạo).

| Vai trò | Token | Đề xuất [C] | Ghi chú |
|---|---|---|---|
| Display / H1 hero | `--font-display` | Cormorant Garamond 600–700 | Trang trọng, có tiếng Việt |
| Heading / H2–H3 | `--font-heading` | Fahkwang 700, dự phòng Be Vietnam Pro | Khớp slide gốc [B] |
| Body | `--font-body` | Be Vietnam Pro 400/500 | Đọc tốt trên mobile, dấu tiếng Việt chuẩn |
| Câu phụ nghiêng | `--font-script` | Playfair Display italic | Chỉ 1 dòng, không dùng cho đoạn dài |

Nạp font qua Google Fonts với `display=swap` và subset `vietnamese,latin`. **Kiểm tra từng font hiển thị đủ dấu tiếng Việt** (ạ, ể, ữ, ỳ…) trước khi chốt; riêng Fahkwang cần xác minh, nếu thiếu dấu thì bỏ.

Quy tắc:
- Tiêu đề section: chữ **HOA**, `letter-spacing: var(--ls-caps)`, màu vàng sáng trên nền tối.
- Con số nổi bật (7,5% · 30% · 10%): `--fs-3xl`, `.text-gold`, kèm đơn vị nhỏ đứng cạnh.
- Dòng nhỏ kiểu "HẠ LONG": `.eyebrow`, dãn chữ rộng.
- Thân bài tối thiểu 16px trên mobile, `line-height: var(--lh-body)`.

## 5. Logo

- Biểu tượng: **vòng tròn** chứa hai hòn đá (Hòn Trống Mái / đá vịnh) phía trên và các **sọc ngang gợi mặt nước** có hình bậc thang chéo; biến thể trắng trên nền xanh, biến thể **vàng đồng ánh kim** trên banner.
- Khóa logo dọc: biểu tượng → "VINHOMES" (nhỏ, dãn chữ) → "GLOBAL GATE" (lớn) → "HẠ LONG" (nhỏ, dãn rộng).
- Dùng bản **trắng** trên nền teal/ảnh tối, bản **vàng đồng** chỉ trên nền xanh đậm.
- Vùng an toàn ≥ 1/2 chiều cao vòng tròn xung quanh. Không kéo giãn, đổi màu ngoài hai biến thể, đặt lên vùng ảnh rối.
- Kích thước tối thiểu gợi ý [C]: biểu tượng 32px, khóa dọc đầy đủ 72px chiều rộng.
- **Người dùng cần cung cấp file logo vector/PNG nền trong suốt.** Không vẽ lại logo bằng CSS/SVG tự chế.

## 6. Phong cách ảnh và hình nền

- Ảnh phối cảnh 3D tươi sáng: vịnh với các đảo đá, mặt nước xanh ngọc, cây xanh, cỏ golf, tàu cao tốc, công trình trắng cong, buồm đỏ.
- Bố cục ảnh: **trời/khoảng thoáng ở trên để đặt chữ**, nội dung dự án ở nửa dưới.
- Vòng tròn lớn tâm trên (lặp lại hình tròn của logo) là mô-típ nền hay gặp ở avatar; có thể dùng làm lớp trang trí.
- Ánh sáng: nắng vàng từ trái, mây trắng, bình minh. Đường vàng dạng sóng/dải ánh sáng (ảnh Symphony of Heritage) dùng cho sự kiện.
- Mỗi ảnh nền có chữ phải phủ `--overlay-hero` để đảm bảo đọc được.
- Mọi ảnh: `loading="lazy"` (trừ hero), có `alt` mô tả, xuất WebP/AVIF, có "Hình ảnh minh họa".

## 7. Thành phần giao diện

| Thành phần | Mô tả |
|---|---|
| Thẻ chính sách | Nền kính mờ `.card-glass`, bo 16px, viền vàng mảnh; số lớn màu vàng, nhãn nhỏ phía dưới |
| Nhãn tiêu đề | `.pill-label`, nền teal đậm, chữ kem HOA, nằm đè mép trên thẻ |
| Nút CTA | `.btn-cta` (gradient vàng, chữ xanh đậm, bo tròn). Một CTA chính mỗi màn hình |
| Đường kẻ | Vàng 1px độ mờ 45% trên nền tối |
| Dải thời gian / mốc | Đường ngang mảnh, chấm tròn xanh, nhãn tháng phía trên (như bảng lãi suất hỗ trợ) |

Bo góc: thẻ 16px, nút/nhãn pill, ảnh 16–24px. Đổ bóng nhẹ, không viền đen.

## 8. Giọng văn

- Trang trọng, tự hào, tích cực: "Thành phố kỳ quan", "Chuẩn sống ESG++", "Bản giao hưởng di sản".
- Câu ngắn, có con số cụ thể, kèm điều kiện áp dụng.
- Chữ HOA cho tiêu đề; chữ thường cho mô tả. Không lạm dụng dấu chấm than, từ "siêu", "đỉnh", "cực".
- Đối tượng đọc: gia đình khá giả, nhà đầu tư; ưu tiên lợi ích sống và kết nối (đường sắt tốc độ cao 23 phút tới Hà Nội, tiện ích) hơn lời hứa sinh lời.

## 9. Bố cục trang (khung gợi ý)

1. **Header**: logo đơn vị phân phối + nút gọi (sticky mobile).
2. **Hero**: ảnh phối cảnh toàn cảnh, 1 headline serif, 1 dòng phụ, form đăng ký ngắn.
3. **Điểm nhấn dự án**: 3–4 thẻ kính với số liệu có nguồn.
4. **Vị trí và kết nối**: bản đồ/ảnh, khoảng cách.
5. **Tiện ích / phân khu**: lưới ảnh có chú thích "Hình ảnh minh họa".
6. **Chính sách bán hàng**: thẻ số lớn vàng, ghi ngày áp dụng và điều kiện.
7. **Form tư vấn**: tối đa 3 trường (tên, SĐT, quan tâm).
8. **FAQ**
9. **Footer tối**: thông tin đơn vị phân phối, tuyên bố miễn trừ, chính sách bảo mật.

Mobile-first. Nút gọi/Zalo dính đáy màn hình, `min-height: 48px`.

## 10. Danh sách kiểm trước khi bàn giao

- [ ] Không có hex/font viết cứng ngoài `token.css`
- [ ] Chữ thường đạt tương phản ≥ 4,5:1
- [ ] Có dòng nêu đơn vị phân phối + "không phải website chính thức của chủ đầu tư"
- [ ] Mọi ảnh phối cảnh có "Hình ảnh minh họa"
- [ ] Số liệu/ưu đãi có điều kiện, ngày áp dụng và đúng với ấn phẩm hiện hành
- [ ] Font hiển thị đủ dấu tiếng Việt
- [ ] Lighthouse mobile: LCP < 2,5s, ảnh WebP, font `swap`
- [ ] Form hoạt động, có đồng ý xử lý dữ liệu cá nhân

## 11. Còn thiếu, cần người dùng bổ sung

1. File logo gốc (vector hoặc PNG nền trong suốt, bản trắng và bản vàng).
2. Tên font chính thức nếu chủ đầu tư có; hiện chỉ biết Fahkwang Bold trong PDF.
3. Ảnh phối cảnh chất lượng cao theo từng phân khu và nguồn xác nhận được phép sử dụng.
4. Xác nhận pháp lý: được dùng logo/ảnh dự án và các cụm từ nào theo hợp đồng phân phối.
