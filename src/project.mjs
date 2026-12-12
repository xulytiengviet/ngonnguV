// Offline packages are source snapshots in a single, portable lock file.
// Only the V parser and compiler see imports. There are no installer hooks.
import {existsSync,statSync,lstatSync,realpathSync,writeFileSync,renameSync,rmSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {resolve,dirname,relative,isAbsolute,sep,basename} from 'node:path';
import {hash,read} from './node.mjs';
import {parse,fail,VError} from './parser.mjs';
import {compile} from './compiler.mjs';

const valid=/^[a-z][a-z0-9-]{0,47}$/;
const lockName='v.lock.json';
const reject=msg=>{throw Error('E_PACKAGE · '+msg)};
const isCqn=file=>/\.vqn$/i.test(file);
const revision=/^\d+\.\d+\.\d+$/;
function checkName(name){
  if(!valid.test(name)||typeof name!=='string')reject('Tên gói dùng a-z, số, dấu gạch ngang');
}
function readLock(dir){
  const path=resolve(dir,lockName);
  if(!existsSync(path))return new Map();
  const st=lstatSync(path);
  if(!st.isFile()||st.size>4194304)reject('Tệp khóa phải là tệp thường, tối đa 4 MiB');
  const lock=JSON.parse(read(path));
  if(lock?.format!==1||!Array.isArray(lock.packages)||lock.packages.length>64)reject('Sai định dạng '+lockName);
  const out=new Map();
  for(const p of lock.packages){
    checkName(p?.name);
    if(out.has(p.name)||typeof p.version!=='string'||!revision.test(p.version)||
      !['v','vqn'].includes(p.format)||typeof p.source!=='string'||hash(p.source)!==p.sha256)
      reject('Sai phiên bản, định dạng, tên trùng hoặc SHA-256 của '+p.name);
    out.set(p.name,p);
  }
  return out;
}
function writeLock(dir,items){
  const tmp=resolve(dir,'.v-'+randomUUID()+'.tmp');
  const value=JSON.stringify({format:1,packages:[...items.values()].sort((a,b)=>a.name<b.name?-1:1)},null,2)+'\n';
  if(items.size>64||Buffer.byteLength(value)>4194304)reject('Quá 64 gói hoặc 4 MiB');
  try {
    writeFileSync(tmp,value,{flag:'wx'});
    renameSync(tmp,resolve(dir,lockName));
  } finally {rmSync(tmp,{force:true})}
}
function sourceFile(path){
  const stat=statSync(path);
  if(!stat.isFile()||stat.size>524288)reject('Cần tệp mã UTF-8 tối đa 512 KiB');
  return read(path);
}
function modulePath(dir,parent,name){
  if(!/^(?:\.\/)?[\p{L}\p{M}\d_/-]+\.v(?:qn)?$/u.test(name)||
     isAbsolute(name)||name.includes('//'))reject('Đường dẫn mô-đun không hợp lệ');
  const path=realpathSync(resolve(parent,name)), rel=relative(dir,path);
  if(isAbsolute(rel)||rel.split(sep)[0]==='..')reject('Mô-đun nằm ngoài thư mục dự án');
  return path;
}
function link(dir,entry,packs,overlay){
  const body=[],strings=[],done=new Set(),active=new Set();
  let size=0;
  function visit(file,source,cqn,physical,isEntry=false){
    if(active.has(file))reject('Vòng nhập '+[...active,file].join(' → '));
    if(done.has(file))return;
    if(active.size>=16||active.size+done.size>=64||(size+=source.length)>1048576)
      reject('Quá giới hạn nhập mô-đun');
    active.add(file);
    const ast=parse(source,{cqn,file});
    strings.push(...ast.strings);
    let started=false,blocks=0;
    for(const x of ast.body){
      if(x.kind==='import'){
        if(started)fail(x.at,'Cần nhập mô-đun trước các khai báo','E_IMPORT');
        try{
          if(valid.test(x.path)){
            const pkg=packs().get(x.path);
            if(!pkg)reject('Thiếu gói '+x.path);
            visit(pkg.name+'@'+pkg.version+'.'+pkg.format,pkg.source,pkg.format==='vqn',null);
          }else{
            if(!physical)reject('Gói chỉ được nhập gói theo tên');
            const path=modulePath(dir,dirname(physical),x.path);
            const label=relative(dir,path).split(sep).join('/');
            if(!done.has(label))visit(label,overlay.get(path)??sourceFile(path),isCqn(path),path);
          }
        }catch(e){
          if(e instanceof VError)throw e;
          fail(x.at,e.message,'E_IMPORT');
        }
      }else{
        started=true;
        if(!isEntry && x.kind!=='module')fail(x.at,'Tệp nhập chỉ xuất khai báo khối','E_IMPORT');
        if(x.kind==='module'){
          blocks++;
          if(!isEntry)for(const fn of x.body)fn.external=true;
        }
        body.push(x);
      }
    }
    if(!isEntry&&!blocks)reject('Thiếu khối trong '+file);
    active.delete(file);done.add(file);
  }
  visit(...entry);
  return {body,strings};
}
// The entry's directory is the project root. The editor may overlay unsaved buffers.
export function project(path,source,{cqn=isCqn(path),overlay=new Map()}={}){
  const full=resolve(path),dir=realpathSync(dirname(full));
  let packages;
  return link(dir,[basename(full),source,cqn,full,true],()=>packages??=readLock(dir),overlay);
}
export function packages([action,name,version,file,...rest],dir=process.cwd()){
  const items=readLock(dir);
  if(action==='add'&&file&&!rest.length){
    checkName(name);
    if(!revision.test(version)||!/\.v(qn)?$/.test(file))reject('Dùng pkg add tên 1.0.0 tệp.vqn');
    const source=sourceFile(resolve(dir,file)).replace(/\r\n?/g,'\n');
    const p={name,version,format:isCqn(file)?'vqn':'v',sha256:hash(source),source};
    if(items.get(name)?.version===version&&items.get(name).sha256!==p.sha256)
      reject('Nội dung đã đổi, cần tăng phiên bản');
    items.set(name,p);
  }else if(action==='remove'&&name&&!version){
    if(!items.delete(name))reject('Không có gói '+name);
  }else if(!['list','check'].includes(action)||name)reject('Dùng pkg add tên 1.0.0 tệp.vqn | list | check | remove tên');
  if(action!=='list')for(const p of items.values()){
    const ast=link(dir,[p.name+'@'+p.version+'.'+p.format,p.source,p.format==='vqn',null],()=>items,new Map());
    compile('',{ast});
  }
  if(action==='add'||action==='remove')writeLock(dir,items);
  return [...items.values()].map(p=>p.name+'@'+p.version+' '+p.sha256).join('\n')||'0 gói';
}
