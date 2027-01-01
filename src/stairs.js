import {front} from './facade.js'
import * as T from 'three'

// Stair geometry is in elevation units. The exterior stretches Z to the plan depth.
export const depthScale=((28+10/12+8)*.3048)/9.09
const start=1.60,end=4.24,mid=2.43,top=4.13,base=.73
const run=(end-start)/10,rise=(top-base)/20
export function stairwell({box:b,paint,fixed,add,part}){
  const {'Main walls':wall,'Trims & borders':trim}=paint
  const stone=fixed('#303034','marble',{roughness:.35}),riser=fixed('#98958f','marble')
  const supportPaint=fixed('#E4E4DF','plaster',{roughness:.96})
  function slab(x1,x2,z1,z2,y){
    b(supportPaint,(x1+x2)/2,y-.123,(z1+z2)/2,x2-x1,.19,z2-z1)
    b(stone,(x1+x2)/2,y-.014,(z1+z2)/2,x2-x1,.032,z2-z1)
  }
  part('Stair flights')
  slab(.56,start,2.35,4.19,top)
  slab(end,5.4,2.35,4.19,mid)
  for(const dir of [-1,1]){
    const support=new T.BoxGeometry(Math.hypot(end-start,mid-base),.15,.916)
    support.rotateZ(dir*Math.atan2(rise,run))
    add(support,supportPaint,(start+end)/2,mid-dir*(mid-base)/2-.195,3.27+dir*.46)
  }
  for(let j=0;j<10;j++){
    const x=start+(j+.5)*run
    for(const [z,y,dir] of [[3.73,base+(j+1)*rise,1],[2.81,top-(j+1)*rise,-1]]){
      b(supportPaint,x,y-.14,z,run,.222,.918)
      b(riser,x-dir*(run/2+.004),y-.103,z,.019,.153,.909)
      b(stone,x-dir*.018,y-.016,z,run+.036,.033,.918)
      for(const t of [.049,.069])b('#9a9893',x-dir*(run/2-t),y+.002,z,.006,.003,.89)
      b(riser,x,y+.012,z+dir*.446,run,.14,.024)
    }
  }
  // Leave the ground-floor entrance under the upper landing open.
  part()
  b(wall,5.5,2.433,3.223,.2,3.402,2.294)
  b(wall,5.5,5.762,3.36,.2,3.265,2.02)
  // Two deep, open apertures in the front wall light both flights.
  const {window:x,opening:w}=front
  part('Stair tower wall')
  for(const [l,r] of [[.56,x-w/2],[x+w/2,5.4]])b(wall,(l+r)/2,4.063,4.28,r-l,6.665,.18)
  for(const [lo,hi] of [[.73,2.93],[3.91,4.33],[5.23,7.395]])
    b(wall,x,(lo+hi)/2,4.28,w,hi-lo,.18)
  part('Stair window frame')
  for(const y of [2.93,4.33])b(trim,x,y-.019,4.34,w,.052,.35)
  part()
}

// Follow the two parallel flights with a smooth eye height across the treads.
export function stepOnStairs(position,dx,dz){
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
  let z=position.z/depthScale
  const upper=z<3.27
  position.x=clamp(position.x+dx,upper?-.65:-1.98,5.21)
  const next=z+dz/depthScale
  if(position.x>=end+.06)z=clamp(next,2.5,4.04)
  else if(upper&&position.x<.89)z=clamp(next,2.67,3.17)
  else z=upper?clamp(next,2.5,3.16):clamp(next,3.38,4.04)
  position.z=z*depthScale
  const progress=clamp((position.x-start)/(end-start),0,1)
  position.y=1.5+mid+(z<3.27?1:-1)*(1-progress)*(top-mid)
}
