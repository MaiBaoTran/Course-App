---
name: phan-loai-theory
description: Dùng khi mei đưa slides, readings hoặc doc tóm tắt theory của một môn và muốn phân loại mọi theory, model, framework vào đúng class và thẻ để duyệt.
---

# Phân loại theory của một môn học

**Input:** slides, readings, hoặc doc đã tóm tắt các theory và framework. Có thể là một loại hay nhiều loại.
**Output:** một bảng phân loại, trong đó mọi theory của môn nằm đúng thẻ, đúng class, với tên đầy đủ.

Trả lời bằng tiếng Việt. Tên class, tên thẻ và thuật ngữ giữ tiếng Anh đúng như tài liệu.

## Các lớp

1. **Môn học:** trang sơ đồ của cả môn. Sơ đồ ở lớp cao hơn theory, không bao giờ xếp ngang hàng với theory.
2. **Class:** một ô trên sơ đồ, là một chủ đề lớn của môn.
3. **Nhóm (tùy chọn):** gom các thẻ gần nhau khi một class có nhiều thẻ.
4. **Thẻ:** một theory, model hoặc framework.

Tên và số lượng class thay đổi theo từng môn. Lấy từ logic của môn đó, không dùng lại class của môn khác.

## Các bước

### 1. Đọc hết tài liệu
- Đọc toàn bộ mọi file, gồm cả bảng, hình và phụ lục.
- Báo file nào không đọc được hoặc chỉ đọc được một phần.
- Nếu tên môn chưa rõ thì hỏi.

### 2. Lập danh sách theory
- Liệt kê mọi theory, model, framework có trong tài liệu.
- Gộp các mục trùng nhau xuất hiện ở nhiều file.
- Mục chỉ được nhắc tên, không có giải thích: vẫn liệt kê và ghi "chỉ nhắc tên".
- Không thêm theory ngoài tài liệu.

### 3. Tìm logic của môn
- Tìm mạch chính nối các chủ đề: nguyên nhân và kết quả, các bước của quy trình, các cấp độ, hoặc các chủ đề song song.
- Tài liệu đã chia section hoặc có mindmap thì bám theo cách chia đó trước.
- Không ép thành chuỗi nhân quả nếu tài liệu không nói vậy.

### 4. Đặt class
- Mỗi class là một chủ đề trong mạch chính.
- Chủ đề không thuộc mạch chính thì để ở "Ngoài sơ đồ".
- Framework bao trùm cả môn thì để ở "Khung chung của môn", phía trên sơ đồ, không nhét vào một class.

### 5. Xếp theory vào thẻ
- Mỗi theory là một thẻ và chỉ có **một** class cha.
- Xếp theo việc theory đó giải thích điều gì, không theo thứ tự xuất hiện trong slide.
- Theory đặt được ở hai nơi: chọn một nơi, ghi nơi còn lại và lý do vào mục "Cần bạn xem".
- Khái niệm hoặc định nghĩa lẻ không phải theory thì để ở phần Definitions của class, không tạo thẻ.

### 6. Đặt tên thẻ
- Tên đầy đủ, đọc riêng vẫn hiểu: "Maslow's hierarchy of needs", không phải "Maslow" hay "Needs".
- Thêm tác giả khi có nhiều theory dễ lẫn: "PM cycle (Armstrong & Taylor)".
- Tên thẻ phải khớp với nội dung bên trong. Hai thẻ không được trùng tên.

### 7. Case study (không bắt buộc)
- Chỉ làm khi môn có case study hoặc report. Không có thì bỏ qua, không hỏi và không tự tạo.
- Có thì gắn từng phần của case vào theory liên quan, tag "Case study". Phần không gắn được theory nào thì để ở class phù hợp.
- Không tự đặt số liệu cho case.

### 8. Tự kiểm tra
- Đếm số theory ở bước 2 và số thẻ trong bảng: phải bằng nhau.
- Không theory nào bị sót hoặc nằm ở hai class.
- Đường dẫn đủ lớp: Môn học / Class / Thẻ.
- Mỗi class có ít nhất một thẻ, nếu không thì ghi rõ là chỉ có Definitions.

### 9. Đưa duyệt
- Gửi bảng phân loại và các câu cần hỏi. Dừng ở đây, chờ duyệt.
- Chưa soạn nội dung thẻ và chưa sửa app cho đến khi bảng được duyệt.

## Mẫu output

**[Tên môn]**: [số] theory, [số] class

Mạch chính: [một câu nói các class nối với nhau thế nào]

**Khung chung của môn**
- [Tên thẻ đầy đủ]

**Sơ đồ**

| Class | Nhóm | Thẻ | Thành phần chính |
|---|---|---|---|
| [Tên class] | [Tên nhóm hoặc để trống] | [Tên thẻ đầy đủ] | [Các phần của theory] |

Quan hệ giữa các class: [Class A] → [Class B], ...

**Ngoài sơ đồ**
- [Class]: [các thẻ]

**Cần bạn xem**
- [Theory có thể đặt ở hai nơi, chỗ đang đặt và lý do]
- [Mục chỉ nhắc tên, file đọc thiếu]

## Quy tắc
- Không ghi nguồn, tên file hay số slide trong bảng.
- Ghi chính xác lý thuyết. Tài liệu thiếu thì ghi "không có trong tài liệu".
- Phần tự thêm phải có nhãn "AI thêm".

## Ví dụ (môn Organization & Change)
- Khung chung của môn: Burke-Litwin causal model, vì nó giải thích cả chuỗi chứ không riêng class nào.
- Mạch chính: External environment → Strategy → Structure và Culture → Systems → Climate → Motivation → Performance → Close the gap.
- Class Motivation, nhóm Job design: Job characteristics model (Hackman & Oldham), Job crafting (Wrzesniewski & Dutton).
- Ngoài sơ đồ: Research methods, Ethics and social responsibility.

Ví dụ này chỉ minh họa cách nghĩ. Môn khác có class khác.
