// Each snippet is converted with the same converter as user programs.
// Expected values are independent fixtures used in R, native and WebR checks.
import {fromCqn} from '../src/parser.mjs';
export const labs=[
  ['base27','CVNSS4.0 và Base27',
    'Mỗi ký hiệu chiếm một hàng ba trit. Thử thay “tiếng” bằng “tôi yêu tiếng việt”.',
`hằng câu là "tiếng"
mã là mã_hóa(câu)
x là mã_số(mã)
a là tam_phân(x)
b là ký_hiệu(từ_tam_phân(a))
kiểm_tra(b == mã)
in_ra(mã, x, đếm(a), b)`,
'tizb\n19 8 25 1\n12\ntizb'],
  ['khoi','Khối và hằng',
    'Hai hàm cùng tên thuộc hai khối. Thử gán lại n để đọc vị trí lỗi.',
`khối a {
  hàm đo(x) { trả_về tổng(x) }
}
khối b {
  hàm đo(x) { trả_về trung_bình(x) }
}
hằng n là [2,4,6]
in_ra(a.đo(n), b.đo(n))`,
'12\n4'],
  ['ham','Hàm giữ phạm vi',
    'Mỗi lần tạo hàm, R giữ lại một môi trường riêng cho tham số đầu vào. Đổi 3 thành 10 và dự đoán kết quả.',
`hàm tạo(k) {
  trả_về hàm(x) { trả_về x + k }
}
f là tạo(3)
g là tạo(7)
a là áp_dụng([1,2,3], f)
in_ra(kiểu_của(f), f(1), g(1), lấy(a, 3))`,
'haml\n4\n8\n6'],
  ['kieu','Kiểu và xử lý lỗi',
    'Mẫu 0 yêu cầu kiểu số. Thử chuyển x bằng sang_số trước khi kiểm tra.',
`x là "27"
in_ra(kiểu_của(x), kiểu_của(sang_số(x)))
a là thử(kiểm_kiểu(x, 0), -1)
b là thử(mã_số("Việt!"), "ngoài bảng")
in_ra(a, b)`,
'chuw\nsob\n-1\nngoài bảng'],
  ['lo','Xử lý theo lô',
    'Hai cột là hai cặp dãy ID. Chỉ cột đầu sai một trong hai vị trí. Hai khung âm thanh có cùng độ dài.',
`a là ma_trận([1,3,2,4], 2, 2)
b là ma_trận([1,3,7,4], 2, 2)
x là ma_trận([3,0,4,0], 2, 2)
in_ra(đếm_mã([1,3,3], 3))
in_ra(tỉ_lệ_lô(a,b))
in_ra(làm_tròn(mức_khung(x), 4))
in_ra(bộ_tính())`,
'1 0 2\n0.5 0\n3.5355 0\nR'],
  ['va-cham','Mã có nhiều cách đọc',
    'Một mã có thể ứng với nhiều cách viết. So sánh cách đọc mặc định với cách phục hồi bản gốc đã lưu.',
`x là ["sẽ","soec"]
mã là mã_hóa(x)
in_ra(mã, ứng_viên(mã[1]))
in_ra(giải_mã(mã), phục_hồi(giữ_gốc(x)))`,
'ses ses\nsẽ soec\nsẽ sẽ\nsẽ soec'],
  ['nhanh','Nhánh và vòng lặp',
    'Thay ngưỡng 2 bằng 1. Phép so sánh sau tên biến là một giá trị logic đơn.',
`hằng n là 2
s là 0
mỗi x trong [0,1,2,3,4] {
  nếu (x < n) { tiếp }
  s là s + x
}
nếu (s > 0) { in_ra(s) }
khác { in_ra("trống") }`,
'9']
].map(([id,title,note,cqn,expected])=>({id,title,note,cqn,code:fromCqn(cqn),expected}));
