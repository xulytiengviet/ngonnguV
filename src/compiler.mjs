import { parse, fail, K } from './parser.mjs';
import { checkTypes } from './types.mjs';
import { tables } from './kernel.mjs';
import { cv, functions, version, id } from './catalog.mjs';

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
  const tokenize=['v_tokens','v_count','v_words','v_markov','v_counts','v_context'].some(s=>used.has(s));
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
// Reject a provable mismatch at a typed binding. Unknown expressions are checked by R.
function guard(value,contract,at,expr) {
  if(!contract)return value;
  const tag=contract.text;
  const certain=expr?.kind==='number'?id('số'):expr?.kind==='string'?id('chữ'):
    expr?.kind==='constant'?({TRUE:id('luận lý'),FALSE:id('luận lý'),NULL:id('rỗng'),NA:id('thiếu')})[expr.code]:null;
  if(certain && certain!==tag && id('dãy')+'_'+certain!==tag)
    fail(expr.at,'Sai kiểu, cần `'+tag+'`, nhận `'+certain+'`','E_TYPE');
  return 'v_contract('+value+', '+quote(tag)+', '+at.line+'L)';
}
function generate(body,debug=false) {
  const defs=new Map(), modules=new Set(), used=new Set(), declarations=[], statements=[];
  let temp=0;
  function signature(params) {
    const args=[];
    for(const p of params) {
      if(args.some(a=>a.code===p.at.text)) fail(p.at,'Trùng tham số `'+p.at.text+'`');
      if(!p.value && args.some(a=>a.optional)) fail(p.at,'Tham số có mặc định phải đứng cuối');
      args.push({code:p.at.text,contract:p.contract,optional:!!p.value});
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
    if(x.kind==='import') fail(x.at,'Cần mở tệp từ dự án trên máy để nhập mô-đun','E_IMPORT');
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
      return 'v_invoke('+at.line+'L, v_callable('+vname(at)+')('+args.map(a=>emit(a.value,scope)).join(', ')+'))';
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
      if(f.args[pos]?.contract) guard('',f.args[pos].contract,arg.at,arg.value);
      ordered[pos]=emit(arg.value,scope);
    }
    for (let i=0;i<f.min;i++) if(ordered[i]===undefined) fail(at,'Thiếu đối số `'+f.args[i].code+'` của `'+f.code+'`');
    const call=f.target+'('+ordered.join(', ')+')';
    return defs.has(at.text)?'v_invoke('+at.line+'L, '+call+')':call;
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
      case 'index': return 'v_read('+sub(x.base)+', list('+x.items.map(sub).join(', ')+'))';
      case 'unary': return '('+(ops.get(x.op)||x.op)+'('+sub(x.value)+'))';
      case 'binary': return '('+sub(x.a)+' '+(ops.get(x.op)||x.op)+' '+sub(x.b)+')';
      default: throw Error('AST');
    }
  }
  function closure(x,scope) {
    const local=new Map(scope), init=[];
    const params=x.params.map(p=>{
      checkName(p.at);
      const value=p.value?' = '+emit(p.value,local):'';
      const name=vname(p.at);
      local.set(p.at.text,p.contract||'var');
      init.push(p.contract?name+' <- '+guard(name,p.contract,p.at,p.value):'force('+name+')');
      return name+value;
    });
    const inner=block(x.body,local,{fn:true,loop:false,direct:true,result:x.contract});
    const end=guard('NULL',x.contract,x.at);
    const lines=['v_tick('+x.at.line+'L)',...init,inner,'invisible('+end+')'];
    return 'function('+params.join(', ')+') {\n'+lines.join('\n').split('\n').map(s=>'  '+s).join('\n')+'\n}';
  }
  function block(nodes,scope,ctx) {
    const lines=[];
    const sub=x=>emit(x,scope);
    const nested=(xs,names,loop=false)=>'{\n'+block(xs,names,{...ctx,direct:false,loop:ctx.loop||loop})
      .split('\n').map(s=>'  '+s).join('\n')+'\n}';
    for(const x of nodes) {
      const t=x.at;
      lines.push('v_loc$line <- '+t.line+'L');
      if(debug) lines.push('v_pause('+quote(t.file||'')+', '+t.line+'L, environment())');
      switch(x.kind) {
        case 'import': fail(t,'Chỉ nhập ở đầu tệp','E_IMPORT'); break;
        case 'fn': case 'module': fail(t,'Khai báo hàm hoặc khối ở cấp ngoài cùng'); break;
        case 'const': {
          if(!ctx.direct) fail(t,'Khai báo hằng ở đầu cấp chương trình hoặc trực tiếp trong hàm');
          checkName(x.label);
          if(scope.has(x.label.text)) fail(x.label,'Tên đã được gán `'+x.label.text+'`');
          lines.push(vname(x.label)+' <- v_bound('+guard(sub(x.value),x.contract,t,x.value)+')');
          scope.set(x.label.text,'const');
          break;
        }
        case 'assign': {
          const target=x.x.kind==='ref'?x.x:x.x.base, name=target.at.text;
          writable(target.at,scope);
          let val=sub(x.value);
          if(x.contract) {
            if(!ctx.direct||scope.has(name)) fail(t,'Chỉ khai báo kiểu khi gán lần đầu ở đầu cấp chương trình hoặc thân hàm','E_TYPE');
            scope.set(name,x.contract);
          }
          if (x.x.kind==='ref') { if(!scope.has(name))scope.set(name,'var'); }
          else val='v_put('+sub(target)+', list('+x.x.items.map(sub).join(', ')+'), '+val+')';
          val=guard(val,scope.get(name)?.text?scope.get(name):null,t,x.x.kind==='ref'?x.value:null);
          lines.push(vname(target.at)+' <- v_bound('+val+')');
          break;
        }
        case 'expr': lines.push(sub(x.x)); break;
        case 'return':
          if(!ctx.fn) fail(t,'Chỉ được trả về trong hàm');
          lines.push('return('+guard(sub(x.value),ctx.result,t,x.value)+')'); break;
        case 'jump':
          if(!ctx.loop) fail(t,'Lệnh cần đặt trong vòng lặp');
          lines.push(t.text===K.dừng?'break':'next'); break;
        case 'attempt': {
          checkName(x.label);
          if(scope.has(x.label.text))fail(x.label,'Cần một tên lỗi mới');
          const ok=new Map(scope),caught=new Map(scope);
          caught.set(x.label.text,'var');
          const issue='v_problem_'+(++temp);
          const expr=nested(x.body,ok), handler=nested(x.handler,caught);
          lines.push(issue+' <- tryCatch({\n'+expr+'\nNULL\n}, error=v_handle)');
          lines.push('if (!is.null('+issue+')) {\n'+vname(x.label)+' <- '+issue+'\n'+handler+'\n}');
          for(const [name,kind] of ok) if(name!==x.label.text&&caught.has(name)) scope.set(name,kind);
          break;
        }
        case 'if': {
          const yes=new Map(scope), no=new Map(scope);
          lines.push('if (v_test('+sub(x.test)+')) '+nested(x.yes,yes)+(x.no?' else '+nested(x.no,no):''));
          for(const [name,kind] of yes) if(no.has(name)) scope.set(name,kind);
          break;
        }
        case 'while': lines.push('while ({v_tick('+t.line+'L); v_test('+sub(x.test)+')}) '+nested(x.body,new Map(scope),true)); break;
        case 'for': {
          writable(x.label,scope);
          if(scope.get(x.label.text)?.text) fail(x.label,'Tên vòng lặp đã có kiểu','E_TYPE');
          const it=new Map(scope); it.set(x.label.text,'var');
          lines.push('for ('+vname(x.label)+' in '+sub(x.items)+') {\nv_tick('+t.line+'L)\n'+nested(x.body,it,true)+'\n}'); break;
        }
        default: throw Error('AST');
      }
    }
    return lines.join('\n');
  }
  const declared=new Map();
  for(const x of statements) {
    if(x.kind==='assign'&&x.x.kind==='ref') declared.set(x.x.at.text,x.contract||declared.get(x.x.at.text)||'var');
    if(x.kind==='const') declared.set(x.label.text,'const');
  }
  const head=declarations.map(x=>vname(x.label)+' <- '+closure(x,x.external?new Map():declared));
  const main=block(statements,new Map(),{direct:true});
  return {program:head.join('\n')+'\n'+main,used};
}

export function compile(source,{runtime='',data='',extra=[],cqn=false,ast=parse(source,{cqn}),debug=false,liveDecode=false}={}) {
  const {program,used}=generate(ast.body,debug);
  checkTypes(ast.body);
  if (data.length>524288) fail(null,'Dữ liệu vượt giới hạn 524288 ký tự');
  if (!runtime) return {ast,program,used};
  const input=used.has('v_input')?data:'';
  const lookup=new Set(used);
  if(liveDecode)lookup.delete('v_decode');
  const table=dictionary([...ast.strings,input,...extra],lookup);
  const r=[
    '# V '+version+' · CVNSS4.0 · UTF-8 · GPL-3.0-or-later',
    'local({','v_loc <- new.env(parent = emptyenv())','v_loc$line <- 1L',
    'v_data <- '+quote(input), table, tables, runtime, 'tryCatch({',program,'invisible(NULL)',
    '}, error=function(e) {',
    '  failure <- v_issue(e)',
    '  stop(paste0("V[", failure[[2]], "] ", failure[[1]], " · ", failure[[3]]), call.=FALSE)',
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
      const add=e.message?.match(/V\[\d+\] E_DICT · [^\n]*V_DICT\[([\p{L}\p{M} ]+)\]/u);
      if (!add || attempt>=7) throw e;
      const before=extra.size;
      for(const s of add[1].split(' ')) extra.add(s);
      if(extra.size===before) throw e;
    }
  }
}
