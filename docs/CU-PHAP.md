# Quy cách ngôn ngữ V 0.2.0

[Trang đầu](../README.md) · [Từ điển](TU-DIEN.md) · [Mã ví dụ](../examples/)

## Đọc chương trình V

```text
haml thogb_cey(cauy, cow: 2) {
  traz_ved cauy |> takj_tizb() |> nhomj_tizb(cow) |> tand_sob()
}

in_ra(thogb_cey(cow: 2, cauy: "tôi yêu tiếng Việt tôi yêu toán"))
```

Hàm `thogb_cey` nhận câu và cỡ nhóm. Đường ống đưa kết quả bên trái vào vị trí đối số đầu của lời gọi phía sau. Mỗi cụm trong ví dụ có hai tiếng. “tôi yêu” xuất hiện hai lần. Đối số có tên có thể đổi thứ tự. Bỏ `cow` sẽ dùng giá trị mặc định 2.

## Tên, giá trị và toán tử

- Tệp nguồn UTF-8 dùng đuôi `.v`. Một lệnh kết thúc khi xuống dòng, khi gặp dấu chấm phẩy hoặc khi đóng khối. Ký tự `#` mở chú thích đến cuối dòng. Chuỗi dùng dấu nháy kép và quy tắc thoát JSON. Không cho phép ký tự NUL.
- Tên viết thường, ví dụ `tizb`, `fany_tikj`, `x1`. Nối từng tiếng bằng `_` và cho phép chữ số sau mỗi tiếng. Một chữ đơn dùng được cho biến toán học. Mỗi phần dài hơn phải có mã vần mà `inspectWord` nhận diện. Đây là kiểm tra hình thức. Cần tra nghĩa khi đặt tên.
- `dugj`, `sai`, `rogg` và `thiwb` lần lượt biểu diễn đúng, sai, đối tượng rỗng và giá trị thiếu. Số là số thực dấu phẩy động. Viết dấu chấm cho phần thập phân.
- `[1,2,3]` tạo dãy đồng nhất kiểu theo quy tắc của R. `zahp_sakj` giữ các phần tử khác kiểu. Chỉ số bắt đầu từ 1. Dùng `a[i]` cho phần tử hoặc lát cắt, `m[i,j]` cho ma trận và `layb(a,i)` cho một mục của danh sách.
- `lal` tạo hoặc cập nhật biến trong phạm vi hiện tại. Có thể ghi vào chỉ số của biến đã có. Tên từ khóa, hàm thư viện và tên hàm tự định nghĩa được dành riêng.
- Ưu tiên tăng dần theo bảng. Dùng ngoặc tròn nếu biểu thức khó đọc.

| Mức | Toán tử | Ý nghĩa |
|---|---|---|
| 1 | `\|>` | Truyền kết quả vào lời gọi tiếp theo |
| 2 | `hash` | Hoặc, theo phần tử |
| 3 | `val` | Và, theo phần tử |
| 4 | `== != < <= > >=` | So sánh |
| 5 | `+ -` | Cộng, trừ |
| 6 | `* / %` | Nhân, chia, chia lấy dư |
| 7 | `+ - kogy` | Dấu một ngôi và phủ định |
| 8 | `^` | Lũy thừa, kết hợp từ phải sang trái |
| 9 | `[ ]` | Lấy phần tử |

## Hàm, nhánh và vòng lặp

```text
haml jai_thuak(n) {
  neub (n <= 1) { traz_ved 1 }
  traz_ved n * jai_thuak(n - 1)
}

s lal 0
moig i trogp kozz(1, 6) {
  neub (i == 2) { tifb }
  neub (i > 4) { zugk }
  s lal s + i
}
ki (s < 10) { s lal s + 1 }
in_ra(s, jai_thuak(5))
```

Lệnh `moig` duyệt dãy, bỏ qua 2 và dừng trước 5. Biến `s` có giá trị 8 sau vòng thứ nhất, sau đó `ki` nâng lên 10. Hàm đệ quy tính giai thừa của 5 bằng 120.

- Khai báo `haml` ở cấp ngoài cùng. Phải dùng `traz_ved` để trả một giá trị cụ thể. Đi hết thân hàm trả `rogg`. Đặt tham số có mặc định sau tham số bắt buộc. Biểu thức mặc định có thể dùng tham số đứng trước.
- Các hàm có thể gọi nhau hoặc tự gọi. Biến được gán trong hàm thuộc phạm vi của hàm. Hàm đọc được biến toàn cục đã được gán trước lúc gọi. R đánh giá đối số khi cần.
- `neub (p) {…} kac {…}` và `ki (p) {…}` yêu cầu một giá trị logic xác định. Dùng `tatb_caz` hoặc `batb_cil` để thu gọn dãy điều kiện. `chonr` chọn theo từng phần tử.
- Trình dịch chỉ công nhận biến mới sau một nhánh nếu biến đó được gán ở cả hai phía. Hãy khởi tạo biến tích lũy trước vòng lặp. `tifb` và `zugk` chỉ dùng bên trong vòng lặp.

## Văn phạm rút gọn

```ebnf
program   = { statement, separator } ;
statement = function | branch | loop | jump | assignment | expression ;
function  = "haml", name, "(", [ params ], ")", block ;
params    = param, { ",", param } ;
param     = name, [ ":", expression ] ;
branch    = "neub", "(", expression, ")", block, [ "kac", (branch | block) ] ;
loop      = "ki", "(", expression, ")", block | "moig", name, "trogp", expression, block ;
jump      = "traz_ved", expression | "zugk" | "tifb" ;
assignment = name, [ index ], "lal", expression ;
block     = "{", { statement, separator }, "}" ;
index     = "[", expression, [ ",", expression ], "]" ;
argument  = [ name, ":" ], expression ;
call      = name, "(", [ argument, { ",", argument } ], ")" ;
```

`expression` bao gồm hằng, tên, lời gọi, dãy, chỉ số và toán tử theo bảng. Có thể bỏ dấu phân cách cuối khối hoặc cuối tệp. [Bộ phân tích](../src/parser.mjs) là quy tắc thực thi khi cần kiểm tra chi tiết.

## Quốc ngữ và CVNSS4.0

Viết bản nháp theo ngữ pháp V, ví dụ `hàm thống_kê(câu, cỡ: 2)`. Chạy `doiq` hoặc dùng nút **CQN / V** để chuyển các tên. Chuỗi và chú thích không đi qua bộ đổi tên. Khi hai tên khác nhau nhận cùng mã trong bản nháp, trình dịch dừng ở vị trí xung đột. Trong tệp đã viết trực tiếp bằng V, cùng một mã định danh được hiểu là cùng một tên.

`takj_tizb` lấy các dãy chữ và dấu tổ hợp, bỏ số và dấu câu, chuẩn hóa dấu tổ hợp tiếng Việt và hạ chữ hoa. `nhomj_tizb` trượt trên dãy đã đưa vào. Nếu dãy trải qua hai câu, cụm từ có thể đi qua ranh giới câu. Hãy tách câu trước khi tính nếu cần bảo toàn ranh giới. `takj_tuk` ghép dài nhất từ trái qua phải, tôn trọng dấu câu. Các chỉ số dựa trên tiếng và từ cần dùng cùng quy tắc tách cho cả mẫu gốc lẫn dự đoán.

## Biên dịch và chạy

1. Bộ phân tích tách đơn vị cú pháp, ghi dòng và cột, tạo cây cú pháp. Trình dịch kiểm tra tên, phạm vi và chữ ký rồi sinh R từ các nút được hỗ trợ. Tên do người dùng đặt có tiền tố nội bộ. Nội dung chuỗi được trích dẫn riêng.
2. Chỉ khi dùng chuyển mã, trình dịch lập bảng từ vựng cho chuỗi trong chương trình và đầu vào được đọc. Cột nguyên văn, NFC, dạng bỏ dấu, mã, cách đọc mặc định và danh sách ứng viên được giữ riêng. Dữ liệu đưa vào bản dịch có thể đọc lại. Cần kiểm tra trước khi chia sẻ tệp `.R`.
3. `chayr` và WebR có thể dịch lại khi thao tác cắt hoặc ghép tạo tiếng mới ngoài bảng. Mỗi lần bổ sung tối đa 64 dạng, tối đa 7 lần bổ sung. Các lần thử dùng môi trường riêng và chỉ trả kết quả cuối cùng. Nếu vẫn thiếu, chia nhỏ đầu vào. Để xuất cả bảng đã bổ sung, chạy trước khi tải `.R` hoặc dùng `zikr --chayr`. Tùy chọn này thực thi chương trình.
4. Trên máy, Node gọi `Rscript --vanilla`. Trên trình duyệt, WebR chạy trong worker. Mỗi lần chạy tách riêng biến V. Biểu đồ áp dụng cho kết quả dạng tên và số không âm phân cách bằng tab, tối đa 500 hàng.

## Dữ liệu và âm thanh trong giáo trình

- `zuw_liwf()` trả chuỗi đầu vào hoặc chuỗi rỗng. `zuw_liwf("Bến Tre")` lấy “Bến Tre” nếu đầu vào rỗng. Dấu cách và xuống dòng trong dữ liệu được giữ nguyên. Để thay đổi ngữ liệu mẫu, sửa chuỗi trong chương trình hoặc nhập dữ liệu riêng.
- `we_thuv(sogj, tand_sob)` nhận dãy số hữu hạn có từ 1 đến 48.000 mẫu và tần số lấy mẫu nguyên từ 8.000 đến 48.000 Hz. Bộ phát giới hạn biên độ trong khoảng từ −1 đến 1 trước khi chuyển sang PCM 16 bit đơn kênh. Trên web, lần gọi cuối của chương trình thành công cung cấp bản nghe và tệp WAV. Trên dòng lệnh, các phép tính vẫn chạy và không tự phát âm.
- Các bài dùng SHA-256 cần R từ 4.5. Bài 094 dùng khóa công khai trong bài mẫu. Tránh đưa khóa riêng vào chương trình chia sẻ.
- Xem [100 bài thực hành](100-BAI.md) và [từ điển hàm](TU-DIEN.md).

## Giới hạn thực hành

Tệp mã tối đa 131.072 và dữ liệu tối đa 524.288 đơn vị UTF-16. Bảng chuyển mã có tối đa 80.000 dạng. Giới hạn chờ chạy R trên máy là 20 giây với bộ đệm 4 MiB. Trình duyệt dừng sau 60 giây kể cả tải WebR. Ma trận chuyển Markov giới hạn 1.000 tiếng riêng biệt. Khoảng cách sửa giới hạn tích hai độ dài ở 4 triệu. Các giới hạn này dành cho bài thực hành. Chỉ thực thi chương trình đã đọc và tin cậy.

Ba trit dùng miền 0 đến 26. Mỗi hàng mã hóa một số `d = 9(t₀+1) + 3(t₁+1) + (t₂+1)`. Với `a = x mod 4` và `b = x mod 27`, phép ghép `x = (81a + 28b) mod 108` có miền từ 0 đến 107. Phép tính không gán sẵn chữ cái cho các số. Viterbi dùng ba trạng thái −1, 0, 1, chỉ số quan sát bắt đầu từ 1 và mỗi hàng ma trận xác suất có tổng 1.
