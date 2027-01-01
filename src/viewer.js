import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {stepOnStairs} from './stairs.js'
import {exterior} from './exterior.js'
import {interior} from './rooms.js'
import {rooms,views,exteriorViews} from './layout.js'
import {movementInput,walkSpace,roomAt} from './walk.js'

export function viewer(container,select,enterRoom,startWalking){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,.025,180)
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const canvas=renderer.domElement
  container.append(canvas)
  const controls=new OrbitControls(camera,canvas)
  controls.enableDamping=true;controls.dampingFactor=.105
  controls.enablePan=false;controls.maxPolarAngle=Math.PI*.56;controls.minPolarAngle=.06
  controls.rotateSpeed=.72
  const sun=new T.DirectionalLight(0xfff4e6,2.07)
  const hemi=new T.HemisphereLight(0xf4f8ff,0xe1d6c9,1.75)
  const fill=new T.DirectionalLight(0xe3eeff,.48)
  fill.position.set(-7,6,-8)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-29,right:29,bottom:-30,top:30,near:.2,far:100})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.bias=-.00018;sun.shadow.normalBias=.022
  const lamps=Array.from({length:3},()=>new T.PointLight(0xffd699,0,8,1.8))
  const ground=new T.Mesh(new T.PlaneGeometry(120,120),new T.ShadowMaterial({opacity:.145}))
  ground.rotation.x=-Math.PI/2;ground.position.y=-.118;ground.receiveShadow=true
  scene.add(hemi,sun,fill,ground,...lamps)
  const models={Exterior:exterior()}
  let visible=[],viewIndex=0
  const sky=new T.Color(0xe4f1fc)
  let area='Exterior',stairs=false,inside=false,model,light=0,spinning=false,dirty=true
  let yaw=0,pitch=0,fov=70,goalYaw,goalPitch,goalFov,homeDist=30
  const mark=()=>dirty=true
  let floor
  const navigation=movementInput(()=>(inside||stairs)&&!document.querySelector('dialog[open]'),startWalking)
  window.addEventListener('stone-ready',mark)
  controls.addEventListener('change',mark)
  function lighting(i){
    light=i
    const night=i===2,golden=i===1
    sun.visible=!inside
    sun.position.set(...[[ -10,17,11],[-14,6,8],[5,15,-8]][i]).multiplyScalar(2.65)
    sun.color.set([0xfff7eb,0xffb56b,0x99bfff][i]);sun.intensity=[2.03,2.32,.72][i]
    hemi.color.set([0xf5f9ff,0xfff0e2,0x99baff][i])
    hemi.groundColor.set([0xe5dfda,0xfbd4b3,0x8398d4][i])
    hemi.intensity=(inside?[1.94,1.41,.58]:[1.52,1.17,.48])[i]
    fill.intensity=inside?.36:night?.14:.45
    ground.material.opacity=night?.26:.15
    sky.set([0xe4f1fc,0xffdaa1,0x182442][i])
    scene.background=inside?sky:null
    for(const model of visible){
    model.glass.emissive.set(night?(inside?0x040817:0xffad53):golden?0xffbe76:0xb6dbff)
    model.glass.emissiveIntensity=inside?(night?.02:.62):night?1.18:.04
    model.glass.color.set(inside?(night?'#223456':'#dce7ed'):'#526677')
    model.bulbs.emissiveIntensity=night?2.4:.18
    }
    lamps.forEach((lamp,j)=>{
      const points=inside?[[0,2.68,.35],[-1.4,1.94,.02],[.72,2.42,-1.2]]:[[-1.1,3.14,3.52],[1.65,6.77,.74],[3.85,5.96,4.22]]
      lamp.position.set(...points[j])
      if(inside)lamp.position.applyQuaternion(model.group.quaternion).add(model.group.position)
      lamp.color.set(inside&&!golden&&!night?0xfff4ea:0xffd19a)
      lamp.intensity=inside?([2.55,3.15,7.5][i]*[1,.6,.32][j])*(area.startsWith('Bath')?.4:1):[.35,4.2,19][i]
    })
    renderer.shadowMap.needsUpdate=true;mark()
  }
  function roomView(){
    camera.fov=fov
    camera.rotation.order='YXZ';camera.rotation.set(pitch,-yaw,0)
    camera.updateProjectionMatrix();mark()
  }
  let aerial=false
  function exteriorLens(){
    const [,,eye,target,width,height]=exteriorViews[viewIndex]
    const distance=new T.Vector3(...eye).distanceTo(new T.Vector3(...target))
    const close=(distance<15||exteriorViews[viewIndex][6]==='site')&&!aerial
    const span=aerial?Math.max(38,41/camera.aspect):Math.max(height,width/camera.aspect)
    // Keep terrace cameras on the deck even on portrait screens.
    camera.fov=close?Math.min(116,T.MathUtils.radToDeg(2*Math.atan(span/(2*distance)))):30
    homeDist=close?distance:span/(2*Math.tan(Math.PI/12))
    controls.minDistance=close?2.35:6
    controls.maxDistance=close?homeDist*1.75:homeDist*2.2
    controls.maxPolarAngle=close?Math.PI*.59:Math.PI*.55
    camera.updateProjectionMatrix()
  }
  function frameExterior(eye,target){
    const auto=controls.autoRotate
    controls.autoRotate=controls.enableDamping=false
    controls.update()
    exteriorLens()
    controls.target.set(...target)
    camera.position.set(...eye).sub(controls.target).setLength(homeDist).add(controls.target)
    controls.update()
    controls.autoRotate=auto
    controls.enableDamping=true
    mark()
  }
  function fit(index=0){
    navigation.clear()
    viewIndex=index
    stairs=!inside&&exteriorViews[index][6]==='stairs'
    controls.enabled=!inside&&!stairs
    if(inside){
      const [,,x,y,z,angle,tilt,lens]=views[area][index]
      camera.position.set(x,y,z).applyQuaternion(model.group.quaternion).add(model.group.position)
      yaw=goalYaw=T.MathUtils.degToRad(angle)-model.group.rotation.y
      pitch=goalPitch=T.MathUtils.degToRad(tilt)
      fov=goalFov=Math.min(99,Math.max(lens,T.MathUtils.radToDeg(2*Math.atan(1.05/camera.aspect))))
      roomView()
    }else{
      aerial=false
      const [,,eye,target]=exteriorViews[index]
      if(stairs){
        camera.position.set(...eye)
        const delta=new T.Vector3(...target).sub(camera.position)
        yaw=goalYaw=Math.atan2(delta.x,-delta.z)
        pitch=goalPitch=Math.asin(delta.y/delta.length())
        fov=goalFov=Math.min(105,Math.max(78,T.MathUtils.radToDeg(2*Math.atan(.66/camera.aspect))))
        roomView()
      }else frameExterior(eye,target)
    }
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=container
    if(!w||!h)return
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    if(!inside&&!stairs){
      const old=homeDist
      exteriorLens()
      camera.position.sub(controls.target).multiplyScalar(homeDist/old).add(controls.target)
    }
    camera.updateProjectionMatrix();mark()
  }
  function change(name){
    for(const room of visible)scene.remove(room.group)
    area=name;inside=name!=='Exterior'
    // Keep the ground floor connected so sight lines and paint persist through openings.
    const keys=inside&&!name.startsWith('Upstairs')?Object.keys(rooms).filter(n=>!n.startsWith('Upstairs')):[name]
    visible=keys.map(key=>{
      const part=models[key]??=interior(key)
      part.group.name=key
      part.group.children.forEach(child=>{
        if(child.isReflector)child.visible=key===name
      })
      scene.add(part.group)
      return part
    })
    model=models[name]
    if(inside && !name.startsWith('Up')){
      for(const n of [1,2]){
        const bedroom=models['Bedroom '+n],bathroom=models['Bathroom '+n]
        const door=bedroom.leaves.find(item=>item.label==='Bath')
        // A single hinged leaf serves the two rooms. Give the bathroom side its own paint.
        if(!bathroom.leaves.length){
          const face=door.leaf.children[0].clone()
          face.position.z=.021
          face.scale.z=.025
          face.material=bathroom.paint.Doors
          face.userData.room=bathroom.group.name
          door.leaf.add(face)
          bathroom.leaves.push(door)
        }
      }
    }
    controls.enabled=!inside;ground.visible=!inside
    floor=inside?walkSpace(visible):null
    fit();lighting(light)
  }
  function move(dt,forward,turn,strafe){
    if(!forward&&!turn&&!strafe)return
    tip.hidden=true
    goalYaw+=turn*dt*1.54
    const speed=dt*1.38/Math.max(1,Math.hypot(forward,strafe))
    const s=Math.sin(yaw),c=Math.cos(yaw)
    const dx=speed*(forward*s+strafe*c),dz=speed*(-forward*c+strafe*s)
    if(stairs){stepOnStairs(camera.position,dx,dz);mark();return}
    floor.move(camera.position,dx,dz)
    const next=roomAt(camera.position.x,camera.position.z,area)
    if(next!==area){
      model=models[next]
      area=next;viewIndex=0
      for(const part of visible)part.group.children.forEach(child=>{
        if(child.isReflector)child.visible=part===model
      })
      lighting(light)
      enterRoom(next)
    }
    mark()
  }
  function paint(colors){
    for(const part of visible)for(const [name,m] of Object.entries(part.paint)){
      const {hex,finish}=colors[part.group.name][name]
      m.color.set(hex)
      m.roughness={Matte:.96,Satin:.51,'Semi-gloss':.255}[finish]
      m.metalness={Matte:0,Satin:.035,'Semi-gloss':.09}[finish]
    }
    mark()
  }
  function zoom(v){
    if(inside||stairs)goalFov=T.MathUtils.clamp(goalFov*v,33,97)
    else{
      camera.position.sub(controls.target).multiplyScalar(v).add(controls.target)
      controls.update()
    }
    mark()
  }
  resize();change('Exterior')
  new ResizeObserver(resize).observe(container)
  const ray=new T.Raycaster(),tip=document.querySelector('#tip')
  function pick(e){
    const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
    ray.setFromCamera(new T.Vector2(x*2/r.width-1,1-y*2/r.height),camera)
    const hit=ray.intersectObjects(visible.map(v=>v.group),true).find(h=>!h.object.material.transparent)
    if(!hit||!hit.object.material.name)return
    let group=hit.object.parent
    while(group.parent!==scene)group=group.parent
    return {surface:hit.object.material.name,area:hit.object.userData.room||group.name}
  }
  let drag=null,hover
  canvas.addEventListener('pointerdown',e=>{
    tip.hidden=true;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:goalYaw,pitch:goalPitch}
    if(inside||stairs)canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    clearTimeout(hover)
    if(drag){
      if(inside||stairs){
        goalYaw=drag.yaw-(e.clientX-drag.x)*.005
        goalPitch=T.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)*.005,-1.49,1.49)
      }
    }else if(e.pointerType==='mouse'){
      tip.hidden=true
      hover=setTimeout(()=>{
        if(drag||spinning)return
        const hit=pick(e)
        if(!hit)return
        tip.style.left=Math.min(e.offsetX+12,canvas.clientWidth-156)+'px'
        tip.style.top=Math.max(3,e.offsetY-40)+'px'
        tip.textContent=hit.surface;tip.hidden=false
      },320)
    }
  })
  canvas.addEventListener('pointerleave',()=>{clearTimeout(hover);tip.hidden=true})
  canvas.addEventListener('pointercancel',()=>drag=null)
  canvas.addEventListener('pointerup',e=>{
    if(drag&&drag.id===e.pointerId&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){
      const hit=pick(e)
      if(hit)select(hit.surface,hit.area)
    }
    drag=null
  })
  canvas.addEventListener('wheel',e=>{if(inside||stairs){e.preventDefault();zoom(Math.exp(e.deltaY*.001))}},{passive:false})
  const draw=()=>renderer.render(scene,camera)
  let before=0
  function tick(time){
    const dt=Math.min(.1,(time-before)*.001);before=time
    const direction=navigation.read(time)
    if(inside||stairs){
      if(direction)move(dt,...direction)
      if(spinning&&!drag)goalYaw+=dt*.24
      if(Math.abs(goalYaw-yaw)+Math.abs(goalPitch-pitch)+Math.abs(goalFov-fov)>.00015){
        const speed=1-Math.exp(-dt*17)
        yaw+=(goalYaw-yaw)*speed;pitch+=(goalPitch-pitch)*speed;fov+=(goalFov-fov)*speed;roomView()
      }
    }else controls.update(dt)
    if(dirty){draw();dirty=false}
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  function screenshot(){
    draw()
    const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height
    const ctx=c.getContext('2d')
    ctx.fillStyle=['#e9eef3','#f5dcc6','#23324b'][light];ctx.fillRect(0,0,c.width,c.height)
    ctx.drawImage(canvas,0,0)
    return c.toDataURL('image/png')
  }
  function garden(visible){
    models.Exterior.garden.visible=visible
    renderer.shadowMap.needsUpdate=true
    mark()
  }
  function overhead(){
    aerial=true;stairs=false;controls.enabled=true
    navigation.clear()
    frameExterior([-9.44,40,10.85],[-9.44,0,8.38])
  }
  return {lighting,change,paint,zoom,fit,screenshot,garden,overhead,get stairs(){return stairs},get view(){return viewIndex},get leaves(){return model.leaves||[]},mark,spin(value){spinning=controls.autoRotate=value}}
}
