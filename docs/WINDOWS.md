# Ngôn ngữ V 0.4.1 cho Windows

[Tải các tệp phát hành](https://github.com/xulytiengviet/ngonnguV/releases/tag/v0.4.1-windows) · [Hướng dẫn sử dụng](../windows/HUONG-DAN.txt) · [Quy trình tự động](../.github/workflows/windows.yml)

## Khác biệt với mã nguồn 0.6.0

Liên kết tải chỉ tới phiên bản Windows 0.4.1. Khi dựng mã 0.6.0 từ nhánh chính, chương trình nhận thêm tệp Quốc ngữ `.vqn` khi mở hoặc chạy với `--run`. Trình đóng gói dùng bản trình duyệt `dist/webr.js` trong gói npm 0.6.0 và kiểm tra SHA-256 trước khi đặt tên `webr.mjs`. Không cần tải thêm mô-đun khởi động từ CDN. Bộ thử có thêm một lệnh chạy tệp `.vqn` với dữ liệu UTF-8. Công cụ dòng lệnh Node cho dự án nhiều tệp được [mô tả riêng](CONG-CU.md).

## Chọn đúng kiến trúc

| Hệ điều hành | Gói | Mã PE | Môi trường thử |
|---|---|---|---|
| Windows x64 | win-x64 | 0x8664 | Tiến trình 64 bit trên Windows Server 2025 x64 |
| Windows x86 | win-x86 | 0x014c | Tiến trình 32 bit qua WOW64 trên cùng môi trường |

Tệp Setup.exe cài cho tài khoản hiện tại, có mục trong Start và hỗ trợ gỡ cài đặt. Bản Portable.zip phải giải nén nguyên thư mục trước khi mở V.exe. Cả hai dùng [.NET Framework 4.8](https://dotnet.microsoft.com/download/dotnet-framework/net48) và [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). Quy trình chưa thử trên Windows 32 bit thuần. Giới hạn bộ nhớ của tiến trình 32 bit có thể ảnh hưởng đến chương trình lớn.

## Cách chương trình chạy

V.exe là ứng dụng Windows Forms. WebView2 ánh xạ địa chỉ nội bộ `https://ngonnguv.example/` tới thư mục `site` trong bộ cài. Chương trình không mở cổng HTTP trên máy. Các phép tính chạy trên WebR 0.6.0 của bộ cài. X86 và x64 là kiến trúc của bộ cài, tiến trình V và thư viện nạp WebView2. Cả hai dùng cùng máy ảo WebAssembly và cùng mã Vlang biên dịch thành Wasm. Ứng dụng không cần trình biên dịch Vlang hay Rscript trên máy người dùng.

Đường dẫn tệp do người dùng chọn được đọc khi mở V.exe với đối số .v. Chỉ bấm chạy mới thực thi mã trong trình soạn thảo. Lệnh `--run` yêu cầu chạy ngay, nhận tệp đầu vào UTF-8 tùy chọn. Các liên kết tài liệu bên ngoài cần kết nối mạng. Phiên chạy không yêu cầu kết nối tới máy chủ xử lý tiếng Việt.

## Tái lập và thử

Dùng bản sao sạch của tag `v0.4.1-windows` trên Windows x64, PowerShell 7.4 trở lên, Node.js 22, .NET Framework 4.8, WebView2 và tar. Cần mạng khi dựng. Tập lệnh tải SDK Microsoft.Web.WebView2 1.0.3537.50, gói npm webr 0.6.0, [mô-đun khởi động trình duyệt cùng phiên bản](https://webr.r-wasm.org/v0.6.0/webr.mjs) và trình biên dịch Inno Setup 7.1.1. Kiểm tra SHA-256 hoặc SHA-512 trước khi giải nén hoặc chạy. Tập lệnh cài Inno Setup cho người dùng hiện tại. Mỗi lần dựng cần thư mục làm việc mới.

~~~powershell
$work = Join-Path $env:TEMP ('ngonnguv-' + [guid]::NewGuid())
./windows/build.ps1 -Work $work
Get-ChildItem "$work\out"
~~~

Trong máy thử riêng, chạy `./windows/test.ps1 -Work $work`. Quy trình cài và gỡ cả hai bản. Dùng tài khoản kiểm thử chưa có bản V của người sử dụng. Quy trình trên GitHub chạy trên máy tạm mới cho mỗi lượt.

- Kiểm tra mã PE của bộ cài, V.exe và WebView2Loader.dll.
- Cài vào thư mục có dấu và khoảng trắng. Khởi động chính V.exe để tạo báo cáo. Kiểm tra SHA-256 cho 100 tệp, đối chiếu mã với CVNSS4.0 chuyển từ bản Quốc ngữ và chạy bằng trình dịch dùng trong IDE. So văn bản với kết quả R sau khi bỏ khoảng trắng cuối. Kiểm tra đầu WAV, số kênh, PCM 16 bit và kích thước dữ liệu của 10 bài âm thanh. Mã băm WAV được lưu để đối chiếu, chưa đánh giá chất lượng nghe.
- Thử dữ liệu có dấu ngoài ví dụ mặc định, chương trình sai cú pháp, mã thoát và vị trí lỗi. So từng tệp trong ZIP với bản cài. Chạy lại cả 100 bài trên bản ZIP. Kiểm tra việc từ chối một tệp bị thay đổi trong bản sao thử riêng. Gỡ cài đặt.
- Xem các trường `arch`, `os64`, `webview`, `passed`, `audio` và `results` trong hai tệp audit. Các bước kiểm thử này không thay thế một cuộc kiểm toán bảo mật độc lập.

## Xác thực tệp tải

Trong PowerShell, dùng `Get-FileHash .\\NgonNguV-0.4.1-win-x64-Setup.exe -Algorithm SHA256` rồi đối chiếu với dòng cùng tên trong SHA256SUMS. Dùng tên x86 khi tải gói 32 bit. Windows chưa có chứng thư ký mã Authenticode cho bản này. Giữ các thiết lập an toàn của Windows.

Tệp SHA256SUMS có chữ ký RSA-PSS riêng cho bộ phát hành Windows. Dùng OpenSSL để kiểm tra chữ ký từ thư mục đã tải đủ tệp.

~~~sh
openssl dgst -sha256 -verify windows-public.pem -signature SHA256SUMS.sig -sigopt rsa_padding_mode:pss -sigopt rsa_pss_saltlen:32 SHA256SUMS
sha256sum -c SHA256SUMS
~~~

Khóa công khai do quy trình phát hành sinh riêng từng lần. Đối chiếu dấu vân tay của danh mục qua kênh độc lập. Chữ ký này xác minh tính toàn vẹn, chưa chứng thực danh tính nhà phát hành. V.exe cũng kiểm tra danh mục tệp cục bộ trước khi mở trình soạn thảo.

Báo cáo ClamAV.txt nêu cơ sở dữ liệu và số tệp đã quét, gồm bộ cài, ZIP và các tệp đã giải nén. Defender.txt ghi kết quả nếu Microsoft Defender khả dụng trên máy dựng. Mỗi phép quét chỉ phản ánh công cụ, bộ nhận diện và thời điểm chạy.

## Nguồn đi kèm

Xem [giấy phép dự án](../LICENSE), [CVNSS4.0](../vendor/LICENSE-CVNSS.txt), [WebR 0.6.0](https://github.com/r-wasm/webr/tree/v0.6.0), [mã nguồn R](https://cran.r-project.org/src/base/R-4/), [WebView2 SDK](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.3537.50) và thư mục licenses trong bản cài.
