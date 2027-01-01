import {rooms} from './layout.js'

// Use the same coordinates for navigation, paint and rendering.
export function roomAt(x,z,current){
  if(current.startsWith('Up'))return current
  for(const [name,[w,d,cx,cz]] of Object.entries(rooms)){
    if(name.startsWith('Up'))continue
    if(Math.abs(cx-x)<=w/2+.001&&Math.abs(cz-z)<=d/2+.001)return name
  }
  if(z>=-3.325&&z<-1.99&&x>=-2.34&&x<=-.96)return 'Living hall'
  return current
}

export function walkSpace(models){
  const walls=[],doors=new Set()
  for(const {group,blocks,leaves} of models){
    const {x,z}=group.position,s=group.name==='Kitchen'?-1:1
    for(const [left,low,back,right,high,front] of blocks){
      if(low>=1.8||high<.29)continue
      walls.push(s>0?[x+left,z+back,x+right,z+front]:[x-right,z-front,x-left,z-back])
    }
    for(const {leaf} of leaves)doors.add(leaf)
  }
  // Stay inside at the two exterior thresholds. The upstairs preset is separate.
  if(models.length===1){
    walls.push([1.79,-2.2,1.91,2.2])
  }else{
    walls.push([-2.4,2,2.4,2.19],[2.34,-2,2.54,2])
  }
  const radius=.15
  function free(x,z){
    for(const [a,b,c,d] of walls){
      const dx=Math.max(a-x,x-c,0),dz=Math.max(b-z,z-d,0)
      if(dx*dx+dz*dz<radius*radius)return false
    }
    for(const leaf of doors){
      const dx=x-leaf.parent.position.x-leaf.position.x,dz=z-leaf.parent.position.z-leaf.position.z
      const a=leaf.rotation.y,cos=Math.cos(a),sin=Math.sin(a)
      const u=dx*cos-dz*sin, v=dx*sin+dz*cos
      const length=leaf.children[0].geometry.parameters.width
      if(Math.hypot(Math.max(0,-u,u-length),v)<radius+.021)return false
    }
    return true
  }
  function move(position,dx,dz){
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.045))
    for(let i=0;i<steps;i++){
      if(free(position.x+dx/steps,position.z))position.x+=dx/steps
      if(free(position.x,position.z+dz/steps))position.z+=dz/steps
    }
  }
  return {free,move}
}

export function movementInput(active,onStart){
  const pressed=new Map()
  const keys={ArrowUp:'forward',ArrowDown:'back',ArrowLeft:'left',ArrowRight:'right',
    KeyW:'forward',KeyS:'back',KeyA:'strafeLeft',KeyD:'strafeRight'}
  const buttons=[...document.querySelectorAll('#walk button')]
  const begin=(id,dir)=>{
    if(!active())return
    pressed.set(id,{dir,until:performance.now()+118})
    onStart()
  }
  function release(id){
    const entry=pressed.get(id)
    if(entry)entry.released=true
  }
  for(const b of buttons){
    b.onpointerdown=e=>{
      e.preventDefault();b.setPointerCapture(e.pointerId)
      begin(e.pointerId,b.dataset.dir)
    }
    b.onlostpointercapture=e=>release(e.pointerId)
    b.onclick=e=>{if(e.detail===0){begin('tap',b.dataset.dir);release('tap')}}
  }
  window.addEventListener('keydown',e=>{
    if(!active()||!keys[e.code]||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,select,dialog'))return
    e.preventDefault()
    if(!e.repeat)begin(e.code,keys[e.code])
  })
  window.addEventListener('keyup',e=>release(e.code))
  const clear=()=>{pressed.clear();buttons.forEach(b=>b.classList.remove('held'))}
  window.addEventListener('blur',clear)
  document.addEventListener('visibilitychange',clear)
  function read(now){
    if(!pressed.size)return
    if(!active()){clear();return}
    const dirs=new Set()
    for(const [id,item] of pressed){
      if(item.released&&item.until<now)pressed.delete(id)
      else dirs.add(item.dir)
    }
    buttons.forEach(b=>b.classList.toggle('held',dirs.has(b.dataset.dir)))
    return [dirs.has('forward')-dirs.has('back'),dirs.has('right')-dirs.has('left'),dirs.has('strafeRight')-dirs.has('strafeLeft')]
  }
  return {read,clear}
}
