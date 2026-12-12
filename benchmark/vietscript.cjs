// Bundle the CLI compiler once, then use its real parser and Babel emitter.
// Every timed launch still compiles the .vjs program from source.
const fs=require('node:fs'), path=require('node:path');
const [mode,file]=process.argv.slice(2);
if(mode==='prepare'){
  const dir=path.resolve(file,'packages');
  require('esbuild').buildSync({
    entryPoints:[path.join(dir,'cli/src/compile.ts')],
    alias:{'@vietscript/parser':path.join(dir,'parser/src/index.ts'),
           '@vietscript/shared':path.join(dir,'shared/index.ts')},
    platform:'node',bundle:true,external:['@babel/generator'],outfile:'compile.cjs'
  });
}else{
  const {compile}=require(path.resolve('compile.cjs'));
  const {code}=compile(fs.readFileSync(file,'utf8'),file);
  // Generated benchmark templates only.
  require('node:vm').runInThisContext(code,{filename:file});
}
