// CVNSS4.0 · public MIT build, also available as a classic script.
import * as converter from '../vendor/cvnss-converter.js';
export const cv = converter.default || globalThis.CVNSSConverter;
if (!cv || !cv.selfTest().ok) throw new Error('CVNSS4.0');
export const encode = s => cv.fromCqn(s).cvss;
export const id = phrase => encode(phrase.trim().toLowerCase().replaceAll(' ', '_'));
export const version = '0.1.0';

const words = {
  'hàm': 'Khai báo hàm', 'trả về': 'Trả kết quả của hàm', 'là': 'Gán giá trị',
  'nếu': 'Rẽ nhánh theo điều kiện', 'khác': 'Nhánh thay thế', 'khi': 'Lặp khi còn đúng',
  'mỗi': 'Duyệt từng phần tử', 'trong': 'Dãy được duyệt', 'dừng': 'Ra khỏi vòng lặp',
  'tiếp': 'Chuyển đến lượt sau', 'đúng': 'Giá trị đúng', 'sai': 'Giá trị sai',
  'rỗng': 'Đối tượng rỗng', 'thiếu': 'Giá trị bị thiếu', 'và': 'Hội theo phần tử',
  'hoặc': 'Tuyển theo phần tử', 'không': 'Phủ định'
};
export const keywords = new Map(Object.entries(words).map(([name, help]) => [id(name), {name, help}]));
export const functions = new Map();
let group;
function fn(name, target, signature, help) {
  const code = id(name), variadic = signature === '…';
  const args = signature && !variadic ? signature.split(',').map(arg => ({
    name: arg.replace('?',''), code: id(arg.replace('?','')), optional: arg.endsWith('?')
  })) : [];
  if (keywords.has(code) || functions.has(code) || new Set(args.map(a => a.code)).size !== args.length)
    throw Error('CVNSS4.0 · ' + code);
  functions.set(code, {name, code, target, group, args, help, variadic,
    min:args.filter(a => !a.optional).length, max:variadic ? Infinity : args.length});
}
group = 'Dữ liệu';
fn('in ra','v_out','…','In lần lượt các kết quả');
fn('dữ liệu','v_input','','Đọc nguyên văn đầu vào');
fn('dãy','c','…','Ghép các phần tử thành một dãy');
fn('danh sách','list','…','Giữ các đối tượng khác kiểu trong một danh sách');
fn('lấy','v_get','dãy,vị trí','Lấy một phần tử theo tên hoặc vị trí');
fn('khoảng','v_seq','đầu,cuối,bước?','Tạo dãy số, mặc định tự chọn chiều');
fn('lặp lại','v_rep','dãy,lần','Lặp lại cả dãy');
fn('đếm','length','dãy','Số phần tử');
fn('riêng','unique','dãy','Loại các phần tử trùng');
fn('tên','names','dãy','Tên các phần tử');
fn('đảo','rev','dãy','Đảo thứ tự');
fn('sắp xếp','sort','dãy,giảm?','Sắp theo thứ tự tăng hoặc giảm');
fn('đầu','utils::head','dãy,số?','Lấy các phần tử đầu');
fn('cuối','utils::tail','dãy,số?','Lấy các phần tử cuối');
fn('vị trí','which','điều kiện','Chỉ số có điều kiện đúng');
fn('thuộc','v_in','dãy,tập','Kiểm tra từng phần tử thuộc tập');
fn('chọn','ifelse','điều kiện,có,khác','Chọn theo từng điều kiện');
fn('tất cả','all','dãy','Mọi phần tử đều đúng');
fn('bất kỳ','any','dãy','Ít nhất một phần tử đúng');
fn('bị thiếu','is.na','dãy','Đánh dấu phần tử thiếu');
fn('sang số','as.numeric','dãy','Chuyển sang số thực');
fn('sang chữ','as.character','dãy','Chuyển sang văn bản');
fn('kiểm tra','v_assert','điều kiện','Báo lỗi khi điều kiện không đúng');

group = 'Tính toán';
fn('tổng','sum','dãy','Cộng các phần tử');
fn('tích','prod','dãy','Nhân các phần tử');
fn('trung bình','mean','dãy','Trung bình cộng');
fn('trung vị','stats::median','dãy','Trung vị của dãy');
fn('phương sai','stats::var','dãy','Phương sai mẫu');
fn('độ lệch chuẩn','stats::sd','dãy','Độ lệch chuẩn mẫu');
fn('phân vị','stats::quantile','dãy,xác suất','Phân vị mẫu');
fn('tương quan','stats::cor','trái,phải','Hệ số tương quan Pearson');
fn('nhỏ nhất','min','dãy','Giá trị nhỏ nhất');
fn('lớn nhất','max','dãy','Giá trị lớn nhất');
fn('cực đại','which.max','dãy','Vị trí cực đại đầu tiên');
fn('tổng dồn','cumsum','dãy','Tổng tích lũy');
fn('làm tròn','round','số,chữ số?','Làm tròn theo số chữ số thập phân');
fn('trị tuyệt đối','abs','dãy','Giá trị tuyệt đối');
fn('căn','sqrt','dãy','Căn bậc hai');
fn('mũ','exp','dãy','Hàm mũ tự nhiên');
fn('lô ga','log','dãy,cơ số?','Lôgarit, mặc định cơ số tự nhiên');
fn('dấu','sign','dãy','Dấu của các số');
fn('ma trận','v_matrix','dãy,hàng,cột','Điền ma trận theo hàng');
fn('chuyển vị','t','bảng','Chuyển vị ma trận');
fn('nhân ma trận','v_matmul','trái,phải','Tích ma trận');
fn('tổng hàng','rowSums','bảng','Tổng từng hàng');
fn('tổng cột','colSums','bảng','Tổng từng cột');
fn('số hàng','nrow','bảng','Số hàng');
fn('số cột','ncol','bảng','Số cột');

group = 'Tiếng Việt';
fn('tách tiếng','v_tokens','văn bản','Tách dãy chữ và dấu tổ hợp, hạ chữ hoa');
fn('đếm tiếng','v_count','văn bản','Đếm số tiếng theo quy tắc tách');
fn('tách từ','v_words','văn bản,từ điển','Ghép dài nhất từ trái qua phải theo từ điển');
fn('nhóm tiếng','v_ngram','dãy,cỡ?','Các cụm liên tiếp, mặc định hai tiếng');
fn('tần số','v_freq','dãy','Bảng đếm giảm dần, đồng hạng giữ thứ tự gặp');
fn('tần suất','v_relative','dãy','Tỉ lệ xuất hiện');
fn('đa dạng','v_ttr','dãy','Số loại chia số lượt');
fn('lượng tin','entropy','dãy','Entropy Shannon theo bit');
fn('tương đồng','cosine','trái,phải','Cosin giữa hai vectơ tần số');
fn('tỉ lệ lỗi','v_rate','gốc,đoán','Khoảng cách sửa trên dãy chia độ dài gốc');
fn('khoảng cách chữ','v_distance','gốc,đoán','Khoảng cách sửa theo ký tự');
fn('chuẩn hóa','v_nfc','văn bản','Chuẩn Unicode NFC, giữ nguyên chữ hoa');
fn('bỏ dấu','v_plain','văn bản','Bỏ dấu tiếng Việt, đổi đ thành d');
fn('chữ thường','tolower','văn bản','Chuyển về chữ thường');
fn('chữ hoa','toupper','văn bản','Chuyển về chữ hoa');
fn('độ dài','nchar','văn bản','Số ký tự theo điểm mã');
fn('dung lượng','v_bytes','văn bản','Số byte khi lưu bằng UTF-8');
fn('cắt','substr','văn bản,đầu,cuối','Cắt chuỗi, lấy cả hai đầu');
fn('tách','v_split','văn bản,ngăn','Tách theo chuỗi cố định');
fn('ghép','v_join','dãy,ngăn?','Ghép dãy bằng dấu cách hoặc chuỗi đã chọn');
fn('chứa','v_contains','văn bản,mẫu','Tìm mẫu cố định');
fn('thay','v_replace','văn bản,cũ,mới','Thay mọi chuỗi khớp phần cũ');

group = 'CVNSS4.0';
fn('mã hóa','v_encode','văn bản','Từ Quốc ngữ sang CVNSS4.0');
fn('giải mã','v_decode','mã','Đọc theo phương án mặc định');
fn('ứng viên','v_candidates','mã','Liệt kê các cách đọc của một mã tiếng');
fn('va chạm','v_ambiguous','mã','Đánh dấu mã tiếng có nhiều cách đọc');
fn('khớp gốc','v_exact','văn bản','So sánh nguyên văn sau hai chiều chuyển mã');
fn('giữ gốc','v_keep','văn bản','Lưu bản gốc và mã để phục hồi');
fn('phục hồi','v_restore','gói','Lấy nguyên văn đã giữ, có đối chiếu mã');

group = 'R-Trit';
fn('tam phân','digits_trit','dãy','Từ 0 đến 26 sang ba trit cân bằng');
fn('từ tam phân','trit_digits','bảng','Từ mỗi bộ ba trit về số');
fn('cặp dư','v_crt','dãy','Phần dư theo 4 và 27 trên miền 0 đến 107');
fn('từ cặp dư','v_crt_back','bảng','Khôi phục số từ cặp phần dư');
fn('lượng tử','v_quant','dãy,ngưỡng','Lượng tử hóa thành âm một, không và một');
fn('xác suất','softmax','dãy','Chuẩn hóa bằng hàm mũ ổn định');
fn('chuyển tiếp','v_markov','văn bản,hệ số?','Ma trận Markov có làm trơn');
fn('đường tốt nhất','v_path','quan sát,chuyển,phát,đầu','Giải mã Viterbi với ba trạng thái');
fn('điểm hài hòa','v_f1','gốc,đoán','Điểm F1 cho hai dãy đúng sai');

export function signature(f, cqn=false) {
  const parts = f.variadic ? ['…'] : f.args.map(a =>
    (cqn ? a.name.replaceAll(' ', '_') : a.code) + (a.optional ? '?' : ''));
  return (cqn ? f.name.replaceAll(' ', '_') : f.code) + '(' + parts.join(', ') + ')';
}
