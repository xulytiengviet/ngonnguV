# V – lõi Prolog toàn đoạn (nhánh phát triển)

## Phạm vi bản thay đổi
Giữ nguyên converter và ba chính sách cũ. Thêm mode global vào CLI, NDJSON, SDK và phòng WASM. Forward/backward max-sum trên lattice ứng viên, cặp có luật = 1, cặp không có luật = 0; một cặp trùng không tăng điểm. Nếu một vị trí có nhiều ứng viên trên các đường đạt tối ưu thì giữ nguyên mã. Dấu câu/xuống dòng/ràng buộc tài liệu tách đoạn. Mã ngoài bảng không tạo cạnh có bằng chứng. Không coi điểm luật là xác suất, không tuyên bố phục hồi nguyên văn. Trường evidence của global hiện rỗng; reason là global nếu lựa chọn duy nhất, unresolved nếu đồng hạng.

Trường audit thêm vào phản hồi NDJSON version 1: total, known, unknown, ambiguous, critical, unresolved, coverage, resolutionRate, byReason. coverage là tỉ lệ có mục nguồn, không phải accuracy. resolutionRate tính số vị trí có selected, kể cả dạng dự phòng canonical; mẫu rỗng trả null. stats.windows trong global là số vị trí, không phải số cửa sổ duy nhất.

    node bin/v.mjs --prolog=global run examples/logic/phan-tich.vqn
    node bin/v.mjs logic < examples/logic/cau.ndjson
    npm run test:logic

Gửi NDJSON: {"text":"xuv lij, lij","mode":"global"}. Kết quả dự kiến: "xử lý, lij".

## Backlog và tiêu chí nghiệm thu (chưa triển khai)
| Ưu tiên | Hạng mục | Nghiệm thu |
|---|---|---|
| P0 | Kiểm thử native/WASM/R/SDK; chữ ký phát hành | CI xanh, ký lại bằng quy trình phát hành có kiểm soát; không bỏ qua audit |
| P0 | Chuẩn hóa Unicode NFC, grapheme, offset gốc và chế độ byte-lossless | Round-trip từng byte có sidecar; không đánh đồng giải mã chuẩn với nguyên văn |
| P0 | IR versioned, provenance và mã lỗi | JSON Schema, kiểm tra kích thước, phiên bản converter, hash, trace, test malformed |
| P1 | Tri thức âm tiết, âm đầu/vần/thanh, biến thể vùng | Tách tính hợp lệ âm tiết khỏi sự tồn tại trong từ điển; gold corpus |
| P1 | Lexicon có nguồn, giấy phép, phiên bản; chỉ mục cặp | Dữ liệu đã thẩm định, kiểm tra xung đột, không nạp mã Prolog từ người dùng |
| P1 | Lattice có trọng số, top-K, giải thích đường đi | So sánh brute force, tie policy, benchmark độ chính xác và tốc độ |
| P1 | DCG phân đoạn từ, POS, cú pháp và truy vấn tri thức | Golden tests; báo ambiguity; đánh giá UD Vietnamese theo phân chia cố định |
| P1 | Thống kê R: n-gram, TF-IDF, entropy, collocation, bootstrap | So với R tham chiếu; báo đơn vị token và giới hạn mẫu |
| P2 | G2P/P2G theo phương ngữ, NER, chính tả | Đo PER/F1/WER; không suy đoán 100% khả nghịch từ âm thanh |
| P2 | Base27/trit ABI, đóng gói có checksum, mã hóa AEAD tùy chọn | Test vector liên nền, kiểm tra byte order; không gọi Base27 là mật mã |
| P2 | Compiler V: kiểu IR, hàm truy vấn, chế độ lỗi, SDK đồng nhất | Không thực thi goal tùy ý; kiểm tra schema và test hợp đồng |
| P2 | Corpus streaming, index, Vlang acceleration | Đo throughput/p95/RSS trên bộ dữ liệu có hash và phần cứng ghi rõ |
| P3 | Web offline, Windows x86/x64, reproducible release | Kiểm thử Chrome, artifact thật, kiểm tra chữ ký và manifest; không cam kết sạch virus tuyệt đối |

Không thay đổi package version hoặc khóa công khai trên nhánh thử nghiệm. Manifest v0.6.0 không còn khớp mã sửa, nên kiểm toán phát hành sẽ thất bại cho đến khi ký bản mới. Không merge trước khi chạy đầy đủ kiểm thử, hoàn thiện trace và ký phát hành.
