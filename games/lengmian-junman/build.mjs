import {dirname,resolve} from 'node:path'
import {webDir,archive,offlineFile} from './platform/output.mjs'
import {catalog,launcher,wrap} from './platform/levels.mjs'
import {execFileSync} from 'node:child_process'
import {writeFileSync,readdirSync,mkdirSync,unlinkSync} from 'node:fs'
import {buildEntry} from './levels/upside-down-street/build.mjs'
const levels=catalog().filter(l=>l.published)
for(const dir of [webDir,dirname(archive),dirname(offlineFile)])mkdirSync(dir,{recursive:true})
const {meta,html,offline,images}=buildEntry()
levels.unshift(wrap(meta,html))
const files=[...images.keys()]
for(const [name,data] of images)writeFileSync(webDir+'/'+name,data)
for(const {file,bundle} of levels){
  writeFileSync(webDir+'/'+file,bundle)
  files.push(file)
}
writeFileSync(webDir+'/index.html',launcher(levels,false))
for(const f of readdirSync(webDir)){
  if((/^level-[a-z0-9-]+\.[a-f0-9]{10}\.js$/.test(f)||/^(sky|hero|road|foes|boss|fringe|fury|maigei)\.[a-f0-9]{10}\.webp$/.test(f))&&!files.includes(f))unlinkSync(webDir+'/'+f)
}
execFileSync('zip',['-X','-q','-FS',resolve(archive),'index.html',...files],{cwd:webDir})
writeFileSync(offlineFile,launcher([wrap(meta,offline),...levels.slice(1)],true))
console.log('构建完成',webDir,offlineFile,archive)
