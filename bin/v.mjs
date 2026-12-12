#!/usr/bin/env node
import { functions, keywords, signature, id, encode, version } from '../src/catalog.mjs';
import { fromCqn, VError } from '../src/parser.mjs';
import { compile, evaluate } from '../src/compiler.mjs';
import { read, build, execute, runtime } from '../src/node.mjs';

const argv=process.argv.slice(2);
const cqn=argv[0]==='--cqn';
if(cqn) argv.shift();
const cook=argv[0]===id('dịch') && argv[1]==='--'+id('chạy');
if(cook) argv.splice(1,1);
const [cmd,file,txt]=argv;
const ui=s=>cqn?s:encode(s);
const usage=()=>console.log([
  ui('Ngôn ngữ V')+' '+version+' · CVNSS4.0 → R',
  'node bin/v.mjs [--cqn] '+id('chạy')+' file.v [data.txt]    '+ui('Chạy bằng R'),
  'node bin/v.mjs [--cqn] '+id('dịch')+' [--chayr] file.v [data.txt]    '+ui('Xuất mã')+' R',
  'node bin/v.mjs [--cqn] '+id('soát')+' file.v               '+ui('Kiểm tra cú pháp'),
  'node bin/v.mjs [--cqn] '+id('đổi')+' file.txt             '+ui('Đổi tên từ Quốc ngữ'),
  'node bin/v.mjs [--cqn] '+id('tra')+' [tên]                '+ui('Tra từ điển'),
].join('\n'));
try {
  if(!cmd || cmd===id('trợ giúp') || cmd==='--help') usage();
  else if(cmd===id('tra')) {
    const q=file?.toLowerCase()||'';
    for (const [code,f] of [...keywords,...functions]) if (!q || code.includes(q) || f.name.includes(q))
      console.log((f.target?signature(f):code)+'\t'+ui(f.help));
  } else {
    if(!file || !['chạy','dịch','soát','đổi'].map(id).includes(cmd) || argv.length>3) {
      usage(); throw Error('Lệnh hoặc đối số không hợp lệ');
    }
    const text=read(file==='-'?0:file);
    if(cmd===id('đổi')) process.stdout.write(fromCqn(text));
    else if(cmd===id('soát')) {
      compile(text);
      console.log(ui('Cú pháp hợp lệ'));
    } else {
      const data=txt?read(txt==='-'?0:txt):'';
      if(cmd===id('dịch') && !cook) process.stdout.write(build(text,data).r);
      else {
        const start=Date.now();
        const {r,result:{out,warn}}=await evaluate(text,{runtime,data},r=>execute(r,{timeout:Math.max(1,20000-(Date.now()-start))}));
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
