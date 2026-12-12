"""Check every result, including the generated input/program digests, before summarizing."""
from collections import defaultdict
from pathlib import Path
from statistics import median
import argparse,csv,hashlib,math
from run import TASKS,LANGS,source
from corpus import data

def report(folder):
    def read(name):
        with (folder/name).open() as f:return list(csv.DictReader(f))
    raw,corpus=read('raw.csv'),read('corpus.csv')
    if len(raw)!=560 or len(corpus)!=35:raise ValueError('Expected 560+35 observations')
    groups=defaultdict(dict)
    def add(row,key):
        i=int(row['sample'])
        ms=float(row['ms'])
        if i in groups[key] or ms<0 or not math.isfinite(ms):raise ValueError(row)
        groups[key][i]=(ms,int(row['peak_KiB'] or 0))
    for r in raw:
        t,n,l,m=r['task'],int(r['size']),r['language'],r['mode']
        expected=TASKS[t][1]*(n//16) if n else 0
        sha=hashlib.sha256(source(l,t,n,8 if m=='warm' else 0).encode()).hexdigest()
        if int(r['answer'])!=expected or sha!=r['source_sha256']:raise ValueError(r)
        add(r,(t,n,l,m))
    text,size,count=data()
    for r in corpus:
        if (int(r['size']),int(r['answer']),r['input_sha256'])!=(size,count,hashlib.sha256(text.encode()).hexdigest()):raise ValueError(r)
        add(r,('course',size,r['language'],'cli'))
    def values(task,n,l,m):
        g=groups[task,n,l,m]
        rounds=7 if m=='warm' or task=='course' else 5
        if sorted(g)!=list(range(1,rounds+1)):raise ValueError((task,n,l,m))
        return list(zip(*g.values()))
    lines=['# Đối chứng V 0.5.0 · 595 phép đo','',
      '[Cách đo và giới hạn](../README.md) · [Máy thử](env.json) · [Số liệu thô](raw.csv) · [Ngữ liệu](corpus.csv)','',
      '## Văn bản trong 100 bài học','',
      f'Cả năm cách chạy cùng đếm được **{count}** lần xuất hiện của “tiếng” trong **{size:,}** đơn vị. Mỗi lượt khởi động tiến trình mới. Thời gian gồm đọc dữ liệu, dịch, chạy và ghi kết quả.','',
      '| Cách chạy | Trung vị (ms) | Nhỏ nhất – lớn nhất (ms) | Đơn vị/giây | RSS đỉnh trung vị (MiB) |',
      '|---|---:|---:|---:|---:|']
    names={'V':'V vòng lặp','V-vector':'V vector'}
    for l in LANGS:
        a,b=values('course',size,l,'cli')
        lines.append(f'| {names.get(l,l)} | {median(a):.2f} | {min(a):.2f} – {max(a):.2f} | {round(size*1000/median(a)):,} | {median(b)/1024:.1f} |')
    lines+=['','## Thời gian khởi động','',
      'Trung vị năm lần chạy chương trình in số 0, bao gồm nạp công cụ và thoát tiến trình.','',
      '| Cách chạy | ms |','|---|---:|']
    for l in LANGS[:-1]:
        a,_=values('start',0,l,'cli')
        lines.append(f'| {l} | {median(a):.2f} |')
    for m,heading in [('cli','Cả tiến trình, trung vị năm lần'),('warm','Trong phiên, trung vị bảy lần sau một lượt làm nóng')]:
        lines+=['','## '+heading,'','Đơn vị ms. Ký hiệu <1 chỉ kết quả dưới một mili giây. Không chia tỉ số với ô này.','',
           '| Tác vụ | Cỡ | V vòng lặp | ViScript | ViL | VietScript | V vector |','|---|---:|---:|---:|---:|---:|---:|']
        for t,title in [('viet','Đếm Việt'),('pair','Cặp tiếng Việt'),('trit','Tích trit')]:
            for n in (1024,16384,65536):
                xs=[median(values(t,n,l,m)[0]) for l in LANGS]
                lines.append('| '+' | '.join([title,str(n)]+[f'{x:.2f}' if x>=1 else '&lt;1' for x in xs])+' |')
    return '\n'.join(lines)+'\n'
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('folder',type=Path)
    p.add_argument('--check',action='store_true')
    args=p.parse_args()
    file=args.folder/'REPORT.md'
    result=report(args.folder)
    if args.check:
        if file.read_text()!=result:raise ValueError('REPORT.md')
    else:file.write_text(result)
    print('595 OK')
