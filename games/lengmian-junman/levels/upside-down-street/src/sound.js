// Start, duration and gain in the shared sound clip. The last 22 seconds loop.
const cues={
  swing:[0,.41,.16],hit:[.5,.4,.42],heavy:[1,.62,.57],dash:[1.7,.59,.35],
  charge:[2.4,1.14,.25],laser:[3.7,.45,.35],boom:[4.3,1.51,.39],
  crow:[6,1.29,.32],spark:[7.4,.8,.23],pop:[8.3,.73,.36],wind:[9.2,22,.22]
}
let soundCtx,soundBank,ambient,muted=false
function unlockSound(){
  if(!window.AudioContext||muted)return
  if(!soundCtx){
    soundCtx=new AudioContext()
    const bytes=Uint8Array.from(atob('/* sound */'),ch=>ch.charCodeAt(0))
    soundBank=soundCtx.decodeAudioData(bytes.buffer).catch(()=>null)
  }
  if(soundCtx.state!=='running')soundCtx.resume()
}
function sfx(name,rate=1,volume=1){
  if(!soundBank||muted)return
  soundBank.then(buffer=>{
    if(!buffer||muted||mode==='pause'||!started)return
    const [offset,duration,level]=cues[name]
    const node=soundCtx.createBufferSource(),gain=soundCtx.createGain()
    node.buffer=buffer
    node.playbackRate.value=rate
    gain.gain.value=level*volume
    node.connect(gain).connect(soundCtx.destination)
    if(name==='wind'){
      if(ambient||mode!=='play')return
      ambient=node
      node.loop=true;node.loopStart=offset;node.loopEnd=offset+duration
      node.start(0,offset)
    }else node.start(0,offset,duration)
  })
}
function syncSound(){
  if(!soundCtx)return
  if(muted||mode==='pause'){
    soundCtx.suspend()
    return
  }
  if(started&&mode==='play'){
    if(!ambient)sfx('wind')
  }else if(ambient){
    ambient.stop();ambient=null
  }
}
