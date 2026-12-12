import {tokenize} from './parser.mjs';
import {compile} from './compiler.mjs';

// Use the lexer so braces in strings or comments never affect indentation.
export function indent(text,original=text) {
  compile(text);
  const byLine=new Map();
  for(const tok of tokenize(text,true)){
    if(tok.type!=='op')continue;
    if(!byLine.has(tok.line))byLine.set(tok.line,[]);
    byLine.get(tok.line).push(tok.text);
  }
  let depth=0;
  return original.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n').map((line,i)=>{
    const ops=byLine.get(i+1)||[];
    const s=line.trim();
    const level=depth-(s.startsWith('}')?1:0);
    for(const op of ops) depth+=Number(op==='{')-Number(op==='}');
    return s?'  '.repeat(level)+s:'';
  }).join('\n');
}
export function tree(ast) {
  return JSON.stringify(ast.body,(key,v)=>{
    if(key==='at' || key==='label') return {text:v.text,line:v.line,column:v.column};
    return v;
  },2);
}
