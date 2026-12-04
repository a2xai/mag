import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd(),dist=path.join(root,'dist');
fs.mkdirSync(dist,{recursive:true});
for(const name of ['index.html','catalog.json','robots.txt','sitemap.xml','assets','releases','articles']){
  const source=path.join(root,name);
  if(!fs.existsSync(source))throw Error(`Missing approved public asset: ${name}`);
  fs.cpSync(source,path.join(dist,name),{recursive:true});
}
console.log('Static release staged in dist');
