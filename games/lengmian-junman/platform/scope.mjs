// A read-only check for contributors. Never stage, revert or delete their files.
import {execFileSync} from 'node:child_process'
const [level,...characters]=process.argv.slice(2)
if(!level||![level,...characters].every(id=>/^[a-z][a-z0-9-]{0,39}$/.test(id))){
  throw Error('用法：npm run scope -- 关卡代号 [本次新增的角色代号]')
}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'})
const prefix=git('rev-parse','--show-prefix').trim()
const allowed=[prefix+'levels/'+level+'/',...characters.map(id=>prefix+'characters/'+id+'/')]
const diff=['--no-renames','--name-only','-z']
const staged=git('diff',...diff,'--cached','HEAD')
const unstaged=git('diff',...diff)
const untracked=git('ls-files','--others','--exclude-standard','--full-name','-z',':/')
const changed=new Set((staged+unstaged+untracked).split('\0'))
const other=[...changed].filter(f=>f&&!allowed.some(dir=>f.startsWith(dir)))
if(other.length){
  console.error('以下工作区文件超出当前任务范围，请核对归属，勿擅自还原或提交。\n'+other.join('\n'))
  process.exitCode=1
}else console.log('工作区修改均在指定目录内。')
