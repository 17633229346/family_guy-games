;(()=>{
  const {list,preview,single,runtime}=/* config */
  const pages=new Map()
  window.registerLevel=(id,page)=>pages.set(id,page)
  const root=document.querySelector('main')
  const param=new URL(location.href).searchParams.get('practice')
  const practice=!preview&&/^(boss|[1-6])$/.test(param)?param:null
  const key='junman.v1:'+location.pathname
  let run,active,frame,debug,storage=true,snapshot=null
  function restore(){
    snapshot=localStorage.getItem(key)
    if(snapshot!==null)return JSON.parse(snapshot)
    // Migrate only the corresponding installation, leaving the original save intact.
    const url=new URL(location.href)
    const offline='/output/offline/'+encodeURIComponent('冷面俊男历险记-离线版.html')
    if(url.pathname.endsWith(offline))url.pathname=url.pathname.slice(0,-offline.length)+'/倒悬街区-离线试玩.html'
    else if(url.pathname.endsWith('/output/web/index.html'))url.pathname=url.pathname.replace(/output\/web\/index\.html$/,'dist/index.html')
    else return null
    return JSON.parse(localStorage.getItem('junman.v1:'+url.pathname))
  }
  async function save(state,proceed){
    run=state
    if(preview||practice||!storage)return proceed()
    // Detach the old frame/buttons before waiting for another tab's write.
    screen('正在保存…')
    function write(){
      if(localStorage.getItem(key)!==snapshot)return false
      // Even a new adventure with the same hero must have a distinct revision.
      const revision=crypto.getRandomValues(new Uint32Array(4)).join('-')
      const data=JSON.stringify({...run,revision})
      localStorage.setItem(key,data)
      snapshot=data
      return true
    }
    try{
      const saved=navigator.locks?await navigator.locks.request(key,write):write()
      if(!saved){
        screen('其他页面已更新存档')
        element('p','已停止保存，重新加载可读取最新进度。')
        button('重新加载',()=>location.reload()).focus()
        return
      }
    }catch{storage=false}
    proceed()
  }
  function element(tag,text,parent=root){
    const node=document.createElement(tag)
    node.textContent=text
    parent.append(node)
    return node
  }
  function screen(title){
    frame=active=null
    root.replaceChildren()
    element('h1',title)
    if(!storage)element('p','浏览器未开放存储，进度仅保留到本页关闭')
  }
  function button(text,fn,parent){
    const b=element('button',text,parent)
    b.onclick=()=>{if(b.isConnected)fn()}
    return b
  }
  function summary(){
    const s=Adventure.stats(run)
    element('p',Adventure.roster[run.hero].name+' · Lv.'+s.level+' · 生命 '+run.hp+'/'+s.maxHp+' · 经验 '+run.xp)
  }
  function select(){
    screen(preview?(single?'单关试玩 · ':'单关调试 · ')+list[0].title:'冷面俊男历险记')
    element('p',single?'1 级满血开局 · 无前关强化 · 不影响冒险存档':'选择冒险者 · 本轮途中不能更换')
    let lv,energy,invincible,infinite
    if(preview&&!single){
      const tools=element('section','')
      function option(label,values){
        const field=element('label',label+' ',tools)
        const sel=element('select','',field)
        for(const v of values)element('option',v,sel)
        return sel
      }
      lv=option('等级',[1,3,5,10,20])
      energy=option('能量',[0,50,100])
      function toggle(text){
        const label=element('label',text,tools)
        const input=element('input','',label)
        input.type='checkbox'
        return input
      }
      invincible=toggle('无敌')
      infinite=toggle('无限能量')
    }
    const row=element('section','')
    for(const [id,f] of Object.entries(Adventure.roster)){
      const b=button('',()=>{
        const start=Adventure.begin(id,list[0].id)
        if(preview&&!single){
          start.xp=(Number(lv.value)-1)*40
          start.hp=Adventure.stats(start).maxHp
          debug={energy:infinite.checked?100:Number(energy.value),invincible:invincible.checked,infinite:infinite.checked}
        }
        save(start,play)
      },row)
      b.className='card';b.style.setProperty('--accent',f.color)
      const pic=element('span','',b)
      const [x,y,w]=f.crop
      pic.style.backgroundImage='url('+f.image+')'
      pic.style.backgroundSize=360/w*100+'%'
      pic.style.backgroundPosition=x/(360-w)*100+'% '+y/(240-w)*100+'%'
      element('strong',f.name,b)
      element('small','专属 · '+f.trait,b)
      element('small',f.desc,b)
    }
    element('p','J 普攻　U / I / O 主动技能　F 回牙 / 捆绑　K 大招')
    row.firstChild.focus({preventScroll:true})
  }
  function home(){
    if(!run||preview)return select()
    if(run.pending)return reward()
    screen(run.done?'冒险完成':'继续冒险')
    summary()
    if(run.boons.length)element('p',run.boons.map(id=>Adventure.upgrades[id].split(' · ')[0]).join(' / '))
    if(!run.done)button('继续 · '+list.find(l=>l.id===run.stage).title,play).focus()
    button('新冒险',()=>{
      screen('开始新冒险？')
      element('p','选定新角色后，本轮存档将被替换。')
      button('重新选人',select)
      button('返回',home)
    })
  }
  function reward(){
    if(single){
      screen('单关试玩完成')
      summary()
      button('重新选人',home).focus()
      return
    }
    screen('通关成功 · 选择一项强化')
    summary()
    element('p','强化持续本轮冒险，结算后回复 25 点生命')
    const row=element('section','')
    for(const [id,label] of Object.entries(Adventure.upgrades)){
      button(label,()=>{
        const next=Adventure.choose(run,id,list)
        save(next,next.done?home:play)
      },row)
    }
    row.firstChild.focus()
  }
  function failure(title){
    screen(title)
    button('重试本关',play).focus()
    button(preview&&!single?'返回调试':'返回菜单',home)
  }
  function play(){
    const item=list.find(l=>l.id===run.stage)
    screen(item.title)
    button('取消加载',home)
    const session=active={}
    function start(){
      if(session!==active)return
      if(!pages.has(item.id))return failure('关卡加载失败')
      frame=document.createElement('iframe')
      frame.title=item.title
      frame.sandbox='allow-scripts'
      const init=JSON.stringify({run,debug,practice,preview:preview&&!single}).replaceAll('<','\\u003c')
      frame.srcdoc=pages.get(item.id).replace('/* runtime */',()=>{
        const shared='const Adventure=('+createAdventure.toString()+')('+JSON.stringify(Adventure.roster)+')'
        return shared+';\n'+runtime.replace('/* session */',()=>init)
      })
      frame.onload=()=>{if(active===session)frame.contentWindow.focus()}
      root.replaceChildren(frame)
      frame.focus()
    }
    if(pages.has(item.id))return start()
    const script=document.createElement('script')
    script.src='./'+item.file
    script.onload=script.onerror=()=>{script.remove();start()}
    document.head.append(script)
  }
  addEventListener('message',e=>{
    if(!frame||e.source!==frame.contentWindow)return
    const msg=e.data
    if(msg?.type==='exit')return home()
    if(msg?.type==='error')return failure('关卡运行出错')
    if(msg?.type==='lose')return failure('挑战失败')
    if(msg?.type!=='win'||practice)return
    const next=Adventure.clear(run,msg,list.find(l=>l.id===run.stage).maxKills)
    if(!next)return failure('关卡结算数据无效')
    save(next,reward)
  })
  addEventListener('DOMContentLoaded',()=>{
    if(practice){run=Adventure.begin(Object.keys(Adventure.roster)[0],list[0].id);play();return}
    if(!preview){
      try{
        const state=restore()
        if(Adventure.valid(state,list)){
          run=Adventure.resume(state,list)
          if(snapshot===null||run!==state)return save(run,home)
        }
      }catch{storage=false}
    }
    home()
  })
})()
