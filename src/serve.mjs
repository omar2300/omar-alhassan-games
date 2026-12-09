import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {createReadStream,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL(existsSync(new URL('../media/',import.meta.url))?'../':'../dist/',import.meta.url));
const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',jpg:'image/jpeg',mp4:'video/mp4',webm:'video/webm',ico:'image/x-icon',ttf:'font/ttf',xml:'application/xml',txt:'text/plain'};
const port=Number(process.env.PORT||4175);
function serveVideo(req,res,file,size,type){
  const headers={'Content-Type':type,'Accept-Ranges':'bytes'};
  let start=0,end=size-1;
  const range=req.headers.range;
  if(range){
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(match){
      start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
      end=match[1] && match[2]?Math.min(Number(match[2]),size-1):size-1;
    }
    if(!match || (!match[1] && !match[2]) || start>end || start>=size){
      res.writeHead(416,{...headers,'Content-Range':'bytes */'+size});res.end();return;
    }
    headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  }
  res.writeHead(range?206:200,{...headers,'Content-Length':Math.max(0,end-start+1)});
  if(req.method==='HEAD' || !size){res.end();return;}
  const stream=createReadStream(file,{start,end});
  res.on('close',()=>stream.destroy());
  stream.on('error',()=>res.destroy());stream.pipe(res);
}
createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost'),name=decodeURIComponent(url.pathname);
    let dest=path.resolve(root,'.'+name);
    if(!dest.startsWith(root)&&dest!==root.slice(0,-1)){res.writeHead(404);res.end();return;}
    if((await stat(dest)).isDirectory())dest=path.join(dest,'index.html');
    const type=types[path.extname(dest).slice(1)]||'application/octet-stream';
    if(type.startsWith('video/')){serveVideo(req,res,dest,(await stat(dest)).size,type);return;}
    const data=await readFile(dest);res.writeHead(200,{'Content-Type':type});res.end(req.method==='HEAD'?undefined:data);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log('Portfolio at http://localhost:'+port+'/'));
