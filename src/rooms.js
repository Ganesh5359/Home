import {kit} from './geometry.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// The sample is a close-up. Repeat it in small sections across larger stone slabs.
const stone=typeof document==='undefined'?new T.Texture():new T.TextureLoader().load(new URL('../Z.jpeg',import.meta.url).href,()=>window.dispatchEvent(new Event('stone-ready')))
stone.colorSpace=T.SRGBColorSpace
stone.wrapS=stone.wrapT=T.MirroredRepeatWrapping
stone.repeat.set(2,3)
stone.anisotropy=4

function polishedFloor(group,w,d,amount){
  const shader={...Reflector.ReflectorShader,fragmentShader:Reflector.ReflectorShader.fragmentShader
    .replace('blendOverlay( base.rgb, color ), 1.0','base.rgb, '+amount)}
  const mirror=new Reflector(new T.PlaneGeometry(w,d),{
    shader,textureWidth:768,textureHeight:512,multisample:0,clipBias:.0003
  })
  mirror.material.transparent=true
  mirror.material.depthWrite=false
  mirror.rotation.x=-Math.PI/2
  mirror.position.y=.0007
  mirror.renderOrder=1
  group.add(mirror)
}

import {rooms} from './layout.js'
import {wallsAndDoors} from './doorways.js'

export function interior(name){
  const [width,depth]=rooms[name],x=width/2,z=depth/2
  const hall=name==='Living hall', kitchen=name==='Kitchen',up=name==='Upstairs bedroom',bath=name.startsWith('Bath')
  const k=kit(true),{box:b,pole,fixed,shade,surface,metal,marble,wood,bulbs,windowUnit}=k
  const walls=surface('Room walls'),accent=surface('Accent wall'),ceiling=surface('Ceiling'),
        doors=kitchen?null:surface('Doors','wood'),trim=surface('Trim & baseboards')
  const high=fixed(kitchen?'#6997a4':name==='Bedroom 2'?'#486747':'#434956','wood',{roughness:.42})
  const brass=fixed('#b68e50','',{roughness:.32,metalness:.33})
  const light='#eeeae3',black='#353334',oak=fixed('#c7915e','wood')
  const floor=fixed(up?'#edeae1':bath?'#676467':'#a6a3a1','marble',{roughness:.45})
  if(!up&&!bath){
    floor.map=stone
    floor.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 grain = texture2D(map, vMapUv).rgb;
        float v = dot(grain,vec3(.21,.72,.07));
        vec3 neutral = mix(grain,vec3(v),.68);
        diffuseColor.rgb *= neutral * .68 + .061;
      `)
    }
  }
  if(!bath)polishedFloor(k.group,width,depth,up?.115:.235)
  const H=bath?2.78:3.16
  const leaves=wallsAndDoors(k,name,H,{wall:walls,accent,door:doors,trim,floor})
  b(ceiling,0,H+.05,0,width,.1,depth)
  const nw=Math.round(width/(up?.61:.89)),nd=Math.round(depth/(up?.61:1.38))
  for(let i=0;i<nw;i++)for(let j=0;j<nd;j++)
    b(floor,-x+width*(i+.5)/nw,-.024,-z+depth*(j+.5)/nd,width/nw-.002,.048,depth/nd-.002)
  for(const s of [-1,1]){
    if(!bath&&!up&&!kitchen){
      for(const [r,h,w,m] of [[.146,.14,.29,ceiling],[.318,.016,.054,black],[.41,.047,.13,ceiling]]){
        if(r>=x*.62)continue
        b(m,s*(x-r),H-h/2,0,w,h,depth-2*r+w)
        b(m,0,H-h/2,s*(z-r),width-2*r-w,h,w)
      }
    }
    for(const t of [-1,1]){
      let X=s*(x-.15),Z=t*(z-.55),Y=H-(bath||up||kitchen?.001:.142)
      pole(black,[X,Y,Z],[X,Y-.016,Z],.061)
      pole(bulbs,[X,Y-.016,Z],[X,Y-.02,Z],.046)
    }
  }
  if(hall||name==='Bedroom 1'){
    const a=hall?1.43:.78,c=hall?1.02:.81
    for(const s of [-1,1]){
      b(ceiling,s*a,H-.034,0,.17,.068,c*2+.17)
      b(ceiling,0,H-.034,s*c,a*2-.17,.068,.17)
    }
    if(!hall){
      b(ceiling,0,H-.034,0,.15,.068,c*2)
      b(ceiling,0,H-.034,0,a*2,.068,.15)
    }else for(const X of [-.85,.85])b(ceiling,X,H-.034,.42,.14,.068,1.04)
  }
  if(name==='Bedroom 2'){
    for(const t of [-1,1]){
      b(ceiling,t*.86,H-.038,0,.19,.076,2.82)
      b(ceiling,0,H-.038,t*1.32,1.56,.076,.18)
      for(const X of [.37,.84])for(const Z of [.78,1.29]){
        b(ceiling,t*X,H-.05,-t*Z,.37,.1,.4)
        pole(black,[t*X,H-.1,-t*Z],[t*X,H-.115,-t*Z],.051)
        pole(bulbs,[t*X,H-.115,-t*Z],[t*X,H-.12,-t*Z],.038)
      }
    }
  }
  function cupboard(X,Y,Z,w,h,n,m,handles=brass,atBase=false){
    b('#5b5046',X,Y,Z-.184,w,h,.34)
    for(let i=0;i<n;i++){
      const c=X-w/2+w*(i+.5)/n
      b(m,c,Y,Z,w/n-.008,h-.007,.036)
      b(handles,c+(i%2?-1:1)*(w/n/2-.053),Y-(atBase?h/2-.14:0),Z+.047,.014,h>1?.265:.128,.033)
    }
  }
  function drawers(X,Y,Z,w,h,n,m){
    for(let i=0;i<n;i++){
      const y=Y+h*((i+.5)/n-.5)
      b(m,X,y,Z,w,h/n-.008,.055)
      b(metal,X,y,Z+.044,.14,.02,.039)
    }
  }
  if(hall){
    windowUnit(metal,-1.45,1.52,z-.145,1.18,1.42)
    windowUnit(metal,x-.01,1.52,-1.03,1.28,1.4,-1)
    // Fluted oak media unit with open display shelves and floating drawers
    b('#e4d6bd',.696,1.58,-z+.055,3.225,2.55,.09)
    for(let i=0;i<22;i++)b(oak,.91+i*.038,1.64,-z+.118,.033,2.45,.05)
    b(light,.484,1.48,-z+.17,1.759,1.17,.08)
    b(oak,1.23,2.49,-z+.205,1.12,.052,.215)
    for(const X of [-.681,2.01]){
      b(oak,X,1.68,-z+.12,.53,2.41,.08,.78)
      for(const s of [-1,1])b(oak,X+s*.265,1.68,-z+.216,.034,2.41,.33)
      for(const Y of [.51,1.02,2.14,2.52,2.88])b(oak,X,Y,-z+.23,.523,.029,.3)
    }
    b(light,.668,.364,-z+.2,3.231,.311,.392)
    for(let i=0;i<7;i++)if(i!==3)drawers(-.71+i*.459,.36,-z+.42,.454,.293,1,light)
    shade(.55,.002,-z+.36,4.32,1.26,.62)
    // Oak pass-through into the kitchen
    for(const Z of [-1.65,-1.39,.17])b(oak,-x+.006,1.11,Z,.215,2.22,.046)
    for(let i=0;i<5;i++)b(oak,-x+.006,.026+i*.54,-1.52,.212,.036,.227)
    b(oak,-x+.006,2.201,-.74,.215,.048,1.86)
    b(floor,-x-.06,-.021,-.615,.125,.042,1.57)
  }else if(kitchen){
    // The prayer alcove narrows the sink end, and the hall opens beside it.
    const start=-.52, end=x, work=end-start, center=(start+end)/2
    b(accent,(start-x)/2,1.58,(-z-.2)/2,x+start,3.16,z-.2)
    b(trim,start+.008,.046,(-z-.2)/2,.017,.092,z-.2)
    windowUnit(metal,.29,1.724,-z+.033,1.28,1.116)
    const splash=fixed('#c2d9e0','marble')
    b(splash,center,1.594,-z+.013,work,1.392,.025)
    b(splash,x-.02,1.58,-.03,.04,1.48,depth-.06)
    b(black,center,.448,-z+.32,work,.896,.64)
    for(let i=0;i<5;i++){
      const X=start+work*(i+.5)/5
      if(i===2)for(let j=0;j<3;j++)b(light,X,.188+j*.264,-z+.648,work/5-.007,.246,.036)
      else {
        b(light,X,.466,-z+.648,work/5-.007,.8,.036)
        if(i<2||i===3)b('#565453',X,.181,-z+.67,.176,.077,.009)
      }
    }
    b(marble,center,.922,-z+.34,work,.04,.68)
    b('#787d7b',.01,.951,-z+.32,.77,.025,.44)
    b('#575e5c',.01,.968,-z+.32,.674,.012,.369)
    pole(metal,[-.04,.95,-z+.066],[-.04,1.24,-z+.066],.016)
    pole(metal,[-.04,1.24,-z+.066],[-.04,1.24,-z+.26],.016)
    b(black,x-.318,.46,.33,.63,.92,depth-.67)
    b(marble,x-.331,.93,.33,.662,.031,depth-.67)
    for(let i=0;i<8;i++){
      let Z=-z+.663+(i+.5)*(depth-.67)/8
      for(let j=0;j<3;j++)b(light,x-.64,.188+j*.264,Z,.025,.248,.403)
      b(high,x-.258,2.546,Z,.52,.825,.406)
      b(metal,x-.542,2.313,Z+(i%2?-.14:.14),.043,.166,.018)
      b('#c4cecc',x-.18,1.883,Z,.39,.442,.401)
    }
    b(light,x-.26,2.119,0,.56,.044,depth)
    b(light,x-.196,1.642,0,.411,.033,depth)
    for(let i=0;i<8;i++){
      const X=-x+(i+.5)*(width-.52)/8
      b(high,X,2.673,z-.25,(width-.52)/8-.006,.948,.496)
      b(metal,X+(i%2?-.148:.148),2.355,z-.523,.02,.17,.04)
    }
    b(light,-.25,2.193,z-.261,width-.5,.036,.533)
  }else if(bath){
    const mirrorSign=name==='Bathroom 1'?1:-1
    const tile=fixed('#38393c','marble')
    for(let i=0;i<3;i++)b(tile,mirrorSign*(x-.04),.27+i*.54,0,.08,.53,depth)
    windowUnit(metal,.29,2.21,-z+.03,.55,.45)
    b(marble,.22,.83,-z+.24,.8,.13,.48)
    b(light,.22,.945,-z+.25,.47,.14,.31)
    b('#9daeb3',.22,1.52,-z+.04,.62,.81,.06)
    pole(metal,[mirrorSign*(x-.16),1,-.35],[mirrorSign*(x-.16),2.14,-.35],.02)
    pole(metal,[mirrorSign*(x-.16),2.14,-.35],[mirrorSign*(x-.44),2.14,-.35],.02)
    pole(metal,[mirrorSign*(x-.44),2.14,-.35],[mirrorSign*(x-.44),2.10,-.35],.123)
  }else{
    const first=name==='Bedroom 1',side=first?1:-1
    if(!up)windowUnit(metal,-side*(x-.01),1.53,first?1.25:1.44,1.21,1.32,side)
    if(first){
      b(marble,-.988,.78,z-.298,1.59,.071,.59)
      b(light,-.222,.39,z-.29,.059,.78,.58)
      drawers(-1.45,.397,z-.58,.57,.73,3,light)
    }
    cupboard(0,2.509,-z+.551,width-.041,.988,8,up?light:high,up?metal:brass,true)
    b(up?oak:light,0,2.012,-z+.275,width,.044,.594)
    if(first){
      cupboard(-.46,1.02,-z+.548,1.21,1.933,3,marble)
      cupboard(-1.44,1.59,-z+.548,.73,.81,2,marble)
      b(high,-1.43,.85,-z+.36,.74,.147,.72)
      b(high,-1.55,.85,-z+.977,.46,.147,.52)
      b(marble,.922,.39,-z+.272,1.55,.78,.546)
      for(const X of [.56,1.31])drawers(X,.414,-z+.557,.741,.71,2,marble)
      b(black,.94,.821,-z+.292,1.59,.052,.61)
      windowUnit(wood,.92,1.42,-z+.032,1.4,1.05)
      b(marble,.16,1.41,-z+.26,.04,1.21,.53)
    }else if(up){
      // The new doorway photo places the barred window on the right-hand return.
      const reveal=fixed('#313334','marble')
      windowUnit(reveal,.12,1.52,z-.094,1.36,1.38,-2,metal)
      b(reveal,.12,.793,z-.16,1.53,.065,.325)
      for(const s of [-1,1])b(reveal,.12+s*.712,1.52,z-.137,.068,1.46,.27)
      b(oak,0,3.009,-z+.29,width,.284,.58)
      cupboard(0,2.489,-z+.56,width,.755,6,light,metal,true)
      for(let i=-1;i<2;i++){
        const X=i*(width/3)
        b(light,X,1.032,-z+.29,width/3-.01,1.92,.582)
        b(oak,X,1.073,-z+.591,width/3-.012,.293,.025)
        b(metal,X-.504,1.073,-z+.617,.032,.175,.035)
      }
    }else cupboard(0,1.016,-z+.56,width-.047,1.939,8,'#eee8d5')
    shade(0,.002,-z+.459,width*1.6,.988,.59)
  }
  const model=k.finish()
  model.group.position.set(rooms[name][2],0,rooms[name][3])
  if(kitchen)model.group.rotation.y=Math.PI
  return {...model,leaves}
}
