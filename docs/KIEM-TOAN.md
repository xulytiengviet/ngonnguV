# Ngôn ngữ V 0.6.0 · Báo cáo tự kiểm toán kỹ thuật

[Kiểm chứng trực tiếp](https://xulytiengviet.github.io/ngonnguV/kiem-chung.html?vi) · [Trình soạn thảo](https://xulytiengviet.github.io/ngonnguV/) · [Đặc tả](CU-PHAP.md) · [Mã thử](../test/spec.test.mjs)

## Suy luận trong V 0.6.0

Ngày 14/12/2026, đối chiếu [bộ luật](../prolog/core.pl) với bộ chuyển mã có SHA-256 trong [nguồn gốc](NGUON.md). [Bộ thử](../test/logic.test.mjs) kiểm tra 758 dòng, 336 mục vá, 56 chính sách, 5 va chạm, lỗi giao thức, lô, ngữ cảnh và R. [Phép đối chiếu Wasm](../test/logic-wasm.mjs) so từng lựa chọn và bằng chứng của 817 đầu vào ở ba chế độ. [Số đo](PROLOG.md#hiệu-năng) chỉ dùng để so chi phí trên dữ liệu thử. Chưa đo độ chính xác ngữ cảnh trên tập gán nhãn độc lập.

## Các mốc trước

Ngày đánh giá 12/12/2026. Mốc đối chiếu là [0.3.0](https://github.com/xulytiengviet/ngonnguV/commit/414baf001083caad8ecbdc144bd88d1f046e21f5). Phạm vi gồm trình dịch, cách thực thi trên R và WebR, lõi Vlang, 100 bài toán, ví dụ tương thích và cơ chế công bố. Đây là tự kiểm toán bằng đọc mã và chạy thử. Chưa có chứng nhận độc lập, chuẩn ISO hay xác nhận thứ hạng.

## Từ 0.4.1 lên 0.5.0

Bản này kế thừa [0.4.1](https://github.com/xulytiengviet/ngonnguV/commit/19873e8eb437521efb6a9821cec47f1d21d32588). [Bộ thử công cụ](../test/tools.test.mjs) so chương trình R sinh từ cả hai cách viết của 100 bài, kiểm tra tính ổn định của định dạng, báo lỗi theo cột nguồn, suy luận kiểu và xử lý lỗi động. Các thử nghiệm khác kiểm tra đồ thị mô-đun, khóa SHA-256, dừng ở dòng, LSP qua stdio và xử lý khi thiếu WebAssembly hoặc R. [Hướng dẫn](CONG-CU.md) ghi phạm vi từng công cụ.

Bảng 595 phép đo có [dữ liệu thô và cách tính](../benchmark/README.md). Dùng `python3 benchmark/report.py benchmark/results --check` để đối chiếu. Thời gian là kết quả quan sát trên một máy Linux. Bộ chạy mặc định chưa bật thư viện Vlang bản địa.

## Phạm vi Windows

V 0.4.1 giữ nguyên bộ 100 chương trình và đặc tính ngôn ngữ của [0.4.0](https://github.com/xulytiengviet/ngonnguV/commit/6bec039f523185a3ad61fccbe9faa444f344e9a9). Bản này bổ sung bộ cài x86 và x64, WebR cục bộ, kiểm tra toàn vẹn và [quy trình thử sau khi cài](WINDOWS.md). Báo cáo của từng kiến trúc và kết quả quét nằm cùng [bộ cài](https://github.com/xulytiengviet/ngonnguV/releases/tag/v0.4.1-windows).

## 1. Kết quả theo bảy nhóm

| Nhóm | Phát hiện ở mốc cũ | Thay đổi và bằng chứng | Giới hạn còn lại |
|---|---|---|---|
| V01 · Tính toán | Có nhánh, vòng lặp và đệ quy. Thiếu giải thích về khả năng biểu diễn máy tổng quát. | Mục 2 trình bày phép dựng hai ngăn xếp. [Ví dụ cộng nhị phân](../examples/spec/may.v) kiểm tra trên 64 số và chuỗi 128 bit một. | Chứng minh ở mức mô hình trừu tượng. Thực thi hữu hạn. |
| V02 · Kiểu | Phụ thuộc quy tắc chuyển kiểu ngầm của R. | Chín hợp đồng tùy chọn. Kiểm tra hằng khi biên dịch, kiểm tra đối số, kết quả và gán khi chạy. [Bài 001](../examples/100/001.v). | Suy luận cục bộ, chưa suy luận toàn chương trình. |
| V03 · Bộ nhớ | Ghi ngoài độ dài có thể làm R tự mở rộng vùng lưu trữ. | Cấm ghi ra ngoài dãy, thử trên bản sao rồi kiểm tra kiểu, chặn vùng đọc ma trận quá lớn, giới hạn bước và kích thước tại điểm gán. [Hợp đồng chạy](../src/contracts.R). | Bộ nhớ do R và JavaScript quản lý. Chưa có hạn mức cho tổng số byte của mọi đối tượng. |
| V04 · Thực thi và lỗi | Hàm dự phòng có sẵn, chưa có khối bắt và truy xuất lỗi. | Mã lỗi, dòng, thông điệp, khối bắt lỗi, phục hồi dòng bên gọi. [Bài 092](../examples/100/092.v). | Lỗi cú pháp, hủy tác vụ, giới hạn và bổ sung từ điển đi qua khối bắt. |
| V05 · Đồng thời | Bộ chạy trình duyệt đơn. | [Chạy lô](../web/engine.mjs) phân việc cho tối đa hai worker, bảo toàn thứ tự và dừng cả lô khi lỗi. Kiểm tra ba câu, lỗi tại dòng thứ hai và chạy lại. | Song song giữa các chương trình trên web. Trong một chương trình lệnh vẫn tuần tự. |
| V06 · Đặc tả | Văn phạm thiếu quy tắc kiểu, lỗi và phân việc. | [Văn phạm và ngữ nghĩa](CU-PHAP.md), [trình phân tích](../src/parser.mjs), [trình dịch](../src/compiler.mjs), kiểm tra biên của lõi Wasm và đặc tả này. | Tài liệu tham chiếu của dự án. |
| V07 · Thư viện | 132 hàm, 19 từ khóa. Hai hàm đếm theo câu và đồng hiện chưa chủ động đưa dạng tổ hợp vào từ điển. | 137 hàm, 21 từ khóa, chuẩn hóa tiếng Việt, Base27, thử đủ đích hàm, giữ 16 ví dụ cũ. [Từ điển](TU-DIEN.md). | I/O trình duyệt do người dùng lựa chọn. Chưa hỗ trợ nạp gói R tùy ý. |

## 2. Tính đầy đủ Turing trong mô hình lý tưởng

Xét phiên bản trừu tượng cho phép chương trình hữu hạn dài tùy ý, số lượt chạy không bị chặn và ngăn xếp tăng tùy nhu cầu. Dùng một biến chuỗi làm trạng thái điều khiển, một biến lưu ký hiệu hiện tại và hai dãy chuỗi L, R. Đỉnh mỗi ngăn là phần tử cuối. L giữ các ô bên trái, R giữ các ô bên phải, ô gần đầu đọc nhất ở trên cùng. Thiếu phần tử được hiểu là ô trắng.

1. Biểu diễn từng trạng thái và ký hiệu của máy Turing bằng một chuỗi phân biệt. Khởi tạo phần tử đầu của đầu vào trong ô hiện tại, đẩy phần còn lại vào R theo thứ tự ngược. Khi đầu vào trống, ô hiện tại là trắng.
2. Dùng vòng lặp và chuỗi nhánh loại trừ nhau để chọn đúng một luật theo cặp trạng thái và ký hiệu. Mỗi bảng chuyển hữu hạn tương ứng với một chương trình hữu hạn. Dùng biến cho trạng thái kế, ký hiệu cần ghi và hướng di chuyển để tránh thực hiện hai luật trong một lượt.
3. Ghi ký hiệu mới. Khi đi phải, đẩy ký hiệu vừa ghi lên L và lấy đỉnh R làm ô hiện tại. Khi đi trái, hoán đổi vai trò L và R. Khi đứng yên, giữ nguyên hai ngăn. Các thao tác đẩy, xem đỉnh, bỏ đỉnh và kiểm tra rỗng dùng lần lượt `zays(x,a)`, `cujb(x,1)`, `daud(x,-1)` và `demb(x)==0`.
4. Gán trạng thái kế và lặp cho đến trạng thái dừng. Bất biến là hai ngăn và ký hiệu hiện tại biểu diễn đúng phần băng đã đi qua, các ô xa hơn đều trắng. Bất biến đúng sau khởi tạo. Mỗi hướng di chuyển ở bước 3 bảo toàn bất biến và cập nhật trạng thái giống một bước máy. Quy nạp theo số bước cho cùng hành vi dừng và cùng nội dung băng.

Vì phép dựng áp dụng cho một máy Turing tùy ý, lõi V trừu tượng đủ sức mô phỏng máy Turing. Xem [ghi chú về máy Turing của Cornell, mục mô phỏng bằng hai ngăn xếp](https://courses.cs.cornell.edu/cs4820/2025fa/handouts/turingm.pdf#page=12). Ví dụ cộng một trên web là trường hợp thực thi cụ thể. Thử hữu hạn giúp phát hiện lỗi cài đặt. Các giới hạn trong [đặc tả](CU-PHAP.md) vẫn áp dụng khi chạy.

## 3. Cách tái lập

Chạy trên bản sao kho có Node.js từ 20, R từ 4.5 và môi trường UTF-8. Các lệnh dưới đây không tải thư viện npm hay gói CRAN.

```sh
npm test
node tools/build.mjs --check
node tools/release.mjs --check
node bin/v.mjs chayr examples/spec/may.v
```

- Bộ thử tự động gồm 150 trường hợp ngôn ngữ và giáo trình, 12 trường hợp đối chiếu đặc tả, 11 nhóm kiểm thử công cụ và 3 trường hợp kiểm chứng bản phát hành, gồm kiểm tra phiên bản gói Windows. Kiểm tra cả danh mục đổi một bit, chữ ký bị sửa và tệp thực thi sai băm.
- Chạy 100 bài Quốc ngữ trong Chromium với WebR cục bộ. Có thể kiểm tra thêm [7 ví dụ ở cả hai chế độ nhập](https://xulytiengviet.github.io/ngonnguV/dac-ta.html) qua WebR 0.6.0, so với đầu ra R 4.5, đọc lại 10 tệp WAV đơn kênh PCM 16 bit. Kiểm tra trên trang công khai có thể dùng các bài [001](https://xulytiengviet.github.io/ngonnguV/#bai-001), [040](https://xulytiengviet.github.io/ngonnguV/#bai-040), [092](https://xulytiengviet.github.io/ngonnguV/#bai-092) và [100](https://xulytiengviet.github.io/ngonnguV/#bai-100).
- Tại bài 001, chạy lô với ba dòng “Tôi yêu tiếng Việt”, “Bến Tre”, “Sinh viên”. Ba kết quả cần có 4, 2, 2 tiếng theo thứ tự. Tại bài 040, thử dòng thứ hai là “1234”. Trang cần báo `[2]` và `E_BASE27`. Chạy lại mẫu đơn để xác nhận bộ chạy phục hồi.
- Bộ quy tắc CVNSS4.0 5.0.0-audit-safe qua 23 kiểm thử tích hợp. Kiểm kê 758 dòng, 336 mục bổ sung, 56 nhóm mơ hồ và 5 nhóm va chạm trọng yếu. Các số này mô tả phạm vi dữ liệu. Để kiểm tra bảo toàn mặt chữ, xem bài 100.

## 4. Vlang, WebAssembly và Base27

Lõi [native/base27.v](../native/base27.v) được biên dịch bằng [Vlang 0.5.1](https://github.com/vlang/v/releases/tag/0.5.1) bản `0c3183c`. Chỉ dùng phép tính số nguyên, không nhập hàm hệ điều hành. [Tệp sinh](../src/base27.wasm.mjs) mang 603 byte mã Wasm ở dạng Base64. Bản Linux x86-64 dùng để dựng có SHA-256 tệp ZIP `0c35c79343b308e0415619d8e6d8da340c6a24c18331123553cc686ffb18abf4`.

Đặt biến môi trường `VLANG` tới trình biên dịch hoặc để `v` trong PATH, chạy `node tools/kernel.mjs --check`. Công cụ dùng `-b wasm -no-builtin`, tạo tệp tạm và so từng byte. SHA-256 của mô-đun sau khi giải Base64 là `92d93800be8cd6648f18822ef0ced8ac81832f85e17240e1a103ca8e26c312e6`.

[Trình nạp](../src/kernel.mjs) gọi Wasm tạo bảng Base27 và CRT cho R theo đúng thứ tự. [B27 tại 8965d7d](https://github.com/xulytiengviet/B27/blob/8965d7d287bcd1c4e1613bfc43576e53bed5bedc/FORMAT_SPEC.md) quy định a đến z rồi dấu cách. Bản này dùng bảng chữ của B27, chưa đọc hoặc ghi toàn bộ định dạng chứa B27N. Các phép thống kê và xử lý tiếng Việt vẫn do R và bộ chuyển mã xử lý. Không suy ra mức tăng tốc từ việc tích hợp Wasm.

Trên Linux x86-64, chạy `bash vlang/build.sh` rồi `npm run test:native` để kiểm tra bốn phép tính qua cầu nối C. Đường chạy này dùng mã đã ghim trong [tệp khóa](../vlang/lock.json). WebR chạy độc lập với thư viện Linux.

## 5. Phạm vi chữ ký

[Danh mục JSON](../release/manifest.json) chứa SHA-256 của các tệp do Git theo dõi, trừ chính danh mục, chữ ký và tệp tổng kiểm. Tệp `.cmd` được chuẩn hóa CRLF về LF khi tính băm. Các tệp khác dùng byte nguyên bản. Chữ ký tách rời [RSA-PSS](https://www.w3.org/TR/webcrypto/) dùng khóa 3072 bit, SHA-256, MGF1 SHA-256, độ dài muối 32 byte. Nội dung ký là toàn bộ byte của tệp JSON kể cả xuống dòng cuối. [SHA256SUMS](../release/SHA256SUMS) ghi băm danh mục, khóa PEM và chữ ký Base64.

[Trên web](https://xulytiengviet.github.io/ngonnguV/kiem-chung.html?vi), trang xác minh chữ ký khi mở. Nút **Kiểm tra tệp** đối chiếu nhóm `web` trong danh mục. Dùng lệnh dưới đây từ thư mục gốc để kiểm tra độc lập với OpenSSL.

```sh
openssl pkey -pubin -in release/public.pem -outform DER | openssl dgst -sha256
openssl base64 -d -A -in release/signature.b64 -out signature.bin
openssl dgst -sha256 -verify release/public.pem -signature signature.bin -sigopt rsa_padding_mode:pss -sigopt rsa_pss_saltlen:32 -sigopt rsa_mgf1_md:sha256 release/manifest.json
```

Khóa được tạo riêng trong bộ nhớ khi đóng gói bằng `node tools/release.mjs --sign-once`. Chỉ khóa công khai được lưu. Lần ký mới sinh cặp khóa mới, cần công bố dấu vân tay SPKI mới qua kênh riêng. Kiểm tra độc lập bằng cách đối chiếu băm SPKI với dấu đã nhận từ trước. Khóa này không chứng minh danh tính tác giả. Nếu toàn bộ trang và khóa cùng bị thay thế, chỉ dựa vào trang sẽ không phát hiện được. WebR 0.6.0 tải riêng, trình duyệt, R hệ thống và dữ liệu do người dùng nhập nằm ngoài danh mục. Đây là xác minh tách rời, không phải chữ ký Git hoặc chứng thư của tổ chức.

## 6. Phân biệt với TIOBE

Theo [định nghĩa của TIOBE](https://www.tiobe.com/tiobe-index/programminglanguages_definition/), tiêu chí xem xét gồm mục Wikipedia riêng xác định đây là ngôn ngữ lập trình, tính đầy đủ Turing và tối thiểu 5.000 kết quả Google theo mẫu truy vấn quy định. [Chỉ số TIOBE](https://www.tiobe.com/tiobe-index/) đo mức độ phổ biến. Chưa xác minh hai điều kiện hiện diện công khai cho Ngôn ngữ V tiếng Việt. Không tính kết quả của Vlang cho dự án này.
