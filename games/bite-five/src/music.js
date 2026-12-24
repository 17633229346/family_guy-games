// Eight bars of swung, staccato notes. Pitch values are MIDI note numbers.
const stroll=[
  [76,0,72,74,76,0,79,0], [81,79,76,0,74,0,0,0],
  [72,0,69,72,77,0,76,0], [74,0,71,67,69,71,0,0],
  [76,0,79,76,84,83,81,0], [79,76,0,72,74,0,76,0],
  [77,0,76,74,71,0,74,0], [72,0,0,0,67,0,69,71]
]
const sprint=[
  [72,72,79,0,76,0,79,81], [83,79,0,76,74,0,71,0],
  [69,0,72,74,76,76,79,0], [77,76,74,0,71,74,0,67],
  [72,0,79,81,84,0,83,79], [76,79,81,0,84,0,81,79],
  [77,77,76,74,79,0,74,71], [72,0,76,0,79,76,74,71]
]
const roots=[48,43,41,43,48,45,43,48]
let audio,mix,noise,nextNote=0,step=0,track=''
function soundOnGesture(){
  try{
    if(!audio){
      audio=new (window.AudioContext||window.webkitAudioContext)()
      mix=audio.createGain()
      mix.connect(audio.destination)
      noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.08),audio.sampleRate)
      const data=noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    }
    if(audio.state==='suspended'||audio.state==='interrupted')audio.resume()
  }catch{}
}
function note(at,hz,duration,type,volume,ratio=1){
  const vol=audio.createGain()
  const src=type==='drum'?audio.createBufferSource():audio.createOscillator()
  if(type==='drum')src.buffer=noise
  else{
    src.type=type
    src.frequency.setValueAtTime(hz,at)
    src.frequency.exponentialRampToValueAtTime(hz*ratio,at+duration)
  }
  vol.gain.setValueAtTime(0,at)
  vol.gain.linearRampToValueAtTime(volume,at+.006)
  vol.gain.exponentialRampToValueAtTime(.0001,at+duration)
  src.connect(vol).connect(mix)
  src.start(at);src.stop(at+duration+.01)
}
function tone(hz,duration=.09,type='sine',ratio=1.13){
  if(audio&&mix&&save.sound)note(audio.currentTime,hz,duration,type,.085,ratio)
}
function music(){
  if(!audio||!mix)return
  const now=audio.currentTime
  const mode=!save.sound||document.hidden||modal==='pause'?'off':phase==='race'?'race':'menu'
  if(mode!==track){
    mix.gain.setTargetAtTime(mode==='off'?0:1,now,.012)
    track=mode;step=0;nextNote=now+.025
  }
  if(mode==='off'||audio.state!=='running')return
  const fast=mode==='race', beat=30/(fast?145:108)
  const freq=n=>440*2**((n-69)/12)
  if(nextNote<now)nextNote=now+.01
  while(nextNote<now+.12){
    const bar=Math.floor(step/8),i=step%8
    const melody=(fast?sprint:stroll)[bar][i]
    if(melody){
      note(nextNote,freq(melody),beat*.93,'triangle',.055,1.009)
      note(nextNote,freq(melody+12),beat*.42,'sine',.015)
    }
    if(i%2===0){
      note(nextNote,freq(roots[bar]+(i%4?7:0)),beat*1.5,'triangle',.064,.984)
      if(i%4===0||fast)note(nextNote,138,.14,'sine',.08,.32)
      if(i%4===2)note(nextNote,0,.075,'drum',.032)
    }else note(nextNote,0,.04,'drum',.013)
    step=(step+1)%64
    nextNote+=beat*(1+(i%2?-1:1)*(fast?.035:.12))
  }
}
