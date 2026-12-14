import {openProlog, type Settings} from "../src/swipl.mjs";
export {openProlog} from "../src/swipl.mjs";
export type {Analysis, Mode, Reading, Reason, Settings, VLogic} from "../src/swipl.mjs";

// Backpressure and an explicit per-record boundary. Iterator cancellation
// disposes of the same SWI process used for all preceding batches.
export async function* decodeCorpus(
  records: AsyncIterable<string> | Iterable<string>, settings: Settings = {}
): AsyncGenerator<string> {
  const pl = openProlog();
  try {
    let batch: string[] = [], size = 0;
    for await (const text of records) {
      if (batch.length && (batch.length >= 256 || size + text.length > 16384)) {
        yield* await pl.decode(batch, settings);
        batch = [];
        size = 0;
      }
      batch.push(text);
      size += text.length;
    }
    if (batch.length) yield* await pl.decode(batch, settings);
  } finally {
    pl.close();
  }
}
