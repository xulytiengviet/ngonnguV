# V – Vietnamese Discrete Computing Core
V sở hữu toán rời rạc, tập hợp, số học, logic, đồ thị, ngữ pháp, NLP, thống kê và suy luận Prolog. TritLang sở hữu schema, record, field, pipeline, I/O, TLBC/VM và triển khai native. Không nhập compiler của nhau. CVNSS4.0, Base27 và ABI là hợp đồng dùng chung; không mặc định tương thích mọi định dạng đóng gói.

## Bản nâng cấp
10 hàm mới, giữ các 137 hàm cũ. Tập hữu hạn nhận hai vector cùng kiểu; thứ tự gặp, loại trùng, không NA. GCD/LCM và nghịch đảo modulo dùng số nguyên có trị tuyệt đối <= 10^6; gcd(0,0)=0; nghịch đảo không tồn tại trả rỗng. Tổ hợp Pascal chính xác đến n=52. Đồ thị có hướng dùng ma trận 0/1 tối đa 256 đỉnh, BFS chỉ số 1-based, -1 không tới được; bao đóng phản xạ-bắc cầu. Logic Kleene mạnh AND=min, -1=sai, 0=chưa biết, +1=đúng; không đồng nhất với ngữ nghĩa của trit số học.

    node bin/v.mjs run examples/discrete/toan-roi-rac.vqn
    npm run test:discrete
    npm run test:logic

Audit 100 ca, mỗi ca 1 điểm; >=90 và ca boundary bắt buộc. Kiểm thử compiler, Prolog native/WASM, hồi quy 100 bài, build docs, chữ ký là cổng riêng bắt buộc, không được bù bằng điểm audit. Không phải 100% coverage, không phải kết quả benchmark. Báo cáo thực tế lấy từ CI.

## Tiếp theo
P0: chuẩn dữ liệu trao đổi có version và kiểm thử byte parity. P1: SAT/CLP(FD), DCG, tập nghiệm và proof trace; sparse graph, Dijkstra, A*, DFA/NFA, CSP, combinatorics; đánh giá corpus có giấy phép. P2: thống kê rời rạc và symbolic AI. Không mở rộng V thành ETL engine, không biến TritLang thành Prolog.
