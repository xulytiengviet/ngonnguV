import {paths} from '../web/spec.mjs';
import {labs} from '../web/labs.mjs';
import {version,functions,keywords} from '../src/catalog.mjs';
const site='https://xulytiengviet.github.io/ngonnguV/dac-ta.html';

export function reference(save){
  const lines=[
    '# Ngôn ngữ V '+version+' · Đặc tả và thực hành','',
    '[Mở phòng thực hành]('+site+') · [Văn phạm EBNF](CU-PHAP.md) · [Từ điển](TU-DIEN.md) · [100 bài](100-BAI.md) · [Nguồn và phiên bản](NGUON.md)','',
    '**Ngôn ngữ V = từ vựng + cú pháp + ngữ nghĩa + hệ thống kiểu + tổ chức chương trình + môi trường thực thi, thư viện và công cụ.**','',
    'V là ngôn ngữ chuyên xử lý tiếng Việt phát triển trên R-Trit. Chương trình dùng '+keywords.size+' từ khóa và '+functions.size+' hàm thư viện. Tệp .vqn dùng Quốc ngữ và tệp .v dùng CVNSS4.0. Vlang cũng dùng đuôi .v. Dùng node bin/v.mjs cho tệp của sinh viên, dùng trình biên dịch Vlang cho vlang/kernels.v.','',
    '| Thành phần | Vai trò trong một lần chạy | Mã thực thi |',
    '|---|---|---|',
    '| CVNSS4.0 | Tên, từ khóa, chuyển mã, ứng viên và kiểm tra va chạm | [Danh mục](../src/catalog.mjs) và [bộ quét](../src/parser.mjs) |',
    '| SWI-Prolog | Xét ứng viên theo cặp tiếng, trả căn cứ hoặc giữ nguyên mã | [Bộ luật](../prolog/core.pl), [bài thực hành](PROLOG.md) |',
    '| V | Tạo AST, kiểm tra phạm vi, chữ ký và sinh R | [Trình dịch](../src/compiler.mjs) |',
    '| R / WebR | Đánh giá biểu thức, thư viện, bộ nhớ, kết quả | [Môi trường](../src/runtime.R) và [hàm bài học](../src/study.R) |',
    '| Base27 | Ánh xạ 27 ký hiệu của bài 040, ba trit cân bằng cho mỗi ký hiệu | [Lõi dùng chung](../src/trit.R) |',
    '| Vlang và WebAssembly | Tạo bảng Base27, ba trit và CRT108 cho trình duyệt và dòng lệnh | [Nguồn](../native/base27.v) và [bộ nạp](../src/kernel.mjs) |',
    '| Kiểu và lỗi | Kiểm tra chín hợp đồng, giới hạn và xử lý lỗi | [Bộ chạy](../src/contracts.R) và [báo cáo](KIEM-TOAN.md) |',
    '| Vlang | Tùy chọn cho tam phân, đếm ID, RMS và khoảng cách sửa theo lô trên Linux | [Cầu nối C](../vlang/bridge.c) và [lõi Vlang](../vlang/kernels.v) |','',
    '## Lần theo một chương trình','',
    'Trong [bài 040](../examples/100/040.v), từ “tiếng” chuyển thành “tizb”. mas_sob trả các số dưới đây, tam_fany tạo ma trận mỗi hàng ba trit. Đọc ngược bằng tuk_tam_fany rồi cij_hiwf.','',
    '| Ký hiệu | Base27 | Trit trọng số 9 | Trit trọng số 3 | Trit trọng số 1 |',
    '|---|---:|---:|---:|---:|',
    ...Array.from('tizb',letter=>{
      const n=letter.charCodeAt(0)-97;
      return '| '+[letter,n,...[9,3,1].map(v=>Math.floor(n/v)%3-1)].join(' | ')+' |';
    }),'',
    'Công thức d = 9(t₀ + 1) + 3(t₁ + 1) + t₂ + 1 khôi phục chỉ số 0…26. Khả nghịch này chỉ áp dụng cho chuỗi a…z và dấu cách theo bảng của giáo trình. [Ví dụ va chạm]('+site+'#vd-va-cham) cho thấy cần thêm bản gốc khi khôi phục chính tả.',''
  ];
  for(const [i,path] of paths.entries()){
    lines.push('## '+(i+1)+'. '+path.name,'');
    for(const [j,[,title,lab,...paragraphs]] of path.rows.entries()){
      lines.push('### '+(i+1)+'.'+(j+1)+' '+title,'');
      for(const p of paragraphs) lines.push(p,'');
      lines.push('[Thử trực tiếp · '+labs.find(x=>x.id===lab).title+']('+site+'#vd-'+lab+')','');
    }
  }
  lines.push('## 3. Ví dụ có kết quả đối chiếu','',
    'Trong thư mục gốc, chạy từng tệp bằng Node.js và R. Với Linux x86-64, có thể biên dịch thư viện rồi chọn --vlang theo [hướng dẫn](../README.md). Kết quả dưới đây dùng R mặc định.','');
  for(const lab of labs){
    const file='examples/language/'+lab.id+'.v';
    lines.push('### '+lab.title,'',lab.note,'','[Chạy trên web]('+site+'#vd-'+lab.id+') · [Mã nguồn](../'+file+')','',
      '~~~sh','node bin/v.mjs chayr '+file,'~~~','','~~~',lab.code,'~~~','','Kết quả dự kiến trên R','','~~~',lab.expected,'~~~','');
  }
  save('docs/NGON-NGU.md',lines.join('\n'));
}
