import {execFileSync} from 'node:child_process'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {transform} from 'esbuild'
const files=['rules','art','food','creature','race','music','game']
const code=(await Promise.all(files.map(f=>readFile('src/'+f+'.js','utf8')))).join('\n')
const js=(await transform(code,{minify:true,charset:'utf8',target:'es2019',format:'iife'})).code
const html=await readFile('src/index.html','utf8')
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',html.replace('/* GAME */',()=>js.replace(/<\/script/gi,'<\\/script')))

execFileSync('zip',['-X','-q','-FS','../bite-five.zip','index.html'],{cwd:'dist'})
