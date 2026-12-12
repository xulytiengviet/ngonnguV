// LSP 3.17 over stdio, full text synchronization. No program execution.
import {fileURLToPath} from 'node:url';
import {basename} from 'node:path';
import {version,functions,keywords,contracts,signature} from './catalog.mjs';
import {parse,tokenize,idImport} from './parser.mjs';
import {compile} from './compiler.mjs';
import {format} from './inspect.mjs';
import {project} from './project.mjs';

function position(text,line,col){
  const s=text.split(/\r?\n/)[line-1]||'';
  return {line:line-1,character:[...s].slice(0,col-1).join('').length};
}
function range(text,line,col,width=1){
  return {start:position(text,line,col),end:position(text,line,col+width)};
}
function words(cqn){
  const items=[];
  for(const [code,f] of [...keywords,...functions,[idImport,{name:'nhập',help:'Nhập mô-đun hoặc gói ở đầu tệp'}]]){
    const label=cqn?f.name.replaceAll(' ','_'):code;
    items.push({label,kind:f.target?3:14,detail:f.target?signature(f,cqn):f.name,documentation:f.help});
  }
  for(const [code,t] of contracts)items.push({label:cqn?t.replaceAll(' ','_'):code,kind:7,detail:'@ '+t});
  return items;
}
function model(doc,docs){
  const {uri,text}=doc;
  const cqn=/\.vqn$/i.test(uri);
  if(!uri.startsWith('file:'))return parse(text,{cqn});
  const overlay=new Map([...docs].filter(([k])=>k.startsWith('file:')).map(([k,v])=>[fileURLToPath(k),v.text]));
  return project(fileURLToPath(uri),text,{cqn,overlay});
}
function diagnostics(doc,docs){
  try {compile(doc.text,{ast:model(doc,docs)});return []}
  catch(e){
    const external=e.file&&doc.uri.startsWith('file:')&&e.file!==basename(fileURLToPath(doc.uri));
    return [{severity:1,source:'ngonnguv',code:e.code||'E_PROJECT',
      message:external?e.message:e.reason||e.message,
      range:external?range(doc.text,1,1):range(doc.text,e.line||1,e.column||1)}];
  }
}
function localItems(doc){
  const out=[];
  try {
    const ast=parse(doc.text,{cqn:doc.uri.endsWith('.vqn')});
    for(const s of ast.body){
      const t=s.label||s.x?.at;
      if(t&&['fn','module','const','assign'].includes(s.kind)){
        out.push({label:t.source||t.text,kind:s.kind==='fn'?3:s.kind==='module'?9:6,detail:'Dòng '+t.line});
      }
    }
  }catch{}
  return out;
}
export function serve(){
  let raw=Buffer.alloc(0),closed=false;
  const docs=new Map();
  function send(msg){
    const data=JSON.stringify({jsonrpc:'2.0',...msg});
    process.stdout.write('Content-Length: '+Buffer.byteLength(data)+'\r\n\r\n'+data);
  }
  const notify=(doc,items)=>send({method:'textDocument/publishDiagnostics',
    params:{uri:doc.uri,version:doc.version,diagnostics:items}});
  function dispatch({id:request,method,params={}}){
    const reply=result=>send({id:request,result});
    const error=(code,message)=>send({id:request,error:{code,message}});
    if(method==='initialize')return reply({serverInfo:{name:'ngonnguv',version},capabilities:{
      textDocumentSync:{openClose:true,change:1,save:true},positionEncoding:'utf-16',
      completionProvider:{triggerCharacters:['@']},hoverProvider:true,documentFormattingProvider:true}});
    if(method==='shutdown'){closed=true;return reply(null)}
    if(method==='exit'){process.exitCode=closed?0:1;process.stdin.pause();return}
    if(closed)return request==null?undefined:error(-32600,'Đã dừng');
    const td=params.textDocument,uri=td?.uri;
    if(['textDocument/didOpen','textDocument/didChange','textDocument/didClose','textDocument/didSave'].includes(method)){
      if(method.endsWith('Close')){docs.delete(uri);notify(td,[])}
      else if(!method.endsWith('Save')){
        const text=td.text??params.contentChanges?.at(-1)?.text;
        if(typeof text!=='string')return;
        docs.set(uri,{...td,text});
      }
      for(const doc of docs.values())notify(doc,diagnostics(doc,docs));
      return;
    }
    if(request==null)return;
    const doc=docs.get(uri);
    if(!doc)return error(-32601,'Chưa mở tài liệu hoặc lệnh chưa hỗ trợ');
    const {text}=doc,cqn=uri.endsWith('.vqn');
    if(method==='textDocument/formatting'){
      if(diagnostics(doc,docs).length)return reply([]);
      const lines=text.split(/\r?\n/);
      return reply([{range:{start:{line:0,character:0},end:{line:lines.length-1,character:lines.at(-1).length}},
        newText:format(text,{cqn})}]);
    }
    const items=[...words(cqn),...localItems(doc)];
    if(method==='textDocument/completion')return reply(items);
    if(method==='textDocument/hover'){
      const {line,character}=params.position;
      const part=text.split(/\r?\n/)[line]||'';
      const token=tokenize(part,true).find(t=>t.type==='word'&&t.offset<=character&&character<t.offset+t.text.length);
      const item=items.find(i=>i.label===token?.text.normalize('NFC'));
      return reply(item?{contents:{kind:'plaintext',value:[item.detail,item.documentation].filter(Boolean).join('\n')}}:null);
    }
    error(-32601,'Lệnh chưa hỗ trợ');
  }
  process.stdin.on('data',chunk=>{
    raw=Buffer.concat([raw,chunk]);
    for(;;){
      const split=raw.indexOf('\r\n\r\n');
      if(split<0){if(raw.length>8192)process.stdin.destroy();return}
      const len=Number(raw.subarray(0,split).toString('ascii').match(/^Content-Length:\s*(\d+)\s*$/im)?.[1]);
      if(!Number.isSafeInteger(len)||len<1||len>8*1024*1024){process.stdin.destroy();return}
      const end=split+4+len;
      if(raw.length<end)return;
      const packet=raw.subarray(split+4,end);
      raw=raw.subarray(end);
      let msg;
      try{msg=JSON.parse(packet);dispatch(msg)}
      catch(e){if(!msg||msg.id!=null)send({id:msg?.id??null,error:{code:msg?-32603:-32700,message:e.message}})}
    }
  });
}
