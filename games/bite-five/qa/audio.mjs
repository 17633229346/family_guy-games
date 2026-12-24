import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

// Measure a whole phrase, including rests, without any menu or gameplay effects.
export async function verifyMusic(browser){
  const page=await browser.newPage()
  const code=await readFile('src/music.js','utf8')
  await page.addScriptTag({content:"let phase='eat',modal=null,save={sound:true};"+code})
  await page.evaluate(async()=>{
    soundOnGesture()
    await audio.resume()
    const meter=audio.createAnalyser()
    meter.fftSize=4096;mix.connect(meter)
    const a=new Float32Array(meter.fftSize)
    window.peak=0
    setInterval(()=>{
      music()
      meter.getFloatTimeDomainData(a)
      for(const v of a)window.peak=Math.max(window.peak,Math.abs(v))
    },25)
  })
  for(const [command,expected] of [["phase='eat'","menu"],["phase='race'","race"],["modal='pause'","off"],["modal=null","race"],["save.sound=false","off"],["save.sound=true;phase='result'","menu"]]){
    await page.evaluate(command)
    await page.waitForTimeout(350)
    await page.evaluate(()=>window.peak=0)
    await page.waitForTimeout(1200)
    const [playing,volume]=await page.evaluate('[track,window.peak]')
    console.log(command,playing,volume)
    assert.equal(playing,expected)
    assert(expected==='off'?volume<.00001:volume>.005&&volume<1)
  }
  await page.close()
}
