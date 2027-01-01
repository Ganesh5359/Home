import * as T from 'three'
import {kit,randomSource} from './geometry.js'
import {terrace} from './terrace.js'
import {entryDoors,rooms} from './layout.js'

export function exterior(){
  const k=kit(),{box:b,fixed,surface,shade,metal,wood,marble,bulbs,windowUnit,pole}=k
  const site=kit()
  const wall=surface('Main walls'),trim=surface('Trims & borders'),door=surface('Doors','wood'),
    frame=surface('Window frames'),roof=surface('Roof & parapet'),fence=surface('Boundary & pillars')
  const granite=fixed('#736e67','marble'), stone=fixed('#c7c3b9','marble'),dark='#47413b'
  const rand=randomSource()
  // Finished plot, raised floor and side courtyard
  site.shade(-3,-.112,2.42,28,27,.49)
  site.box('#b9b6ae',-3,-.058,2.42,21.4,.11,19.96)
  site.box('#9b9589',-3,.008,2.42,21.33,.023,19.88)
  for(let i=0;i<30;i++)for(let j=0;j<28;j++){
    const x=-3+(i-14.5)*.71,z=2.42+(j-13.5)*.71
    if(x>-6&&x<5.1&&z<5&&z>-5)continue
    site.box('#ddd8cd',x,.026,z,.704,.02,.704,.91+rand()*.09)
  }
  b(stone,-.42,.36,-.12,12.16,.65,9.44)
  b(granite,-.42,.7,-.12,12.18,.06,9.4)
  // Main lower volume and the two sheltered entrances
  b(wall,.58,2.34,-1.23,10.04,3.24,6.98)
  b(wall,.56,2.35,2.22,9.95,3.22,.12)
  for(let i=0;i<4;i++){
    const h=.17*(i+1)
    b(stone,-1.32,h/2+.035,5.8-i*.32,2.38,h,.32)
    b(granite,-1.32,h+.038,5.8-i*.32,2.42,.045,.345)
    b(stone,-7.7+i*.32,h/2+.035,.38,.32,h,2)
    b(granite,-7.7+i*.32,h+.038,.38,.34,.045,2.04)
  }
  function entrance(x,y,z,side=false){
    const put=(m,u,v,t,w,h,d)=>side?b(m,x-t,y+v,z+u,d,h,w):b(m,x+u,y+v,z+t,w,h,d)
    put(dark,0,1.2,.064,1.47,2.4,.17)
    put(door,0,1.14,.16,1.27,2.28,.07)
    for(let i=0;i<9;i++)put(door,0,.13+i*.25,.202,1.245,.243,.017,.94+.05*rand())
    put(door,-.41,1.147,.22,.18,2.27,.025,.76)
    put(metal,.44,1.16,.25,.04,.61,.062)
    put(granite,0,.025,.17,1.6,.05,.4)
  }
  // The hall's +Z wall faces the side drive in the exterior coordinate system.
  const [width,hallDepth]=rooms['Living hall']
  const frontZ=2.28-width/2+entryDoors[0].u
  const northX=-4.44+hallDepth/2-entryDoors[1].u
  entrance(northX,.73,2.32)
  entrance(-4.47,.73,frontZ,true)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    let x=-4.02+i*.98
    if(Math.abs(x-northX)>.85 || j===2)b(marble,x,1.265+1.06*j,2.31,.97,1.052,.05,.94+rand()*.06)
  }
  for(const x of [-1.41,.39])windowUnit(frame,x,2.34,2.35,1.22,1.42)
  // The corner stair enclosure, stacked dark windows and scored column
  b(wall,3.58,2.32,3.305,4.04,3.2,2.13)
  b(wall,3.58,.39,4.41,4.04,.68,.27,.84)
  b(trim,2.22,4.14,4.44,1.27,6.84,.16,.75)
  for(let i=0;i<25;i++)b(trim,2.22,.86+.273*i,4.56,1.25,.257,.135)
  for(let i=0;i<2;i++){
    const y=3.48+i*1.38
    b(frame,3.64,y,4.389,1.46,1.12,.047)
    b(k.glass,3.64,y,4.419,1.34,1.02,.024,.55)
    b(trim,3.64,y-.62,4.52,1.72,.115,.31)
  }
  for(const x of [2.88,4.46])b(trim,x,4.17,4.51,.145,2.7,.26)
  b(trim,3.66,5.5,4.51,1.73,.18,.26)
  b(trim,4.09,6.09,4.476,2.13,.14,.19)
  b(trim,5.08,4.12,4.476,.14,3.88,.19)
  b(trim,4.55,2.23,4.476,1.2,.14,.19)
  for(let i=0;i<3;i++)b(trim,3.29+i*.53,7.16,4.42,.46,.63,.15)
  // Side and rear windows with projecting concrete hoods
  for(const [z,y,w] of [[-1.51,2.27,1.18],[-3.94,2.33,.85]]){
    windowUnit(frame,-4.45,y,z,w,1.42,-1)
    b(trim,-4.72,y+.85,z,.64,.1,w+.37)
  }
  for(const [x,w] of [[-3.13,1.48],[1.78,1.28]]){
    windowUnit(frame,x,2.24,-4.73,w,1.33,-2)
    b(trim,x,3.02,-4.95,w+.4,.109,.58)
  }
  windowUnit(frame,5.61,2.28,-2.13,1.16,1.36,1)
  b(trim,5.83,3.05,-2.13,.6,.113,1.53)
  for(const y of [2.88,3.55,6.25])b(metal,5.61,y,-.92,.04,.32,.34)
  b(trim,5.8,3.12,-.92,.49,.09,.62)
  for(const z of [-1.23,-.24,.99])pole(trim,[5.66,.36,z],[5.66,7.4,z],.039)
  // Slab edges wrap all four elevations. Recess the front fascia at the tower.
  b(trim,-.43,3.965,-.27,12.43,.27,9.28)
  b(trim,-2.55,3.965,4.52,8.19,.27,.30)
  b(roof,-6.46,4.506,-.14,.22,.84,9.45)
  b(trim,-6.46,4.94,-.14,.28,.065,9.54)
  b(roof,-2.94,4.506,-4.76,6.83,.84,.19)
  b(trim,-2.94,4.94,-4.76,6.87,.065,.24)
  for(const z of [4.61,-4.88])b(trim,-2.55,4.164,z,8.16,.126,.135)
  b(trim,-6.60,4.164,-.124,.12,.126,9.54)
  terrace(k)
  for(const x of [2,2.39])b(trim,x,8.25,4.66,.16,1.23,.16)
  b(trim,3.66,8.22,4.66,1.33,1.22,.19)
  for(let j=0;j<7;j++)b(roof,3.66,7.86+j*.123,4.765,.98,.069,.038,.76)
  // Veranda pillars, balcony panels and walnut privacy slats
  for(const [x,z] of [[-3.03,4.38],[-6.4,4.38],[-6.4,-4.63]]){
    b(trim,x,2.24,z,.34,3.2,.36)
    b(fence,x,.82,z,.5,1.59,.5)
    b(trim,x,1.63,z,.55,.07,.56)
  }
  // Low sill between the two raised front panels, with a solid corner return.
  b(wall,-2.51,4.195,4.48,8.11,.19,.21)
  for(const [x,w,h] of [[-6.37,.39,.89],[-2.52,1.65,1.05],[.66,1.56,.89]]){
    b(wall,x,4.09+h/2,4.49,w,h,.255)
    b(trim,x,4.12+h,4.49,w+.078,.072,.312)
  }
  function slats(x,y,z,w,h,side=false){
    const count=Math.floor(w/.127)
    for(let i=0;i<count;i++){
      let t=w*((i+.5)/count-.5)
      b(wood,x+(side?0:t),y,z+(side?t:0),side?.09:.088,h,side?.088:.09,.74+rand()*.24)
    }
    for(const a of [-1,1])b(metal,x,y+a*h*.44,z,side?.065:w,.04,side?w:.065)
  }
  for(const X of [.83,1.09])for(const Y of [4.53,4.75])b(trim,X,Y,4.644,.205,.177,.096)
  for(const X of [.19,.44,.69])b(trim,X,4.925,4.644,.16,.265,.096)
  for(const side of [-1,1])for(let j=0;j<3;j++)
    b(trim,-2.52+side*(.19+j*.083),4.62+j*j*.023,4.65,.096,.064,.078)
  b(trim,-2.52,4.84,4.65,.09,.115,.078)
  // Compound wall with coping and two entrances
  function run(x,z,w,d,h=1.63){
    b(fence,x,h/2+.04,z,w,h,d)
    b(trim,x,h+.07,z,w+.045,.074,d+.045)
    b(granite,x,.17,z,w+.04,.26,d+.04)
  }
  run(-4.52,4.43,3.92,.32,1.69);run(.75,4.43,1.88,.32,1.69)
  run(-6.4,2.73,.25,3.35,1.69)
  run(-6.4,-2.64,.25,4.0,1.69)
  slats(-6.4,1.31,.21,1.66,1.15,true)
  for(const z of [-.69,1.10]){
    b(fence,-6.4,1.01,z,.36,1.95,.28)
    b(trim,-6.4,2,z,.42,.073,.34)
  }
  for(const x of [-2.5,-.14]){
    b(fence,x,1.036,4.43,.33,2,.4)
    b(trim,x,2.06,4.43,.41,.068,.48)
    b(metal,x,1.75,4.67,.14,.28,.09)
    b(bulbs,x,1.75,4.72,.105,.18,.012)
  }
  slats(-1.32,1.3,4.45,2,1.14)
  b(metal,-1.32,1.28,4.506,.038,1.16,.04)
  // The plan shows a deep forecourt with two gates along the north road.
  // The side photographs show plain stepped masonry over exposed stone courses.
  function boundary(x,z,w,d,h){
    const b=site.box
    b(fence,x,(h+.36)/2,z,w,h-.36,d)
    b(trim,x,h+.024,z,w+.026,.048,d+.026)
    const horizontal=w>d,span=Math.max(w,d)
    for(let j=0;j<3;j++){
      for(let a=0;a<span;){
        const length=span-a<.8?span-a:.29+rand()*.37
        const offset=a+(length-span)/2
        b(granite,x+(horizontal?offset:0),.09+j*.11,z+(horizontal?0:offset),
          horizontal?length-.004:w+.025,.107,horizontal?d+.025:length-.004,.61+.35*rand())
        a+=length
      }
    }
  }
  boundary(-13.51,2.42,.2,19.78,1.46)
  boundary(-8.56,-7.37,9.9,.2,1.51)
  boundary(1.95,-7.37,11.12,.2,1.95)
  boundary(7.51,.55,.2,15.84,1.95)
  boundary(7.51,10.34,.2,3.74,1.49)
  for(const [a,end] of [[-13.51,-12.84],[-9.19,-5.08],[-2.16,7.51]]){
    boundary((a+end)/2,12.21,end-a,.2,1.30)
    for(const x of [a,end]){
      const b=site.box
      b(fence,x,.91,12.21,.33,1.76,.33)
      b(trim,x,1.819,12.21,.39,.067,.39)
      b(metal,x,1.93,12.21,.16,.16,.16)
      b(bulbs,x,1.95,12.21,.172,.094,.172)
    }
  }
  for(const x of [-4.67,-2.14,.39])for(const z of [2.98,4]){
    b(metal,x,3.812,z,.16,.04,.16);b(bulbs,x,3.783,z,.138,.028,.138)
  }
  for(const x of [4.04,5.31]){
    b(metal,x,6.75,4.45,.13,.28,.14)
    b(bulbs,x,6.75,4.53,.087,.136,.02)
  }
  shade(.28,.038,.22,17,14,.69)
  shade(-1.35,.039,5.52,4.4,2.3,.34)
  for(const x of [-2.48,-.17])shade(x,.04,4.32,2.8,2.2,.46)
  const house=k.finish()
  // The plan gives 28'10" across the rooms plus 8' of veranda. The reference
  // elevation grid spans 9.09 units from the rear face to the stair tower.
  const depth=((28+10/12+8)*.3048)/9.09
  for(const child of house.group.children){
    child.position.z*=depth
    if(child.material.transparent)child.scale.y*=depth
    else child.geometry.scale(1,1,depth)
  }
  for(const block of house.blocks){block[2]*=depth;block[5]*=depth}
  const lot=site.finish()
  house.group.add(lot.group)
  house.blocks.push(...lot.blocks)
  const landscape=kit()
  garden(landscape)
  house.garden=landscape.finish().group
  house.group.add(house.garden)
  return house
}

function garden({group,box:b,shade,pole,fixed}){
  const rand=randomSource(134), leaves=[]
  const bark=fixed('#574432','wood')
  function tuft(x,y,z,r,h,count,tone){
    for(let j=0;j<count;j++){
      const a=rand()*6.28,u=rand()*2-1,d=Math.cbrt(rand()),c=Math.sqrt(1-u*u)*r*d
      leaves.push([x+Math.sin(a)*c,y+u*h*d,z+Math.cos(a)*c,.038+rand()*.086,tone*(.45+rand()*.57+.35*u)])
    }
  }
  function tree(x,z,h){
    shade(x,.041,z,4,3.6,.54)
    pole(bark,[x,.08,z],[x+.09,h*.8,z],h*.023,h*.005)
    for(let j=0;j<13;j++){
      const a=j*2.4,r=h*(.22-.012*j),X=x+Math.sin(a)*r,Y=h*(.54+.038*j),Z=z+Math.cos(a)*r
      pole(bark,[x+.06,Y-h*.27,z],[X,Y,Z],.044,.012)
      tuft(X,Y,Z,h*.128,h*.162,235,.84+j*.038)
    }
  }
  function bed(x,z,w,d,style){
    b('#c9beaa',x,.102,z,w,.135,d)
    b('#524735',x,.17,z,w-.113,.018,d-.113)
    shade(x,.041,z,w+.68,d+.68,.45)
    const long=w>d,count=Math.floor(Math.max(w,d)/.48)
    for(let i=0;i<count;i++){
      const s=((i+.5)/count-.5)
      const X=long?x+s*w:x,Z=long?z:z+s*d
      const h=(style==='screen'?.57:style==='bloom'?.35:.25)*(.87+.27*rand())
      tuft(X,.18+h*.8,Z,.33,h,126,.81+.32*rand())
      if(style==='bloom'){
        const color=['#f4eee2','#ec6e5e','#cf3360','#ffbc59'][Math.floor(i/3)%4]
        for(let j=0;j<22;j++){
          const a=rand()*Math.PI*2,r=rand()*.29
          leaves.push([X+Math.sin(a)*r,.2+h*(1.82-r)+rand()*.09,Z+Math.cos(a)*r,.045+rand()*.031,1.12,color])
        }
        tuft(X,.265,Z+.36,.24,.2,65,1.68)
      }
    }
  }
  // Coordinates correspond to the garden plan in the exterior controls.
  bed(-12.88,1.65,.93,17.52,'screen')
  bed(-3,-6.8,18.76,.82,'screen')
  bed(6.91,2.7,.86,17.92,'screen')
  bed(-7.16,11.08,3.6,1.62,'bloom')
  bed(2.27,11.08,8.29,1.62,'bloom')
  bed(-7.98,-5.91,2.79,.64,'herbs')
  for(const [x,z,h] of [[-12.92,-4.82,4.18],[-12.91,1.08,3.6],[-12.92,7.29,3.02],[6.92,-4.52,3.9],[6.9,1.02,3.3],[6.91,9.07,4.05]])tree(x,z,h)
  for(const [x,y,z] of [[-6.86,.04,4.32],[-2.89,.04,6.04],[.25,.04,6.04]]){
    pole('#ab6950',[x,y,z],[x,y+.42,z],.16,.235)
    pole('#d99e78',[x,y+.39,z],[x,y+.448,z],.242)
    tuft(x,y+.71,z,.32,.47,182,1.1)
  }
  const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.92}),leaves.length)
  const o=new T.Object3D()
  leaves.forEach(([x,y,z,r,v,flower],i)=>{
    o.position.set(x,y,z);o.rotation.set(rand()*3,rand()*3,rand()*3);o.scale.set(r*(flower?.9:.54),r,r*(flower?.76:.32));o.updateMatrix()
    mesh.setMatrixAt(i,o.matrix)
    mesh.setColorAt(i,new T.Color(flower||(rand()<.32?'#9aad50':'#527734')).multiplyScalar(v))
  })
  mesh.castShadow=mesh.receiveShadow=true
  mesh.raycast=()=>{}
  group.add(mesh)
}
