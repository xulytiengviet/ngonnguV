#!/usr/bin/env node
import { functions, keywords, signature, id, encode, version } from '../src/catalog.mjs';
import { fromCqn, VError } from '../src/parser.mjs';
import { compile, evaluate } from '../src/compiler.mjs';
import {batch} from '../src/batch.mjs';
import {indent,tree} from '../src/inspect.mjs';
import { read, build, execute, runtimeFor } from '../src/node.mjs';

const argv=process.argv.slice(2);
const flags=[];
while(['--cqn','--vlang'].includes(argv[0])) flags.push(argv.shift());
const cqn=flags.includes('--cqn'),vlang=flags.includes('--vlang');
const cook=argv[0]===id('dịch') && argv[1]==='--'+id('chạy');
if(cook) argv.splice(1,1);
const [cmd,file,txt]=argv;
const ui=s=>cqn?s:encode(s);
const usage=()=>console.log([
  ui('Ngôn ngữ V')+' '+version+' · R + Vlang + CVNSS4.0 + Base27',
  'node bin/v.mjs [--cqn] [--vlang] '+id('chạy')+' file.v [data.txt]    '+ui('Chạy bằng R'),
  'node bin/v.mjs [--cqn] '+id('dịch')+' [--chayr] file.v [data.txt]    '+ui('Xuất mã')+' R',
  'node bin/v.mjs [--cqn] '+id('soát')+' file.v               '+ui('Kiểm tra cú pháp'),
  'node bin/v.mjs [--cqn] '+id('đổi')+' file.txt             '+ui('Đổi tên từ Quốc ngữ'),
  'node bin/v.mjs [--cqn] '+id('cây')+' file.v              '+ui('Xem cây cú pháp')+' JSON',
  'node bin/v.mjs [--cqn] '+id('căn lề')+' file.v           '+ui('Căn lề theo khối'),
  'node bin/v.mjs [--cqn] [--vlang] '+id('lô')+' 2 a.v b.v     '+ui('Chạy nhiều tệp theo thứ tự'),
  'node bin/v.mjs [--cqn] '+id('tra')+' [tên]                '+ui('Tra từ điển'),
].join('\n'));
try {
  if(vlang&&![id('chạy'),id('lô')].includes(cmd)) throw Error('Cờ `--vlang` chỉ dùng khi chạy mã');
  if(!cmd || cmd===id('trợ giúp') || cmd==='--help') usage();
  else if(cmd===id('lô')) await batch(file,argv.slice(2),flags);
  else if(cmd===id('tra')) {
    const q=file?.toLowerCase()||'';
    for (const [code,f] of [...keywords,...functions]) if (!q || code.includes(q) || f.name.includes(q))
      console.log((f.target?signature(f):code)+'\t'+ui(f.help));
  } else {
    if(!file || !['chạy','dịch','soát','đổi','cây','căn lề'].map(id).includes(cmd) || argv.length>3) {
      usage(); throw Error('Lệnh hoặc đối số không hợp lệ');
    }
    const text=read(file==='-'?0:file);
    if(cmd===id('đổi')) process.stdout.write(fromCqn(text));
    else if(cmd===id('cây')) console.log(tree(compile(text).ast));
    else if(cmd===id('căn lề')) process.stdout.write(indent(text));
    else if(cmd===id('soát')) {
      compile(text);
      console.log(ui('Cú pháp hợp lệ'));
    } else {
      const data=txt?read(txt==='-'?0:txt):'';
      if(cmd===id('dịch') && !cook) process.stdout.write(build(text,data).r);
      else {
        const start=Date.now();
        const {r,result:{out,warn}}=await evaluate(text,{runtime:runtimeFor(vlang),data},r=>execute(r,{timeout:Math.max(1,20000-(Date.now()-start))}));
        process.stdout.write(cook?r:out);
        if(warn) process.stderr.write(warn);
      }
    }
  }
} catch(err) {
  let message=err instanceof VError ? err.show(cqn) : err.message;
  if(!(err instanceof VError) && !cqn) {
    const v=message.match(/V\[(\d+)\] (.*)/);
    if(v) message=ui('Dòng')+' '+v[1]+' · '+ui(v[2]);
    else if(/[À-ỹ]/u.test(message) && !err.code) message=ui(message);
  }
  console.error(ui('Lỗi')+' · '+message);
  process.exitCode=1;
}
