# Thành phần và nguồn gốc

| Thành phần | Phiên bản đã đối chiếu | Cách dùng trong V |
|---|---|---|
| [R-Trit 1.2.0](https://github.com/xulytiengviet/R-Trit/tree/16cd4be7f2e5bbf2cab429ed6eecae58eeb20680/r-trit) | [Phiên bản và SHA-256](../vlang/lock.json) | [src/trit.R](../src/trit.R) là phần đầu core.R đến trước dấu END SHARED R-TRIT. Cùng bản có [nguồn V, C và ABI](../vlang/). |
| [Vlang](https://github.com/vlang/v/releases/tag/0.5.3) | 0.5.3 c53fad0 | Công cụ biên dịch tùy chọn cho Linux x86-64. Trình biên dịch Vlang và thư viện nhị phân được cài hoặc tạo riêng. |
| [CVNSS4.0](https://github.com/xulytiengviet/CVNSS4.0/blob/f20c1df6258a892e1761caea4b887dd68cff8938/assets/cvnss-converter.js) | `5.0.0-audit-safe` | Bản công khai MIT trong [vendor](../vendor/). Dùng `fromCqn`, `inspectWord`, `candidatesForWord` và `selfTest`. |
| [ViCore](https://github.com/xulytiengviet/vicore/blob/4d92cb3900cba771e18877ff030d97836b1f123b/specs/integration.v1.json) | `0.3.0` | Đối chiếu nguồn, mã băm và quy ước bảo toàn chuỗi gốc. |
| [TinyKk](https://github.com/xulytiengviet/TinyKk/blob/3df024c30e4add54f5aefddae32d14ef8875352a/specs/shared-library.v1.json) | `1.1.0` | Đối chiếu danh mục và [quy ước toán](https://github.com/xulytiengviet/TinyKk/blob/3df024c30e4add54f5aefddae32d14ef8875352a/specs/unified-ecosystem.v1.json). V không cấp mã đặc trưng hoặc mã token của mô hình. |
| [SWI-Prolog](https://github.com/SWI-Prolog/swipl-devel) | Bản địa 9.2.9 | Thư viện [HTTP/JSON](https://www.swi-prolog.org/pldoc/man?section=json) đọc dữ liệu và trả quyết định của [core.pl](../prolog/core.pl). |
| [swipl-wasm](https://github.com/SWI-Prolog/npm-swipl-wasm) | Gói 8.3.1 | [Worker](../web/logic-worker.js) kiểm tra SHA-384 của gói độc lập rồi nạp đúng tệp luật dùng trên máy. |
| [WebR](https://webr.r-wasm.org/v0.6.0/) | `0.6.0` | Tải theo yêu cầu trong trình duyệt, dùng kênh PostMessage theo R-Trit. Bộ chạy WebR không nằm trong kho. |

Bản công khai của bộ chuyển mã có Git blob `1d9d336bf19d8aa59807761cf02f99f35718748e` và SHA-256 `8137cdf0949444f5e7cec215befc9391d768701c9dafc5f93adcf3d0e58ba708`. Bộ kiểm tra đối chiếu dấu vân tay với [hợp đồng R-Trit](https://github.com/xulytiengviet/R-Trit/blob/dbad1d750fbe1b43b09371ed5fd676f09a8f5dd6/r-trit/contract.json). Phiên bản này có 758 dòng gốc, 336 mục bổ sung, 56 nhóm mơ hồ và 5 nhóm va chạm trọng yếu. Cách đọc mặc định là lựa chọn theo quy tắc.

## Quy tắc đồng bộ

- [sync-trit.mjs](../tools/sync-trit.mjs) đọc Git HEAD của bản R-Trit cục bộ khi có đường dẫn. Khi chạy kiểm tra ngoại tuyến, chương trình so SHA-256 của phần R dùng chung, Vlang, C, tập lệnh biên dịch, ABI và bộ chuyển mã với các giá trị đã ghi. Bản phát hành dùng các tệp trong kho, không tải mã ngầm từ main.
- Giữ nguyên dữ liệu CQN để phục hồi khi cần. Mã số Base27 trong bài học chỉ dùng bảng chữ a…z và dấu cách, độc lập với định dạng nén B27T, ID mô hình và việc chọn một cách đọc mặc định. Ba trit cân bằng có thứ tự trọng số 9, 3, 1. ABI dùng số nguyên 32 bit, số thực 64 bit và ma trận theo cột.
- [Tài liệu R về .Call](https://stat.ethz.ch/R-manual/R-devel/library/base/html/CallExternal.html) · [Xuất hàm Vlang](https://docs.vlang.io/v-and-c.html#export-to-shared-library) · [Gói WebR](https://docs.r-wasm.org/webr/latest/packages.html).
- Hai bản giáo trình dùng chung số bài và mục tiêu học tập. Bản R giữ mã R độc lập. Bản V dùng hàm R-Trit đã ghim. Bài 040 và 072 lần lượt sử dụng hàm Base27 và RMS mới. Các ví dụ đặc tả nằm ngoài số 100 bài.

## Nguồn giáo trình ban đầu

Bộ [100 bài thực hành](100-BAI.md) chuyển thể từ [đề bài, dữ liệu, cách giải và câu hỏi mở rộng của R-Trit](https://github.com/xulytiengviet/R-Trit/blob/dbad1d750fbe1b43b09371ed5fd676f09a8f5dd6/r-trit/hoc/100-bai.R) cùng [mục lục 10 chương](https://github.com/xulytiengviet/R-Trit/blob/dbad1d750fbe1b43b09371ed5fd676f09a8f5dd6/r-trit/hoc/catalog.mjs) của Long Ngo theo GPL-3.0-or-later. Số bài và mức độ theo bản tham chiếu. Mã lời giải được viết lại cho V, biên dịch sang R để lấy kết quả. Có bài dùng hàm dùng chung trong [study.R](../src/study.R). Hình thức in, độ làm tròn và cách biểu diễn tên có thể khác R-Trit.

- Bài 006, 008, 034, 036, 037 và 100 dùng trực tiếp bộ chuyển mã của V. Quy ước chữ thường a…z và khoảng trắng ở bài 040 và 100 chỉ áp dụng trong bài. Quy tắc phục hồi ở bài 100 giả định mỗi tiếng ngăn cách bởi đúng một dấu cách.
- Bài 061–070 dùng ma trận và kho nhỏ để minh họa. Bài 071–090 dùng tín hiệu tổng hợp, chuỗi nhãn và số đo mẫu. Các kết quả này không đánh giá chất lượng một hệ thống STT hay TTS hoàn chỉnh.
- Bài 082 và 083 dùng các mục trích trong R-Trit dựa trên [bảng âm vị B27-G2P](https://github.com/xulytiengviet/B27-G2P/blob/41c727e6f26df0cf50de259ace1e0553fe2646f5/data/phones.tsv). Ký hiệu được giữ nguyên theo nguồn.
- Bài 098 dùng số đo mẫu do R-Trit ghi nhận từ B27 `8965d7d`. Bài 099 chấm bốn danh sách gợi ý ghi sẵn của KiFa `d53749e`. Liên kết ở mỗi bài cho phép xem dự án liên quan. Chạy ví dụ không cần gọi các dịch vụ đó.

## Ngôn ngữ V 0.4.0

Phiên bản 0.4.0 bổ sung lõi [Vlang](../native/base27.v) cho bảng chữ [Base27](https://github.com/xulytiengviet/B27/blob/8965d7d287bcd1c4e1613bfc43576e53bed5bedc/FORMAT_SPEC.md), hợp đồng kiểu, bộ chạy theo dòng và chữ ký tách rời. Xem [báo cáo, công cụ và cách tái lập](KIEM-TOAN.md). Mã Vlang do dự án viết và biên dịch bằng công cụ Vlang 0.5.1. Kho chỉ chứa mã nguồn lõi cùng đầu ra Wasm. Dữ liệu phiên bản của giáo trình được giữ để truy xuất nguồn gốc.

## Phần mềm và ghi công

- Mã ứng dụng V và phần kế thừa R-Trit được phân phối theo [GNU GPL phiên bản 3 hoặc mới hơn](../LICENSE). R-Trit do Long Ngo phát triển. Tệp R sinh ra mang theo mã chạy của thư viện.
- Bản công khai CVNSS4.0 Converter giữ nguyên [MIT License, Copyright (c) 2025 Long Ngo](../vendor/LICENSE-CVNSS.txt). Tác giả công trình CVNSS4.0 là Kiều Trường Lâm và Trần Tư Bình. Xem [công thức Chữ Việt Nhanh](https://chuvietnhanh.sourceforge.net/TomGonCongThucCVNSS.htm).
- Mã nguồn và quyền của R, WebR và các gói khác tuân theo giấy phép riêng của từng dự án. Các ví dụ minh họa quy tắc trên ngữ liệu nhỏ, không dùng làm điểm chuẩn chất lượng mô hình.
