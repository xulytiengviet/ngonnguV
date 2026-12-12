# Wony wuw V · Ngôn ngữ V

**V 0.1.0** là ngôn ngữ lập trình chuyên cho tính toán, xử lý và phân tích tiếng Việt. Viết tệp `.v` bằng CVNSS4.0, chạy trên R hoặc WebR. Nhãn giao diện mặc định, từ khóa, tên hàm, tham số và ví dụ dùng cùng một bộ mã. Văn bản trong chuỗi và dữ liệu đầu vào giữ nguyên chính tả của người viết.

[![Kiểm thử](https://github.com/xulytiengviet/ngonnguV/actions/workflows/verify.yml/badge.svg)](https://github.com/xulytiengviet/ngonnguV/actions/workflows/verify.yml)
**[Mở trình soạn thảo V](https://xulytiengviet.github.io/ngonnguV/)** · [Tải mã nguồn](https://github.com/xulytiengviet/ngonnguV/archive/refs/heads/main.zip) · [Từ điển 86 hàm](docs/TU-DIEN.md) · [Cú pháp](docs/CU-PHAP.md) · [16 bài thực hành](examples/) · [Giáo trình R-Trit](https://xulytiengviet.github.io/R-Trit/)

## Chương trình đầu tiên

Đếm số lần xuất hiện của từng tiếng trong một câu. Có thể chép nguyên đoạn này vào trình soạn thảo V.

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

`haml` khai báo hàm, `lal` gán giá trị và `traz_ved` trả kết quả. `takj_tizb` hạ chữ hoa và tách các dãy chữ, `tand_sob` đếm theo tần số giảm dần, `in_ra` in kết quả. Khi đồng hạng, tiếng xuất hiện trước được xếp trước. Để đếm từ ghép như “tiếng Việt”, dùng `takj_tuk` với từ điển như [bài 05](examples/05_takj_tuk_theo_tuk_dilq.v).

## Dùng trên trình duyệt

1. Mở [trình soạn thảo V trực tuyến](https://xulytiengviet.github.io/ngonnguV/). Để tự chạy trang trên máy, tải ZIP, giải nén rồi dùng Node.js 20 trở lên chạy `node tools/serve.mjs` từ thư mục gốc và mở [127.0.0.1:8173](http://127.0.0.1:8173/).
2. Chọn ví dụ, sửa dữ liệu rồi nhấn **Chayr mas** hoặc **Ctrl + Enter**. Lần chạy đầu tải WebR 0.6.0 từ `webr.r-wasm.org`. Máy tính không cần cài R cho chế độ này.
3. Chọn **Quốc ngữ** để đọc hướng dẫn và tra nghĩa. Nút này đổi nhãn giao diện. Nút **CQN / V** chuyển riêng phần mã đã viết theo ngữ pháp V với tên Quốc ngữ, ví dụ `câu là "Việt"` thành `cauy lal "Việt"`. Ghép các tiếng trong tên bằng dấu gạch dưới.
4. Chọn biểu tượng thư mục để mở `.v` và nút mở `.txt` để nạp ngữ liệu. `zuw_liwf()` đọc chuỗi đầu vào. Có thể tải riêng chương trình, dữ liệu, kết quả và bản dịch `.R`. Lưu trước khi đóng trang. Nút đặt lại sẽ thay nội dung của ví dụ đang mở.

Giao diện phân biệt kết quả mẫu có sẵn với kết quả vừa chạy. Thay mã hoặc ngữ liệu sẽ xóa kết quả cũ. Trình soạn thảo không gửi văn bản đến dịch vụ suy luận. Có thể đặt bản phân phối WebR **dành cho trình duyệt** vào `runtime/`, gồm `webr.mjs`, worker, Wasm và hệ tệp của R, rồi mở [chế độ cục bộ](http://127.0.0.1:8173/?local) để dùng khi không có mạng.

## Chạy ngoại tuyến trên máy

Dùng Node.js 20 trở lên, R 4.5 trở lên và môi trường UTF-8. `Rscript` cần có trong `PATH`. Có thể đặt biến môi trường `RSCRIPT` thành đường dẫn đầy đủ. Trên Windows, `.\v.cmd` dùng thay cho `node bin/v.mjs`.

```sh
node bin/v.mjs chayr examples/01_tand_sob_tizb.v examples/01_tand_sob_tizb.txt
node bin/v.mjs chayr examples/09_koiy_fucr_ba_trit.v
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

Ký hiệu `-` có thể thay đường dẫn để đọc từ đầu vào chuẩn. Phép chuyển hướng `>` trong các ví dụ dùng shell ghi UTF-8, chẳng hạn Bash, cmd.exe hoặc PowerShell 7.4 trở lên. Với Windows PowerShell cũ, hãy tải `.R` từ trình soạn thảo hoặc dùng cmd.exe. Chạy tệp đã dịch bằng `Rscript --vanilla bai.R`.

## Phạm vi phiên bản

- **17 từ khóa và 86 hàm.** Hỗ trợ hàm tự định nghĩa, đệ quy, tham số mặc định, đối số có tên, điều kiện, vòng lặp, dãy, danh sách, ma trận, chỉ số và đường ống `|>`.
- **Phân tích tiếng Việt.** Có tách tiếng, ghép từ theo từ điển, n-gram, tần suất, đa dạng từ vựng, entropy, độ tương đồng, tỉ lệ lỗi và khoảng cách sửa.
- **Biểu diễn và mô hình.** Có chuyển mã hai chiều, kiểm tra va chạm, tam phân cân bằng, CRT108, lượng tử hóa, Markov, Viterbi và F1.
- **Giới hạn.** V dùng tập hàm đã đăng ký. Việc gọi trực tiếp mã R tùy ý và các gói CRAN chưa được hỗ trợ. 16 ví dụ bám các chủ đề chọn lọc trong 100 bài R-Trit. Đây là dự án Ngôn ngữ V tiếng Việt, độc lập với Vlang.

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
```

Bộ thử bao gồm toàn bộ đích hàm đã đăng ký, từng ví dụ, xử lý Unicode, khôi phục nguyên văn, lỗi cú pháp, đủ 27 trạng thái ba trit và 108 cặp dư. `node tools/build.mjs` tái tạo `examples/`, `web/samples.mjs` và từ điển từ các chương trình đã chạy bằng R. Xem [quy cách ngôn ngữ](docs/CU-PHAP.md) và [nguồn gốc mã](docs/NGUON.md).

Phát triển trong hệ sinh thái **Long Ngo**. Mã ứng dụng theo [GPL-3.0-or-later](LICENSE) cùng R-Trit. Bộ chuyển mã công khai giữ [giấy phép MIT của Long Ngo](vendor/LICENSE-CVNSS.txt). Công trình CVNSS4.0 gốc của Kiều Trường Lâm và Trần Tư Bình.
