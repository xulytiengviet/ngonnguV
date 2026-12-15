// Shared by native SWI and WebAssembly. The audited converter owns all
// spellings. Only Prolog resolves competing candidates.
import {cv} from './catalog.mjs';

const modes=['canonical','context','strict','global'];
const reasons=['unique','canonical','context','unknown','unresolved','conflict','global'];
const lower=s=>s.normalize('NFC').toLowerCase();
const invalid=()=>{throw Error('E_LOGIC · Cần text, mode và tối đa 64 cặp tiếng Quốc ngữ')};
const limit=()=>{throw Error('E_LIMIT · Hãy chia nhỏ lô suy luận')};
const badReply=()=>{throw Error('E_PROLOG · Phản hồi không hợp lệ')};

export function options({mode='context',pairs=[]}={}) {
  if(!modes.includes(mode)||!Array.isArray(pairs)||pairs.length>64)invalid();
  return {mode,pairs:pairs.map(p=>{
    if(!Array.isArray(p)||p.length!==2||p.some(w=>typeof w!=='string'||w.length>64||!/^\p{L}[\p{L}\p{M}]*$/u.test(w)))invalid();
    return p.map(lower);
  })};
}

// Intern the domains and the distinct local windows once per batch. The
// position map is kept here so that whitespace never crosses the bridge.
export function prepare(texts,settings={}) {
  const {mode,pairs}=options(settings);
  if(!Array.isArray(texts)||texts.length>16384)limit();
  const lex=[],windows=[],domains=new Map(),ids=new Map(),rows=[],segments=[];
  let chars=0, tokens=0;
  const documents=texts.map(text=>{
    if(typeof text!=='string'||/[\u0000\uD800-\uDFFF]/u.test(text))invalid();
    if((chars+=text.length)>524288)limit();
    const words=[];
    for(const {0:raw,index} of text.matchAll(/[\p{L}\p{M}]+/gu)){
      if(++tokens>65536||raw.length>256)limit();
      const nfc=raw.normalize('NFC');
      if(!domains.has(nfc)){
        if(lex.length>=16384)limit();
        const info=cv.inspectWord(nfc);
        const pref=info.candidates.indexOf(info.selected)+1;
        if(!pref)throw Error('E_CVNSS · Phương án ngoài tập ứng viên');
        lex.push([info.candidates.map(lower),info.sources.length?pref:0]);
        domains.set(nfc,{info,id:lex.length});
      }
      words.push({...domains.get(nfc),raw,index,end:index+raw.length});
    }
    const adjacent=(a,b)=>a&&b&&/^[ \t\p{Zs}]+$/u.test(text.slice(a.end,b.index));
    let segment;
    for(const [i,w] of words.entries()){
      if(mode==='global'){
        if(!adjacent(words[i-1],w)){segment=[];segments.push(segment);}
        segment.push(w.id);
        w.row=rows.length;
        rows.push(w);
        windows.push([0,w.id,0]);
        continue;
      }
      const context=w.info.ambiguous&&mode!=='canonical';
      const left=context&&adjacent(words[i-1],w)?words[i-1].id:0;
      const right=context&&adjacent(w,words[i+1])?words[i+1].id:0;
      const key=left+'/'+w.id+'/'+right;
      if(!ids.has(key)){
        ids.set(key,windows.length);
        windows.push([left,w.id,right]);
        rows.push(w);
      }
      w.row=ids.get(key);
    }
    return {text,words};
  });
  function finish(decisions,trace=true){
    if(!Array.isArray(decisions)||decisions.length!==windows.length)badReply();
    const decoded=rows.map(({info},i)=>{
      const row=decisions[i];
      if(!Array.isArray(row)||row.length!==3)badReply();
      const [choice,reason,facts]=row;
      if(!Number.isInteger(choice)||choice<0||choice>info.candidates.length||
         !reasons.includes(reason)||!Array.isArray(facts))badReply();
      const evidence=facts.map(([k,side,word])=>{
        const candidate=info.candidates[k-1];
        if(!candidate||!['left','right'].includes(side)||typeof word!=='string')badReply();
        return {candidate,side,word};
      });
      return {selected:info.candidates[choice-1]??null,reason,evidence};
    });
    return documents.map(({text,words})=>{
      const readings=[];
      let last=0,output='';
      for(const {index,end,raw,info,row} of words){
        const decision=decoded[row];
        output+=text.slice(last,index)+(decision.selected??raw);
        last=end;
        if(trace)readings.push({code:raw,start:index,end,candidates:info.candidates,canonical:info.selected,
          critical:info.critical,sources:info.sources,...decision});
      }
      output+=text.slice(last);
      return trace?{output,words:readings}:output;
    });
  }
  return {facts:{mode,pairs,lex,windows,...(mode==='global'?{segments}:{})},finish,tokens};
}

export async function analyze(request,solve) {
  if(!request||typeof request.text!=='string'||Object.keys(request).some(k=>!['text','mode','pairs'].includes(k)))invalid();
  const {facts,finish,tokens}=prepare([request.text],request);
  const [answer]=finish(await solve(facts));
  return {version:1,converter:cv.VERSION,mode:facts.mode,...answer,
    stats:{tokens,domains:facts.lex.length,windows:facts.windows.length},audit:auditWords(answer.words)};
}

// Counts are descriptive, never a probability of linguistic correctness.
export function auditWords(words){
  const byReason=Object.fromEntries(reasons.map(reason=>[reason,0]));
  let known=0,ambiguous=0,critical=0,unresolved=0;
  for(const w of words){
    byReason[w.reason]++;
    if(w.sources.length){known++;if(w.candidates.length>1)ambiguous++;}
    if(w.critical)critical++;
    if(w.selected===null)unresolved++;
  }
  const total=words.length;
  return {total,known,unknown:total-known,ambiguous,critical,unresolved,
    coverage:total?known/total:null,resolutionRate:total?(total-unresolved)/total:null,byReason};
}
