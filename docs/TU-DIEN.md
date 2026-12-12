# Từ điển V · CVNSS4.0

Bảng này được sinh từ danh mục thực thi bằng bộ chuyển mã 5.0.0-audit-safe. Dấu `?` chỉ đối số có thể bỏ qua. Dấu `…` cho phép nhiều đối số theo vị trí. Hai ký hiệu này chỉ dùng trong tài liệu.

## 21 từ khóa

| V | Quốc ngữ | Cách dùng |
|---|---|---|
| `hagk` | hằng | Khai báo tên chỉ gán một lần |
| `koib` | khối | Nhóm các hàm trong không gian tên |
| `thuv_laml` | thử làm | Chạy khối có thể phát sinh lỗi |
| `batx_loig` | bắt lỗi | Xử lý lỗi trong khối thử |
| `haml` | hàm | Khai báo hàm |
| `traz_ved` | trả về | Trả kết quả của hàm |
| `lal` | là | Gán giá trị |
| `neub` | nếu | Rẽ nhánh theo điều kiện |
| `kac` | khác | Nhánh thay thế |
| `ki` | khi | Lặp khi còn đúng |
| `moig` | mỗi | Duyệt từng phần tử |
| `trogp` | trong | Dãy được duyệt |
| `zugk` | dừng | Ra khỏi vòng lặp |
| `tifb` | tiếp | Chuyển đến lượt sau |
| `dugj` | đúng | Giá trị đúng |
| `sai` | sai | Giá trị sai |
| `rogg` | rỗng | Đối tượng rỗng |
| `thiwb` | thiếu | Giá trị bị thiếu |
| `val` | và | Hội theo phần tử |
| `hash` | hoặc | Tuyển theo phần tử |
| `kogy` | không | Phủ định |

## 137 hàm

### Dữ liệu

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `in_ra(…)` | in ra | In lần lượt các kết quả |
| `zuw_liwf(mach_dihr?)` | dữ liệu | Đọc đầu vào, dùng mặc định nếu trống |
| `zays(…)` | dãy | Ghép các phần tử thành một dãy |
| `zahp_sakj(…)` | danh sách | Giữ các đối tượng khác kiểu trong một danh sách |
| `layb(zays, vir_trij)` | lấy | Lấy một phần tử theo tên hoặc vị trí |
| `kozz(daud, cujb, busx?)` | khoảng | Tạo dãy số, mặc định tự chọn chiều |
| `laph_lair(zays, land)` | lặp lại | Lặp lại cả dãy |
| `demb(zays)` | đếm | Số phần tử |
| `rizy(zays)` | riêng | Loại các phần tử trùng |
| `teny(zays)` | tên | Tên các phần tử |
| `daoz(zays)` | đảo | Đảo thứ tự |
| `sapx_xepb(zays, jamz?)` | sắp xếp | Sắp theo thứ tự tăng hoặc giảm |
| `daud(zays, sob?)` | đầu | Lấy các phần tử đầu |
| `cujb(zays, sob?)` | cuối | Lấy các phần tử cuối |
| `vir_trij(diwd_cilf)` | vị trí | Chỉ số có điều kiện đúng |
| `thusf(zays, tapf)` | thuộc | Kiểm tra từng phần tử thuộc tập |
| `chonr(diwd_cilf, coj, kac)` | chọn | Chọn theo từng điều kiện |
| `tatb_caz(zays)` | tất cả | Mọi phần tử đều đúng |
| `batb_cil(zays)` | bất kỳ | Ít nhất một phần tử đúng |
| `bir_thiwb(zays)` | bị thiếu | Đánh dấu phần tử thiếu |
| `sagp_sob(zays)` | sang số | Chuyển sang số thực |
| `sagp_chuw(zays)` | sang chữ | Chuyển sang văn bản |
| `civq_tra(diwd_cilf)` | kiểm tra | Báo lỗi khi điều kiện không đúng |

### Tính toán

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `togq(zays)` | tổng | Cộng các phần tử |
| `tikj(zays)` | tích | Nhân các phần tử |
| `trugp_bihl(zays)` | trung bình | Trung bình cộng |
| `trugp_vir(zays)` | trung vị | Trung vị của dãy |
| `fuzo_sai(zays)` | phương sai | Phương sai mẫu |
| `dof_lekf_chalq(zays)` | độ lệch chuẩn | Độ lệch chuẩn mẫu |
| `fany_vir(zays, xac_sadb)` | phân vị | Phân vị mẫu |
| `tuzo_qan(traij, faiz)` | tương quan | Hệ số tương quan Pearson |
| `nhoz_nhatb(zays)` | nhỏ nhất | Giá trị nhỏ nhất |
| `lonx_nhatb(zays)` | lớn nhất | Giá trị lớn nhất |
| `cuch_dair(zays)` | cực đại | Vị trí cực đại đầu tiên |
| `togq_zond(zays)` | tổng dồn | Tổng tích lũy |
| `laml_tronl(sob, chuw_sob?)` | làm tròn | Làm tròn theo số chữ số thập phân |
| `trir_tydf_doib(zays)` | trị tuyệt đối | Giá trị tuyệt đối |
| `cano(zays)` | căn | Căn bậc hai |
| `mus(zays)` | mũ | Hàm mũ tự nhiên |
| `loy_ga(zays, coo_sob?)` | lô ga | Lôgarit, mặc định cơ số tự nhiên |
| `zaub(zays)` | dấu | Dấu của các số |
| `ma_tranf(zays, hagl, cotf)` | ma trận | Điền ma trận theo hàng |
| `chylq_vir(bagz)` | chuyển vị | Chuyển vị ma trận |
| `nhany_ma_tranf(traij, faiz)` | nhân ma trận | Tích ma trận |
| `togq_hagl(bagz)` | tổng hàng | Tổng từng hàng |
| `togq_cotf(bagz)` | tổng cột | Tổng từng cột |
| `sob_hagl(bagz)` | số hàng | Số hàng |
| `sob_cotf(bagz)` | số cột | Số cột |

### Tiếng Việt

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `takj_tizb(vano_banz)` | tách tiếng | Tách dãy chữ và dấu tổ hợp, hạ chữ hoa |
| `demb_tizb(vano_banz)` | đếm tiếng | Đếm số tiếng theo quy tắc tách |
| `takj_tuk(vano_banz, tuk_dilq)` | tách từ | Ghép dài nhất từ trái qua phải theo từ điển |
| `nhomj_tizb(zays, cow?)` | nhóm tiếng | Các cụm liên tiếp, mặc định hai tiếng |
| `tand_sob(zays)` | tần số | Bảng đếm giảm dần, đồng hạng giữ thứ tự gặp |
| `tand_sadb(zays)` | tần suất | Tỉ lệ xuất hiện |
| `da_zagr(zays)` | đa dạng | Số loại chia số lượt |
| `luzh_tin(zays)` | lượng tin | Entropy Shannon theo bit |
| `tuzo_dogd(traij, faiz)` | tương đồng | Cosin giữa hai vectơ tần số |
| `tiz_lef_loig(gocb, dolj)` | tỉ lệ lỗi | Khoảng cách sửa trên dãy chia độ dài gốc |
| `kozz_cakj_chuw(gocb, dolj)` | khoảng cách chữ | Khoảng cách sửa theo ký tự |
| `chalq_hoaj(vano_banz)` | chuẩn hóa | Chuẩn Unicode NFC, giữ nguyên chữ hoa |
| `boz_zaub(vano_banz)` | bỏ dấu | Bỏ dấu tiếng Việt, đổi đ thành d |
| `chuw_thuzk(vano_banz)` | chữ thường | Chuyển về chữ thường |
| `chuw_hoa(vano_banz)` | chữ hoa | Chuyển về chữ hoa |
| `dof_zail(vano_banz)` | độ dài | Số ký tự theo điểm mã |
| `zugp_luzh(vano_banz)` | dung lượng | Số byte khi lưu bằng UTF-8 |
| `catx(vano_banz, daud, cujb)` | cắt | Cắt chuỗi, lấy cả hai đầu |
| `takj(vano_banz, wano)` | tách | Tách theo chuỗi cố định |
| `gep(zays, wano?)` | ghép | Ghép dãy bằng dấu cách hoặc chuỗi đã chọn |
| `chuax(vano_banz, maug)` | chứa | Tìm mẫu cố định |
| `thay(vano_banz, cus, moix)` | thay | Thay mọi chuỗi khớp phần cũ |

### CVNSS4.0

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `mas_hoaj(vano_banz)` | mã hóa | Từ Quốc ngữ sang CVNSS4.0 |
| `jaiz_mas(mas)` | giải mã | Đọc theo phương án mặc định |
| `ugx_vily(mas)` | ứng viên | Liệt kê các cách đọc của một mã tiếng |
| `va_chamr(mas)` | va chạm | Đánh dấu mã tiếng có nhiều cách đọc |
| `kopx_gocb(vano_banz)` | khớp gốc | So sánh nguyên văn sau hai chiều chuyển mã |
| `juw_gocb(vano_banz)` | giữ gốc | Lưu bản gốc và mã để phục hồi |
| `fucr_hoid(goij)` | phục hồi | Lấy nguyên văn đã giữ, có đối chiếu mã |

### R-Trit

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `tam_fany(zays)` | tam phân | Từ 0 đến 26 sang ba trit cân bằng |
| `tuk_tam_fany(bagz)` | từ tam phân | Từ mỗi bộ ba trit về số |
| `caph_zuo(zays)` | cặp dư | Phần dư theo 4 và 27 trên miền 0 đến 107 |
| `tuk_caph_zuo(bagz)` | từ cặp dư | Khôi phục số từ cặp phần dư |
| `luzh_tuv(zays, wuzw)` | lượng tử | Lượng tử hóa thành âm một, không và một |
| `xac_sadb(zays)` | xác suất | Chuẩn hóa bằng hàm mũ ổn định |
| `chylq_tifb(vano_banz, hef_sob?)` | chuyển tiếp | Ma trận Markov có làm trơn |
| `duzk_totb_nhatb(qan_sat, chylq, fat, daud)` | đường tốt nhất | Giải mã Viterbi với ba trạng thái |
| `divq_hail_hoal(gocb, dolj)` | điểm hài hòa | Điểm F1 cho hai dãy đúng sai |

### Dãy và thống kê

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `ganx_teny(zays, teny)` | gắn tên | Đặt tên cho từng giá trị |
| `thux_tuh(zays, jamz?)` | thứ tự | Chỉ số để sắp xếp, giữ thứ tự khi đồng hạng |
| `timl_vir_trij(zays, bagz)` | tìm vị trí | Vị trí khớp đầu tiên trong bảng |
| `layb_hagl(bagz, hagl)` | lấy hàng | Trích một hàng theo tên hoặc số |
| `layb_cotf(bagz, cotf)` | lấy cột | Trích một cột theo tên hoặc số |
| `fand_wyly(sob)` | phần nguyên | Làm tròn xuống |
| `fany_vir_maug(xac_sadb, bacf)` | phân vị mẫu | Phân vị phân bố t của Student |
| `dujy_bihl_fuzo(divq, bacf)` | đuôi bình phương | Xác suất đuôi phải của phân bố chi bình phương |
| `tikj_wojl(traij, faiz)` | tích ngoài | Ma trận mọi tích từng cặp phần tử |
| `duzk_cheoj(bagz)` | đường chéo | Lấy đường chéo chính của ma trận |
| `layb_maug_caph(dof_zail, trusx, sau, ludh, hatr)` | lấy mẫu cặp | Bootstrap ghép cặp chênh lệch tỉ lệ lỗi |

### Văn bản và nhãn

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `divq_mas(chuw)` | điểm mã | Dãy điểm mã Unicode dạng U+ |
| `hef_mujk_sauj(chuw)` | hệ mười sáu | Đọc các byte UTF-8 thành HEX |
| `tuk_hef_mujk_sauj(mas)` | từ hệ mười sáu | Giải HEX về văn bản UTF-8 hợp lệ |
| `takj_cauy(cauy, vidb_tatx)` | tách câu | Tách sau dấu kết câu, bảo vệ danh sách viết tắt |
| `rahp_joix(tuk)` | ranh giới | Chỉ số biên nội bộ với từ nối bằng gạch dưới |
| `nhans_bily(tuk)` | nhãn biên | Nhãn đầu, giữa, cuối hoặc đơn cho từng tiếng |
| `ganx_thuch_theq(tizb, teny, lojr)` | gắn thực thể | Gán nhãn BIO bằng mục từ dài nhất |
| `loig_nhans(nhans)` | lỗi nhãn | Tìm vị trí nhãn BIO không hợp lệ |
| `gopf_lild(zays)` | gộp liền | Giữ một phần tử cho mỗi đoạn giống nhau |
| `docr_chuw_sob(cauy)` | đọc chữ số | Đọc theo từng chữ số và giữ số không ở đầu |
| `gonr_tragx(cauy)` | gọn trắng | Gộp khoảng trắng, bỏ khoảng trắng ở hai đầu |
| `che_lily_hef(cauy)` | che liên hệ | Che email và chuỗi mười chữ số bắt đầu bằng 0 |

### Biểu diễn ngữ cảnh

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `demb_theo_cauy(cac_cauy)` | đếm theo câu | Ma trận đếm theo văn bản và tiếng |
| `dogd_hilf(cac_cauy, banj_cihj)` | đồng hiện | Đếm cặp ngữ cảnh trong từng câu |
| `fany_ras(bagz, hagr)` | phân rã | Vectơ từ và ma trận phục dựng từ SVD |
| `haml_cogp(zays)` | hàm cong | Ánh xạ logistic vào khoảng từ 0 đến 1 |

### Âm thanh

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `hagk_sob_tronl()` | hằng số tròn | Hằng số π |
| `haml_sin(goc)` | hàm sin | Giá trị sin, góc tính bằng radian |
| `haml_coy_sin(goc)` | hàm cô sin | Giá trị cosin, góc tính bằng radian |
| `chehy_lekf(zays)` | chênh lệch | Lấy hiệu hai phần tử kề nhau |
| `chia_deud(daud, cujb, cow)` | chia đều | Dãy cách đều, gồm cả hai đầu khi cỡ lớn hơn một |
| `foq_bily_dof(sogj)` | phổ biên độ | Độ lớn biến đổi Fourier một phía, chưa chuẩn hóa |
| `we_thuv(sogj, tand_sob)` | nghe thử | Tạo bản nghe WAV trên trình duyệt khi chạy bài |

### Toàn vẹn dữ liệu

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `bamo(chuw)` | băm | Băm chuỗi UTF-8 bằng SHA-256 |
| `bamo_coj_koaj(chuw, koaj)` | băm có khóa | HMAC-SHA-256 với khóa minh họa |

### Hợp đồng kiểu và lỗi

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `ciwq(jaj_trir)` | kiểu | Tên kiểu hiện tại, ưu tiên giá trị đơn |
| `baoj_loig(loik)` | báo lỗi | Báo lỗi do chương trình yêu cầu |
| `mas_loig(loig)` | mã lỗi | Mã ổn định của lỗi đã bắt |
| `zogl_loig(loig)` | dòng lỗi | Số dòng phát sinh lỗi |
| `loik_loig(loig)` | lời lỗi | Nội dung chẩn đoán lỗi đã bắt |

### Ngôn ngữ V

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `ciwq_cuaz(jaj_trir)` | kiểu của | Tên kiểu CVNSS4.0 của giá trị lúc chạy |
| `civq_ciwq(jaj_trir, maug)` | kiểm kiểu | Trả giá trị nếu cùng kiểu với mẫu, báo lỗi nếu khác |
| `ap_zugr(zays, haml)` | áp dụng | Gọi hàm một đối số theo thứ tự và trả danh sách |
| `thuv(jaj_trir, thay_theb)` | thử | Chỉ tính biểu thức thay thế khi gặp lỗi lúc chạy |
| `bof_tihj()` | bộ tính | Chế độ của phiên R hoặc R+Vlang |

### Base27 và xử lý theo lô

| Chữ ký V | Tên Quốc ngữ | Công dụng |
|---|---|---|
| `mas_sob(mas)` | mã số | Đổi a…z và dấu cách của bài 040 thành số 0…26 |
| `cij_hiwf(zays)` | ký hiệu | Ghép dãy số Base27 thành chuỗi ký hiệu bài 040 |
| `demb_mas(zays, cow)` | đếm mã | Đếm ID từ 1 đến cỡ, giữ cả ô bằng 0 |
| `mucx_kugp(bagz)` | mức khung | Tính căn trung bình bình phương cho từng cột |
| `tiz_lef_loy(gocb, dolj)` | tỉ lệ lô | Mỗi cột là một cặp dãy ID, chia khoảng cách sửa cho số hàng gốc |

## Ví dụ gốc

Xem thêm [100 bài thực hành](100-BAI.md).

Trong thư mục gốc, chạy từng dòng bằng Node.js và Rscript. Có thể sửa tệp văn bản UTF-8 hoặc dùng tệp riêng.

| Ví dụ | Lệnh | Bài liên quan |
|---|---|---|
| [Tần số tiếng](../examples/01_tand_sob_tizb.v) | `node bin/v.mjs chayr examples/01_tand_sob_tizb.v examples/01_tand_sob_tizb.txt` | [2](https://xulytiengviet.github.io/R-Trit/#bai-002) |
| [Từ Quốc ngữ sang mã](../examples/02_tuk_qocb_wuw_sagp_mas.v) | `node bin/v.mjs chayr examples/02_tuk_qocb_wuw_sagp_mas.v examples/02_tuk_qocb_wuw_sagp_mas.txt` | [6](https://xulytiengviet.github.io/R-Trit/#bai-006) |
| [Mã nhiều cách đọc](../examples/03_mas_nhiwd_cakj_docr.v) | `node bin/v.mjs chayr examples/03_mas_nhiwd_cakj_docr.v examples/03_mas_nhiwd_cakj_docr.txt` | [8](https://xulytiengviet.github.io/R-Trit/#bai-008) |
| [Cụm tiếng liên tiếp](../examples/04_cumr_tizb_lily_tifb.v) | `node bin/v.mjs chayr examples/04_cumr_tizb_lily_tifb.v examples/04_cumr_tizb_lily_tifb.txt` | [4](https://xulytiengviet.github.io/R-Trit/#bai-004) |
| [Tách từ theo từ điển](../examples/05_takj_tuk_theo_tuk_dilq.v) | `node bin/v.mjs chayr examples/05_takj_tuk_theo_tuk_dilq.v examples/05_takj_tuk_theo_tuk_dilq.txt` | [42](https://xulytiengviet.github.io/R-Trit/#bai-042) |
| [Đa dạng và lượng tin](../examples/06_da_zagr_val_luzh_tin.v) | `node bin/v.mjs chayr examples/06_da_zagr_val_luzh_tin.v examples/06_da_zagr_val_luzh_tin.txt` | [11](https://xulytiengviet.github.io/R-Trit/#bai-011) |
| [Thống kê độ dài](../examples/07_thogb_cey_dof_zail.v) | `node bin/v.mjs chayr examples/07_thogb_cey_dof_zail.v examples/07_thogb_cey_dof_zail.txt` | [1](https://xulytiengviet.github.io/R-Trit/#bai-001) |
| [Sai số nhận dạng tiếng](../examples/08_sai_sob_nhanf_zagr_tizb.v) | `node bin/v.mjs chayr examples/08_sai_sob_nhanf_zagr_tizb.v examples/08_sai_sob_nhanf_zagr_tizb.txt` | [79](https://xulytiengviet.github.io/R-Trit/#bai-079) |
| [Khôi phục ba trit](../examples/09_koiy_fucr_ba_trit.v) | `node bin/v.mjs chayr examples/09_koiy_fucr_ba_trit.v` | [9](https://xulytiengviet.github.io/R-Trit/#bai-009) |
| [Hai phần dư](../examples/10_hai_fand_zuo.v) | `node bin/v.mjs chayr examples/10_hai_fand_zuo.v` | [10](https://xulytiengviet.github.io/R-Trit/#bai-010) |
| [Ma trận và lượng tử hóa](../examples/11_ma_tranf_val_luzh_tuv_hoaj.v) | `node bin/v.mjs chayr examples/11_ma_tranf_val_luzh_tuv_hoaj.v` | [14](https://xulytiengviet.github.io/R-Trit/#bai-014) |
| [Dự đoán tiếng kế tiếp](../examples/12_zuh_dolj_tizb_ceb_tifb.v) | `node bin/v.mjs chayr examples/12_zuh_dolj_tizb_ceb_tifb.v examples/12_zuh_dolj_tizb_ceb_tifb.txt` | [15](https://xulytiengviet.github.io/R-Trit/#bai-015) |
| [Giải mã chuỗi trạng thái](../examples/13_jaiz_mas_chujg_tragr_thaij.v) | `node bin/v.mjs chayr examples/13_jaiz_mas_chujg_tragr_thaij.v` | [17](https://xulytiengviet.github.io/R-Trit/#bai-017) |
| [Bỏ dấu và đếm dung lượng](../examples/14_boz_zaub_val_demb_zugp_luzh.v) | `node bin/v.mjs chayr examples/14_boz_zaub_val_demb_zugp_luzh.v examples/14_boz_zaub_val_demb_zugp_luzh.txt` | [31](https://xulytiengviet.github.io/R-Trit/#bai-031) |
| [Vòng lặp và điều kiện](../examples/15_vogl_laph_val_diwd_cilf.v) | `node bin/v.mjs chayr examples/15_vogl_laph_val_diwd_cilf.v examples/15_vogl_laph_val_diwd_cilf.txt` | [3](https://xulytiengviet.github.io/R-Trit/#bai-003) |
| [Đánh giá nhãn](../examples/16_dahj_jaj_nhans.v) | `node bin/v.mjs chayr examples/16_dahj_jaj_nhans.v` | [23](https://xulytiengviet.github.io/R-Trit/#bai-023) |
