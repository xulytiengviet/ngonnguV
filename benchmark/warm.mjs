// Instrument exactly the single benchmark call in the exported R script.
// Compilation and library loading are excluded here and included in run.py's CLI runs.
import {read,runtime,execute} from '../src/node.mjs';
import {compile} from '../src/compiler.mjs';
const [file,count]=process.argv.slice(2);
if(!/^\d+$/.test(count))throw Error('rounds');
const {r,program}=compile(read(file),{runtime,cqn:true});
const call=program.trimEnd().split('\n').at(-1);
if(!/^v_out\(v_invoke\(\d+L, V_f\(\d+\)\)\)$/.test(call))throw Error(call);
const timed=[
  'for(.round in seq_len('+count+')) {',
  '  .t <- proc.time()[[3L]]',
  '  .x <- '+call.slice(6,-1),
  '  .dt <- 1000*(proc.time()[[3L]]-.t)',
  '  cat(.x, .dt, "\\n")',
  '}'
].join('\n');
const {out,warn}=execute(r.replace(program,()=>program.replace(call,()=>timed)),{timeout:90000});
if(warn)throw Error(warn);
process.stdout.write(out);
