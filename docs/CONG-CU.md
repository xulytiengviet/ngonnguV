# Thực hành với V 0.6.0

[Mở trình soạn thảo](https://xulytiengviet.github.io/ngonnguV/) · [Quy cách](CU-PHAP.md) · [Đối chứng hiệu năng](../benchmark/README.md)

## Chọn môi trường

| Công việc | Thành phần cần dùng |
|---|---|
| Soạn và chạy một bài trên web | Trình duyệt hỗ trợ WebAssembly, WebR tải khi chạy |
| Kiểm tra, xem AST, chuyển mã, định dạng, LSP, quản lý gói | Node.js 20 trở lên, mã nguồn V |
| Chạy, gỡ lỗi bằng dòng lệnh | Node.js và R từ 4.5, không cần gói CRAN |
| [Suy luận theo cặp tiếng](PROLOG.md) | `logic` dùng Node và SWI-Prolog, `--prolog run` cần thêm R, trang riêng dùng Wasm |
| Thử bốn phép toán bản địa | Thêm thư viện Vlang tùy chọn trên Linux x86-64 |

Tại thư mục gốc, dùng `node bin/v.mjs doctor`. Lệnh trả mã 1 nếu chưa đủ môi trường để chạy cục bộ. Có thể đặt `RSCRIPT` trỏ tới tệp thực thi Rscript. Khi môi trường Node không cung cấp WebAssembly, bảng Base27/CRT có bản JavaScript đối chiếu. Lỗi tải một tệp Wasm hỏng vẫn được báo. Trên web, WebR cần WebAssembly.

## Bài đầu tiên

Mở [hello.vqn](../examples/project/hello.vqn). Thay câu mẫu rồi thử từng lệnh từ thư mục gốc.

~~~sh
node bin/v.mjs check examples/project/hello.vqn
node bin/v.mjs ast examples/project/hello.vqn
node bin/v.mjs run examples/project/hello.vqn
node bin/v.mjs convert examples/project/hello.vqn
node bin/v.mjs translate examples/project/hello.vqn
~~~

`convert` in mã CVNSS4.0, `translate` in chương trình R. Nguồn Quốc ngữ dùng dấu gạch dưới trong tên ghép. Ví dụ `đếm_tiếng` là một tên. Chuỗi và chú thích không bị chuyển mã. Dòng và cột tính từ 1 theo điểm mã nguồn. Các lệnh cũ `sodj`, `chayr`, `doiq`, `zikr`, `cano_led` vẫn dùng được. Đuôi tệp chọn cách viết. Cờ `--cqn` chọn thông báo Quốc ngữ. Khi đọc mã từ `-`, dùng CVNSS4.0 hoặc chuyển tên bằng `convert -`.

**Bài tập về kiểu.** Thử viết `x là "3" + 1`. Lệnh `check` chỉ vào dấu cộng và báo `E_TYPE`. Nếu cột dữ liệu mang nghĩa số, hãy viết `x là sang_số("3") + 1`. Dùng `x @ số` tại lần gán đầu để kiểm tra cả giá trị hữu hạn khi chạy. Tên `hòa` và `hoà` cùng chuyển thành `hoal`. Khi dùng cả hai làm tên trong một tệp Quốc ngữ, V báo `E_NAME`. Nếu muốn so sánh chính tả, đặt hai cách viết trong chuỗi.

## Dừng và xem biến

Chạy `node bin/v.mjs debug examples/project/main.vqn`. Khi gặp dấu nhắc, gõ từng dòng.

~~~text
break 4
step
continue
locals
print n
continue
~~~

Điểm dừng đặt trước lệnh. Lần đầu dừng ở dòng 2 vì dòng 1 là chỉ thị nhập. Sau khi gọi hàm, dòng 4 hiển thị `n = 2`. Dùng `clear 4` để bỏ điểm dừng và `quit` để kết thúc. Tên lệnh rút gọn lần lượt là `b`, `s`, `c`, `l`, `p`, `q`. Chỉ dẫn dòng áp dụng cho mọi tệp trong dự án. Tên tệp hiện tại được in tại mỗi điểm dừng. Lệnh `locals` chỉ xem khung hiện hành, tối đa tám phần tử mỗi biến. Không nhập mã R ở dấu nhắc. Mỗi phiên kéo dài tối đa 30 phút. Gỡ lỗi không tự chạy lại chương trình để bổ sung từ điển động như `run`.

## Nhập mô-đun và đóng gói

Mở [main.vqn](../examples/project/main.vqn) và [lib/tieng.vqn](../examples/project/lib/tieng.vqn). Tệp chính có thể gọi `lời.tần` sau chỉ thị `nhập "lib/tieng.vqn"`. Tệp CVNSS4.0 dùng `nhapf "lib/tieng.vqn"`. Giữ nguyên chuỗi đường dẫn. Một dự án dùng được cả hai đuôi.

- Khai báo nhập đặt trước lệnh và khai báo khác. Mô-đun chỉ xuất khối hàm. Các hàm gọi nhau bằng tên đầy đủ. Biến toàn cục của tệp chính không tự trở thành tham số của thư viện.
- Đường dẫn tương đối theo tệp nhập. Tệp đích phải ở dưới thư mục của tệp chính sau khi phân giải liên kết. Dùng dấu `/`, không dùng `..` hoặc URL. Trình liên kết duyệt theo chiều sâu, loại lần nhập lặp và từ chối vòng.
- Giới hạn gồm 64 tệp kể cả tệp chính, sâu 16 cấp, tổng 1.048.576 đơn vị mã UTF-16, từng tệp tối đa 131.072 đơn vị. Mọi khối trong tập tệp được liên kết dùng chung không gian tên.
- CLI và LSP có bộ liên kết. Trình soạn thảo web và WebView2 chạy một tệp độc lập. Muốn dùng trên web, có thể đưa khối hàm vào đầu chương trình rồi bỏ chỉ thị nhập.

Thử dùng gói nguồn trong một thư mục thực hành mới. Từ thư mục gốc chạy các lệnh sau trong Bash hoặc PowerShell.

~~~sh
mkdir thuc-hanh
cd thuc-hanh
node ../bin/v.mjs pkg add tieng 1.0.0 ../examples/project/lib/tieng.vqn
node ../bin/v.mjs pkg list
node ../bin/v.mjs pkg check
~~~

Lưu chương trình sau vào `bai.vqn` trong thư mục vừa tạo.

~~~text
nhập "tieng"
in_ra(lời.tần("Tôi học tiếng Việt. Việt Nam.", "việt"))
~~~

Chạy `node ../bin/v.mjs run bai.vqn`. Kết quả là `2`. Chép cả `bai.vqn` và `v.lock.json` sang máy khác để chạy ngoại tuyến. Lệnh `pkg remove tieng` xóa gói khỏi danh sách dự án. Lệnh này sẽ bị từ chối nếu gói khác trong khóa còn cần nó.

Gói là một tệp nguồn có ít nhất một khối. Chỉ được nhập tiếp các gói đã có theo tên. Tên gói dùng chữ thường ASCII, số và dấu gạch ngang, bắt đầu bằng chữ. Phiên bản có dạng ba số như `1.0.1`. Tệp khóa giữ tên, phiên bản, định dạng, mã nguồn chuẩn hóa xuống dòng LF và SHA-256 của mã đó. Thay nội dung phải đổi phiên bản. Mỗi tên có một phiên bản. Giới hạn tệp khóa 4 MiB và 64 gói. Thêm và xóa chỉ ghi tệp khóa sau khi kiểm tra cấu trúc phụ thuộc. Chưa có kho gói từ xa hoặc cơ chế giải khoảng phiên bản. Mã băm phát hiện thay đổi nội dung so với khóa, không xác minh danh tính tác giả. Chỉ dùng thư viện đã xem xét.

## Định dạng và LSP

`fmt` in mã đã định dạng. `--check` trả mã 1 nếu cần sửa. Chỉ `--write` ghi lại tệp. Trình định dạng kiểm tra cả hai phiên bản mã, giữ nguyên token, chuỗi, chú thích và vị trí dòng của lệnh.

~~~sh
node bin/v.mjs fmt examples/project/main.vqn
node bin/v.mjs fmt --check examples/project/main.vqn
node bin/v.mjs fmt --write examples/project/main.vqn
~~~

Chạy máy chủ bằng `node /duong-dan/ngonnguV/bin/v.mjs lsp`. Dùng [LSP 3.17](https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/) qua stdin/stdout, JSON-RPC, đồng bộ toàn văn và tọa độ UTF-16 từ 0. Có chẩn đoán đầu tiên của mỗi tài liệu, gợi ý tên, chú giải chữ ký và định dạng toàn tệp. LSP kiểm tra trạng thái đang sửa của tệp đã mở và các tệp nhập đã lưu. Không khởi chạy R. Không tự nhận mọi tệp .v vì trùng đuôi với Vlang.

Ví dụ cấu hình Neovim có `vim.lsp.start`. Đặt đường dẫn tuyệt đối của máy vào biến `cli`.

~~~lua
local cli = "D:/ma-nguon/ngonnguV/bin/v.mjs"
vim.api.nvim_create_autocmd("BufReadPost", {
  pattern = "*.vqn",
  callback = function()
    vim.lsp.start({
      name = "ngonnguv", cmd = { "node", cli, "lsp" },
      root_dir = vim.fn.expand("%:p:h")
    })
  end
})
~~~

## Lớp học ngoại tuyến

Trên máy chuẩn bị có mạng, chạy trong bản sao mã nguồn chưa có thư mục `runtime/`.

~~~sh
npm install --ignore-scripts --no-save --package-lock=false webr@0.6.0
npm run web:offline
npm start
~~~

Mở [127.0.0.1:8173/?local](http://127.0.0.1:8173/?local). Công cụ sao chép riêng tệp cần cho WebR và kiểm tra SHA-256 của mô-đun trình duyệt. Không ghi đè `runtime/` có sẵn. Có thể mang bản sao dự án kèm `runtime/` sang máy học, bỏ `node_modules/`, khởi động lại `npm start` và mở cùng địa chỉ. Không cần cài R riêng cho cách này. Cần giữ giấy phép của thành phần bên thứ ba khi phân phối lại.
