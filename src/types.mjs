// Conservative flow analysis. Null means unknown, NOT the V value "rỗng".
// Never inspect user data or execute an R expression during a check.
import {contracts,functions} from './catalog.mjs';
import {fail,K} from './parser.mjs';

const num='số', str='chữ', bool='luận lý', nil='rỗng', list='danh sách', mat='bảng số';
const arr=t=>'dãy '+t;
const base=t=>t?.startsWith('dãy ')?t.slice(4):t;
const scalar=t=>[num,str,bool].includes(t);
const annotation=t=>contracts.get(t?.text);
const result=new Map([
  ['length',num],['v_count',num],['v_distance',num],['v_ttr',num],
  ['v_tokens',arr(str)],['v_split',arr(str)],['v_words',arr(str)],
  ['v_join',str],['v_kind',str],['v_type',str],['v_unbase27',str],
  ['v_base27',arr(num)],['v_seq',arr(num)],['v_trits',mat],['v_crt',mat],
  ['all',bool],['any',bool],['list',list],['sum',num],['prod',num],
  ['v_error_code',str],['v_error_line',num],['v_error_text',str]
]);
const numeric=new Set(['sum','prod','sqrt','log','abs','round','exp','sin','cos','v_trits','v_unbase27']);
const textOnly=new Set(['v_tokens','v_count','v_split','v_words','v_base27','v_encode','v_decode','v_nfc']);
const arithmetic=new Set(['+','-','*','/','%','^']);
function problem(t,s){fail(t,s,'E_TYPE')}
function expect(t,want,got){
  if(!want||!got||want===got)return;
  // A vector of length one is also a scalar in R. Length is checked at runtime.
  if(base(want)===base(got))return;
  problem(t,'Cần '+want+', nhận '+got);
}
function vectorOf(types){
  const values=types.filter(x=>x!==nil);
  if(!values.length)return nil;
  if(values.some(t=>!scalar(base(t))))return null;
  const b=values.map(base);
  const t=b.includes(str)?str:b.includes(num)?num:bool;
  return values.length===1&&scalar(values[0])?t:arr(t);
}

export function checkTypes(body){
  const defs=new Map();
  for(const x of body){
    if(x.kind==='fn')defs.set(x.label.text,x);
    if(x.kind==='module')for(const f of x.body)defs.set(x.label.text+'.'+f.label.text,f);
  }
  function closure(fn,outer){
    const env=new Map(outer);
    for(const p of fn.params){
      const type=annotation(p.contract);
      if(p.value)expect(p.value.at,type,infer(p.value,env));
      env.set(p.at.text,{type,fixed:type});
    }
    walk(fn.body,env,annotation(fn.contract));
  }
  function infer(x,env){
    const sub=y=>infer(y,env);
    switch(x.kind){
      case 'number':return num;
      case 'string':return str;
      case 'constant':return x.code==='NULL'?nil:x.code==='NA'?null:bool;
      case 'ref':return env.get(x.at.text)?.type;
      case 'vector':return vectorOf(x.items.map(sub));
      case 'index':{
        const t=sub(x.base);
        x.items.forEach(sub);
        // Indexing a matrix can return a matrix, a vector or a scalar.
        return scalar(base(t))?arr(base(t)):null;
      }
      case 'lambda':
        closure(x,fixedOnly(env));
        return 'hàm';
      case 'unary':case 'binary':{
        const ts=x.kind==='unary'?[sub(x.value)]:[sub(x.a),sub(x.b)];
        const math=arithmetic.has(x.op);
        if(math||[K.không,K.và,K.hoặc].includes(x.op)){
          const invalid=ts.find(t=>[str,list,'hàm'].includes(base(t)));
          if(invalid)problem(x.at,'Toán tử `'+x.op+'` không nhận '+invalid+
            (base(invalid)===str&&math?'. Hãy đổi sang số trước khi tính.':''));
        }
        if(ts.some(t=>!scalar(base(t))))return null;
        const t=math?num:bool;
        return ts.every(scalar)?t:arr(t);
      }
      case 'call':{
        const name=x.at.text,fn=defs.get(name),f=functions.get(name);
        // Lazy fallback is explicitly allowed to handle a runtime error.
        if(f?.target==='v_try')return null;
        const args=[];
        for(const [i,a] of x.args.entries()){
          const t=sub(a.value);
          const pos=a.key?(fn?fn.params.findIndex(p=>p.at.text===a.key):f?.args.findIndex(p=>p.code===a.key)):i;
          if(fn)expect(a.value.at,annotation(fn.params[pos]?.contract),t);
          args[pos]=t;
        }
        if(fn)return annotation(fn.contract);
        const op=f?.target, t=args[0];
        if(numeric.has(op)&&base(t)===str)problem(x.at,'Hàm `'+name+'` cần dữ liệu số, nhận '+t);
        if(textOnly.has(op)&&[num,bool,mat,list].includes(base(t)))problem(x.at,'Hàm `'+name+'` cần văn bản, nhận '+t);
        if(op==='c')return vectorOf(args);
        if(['as.numeric','as.character','is.na','toupper','tolower','v_encode','v_decode','v_nfc','v_plain','nchar'].includes(op)&&scalar(base(t))){
          const out=op==='as.numeric'||op==='nchar'?num:op==='is.na'?bool:str;
          return scalar(t)?out:arr(out);
        }
        return result.get(op);
      }
    }
    return null;
  }
  function fixedOnly(env){
    return new Map([...env].map(([k,b])=>[k,{type:b.fixed,fixed:b.fixed}]));
  }
  function join(env,a,b){
    for(const [k,v] of a)if(b.has(k))env.set(k,v.type===b.get(k).type?v:{type:v.fixed,fixed:v.fixed});
  }
  function condition(x,env){
    const t=infer(x,env);
    if(t&&base(t)!==bool)problem(x.at,'Điều kiện cần một giá trị luận lý, nhận '+t);
  }
  function walk(nodes,env,returns){
    for(const x of nodes)switch(x.kind){
      case 'const':case 'assign':{
        const t=infer(x.value,env);
        if(x.x?.kind==='index'){
          x.x.items.forEach(a=>infer(a,env));
          const name=x.x.base.at.text,old=env.get(name);
          env.set(name,{type:old?.fixed,fixed:old?.fixed});
          break;
        }
        const name=(x.label||x.x.at).text;
        const fixed=annotation(x.contract)||env.get(name)?.fixed;
        expect(x.value.at,fixed,t);
        env.set(name,{type:fixed||t,fixed:x.kind==='const'?t:fixed});
        break;
      }
      case 'return':expect(x.value.at,returns,infer(x.value,env));break;
      case 'expr':infer(x.x,env);break;
      case 'if':{
        condition(x.test,env);
        const a=new Map(env),b=new Map(env);
        walk(x.yes,a,returns);walk(x.no||[],b,returns);join(env,a,b);
        break;
      }
      case 'attempt':{
        // The protected branch can deliberately raise E_TYPE. Preserve its handler.
        const after=fixedOnly(env);
        walk(x.handler,new Map(after),returns);
        join(env,after,after);
        break;
      }
      case 'for':case 'while':{
        const inner=fixedOnly(env);
        if(x.test)condition(x.test,env);
        if(x.items){
          const t=infer(x.items,env);
          inner.set(x.label.text,{type:scalar(base(t))?base(t):null});
        }
        walk(x.body,inner,returns);
        join(env,new Map(env),inner);
        break;
      }
    }
  }
  for(const fn of defs.values())closure(fn, new Map());
  walk(body,new Map());
}
