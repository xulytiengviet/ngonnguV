// Use the same standalone SWI build as the browser worker, also in CI.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {read} from '../src/node.mjs';
import {prepare} from '../src/logic.mjs';
import {openProlog} from '../src/swipl.mjs';

const path=resolve(process.argv[2]||'runtime/swipl-bundle.js');
const expected=read('web/logic-worker.js').match(/integrity='sha384-([^']+)'/)[1];
assert.equal(createHash('sha384').update(readFileSync(path)).digest('base64'),expected);
const SWIPL=createRequire(import.meta.url)(path);
const wasm=await SWIPL({arguments:['-q']});
wasm.FS.writeFile('/core.pl',read('prolog/core.pl'));
assert.equal(wasm.prolog.query("consult('/core.pl')").once().success,true);
const native=openProlog();
try{
  const vendor=read('vendor/cvnss-converter.js');
  const vals=name=>JSON.parse(vendor.split('const '+name+' = Object.freeze(')[1].split(');')[0]);
  const forms=[...new Set(['BASE_ROWS','PATCH_54','PATCH_56'].flatMap(name=>vals(name).map(r=>'l'+r.at(-1))))];
  assert.equal(forms.length,810);
  const inputs=[...forms,'Toiy ses hocr xuv lij tizb Vidf.', 'nusx mis thadf','xuv LIJ','xuv, lij','ses','qzzt',''];
  for(const mode of ['canonical','context','strict','global']){
    const {facts}=prepare(inputs,{mode});
    const {Result}=wasm.prolog.query('cvnss:resolve(Input,Result)',{Input:facts}).once();
    assert.deepEqual(Result,await native.solve(facts));
    console.log(mode,'· SWI bản địa / Wasm ·',inputs.length,'đầu vào · OK');
  }
} finally {native.close()}
