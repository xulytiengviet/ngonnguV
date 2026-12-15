#!/usr/bin/env node
import { functions, keywords, signature, id, encode, version } from '../src/catalog.mjs';
import { fromCqn, VError } from '../src/parser.mjs';
import { compile, evaluate } from '../src/compiler.mjs';
import {batch} from '../src/batch.mjs';
import {indent,tree,format} from '../src/inspect.mjs';
import {project,packages} from '../src/project.mjs';
import {doctor,debug} from '../src/cli-tools.mjs';
import {writeFileSync} from 'node:fs';
import { read, execute, runtimeFor } from '../src/node.mjs';

const argv=process.argv.slice(2);
const flags=[];
while(['--cqn','--vlang','--prolog'].includes(argv[0])||argv[0]?.startsWith('--prolog=')) flags.push(argv.shift());
const aliases=new Map([['run','chạy'],['check','soát'],['ast','cây'],['translate','dịch'],['convert','đổi'],['help','trợ giúp']]);
const cqn=flags.includes('--cqn')||aliases.has(argv[0])||argv[1]?.endsWith('.vqn')||
  ['debug','doctor','pkg','fmt','lsp','logic'].includes(argv[0]),vlang=flags.includes('--vlang');
if(aliases.has(argv[0]))argv[0]=id(aliases.get(argv[0]));
const cook=argv[0]===id('dịch') && argv[1]==='--'+id('chạy');
if(cook) argv.splice(1,1);
const fmt=argv[0]==='fmt'&&['--check','--write'].includes(argv[1])?argv.splice(1,1)[0]:null;
const [cmd,file,txt]=argv;
const logicFlag=flags.find(f=>f.startsWith('--prolog'));
const logicMode=logicFlag==='--prolog'?'context':logicFlag?.slice(9);
const ui=s=>cqn?s:encode(s);
const usage=()=>console.log([
  ui('Ngôn ngữ V')+' '+version+' · CVNSS4.0 + SWI-Prolog · R + Vlang + Base27',
  'node bin/v.mjs run | check | ast | translate | debug  bai.vqn [data.txt]',
  'node bin/v.mjs [--prolog[=context|canonical|strict|global]] [--vlang] run bai.vqn [data.txt]',
  'node bin/v.mjs logic < cau.ndjson',
  'node bin/v.mjs fmt [--check | --write] bai.vqn',
  'node bin/v.mjs doctor | lsp | pkg [list | check | add tên 1.0.0 mô-đun.vqn | remove tên]',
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
  if(logicFlag&&(![id('chạy'),id('lô')].includes(cmd)||!['context','canonical','strict','global'].includes(logicMode)||
      flags.filter(f=>f.startsWith('--prolog')).length>1))throw Error('Dùng --prolog[=context|canonical|strict|global] khi chạy mã');
  if(vlang&&![id('chạy'),id('lô')].includes(cmd)) throw Error('Cờ `--vlang` chỉ dùng khi chạy mã');
  if(!cmd || cmd===id('trợ giúp') || cmd==='--help') usage();
  else if(cmd==='logic') await (await import('../src/prolog-cli.mjs')).serveLogic(argv.slice(1));
  else if(cmd==='lsp') (await import('../src/lsp.mjs')).serve();
  else if(cmd==='doctor') doctor();
  else if(cmd==='pkg') console.log(packages(argv.slice(1)));
  else if(cmd===id('lô')) await batch(file,argv.slice(2),flags);
  else if(cmd===id('tra')) {
    const q=file?.toLowerCase()||'';
    for (const [code,f] of [...keywords,...functions]) if (!q || code.includes(q) || f.name.includes(q))
      console.log((f.target?signature(f):code)+'\t'+ui(f.help));
  } else {
    if(!file || ![...['chạy','dịch','soát','đổi','cây','căn lề'].map(id),'fmt','debug'].includes(cmd) || argv.length>3) {
      usage(); throw Error('Lệnh hoặc đối số không hợp lệ');
    }
    const text=read(file==='-'?0:file);
    const options=file==='-'||cmd===id('đổi')?{}:{ast:project(file,text)};
    if(cmd===id('đổi')) process.stdout.write(fromCqn(text));
    else if(cmd==='fmt'){
      if(txt||fmt==='--write'&&file==='-')throw Error('fmt cần một tệp nguồn');
      compile(text,options);
      const tidy=format(text,{cqn:file.endsWith('.vqn')});
      compile(tidy,file==='-'?{}:{ast:project(file,tidy)});
      if(fmt==='--check'){
        if(text.replaceAll('\r\n','\n')!==tidy)throw Error('E_FORMAT · '+file);
      }else if(fmt==='--write')writeFileSync(file,tidy);
      else process.stdout.write(tidy);
    }
    else if(cmd===id('cây')) console.log(tree(compile(text,options).ast));
    else if(cmd===id('căn lề')) process.stdout.write(indent(text,text,options));
    else if(cmd===id('soát')) {
      compile(text,options);
      console.log(ui('Cú pháp hợp lệ'));
    } else {
      const data=txt?read(txt==='-'?0:txt):'';
      if(cmd==='debug'){
        if(file==='-'||txt==='-')throw Error('debug cần tệp, dùng stdin để điều khiển');
        debug(options.ast,data);
      }else if(cmd===id('dịch') && !cook) process.stdout.write(compile(text,{...options,data,runtime:runtimeFor()}).r);
      else {
        const start=Date.now();
        const {r,result:{out,warn}}=logicFlag?
          await (await import('../src/prolog-cli.mjs')).withProlog(text,{...options,data},vlang,logicMode):
          await evaluate(text,{...options,runtime:runtimeFor(vlang),data},r=>execute(r,{timeout:Math.max(1,20000-(Date.now()-start))}));
        process.stdout.write(cook?r:out);
        if(warn) process.stderr.write(warn);
      }
    }
  }
} catch(err) {
  let message=err instanceof VError ? (err.code==='E_SYNTAX'?'':err.code+' · ')+err.show(cqn) : err.message;
  if(!(err instanceof VError) && !cqn) {
    const v=message.match(/V\[(\d+)\] (.*)/);
    if(v) message=ui('Dòng')+' '+v[1]+' · '+ui(v[2]);
    else if(/[À-ỹ]/u.test(message) && !err.code) message=ui(message);
  }
  console.error(ui('Lỗi')+' · '+message);
  process.exitCode=1;
}
