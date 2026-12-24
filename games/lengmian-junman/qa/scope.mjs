import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

const root=mkdtempSync(join(tmpdir(),'junman-scope-'))
const cwd=join(root,'games','demo')
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'})
const check=()=>spawnSync(process.execPath,[resolve('platform/scope.mjs'),'demo'],{cwd,encoding:'utf8'})
try{
  mkdirSync(join(cwd,'levels','demo'),{recursive:true})
  git('init','-q')
  const file=join(root,'README.md')
  writeFileSync(file,'original\n')
  git('add','README.md')
  git('-c','user.name=QA','-c','user.email=qa@example.invalid','commit','-qm','fixture')
  writeFileSync(join(cwd,'levels','demo','game.js'),'')
  assert.equal(check().status,0)
  writeFileSync(file,'staged\n')
  git('add','README.md')
  writeFileSync(file,'original\n')
  assert.equal(git('diff','--name-only','HEAD'),'')
  const result=check()
  assert.equal(result.status,1)
  assert.equal(result.stderr.split('README.md').length,2)
  assert.equal(git('show',':README.md'),'staged\n')
}finally{
  rmSync(root,{recursive:true,force:true})
}
