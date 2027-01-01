import * as T from 'three'
import {terraceFloor} from './tiles.js'
import {depthScale} from './stairs.js'

const horizon=typeof document==='undefined'?null:new T.TextureLoader().load(
  new URL('./textures/skyline.jpg',import.meta.url).href,
  ()=>window.dispatchEvent(new Event('stone-ready')))
if(horizon)horizon.colorSpace=T.SRGBColorSpace

// Only the horizon beyond the compound is photographic. All nearby walls,
// openings, rails and slabs are geometry, so their parallax follows the camera.
function outlook(k,upper){
  if(typeof document==='undefined')return
  const m=new T.MeshBasicMaterial({map:horizon,side:T.DoubleSide})
  const plane=(x,z,angle,start,end)=>{
    const g=new T.PlaneGeometry(30,18)
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,start+(end-start)*uv.getX(i),1-(.385-.628*uv.getY(i))*963/330)
    const mesh=new T.Mesh(g,m)
    mesh.position.set(x,upper?7.35:8.62,z)
    mesh.rotation.y=angle
    mesh.userData.horizon=true
    mesh.raycast=()=>{}
    k.group.add(mesh)
  }
  plane(0,15,0,.89,.16)
  plane(15,0,Math.PI/2,.06,.79)
}

export function veranda(k){
  const {box:b,fixed,metal}=k
  const concrete=fixed('#eeeae3','plaster'),paving=fixed('#555359','marble')
  const gate=fixed('#784239','',{metalness:.28,roughness:.52})
  b(paving,1,-.075,2,7,.14,4.1)
  b('#bca383',2,-.86,4,22,.23,19)
  for(const s of [-1,1]){
    b(concrete,.16+s*1.89,.55,3.73,2.38,1.1,.18)
    b(concrete,4.24,.55,.84+s*1.88,.19,1.1,2.35)
    b(concrete,.16+s*.706,.66,3.73,.18,1.32,.25)
    b(concrete,4.24,.66,.84+s*.70,.24,1.32,.18)
    b(concrete,.16+s*.706,1.34,3.73,.225,.05,.282)
    b(concrete,4.24,1.34,.84+s*.70,.282,.05,.225)
    for(let j=0;j<8;j++){
      b(gate,.16+s*(.04+j*.079),.63,3.73,.044,1.22,.042)
      b(gate,4.24-j*.08,.65,.84+s*.603,.043,1.28,.043)
    }
    for(const y of [.04,1.227]){
      b(gate,.16+s*.314,y,3.73,.61,.045,.044)
      b(gate,3.963,y,.84+s*.603,.606,.045,.046)
    }
  }
  b(metal,.16,.62,3.696,.21,.032,.041)
  b('#b9b4a9',0,-.05,11.2,24,1.4,.19)
  b('#b9b4a9',11.9,-.05,0,.19,1.4,22.6)
  b(concrete,4.24,1.52,2.37,.31,3.04,.32)
  // Keep the veranda soffit outside the hall's two exterior walls.
  b(concrete,1,3.19,3.0175,6.96,.23,2.045)
  b(concrete,3.41,3.19,-.0225,2.14,.23,4.035)
  b(concrete,1,2.96,3.73,6.77,.26,.2)
  b(concrete,4.24,2.96,1,.21,.26,5.68)
  outlook(k,false)
}

// From the bedroom, +X is across the landing and +Z leads to the open deck.
// The stair gate sits in the far wall, with the terrace opening on its right.
export function upperLanding(k,edge,floor){
  const {box:b,fixed,metal,windowUnit}=k
  const wall=fixed('#eeeae3','plaster'),iron=fixed('#734237','',{roughness:.54,metalness:.24})
  const skirt=fixed('#bdb9b1','marble')
  const far=edge+4.61,centre=(edge+far)/2
  for(let i=0;i<7;i++)for(let j=0;j<4;j++)
    b(floor,edge+(i+.5)*4.61/7,-.026,-.12+(j+.5)*.5875,4.61/7-.003,.05,.584)
  b(wall,centre,3.214,1.31,4.75,.134,2.98)
  b(wall,centre,2.995,2.13,4.74,.24,.21)
  b(wall,centre,1.58,-.13,4.61,3.16,.11)
  b(skirt,centre,.056,-.064,4.61,.112,.032)
  // Recess beyond the stair door, with a stone threshold and folding grille.
  const gateCentre=1.43,half=.567
  for(const [a,c] of [[-.18,gateCentre-half],[gateCentre+half,2.28]]){
    b(wall,far,1.58,(a+c)/2,.18,3.16,c-a)
    b(skirt,far-.097,.055,(a+c)/2,.028,.11,c-a)
  }
  b(wall,far,2.697,gateCentre,.18,.926,half*2)
  b(skirt,far,.018,gateCentre,.36,.036,1.16)
  b(wall,far+1.36,1.58,1.12,.14,3.16,2.68)
  b(wall,far+.67,3.18,1.12,1.36,.1,2.68)
  b(floor,far+.67,-.05,1.12,1.36,.09,2.68)
  for(const s of [-1,1]){
    const z=gateCentre+s*half
    b(iron,far-.101,1.127,z,.073,2.248,.066)
    for(let j=0;j<=6;j++)b(iron,far-.135-j*.081,1.13,z-s*j*.033,j%6?.016:.036,2.15,.029)
    for(const y of [.068,.47,1.11,1.17,1.82,2.196]){
      const bar=new T.BoxGeometry(.56,.032,.038).rotateY(-s*.387)
      k.add(bar,iron,far-.378,y,z-s*.099)
    }
    for(const y of [.32,1.92])b(metal,far-.149,y,z,.04,.115,.054)
  }
  b(iron,far-.101,2.224,gateCentre,.073,.063,1.2)
  windowUnit(iron,far+1.27,1.62,1.21,.72,1.15,-1)
  b(wall,far+.71,1.58,.003,1.42,3.16,.134)
  b(wall,far+.72,1.58,2.27,1.58,3.16,.2)
  // Use the same slate pattern and size as the exterior terrace.
  const placement=new T.Matrix4().makeRotationY(Math.PI/2)
    .scale(new T.Vector3(1,1,depthScale)).setPosition(edge+1.91,0,2.765)
  terraceFloor(k,-.002,placement)
  b(wall,centre,.428,9.21,11.66,.86,.18)
  b(skirt,centre,.872,9.21,11.72,.04,.216)
  // Side returns, stair tower and its sunshade close the edge of the landing.
  b(wall,far+.063,1.566,3.62,.196,3.14,2.74)
  b(wall,far+.03,3.211,3.62,.62,.15,2.86)
  b(skirt,far-.051,.055,3.62,.035,.111,2.74)
  for(const x of [edge-3.91,edge+7.45]){
    b(wall,x,.459,5.72,.172,.924,7.06)
    b(skirt,x,.938,5.72,.198,.04,7.08)
  }
  b(wall,.12,2.345,2.456,1.75,.09,.64)
  for(const x of [edge-.75,edge+4.23])b(wall,x,.362,6.4,.32,.736,.32)
  outlook(k,true)
}
