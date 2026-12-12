// Optional classroom setup. npm distributes the browser ESM as webr.js,
// while its webr.mjs imports Node built-ins. WebR CDN uses webr.mjs.
import {mkdtempSync,renameSync,existsSync,rmSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {copyWebR} from './copy-webr.mjs';
import {root} from '../src/node.mjs';
import {webRVersion} from '../src/platform.mjs';
const pkg=resolve(process.argv[2]||join(root,'node_modules/webr'));
const target=join(root,'runtime');
if(existsSync(target))throw Error('Đã có runtime/. Hãy giữ bản cũ ở nơi riêng trước khi cài.');
const tmp=mkdtempSync(join(root,'.webr-'));
try {
  copyWebR(pkg,tmp);
  renameSync(tmp,target);
}finally{rmSync(tmp,{force:true})}
console.log('WebR '+webRVersion+' · npm start · http://127.0.0.1:8173/?local');
