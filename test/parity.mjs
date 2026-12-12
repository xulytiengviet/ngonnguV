import assert from 'node:assert/strict';
import {samples} from '../web/samples.mjs';
import {labs} from '../web/labs.mjs';
import {compile} from '../src/compiler.mjs';
import {execute,runtimeFor} from '../src/node.mjs';
import {fromCqn} from '../src/parser.mjs';
const runtime=runtimeFor(true);
const run=code=>execute(compile(code,{runtime}).r);
for(const s of samples){
  const {out,warn}=run(s.code);
  assert.equal(warn,'',s.file);
  assert.equal(out,s.out,s.file);
}
for(const lab of labs){
  const expected=lab.id==='lo'?lab.expected+'+Vlang':lab.expected;
  assert.equal(run(lab.code).out.trimEnd(),expected,lab.id);
}
for(const src of ['mã_số("Việt")','ký_hiệu([-1])','mức_khung([1])','đếm_mã([1,3],2)',
                  'tam_phân([0.5])','tỉ_lệ_lô(ma_trận([1],1,1),ma_trận([2,3],1,2))'])
  assert.throws(()=>run(fromCqn(src)),/V\[1\]/);
console.log('R + Vlang ·',samples.length,'bài và',labs.length,'ví dụ đặc tả · OK');
