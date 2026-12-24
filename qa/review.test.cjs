const test = require('node:test')
const assert = require('node:assert/strict')
const { small, decide } = require('../.github/review.cjs')
const file = (filename,changes=2) => ({filename, changes, status:'modified', patch:'patch'})
test('only narrow low-risk edits qualify',()=>{
  assert(small([file('README.md'),file('src/hud.js',20),file('art/road.png')]))
  for(const path of ['src/boss.js','src/battle.js','src/index.html','qa/check.mjs','art/hero.png','build.mjs','.github/review.cjs','.github/workflows/game.yml']){
    assert(!small([file('README.md'),file(path)]),path)
  }
  assert(!small([file('src/scene.js',21)]))
  assert(!small([{...file('README.md'),status:'renamed'}]))
})
const sha = 'a'.repeat(40), owner = 42
const vote = {user:{id:199175422},content:'+1',created_at:'2026-12-02'}
const sample = {owner, sha, lowRisk:true, since:'2026-12-01', reviews:[], comments:[], reactions:[vote]}
test('check AI identity, freshness, risk and requests for changes',()=>{
  assert.equal(decide(sample),'codex')
  assert.equal(decide({...sample,lowRisk:false}),'manual')
  assert.equal(decide({...sample,since:'2026-12-03'}),'waiting')
  assert.equal(decide({...sample,reactions:[{...vote,user:{id:12}}]}),'waiting')
  assert.equal(decide({...sample,reviews:[{user:vote.user,state:'COMMENTED',commit_id:sha}]}),'changes')
})
test('only the owner can confirm the exact revision',()=>{
  const request = {...sample, lowRisk:false}
  const comment = {user:{id:owner},body:'/approve '+sha}
  assert.equal(decide({...request,comments:[comment]}),'owner')
  assert.equal(decide({...request,comments:[{...comment,user:{id:12}}]}),'manual')
  assert.equal(decide({...request,sha:'b'.repeat(40),comments:[comment]}),'manual')
  const review = {user:{id:owner},state:'APPROVED',commit_id:sha}
  assert.equal(decide({...request,reviews:[review]}),'owner')
  assert.equal(decide({...request,reviews:[{...review,commit_id:'old'}]}),'manual')
})
