import * as T from 'three'
import {kit,randomSource} from './geometry.js'
import {facade} from './facade.js'
import {compound,gates} from './compound.js'
import {attachExtras} from './extras.js'
import {fitGates} from './gates.js'
import {stairwell,depthScale} from './stairs.js'
import {terrace} from './terrace.js'
import {entryDoors,rooms} from './layout.js'

export function exterior(){
  const k=kit(),{box:b,fixed,surface,shade,metal,bulbs,windowUnit,pole,part}=k
  const site=kit()
  const wall=surface('Main walls'),trim=surface('Trims & borders'),door=surface('Doors','wood'),
    frame=surface('Window frames'),roof=surface('Roof & parapet'),fence=surface('Boundary & pillars')
  surface('Facade accents')
  const granite=fixed('#43434a','step',{roughness:.48}),stone=fixed('#c7c3b9','marble'),dark='#47413b'
  const rand=randomSource()
  compound(site,k)
  b(stone,-.42,.36,-.12,12.16,.65,9.44)
  b(granite,-.42,.7,-.12,12.18,.06,9.4)
  // Main lower volume and the two sheltered entrances
  b(wall,.58,2.34,-1.23,10.04,3.24,6.98)
  b(wall,.56,2.35,2.22,9.95,3.22,.12)
  part('Side porch stairs')
  for(let i=0;i<4;i++){
    const step=.16*(i+1)
    b(stone,-7.61+i*.32,.085+step/2,.21,.32,step,1.26)
    b(granite,-7.61+i*.32,.076+step,.21,.346,.038,1.28)
  }
  part()
  function entrance(x,y,z,side=false){
    const put=(m,u,v,t,w,h,d,tint=1)=>side?b(m,x-t,y+v,z+u,d,h,w,tint):b(m,x+u,y+v,z+t,w,h,d,tint)
    put(dark,0,1.2,.064,1.47,2.4,.17)
    part(side?'Side door':'Front door')
    put(door,0,1.14,.16,1.27,2.28,.07,.83)
    for(const s of [-1,1])put(door,s*.652,1.158,.181,.072,2.316,.092)
    put(door,0,2.31,.181,1.38,.073,.092)
    for(let i=0;i<9;i++)put(door,0,.13+i*.25,.202,1.245,.243,.017,.94+.05*rand())
    put(door,-.41,1.147,.22,.18,2.27,.025,.76)
    part()
    put(metal,.44,1.16,.247,.036,.51,.054)
    for(const h of [.941,1.38])put(metal,.44,h,.225,.044,.044,.066)
    put(granite,0,.025,.17,1.6,.05,.4)
  }
  // The hall's +Z wall faces the side drive in the exterior coordinate system.
  const [width,hallDepth]=rooms['Living hall']
  const frontZ=2.28-width/2+entryDoors[0].u
  const northX=-4.44+hallDepth/2-entryDoors[1].u
  entrance(northX,.73,2.32)
  entrance(-4.47,.73,frontZ,true)
  const porcelain=fixed('#e4e3df','porcelain',{roughness:.29})
  // The cladding wraps the door jambs and continues across the veranda soffit.
  part('Porch cladding')
  for(let i=0;i<5;i++){
    const x=-3.95+i*.984
    for(let j=0;j<4;j++){
      b(porcelain,x,1.12+.776*j,2.296,.98,.772,.036,.92+rand()*.08)
      b(porcelain,x,3.825,2.55+.482*j,.98,.021,.478,.96)
    }
  }
  part()
  for(const x of [northX-.723,northX+.723])b(granite,x,1.907,2.39,.044,2.354,.158)
  b(granite,-1.18,1.588,2.41,1.244,.052,.179)
  b(metal,-2.056,2.24,2.33,.152,.097,.035)
  windowUnit(frame,-1.18,2.256,2.35,1.15,1.318)
  windowUnit(frame,2.72,2.196,2.29,1.1,1.28)
  stairwell(k)
  facade(k,granite)
  // Side and rear windows with projecting concrete hoods
  for(const [z,y,w] of [[-1.51,2.27,1.18],[-3.94,2.33,.85]]){
    windowUnit(frame,-4.45,y,z,w,1.42,-1)
    b(trim,-4.72,y+.85,z,.64,.1,w+.37)
  }
  // Looking from the back, +X is on the left. The shade under the
  // stairs on the right is over solid plaster, not a second window.
  windowUnit(frame,1.78,2.24,-4.73,1.28,1.33,-2)
  for(const x of [1.78,-3.13])b(trim,x,3.02,-4.95,1.68,.109,.58)
  windowUnit(frame,5.61,2.28,-2.13,1.16,1.36,1)
  b(trim,5.83,3.05,-2.13,.6,.113,1.53)
  for(const y of [2.88,3.55,6.25])b(metal,5.61,y,-.92,.04,.32,.34)
  b(trim,5.8,3.12,-.92,.49,.09,.62)
  for(const z of [-1.23,-.24,.99])pole(trim,[5.66,.36,z],[5.66,7.4,z],.039)
  // Slab edges wrap all four elevations. Recess the front fascia at the tower.
  b(trim,-.43,3.965,-1.28,12.43,.27,7.26)
  b(trim,-3.043,3.965,3.36,7.205,.27,2.02)
  b(trim,5.692,3.965,3.36,.184,.27,2.02)
  part('Porch beam')
  b(trim,-3.08,3.965,4.52,7.13,.27,.30)
  part()
  b(roof,-6.46,4.506,-.14,.22,.84,9.45)
  b(trim,-6.46,4.94,-.14,.28,.065,9.54)
  b(roof,-2.94,4.506,-4.76,6.83,.84,.19)
  b(trim,-2.94,4.94,-4.76,6.87,.065,.24)
  part('Porch trim')
  b(trim,-3.05,4.164,4.61,7.12,.126,.135)
  part()
  b(trim,-2.55,4.164,-4.88,8.16,.126,.135)
  b(trim,-6.60,4.164,-.124,.12,.126,9.54)
  terrace(k)
  // Two narrow fins, then a stepped rectangular frame. The louvres occupy
  // only the right-hand portion of the inset in the angled front photograph.
  for(const x of [1.08,1.43])b(trim,x,8.256,4.724,.18,1.222,.292)
  const panel=2.832
  b(trim,panel,8.218,4.73,1.56,1.146,.143,.72)
  for(const x of [panel-.708,panel+.708])b(trim,x,8.222,4.811,.144,1.154,.176)
  b(trim,panel,8.73,4.811,1.272,.138,.176)
  b(trim,panel-.348,8.094,4.822,.576,.898,.082)
  for(let j=0;j<8;j++){
    const blade=new T.BoxGeometry(.696,.082,.055).rotateX(.18)
    k.add(blade,trim,panel+.288,7.708+j*.111,4.827)
  }
  // Narrow conduit returns over the top at the terrace end.
  pole(trim,[.52,7.65,4.773],[.52,8.48,4.773],.017)
  pole(trim,[.52,8.48,4.773],[.58,8.54,4.773],.017)
  // Small dark relief to the right of the panel.
  const relief=fixed('#373537','',{roughness:.58})
  const badge=4.035
  k.add(new T.SphereGeometry(.164,18,12).scale(1,1.22,.36),relief,badge,8.128,4.784)
  b(relief,badge,8.09,4.81,.308,.064,.064)
  b('#9e978a',badge,8.064,4.846,.113,.025,.017)
  for(let j=-2;j<=2;j++)pole(relief,[badge+j*.055,8.216,4.79],[badge+j*.066,8.39-.016*Math.abs(j),4.79],.04,.015)
  for(const s of [-1,1]){
    k.add(new T.TorusGeometry(.037,.013,6,12),relief,badge+s*.154,8.126,4.792)
    k.add(new T.SphereGeometry(.017,10,8),stone,badge+s*.062,8.154,4.84)
    pole(relief,[badge+s*.122,8.207,4.824],[badge+s*.018,8.178,4.846],.025,.014)
  }
  // The front corner cantilevers beyond the single porch pillar.
  b(trim,-6.4,2.24,-4.63,.32,3.2,.34)
  function run(x,z,w,d,h=1.63){
    b(fence,x,h/2+.04,z,w,h,d)
    b(trim,x,h+.07,z,w+.045,.074,d+.045)
    b(granite,x,.17,z,w+.04,.26,d+.04)
  }
  run(-6.4,2.73,.25,3.35,1.69)
  run(-6.4,-2.64,.25,4.0,1.69)
  for(const z of [-.69,1.10]){
    b(fixed('#DBDDDA','plaster',{roughness:.96}),-6.4,1.01,z,.36,1.95,.28)
    b(trim,-6.4,2,z,.42,.073,.34)
  }
  for(const x of [-4.67,-2.14,.39])for(const z of [2.98,4]){
    b(metal,x,3.812,z,.16,.04,.16);b(bulbs,x,3.783,z,.138,.028,.138)
  }
  shade(.28,.038,.22,17,14,.69)
  const house=k.finish()
  // The plan gives 28'10" across the rooms plus 8' of veranda. The reference
  // elevation grid spans 9.09 units from the rear face to the stair tower.
  const depth=depthScale
  for(const child of house.group.children){
    child.position.z*=depth
    if(child.material.transparent)child.scale.y*=depth
    else child.geometry.scale(1,1,depth)
  }
  for(const block of house.blocks){block[2]*=depth;block[5]*=depth}
  const lot=site.finish()
  house.group.add(lot.group)
  house.blocks.push(...lot.blocks)
  attachExtras(house)
  fitGates(house)
  const landscape=kit()
  garden(landscape)
  house.garden=landscape.finish().group
  house.garden.visible=false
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
  bed(-25.74,8.23,.94,29.18,'screen')
  bed(-20.8,-6.72,8.82,.85,'screen')
  bed(7.01,15.86,.62,14.08,'screen')
  const [left,right]=gates.walk
  for(const [start,end] of [[-19.425,left-.62],[right+.62,5.22]])
    bed((start+end)/2,22.93,end-start,1.45,'bloom')
  bed(-18.18,-5.85,3.54,.52,'herbs')
  for(const z of [-4.58,1.45,12.36,20.6])tree(-25.69,z,3.05+rand()*1.3)
  for(const z of [13.9,20.6])tree(7.04,z,3.05+rand()*1.3)
  for(const [x,y,z] of [[-6.96,.084,4.32],[-4.35,.036,6.04],[.25,.036,6.04]]){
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
