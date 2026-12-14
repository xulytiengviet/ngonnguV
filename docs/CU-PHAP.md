# Quy cách ngôn ngữ V 0.6.0

[Trang đầu](../README.md) · [Từ điển](TU-DIEN.md) · [Mã ví dụ](../examples/)

Đây là tài liệu chuẩn tắc của dự án ở phiên bản 0.6.0. Chữ ký thư viện được sinh từ [danh mục](../src/catalog.mjs). [Bộ thử](../test/spec.test.mjs) lưu các trường hợp đối chiếu. Khi đặc tả và thực thi khác nhau, ghi nhận sai khác kèm mã tái hiện trước khi thay đổi quy tắc.

V 0.6 giữ nguyên cú pháp và chữ ký hàm. [Hồ sơ thực thi Prolog](PROLOG.md) chỉ thay cách chọn ứng viên của `giải_mã` trong lệnh chạy có `--prolog`. Các phép kiểm tra dùng kết quả giải mã cũng chịu ảnh hưởng. Từ khóa, tên hàm và định danh luôn dùng bảng chuẩn.

## Đọc chương trình V

```text
haml thogb_cey(cauy, cow: 2) {
  traz_ved cauy |> takj_tizb() |> nhomj_tizb(cow) |> tand_sob()
}

in_ra(thogb_cey(cow: 2, cauy: "tôi yêu tiếng Việt tôi yêu toán"))
```

Hàm `thogb_cey` nhận câu và cỡ nhóm. Đường ống đưa kết quả bên trái vào vị trí đối số đầu của lời gọi phía sau. Mỗi cụm trong ví dụ có hai tiếng. “tôi yêu” xuất hiện hai lần. Đối số có tên có thể đổi thứ tự. Bỏ `cow` sẽ dùng giá trị mặc định 2.

## Tên, giá trị và toán tử

- Tệp UTF-8 dùng `.vqn` cho Quốc ngữ hoặc `.v` cho CVNSS4.0. Quy tắc dưới đây mô tả tên sau chuyển đổi. Một lệnh kết thúc khi xuống dòng, khi gặp dấu chấm phẩy hoặc khi đóng khối. Ký tự `#` mở chú thích đến cuối dòng. Chuỗi dùng dấu nháy kép và quy tắc thoát JSON. Không cho phép ký tự NUL.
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
- Các hàm có thể gọi nhau hoặc tự gọi. Biến được gán trong hàm thuộc phạm vi của hàm. Hàm đọc được biến toàn cục đã được gán trước lúc gọi. V đánh giá tham số hàm tự định nghĩa theo thứ tự khai báo ngay khi vào hàm, kể cả tham số chưa sử dụng. Biểu thức mặc định được tính tại lần gọi. Biểu thức đối số truyền vào lấy giá trị trong phạm vi bên gọi. Hàm thư viện tuân theo quy tắc đánh giá của R, có thể chỉ đọc đối số khi cần.
- `neub (p) {…} kac {…}` và `ki (p) {…}` yêu cầu một giá trị logic xác định. Dùng `tatb_caz` hoặc `batb_cil` để thu gọn dãy điều kiện. `chonr` chọn theo từng phần tử.
- Trình dịch chỉ công nhận biến mới sau một nhánh nếu biến đó được gán ở cả hai phía. Hãy khởi tạo biến tích lũy trước vòng lặp. `tifb` và `zugk` chỉ dùng bên trong vòng lặp.

## Hằng, khối và hàm giữ phạm vi

~~~text
koib a {
  haml do(x) { traz_ved togq(x) }
}
hagk n lal [2,4,6]
haml taor(c) { traz_ved haml(x) { traz_ved x + c } }
f lal taor(3)
in_ra(a.do(n), f(1))
~~~

Kết quả lần lượt là 12 và 4. Tên khối chỉ định một không gian tên trong chương trình đã liên kết. Tất cả hàm trong khối dùng tên đầy đủ khi được gọi. Không có phép truy cập thuộc tính tùy ý. Trình dịch từ chối tên khối trùng, hàm trùng trong cùng khối và lệnh ngoài khai báo hàm trong khối.

Hằng khai báo ở cấp chương trình hoặc trực tiếp trong thân hàm. Không thể đổi giá trị hằng qua phép gán, chỉ số hoặc biến vòng lặp. Tham số của hàm tạo một tên cục bộ, có thể che tên ngoài. Biến thường dùng phạm vi từ vựng, nhánh và vòng lặp không tạo môi trường R mới. Hàm ẩn danh giữ môi trường khai báo và đọc giá trị của liên kết khi được tính. Hàm do người dùng khai báo có thể truyền vào hàm khác. Lời gọi qua biến dùng đối số theo vị trí và kiểm tra khả năng gọi lúc chạy.

## Văn phạm và tổ chức chương trình

```ebnf
program    = { sep }, { import, sep, { sep } }, statements, EOF ;
import     = "nhapf", string ;
statements = { sep }, [ statement, { sep, { sep }, statement }, { sep } ] ;
sep        = newline | ";" ;
statement  = module | function | constant | branch | loop | attempt | jump | assignment | expression ;
module     = "koib", name, block ;
constant   = "hagk", name, [ annotation ], "lal", expression ;
function   = "haml", name, signature, block ;
lambda     = "haml", signature, block ;
signature  = "(", [ params ], ")", [ annotation ] ;
params     = param, { ",", param } ;
param      = name, [ annotation ], [ ":", expression ] ;
annotation = "@", contract ;
branch     = "neub", condition, block, [ "kac", (branch | block) ] ;
condition  = "(", expression, ")" ;
loop       = "ki", condition, block | "moig", name, "trogp", expression, block ;
attempt    = "thuv_laml", block, "batx_loig", "(", name, ")", block ;
jump       = "traz_ved", expression | "zugk" | "tifb" ;
assignment = name, [ annotation | index ], "lal", expression ;
block      = "{", statements, "}" ;
index      = "[", expression, [ ",", expression ], "]" ;
argument   = [ word, ":" ], expression ;
qualified  = name, ".", name ;
call       = ( word | qualified ), "(", [ argument, { ",", argument } ], ")" ;
expression = unary, { binary_op, unary } ;
unary      = ( "+" | "-" | "kogy" ), unary | atom, { index } ;
atom       = number | string | literal | name | qualified | call | lambda | vector | "(", expression, ")" ;
vector     = "[", [ expression, { ",", expression } ], "]" ;
literal    = "dugj" | "sai" | "rogg" | "thiwb" ;
word       = segment, { "_", segment } ;
segment    = lower, { lower }, { digit } ;
number     = ( digits, [ ".", digits ] | ".", digits ), [ ( "E" | "e" ), [ "+" | "-" ], digits ] ;
digits     = digit, { digit } ;
```

- EBNF mô tả chuỗi đơn vị cú pháp. `lower` thuộc a…z, `digit` thuộc 0…9, `string` tuân cú pháp chuỗi JSON. `name` là `word` hợp lệ chưa dành riêng. `contract` là tên trong bảng kiểu. `binary_op` gồm các toán tử hai ngôi ở bảng ưu tiên. Cây biểu thức tuân theo độ ưu tiên ở trên, nên `-2^2` cho −4. Chỉ dấu mũ kết hợp phải. Các toán tử logic theo phần tử đánh giá cả hai vế.
- Chuẩn hóa CRLF và CR về LF, bỏ BOM đầu tệp, đếm cột theo điểm mã từ 1. Bỏ khoảng trắng ngang và chú thích. Cho phép xuống dòng sau toán tử hai ngôi, sau dấu mở và trước dấu đóng trong danh sách, quanh dấu phẩy, trước khối và trước từ khóa nối khối. Dấu phân cách cuối khối hoặc cuối tệp là tùy chọn.
- `nhập` (`nhapf`) là chỉ thị theo ngữ cảnh khi theo sau bằng chuỗi ở đầu tệp. Tệp đích chỉ được nhập tiếp và khai báo khối. Đường dẫn được giải theo thư mục của tệp đang nhập. Gói nguồn có tên được giải theo tệp khóa ở thư mục của chương trình chính. Không cho phép nhập vòng, lặp tên khối hay vượt thư mục gốc. Mỗi tệp chỉ được ghép một lần. Chi tiết trong [hướng dẫn dự án](CONG-CU.md).
- Sau liên kết, các tệp tạo một đơn vị chương trình. Thu thập toàn bộ khai báo hàm cấp ngoài trước khi chạy các lệnh còn lại theo thứ tự. Hỗ trợ đệ quy tương hỗ. Có thể truyền tên hàm tự định nghĩa. Bọc hàm thư viện trong hàm ẩn danh trước khi truyền. Thân mô-đun chỉ chứa hàm có tên. Chưa có hệ mô-đun nhập động. Phạm vi cục bộ được tạo ở lần gọi hàm. Đọc biến toàn cục trước khi nó có giá trị gây lỗi khi chạy.
- Biến mới chỉ dùng được sau phép gán. Sau nhánh hoặc khối thử, giá trị mới chỉ khả dụng nếu hai đường đi đều gán. Vòng lặp không bảo đảm chạy một lần. `zugk` thoát vòng gần nhất, `tifb` chuyển sang lượt kế, `traz_ved` thoát hàm gần nhất. Đường ống `a |> f(b)` được hạ thành `f(a,b)` trước kiểm tra số đối số.

## Kiểu và giá trị

V dùng kiểu động. Khi bỏ `@`, phép gán có thể thay đổi kiểu. Hai phía phép tính theo dãy kế thừa phép nâng kiểu và lặp phần tử của R. Chẳng hạn dãy `[1,"2"]` có hai chuỗi, dãy rỗng `[]` cho `rogg`. Kiểu số dùng số thực hoặc số nguyên của R theo nguồn tạo giá trị. `ciwq(x)` cho tên kiểu theo giá trị hiện tại, ưu tiên tên vô hướng với dãy dài một. Giá trị thiếu đơn cho `thiwb`. Hàm `ciwq_cuaz` trả họ kiểu chung, chẳng hạn `sob` cho cả số và dãy số. Hàm `civq_ciwq` so họ kiểu với một mẫu. Dùng `@` khi cần giới hạn hình dạng hoặc miền giá trị.

| Tên hợp đồng | Miền chấp nhận |
|---|---|
| `sob` | Một số hữu hạn |
| `chuw` | Một chuỗi UTF-8 |
| `lalf_lij` | Một giá trị logic đúng hoặc sai |
| `zays_sob` | Dãy số hữu hạn, không có chiều ma trận |
| `zays_chuw` | Dãy chuỗi không thiếu |
| `zays_lalf_lij` | Dãy logic không thiếu |
| `bagz_sob` | Ma trận số hữu hạn |
| `zahp_sakj` | Danh sách |
| `rogg` | Giá trị rỗng NULL |

Khai báo `@` ngay sau tên hằng, sau tham số, sau dấu đóng danh sách tham số cho kết quả, hoặc tại lần gán đầu ở cấp chương trình hay trực tiếp trong thân hàm. Giữ hợp đồng qua lần gán tiếp theo và thao tác sửa phần tử. Một giá trị vô hướng cũng thỏa hợp đồng dãy tương ứng. Trình dịch theo dõi kiểu đã biết của biến, chữ, số, dãy, toán tử, đối số, kiểu trả về và một số hàm chuẩn. Hai nhánh chỉ giữ kết luận khi cùng kiểu. Phép tính `"3" + 1` báo `E_TYPE` ngay tại dấu cộng. Hàm qua biến, kích thước và miền giá trị còn được kiểm tra khi chạy. Phần suy luận mở rộng bỏ qua biểu thức dự phòng và thân khối thử để giữ khả năng bắt lỗi. Các kiểm tra khai báo có sẵn vẫn áp dụng. V không tự ép kiểu để thỏa hợp đồng. Ví dụ sau trả 12.

~~~text
haml f(x @ sob, i @ sob: x+1) @ sob {
  traz_ved x*i
}
in_ra(f(3))
~~~

## Xử lý lỗi

Lỗi tĩnh có mã, dòng và cột. Các lỗi chạy mang vị trí câu lệnh V dạng `V[n]`. Biểu thức `thuv(x, y)` chỉ tính y khi x gặp lỗi có thể bắt. Khối `thuv_laml` bắt lỗi lúc chạy và cung cấp bản ghi chi tiết. Tên lỗi trong `batx_loig` phải mới và chỉ dùng trong nhánh xử lý. Các phép gán đã hoàn tất trước lỗi được giữ lại. Khối xử lý có thể phát sinh lỗi cho khối ngoài. Không hoàn nguyên tác dụng đã xảy ra. Lỗi cú pháp, hủy worker, hết thời gian, giới hạn tài nguyên `E_LIMIT` và yêu cầu bổ sung từ điển `E_DICT` đi qua khối bắt lỗi.

~~~text
thuv_laml {
  baoj_loig("Thiếu ngữ liệu")
} batx_loig(e) {
  in_ra(mas_loig(e), zogl_loig(e), loik_loig(e))
}
~~~

| Mã | Ý nghĩa |
|---|---|
| `E_IMPORT`, `E_PACKAGE` | Lỗi liên kết hoặc tệp khóa |
| `E_NAME` | Hai cách đặt tên cho cùng mã CVNSS4.0 |
| `E_SYNTAX` | Phân tích, tên hoặc chữ ký lời gọi không hợp lệ |
| `E_TYPE` | Sai kiểu, hợp đồng hoặc điều kiện đơn |
| `E_DATA`, `E_INDEX`, `E_BASE27` | Dữ liệu, vị trí hoặc bảng chữ không hợp lệ |
| `E_ASSERT`, `E_USER` | Kiểm tra thất bại hoặc lỗi do chương trình phát ra |
| `E_RUNTIME` | Lỗi còn lại từ bộ chạy R |
| `E_LIMIT`, `E_DICT` | Giới hạn tính toán hoặc cần thêm mục từ |

## Bộ nhớ và thực thi đồng thời

- Mỗi lần chạy dùng môi trường R cục bộ. Chia sẻ giá trị khi đọc và sao chép khi thay đổi theo quy tắc của R. Sửa phần tử kiểm tra chỉ số, tạo kết quả rồi kiểm tra hợp đồng trước khi gán lại. Không cho ghi vượt độ dài hiện tại. Đọc một chỉ số theo quy ước R có thể trả giá trị thiếu. Bộ thu gom rác của R và JavaScript quản lý vùng nhớ riêng. V không cung cấp địa chỉ bộ nhớ cho mã người dùng.
- Mỗi chương trình tuần tự. Giao diện web nhận 1–32 dòng có nội dung, bỏ dòng trắng, dùng tối đa hai worker WebR độc lập. Các dòng số lẻ và chẵn chạy trên hai worker, mỗi worker xử lý lần lượt. Các lần chạy lại do bổ sung từ điển ở cùng worker. Trả văn bản theo thứ tự các dòng có nội dung. Gặp lỗi dừng cả lô, bỏ kết quả dở dang. Hủy chương trình đóng các worker. Không chia sẻ biến V, không có luồng tự tạo trong ngôn ngữ. Chế độ một lần chạy mới cung cấp WAV.
- Giới hạn một triệu bước ở tổng số lượt kiểm tra vòng `ki`, lượt lặp `moig` và lần vào hàm người dùng. Giới hạn một triệu phần tử áp dụng tại các điểm gán, đọc và một số phép tạo dãy. Bảng trit nhận tối đa 333.333 số. Đây là giới hạn từng thao tác, bộ chạy vẫn có thể hết bộ nhớ vì kết quả trung gian lớn.

## Quốc ngữ và CVNSS4.0

Viết trực tiếp tệp `.vqn`, ví dụ `hàm thống_kê(câu, cỡ: 2)`. Trình quét giữ vị trí theo điểm mã gốc. Dùng `convert` hoặc nút **↓ .v** khi cần một bản CVNSS4.0. Chuỗi và chú thích không đi qua bộ đổi tên. Khi hai tên khác nhau nhận cùng mã trong tệp Quốc ngữ, trình dịch dừng ở vị trí xung đột. Trong tệp đã viết trực tiếp bằng V, cùng một mã định danh được hiểu là cùng một tên.

`takj_tizb` lấy các dãy chữ và dấu tổ hợp, bỏ số và dấu câu, chuẩn hóa dấu tổ hợp tiếng Việt và hạ chữ hoa. `nhomj_tizb` trượt trên dãy đã đưa vào. Nếu dãy trải qua hai câu, cụm từ có thể đi qua ranh giới câu. Hãy tách câu trước khi tính nếu cần bảo toàn ranh giới. `takj_tuk` ghép dài nhất từ trái qua phải, tôn trọng dấu câu. Các chỉ số dựa trên tiếng và từ cần dùng cùng quy tắc tách cho cả mẫu gốc lẫn dự đoán.

## Biên dịch và chạy

1. Mô-đun WebAssembly biên dịch từ Vlang sinh bảng ký hiệu Base27, bảng ba trit và bảng ghép hai phần dư. Trình dịch nhúng các bảng vào chương trình R. Bộ phân tích tách đơn vị cú pháp, ghi dòng và cột, tạo cây cú pháp. Trình dịch kiểm tra tên, phạm vi và chữ ký rồi sinh R từ các nút được hỗ trợ. Tên do người dùng đặt có tiền tố nội bộ. Nội dung chuỗi được trích dẫn riêng.
2. Chỉ khi dùng chuyển mã, trình dịch lập bảng từ vựng cho chuỗi trong chương trình và đầu vào được đọc. Cột nguyên văn, NFC, dạng bỏ dấu, mã, cách đọc mặc định và danh sách ứng viên được giữ riêng. Dữ liệu đưa vào bản dịch có thể đọc lại. Cần kiểm tra trước khi chia sẻ tệp `.R`.
3. `chayr` và WebR có thể dịch lại khi thao tác cắt hoặc ghép tạo tiếng mới ngoài bảng. Mỗi lần bổ sung tối đa 64 dạng, tối đa 7 lần bổ sung. Các lần thử dùng môi trường riêng và chỉ trả kết quả cuối cùng. Nếu vẫn thiếu, chia nhỏ đầu vào. Để xuất cả bảng đã bổ sung, dùng `zikr --chayr` trên dòng lệnh. Tùy chọn này thực thi chương trình.
4. Trên máy, Node gọi `Rscript --vanilla`. Lệnh `loy` cấp từ 1 đến 4 tiến trình cho tối đa 100 tệp, giữ thứ tự tệp khi xuất. Trên Linux x86-64, tùy chọn `--vlang` dùng bốn phép tính qua cầu nối C. Trên trình duyệt, WebR chạy trong worker. Mỗi lần chạy tách riêng biến V. Biểu đồ áp dụng cho kết quả dạng tên và số không âm phân cách bằng tab, tối đa 500 hàng.

## Dữ liệu và âm thanh trong giáo trình

- `zuw_liwf()` trả chuỗi đầu vào hoặc chuỗi rỗng. `zuw_liwf("Bến Tre")` lấy “Bến Tre” nếu đầu vào rỗng. Dấu cách và xuống dòng trong dữ liệu được giữ nguyên. Để thay đổi ngữ liệu mẫu, sửa chuỗi trong chương trình hoặc nhập dữ liệu riêng.
- `we_thuv(sogj, tand_sob)` nhận dãy số hữu hạn có từ 1 đến 48.000 mẫu và tần số lấy mẫu nguyên từ 8.000 đến 48.000 Hz. Bộ phát giới hạn biên độ trong khoảng từ −1 đến 1 trước khi chuyển sang PCM 16 bit đơn kênh. Trên web, lần gọi cuối của chương trình thành công cung cấp bản nghe và tệp WAV. Trên dòng lệnh, các phép tính vẫn chạy và không tự phát âm.
- Các bài dùng SHA-256 cần R từ 4.5. Bài 094 dùng khóa công khai trong bài mẫu. Tránh đưa khóa riêng vào chương trình chia sẻ.
- Xem [100 bài thực hành](100-BAI.md) và [từ điển hàm](TU-DIEN.md).

## Giới hạn thực hành

Tệp mã tối đa 131.072 và dữ liệu tối đa 524.288 đơn vị UTF-16. Bảng chuyển mã có tối đa 80.000 dạng. Giới hạn chờ chạy R trên máy là 20 giây với bộ đệm 4 MiB. Trình duyệt dừng sau 60 giây kể cả tải WebR. Ma trận chuyển Markov giới hạn 1.000 tiếng riêng biệt. Khoảng cách sửa giới hạn tích hai độ dài ở 4 triệu. Các giới hạn này dành cho bài thực hành. Chỉ thực thi chương trình đã đọc và tin cậy.

Ba trit dùng miền 0 đến 26. Mỗi hàng mã hóa một số `d = 9(t₀+1) + 3(t₁+1) + (t₂+1)`. Với `a = x mod 4` và `b = x mod 27`, phép ghép `x = (81a + 28b) mod 108` có miền từ 0 đến 107. Hàm `coo_sob` gán a…z cho 0…25 và dấu cách cho 26. `tuk_coo_sob` đảo phép gán này. Chuỗi viết hoa, chữ số và dấu câu cần được xử lý riêng trước khi đổi. Viterbi dùng ba trạng thái −1, 0, 1, chỉ số quan sát bắt đầu từ 1 và mỗi hàng ma trận xác suất có tổng 1.
