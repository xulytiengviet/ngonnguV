import {decodeCorpus, openProlog, type Analysis} from '../sdk/vlogic.mts';

const pl = openProlog();
try {
  const r: Analysis = await pl.analyze({text:"xuv lij"});
  if (r.output !== "xử lý" || r.words[1].reason !== "context")
    throw Error("TypeScript · trace");
} finally {pl.close()}

let i = 0;
const records = Array.from({length:600}, (_,j)=>j%2?"xuv lij":"lij");
for await (const line of decodeCorpus(records, {mode:"strict"})) {
  if (line !== (i++%2?"xử lý":"lij")) throw Error("TypeScript · batch");
}
if (i!==records.length) throw Error("TypeScript · length");
console.log("TypeScript · 600/600");
