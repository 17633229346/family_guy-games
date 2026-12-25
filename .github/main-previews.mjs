// Run from games/lengmian-junman after the release build and branch previews.
import {copyFileSync, cpSync, existsSync, mkdirSync, writeFileSync} from 'node:fs'
import {catalog, launcher, wrap} from '../games/lengmian-junman/platform/levels.mjs'
import {buildEntry} from '../games/lengmian-junman/levels/upside-down-street/build.mjs'
import {webDir} from '../games/lengmian-junman/platform/output.mjs'

const site = '../../site'
cpSync(webDir, site + '/game', {recursive: true})
const {meta, offline} = buildEntry()
const levels = [wrap(meta, offline), ...catalog()]
const links = []
let number = 0
for (const level of levels) {
  const {id, title, published} = level
  const dir = site + '/preview/main/' + id
  mkdirSync(dir, {recursive: true})
  writeFileSync(dir + '/index.html', launcher([level], true, true, true))
  const label = published ? '第 ' + (++number) + ' 关' : '草稿'
  const safeTitle = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  links.push(`<a href="./preview/main/${id}/"><small>${label}</small> ${safeTitle} ↗</a>`)
}
// Preserve the original first-level URL when there is no branch build.
const legacy = site + '/preview/' + meta.id
if (!existsSync(legacy + '/index.html')) {
  mkdirSync(legacy, {recursive: true})
  copyFileSync(site + '/preview/main/' + meta.id + '/index.html', legacy + '/index.html')
}
writeFileSync(site + '/index.html', `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>冷面俊男历险记 · 试玩</title>
<style>
body{background:#101725;color:#fff4dc;font:16px/1.65 system-ui;margin:7vh auto;padding:0 6%;max-width:34rem}
a{display:block;padding:1rem;background:#22314b;color:white;text-decoration:none;border-radius:12px;margin:.7rem 0;font-weight:bold}
a:hover,a:focus-visible{outline:2px solid #ffcd60}small{color:#ffcd60;margin-right:1em}
p{color:#c3cfe1}h2{margin-top:2em}a.play{background:#ffcd60;color:#161f32;text-align:center}
</style><main><h1>冷面俊男历险记</h1>
<a class="play" href="./game/">完整冒险 · 开始或继续游戏 →</a>
<p>按顺序挑战已发布关卡。经验、强化和结算后的生命会带到下一关，能量归零。</p>
<h2>主分支 · 单关试玩</h2>
<p>任选一关，1 级满血、零能量开局。没有前关强化，不读取或改写冒险存档。</p>
${links.join('\n')}</main></html>`)
