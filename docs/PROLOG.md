# Giải mã theo ngữ cảnh với CVNSS4.0 và SWI-Prolog

**V 0.6.0 · Long Ngo · 14/12/2026**
[Phòng thực hành](https://xulytiengviet.github.io/ngonnguV/suy-luan.html) · [Bộ luật](../prolog/core.pl) · [Chương trình V](../examples/logic/phan-tich.vqn) · [SDK](../sdk/) · [Số đo](#hiệu-năng)

Với `xuv lij`, bảng chuẩn trả “xử lí”. Bộ luật dùng cặp “xử lý” để chọn ứng viên thứ hai của `lij`. Cả hai cách viết đều có thể gặp trong tiếng Việt. Lựa chọn ở đây minh họa quy ước biên tập có thể kiểm tra và thay đổi.

## Chạy trong năm phút

Mở [phòng suy luận](https://xulytiengviet.github.io/ngonnguV/suy-luan.html). Đổi **Cách đọc** và xem bằng chứng dưới mỗi câu. Trang tải gói SWI-Prolog/Wasm và xử lý nội dung tại máy. Trình soạn thảo 100 bài vẫn dùng chế độ chuẩn để giữ các đáp án cũ.

Trên máy, cài Node.js từ 20 và [SWI-Prolog](https://www.swi-prolog.org/download/stable) có thư viện HTTP/JSON. Debian hoặc Ubuntu có gói `swi-prolog-nox`. Cài thêm R từ 4.5 để chạy chương trình V. Dùng `SWIPL` và `RSCRIPT` nếu tệp thực thi nằm ngoài PATH. Trong PowerShell có thể đặt `$env:SWIPL = 'C:\Program Files\swipl\bin\swipl.exe'`.

~~~sh
node bin/v.mjs doctor
node bin/v.mjs --prolog run examples/logic/phan-tich.vqn
node bin/v.mjs --prolog=strict run examples/logic/phan-tich.vqn
node bin/v.mjs --prolog=canonical run examples/logic/phan-tich.vqn
~~~

Chạy từ thư mục gốc. Trên Linux x86-64, khi có Vlang, GCC và tệp tiêu đề R, có thể dùng thêm các lệnh sau.

~~~sh
npm run build:native
npm run test:native
node bin/v.mjs --prolog --vlang run examples/logic/phan-tich.vqn
~~~

### Bài thực hành có lời giải

**Đề bài.** Đọc một câu CVNSS4.0. Chọn cách đọc theo ngữ cảnh, thống kê tần số tiếng, đếm ký hiệu Base27 và kiểm tra chuyển đổi tam phân.

~~~v
câu là dữ_liệu("toiy ses hocr xuv lij tizb vidf")
kết_quả là giải_mã(câu)
in_ra(kết_quả)
tiếng là tách_tiếng(kết_quả)
in_ra(tần_số(tiếng))
mã là mã_số(mã_hóa(ghép(tiếng)))
in_ra(đếm_mã(mã + 1, 27))
in_ra(tất_cả(từ_tam_phân(tam_phân(mã)) == mã))
in_ra(bộ_tính())
~~~

1. Truyền nguyên câu vào `giải_mã`. Nếu tách tiếng trước, Prolog mất quan hệ giữa “xử” và “lý”. Với `--prolog`, kết quả là **tôi sẽ học xử lý tiếng việt**. Cặp “tôi sẽ” và cặp “sẽ học” cùng hỗ trợ cách đọc “sẽ”.
2. R tách tiếng, hạ chữ hoa và đếm. Bảy tiếng khác nhau có tần số 1. Ghép bằng một dấu cách trước khi mã hóa lại để loại dấu câu và xuống dòng khỏi bảng Base27 của bài học.
3. Chỉ số Base27 chạy từ 0 đến 26. Cộng 1 để đếm trên 27 ô của R. Tổng số đếm là 31, trong đó có 6 dấu cách. Ba trit cân bằng có trọng số 9, 3, 1. Kiểm tra vòng đi về trả `dugj` (đúng).
4. Dòng cuối báo `R` hoặc `R+Vlang`. R quản lý bộ nhớ. Khi bật Vlang, nhân tính toán nhận cả dãy qua ABI của R-Trit. Có thể thêm đường dẫn tệp dữ liệu sau tên chương trình. Bài này giả định phần mã hóa lại chỉ gồm a…z và khoảng trắng.

**Thử tiếp.** Đổi câu thành `xuv lij, lij`. Với `strict`, lần đầu trả “lý”, lần hai giữ `lij`. Với `context`, lần hai trả “lí”. Sự khác biệt nằm ở bằng chứng cho từng vị trí trong câu.

## Ranh giới của lõi

| Lớp | Trách nhiệm |
|---|---|
| [Bộ chuyển mã](../vendor/cvnss-converter.js) | Tra chữ theo NFC, cung cấp các ứng viên nguyên tiếng, ứng viên chuẩn, nguồn và cờ va chạm. Không sửa bảng gốc. |
| [Chuẩn bị dữ liệu](../src/logic.mjs) | Gom các mã và bộ ba trái, giữa, phải trùng nhau. Giữ vị trí và dấu phân cách tại máy gọi. |
| [SWI-Prolog](../prolog/core.pl) | Duyệt miền ứng viên, xác minh cả hai đầu của từng cặp, gom bằng chứng khác nhau và quyết định chọn hay giữ mã. |
| [Bộ chạy V](../src/prolog-cli.mjs) | Nối hàm giải mã trong R với một tiến trình SWI cho mỗi chương trình. Hỗ trợ cả chuỗi tạo khi chạy và vector. |
| [R và Vlang](../src/trit.R) | Tổng hợp thống kê, Base27, tam phân, RMS và khoảng cách sửa. Thư viện bản địa giữ nguyên ABI đã ghim. |
| [Python](../sdk/vlogic.py) và [TypeScript](../sdk/vlogic.mts) | Tái sử dụng phiên, truyền dữ liệu có cấu trúc và nhận kết quả theo đúng thứ tự. |

Bộ luật có **18 cặp tiếng minh họa**. Với một ứng viên ở vị trí giữa, luật chỉ chấp nhận một cặp nếu tiếng bên cạnh thực sự có trong miền ứng viên của nó. Dấu câu, xuống dòng và ranh giới giữa các bản ghi chặn quan hệ. Một hay nhiều bằng chứng cùng chỉ tới một ứng viên sẽ chọn ứng viên đó. Hai ứng viên cùng được hỗ trợ dẫn đến `conflict`. Ví dụ `nusx mis thadf` có “nước mỹ” ở bên trái và “mĩ thuật” ở bên phải, nên kết quả là “nước mis thuật”.

| Tình huống | `canonical` | `context` (mặc định của `--prolog`) | `strict` |
|---|---|---|---|
| Chỉ có một ứng viên đã biết | Chọn | Chọn | Chọn |
| Một ứng viên được ngữ cảnh hỗ trợ | Theo bảng | Chọn theo luật | Chọn theo luật |
| Không có bằng chứng cho mã mơ hồ | Theo bảng | Theo bảng | Giữ mã |
| Luật xung đột | Theo bảng | Giữ mã | Giữ mã |
| Không có mục nguồn | Tương thích bộ chuyển mã | Giữ mã | Giữ mã |

Nếu bỏ cờ `--prolog`, bộ chạy dùng từ điển cũ và không cần SWI. Khi đã bật cờ, lỗi khởi động SWI sẽ dừng chương trình. Chỉ dùng cờ này với lệnh chạy hoặc lô. Phiên dịch ra R độc lập, gỡ lỗi và WebR trong trình soạn thảo chính giữ chế độ chuẩn. Hàm kiểm tra khứ hồi gọi giải mã nên kết quả có thể tùy chế độ. Dữ liệu nhận diện, tên riêng hay tài liệu cần khôi phục nguyên văn phải giữ bản gốc. Không suy ngược chính xác mọi chuỗi từ biểu diễn nhiều-một.

## Giao thức dữ liệu

~~~sh
node bin/v.mjs logic < examples/logic/cau.ndjson
~~~

Trong PowerShell, dùng `Get-Content -Encoding utf8 examples/logic/cau.ndjson | node bin/v.mjs logic` với đầu ra UTF-8. Gửi một đối tượng JSON trên mỗi dòng. Chỉ trường `text` là bắt buộc. Ví dụ dưới thêm một quy ước riêng cho đúng yêu cầu này.

~~~json
{"text":"xuv lij","mode":"strict","pairs":[["xử","lí"]]}
~~~

Cặp mới trái với “xử lý” trong bộ luật nên kết quả giữ `lij`. Xóa `pairs` và chạy lại sẽ thấy “xử lý”. Tối đa 64 cặp, mỗi phần là một tiếng Quốc ngữ. Dữ liệu không được thực thi như câu lệnh Prolog. Để bổ sung quy tắc dùng lâu dài, sửa các sự kiện `pair/2` trong tệp luật và chạy lại kiểm thử trên cả hai nền.

- `version` bằng 1. `converter` ghi phiên bản CVNSS4.0. `output` giữ nguyên dấu câu và khoảng trắng. `stats` cho số tiếng, số mã phân biệt và số cửa sổ đã gửi.
- `words` liệt kê `code`, `candidates`, `canonical`, `critical`, `sources`, `selected`, `reason`, `evidence`. Chỉ số `start` và `end` tính theo đơn vị UTF-16 từ 0, không tính điểm cuối. `selected: null` nghĩa là giữ mã gốc. Với `unknown`, ứng viên do bộ chuyển mã trả về chỉ là dạng dự phòng.
- Lỗi từng dòng trả trường `error`. Kiểm tra trường này trước khi đọc dữ liệu. Khung quá 5 MiB làm đóng luồng. Mỗi lô tối đa 16.384 bản ghi, 524.288 đơn vị UTF-16, 65.536 tiếng và 16.384 dạng khác nhau. Một tiếng tối đa 256 đơn vị UTF-16. Thời hạn mặc định cho một yêu cầu SWI là 15 giây, cho một lần chạy V có R là 20 giây.
- Bộ nối R dùng khung UTF-8 dạng hex riêng. `vlogic()` mở một phiên cho một vector. Ưu tiên gọi một lần cho cả cột. Trong chương trình V, nhiều lần `giải_mã` dùng lại một phiên.

## Dùng từ R, Python và TypeScript

**R thuần** chạy từ thư mục gốc. Nếu chạy nơi khác, đặt biến môi trường `V_ROOT` trỏ vào thư mục gốc trước khi nạp SDK.

~~~r
source("sdk/vlogic.R", encoding="UTF-8")
x <- vlogic(c("xuv lij", "tizb vidf", "lij"), "strict")
stopifnot(identical(x, c("xử lý", "tiếng việt", "lij")))
table(x)
~~~

**Python 3.10+** chỉ cần thư viện chuẩn, Node và SWI-Prolog.

~~~python
from sdk.vlogic import VLogic

with VLogic() as client:
    result = client.analyze("xuv lij")
    print(result["output"], result["words"][1]["evidence"])
    assert client.analyze("ses", "strict")["words"][0]["selected"] is None
~~~

**TypeScript** dùng `openProlog` khi cần bằng chứng và `decodeCorpus` khi chỉ cần văn bản. Lưu ví dụ dưới dạng tệp `.mts` tại thư mục gốc. Chạy trực tiếp bằng Node 22.18 trở lên hoặc theo lệnh trong mục kiểm thử.

~~~ts
import {openProlog, decodeCorpus} from "./sdk/vlogic.mts";
const session = openProlog();
try {
  const result = await session.analyze({text:"xuv lij"});
  console.log(result.words[1].evidence);
} finally {
  session.close();
}
for await (const line of decodeCorpus(["xuv lij", "lij"], {mode:"strict"})) {
  console.log(line);
}
~~~

## Hiệu năng

[Chương trình đo](../benchmark/logic.mjs) · [Từng mẫu và SHA-256 đầu ra](../benchmark/results/logic.json)

Đo trên Linux x86-64, AMD EPYC 9V74, Node 24.24.0, SWI-Prolog 9.2.9, R 4.5.0, Vlang 0.5.1. Mỗi cấu hình bỏ lượt đầu, đảo thứ tự giữa các lượt và kiểm tra đầu ra trước khi nhận số đo. Bảng dùng trung vị 11 lượt cho suy luận và 7 lượt cho cả chương trình. Đơn vị là mili giây.

| Phép thử | Cách thứ nhất | Cách thứ hai |
|---|---:|---:|
| Một câu trong tiến trình Node có sẵn | Khởi động SWI mới 42,515 | Dùng lại phiên 0,596 |
| 256 câu, 832 tiếng, 12 cửa sổ khác nhau | 256 yêu cầu 30,815 | Một lô 0,744 |
| 810 mã khác nhau, mỗi mã một bản ghi | 810 yêu cầu 55,012 | Một lô 12,271 |
| Ví dụ V bảy tiếng, gồm khởi động R và SWI | R 200,25 | R + Vlang 213,82 |

Hai phép so lô đều dùng một phiên SWI đã khởi động, cùng chế độ xét ngữ cảnh và cùng đầu ra. Lô lặp nhanh hơn khoảng **41,4 lần**, lô mã phân biệt nhanh hơn **4,48 lần** so với gửi từng yêu cầu. Bộ lặp gồm bốn câu ngắn lặp 64 lần. Bộ mã phân biệt gắn phụ âm l vào mỗi mã vần khác nhau trong dữ liệu gốc và bản vá. Đây là đầu vào tổng hợp.

Nếu chỉ cần bảng chuẩn cho 256 câu lặp, JavaScript có bộ nhớ đệm mất 0,140 ms, bộ chuyển trực tiếp 1,128 ms, lô SWI chế độ chuẩn 0,597 ms. Với 810 mã riêng lẻ, tra trực tiếp mất 1,176 ms. Lúc này không có từ bên cạnh để suy luận. Chọn tra trực tiếp khi tác vụ chỉ đổi mã, bật SWI khi cần luật, ràng buộc hoặc bằng chứng.

Trên ví dụ ngắn, thời gian R + Vlang dao động từ 189,52 đến 295,94 ms, còn R từ 188,06 đến 238,69 ms. Chi phí khởi động nằm trong phép đo. Kết quả chưa cho thấy lợi thế của Vlang trên câu ngắn. Các số này không đo độ chính xác ngôn ngữ, tốc độ mô hình học máy hay hiệu năng trình duyệt.

## Kiểm tra và dùng ngoại tuyến

~~~sh
npm run test:logic
python3 test/logic-python.py
npm install --no-save --ignore-scripts --no-package-lock swipl-wasm@8.3.1 typescript@5.9.3
npx tsc --strict --noEmit --target es2022 --module nodenext --allowImportingTsExtensions test/logic-ts.mts
node --experimental-strip-types test/logic-ts.mts
node test/logic-wasm.mjs node_modules/swipl-wasm/dist/swipl/swipl-bundle.js
node benchmark/logic.mjs
~~~

SWI bản địa và Wasm dùng chung [core.pl](../prolog/core.pl). Phép thử so toàn bộ quyết định và bằng chứng của 817 đầu vào ở mỗi chế độ. Để chạy trang cục bộ, sao chép `node_modules/swipl-wasm/dist/swipl/swipl-bundle.js` vào `runtime/swipl-bundle.js`, rồi chạy `npm start` và mở [trang cục bộ](http://127.0.0.1:8173/suy-luan.html?local). Nếu dùng cả WebR ngoại tuyến, hãy cài [WebR](CONG-CU.md) trước khi thêm tệp vào thư mục runtime. Worker đối chiếu SHA-384 của tệp trước khi nạp.

Kết quả khớp giữa hai nền kiểm tra tính nhất quán của phần mềm. Độ chính xác khử mơ hồ cần đánh giá riêng bằng câu gán nhãn, có tách tập phát triển và tập kiểm tra, báo cáo tỷ lệ chọn đúng, giữ mã và xung đột cho từng nhóm vần.
