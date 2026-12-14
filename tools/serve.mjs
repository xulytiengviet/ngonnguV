import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve,extname } from 'node:path';
import { root } from '../src/node.mjs';
const mime={'.pl':'text/plain','.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.R':'text/plain','.svg':'image/svg+xml','.json':'application/json','.v':'text/plain','.vqn':'text/plain','.md':'text/plain','.pem':'text/plain','.sha256':'text/plain','.wasm':'application/wasm'};
const port=Number(process.env.PORT||8173);
createServer(async(req,res)=>{
  try {
    const p=new URL(req.url,'http://localhost').pathname;
    const path=p==='/'?'/index.html':p;
    if(!/^\/(?:index\.html|suy-luan\.html|windows\.html|dac-ta\.html|kiem-chung\.html|(?:web|src|prolog|vendor|runtime|release|examples|native|docs)\/[a-zA-Z0-9_+./-]+)$/.test(path)||path.includes('..')) throw Error();
    const data=await readFile(resolve(root,'.'+path));
    res.writeHead(200,{'content-type':(mime[extname(path)]||'application/octet-stream')+'; charset=utf-8','Cache-Control':'no-cache'});
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
}).listen(port,'127.0.0.1',()=>console.log('V · http://127.0.0.1:'+port+'/'));
