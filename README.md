# Wony wuw V · Ngôn ngữ V

**V 0.6.0** dùng cho tính toán và xử lý tiếng Việt. Viết bằng Quốc ngữ trong tệp `.vqn` hoặc dùng CVNSS4.0 trong tệp `.v`. Hai cách viết dùng chung cú pháp, kiểm tra kiểu và bộ chạy R/WebR. Chuỗi và chú thích giữ nguyên dấu.

[![Kiểm thử](https://github.com/xulytiengviet/ngonnguV/actions/workflows/verify.yml/badge.svg)](https://github.com/xulytiengviet/ngonnguV/actions/workflows/verify.yml)
**[Mở trình soạn thảo V](https://xulytiengviet.github.io/ngonnguV/)** · [Tải mã nguồn](https://github.com/xulytiengviet/ngonnguV/archive/refs/heads/main.zip) · [Từ điển 137 hàm](docs/TU-DIEN.md) · [Cú pháp](docs/CU-PHAP.md) · [100 bài thực hành](docs/100-BAI.md) · [Kiểm chứng chữ ký SHA-256](https://xulytiengviet.github.io/ngonnguV/kiem-chung.html?vi)

## Định hướng V: tính toán rời rạc

[Đặc tả Discrete Core](docs/DISCRETE-CORE.md) · [Ví dụ](examples/discrete/toan-roi-rac.vqn) · [TritLang – xử lý dữ liệu có cấu trúc](https://github.com/xulytiengviet/tritlang). V chuyên suy luận và thuật toán; TritLang chuyên luồng dữ liệu và thực thi native. Nhánh phát triển bổ sung 10 hàm và audit 100 ca, yêu cầu >=90 và các cổng bắt buộc. Bản phát hành 0.6.0 hiện hành không đổi cho đến khi nghiệm thu.

## Giải mã tiếng Việt bằng CVNSS4.0 và SWI-Prolog

**[Thử một câu trên trình duyệt](https://xulytiengviet.github.io/ngonnguV/suy-luan.html)** · [Lõi Prolog](prolog/core.pl) · [Tích hợp R, Vlang, Python và TypeScript](docs/PROLOG.md) · [Kết quả đo](docs/PROLOG.md#hiệu-năng)

V 0.6.0 giữ nguyên 137 hàm. Khi bật `--prolog`, hàm `giải_mã` dùng cả câu để chọn giữa các ứng viên. Trong `xuv lij`, từ “xử” giúp chọn “lý”. Khi gặp `lij` riêng lẻ ở chế độ `strict`, hàm giữ lại mã để người đọc quyết định. Dùng `logic` để lấy danh sách ứng viên, bằng chứng và các vị trí còn mơ hồ.

~~~sh
node bin/v.mjs doctor
node bin/v.mjs --prolog run examples/logic/phan-tich.vqn
node bin/v.mjs --prolog=strict --vlang run examples/logic/phan-tich.vqn
node bin/v.mjs logic < examples/logic/cau.ndjson
~~~

Lệnh chạy tệp cần Node.js 20+, R 4.5+ và SWI-Prolog với thư viện HTTP/JSON. Lệnh có `--vlang` cần thêm `npm run build:native` trên Linux x86-64. Lệnh cuối chỉ dùng Node và SWI-Prolog. Phòng suy luận trên web tải bản Wasm riêng. Trình soạn thảo 100 bài tiếp tục chạy được với WebR.

## Bắt đầu với Quốc ngữ

[Mở bài 001](https://xulytiengviet.github.io/ngonnguV/#bai-001) và nhấn **Chạy mã**. Trên máy, sau khi giải nén mã nguồn, mở thư mục gốc rồi chạy các lệnh sau.

~~~sh
node bin/v.mjs check examples/project/hello.vqn
node bin/v.mjs run examples/project/hello.vqn
node bin/v.mjs run examples/project/main.vqn
~~~

Lệnh đầu chỉ cần Node.js 20 trở lên. Hai lệnh chạy cần thêm R 4.5 trở lên. Ví dụ cuối nhập hàm từ một tệp khác và in `2`. Dùng `node bin/v.mjs doctor` để kiểm tra máy. Vlang bản địa là tùy chọn.

| Nhu cầu | Tài liệu và ví dụ |
|---|---|
| Viết, kiểm tra và định dạng | [Hướng dẫn .vqn, fmt và LSP](docs/CONG-CU.md) |
| Dừng ở dòng, xem biến, nhập thư viện | [Trình gỡ lỗi, mô-đun và gói](docs/CONG-CU.md#dừng-và-xem-biến) |
| Chọn vòng lặp hay vector | [Đối chứng V, ViScript, ViL và VietScript](benchmark/README.md) · [595 phép đo](benchmark/results/REPORT.md) |

## V 0.4.1 cho Windows

**[Tải Windows x64 và x86](https://xulytiengviet.github.io/ngonnguV/windows.html)** · [Bộ cài và bản di động](https://github.com/xulytiengviet/ngonnguV/releases/tag/v0.4.1-windows) · [Dựng và kiểm tra](docs/WINDOWS.md)

Mở **V.exe** để chọn bài hoặc nạp tệp `.v`. Chọn **Quốc ngữ** để đọc hướng dẫn có dấu. Nhấn **Ctrl + Enter** để chạy. Đây là bộ cài 0.4.1 dùng tệp `.v`. Các lệnh mới và tích hợp Prolog của 0.6.0 chạy từ mã nguồn. WebR 0.6.0 có trong bộ cài. Máy cần Windows 10/11, .NET Framework 4.8 và WebView2 Runtime. Tệp cài chưa ký Authenticode.

Chọn **Kiểm tra 100 bài** để tự đối chiếu và lưu báo cáo JSON. Trong PowerShell, dùng `Start-Process .\V.exe -Wait -PassThru -ArgumentList '--audit bao-cao.json'` ở thư mục có quyền ghi và chọn tên báo cáo mới.

## V 0.6.0 trên trình duyệt

Mở [bài 001](https://xulytiengviet.github.io/ngonnguV/#bai-001) để soạn mã có dấu. Chọn **CVNSS4.0** để xem bản chuyển mã. Nhấn **Chạy mã** để thực thi ngay trên máy đang mở trang. Nhấn **Chạy lô** để xử lý từng dòng văn bản. Lần sử dụng đầu tiên cần mạng để tải WebR. Trình duyệt thực hiện phân tích cú pháp, tạo mã cho bộ chạy và xử lý dữ liệu.

- **V** dùng định danh CVNSS4.0. Dấu `@` ghi kiểu tùy chọn. [Bài 092](https://xulytiengviet.github.io/ngonnguV/#bai-092) minh họa `thuv_laml` và `batx_loig`. Hai từ khóa này được dành riêng từ 0.4.0. Hàm `thuv(x, y)` vẫn dùng được.
- **Vlang** biên dịch [lõi Base27](native/base27.v) thành WebAssembly. Mô-đun tạo bảng tra cho 27 ký hiệu, ba trit và các cặp phần dư. [Bài 040](https://xulytiengviet.github.io/ngonnguV/#bai-040) dùng trực tiếp các bảng này.
- **R và WebR** thực thi chương trình đã dịch, đại số, thống kê và xử lý tín hiệu. Lớp chạy lô của trình duyệt điều phối hai worker độc lập.
- [Đặc tả](docs/CU-PHAP.md) và [báo cáo tự kiểm toán](docs/KIEM-TOAN.md) nêu giới hạn, bằng chứng và cách tái lập. [Trang kiểm chứng](https://xulytiengviet.github.io/ngonnguV/kiem-chung.html?vi) kiểm tra chữ ký RSA-PSS bằng SHA-256 và cho phép chạy máy hai ngăn xếp.

## Ngôn ngữ V trên R-Trit

**CVNSS4.0 + SWI-Prolog** là lõi suy luận của V 0.6.0. Lớp tính toán **R + Vlang + Base27** tiếp tục dùng ABI của R-Trit. V dùng từ vựng và quy tắc đặt tên CVNSS4.0. Trình dịch tạo cây cú pháp, kiểm tra tên cùng phạm vi rồi sinh R. Base27 biểu diễn ký hiệu bằng trit. R xử lý dữ liệu, thống kê, quản lý bộ nhớ và có thể gọi thư viện Vlang qua lớp C.

| Góc nhìn | Đọc và thực hành |
|---|---|
| [Cấu trúc hình thức](docs/NGON-NGU.md) | Từ vựng, cú pháp, ngữ nghĩa, ngữ dụng. Đổi một câu trong [phòng thực hành](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#vd-base27), xem từ vựng, cây cú pháp, mã R và kết quả. |
| [Thành phần thực tế](https://xulytiengviet.github.io/ngonnguV/dac-ta.html#dac-ta) | Kiểu động, toán tử, rẽ nhánh, phạm vi, closure, không gian tên, lỗi, đồng thời, runtime, thư viện và công cụ. Mỗi mục có ví dụ để sửa và chạy. |

Phiên bản 0.3.0 bổ sung hai từ khóa `hagk` (hằng) và `koib` (khối). Nếu tệp cũ đã dùng đúng hai tên này làm biến, hãy đổi tên biến. Có thể truyền hàm tự định nghĩa, trả về hàm ẩn danh, duyệt bằng `ap_zugr`, kiểm tra kiểu bằng `civq_ciwq` và đặt giá trị dự phòng bằng `thuv`. Xem [ví dụ khối](examples/language/khoi.v), [hàm giữ phạm vi](examples/language/ham.v) và [xử lý lỗi](examples/language/kieu.v).

## 100 bài toán theo R-Trit

Mở **100 bài toán** để tìm theo số, từ khóa, chương hoặc độ khó. Trang mặc định dùng Quốc ngữ. [Mở chế độ CVNSS4.0](https://xulytiengviet.github.io/ngonnguV/?cvss). Mỗi bài có đề bài, mã V chạy được, hai bước giải, kết quả mẫu, diễn giải, câu hỏi mở rộng và liên kết đối chiếu trong [mục lục](docs/100-BAI.md).

| Chương | Chủ đề | Chạy trên web | Đọc lời giải |
|---|---|---|---|
| 01 | Tiếng, ký hiệu và mã | [001–010](https://xulytiengviet.github.io/ngonnguV/#bai-001) | [Chương 01](docs/bai/01.md) |
| 02 | Xác suất và suy luận | [011–020](https://xulytiengviet.github.io/ngonnguV/#bai-011) | [Chương 02](docs/bai/02.md) |
| 03 | Đánh giá mô hình | [021–030](https://xulytiengviet.github.io/ngonnguV/#bai-021) | [Chương 03](docs/bai/03.md) |
| 04 | Unicode và trit | [031–040](https://xulytiengviet.github.io/ngonnguV/#bai-031) | [Chương 04](docs/bai/04.md) |
| 05 | Tách từ và phục hồi dấu | [041–050](https://xulytiengviet.github.io/ngonnguV/#bai-041) | [Chương 05](docs/bai/05.md) |
| 06 | Từ loại và thực thể | [051–060](https://xulytiengviet.github.io/ngonnguV/#bai-051) | [Chương 06](docs/bai/06.md) |
| 07 | Vectơ từ và Word2Vec | [061–070](https://xulytiengviet.github.io/ngonnguV/#bai-061) | [Chương 07](docs/bai/07.md) |
| 08 | Nhận dạng tiếng nói | [071–080](https://xulytiengviet.github.io/ngonnguV/#bai-071) | [Chương 08](docs/bai/08.md) |
| 09 | Tổng hợp tiếng nói | [081–090](https://xulytiengviet.github.io/ngonnguV/#bai-081) | [Chương 09](docs/bai/09.md) |
| 10 | An toàn và kiểm chuẩn | [091–100](https://xulytiengviet.github.io/ngonnguV/#bai-091) | [Chương 10](docs/bai/10.md) |

- Chuyển bài bằng hai nút mũi tên. Sao chép địa chỉ để chia sẻ bài đang mở. Trang lưu các đánh dấu hoàn thành trên trình duyệt hiện tại nếu cho phép lưu trữ. Bản sửa mã chỉ được giữ khi chuyển bài trong cùng phiên trang.
- Với 37 bài có ô nhập, để trống để dùng mẫu hoặc nhập văn bản mới. Ở những bài khác, thay các dãy và tham số ngay trong mã. Nút **Lời giải** luôn mô tả bài gốc. Có thể mở phần đọc mã mẫu bằng Quốc ngữ ở cuối lời giải.
- Các bài [071–076](https://xulytiengviet.github.io/ngonnguV/#bai-071) và [085–088](https://xulytiengviet.github.io/ngonnguV/#bai-085) tạo tín hiệu tổng hợp. Chạy mã để nghe và tải WAV. Các bài này minh họa phép tính trên tín hiệu, chưa tạo giọng đọc tự nhiên.
- [Đồ án 100](https://xulytiengviet.github.io/ngonnguV/#bai-100) kiểm tra khả năng khôi phục hai câu cùng mã. [Mười sáu ví dụ gốc](examples/) của phiên bản trước vẫn giữ tên tệp và đường dẫn.

## Chương trình đầu tiên

Đếm số lần xuất hiện của từng tiếng trong một câu. Chép đoạn này vào trình soạn thảo ở chế độ **CVNSS4.0**. [Ví dụ Quốc ngữ](examples/project/hello.vqn) dùng cùng hàm tần số.

```text
haml fany_tikj(cauy) {
  tizb lal takj_tizb(cauy)
  traz_ved tand_sob(tizb)
}

in_ra(fany_tikj("Tôi yêu tiếng Việt. Tôi học tiếng Việt."))
```

| Tiếng | Số lần |
|---|---:|
| tôi | 2 |
| tiếng | 2 |
| việt | 2 |
| yêu | 1 |
| học | 1 |

`haml` khai báo hàm, `lal` gán giá trị và `traz_ved` trả kết quả. `takj_tizb` hạ chữ hoa và tách các dãy chữ, `tand_sob` đếm theo tần số giảm dần, `in_ra` in kết quả. Khi đồng hạng, tiếng xuất hiện trước được xếp trước. Để đếm từ ghép như “tiếng Việt”, dùng `takj_tuk` với từ điển như [bài 042](examples/100/042.v).

## Dùng trên trình duyệt

1. Mở [trình soạn thảo V trực tuyến](https://xulytiengviet.github.io/ngonnguV/). Để tự chạy trang trên máy, tải ZIP, giải nén rồi dùng Node.js 20 trở lên chạy `node tools/serve.mjs` từ thư mục gốc và mở [127.0.0.1:8173](http://127.0.0.1:8173/).
2. Chọn bài, sửa dữ liệu rồi nhấn **Chạy mã** hoặc **Ctrl + Enter**. Lần chạy đầu tải WebR 0.6.0 từ `webr.r-wasm.org`. Máy tính không cần cài R cho chế độ này.
3. Đổi **Quốc ngữ** hoặc **CVNSS4.0** để mở bản tương ứng của bài. Mỗi bản giữ phần sửa riêng trong phiên. Nút **↓ .v** tải bản chuyển mã hiện tại. Chọn **Định dạng** để căn lề và khoảng cách.
4. Chọn biểu tượng thư mục để mở `.vqn` hoặc `.v` và nút mở `.txt` để nạp ngữ liệu. `zuw_liwf()` đọc chuỗi đầu vào. Có thể lưu chương trình V, dữ liệu và kết quả. Lưu trước khi đóng trang. Nút đặt lại sẽ thay nội dung của ví dụ đang mở.

Giao diện phân biệt kết quả mẫu có sẵn với kết quả vừa chạy. Thay mã hoặc ngữ liệu sẽ xóa kết quả cũ. Trình soạn thảo không gửi văn bản đến dịch vụ suy luận. Có thể [chuẩn bị WebR cục bộ](docs/CONG-CU.md#lớp-học-ngoại-tuyến) rồi mở [chế độ cục bộ](http://127.0.0.1:8173/?local) để dùng khi không có mạng.

## Chạy ngoại tuyến trên máy

Dùng Node.js 20 trở lên, R 4.5 trở lên và môi trường UTF-8. `Rscript` cần có trong `PATH`. Có thể đặt biến môi trường `RSCRIPT` thành đường dẫn đầy đủ. Trên Windows, `.\v.cmd` dùng thay cho `node bin/v.mjs`.

```sh
node bin/v.mjs chayr examples/100/001.v
node bin/v.mjs chayr examples/100/044.v
node bin/v.mjs chayr examples/100/100.v
node bin/v.mjs --cqn tra "tách tiếng"
```

| Lệnh | Công dụng |
|---|---|
| `node bin/v.mjs sodj bai.v` | Kiểm tra cú pháp, tên và đối số, không cần R |
| `node bin/v.mjs chayr bai.v dulieu.txt` | Dịch và chạy, tệp dữ liệu có thể bỏ qua |
| `node bin/v.mjs zikr bai.v dulieu.txt > bai.R` | Sinh chương trình R độc lập từ mã và dữ liệu hiện có |
| `node bin/v.mjs zikr --chayr bai.v dulieu.txt > bai.R` | Chạy một lần, bổ sung từ vựng phát sinh rồi xuất bản R |
| `node bin/v.mjs doiq bai-cqn.txt > bai.v` | Đổi tên Quốc ngữ trong chương trình V sang CVNSS4.0 |
| `node bin/v.mjs --cqn tra` | In các chữ ký V với giải thích Quốc ngữ |

Ký hiệu `-` có thể thay đường dẫn để đọc từ đầu vào chuẩn. Phép chuyển hướng `>` trong các ví dụ dùng shell ghi UTF-8, chẳng hạn Bash, cmd.exe hoặc PowerShell 7.4 trở lên. Với Windows PowerShell cũ, dùng cmd.exe để giữ UTF-8 khi chuyển hướng. Chạy tệp đã dịch bằng `Rscript --vanilla bai.R`.

### Công cụ mới

| Lệnh trong thư mục gốc | Công dụng |
|---|---|
| `node bin/v.mjs cayy examples/language/ham.v` | Hiện AST dạng JSON có vị trí dòng và cột |
| `node bin/v.mjs cano_led examples/language/khoi.v` | Căn lề theo khối và in ra đầu ra chuẩn |
| `node bin/v.mjs loy 2 examples/100/040.v examples/100/072.v` | Chạy tối đa hai tệp đồng thời trong hai môi trường riêng, xuất kết quả theo thứ tự |

### Lõi Vlang tùy chọn trên Linux x86-64

Cả chương trình V tiếng Việt và mã nguồn Vlang dùng đuôi `.v`. Gọi `node bin/v.mjs` cho các bài tập. Dùng trình biên dịch Vlang cho [kernels.v](vlang/kernels.v) và [base27.v](native/base27.v). Bản dựng Wasm tái lập dùng Vlang 0.5.1. Cần GCC, tệp tiêu đề R và lệnh `v` trong PATH. Biên dịch trong thư mục gốc.

~~~sh
npm run build:native
node bin/v.mjs --cqn chayr examples/language/lo.v
node bin/v.mjs --cqn --vlang chayr examples/language/lo.v
npm run test:native
~~~

Hai lần chạy [ví dụ theo lô](examples/language/lo.v) trả cùng ba dãy số. Dòng cuối cho biết chế độ R hoặc R+Vlang. Thiếu thư viện khi chọn `--vlang` sẽ báo lỗi. WebR và lệnh mặc định dùng R cùng các bảng sinh bằng WebAssembly. Khi xuất bằng dòng lệnh, các bảng đi kèm trong tệp R. Không tải tệp nhị phân Linux lên trình duyệt. Cách đo hiệu năng và giới hạn bộ đệm có trong [hướng dẫn R-Trit](https://github.com/xulytiengviet/R-Trit/tree/main/r-trit/vlang).

| Tác vụ | Tên hàm V | Đối chiếu |
|---|---|---|
| Chuyển 0…26 thành ba trit | `tam_fany` | [040](examples/100/040.v) |
| Đếm ID theo lô | `demb_mas`, dùng cả trong `tand_sob` | [002](examples/100/002.v) |
| RMS từng cột | `mucx_kugp` | [072](examples/100/072.v) |
| Khoảng cách sửa chia độ dài gốc | `tiz_lef_loy`, đường xử lý văn bản của `tiz_lef_loig` | [021](examples/100/021.v) |

## Phạm vi phiên bản

- **21 từ khóa và 137 hàm.** Hỗ trợ hàm tự định nghĩa, đệ quy, tham số mặc định, đối số có tên, điều kiện, vòng lặp, dãy, danh sách, ma trận, chỉ số và đường ống `|>`.
- **Phân tích tiếng Việt.** Có tách tiếng, ghép từ theo từ điển, n-gram, tần suất, đa dạng từ vựng, entropy, độ tương đồng, tỉ lệ lỗi và khoảng cách sửa.
- **Biểu diễn và mô hình.** Có chuyển mã hai chiều, kiểm tra va chạm, tam phân cân bằng, CRT108, lượng tử hóa, Markov, Viterbi và F1.
- **Giới hạn.** V dùng tập hàm đã đăng ký. Việc gọi trực tiếp mã R tùy ý và các gói CRAN chưa được hỗ trợ. Vlang đảm nhiệm một số phép tính qua R-Trit. Cú pháp tệp V tiếng Việt do trình dịch trong kho này xử lý.

### Chuyển mã có kiểm soát

```text
in_ra(mas_hoaj("tôi yêu tiếng việt"))
in_ra(ugx_vily("ses"))
in_ra(kopx_gocb(["sẽ", "soec"]))
in_ra(fucr_hoid(juw_gocb("soec")))
```

```text
toiy iwy tizb vidf
sẽ soec
dugj sai
soec
```

Hai cách viết có thể cùng mã. `jaiz_mas` trả cách đọc mặc định. `juw_gocb` lưu cả chuỗi gốc và mã để `fucr_hoid` lấy lại nguyên văn. Dung lượng phần giữ gốc phải được tính khi so sánh kích thước. Chuyển mã chữ viết không cung cấp tính bí mật.

## Kiểm chứng và phát triển

```sh
npm test
node tools/build.mjs --check
node tools/release.mjs --check
```

Mỗi lần chạy kiểm tra lại [danh sách mã băm](vlang/lock.json). Khi nâng cấp, trong thư mục ngonnguV chạy `node tools/sync-trit.mjs ../R-Trit` để lấy mã từ HEAD của bản sao R-Trit kế bên. Lệnh này thay các tệp dùng chung bằng phiên bản đã commit. Xem lại phần thay đổi, biên dịch lại Vlang và chạy cả hai bộ thử. [Quy tắc đồng bộ](docs/NGUON.md) ghi rõ gốc của từng thành phần.

Bộ thử bao gồm toàn bộ đích hàm đã đăng ký, từng ví dụ, xử lý Unicode, khôi phục nguyên văn, lỗi cú pháp, đủ 27 trạng thái ba trit và 108 cặp dư. Sửa bản Quốc ngữ trong [programs.vqn](tools/course/programs.vqn), nội dung giảng dạy trong [notes.json](tools/course/notes.json) rồi chạy `node tools/build.mjs` để sinh lại mã V, dữ liệu trang, từ điển và 10 chương lời giải từ kết quả R. Cờ `--check` đối chiếu các tệp đã sinh. Xem [quy cách ngôn ngữ](docs/CU-PHAP.md) và [nguồn gốc mã](docs/NGUON.md).

Phát triển trong hệ sinh thái **Long Ngo**. Mã ứng dụng theo [GPL-3.0-or-later](LICENSE) cùng R-Trit. Bộ chuyển mã công khai giữ [giấy phép MIT của Long Ngo](vendor/LICENSE-CVNSS.txt). Công trình CVNSS4.0 gốc của Kiều Trường Lâm và Trần Tư Bình.
