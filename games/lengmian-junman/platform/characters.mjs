import {mkdirSync,readFileSync,readdirSync,writeFileSync,lstatSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

function profile(id){
  if(typeof id!=='string'||!/^[a-z][a-z0-9-]{0,39}$/.test(id))
    throw Error('角色代号请用小写字母开头，最多 40 位，可带数字和短横线')
  return 'characters/'+id+'/README.md'
}

export function checkCharacters(dir,ids=[]){
  if(!Array.isArray(ids)||new Set(ids).size!==ids.length)throw Error(dir+'/level.json 的 characters 应为不重复的角色代号数组')
  for(const id of ids){
    const file=profile(id)
    if(!lstatSync(file,{throwIfNoEntry:false})?.isFile())throw Error(dir+' 引用的角色不存在，请检查 '+file)
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, ,id,...parts]=process.argv
  if(!id){
    for(const d of readdirSync('characters',{withFileTypes:true})){
      if(!d.isDirectory()||d.name.startsWith('.'))continue
      const file=profile(d.name)
      console.log(d.name,readFileSync(file,'utf8').split('\n')[0].replace(/^# /,''),file)
    }
  }else{
    const file=profile(id)
    const name=parts.join(' ').trim()
    if(!name)throw Error('请提供角色名，例如 npm run character -- mirror-keeper 守镜人')
    mkdirSync('characters/'+id)
    writeFileSync(file,[
      '# '+name,'','## 一眼能认出的特征','','写下两三个最有辨识度的外形、动作或随身物件。','',
      '## 共同设定','','记录跨关沿用的身份、性格或关系。未定的内容可以留空。','',
      '## 参考图与来源','','原图可放在本目录并用相对路径引用，注明作者或授权来源。',''
    ].join('\n'),{flag:'wx'})
    console.log('已创建 '+file+'。请补充设定，在本关 level.json 的 characters 数组里加入 "'+id+'"。')
  }
}
