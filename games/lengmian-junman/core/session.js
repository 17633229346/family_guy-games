const {run,practice,preview,debug}=/* session */
Object.freeze(run.boons)
Object.freeze(run.completed)
Object.freeze(run)
function send(type,kills,hp){
  parent.postMessage({type,kills,hp},'*')
}
addEventListener('error',()=>send('error'))
addEventListener('unhandledrejection',()=>send('error'))
