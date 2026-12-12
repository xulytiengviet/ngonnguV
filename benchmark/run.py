"""Generate equivalent UTF-8 programs, validate outputs, then compare wall and kernel time."""
import argparse, csv, hashlib, json, os, platform, random, resource
import subprocess as sp
import tempfile, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
VIL = 'f64e59a32936a6bca54861e1b87d772ced8b0a47'
VJS = '367e4252351a53435d43389edab123b710f8949a'
# NFC syllables and adjacent pairs. Negative examples include case and tone.
WORDS = 'tôi học tiếng Việt ở Bến Tre Việt Nam yêu tiếng Việt Việt việt Vịt Việt'.split()
PAIRS = list(zip(WORDS, WORDS[1:] + WORDS[:1]))
A = [-1,1,0,1,-1,1,0,0,1,0,-1,-1,1,0,-1,1]
B = [1,0,1,-1,0,1,1,-1,0,0,1,-1,-1,1,0,-1]
TASKS = {'viet': (WORDS, sum(x == 'Việt' for x in WORDS)),
         'pair': (PAIRS, PAIRS.count(('tiếng','Việt'))),
         'trit': (list(zip(A,B)), sum(a*b for a,b in zip(A,B)))}
LANGS = ['V','ViScript','ViL','VietScript','V-vector']
EXT = dict(zip(LANGS,['vqn','vis','vil','vjs','vqn']))
def js(x): return json.dumps(x, ensure_ascii=False)

def source(lang, task, n, rounds=0):
    """ViL has no list literal. Unroll one identical block for all scalar implementations."""
    if task=='start':
        return {'V':'in_ra(0)','ViScript':'print(0)','ViL':'in 0;','VietScript':'console.log(0)'}[lang]+'\n'
    values, score = TASKS[task]
    k = n // len(values)
    args='x' if task=='viet' else 'x,b'
    expr={'viet':'x == "Việt"', 'pair':'x == "tiếng" and b == "Việt"', 'trit':'x * b'}[task]
    add=' + '.join('g('+(', '.join(map(js,x)) if isinstance(x,tuple) else js(x))+')' for x in values)
    if lang=='V-vector':
        vec=lambda x:'lặp_lại('+js(x)+', n)'
        code={'viet':vec(WORDS)+' == "Việt"',
              'pair':'('+vec(WORDS)+' == "tiếng") và ('+vec(WORDS[1:]+WORDS[:1])+' == "Việt")',
              'trit':vec(A)+' * '+vec(B)}[task]
        return f'hàm f(n) {{ trả_về tổng({code}) }}\nin_ra(f({k}))\n'
    if lang=='V':
        # Use a branch like the other three scalar implementations.
        body='trả_về '+expr if task=='trit' else 'nếu ('+expr.replace(' and ',' và ')+') { trả_về 1 }\n  trả_về 0'
        if task=='pair': body='nếu (x == "tiếng") { nếu (b == "Việt") { trả_về 1 } }\n  trả_về 0'
        return f'''hàm g({args}) {{
  {body}
}}
hàm f(n) {{
  i là 0
  s là 0
  khi (i < n) {{
    s là s + {add}
    i là i + 1
  }}
  trả_về s
}}
in_ra(f({k}))
'''
    if lang=='ViScript':
        typ='int' if task=='trit' else 'str'
        sig=', '.join(v+': '+typ for v in args.split(','))
        body='return '+expr if task=='trit' else 'if '+expr+':\n        return 1\n    return 0'
        if task=='pair': body='if x == "tiếng":\n        if b == "Việt":\n            return 1\n    return 0'
        code=('use std.time\n' if rounds else '')+f'''fn g({sig}) -> int:
    {body}
fn f(n: int) -> int:
    var i = 0
    var s = 0
    while i < n:
        s = s + {add}
        i += 1
    return s
'''
        if not rounds:return code+f'print(f({k}))\n'
        return code+f'''for j in 0..{rounds}:
    let t = time.monotonic_ms()
    let z = f({k})
    let d = time.monotonic_ms() - t
    print(z)
    print(d)
'''
    vil=lang=='ViL'
    var,ret,loop,clock=('tạo','trả','khi','clock()') if vil else ('var','trả về','while','performance.now()')
    expr=expr.replace(' and ',' && ')
    body=f'{ret} {expr};' if task=='trit' else f'nếu ({expr}) {{ {ret} 1; }} {ret} 0;'
    if task=='pair': body=f'nếu (x == "tiếng") {{ nếu (b == "Việt") {{ {ret} 1; }} }} {ret} 0;'
    output=lambda x:('in '+x+';' if vil else 'console.log('+x+');')
    code=f'''hàm g({args}) {{ {body} }}
hàm f(n) {{
  {var} i = 0;
  {var} s = 0;
  {loop} (i < n) {{
    s = s + {add};
    i = i + 1;
  }}
  {ret} s;
}}
'''
    if not rounds:return code+output(f'f({k})')+'\n'
    return code+f'''{var} j = 0;
{loop} (j < {rounds}) {{
  {var} t = {clock};
  {var} z = f({k});
  {var} d = {clock} - t;
  {output('z')}
  {output('d')}
  j = j + 1;
}}
'''

def run(cmd):
    return sp.check_output(cmd,encoding='utf-8',timeout=100,stderr=sp.STDOUT).strip()

def sample(cmd):
    # Isolate RUSAGE_CHILDREN per launch. ru_maxrss is peak of the largest
    # child, not the sum of all processes. Only Linux reports it in KiB here.
    r,w=os.pipe()
    pid=os.fork()
    if not pid:
        os.close(r)
        try:
            start=time.perf_counter_ns()
            out=run(cmd)
            ms=(time.perf_counter_ns()-start)/1e6
            peak=resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss
            result=[ms,peak,out]
        except Exception as e:result=[str(e),getattr(e,'output','')[:1600]]
        os.write(w,json.dumps(result).encode())
        os._exit(0)
    os.close(w)
    with os.fdopen(r) as f:result=json.load(f)
    os.waitpid(pid,0)
    if len(result)!=3:raise RuntimeError(result)
    return result

def main(args):
    repos=args.repos.resolve()
    out=args.out.resolve()
    out.mkdir(parents=True,exist_ok=True)
    assert platform.system()=='Linux'
    os.environ.update(OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1')
    for name,sha in [('vil',VIL),('vietscript',VJS)]:
        if run(['git','-C',repos/name,'rev-parse','HEAD'])!=sha:raise ValueError(name)
        if run(['git','-C',repos/name,'diff','HEAD','--name-only']):raise ValueError('modified '+name)
    versions={p:run([p,'--version']).splitlines()[0] for p in ['Rscript','vis','dart','node']}
    if '0.4.0' not in versions['vis']:raise ValueError('vis 0.4.0')
    versions.update(v=json.loads((ROOT/'package.json').read_text())['version'],vil=VIL,vietscript=VJS,
        python=platform.python_version(),cpu=next(l.split(':')[-1].strip() for l in Path('/proc/cpuinfo').read_text().splitlines() if 'model name' in l),
        platform=platform.platform(),blas_omp_threads=1,seed=20261212)
    (out/'env.json').write_text(json.dumps(versions,indent=2)+'\n')
    cfg={'configVersion':2,'packages':[dict(name=x,rootUri=(repos/'vil'/x).as_uri()+'/',packageUri='lib/',languageVersion='2.16')
        for x in ['vil','annotations']]}
    (Path.cwd()/'pkg.json').write_text(js(cfg))
    run(['node',HERE/'vietscript.cjs','prepare',repos/'vietscript'])
    runner={'V':['node',ROOT/'bin/v.mjs','run'],'ViScript':['vis','run'],
            'ViL':['dart','--packages=pkg.json',HERE/'vil.dart'],'VietScript':['node',HERE/'vietscript.cjs','run']}
    runner['V-vector']=runner['V']
    rng=random.Random(versions['seed'])
    sizes=[160] if args.smoke else [1024,16384,65536]
    cold,warm=(1,2) if args.smoke else (5,7)
    with (out/'raw.csv').open('w') as f:
        writer=csv.writer(f,lineterminator='\n')
        writer.writerow(['task','size','language','mode','sample','ms','peak_KiB','answer','source_sha256'])
        for task,n in [('start',0)]+[(t,n) for t in TASKS for n in sizes]:
            expected=0 if task=='start' else TASKS[task][1]*(n//16)
            jobs=[(l,0,i) for l in (LANGS[:-1] if not n else LANGS) for i in range(cold)]
            if n:jobs.extend((l,warm+1,0) for l in LANGS)
            rng.shuffle(jobs)
            for lang,count,i in jobs:
                text=source(lang,task,n,count)
                path=Path(f'{task}{n}_{lang}_{count}.'+EXT[lang])
                path.write_text(text)
                sha=hashlib.sha256(text.encode()).hexdigest()
                cmd=runner[lang]+[path]
                if lang.startswith('V-') or lang=='V':
                    if count:cmd=['node',HERE/'warm.mjs',path,str(count)]
                elapsed,rss,stdout=sample(cmd)
                numbers=list(map(float,stdout.split()))
                if len(numbers)!=(count*2 if count else 1) or any(x!=expected for x in numbers[::2]):
                    raise ValueError((path,expected,stdout))
                if count:
                    for j,d in enumerate(numbers[3::2]):
                        if d<0:raise ValueError('clock')
                        writer.writerow([task,n,lang,'warm',j+1,round(d,6),'',expected,sha])
                else:writer.writerow([task,n,lang,'cli',i+1,round(elapsed,6),rss,expected,sha])
                f.flush()
            print(task,n,'OK',flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('repos',type=Path)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--smoke',action='store_true')
    args=p.parse_args()
    args.repos=args.repos.resolve()
    args.out=args.out.resolve()
    with tempfile.TemporaryDirectory(prefix='ngonnguv-') as d:
        os.chdir(d)
        main(args)
