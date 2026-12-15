import {cpSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {extname} from 'node:path';
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
const files = {};
for (const path of readdirSync('public',{recursive:true})) {
  const type = types[extname(path)];
  if (type) files['/'+path] = {type,data:readFileSync('public/'+path,'base64')};
}
mkdirSync('dist/server',{recursive:true});
cpSync('drizzle','dist/drizzle',{recursive:true});
cpSync('.openai/hosting.json','dist/.openai/hosting.json');
writeFileSync('dist/server/index.js','const files = '+JSON.stringify(files)+';\n'+readFileSync('worker/index.js','utf8'));
