import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {build,execute,read,root} from '../src/node.mjs';
import {fromCqn} from '../src/parser.mjs';
import {join} from 'node:path';
test('V discrete: compiler → R, all ten builtins',()=>{
  const src=read(join(root,'examples/discrete/toan-roi-rac.vqn'));
  const r=execute(build(fromCqn(src)).r);
  assert.equal(r.warn,'');
  assert.equal(r.out.trimEnd(),'1 2 3\n2\n6\n24\n4\n56\n0 1 2\n-1 0 0');
  assert.equal(execute(build(fromCqn('in_ra(hiệu_tập([1,2],[2,3]), bao_đóng(ma_trận([0,1,0,0],2,2))[1,2])')).r).out.trimEnd(),'1\ndugj');
});
test('V discrete: audit exactly 100 cases, minimum 90 and mandatory gates',()=>{
  const r=spawnSync(process.env.RSCRIPT||'Rscript',['--vanilla','test/discrete-audit.R'],{cwd:root,encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+'\n'+r.stderr);
  assert.match(r.stdout,/DISCRETE_AUDIT (9[0-9]|100)\/100 mandatory=PASS PASS/);
  console.log(r.stdout.trim().split('\n').at(-1));
});

test('Shared profile: Base27 and CRT108',()=>{
  const r=spawnSync(process.env.RSCRIPT||'Rscript',['--vanilla','test/interop.R'],{cwd:root,encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+'\n'+r.stderr);
  assert.match(r.stdout,/INTEROP PASS/);
});
