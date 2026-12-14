# Ngôn ngữ V 0.6.0 · Đặc tả và thực hành

[Mở phòng thực hành](https://xulytiengviet.github.io/ngonnguV/dac-ta.html) · [Văn phạm EBNF](CU-PHAP.md) · [Từ điển](TU-DIEN.md) · [100 bài](100-BAI.md) · [Nguồn và phiên bản](NGUON.md)

**Ngôn ngữ V = từ vựng + cú pháp + ngữ nghĩa + hệ thống kiểu + tổ chức chương trình + môi trường thực thi, thư viện và công cụ.**

V là ngôn ngữ chuyên xử lý tiếng Việt phát triển trên R-Trit. Chương trình dùng 21 từ khóa và 137 hàm thư viện. Tệp .vqn dùng Quốc ngữ và tệp .v dùng CVNSS4.0. Vlang cũng dùng đuôi .v. Dùng node bin/v.mjs cho tệp của sinh viên, dùng trình biên dịch Vlang cho vlang/kernels.v.

| Thành phần | Vai trò trong một lần chạy | Mã thực thi |
|---|---|---|
| CVNSS4.0 | Tên, từ khóa, chuyển mã, ứng viên và kiểm tra va chạm | [Danh mục](../src/catalog.mjs) và [bộ quét](../src/parser.mjs) |
| SWI-Prolog | Xét ứng viên theo cặp tiếng, trả căn cứ hoặc giữ nguyên mã | [Bộ luật](../prolog/core.pl), [bài thực hành](PROLOG.md) |
| V | Tạo AST, kiểm tra phạm vi, chữ ký và sinh R | [Trình dịch](../src/compiler.mjs) |
| R / WebR | Đánh giá biểu thức, thư viện, bộ nhớ, kết quả | [Môi trường](../src/runtime.R) và [hàm bài học](../src/study.R) |
| Base27 | Ánh xạ 27 ký hiệu của bài 040, ba trit cân bằng cho mỗi ký hiệu | [Lõi dùng chung](../src/trit.R) |
| Vlang và WebAssembly | Tạo bảng Base27, ba trit và CRT108 cho trình duyệt và dòng lệnh | [Nguồn](../native/base27.v) và [bộ nạp](../src/kernel.mjs) |
| Kiểu và lỗi | Kiểm tra chín hợp đồng, giới hạn và xử lý lỗi | [Bộ chạy](../src/contracts.R) và [báo cáo](KIEM-TOAN.md) |
| Vlang | Tùy chọn cho tam phân, đếm ID, RMS và khoảng cách sửa theo lô trên Linux | [Cầu nối C](../vlang/bridge.c) và [lõi Vlang](../vlang/kernels.v) |

## Lần theo một chương trình

Trong [bài 040](../examples/100/040.v), từ “tiếng” chuyển thành “tizb”. mas_sob trả các số dưới đây, tam_fany tạo ma trận mỗi hàng ba trit. Đọc ngược bằng tuk_tam_fany rồi cij_hiwf.

| Ký hiệu | Base27 | Trit trọng số 9 | Trit trọng số 3 | Trit trọng số 1 |
|---|---:|---:|---:|---:|
| t | 19 | 1 | -1 | 0 |
| i | 8 | -1 | 1 | 1 |
| z | 25 | 1 | 1 | 0 |
| b | 1 | -1 | -1 | 0 |

Công thức d = 9(t₀ + 1) + 3(t₁ + 1) + t₂ + 1 khôi phục chỉ số 0…26. Khả nghịch này chỉ áp dụng cho chuỗi a…z và dấu cách theo bảng của giáo trình. [Ví dụ va chạm](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-va-cham) cho thấy cần thêm bản gốc khi khôi phục chính tả.

## 1. Cấu trúc hình thức

### 1.1 Từ vựng

Bộ quét đọc UTF-8, lưu dòng và cột. Dấu # mở chú thích. Chuỗi nằm giữa hai dấu nháy kép và dùng quy tắc thoát JSON. Tên dùng chữ thường CVNSS4.0, chữ số cuối mỗi phần và dấu gạch dưới. Ví dụ mas_hoaj là một tên hàm, còn "tiếng" là dữ liệu giữ nguyên dấu.

Tệp Quốc ngữ .vqn dùng cùng ngữ pháp với tệp .v. Có thể chạy thẳng cả hai cách viết. Khi hai tên khác nghĩa có cùng mã, bước chuyển tên báo xung đột. Trong mã V đã chuyển, hai cách viết trùng mã chỉ còn một tên.

[Thử trực tiếp · CVNSS4.0 và Base27](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-base27)

### 1.2 Cú pháp

Trình phân tích tạo cây cú pháp trừu tượng (AST). Xuống dòng hoặc dấu chấm phẩy phân cách lệnh. Ngoặc nhọn tạo thân hàm, nhánh hay vòng lặp. Ví dụ x |> f(2) được hạ thành f(x, 2) ngay trên cây.

Thử đổi dấu ngoặc trong một lời gọi. Xem số dòng và cột rồi sửa trước khi chạy. Cây hiển thị là cây sau khi xử lý đường ống, còn bảng từ vựng vẫn giữ dấu |> ban đầu.

[Thử trực tiếp · Nhánh và vòng lặp](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-nhanh)

### 1.3 Ngữ nghĩa

Các hàm có tên được đăng ký trước khi chạy lệnh chính. Phép gán lal ghi vào môi trường hiện tại. Lời gọi tạo môi trường con, hàm do người dùng định nghĩa tính đối số theo thứ tự khai báo khi vào hàm. traz_ved trả giá trị. Hàm đi hết thân mà chưa trả về cho kết quả rogg.

Hai hàm do taor(3) và taor(7) tạo ra giữ hai môi trường riêng. Cùng đối số 1, chúng trả 4 và 8. Có thể đọc phần mã R sinh ra để xem nơi tạo môi trường.

[Thử trực tiếp · Hàm giữ phạm vi](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-ham)

### 1.4 Ngữ dụng

Giữ nguyên chuỗi Quốc ngữ cùng mã khi phải phục hồi chính tả. Chọn đơn vị tiếng, từ hoặc ký tự trước khi chấm lỗi. Với “sẽ” và “soec”, mã “ses” không đủ để biết bản gốc.

Dùng dữ liệu theo lô khi đo hiệu năng. So sánh cùng đầu vào, cùng kết quả và cùng bước tiền xử lý. Ghi rõ thiết bị và chế độ chạy. Tách chi phí khởi động khỏi chi phí tính toán.

[Thử trực tiếp · Mã có nhiều cách đọc](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-va-cham)

## 2. Thành phần thực tế

### 2.1 Hệ thống kiểu

V có kiểu động với chín hợp đồng kiểu tùy chọn. Viết x @ sob lal 3 để ràng buộc x là số hữu hạn. ciwq(x) cho biết kiểu chi tiết. Trình dịch kiểm tra tên, số đối số, phạm vi và các lỗi kiểu có thể xác định từ biểu thức, nhánh và chữ ký. R xác định kiểu giá trị khi chạy. ciwq_cuaz trả nhãn kiểu. civq_ciwq(x, 0) đòi x có kiểu số và trả lại x. sagp_sob và sagp_chuw ép kiểu theo R.

Dãy cùng kiểu dùng một nhãn cho cả dãy. [1,"2"] được nâng thành dãy chữ. Kích thước, miền trit và giá trị thiếu cần kiểm tra riêng. Không suy luận kiểu tĩnh cho toàn chương trình.

[Thử trực tiếp · Kiểu và xử lý lỗi](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-kieu)

### 2.2 Biểu thức và toán tử

Phép ^ kết hợp phải. -2^2 bằng -4. Dùng % để lấy dư, == để so sánh và lal để gán. val và hash là phép logic theo phần tử. Toán tử |> chuyển kết quả sang vị trí đối số đầu.

Dãy và ma trận dùng chỉ số từ 1. R có thể lặp lại dãy ngắn hơn trong phép tính theo phần tử. Kiểm tra độ dài khi hai vế phải tương ứng một-một.

[Thử trực tiếp · Nhánh và vòng lặp](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-nhanh)

### 2.3 Câu lệnh và điều khiển luồng

neub và kac chọn nhánh. ki lặp theo điều kiện. moig … trogp duyệt dãy. tifb bỏ phần còn lại của lượt hiện tại, zugk thoát vòng gần nhất. Cả hai lệnh cần nằm trong vòng lặp của chính hàm đó.

Điều kiện phải là một giá trị logic xác định. Với dãy, dùng tatb_caz hoặc batb_cil. Khởi tạo biến tích lũy trước vòng lặp vì vòng có thể không chạy lần nào.

[Thử trực tiếp · Nhánh và vòng lặp](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-nhanh)

### 2.4 Khai báo và phạm vi

Dùng hagk n lal 3 để tạo hằng ở cấp chương trình hoặc trực tiếp trong hàm. Cấm gán lại, gán qua chỉ số hay dùng hằng làm biến vòng lặp. Tham số cùng tên che tên ngoài trong phạm vi hàm.

Sau một nhánh, biến mới chỉ được công nhận nếu cả hai nhánh đều gán. Hàm có tên đọc được biến toàn cục đã khởi tạo khi gọi. Khai báo hàm và khối chỉ đặt ở cấp chương trình hoặc hàm trong khối tên.

[Thử trực tiếp · Khối và hằng](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-khoi)

### 2.5 Hàm, đệ quy và closure

haml f(x, n: 2) khai báo hàm có tham số mặc định. Hàm có tên có thể tự gọi hoặc gọi nhau. Biểu thức haml(x) { traz_ved x + 1 } tạo hàm giữ phạm vi từ vựng, còn gọi là closure.

Có thể truyền hàm tự định nghĩa như một giá trị. ap_zugr(d, f) trả danh sách kết quả theo thứ tự. Qua biến, hàm chỉ nhận đối số theo vị trí. Muốn truyền hàm thư viện, hãy bọc lời gọi trong một hàm ẩn danh.

[Thử trực tiếp · Hàm giữ phạm vi](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-ham)

### 2.6 Tổ chức chương trình

Trên máy, nhapf "lib/a.v" nhập các khối của tệp khác. Dùng nhập "lib/a.vqn" khi soạn bằng Quốc ngữ. koib a { … } nhóm các hàm theo không gian tên. Dùng a.do(x) để gọi, kể cả từ hàm khác trong cùng khối. a.do và b.do có thể cùng tồn tại.

Các hàm trong khối đều truy cập được qua tên đầy đủ. Lệnh pkg quản lý gói nguồn cục bộ trong v.lock.json. Trình duyệt chạy từng tệp độc lập. Chưa có lớp hay generic. Gói R bên dưới do môi trường R quản lý.

[Thử trực tiếp · Khối và hằng](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-khoi)

### 2.7 Xử lý lỗi

Trình dịch báo dòng và cột khi gặp lỗi từ vựng, cú pháp, tên hoặc đối số. Lỗi lúc chạy mang dấu V[dòng]. thuv(x, y) chỉ tính y khi việc tính x phát sinh lỗi. civq_tra kiểm tra một mệnh đề.

thuv_laml { … } batx_loig(e) { … } cho phép lấy mã lỗi, số dòng và thông báo. Cả hai cách xử lý đều để lỗi biên dịch, giới hạn tài nguyên và yêu cầu bổ sung từ điển đi tiếp.

[Thử trực tiếp · Kiểu và xử lý lỗi](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-kieu)

### 2.8 Đồng thời và xử lý theo lô

Lệnh loy 2 a.v b.v chạy tối đa hai tiến trình đồng thời. Mỗi tệp có môi trường R riêng. Công cụ thu kết quả theo thứ tự tệp, giữ mã thoát lỗi nếu bất kỳ tệp nào thất bại. Cho phép 1–4 tiến trình và tối đa 100 tệp.

Một chương trình V chạy tuần tự. Cột của bảng là đơn vị tính trong các hàm theo lô. Lời gọi Vlang đồng bộ trong tiến trình R. Chạy lô trên web nhận 1–32 dòng, chia cho tối đa hai worker WebR và xuất đúng thứ tự. Nếu có lỗi, cả lô dừng. Chưa có cú pháp tạo luồng, async/await hay actor trong V.

[Thử trực tiếp · Xử lý theo lô](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-lo)

### 2.9 Môi trường thực thi

Trình dịch JavaScript chuyển mã V thành R. Trên máy dùng Rscript. Trong trình duyệt dùng WebR. R quản lý đối tượng và thu gom bộ nhớ. Với --vlang, R gọi hàm đã đăng ký qua .Call và lớp C trên Linux x86-64.

Lõi Vlang đọc i32 và f64, ghi vào bộ đệm do R cấp rồi trả quyền điều khiển. bof_tihj() báo chế độ phiên. Trong trình duyệt, mô-đun WebAssembly biên dịch từ Vlang tạo bảng Base27, trit và CRT108 trước khi WebR chạy. Khi có --prolog, R chuyển từng dãy cần giải mã tới cùng một phiên SWI-Prolog. Phòng suy luận trên web chạy riêng bằng SWI-Prolog/Wasm.

[Thử trực tiếp · Xử lý theo lô](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-lo)

### 2.10 Thư viện chuẩn

Hàm zuw_liwf đọc đầu vào, in_ra ghi kết quả. Các nhóm hàm gồm dãy, danh sách, ma trận, văn bản, CVNSS4.0, trit, thống kê, gán nhãn và âm thanh. Mỗi hàm có chữ ký trong từ điển.

mas_sob nhận a…z và dấu cách ASCII của bài 040. cij_hiwf ghép số thành chuỗi. tam_fany chuyển số 0…26 thành ba trit. Mã có chữ hoa hoặc dấu câu cần quy ước xử lý riêng. Chương trình V không có hàm truy cập mạng hay đọc tệp tùy ý.

[Thử trực tiếp · CVNSS4.0 và Base27](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-base27)

### 2.11 Công cụ và hệ sinh thái

Dùng sodj để kiểm tra tĩnh, cayy để xem cây JSON, cano_led để căn lề, tra để tra chữ ký, doiq để chuyển tên Quốc ngữ và zikr để xuất R. Chạy bằng chayr. Hệ thống đánh dấu dòng, hỗ trợ xem mã R và kiểm tra mẫu.

Dùng npm test để kiểm thử, npm run build để tạo lại tài liệu và ví dụ. Công cụ đồng bộ đối chiếu SHA-256 với phiên bản lõi đã ghim. Lệnh debug dừng theo câu lệnh. fmt định dạng mã, lsp cung cấp gợi ý và chẩn đoán, doctor kiểm tra môi trường.

[Thử trực tiếp · CVNSS4.0 và Base27](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-base27)

## 3. Ví dụ có kết quả đối chiếu

Trong thư mục gốc, chạy từng tệp bằng Node.js và R. Với Linux x86-64, có thể biên dịch thư viện rồi chọn --vlang theo [hướng dẫn](../README.md). Kết quả dưới đây dùng R mặc định.

### CVNSS4.0 và Base27

Mỗi ký hiệu chiếm một hàng ba trit. Thử thay “tiếng” bằng “tôi yêu tiếng việt”.

[Chạy trên web](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-base27) · [Mã nguồn](../examples/language/base27.v)

~~~sh
node bin/v.mjs chayr examples/language/base27.v
~~~

~~~
hagk cauy lal "tiếng"
mas lal mas_hoaj(cauy)
x lal mas_sob(mas)
a lal tam_fany(x)
b lal cij_hiwf(tuk_tam_fany(a))
civq_tra(b == mas)
in_ra(mas, x, demb(a), b)
~~~

Kết quả dự kiến trên R

~~~
tizb
19 8 25 1
12
tizb
~~~

### Khối và hằng

Hai hàm cùng tên thuộc hai khối. Thử gán lại n để đọc vị trí lỗi.

[Chạy trên web](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-khoi) · [Mã nguồn](../examples/language/khoi.v)

~~~sh
node bin/v.mjs chayr examples/language/khoi.v
~~~

~~~
koib a {
  haml do(x) { traz_ved togq(x) }
}
koib b {
  haml do(x) { traz_ved trugp_bihl(x) }
}
hagk n lal [2,4,6]
in_ra(a.do(n), b.do(n))
~~~

Kết quả dự kiến trên R

~~~
12
4
~~~

### Hàm giữ phạm vi

Mỗi lần tạo hàm, R giữ lại một môi trường riêng cho tham số đầu vào. Đổi 3 thành 10 và dự đoán kết quả.

[Chạy trên web](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-ham) · [Mã nguồn](../examples/language/ham.v)

~~~sh
node bin/v.mjs chayr examples/language/ham.v
~~~

~~~
haml taor(c) {
  traz_ved haml(x) { traz_ved x + c }
}
f lal taor(3)
g lal taor(7)
a lal ap_zugr([1,2,3], f)
in_ra(ciwq_cuaz(f), f(1), g(1), layb(a, 3))
~~~

Kết quả dự kiến trên R

~~~
haml
4
8
6
~~~

### Kiểu và xử lý lỗi

Mẫu 0 yêu cầu kiểu số. Thử chuyển x bằng sang_số trước khi kiểm tra.

[Chạy trên web](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-kieu) · [Mã nguồn](../examples/language/kieu.v)

~~~sh
node bin/v.mjs chayr examples/language/kieu.v
~~~

~~~
x lal "27"
in_ra(ciwq_cuaz(x), ciwq_cuaz(sagp_sob(x)))
a lal thuv(civq_ciwq(x, 0), -1)
b lal thuv(mas_sob("Việt!"), "ngoài bảng")
in_ra(a, b)
~~~

Kết quả dự kiến trên R

~~~
chuw
sob
-1
ngoài bảng
~~~

### Xử lý theo lô

Hai cột là hai cặp dãy ID. Chỉ cột đầu sai một trong hai vị trí. Hai khung âm thanh có cùng độ dài.

[Chạy trên web](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-lo) · [Mã nguồn](../examples/language/lo.v)

~~~sh
node bin/v.mjs chayr examples/language/lo.v
~~~

~~~
a lal ma_tranf([1,3,2,4], 2, 2)
b lal ma_tranf([1,3,7,4], 2, 2)
x lal ma_tranf([3,0,4,0], 2, 2)
in_ra(demb_mas([1,3,3], 3))
in_ra(tiz_lef_loy(a,b))
in_ra(laml_tronl(mucx_kugp(x), 4))
in_ra(bof_tihj())
~~~

Kết quả dự kiến trên R

~~~
1 0 2
0.5 0
3.5355 0
R
~~~

### Mã có nhiều cách đọc

Một mã có thể ứng với nhiều cách viết. So sánh cách đọc mặc định với cách phục hồi bản gốc đã lưu.

[Chạy trên web](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-va-cham) · [Mã nguồn](../examples/language/va-cham.v)

~~~sh
node bin/v.mjs chayr examples/language/va-cham.v
~~~

~~~
x lal ["sẽ","soec"]
mas lal mas_hoaj(x)
in_ra(mas, ugx_vily(mas[1]))
in_ra(jaiz_mas(mas), fucr_hoid(juw_gocb(x)))
~~~

Kết quả dự kiến trên R

~~~
ses ses
sẽ soec
sẽ sẽ
sẽ soec
~~~

### Nhánh và vòng lặp

Thay ngưỡng 2 bằng 1. Phép so sánh sau tên biến là một giá trị logic đơn.

[Chạy trên web](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-nhanh) · [Mã nguồn](../examples/language/nhanh.v)

~~~sh
node bin/v.mjs chayr examples/language/nhanh.v
~~~

~~~
hagk n lal 2
s lal 0
moig x trogp [0,1,2,3,4] {
  neub (x < n) { tifb }
  s lal s + x
}
neub (s > 0) { in_ra(s) }
kac { in_ra("trống") }
~~~

Kết quả dự kiến trên R

~~~
9
~~~
