import * as T from 'three'
import {openings,rooms,passage} from './layout.js'

// Side ±1 runs along Z. Side ±2 runs along X.
export function wallsAndDoors(k,name,H,{wall,accent,door,trim,floor}){
  const {box,wood,metal,fixed,group}=k
  const [w,d]=rooms[name],hall=name==='Living hall',up=name.startsWith('Up')
  const bath=name.startsWith('Bath')
  const dark=fixed('#252429','marble'), steel=fixed('#b3b3ae','',{metalness:.45,roughness:.26})
  const holes=openings(name),leaves=[]
  const axisAccent=hall||name==='Bedroom 2'?1:bath?-2:-1
  const clear=2.16
  for(const side of [-1,1,-2,2]){
    const vertical=Math.abs(side)===1, sign=Math.sign(side)
    const edge=(vertical?w:d)*sign/2, span=(vertical?d:w)/2
    const at=(m,u,y,inset,length,h,t)=>{
      if(length<.0001)return
      const p=edge-sign*inset
      if(vertical)box(m,p,y,u,t,h,length)
      else box(m,u,y,p,length,h,t)
    }
    const paint=axisAccent===side?accent:wall
    const solid=(l,r)=>{
      at(paint,(l+r)/2,H/2,-.03,r-l,H,.06)
      at(trim,(l+r)/2,.047,.012,r-l,.094,.024)
    }
    let start=-span
    for(const op of holes.filter(o=>o.side===side).sort((a,b)=>a.u-b.u)){
      const {width:width,u,kind,hinge,degrees}=op
      const l=u-width/2,r=u+width/2
      solid(start,l);start=r
      const height=kind==='pass'||kind==='bath'?2.22:clear+.06
      at(paint,u,(H+height)/2,-.03,width,H-height,.06)
      if(kind==='pass')continue
      const casing=kind==='bath'?dark:wood
      const thick=kind==='bath'?.03:.041
      for(const t of [-1,1])at(casing,u+t*(width-thick)/2,height/2,-.046,thick,height,.169)
      at(casing,u,height-thick/2,-.046,width,thick,.17)
      at(kind==='bath'?dark:floor,u,kind==='bath'?.022:-.015,-.054,width,kind==='bath'?.044:.032,.24)
      const leaf=new T.Group()
      const a=u+hinge*(width/2-thick-.005),depth=edge-sign*(degrees<0?-.128:.029)
      leaf.position.set(vertical?depth:a,kind==='bath'?.05:.012,vertical?a:depth)
      const L=width-2*thick-.011,h=height-thick-.024-leaf.position.y
      const part=(m,x,y,z,W,A,D)=>{
        const g=new T.BoxGeometry(W,A,D)
        g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3))
        const mesh=new T.Mesh(g,m)
        mesh.position.set(x,y,z);mesh.receiveShadow=true;leaf.add(mesh)
      }
      part(door,L/2,h/2,0,L,h,.041)
      for(const s of [-1,1]){
        part(steel,L-.078,1.036,s*.026,.041,.133,.011)
        part(metal,L-.112,1.064,s*.057,.125,.022,.032)
        for(const Y of [.22,1.07,h-.22])part(steel,.012,Y,s*.023,.023,.081,.012)
      }
      if(up&&!kind){
        // Five inset discs on a rounded ivory panel, on the bedroom face.
        const disc=(mat,y,r,depth)=>{
          const geo=new T.CylinderGeometry(r,r,.007,36)
          geo.rotateX(Math.PI/2)
          geo.setAttribute('color',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3))
          const mesh=new T.Mesh(geo,mat)
          mesh.position.set(L*.49,y,depth);leaf.add(mesh)
        }
        const ivory=fixed('#eee9df')
        for(let i=1;i<=9;i++)part(dark,L*i/10,h/2,.021,.005,h,.003)
        part(ivory,L*.49,1.10,.026,.22,1.24,.006)
        for(const y of [.48,1.72])disc(ivory,y,.11,.026)
        for(let i=0;i<5;i++){
          disc(wood,.51+i*.292,.058,.033)
          disc(steel,.51+i*.292,.034,.039)
        }
        part(steel,L-.105,.83,.04,.207,.03,.041)
        part(steel,L-.056,1.97,.04,.022,.26,.022)
      }
      function setAngle(value){
        const theta=value*Math.PI/180
        const along=-hinge*Math.cos(theta),inward=-sign*Math.sin(theta)
        leaf.rotation.y=-Math.atan2(vertical?along:inward,vertical?inward:along)
      }
      setAngle(degrees)
      leaves.push({label:op.label,degrees,setAngle,leaf})
      group.add(leaf)
    }
    solid(start,span)
  }
  if(hall){
    const {left,right,back,entry}=passage
    const len=-d/2-back,mid=(left+right)/2,cz=back+len/2
    box(floor,mid,-.02,cz,right-left+.24,.04,len)
    box(wall,mid,1.58,back-.06,right-left,3.16,.12)
    box(trim,mid,.047,back+.012,right-left,.094,.024)
    box(wall,mid,2.39,cz,right-left,.34,len)
    for(const X of [left-.03,right+.03]){
      for(const [lo,hi] of [[back,entry-.47],[entry+.47,-d/2]]){
        box(wall,X,1.11,(lo+hi)/2,.06,2.22,hi-lo)
      }
    }
    veranda(k)
  }
  if(up){
    box(dark,w/2+1.29,1.2,-1,.08,2.6,1.66)
    box(dark,w/2+.65,0,-1,1.31,.09,1.66)
    for(const Z of [-1.83,-.17])box(dark,w/2+.71,1.2,Z,1.28,2.55,.06)
    box('#fffefa',w/2+.65,2.31,-1,1.3,.06,1.66)
    box('#f5f2ec',w/2-.017,2.66,-1.05,.038,.42,.76)
    box(metal,w/2-.04,2.66,-1.05,.01,.42,.008)
    for(const s of [-1,1])box(metal,w/2-.04,2.61,-1.05+s*.055,.038,.123,.014)
    // Bright covered landing visible through the open bedroom door.
    box(floor,w/2+2,-.031,1.46,4,.06,3.14)
    box(wall,w/2+3.95,1.58,1.46,.1,3.16,3.14)
    box(wall,w/2+2,1.58,-.13,4,3.16,.11)
    box(wall,w/2+2,3.18,1.46,4,.08,3.14)
    for(let i=0;i<9;i++)box(metal,w/2+3.38,1.07,1.65+i*.135,.023,2.14,.022)
  }
  return leaves
}

function veranda({box:b,metal,wood,fixed}){
  const concrete=fixed('#e3e3df','plaster'),paving=fixed('#b4b1a9','marble')
  b(paving,1,-.075,2,10,.14,10)
  for(const i of [-1,1]){
    b(concrete,.16+i*1.89,.55,3.73,2.38,1.1,.18)
    b(concrete,4.24,.55,.84+i*1.88,.19,1.1,2.35)
    b(concrete,.16+i*.706,.66,3.73,.18,1.32,.25)
    b(concrete,4.24,.66,.84+i*.70,.24,1.32,.18)
    for(let j=0;j<5;j++)b(wood,4.24+j*.084,.55,.84+i*.64,.071,1.1,.058)
    b(metal,4.45,1,.84+i*.64,.43,.035,.035)
  }
  b('#b5b1a9',0,.55,6.28,14,1.1,.19)
  b('#b5b1a9',6.83,.55,0,.19,1.1,14)
  b(concrete,3.44,1.52,3.67,.26,3.04,.26)
  b(concrete,1,3.19,1,6.66,.1,5.68)
}
