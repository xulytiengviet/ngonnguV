import { parse, fail, K } from './parser.mjs';
import { cv, functions, version } from './catalog.mjs';

export function quote(s) {
  if (/[\u0000\uD800-\uDFFF]/u.test(s)) fail(null,'Dữ liệu có mã Unicode không hợp lệ');
  // Keep script lines short. Rscript with --encoding can split a multibyte
  // character across input buffers. Escape non-ASCII user text as code points.
  const literal=text=>JSON.stringify(text).replace(/[^\x00-\x7f]/gu,c=>{
    const n=c.codePointAt(0);
    return n<=0xffff?'\\u'+n.toString(16).padStart(4,'0'):'\\U'+n.toString(16).padStart(8,'0');
  });
  if (s.length<=240) return literal(s);
  const chunks=[];
  for(let i=0;i<s.length;) {
    let end=Math.min(i+240,s.length);
    if(end<s.length && /[\uD800-\uDBFF]/.test(s[end-1])) end--;
    chunks.push(literal(s.slice(i,end)));
    i=end;
  }
  return 'paste0(c(\n'+chunks.join(',\n')+'\n), collapse="")';
}
function vector(items) {
  return items.length ? 'c(\n'+items.map(quote).join(',\n')+'\n)' : 'character()';
}

// Make portable R files without evaluating JavaScript from R. Limit this table
// to the input vocabulary, including common changes of case and opposite forms.
function dictionary(strings, used) {
  const convert=['v_encode','v_decode','v_candidates','v_ambiguous','v_exact','v_keep','v_restore'].some(s=>used.has(s));
  const norm=convert || used.has('v_nfc') || used.has('v_plain');
  const tokenize=['v_tokens','v_count','v_words','v_markov'].some(s=>used.has(s));
  const columns=[[],[],[],[],[],[]];
  const seen=new Set(), forms=new Set();
  function add(word) {
    if (seen.has(word)) return;
    seen.add(word);
    if(seen.size>80000) fail(null,'Quá nhiều dạng tiếng. Hãy chia nhỏ đầu vào');
    const nfc=word.normalize('NFC');
    const plain=nfc.normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').replaceAll('Đ','D');
    const info=convert?cv.inspectWord(nfc):null;
    [word,nfc,plain,convert?cv.fromCqn(nfc).cvss:'',info?.selected||'',info?.candidates.join('|')||'']
      .forEach((v,i)=>columns[i].push(v));
  }
  if (norm || (tokenize && strings.some(s=>/\p{M}/u.test(s)))) {
    for(const s of strings) for(const [word] of s.matchAll(/[\p{L}\p{M}]+/gu)) {
      if ((!norm && !/\p{M}/u.test(word)) || forms.has(word)) continue;
      forms.add(word);
      const lower=word.toLowerCase(), first=String.fromCodePoint(lower.codePointAt(0));
      for (const w of new Set([word,lower,word.toUpperCase(),first.toUpperCase()+lower.slice(first.length)])) {
        add(w); add(w.normalize('NFC'));
        if(convert) {
          add(cv.fromCqn(w).cvss);
          for(const c of cv.candidatesForWord(w)) add(c);
        }
      }
    }
  }
  return 'v_dict <- list('+columns.map(vector).join(',\n')+')';
}

const vname=t=>'V_'+t.text;
const ops=new Map([[K.và,'&'],[K.hoặc,'|'],[K.không,'!'],['%','%%']]);
function generate(body) {
  const defs=new Map(), modules=new Set(), used=new Set(), declarations=[], statements=[];
  function signature(params) {
    const args=[];
    for(const p of params) {
      if(args.some(a=>a.code===p.at.text)) fail(p.at,'Trùng tham số `'+p.at.text+'`');
      if(!p.value && args.some(a=>a.optional)) fail(p.at,'Tham số có mặc định phải đứng cuối');
      args.push({code:p.at.text,optional:!!p.value});
    }
    return args;
  }
  function register(fn,mod=''){
    const label=mod?{...fn.label,text:mod+'.'+fn.label.text}:fn.label;
    if(defs.has(label.text)||modules.has(label.text)) fail(label,'Trùng tên hàm `'+label.text+'`');
    const args=signature(fn.params);
    defs.set(label.text,{code:label.text,target:vname(label),args,min:args.filter(a=>!a.optional).length,max:args.length});
    declarations.push({...fn,label});
  }
  // Modules are compile-time namespaces. Every exported name is qualified.
  for(const x of body) {
    if(x.kind==='fn') register(x);
    else if(x.kind==='module') {
      const name=x.label.text;
      if(modules.has(name)||defs.has(name)) fail(x.label,'Trùng tên khối `'+name+'`');
      modules.add(name);
      for(const fn of x.body) {
        if(fn.kind!=='fn') fail(fn.at,'Khối chỉ chứa khai báo hàm');
        register(fn,name);
      }
    } else statements.push(x);
  }
  function checkName(t) {
    if(defs.has(t.text)||modules.has(t.text)) fail(t,'Trùng tên hàm hoặc khối `'+t.text+'`');
  }
  function writable(t,scope) {
    checkName(t);
    if(scope.get(t.text)==='const') fail(t,'Không thể gán lại hằng `'+t.text+'`');
  }
  function call(node,scope) {
    const {at,args}=node, f=functions.get(at.text)||defs.get(at.text);
    if (!f) {
      if(!scope.has(at.text)) fail(at,'Chưa định nghĩa hàm `'+at.text+'`');
      if(args.some(a=>a.key)) fail(at,'Gọi qua biến chỉ nhận đối số theo vị trí');
      return 'v_callable('+vname(at)+')('+args.map(a=>emit(a.value,scope)).join(', ')+')';
    }
    used.add(f.target);
    const ordered=[];
    let named=false;
    for (const [i,arg] of args.entries()) {
      if (named && !arg.key) fail(arg.at,'Đối số có tên phải đứng sau đối số theo vị trí');
      if (arg.key) named=true;
      const pos=arg.key?f.args.findIndex(a=>a.code===arg.key):i;
      if (pos<0) fail(arg.at,'Không có tham số `'+arg.key+'` trong `'+f.code+'`');
      if(pos>=f.max) fail(arg.at,'Thừa đối số của `'+f.code+'`');
      if(ordered[pos]!==undefined) fail(arg.at,'Lặp đối số `'+arg.key+'`');
      ordered[pos]=emit(arg.value,scope);
    }
    for (let i=0;i<f.min;i++) if(ordered[i]===undefined) fail(at,'Thiếu đối số `'+f.args[i].code+'` của `'+f.code+'`');
    return f.target+'('+ordered.join(', ')+')';
  }
  function emit(x,scope) {
    const sub=y=>emit(y,scope);
    switch(x.kind) {
      case 'number': return String(Number(x.at.text));
      case 'constant': return x.code;
      case 'string': return quote(x.at.value);
      case 'vector': return 'c('+x.items.map(sub).join(', ')+')';
      case 'lambda':
        signature(x.params);
        return '('+closure(x,scope)+')';
      case 'ref':
        if (!scope.has(x.at.text) && !defs.has(x.at.text)) fail(x.at,'Biến chưa được gán `'+x.at.text+'`');
        return vname(x.at);
      case 'call': return call(x,scope);
      case 'index': return sub(x.base)+'['+x.items.map(sub).join(', ')+']';
      case 'unary': return '('+(ops.get(x.op)||x.op)+'('+sub(x.value)+'))';
      case 'binary': return '('+sub(x.a)+' '+(ops.get(x.op)||x.op)+' '+sub(x.b)+')';
      default: throw Error('AST');
    }
  }
  function closure(x,scope) {
    const local=new Map(scope);
    const params=x.params.map(p=>{
      checkName(p.at);
      const value=p.value?' = '+emit(p.value,local):'';
      local.set(p.at.text,'var');
      return vname(p.at)+value;
    });
    const inner=block(x.body,local,{fn:true,loop:false,direct:true});
    return 'function('+params.join(', ')+') {\n'+inner.split('\n').map(s=>'  '+s).join('\n')+'\n  invisible(NULL)\n}';
  }
  function block(nodes,scope,ctx) {
    const lines=[];
    const sub=x=>emit(x,scope);
    const nested=(xs,names,loop=false)=>'{\n'+block(xs,names,{...ctx,direct:false,loop:ctx.loop||loop})
      .split('\n').map(s=>'  '+s).join('\n')+'\n}';
    for(const x of nodes) {
      const t=x.at;
      lines.push('v_loc$line <- '+t.line+'L');
      switch(x.kind) {
        case 'fn': case 'module': fail(t,'Khai báo hàm hoặc khối ở cấp ngoài cùng'); break;
        case 'const': {
          if(!ctx.direct) fail(t,'Khai báo hằng ở đầu cấp chương trình hoặc trực tiếp trong hàm');
          checkName(x.label);
          if(scope.has(x.label.text)) fail(x.label,'Tên đã được gán `'+x.label.text+'`');
          lines.push(vname(x.label)+' <- '+sub(x.value));
          scope.set(x.label.text,'const');
          break;
        }
        case 'assign': {
          const val=sub(x.value);
          const name=x.x.kind==='ref'?x.x.at:x.x.base.at;
          writable(name,scope);
          if (x.x.kind==='ref') scope.set(name.text,'var');
          lines.push(sub(x.x)+' <- '+val);
          break;
        }
        case 'expr': lines.push(sub(x.x)); break;
        case 'return':
          if(!ctx.fn) fail(t,'Chỉ được trả về trong hàm');
          lines.push('return('+sub(x.value)+')'); break;
        case 'jump':
          if(!ctx.loop) fail(t,'Lệnh cần đặt trong vòng lặp');
          lines.push(t.text===K.dừng?'break':'next'); break;
        case 'if': {
          const yes=new Map(scope), no=new Map(scope);
          lines.push('if (v_test('+sub(x.test)+')) '+nested(x.yes,yes)+(x.no?' else '+nested(x.no,no):''));
          for(const [name,kind] of yes) if(no.has(name)) scope.set(name,kind);
          break;
        }
        case 'while': lines.push('while (v_test('+sub(x.test)+')) '+nested(x.body,new Map(scope),true)); break;
        case 'for': {
          writable(x.label,scope);
          const it=new Map(scope); it.set(x.label.text,'var');
          lines.push('for ('+vname(x.label)+' in '+sub(x.items)+') '+nested(x.body,it,true)); break;
        }
        default: throw Error('AST');
      }
    }
    return lines.join('\n');
  }
  const declared=new Map();
  for(const x of statements) {
    if(x.kind==='assign'&&x.x.kind==='ref') declared.set(x.x.at.text,'var');
    if(x.kind==='const') declared.set(x.label.text,'const');
  }
  const head=declarations.map(x=>vname(x.label)+' <- '+closure(x,declared));
  const main=block(statements,new Map(),{direct:true});
  return {program:head.join('\n')+'\n'+main,used};
}

export function compile(source,{runtime='',data='',extra=[]}={}) {
  const ast=parse(source);
  const {program,used}=generate(ast.body);
  if (data.length>524288) fail(null,'Dữ liệu vượt giới hạn 524288 ký tự');
  if (!runtime) return {ast,program,used};
  const input=used.has('v_input')?data:'';
  const table=dictionary([...ast.strings,input,...extra],used);
  const r=[
    '# V '+version+' · CVNSS4.0 · UTF-8 · GPL-3.0-or-later',
    'local({','v_loc <- new.env(parent = emptyenv())','v_loc$line <- 1L',
    'v_data <- '+quote(input), table, runtime, 'tryCatch({',program,'invisible(NULL)',
    '}, error=function(e) {',
    '  stop(paste0("V[", v_loc$line, "] ", conditionMessage(e)), call.=FALSE)',
    '})','})',''
  ].join('\n');
  return {ast,program,r,used};
}

// The R backend is deterministic, with buffered output and no user-accessible I/O.
// A computed spelling (e.g. a slice of a string) can require new dictionary rows.
// Restart with those rows, exposing only the final result and complete R source.
export async function evaluate(source,options,run) {
  const extra=new Set();
  for(let attempt=0; ;attempt++) {
    const {r}=compile(source,{...options,extra});
    if(!r) throw Error('R');
    try { return {r,result:await run(r)}; }
    catch(e) {
      const add=e.message?.match(/V_DICT\[([\p{L}\p{M} ]+)\]/u);
      if (!add || attempt>=7) throw e;
      const before=extra.size;
      for(const s of add[1].split(' ')) extra.add(s);
      if(extra.size===before) throw e;
    }
  }
}
