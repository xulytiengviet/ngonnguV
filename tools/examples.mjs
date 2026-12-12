// CQN source for maintaining the examples. Shipped .v programs use CVNSS4.0.
export const samples=[
 ['Tần số tiếng',2,'Tôi yêu tiếng Việt. Tôi học tiếng Việt mỗi ngày.',
`hàm phân_tích(câu) {
  tiếng là tách_tiếng(câu)
  trả_về tần_số(tiếng)
}

đoạn là dữ_liệu()
bảng là phân_tích(đoạn)
in_ra(bảng)`],
 ['Từ Quốc ngữ sang mã',6,'Tôi yêu tiếng Việt, tôi yêu Bến Tre!',
`gốc là dữ_liệu()
mã là mã_hóa(gốc)
in_ra(gốc)
in_ra(mã)
in_ra(giải_mã(mã))
in_ra(khớp_gốc(gốc))`],
 ['Mã nhiều cách đọc',8,'sẽ soec hề mồ mộ võ',
`gốc là tách_tiếng(dữ_liệu())
mã là mã_hóa(gốc)
mỗi tiếng trong riêng(mã) {
  nếu (va_chạm(tiếng)) {
    in_ra(tiếng, ứng_viên(tiếng))
  }
}
in_ra(khớp_gốc(gốc))
gói là giữ_gốc(gốc)
kiểm_tra(tất_cả(phục_hồi(gói) == gốc))`],
 ['Cụm tiếng liên tiếp',4,'tôi yêu tiếng Việt tôi học tiếng Việt',
`hàm thống_kê(câu, cỡ: 2) {
  trả_về câu |> tách_tiếng() |> nhóm_tiếng(cỡ) |> tần_số()
}
in_ra(thống_kê(dữ_liệu()))
in_ra(thống_kê(cỡ: 3, câu: dữ_liệu()))`],
 ['Tách từ theo từ điển',42,'Sinh viên học tiếng Việt tại Bến Tre.',
`kho là ["sinh viên", "tiếng việt", "bến tre"]
kết_quả là tách_từ(dữ_liệu(), kho)
in_ra(kết_quả)
in_ra(đếm(kết_quả))`],
 ['Đa dạng và lượng tin',11,'tôi yêu tiếng Việt tôi học tiếng Việt',
`tiếng là tách_tiếng(dữ_liệu())
nếu (đếm(tiếng) > 0) {
  in_ra(đếm(tiếng), đếm(riêng(tiếng)))
  in_ra(làm_tròn(đa_dạng(tiếng), 3))
  in_ra(làm_tròn(lượng_tin(tiếng), 3))
} khác {
  in_ra(0)
}`],
 ['Thống kê độ dài',1,'Tôi đang học xử lý tiếng Việt',
`dài là dữ_liệu() |> tách_tiếng() |> độ_dài()
in_ra(dài)
in_ra(tổng(dài), trung_bình(dài))
in_ra(trung_vị(dài), độ_lệch_chuẩn(dài))
in_ra(phân_vị(dài, [0.25, 0.5, 0.75]))`],
 ['Sai số nhận dạng tiếng',79,'tôi yêu tiếng Việt',
`gốc là tách_tiếng(dữ_liệu())
đoán là tách_tiếng("tôi yêu Việt")
in_ra(tỉ_lệ_lỗi(gốc, đoán))
in_ra(tương_đồng(gốc, đoán))
in_ra(khoảng_cách_chữ("tiếng", "tiêng"))`],
 ['Khôi phục ba trit',9,'',
`số là khoảng(0, 26)
bộ là tam_phân(số)
in_ra(đầu(bộ, 5))
đọc_lại là từ_tam_phân(bộ)
kiểm_tra(tất_cả(đọc_lại == số))
in_ra(đếm(đọc_lại))`],
 ['Hai phần dư',10,'',
`số là khoảng(0, 107)
cặp là cặp_dư(số)
in_ra(đầu(cặp, 5))
in_ra(tất_cả(từ_cặp_dư(cặp) == số))`],
 ['Ma trận và lượng tử hóa',14,'',
`trọng_số là [-0.9, -0.1, 0.2, 0.8]
ba_mức là lượng_tử(trọng_số, 0.3)
bảng là ma_trận(ba_mức, 2, 2)
in_ra(bảng)
in_ra(nhân_ma_trận(bảng, chuyển_vị(bảng)))`],
 ['Dự đoán tiếng kế tiếp',15,'tôi học tiếng việt\ntôi học toán\nem học tiếng việt',
`các_câu là tách(dữ_liệu(), "\\n")
bảng là chuyển_tiếp(các_câu)
in_ra(làm_tròn(bảng, 3))
in_ra(làm_tròn(tổng_hàng(bảng), 6))`],
 ['Giải mã chuỗi trạng thái',17,'',
`chuyển là ma_trận([0.8,0.1,0.1, 0.1,0.8,0.1, 0.1,0.1,0.8], 3, 3)
phát là ma_trận([0.85,0.1,0.05, 0.1,0.8,0.1, 0.05,0.1,0.85], 3, 3)
đầu_vào là [1,1,2,1,1]
đều là lặp_lại(1/3, 3)
in_ra(đường_tốt_nhất(đầu_vào, chuyển, phát, đều))`],
 ['Bỏ dấu và đếm dung lượng',31,'Trường Đại học ở Bến Tre',
`gốc là chuẩn_hóa(dữ_liệu())
in_ra(gốc)
in_ra(bỏ_dấu(gốc))
in_ra(mã_hóa(gốc))
in_ra(dung_lượng(gốc), dung_lượng(mã_hóa(gốc)))`],
 ['Vòng lặp và điều kiện',3,'tôi học xử lý tiếng Việt',
`dòng là tách_tiếng(dữ_liệu())
vị là 0
khi (vị < đếm(dòng)) {
  vị là vị + 1
  nếu (độ_dài(dòng[vị]) < 3) { tiếp }
  in_ra(dòng[vị])
  nếu (vị == 5) { dừng }
}`],
 ['Đánh giá nhãn',23,'',
`gốc là [đúng, sai, đúng, sai]
đoán là [đúng, đúng, đúng, sai]
in_ra(điểm_hài_hòa(gốc, đoán))
in_ra(vị_trí(gốc và không đoán))`]
];
