import {tokenize} from './parser.mjs';
import {compile} from './compiler.mjs';

// Use the lexer so braces in strings or comments never affect indentation.
export function indent(text,original=text,options={}) {
  compile(text,options);
  const byLine=new Map();
  for(const tok of tokenize(text,true)){
    if(tok.type!=='op')continue;
    if(!byLine.has(tok.line))byLine.set(tok.line,[]);
    byLine.get(tok.line).push(tok.text);
  }
  let depth=0;
  return original.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n').map((line,i)=>{
    const ops=byLine.get(i+1)||[];
    const s=line.trim();
    const level=depth-(s.startsWith('}')?1:0);
    for(const op of ops) depth+=Number(op==='{')-Number(op==='}');
    return s?'  '.repeat(level)+s:'';
  }).join('\n');
}
export function tree(ast) {
  return JSON.stringify(ast.body,(key,v)=>{
    if(key==='at' || key==='label') return {text:v.text,line:v.line,column:v.column};
    return v;
  },2);
}

// Format the original spelling, including decomposed Vietnamese. Verify that
// formatting cannot fuse two tokens or modify a literal/comment.
export function format(source,{cqn=false}={}){
  const tokens=tokenize(source,true),lines=[''];
  let depth=0,prev='',unary=false;
  const left=new Set(['(','[','.']);
  const right=new Set([')',']',',',';',':','.']);
  const prefix=new Set(['(','[','{',',',':','+','-','*','/','%','^','<','>','<=','>=','==','!=']);
  const controls=cqn?['nếu','khi','bắt_lỗi']:['neub','ki','batx_loig'];
  for(const t of tokens){
    const s=t.text;
    if(t.type==='space')continue;
    if(t.type==='line'){lines.push('');prev='';unary=false;continue}
    const close=['}',')',']'].includes(s);
    if(close)depth=Math.max(0,depth-1);
    const name=prev.normalize('NFC');
    const op=['là','trả_về','không','và','hoặc','trong','lal','traz_ved','kogy','val','hash','trogp'].includes(name);
    const tight=unary||left.has(prev)||right.has(s)||
      ((s==='('||s==='[')&&!op&&!controls.includes(name)&&
        (/^[\p{L}_][\p{L}\p{M}_\d]*$/u.test(prev)||[']',')'].includes(prev)))||
      (s==='}'&&prev==='{');
    lines[lines.length-1]+=(!prev?'  '.repeat(depth):tight?'':t.type==='comment'?'  ':' ')+s;
    unary=['-','+'].includes(s)&&(!prev||prefix.has(prev)||op);
    if(['{','(','['].includes(s))depth++;
    prev=s;
  }
  const result=lines.join('\n').replace(/\n+$/,'')+'\n';
  const fingerprint=xs=>JSON.stringify(xs.filter(t=>!['space','line'].includes(t.type)).map(t=>[t.type,t.text,t.line]));
  if(fingerprint(tokens)!==fingerprint(tokenize(result,true)))throw Error('E_FORMAT · Thay đổi token');
  return result;
}
