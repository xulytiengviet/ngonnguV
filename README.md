# Wony wuw V · Ngôn ngữ V

**V 0.2.0** là ngôn ngữ lập trình chuyên cho tính toán, xử lý và phân tích tiếng Việt. Viết tệp `.v` bằng CVNSS4.0, chạy trên R hoặc WebR. Nhãn giao diện mặc định, từ khóa, tên hàm, tham số và ví dụ dùng cùng một bộ mã. Văn bản trong chuỗi và dữ liệu đầu vào giữ nguyên chính tả của người viết.

[![Kiểm thử](https://github.com/xulytiengviet/ngonnguV/actions/workflows/verify.yml/badge.svg)](https://github.com/xulytiengviet/ngonnguV/actions/workflows/verify.yml)
**[Mở trình soạn thảo V](https://xulytiengviet.github.io/ngonnguV/)** · [Tải mã nguồn](https://github.com/xulytiengviet/ngonnguV/archive/refs/heads/main.zip) · [Từ điển 122 hàm](docs/TU-DIEN.md) · [Cú pháp](docs/CU-PHAP.md) · [100 bài thực hành](docs/100-BAI.md) · [Giáo trình R-Trit](https://xulytiengviet.github.io/R-Trit/)

## 100 bài toán theo R-Trit

Mở **100 bài toán** để tìm theo số, từ khóa, chương hoặc độ khó. Trang mặc định dùng CVNSS4.0. Chọn **Quốc ngữ** để đọc đề và lời giải bằng chữ Quốc ngữ. Mỗi bài có đề bài, mã V chạy được, hai bước giải, kết quả mẫu, diễn giải, câu hỏi mở rộng và liên kết đến đúng số bài trong R-Trit.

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

`haml` khai báo hàm, `lal` gán giá trị và `traz_ved` trả kết quả. `takj_tizb` hạ chữ hoa và tách các dãy chữ, `tand_sob` đếm theo tần số giảm dần, `in_ra` in kết quả. Khi đồng hạng, tiếng xuất hiện trước được xếp trước. Để đếm từ ghép như “tiếng Việt”, dùng `takj_tuk` với từ điển như [bài 042](examples/100/042.v).

## Dùng trên trình duyệt

1. Mở [trình soạn thảo V trực tuyến](https://xulytiengviet.github.io/ngonnguV/). Để tự chạy trang trên máy, tải ZIP, giải nén rồi dùng Node.js 20 trở lên chạy `node tools/serve.mjs` từ thư mục gốc và mở [127.0.0.1:8173](http://127.0.0.1:8173/).
2. Chọn bài, sửa dữ liệu rồi nhấn **Chayr mas** hoặc **Ctrl + Enter**. Lần chạy đầu tải WebR 0.6.0 từ `webr.r-wasm.org`. Máy tính không cần cài R cho chế độ này.
3. Chọn **Quốc ngữ** để đọc hướng dẫn và tra nghĩa. Nút này đổi nhãn giao diện. Nút **CQN / V** chuyển riêng phần mã đã viết theo ngữ pháp V với tên Quốc ngữ, ví dụ `câu là "Việt"` thành `cauy lal "Việt"`. Ghép các tiếng trong tên bằng dấu gạch dưới.
4. Chọn biểu tượng thư mục để mở `.v` và nút mở `.txt` để nạp ngữ liệu. `zuw_liwf()` đọc chuỗi đầu vào. Có thể tải riêng chương trình, dữ liệu, kết quả và bản dịch `.R`. Lưu trước khi đóng trang. Nút đặt lại sẽ thay nội dung của ví dụ đang mở.

Giao diện phân biệt kết quả mẫu có sẵn với kết quả vừa chạy. Thay mã hoặc ngữ liệu sẽ xóa kết quả cũ. Trình soạn thảo không gửi văn bản đến dịch vụ suy luận. Có thể đặt bản phân phối WebR **dành cho trình duyệt** vào `runtime/`, gồm `webr.mjs`, worker, Wasm và hệ tệp của R, rồi mở [chế độ cục bộ](http://127.0.0.1:8173/?local) để dùng khi không có mạng.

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

Ký hiệu `-` có thể thay đường dẫn để đọc từ đầu vào chuẩn. Phép chuyển hướng `>` trong các ví dụ dùng shell ghi UTF-8, chẳng hạn Bash, cmd.exe hoặc PowerShell 7.4 trở lên. Với Windows PowerShell cũ, hãy tải `.R` từ trình soạn thảo hoặc dùng cmd.exe. Chạy tệp đã dịch bằng `Rscript --vanilla bai.R`.

## Phạm vi phiên bản

- **17 từ khóa và 122 hàm.** Hỗ trợ hàm tự định nghĩa, đệ quy, tham số mặc định, đối số có tên, điều kiện, vòng lặp, dãy, danh sách, ma trận, chỉ số và đường ống `|>`.
- **Phân tích tiếng Việt.** Có tách tiếng, ghép từ theo từ điển, n-gram, tần suất, đa dạng từ vựng, entropy, độ tương đồng, tỉ lệ lỗi và khoảng cách sửa.
- **Biểu diễn và mô hình.** Có chuyển mã hai chiều, kiểm tra va chạm, tam phân cân bằng, CRT108, lượng tử hóa, Markov, Viterbi và F1.
- **Giới hạn.** V dùng tập hàm đã đăng ký. Việc gọi trực tiếp mã R tùy ý và các gói CRAN chưa được hỗ trợ. Đây là dự án Ngôn ngữ V tiếng Việt, độc lập với Vlang.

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

Bộ thử bao gồm toàn bộ đích hàm đã đăng ký, từng ví dụ, xử lý Unicode, khôi phục nguyên văn, lỗi cú pháp, đủ 27 trạng thái ba trit và 108 cặp dư. Sửa bản Quốc ngữ trong [programs.vqn](tools/course/programs.vqn), nội dung giảng dạy trong [notes.json](tools/course/notes.json) rồi chạy `node tools/build.mjs` để sinh lại mã V, dữ liệu trang, từ điển và 10 chương lời giải từ kết quả R. Cờ `--check` đối chiếu các tệp đã sinh. Xem [quy cách ngôn ngữ](docs/CU-PHAP.md) và [nguồn gốc mã](docs/NGUON.md).

Phát triển trong hệ sinh thái **Long Ngo**. Mã ứng dụng theo [GPL-3.0-or-later](LICENSE) cùng R-Trit. Bộ chuyển mã công khai giữ [giấy phép MIT của Long Ngo](vendor/LICENSE-CVNSS.txt). Công trình CVNSS4.0 gốc của Kiều Trường Lâm và Trần Tư Bình.
