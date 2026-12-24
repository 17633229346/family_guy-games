// Compare repeatable courses with the same decisions and reaction delay.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
let seed=1
const M=Object.create(Math)
M.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const src=['rules','race'].map(f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('\n')
const {fresh,choices,bite,newRace,tick,push,sports,pointer}=runInNewContext(src+
  '\n;({fresh,choices,bite,newRace,tick,push,sports,pointer})',{Math:M,sin:Math.sin,tone(){}})
function run(b,k,course,mode){
  seed=course
  const g=newRace(b,k)
  for(let i=0;i<3600&&g.step<10;i++){
    const m=g.marks[g.step],d=m.at-g.elapsed
    const react=mode==='expert'?0:.18
    if(mode==='mash'){
      if(i%18===0)push(g)
      if(i%18===7)g.held=false
    }else if(mode!=='idle'){
      if(k===0&&d<(mode==='expert'?Math.sqrt(2*g.height/g.gravity):.29+.08*Math.sin(course+g.step)))push(g)
      if(k===1&&i%(react?25:1)===0)g.held=g.y+g.v*.055>m.y
      if(k===2&&i%(react?14:1)===0&&g.v>=0&&g.y>m.y+(react?16:13))push(g)
      if((k===3||k===6)&&d<=g.early-react*(1+.45*Math.sin(course+g.step)))push(g)
      if(k===4)g.held=d<(mode==='expert'?.35:.24+.12*Math.sin(course+g.step))
      if(k===5&&i%(react?24:12)===0)push(g)
      if(k===7&&d<1.2&&Math.abs(pointer(m,g.elapsed+(react?-.055-.02*Math.sin(g.step+course):0),g))<.05)push(g)
    }
    tick(g,1/120)
  }
  assert.equal(g.step,10)
  return g.points
}
const results=sports.map(([name,,,main],k)=>{
  const builds=[]
  for(let i=0;i<400;i++){
    const b=fresh()
    for(let j=0;j<5;j++){
      const f=choices(b,[],main)[Math.floor(M.random()*3)]
      bite(b,f,f.options[Math.floor(M.random()*2)])
    }
    builds.push(b)
  }
  builds.sort((a,b)=>a.stats[main]-b.stats[main])
  function average(group,mode){
    let score=0
    for(let i=0;i<group.length;i++)score+=run(group[i],k,456+i,mode)
    return +(score/group.length).toFixed(2)
  }
  const low=builds.slice(0,50),high=builds.slice(-50)
  return {name,low:average(low),high:average(high),expert:average(high,'expert'),mash:average(high,'mash'),idle:average(high,'idle')}
})
console.table(results)
for(const r of results){
  assert(r.high>r.low+1,r.name+' lacks build impact')
  assert(r.expert>=8&&r.idle<2&&r.mash<7,r.name+' balance')
}
