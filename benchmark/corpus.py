"""End-to-end count of a syllable in real, external teaching text."""
import argparse, hashlib, json, csv, os, random, re, tempfile, unicodedata
from pathlib import Path
from run import HERE, ROOT, VIL, VJS, sample, run, js, LANGS

def data():
    notes=json.loads((ROOT/'tools/course/notes.json').read_text())
    text=' '.join(' '.join([n['title'],n['problem'],*n['steps'],n['answer'],n['try']]) for n in notes)
    words=re.findall(r'[^\W\d_]+',unicodedata.normalize('NFC',text).lower())
    return ' '.join(words),len(words),words.count('tiếng')

def main(repos,out):
    text,size,answer=data()
    for directory,sha in [('vil',VIL),('vietscript',VJS)]:
        if run(['git','-C',repos/directory,'rev-parse','HEAD'])!=sha:raise ValueError(directory)
    os.environ.update(OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1')
    Path('input.txt').write_text(text)
    Path('pkg.json').write_text(js({'configVersion':2,'packages':[
        dict(name=x,rootUri=(repos/'vil'/x).as_uri()+'/',packageUri='lib/',languageVersion='2.16')
        for x in ['vil','annotations']]}))
    run(['node',HERE/'vietscript.cjs','prepare',repos/'vietscript'])
    programs={
      'V':'''s là 0
mỗi x trong tách(dữ_liệu(), " ") {
  nếu (x == "tiếng") { s là s + 1 }
}
in_ra(s)
''',
      'V-vector':'''in_ra(tổng(tách(dữ_liệu(), " ") == "tiếng"))
''',
      'ViScript':'''fn main(args: list[str]):
    var s = 0
    for x in args[0].split(" "):
        if x == "tiếng":
            s += 1
    print(s)
''',
      'ViL':'''tạo s = 0;
tạo i = 0;
khi (i < SIZE) {
  nếu (doc(i) == "tiếng") { s = s + 1; }
  i = i + 1;
}
in s;
'''.replace('SIZE',str(size)),
      'VietScript':'''var s = 0
for (var x of process.argv[4].split(" ")) {
  nếu (x === "tiếng") { s = s + 1 }
}
console.log(s)
'''}
    runner={'V':['node',ROOT/'bin/v.mjs','run','v.vqn','input.txt'],
      'V-vector':['node',ROOT/'bin/v.mjs','run','vec.vqn','input.txt'],
      'ViScript':['vis','run','corpus.vis','--',text],
      'ViL':['dart','--packages=pkg.json',HERE/'corpus.dart','corpus.vil',text],
      'VietScript':['node',HERE/'vietscript.cjs','run','corpus.vjs',text]}
    for label,path in zip(LANGS,['v.vqn','corpus.vis','corpus.vil','corpus.vjs','vec.vqn']):
        Path(path).write_text(programs[label])
    rng=random.Random(20261212)
    rows=[]
    for i in range(7):
        order=LANGS[:]
        rng.shuffle(order)
        for lang in order:
            ms,rss,result=sample(runner[lang])
            if result!=str(answer):raise ValueError((lang,result,answer))
            rows.append([lang,i+1,round(ms,6),rss,size,answer,hashlib.sha256(text.encode()).hexdigest()])
        print(i+1,size,answer,flush=True)
    with (out/'corpus.csv').open('w') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['language','sample','ms','peak_KiB','size','answer','input_sha256'])
        w.writerows(rows)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('repos',type=Path)
    p.add_argument('--out',type=Path,required=True)
    a=p.parse_args()
    repos,out=a.repos.resolve(),a.out.resolve()
    out.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='ngonnguv-') as tmp:
        os.chdir(tmp)
        main(repos,out)
