export type Mode = "context" | "strict" | "canonical" | "global";
export type Reason = "unique" | "unknown" | "canonical" | "context" | "conflict" | "unresolved" | "global";
export interface Settings {
  mode?: Mode;
  pairs?: readonly (readonly [string, string])[];
}
export interface Reading {
  code: string;
  start: number;
  end: number;
  candidates: string[];
  canonical: string;
  critical: boolean;
  sources: string[];
  selected: string | null;
  reason: Reason;
  evidence: {candidate: string; side: "left" | "right"; word: string}[];
}
export interface Analysis {
  version: 1;
  converter: string;
  mode: Mode;
  output: string;
  words: Reading[];
  stats: {tokens: number; domains: number; windows: number};
  audit: {total:number; known:number; unknown:number; ambiguous:number; critical:number; unresolved:number; coverage:number|null; resolutionRate:number|null; byReason:Record<Reason,number>};
}
export interface VLogic {
  analyze(request: Settings & {text: string}): Promise<Analysis>;
  decode(texts: readonly string[], settings?: Settings): Promise<string[]>;
  close(): void;
}
export function openProlog(options?: {binary?: string; timeout?: number}): VLogic;
