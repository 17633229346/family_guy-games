const test = require('node:test')
const assert = require('node:assert/strict')
const { small, decide } = require('../.github/review.cjs')
const file = (filename,changes=2) => ({filename, changes, status:'modified', patch:'patch'})
test('only narrow low-risk edits qualify',()=>{
  const junman = 'games/lengmian-junman/levels/upside-down-street/'
  const bite = 'games/bite-five/'
  assert(!small([file('README.md'),file(junman+'src/hud.js',20),file(junman+'art/road.png')]))
  for(const path of ['core/combat.js','platform/host.js','characters/qiao-bu-re/character.json',
    'levels/upside-down-street/art/sky.png','levels/upside-down-street/src/hud.js']){
    assert(!small([file('games/lengmian-junman/'+path)]))
  }
  assert(small([file(bite+'poster.png'),file(bite+'icon.png')]))
  for(const path of ['src/boss.js','src/battle.js','src/index.html','qa/check.mjs','art/hero.png','build.mjs']){
    assert(!small([file('README.md'),file(junman+path)]),path)
  }
  for(const path of ['games/lengmian-junman/levels/other/src/hud.js','games/lengmian-junman/src/hud.js',bite+'src/rules.js',bite+'src/hud.js','src/hud.js','games/other/icon.png','qa/games.py','.github/review.cjs','.github/workflows/game.yml']){
    assert(!small([file(bite+'poster.png'),file(path)]),path)
  }
  assert(!small([file(junman+'src/scene.js',21)]))
  assert(!small([{...file('README.md'),status:'renamed'}]))
})
const sha = 'a'.repeat(40), owner = 115882150
const vote = {user:{id:199175422},content:'+1',created_at:'2026-12-02'}
const sample = {sha, lowRisk:true, since:'2026-12-01', reviews:[], comments:[], reactions:[vote]}
test('check AI identity, freshness, risk and requests for changes',()=>{
  assert.equal(decide(sample),'codex')
  assert.equal(decide({...sample,lowRisk:false}),'manual')
  assert.equal(decide({...sample,since:'2026-12-03'}),'waiting')
  assert.equal(decide({...sample,reactions:[{...vote,user:{id:12}}]}),'waiting')
  assert.equal(decide({...sample,reviews:[{user:vote.user,state:'COMMENTED',commit_id:sha}]}),'changes')
})
test('only the project lead can confirm the exact revision after transfer',()=>{
  const workflow = require('node:fs').readFileSync(require.resolve('../.github/workflows/review.yml'),'utf8')
  assert(workflow.includes('github.event.comment.user.id == '+owner+' &&'))
  const request = {...sample, lowRisk:false}
  const comment = {user:{id:owner},body:'/approve '+sha}
  assert.equal(decide({...request,comments:[comment]}),'owner')
  assert.equal(decide({...request,comments:[{...comment,user:{id:373060195}}]}),'manual')
  assert.equal(decide({...request,sha:'b'.repeat(40),comments:[comment]}),'manual')
  const review = {user:{id:owner},state:'APPROVED',commit_id:sha}
  assert.equal(decide({...request,reviews:[review]}),'owner')
  assert.equal(decide({...request,reviews:[{...review,commit_id:'old'}]}),'manual')
})
