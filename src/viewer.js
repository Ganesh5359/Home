import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {stepOnStairs} from './stairs.js'
import {exterior} from './exterior.js'
import {plot} from './compound.js'
import {interior} from './rooms.js'
import {rooms,views,exteriorViews,roomLabel,surfaceLabel} from './layout.js'
import {movementInput,walkSpace,roomAt} from './walk.js'
import {elementPainter,applyPaint,exactColour} from './elements.js'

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
  const elements=elementPainter(),registered=new Set()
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
    hemi.intensity=(inside?[1.87,1.39,.57]:[1.52,1.17,.48])[i]
    fill.intensity=inside?.36:night?.14:.45
    ground.material.opacity=night?.26:.15
    sky.set([0xe4f1fc,0xffdaa1,0x182442][i])
    scene.background=inside?sky:null
    for(const model of visible){
      for(const child of model.group.children)if(child.userData.horizon){
        child.material.color.set([0xffffff,0xffce88,0x26304a][i])
      }
      model.glass.emissive.set(night?(inside?0x040817:0xffad53):golden?0xffbe76:0xb6dbff)
      model.glass.emissiveIntensity=inside?(night?.01:.21):night?.36:.025
      model.glass.color.set(inside?(night?'#223456':'#dce7ed'):'#526677')
      model.bulbs.emissiveIntensity=night?2.4:.18
    }
    lamps.forEach((lamp,j)=>{
      const points=inside?[[.29,1.94,.52],[-.88,1.72,.18],[.53,1.88,-.82]]:[[-1.1,3.14,3.52],[1.65,6.77,.74],[3.85,5.96,4.22]]
      lamp.position.set(...points[j])
      if(inside)lamp.position.applyQuaternion(model.group.quaternion).add(model.group.position)
      lamp.color.set(inside&&!golden&&!night?0xfff4ea:0xffd19a)
      lamp.intensity=inside?([.54,.86,1.75][i]*[1,.63,.49][j])*(area.startsWith('Bath')?.27:1):[.35,4.2,19][i]
    })
    renderer.shadowMap.needsUpdate=true;mark()
  }
  function roomView(){
    if(camera.view?.enabled)camera.clearViewOffset()
    camera.near=.025
    camera.fov=fov
    camera.rotation.order='YXZ';camera.rotation.set(pitch,-yaw,0)
    camera.updateProjectionMatrix();mark()
  }
  let aerial=false
  function exteriorLens(){
    const [,,eye,target,width,height,mode]=exteriorViews[viewIndex]
    const distance=new T.Vector3(...eye).distanceTo(new T.Vector3(...target))
    const close=(distance<15||exteriorViews[viewIndex][6]==='site')&&!aerial
    const span=aerial?Math.max(38,41/camera.aspect):Math.max(height,width/camera.aspect)
    // Look along the walkway so the gates stay vertically aligned on screen.
    // Shift the framing, not the camera axis, to include the whole compound.
    if(mode==='overview'&&!aerial){
      const centre=(plot.west+plot.east)/2
      // Centre the nearer, wider road edge so neither corner is cropped.
      const roadDepth=(plot.road-target[2])*(eye[2]-target[2])/distance
      const roadSpan=span-2*roadDepth*Math.tan(Math.PI/12)
      camera.setViewOffset(camera.aspect,1,(centre-target[0])/roadSpan,0,camera.aspect,1)
    }else if(camera.view?.enabled)camera.clearViewOffset()
    // Keep terrace cameras on the deck even on portrait screens.
    camera.fov=close?Math.min(116,T.MathUtils.radToDeg(2*Math.atan(span/(2*distance)))):30
    homeDist=close?distance:span/(2*Math.tan(Math.PI/12))
    camera.near=close?.035:.2
    camera.far=Math.max(180,homeDist*2.2+45)
    controls.minDistance=close?2.35:6
    controls.maxDistance=close?homeDist*1.75:homeDist*2.2
    controls.maxPolarAngle=close?Math.max(Math.PI*.59,Math.acos((eye[1]-target[1])/distance)):Math.PI*.55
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
  const size=new T.Vector2()
  function resize(){
    const {clientWidth:w,clientHeight:h}=container
    if(!w||!h)return
    // Setting the same canvas size again clears its already rendered first frame.
    if(size.x===w&&size.y===h)return
    size.set(w,h)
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
    for(const part of visible)if(!registered.has(part)){
      elements.register(part.group)
      registered.add(part)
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
  let flash,paintState,flashTimer,exact=new Set(),outlined=[]
  function paint(colors,selection=[],multi=[]){
    clearTimeout(flashTimer)
    flash=null
    exact=new Set(selection)
    for(const target of selection)if(!target.key){
      for(const part of elements.members(target)){
        if(colors[part.owner].elements?.[part.key])exact.add(part)
      }
    }
    paintState=colors
    for(const part of registered)for(const [name,m] of Object.entries(part.paint)){
      applyPaint(m,colors[part.group.name][name])
      exactColour(m,selection.some(s=>!s.key&&s.owner===part.group.name&&s.surface===name))
    }
    elements.paint(colors,null,exact)
    if(outlined.length!==multi.length||multi.some((e,i)=>outlined[i]!==e)){
      elements.outline(multi)
      outlined=multi.slice()
    }
    mark()
  }
  function highlight(item){
    if(exact.size||outlined.length)return
    clearTimeout(flashTimer)
    flash=item
    elements.paint(paintState,item)
    mark()
    flashTimer=setTimeout(()=>paint(paintState),450)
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
  // A resize clears the WebGL buffer. Repaint in the same frame during panel transitions.
  new ResizeObserver(()=>{
    resize()
    if(dirty)draw()
  }).observe(container)
  const ray=new T.Raycaster(),tip=document.querySelector('#tip')
  function pick(e){
    const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
    // A preset change or door movement can precede the next render frame.
    camera.updateMatrixWorld()
    if(dirty)scene.updateMatrixWorld()
    ray.setFromCamera(new T.Vector2(x*2/r.width-1,1-y*2/r.height),camera)
    return elements.pick(ray.intersectObjects(visible.map(v=>v.group),true))
  }
  let drag=null,hover
  canvas.addEventListener('pointerdown',e=>{
    clearTimeout(hover)
    tip.hidden=true
    if(drag||e.button!==0){
      if(drag)drag.moved=true
      return
    }
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:goalYaw,pitch:goalPitch,moved:false}
    if(inside||stairs)canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    clearTimeout(hover)
    if(drag){
      if(e.pointerId!==drag.id)return
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=5)drag.moved=true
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
        tip.textContent=roomLabel(hit.owner)+' · '+surfaceLabel(hit.owner,hit.label)
        tip.hidden=false
        tip.style.left=Math.max(3,Math.min(e.offsetX+12,canvas.clientWidth-tip.offsetWidth-6))+'px'
        tip.style.top=Math.max(3,e.offsetY-tip.offsetHeight-5)+'px'
      },320)
    }
  })
  canvas.addEventListener('pointerleave',()=>{clearTimeout(hover);tip.hidden=true})
  const cancelDrag=()=>{drag=null;clearTimeout(hover);tip.hidden=true}
  canvas.addEventListener('pointercancel',cancelDrag)
  window.addEventListener('blur',cancelDrag)
  canvas.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(!drag.moved&&e.button===0&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){
      const hit=pick(e)
      if(hit&&select(hit,hit.owner)!==false)highlight(hit)
    }
    drag=null
  })
  canvas.addEventListener('wheel',e=>{if(inside||stairs){e.preventDefault();zoom(Math.exp(e.deltaY*.001))}},{passive:false})
  function draw(){
    renderer.render(scene,camera)
    dirty=false
  }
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
    if(dirty)draw()
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  function screenshot(){
    if(flash){flash=null;paint(paintState)}
    elements.showOutline(false)
    draw()
    elements.showOutline(true)
    mark()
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
  const {extras,gates}=models.Exterior
  function configure(layers,closed){
    for(const [id,group] of Object.entries(extras))group.visible=layers.includes(id)
    for(const [name,entry] of Object.entries(gates))entry.set(closed.includes(name))
    renderer.shadowMap.needsUpdate=true
    mark()
  }
  function overhead(){
    aerial=true;stairs=false;controls.enabled=true
    navigation.clear()
    frameExterior([-9.44,40,10.85],[-9.44,0,8.38])
  }
  return {lighting,change,paint,zoom,fit,screenshot,garden,overhead,configure,draw,members:elements.members,
    layers:Object.fromEntries(Object.entries(extras).map(([id,group])=>[id,group.name])),
    entries:Object.keys(gates),get stairs(){return stairs},get view(){return viewIndex},get leaves(){return model.leaves||[]},mark,spin(value){spinning=controls.autoRotate=value}}
}
