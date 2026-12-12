import { cv, id, keywords, functions, contracts, encode } from './catalog.mjs';

export class VError extends Error {
  constructor(token, reason, code='E_SYNTAX') {
    const {line=1, column=1} = token || {};
    const file=token?.file;
    const label=token?.source && token.source!==token.text ? reason.replaceAll('`'+token.text+'`',()=>'`'+token.source+'`') : reason;
    super(`${file?file+':':''}${line}:${column} · ${label}`);
    this.file=file;
    this.line = line;
    this.column = column;
    this.reason = label;
    this.code = code;
  }
  show(cqn=false) {
    // Only translate the diagnostic prose. Keep code between backticks intact.
    return cqn ? this.message : this.message.split('`').map((s,i) => i%2 ? s : encode(s)).join('`');
  }
}
export function fail(at, why, code) { throw new VError(at, why, code); }

const scan = /(?<space>[^\S\n]+)|(?<comment>#[^\n]*)|(?<line>\n)|(?<number>(?:\d*\.\d+|\d+)(?:[eE][+-]?\d+)?)|(?<word>[\p{L}_][\p{L}\p{M}_\d]*)|(?<string>"(?:[^"\\\n]|\\[^\n])*")|(?<op>\|>|<=|>=|==|!=|[.+*/%^(){}\[\],:;<>@-])|(?<bad>.)/gu;
// Keep token offsets in the original source, even for decomposed accents.
// Only identifiers are translated. Literal strings and comments are data.
function translator(){
  const seen=new Map([...keywords,...functions].map(([code,f])=>[code,f.name.replaceAll(' ','_')]));
  return t=>{
    const name=t.text.normalize('NFC'), code=id(name);
    if (seen.has(code) && seen.get(code)!==name)
      fail(t,'Tên `'+name+'` và `'+seen.get(code)+'` cùng mã `'+code+'`','E_NAME');
    seen.set(code,name);
    return code;
  };
}
export function tokenize(input, raw=false, {cqn=false,file}={}) {
  const source = input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  if (source.length>131072) fail(null,'Tệp vượt quá giới hạn 131072 ký tự');
  let line=1, column=1;
  const tokens=[], checked=new Set(), convert=cqn?translator():null;
  for (const m of source.matchAll(scan)) {
    const type=Object.keys(m.groups).find(k=>m.groups[k]!==undefined);
    const t={type,text:m[0],line,column,offset:m.index,file};
    if(convert && type==='word'){t.source=t.text; t.text=convert(t)}
    const text=t.text;
    if (raw || !['space','comment'].includes(type)) tokens.push(t);
    if (type==='line') { line++; column=1; } else column+=[...m[0]].length;
    if (raw) continue;
    if (type==='word' && !checked.has(text)) {
      if (!/^[a-z]+[0-9]*(?:_[a-z]+[0-9]*)*$/.test(text))
        fail(t,'Tên phải dùng CVNSS4.0 viết thường. Thử `'+id(text)+'`');
      for(const part of text.split('_')) {
        const code=part.replace(/[0-9]+$/,'');
        if (code.length>1 && !cv.inspectWord(code).sources.length)
          fail(t,'Chưa nhận được mã vần trong `'+part+'`. Hãy tra từ điển hoặc đổi từ Quốc ngữ');
      }
      checked.add(text);
    }
    if (type==='number' && !Number.isFinite(Number(text))) fail(t,'Số vượt miền biểu diễn');
    if (type==='bad') fail(t,text==='"' ? 'Chuỗi chưa đóng' : 'Ký hiệu lạ `'+text+'`');
    if (type==='string') {
      try { t.value=JSON.parse(text); } catch { fail(t,'Chuỗi có ký tự thoát không hợp lệ'); }
      if (/[\u0000\uD800-\uDFFF]/u.test(t.value)) fail(t,'Chuỗi chứa mã Unicode không hợp lệ');
    }
  }
  if (!raw) tokens.push({type:'end', text:'',line,column,offset:source.length,file});
  return tokens;
}

// Explicit source conversion only. Keep UTF-8 data and all comments as written.
export function fromCqn(source) {
  return tokenize(source,true,{cqn:true}).map(t=>{
    if (t.type==='bad' && t.text==='"') fail(t,'Chuỗi chưa đóng');
    return t.text;
  }).join('');
}
export const idImport=id('nhập');
const binary = new Map([
  ['|>',1],[id('hoặc'),2],[id('và'),3],['==',4],['!=',4],['<',4],['>',4],['<=',4],['>=',4],
  ['+',5],['-',5],['*',6],['/',6],['%',6],['^',8]
]);
export const K = Object.fromEntries([...keywords].map(([code,x])=>[x.name,code]));
const literals = new Map([[K.đúng,'TRUE'],[K.sai,'FALSE'],[K.rỗng,'NULL'],[K.thiếu,'NA']]);

export function parse(source,options={}) {
  const ts=tokenize(source,false,options);
  let p=0, depth=0;
  const peek=()=>ts[p], at=s=>peek().text===s, pop=()=>ts[p++];
  const take=s=>at(s)?pop():null;
  function need(s) { return take(s) || fail(peek(),'Cần `'+s+'`'); }
  function lines() { while(take('\n')) {} }
  function sep() { while(take('\n')||take(';')) {} }
  function enter() { if (++depth>110) fail(peek(),'Lồng biểu thức quá sâu'); }
  function name() {
    const t=peek();
    if(t.type!=='word' || keywords.has(t.text) || functions.has(t.text))
      fail(t,'Cần tên mới. Không thể dùng `'+t.text+'`');
    return pop();
  }
  function annotation() {
    if(!take('@')) return null;
    const t=peek();
    if(!contracts.has(t.text)) fail(t,'Kiểu chưa được định nghĩa `'+t.text+'`','E_TYPE');
    return pop();
  }
  function series(end,read) {
    const items=[]; lines();
    if (!at(end)) do { lines(); items.push(read()); lines(); } while (take(','));
    need(end);
    return items;
  }
  function arg() {
    const t=peek(); let key=null;
    if(t.type==='word' && ts[p+1].text===':') { key=pop().text; pop(); }
    return {at:t,key,value:expr()};
  }
  function parameters() {
    need('(');
    return series(')',()=>({at:name(),contract:annotation(),value:take(':')?expr():null}));
  }
  function atom() {
    const t=peek(), op=t.text;
    if (take(K.hàm)) return {kind:'lambda',at:t,params:parameters(),contract:annotation(),body:block()};
    if (take('(')) { lines(); const x=expr(); lines(); need(')'); return x; }
    if (take('[')) return {kind:'vector',at:t,items:series(']',()=>expr())};
    if (take('-')||take('+')||take(K.không)) return {kind:'unary',at:t,op,value:expr(7)};
    if (t.type==='string'||t.type==='number') return {kind:t.type,at:pop()};
    if (literals.has(op)) return {kind:'constant',at:pop(),code:literals.get(op)};
    if (t.type!=='word'||keywords.has(op)) fail(t,'Cần biểu thức');
    pop();
    // A qualified name has exactly two validated parts. No R field access.
    const at=take('.')?{...t,text:t.text+'.'+name().text}:t;
    if (take('(')) return {kind:'call',at,args:series(')',arg)};
    return {kind:'ref',at};
  }
  function expr(min=1) {
    enter(); let a=atom(), count=0;
    while (true) {
      const t=peek(), op=t.text;
      if (++count>256) fail(t,'Biểu thức quá dài');
      if (take('[')) {
        const items=series(']',()=>expr());
        if (items.length<1||items.length>2) fail(t,'Cần một hoặc hai chỉ số');
        a={kind:'index',at:t,base:a,items}; continue;
      }
      const prec=binary.get(op);
      if (!prec || prec<min) break;
      pop(); lines();
      const b=expr(prec+(op==='^'?0:1));
      if(op==='|>') {
        if (b.kind!=='call') fail(b.at,'Sau `|>` cần lời gọi hàm');
        b.args.unshift({at:a.at,key:null,value:a}); a=b;
      } else a={kind:'binary',op,at:t,a,b};
    }
    depth--; return a;
  }
  function block() { lines(); need('{'); enter(); const body=statements(true); need('}'); depth--; return body; }
  function condition() { need('('); lines(); const x=expr(); lines(); need(')'); return x; }
  function stmt() {
    const t=peek();
    if(at(idImport) && ts[p+1].type==='string') {
      pop();
      return {kind:'import',at:t,path:pop().value};
    }
    if (take(K.khối)) return {kind:'module',at:t,label:name(),body:block()};
    if (take(K.hằng)) {
      const label=name(),contract=annotation();
      need(K.là);
      return {kind:'const',at:t,label,contract,value:expr()};
    }
    if (at(K.hàm) && ts[p+1].text!=='(') {
      pop();
      return {kind:'fn',at:t,label:name(),params:parameters(),contract:annotation(),body:block()};
    }
    if (take(K['thử làm'])) {
      const body=block(); lines(); need(K['bắt lỗi']); need('('); const label=name(); need(')');
      return {kind:'attempt',at:t,body,label,handler:block()};
    }
    if (take(K.nếu)) {
      const test=condition(), yes=block(), mark=p;
      let no=null; lines();
      if (take(K.khác)) {
        lines(); enter(); no=at(K.nếu)?[stmt()]:block(); depth--;
      } else p=mark;
      return {kind:'if',at:t,test,yes,no};
    }
    if (take(K.khi)) return {kind:'while',at:t,test:condition(),body:block()};
    if (take(K.mỗi)) {
      const label=name(); need(K.trong);
      return {kind:'for',at:t,label,items:expr(),body:block()};
    }
    if (take(K['trả về'])) return {kind:'return',at:t,value:expr()};
    if (take(K.dừng)||take(K.tiếp)) return {kind:'jump',at:t};
    const x=expr(), contract=annotation();
    if (contract && (x.kind!=='ref'||!at(K.là))) fail(t,'Hợp đồng kiểu cần một khai báo biến','E_TYPE');
    if (take(K.là)) {
      const base=x.kind==='index'?x.base:x;
      if (base.kind!=='ref'||base.at.text.includes('.')||functions.has(base.at.text)) fail(t,'Vế trái phải là tên biến hoặc phần tử');
      return {kind:'assign',at:t,x,contract,value:expr()};
    }
    return {kind:'expr',at:t,x};
  }
  function statements(inner) {
    const out=[]; sep();
    while (peek().type!=='end' && !(inner&&at('}'))) {
      out.push(stmt());
      if (!at('\n')&&!at(';')&&!at('}')&&peek().type!=='end') fail(peek(),'Cần xuống dòng để kết thúc lệnh');
      sep();
    }
    return out;
  }
  return {body:statements(false), strings:ts.filter(t=>t.type==='string').map(t=>t.value)};
}
