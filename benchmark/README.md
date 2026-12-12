# V, ViScript, ViL và VietScript trên cùng dữ liệu

[Bảng kết quả](results/REPORT.md) · [Phiên bản và máy thử](results/env.json) · [560 mẫu](results/raw.csv) · [35 mẫu ngữ liệu](results/corpus.csv)

Ngày 12/12/2026, Linux x86-64, AMD EPYC 9V74, R 4.5.0, Node.js 24.24.0. V 0.5.0 chạy R mặc định. ViScript dùng CLI 0.4.0. ViL dùng Dart 2.19.6. VietScript dùng hàm compile trong CLI và thực thi JavaScript trên Node. Mỗi lần đo phải khớp đáp án độc lập trước khi được ghi nhận.

**Kết quả cho lớp học.** Đếm “tiếng” trên văn bản từ 100 bài học cho cùng đáp án 122. Trung vị cả lần chạy của V giảm từ 303,43 xuống 254,17 ms khi chuyển từ vòng lặp sang vector, khoảng 16%. ViScript có thời gian thấp nhất trong phép đo này. Với chương trình in số 0, V đã mất khoảng 213 ms. Hãy xử lý nhiều bản ghi trong một phiên khi học sinh cần chạy lặp lại.

~~~text
in_ra(tổng(tách(dữ_liệu(), " ") == "tiếng"))
~~~

## Phạm vi và phương pháp

1. [Ngữ liệu](corpus.py) lấy tiêu đề, đề, hai bước giải, kết luận và bài tập mở rộng của cả 100 bài trong [notes.json](../tools/course/notes.json). Chuẩn hóa NFC, hạ chữ hoa và lấy các dãy chữ, nối bằng một khoảng trắng. Tiền xử lý này diễn ra một lần ngoài phép đo. 11.680 đơn vị bao gồm cả thuật ngữ nước ngoài. V đọc tệp UTF-8. Ba bộ chạy kia nhận cùng chuỗi qua đối số. ViL dùng bộ chuyển tiếp Dart để tách và truy cập từng mục vì thiếu cú pháp danh sách. Trong ViL, vòng lặp, so sánh và đếm chạy trong trình thông dịch. Bảy lần khởi động mới mỗi cách viết, đảo thứ tự có hạt giống.
2. [Bài đo tổng hợp](run.py) gồm đếm đúng “Việt”, đếm cặp liền kề “tiếng Việt” và tích vô hướng hai dãy trit. Kích thước 1.024, 16.384 và 65.536 đơn vị. Mẫu 16 phần tử lặp lại, cùng số lời gọi hàm mỗi khối ở bốn cách viết vô hướng. Dòng V vector dùng hàm theo dãy của R để so hai chiến lược trong V. Tích trit dùng giá trị −1, 0, 1, chưa thử bộ tăng tốc Vlang bản địa.
3. Mục CLI dùng đồng hồ đơn điệu của Python đo từ lúc gọi công cụ tới khi tiến trình kết thúc, năm lần. Mốc khởi động dùng chương trình in 0. Mỗi lần có tiến trình mới. Không xóa cache hệ điều hành hoặc cache bytecode của ViScript. VietScript đóng gói trình dịch trước bằng esbuild, sau đó vẫn dịch mã đầu vào mỗi lượt. Tách chi phí tạo dự án, cài công cụ và tải mạng khỏi phép đo.
4. Mục trong phiên đo bảy lần sau một lượt làm nóng, không trừ thời gian khởi động từ số đo CLI. V dùng đồng hồ elapsed của R ngay quanh lời gọi hàm đã dịch. ViScript dùng time.monotonic_ms, ViL dùng clock của trình thông dịch, VietScript dùng performance.now. Một số đồng hồ phân giải theo ms. ViL dùng thời gian hệ thống. Mẫu lặp và đối số hằng có thể bị máy ảo rút gọn. Số 0 trong CSV là dưới độ phân giải hoặc làm tròn.
5. Chạy từng lệnh tuần tự, đặt OMP và OpenBLAS một luồng, không ghim CPU. RSS dùng ru_maxrss của tiến trình con lớn nhất trên Linux, không cộng RAM của cả cây. Bộ đếm gộp cả chi phí runtime. Môi trường dùng chung có thể dao động. Phép thử ngữ liệu có chênh lệch chi phí I/O và bộ chuyển tiếp. So sánh này chưa đo mô hình POS, NER, ASR, độ chính xác NLP hoặc ngữ liệu hàng triệu câu. Không thể xếp hạng tốc độ tổng quát từ bảng này.

## Tái lập

Từ thư mục gốc của V, dùng Bash trên Linux có Python 3.12, Git, Node, npm, Rscript, Dart và [vis 0.4.0](https://github.com/vifast-oss/ViScript/releases/tag/v0.4.0) trong PATH. Hai kho phụ và các thư viện đo đặt ngoài mã nguồn V. Phiên bản Git được kiểm tra tự động.

~~~sh
work=$(mktemp -d)
git clone https://github.com/definev/vil.git "$work/vil"
git -C "$work/vil" checkout --detach f64e59a32936a6bca54861e1b87d772ced8b0a47
git clone https://github.com/imrim12/vietscript.git "$work/vietscript"
git -C "$work/vietscript" checkout --detach 367e4252351a53435d43389edab123b710f8949a
npm install --prefix "$work" --ignore-scripts --no-save esbuild@0.28.2 @babel/generator@7.29.1
export NODE_PATH="$work/node_modules"
python3 benchmark/run.py "$work" --out "$work/check" --smoke
python3 benchmark/run.py "$work" --out "$work/moi"
python3 benchmark/corpus.py "$work" --out "$work/moi"
python3 benchmark/report.py "$work/moi"
cat "$work/moi/REPORT.md"
~~~

Để kiểm lại 595 hàng đã công bố, chỉ cần Python chuẩn và mã nguồn V. Chạy `python3 benchmark/report.py benchmark/results --check`. Công cụ đối chiếu số lượt, đáp án và SHA-256 của nguồn sinh hoặc dữ liệu đầu vào, sau đó dựng lại các bảng. Các lần chạy trên máy khác có thể cho thời gian và RSS khác.
