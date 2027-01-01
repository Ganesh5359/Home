import * as T from 'three'
import {kit,randomSource} from './geometry.js'
import {gates,plot,groundMap} from './compound.js'
import {front} from './facade.js'
import {depthScale} from './stairs.js'

// Metres in site coordinates. These pieces are independent of the house depth scale.
const [west,east]=gates.drive, court=-11.685, apron=8.36, threshold=.14
const paved=.084,insideWall=plot.east-.09
export const firstPlan=['warehouse','drive','loading','cement','walk','stairs']

export function attachExtras(house){
  const extras={}
  function attach(id,label,make){
    const k=kit()
    make(k)
    const {group}=k.finish()
    group.name=label
    group.visible=false
    // Three's raycaster traverses hidden meshes unless the parent stops it.
    group.raycast=()=>group.visible
    house.group.add(group)
    extras[id]=group
  }
  attach('warehouse','Warehouse',k=>warehouse(k,house.bulbs))
  attach('drive','Left driveway',k=>{
    paving(k,west,east,-6.14,plot.road+.09,'#878c94')
    for(const x of [west+.044,east-.044])k.box('#b4aca0',x,.063,9.075,.088,.057,30.43)
  })
  attach('loading','Warehouse forecourt',k=>paving(k,east,court,threshold,apron,'#e7dfd7'))
  attach('cement','Front concrete apron',({box:b,fixed})=>{
    const slab=fixed('#cfc8bc','plaster'),w=(insideWall-court)/8
    b('#897e70',(court+insideWall)/2,.051,7.035,insideWall-court,.035,2.65)
    for(let i=0;i<8;i++)b(slab,court+(i+.5)*w,.065,7.035,w-.014,.048,2.65,i%2?.97:1)
  })
  attach('walk','Pedestrian gate to porch',walkway)
  attach('stairs','Side steps & rear passage',sideSteps)
  attach('tulasi','Tulasi Brindavan & platform',brindavan)
  attach('canopy','Outdoor bathroom canopy',canopy)
  house.extras=extras
}

function paving({fixed,box:b},x0,x1,z0,z1,tint){
  const stone=fixed(tint)
  stone.map=groundMap(true)
  stone.map?.repeat.set((x1-x0)/3.18,(z1-z0)/3.18)
  b(stone,(x0+x1)/2,(paved+.03)/2,(z0+z1)/2,x1-x0,paved-.03,z1-z0)
}

function warehouse({box:b,fixed,metal,add,shade},lamp){
  const left=-20.05,right=-13.51,x=(left+right)/2,rear=-5.19,z=(threshold+rear)/2
  const width=right-left,depth=threshold-rear
  const render=fixed('#d8cbb7','plaster'),sheet=fixed('#c9cfd6','',{roughness:.5,metalness:.25})
  const steel=fixed('#606973','',{roughness:.52,metalness:.29})
  b(render,x,1.52,z,width,2.96,depth)
  b('#988c7d',x,.11,z,width+.025,.157,depth+.026)
  // Single pitch, corrugations running down to the shutter elevation.
  const tilt=.112
  function panel(m,x,w,h,offset){
    const geo=new T.BoxGeometry(w,h,depth+.46)
    geo.rotateX(tilt)
    add(geo,m,x,3.29+offset,z)
  }
  panel(sheet,x,width+.42,.083,0)
  for(let i=0;i<=44;i++)panel(sheet,x+(i-22)*.156,.036,.044,.058)
  for(const s of [-1,1]){
    panel(steel,x+s*(width/2+.21),.045,.129,.01)
    b(sheet,x,3.29-s*.324,z+s*(depth/2+.23),width+.47,.16,.049)
    // Infill below the rake on the two end walls.
    const triangle=new T.Shape()
    triangle.moveTo(0,0);triangle.lineTo(depth,0);triangle.lineTo(depth,depth*Math.tan(tilt))
    const g=new T.ShapeGeometry(triangle).rotateY(Math.PI/2)
    add(g,fixed('#d8cbb7','plaster',{side:T.DoubleSide}),x+s*width/2,2.94,threshold)
  }
  b(render,x,3.217,rear+.025,width,.54,.05)
  const shutter=x-.34,door=right-.836
  b(metal,shutter,1.271,.153,3.92,2.392,.074)
  for(let i=0;i<32;i++)b(steel,shutter,.132+i*.072,.198,3.764,.068,.022,i%2?.97:1)
  for(const s of [-1,1])b(steel,shutter+s*1.91,1.27,.207,.051,2.39,.053)
  b(metal,door,1.075,.166,.79,2.01,.068)
  b(steel,door,1.057,.209,.701,1.945,.035,.79)
  b('#d2b672',door-.244,1.022,.252,.126,.026,.052)
  b(metal,x,2.705,.198,.31,.135,.12)
  b(lamp,x,2.71,.262,.238,.076,.02)
  for(const dx of [-3.04,3.04])b(metal,x+dx,2.855,.18,.064,.186,.085)
  shade(x,.087,.27,8.3,1.26,.36)
}

function walkway({box:b,fixed,group}){
  const length=plot.road+.09-apron
  group.position.set(front.gate,0,apron)
  b('#958b7a',0,.045,length/2,1.29,.043,length)
  const tile=fixed('#ded2bd','plaster'),rows=42,step=length/rows
  for(let j=0;j<rows;j++)for(let i=-1;i<=1;i++)
    b(tile,i*.426,.074,(j+.5)*step,.418,.024,step-.009,1-.027*((j*7+i+1)%4))
  for(const s of [-1,1]){
    b('#b9ab92',s*.663,.061,length/2,.048,.054,length)
    b(fixed('#899854','plaster'),s*.786,.046,(length-.19)/2+.055,.2,.031,length-.19)
  }
}

// Narrow returns in the new end-on photos, separate from the existing porch stairs.
function sideSteps({box:b,fixed,part}){
  const cement=fixed('#aca9a0','plaster'),edge=fixed('#888880','marble')
  function run(x,z,w,alongX){
    part(alongX?'Rear stairs':'Right stairs')
    for(let i=0;i<4;i++){
      const h=.145*(4-i),a=(i+.5)*.285
      const X=alongX?x-a:x,Z=alongX?z:z+a
      b(cement,X,.034+h/2,Z,alongX?.285:w,h,alongX?w:.285)
      b(edge,X,.034+h,Z,alongX?.302:w,.026,alongX?w:.302)
    }
    part()
  }
  // All three runs share one finished level, from the bathroom return
  // around the back of the plinth to the right-hand steps.
  const back=plot.rear+.09,plinth=-4.84*depthScale,returnWall=-6.275
  function landing(left,right,rear,front){
    b(cement,(left+right)/2,.328,(rear+front)/2,right-left,.588,front-rear)
  }
  run(-11.62,(back+returnWall)/2,returnWall-back,true)
  landing(-11.62,-6.50,back,returnWall)
  landing(-6.50,insideWall,back,plinth)
  // The right-hand steps meet the house. A solid cheek closes the remaining
  // width up to the boundary, flush with the raised side passage behind it.
  const houseEdge=5.6,stepWidth=1.05,cheek=houseEdge+stepWidth
  run(houseEdge+stepWidth/2,4.57,stepWidth,false)
  landing(houseEdge,insideWall,plinth,4.57)
  landing(cheek,insideWall,4.57,5.71)
}

function canopy({box:b,add,fixed}){
  const steel=fixed('#464948','',{metalness:.32,roughness:.49})
  const panel=fixed('#b1bfca','',{transparent:true,opacity:.54,depthWrite:false,side:T.DoubleSide})
  const mid=-9.15,angle=.09
  for(const x of [-11.46,-6.83])for(const z of [-5.98,-.26,5.43]){
    const h=3.57+(x-mid)*Math.tan(angle)
    b(steel,x,h/2+.04,z,.081,h-.08,.081)
    b(steel,x,.147,z,.17,.136,.17)
  }
  for(const x of [-11.49,-9.15,-6.81])b(steel,x,3.56+(x-mid)*Math.tan(angle),-.26,.082,.117,11.94)
  function beam(mat,y,z,h,d){
    add(new T.BoxGeometry(4.96,h,d).rotateZ(angle),mat,mid,y,z)
  }
  for(let i=0;i<=8;i++)beam(steel,3.66,-6.18+1.48*i,.089,.066)
  beam(panel,3.732,-.26,.036,11.95)
  for(let i=0;i<=60;i++)beam('#95a4b2',3.756,-6.2+i*.198,.025,.028)
}

function brindavan({box:b,pole,fixed,add,shade}){
  // A half-round extension on the garden side of the apron. Keep the path clear.
  const slab=fixed('#d5ccbf','plaster'),red=fixed('#a54124','plaster')
  const lime=fixed('#fff1ce','plaster'),gold=fixed('#dc9934','',{metalness:.36,roughness:.35})
  const x=-4.35,z=9.61,rand=randomSource(92)
  for(const [r,y,h,m] of [[3.4,.065,.067,'#9d8d79'],[3.35,.111,.046,slab]]){
    add(new T.CylinderGeometry(r,r,h,80,1,false,-Math.PI/2,Math.PI),m,front.gate,y,apron)
  }
  for(const [size,y,h,m] of [[1.08,.19,.113,red],[.98,.281,.078,lime],[.83,.354,.08,red],
    [.722,.712,.65,lime],[.801,1.066,.086,red],[.911,1.142,.073,gold],[.864,1.21,.082,red],
    [.942,1.277,.065,lime],[.805,1.314,.02,'#50372b']])b(m,x,y,z,size,h,size)
  for(const s of [-1,1])for(const t of [-1,1])b(red,x+s*.346,.71,z+t*.346,.058,.632,.058)
  // Arched lamp niche, brass diya, flame and a string of marigolds.
  for(const [r,d,m] of [[.201,.369,red],[.163,.38,'#55322c']]){
    b(m,x,.558,z+d,2*r,.317,.015)
    add(new T.CylinderGeometry(r,r,.015,36).rotateX(Math.PI/2),m,x,.716,z+d)
  }
  pole(gold,[x,.402,z+.439],[x,.49,z+.439],.093,.023)
  pole(gold,[x,.49,z+.439],[x,.552,z+.439],.03,.097)
  pole(fixed('#ffcc59','',{emissive:'#ff9012'}),[x,.55,z+.44],[x,.655,z+.44],.031,.002)
  for(let j=0;j<=18;j++)for(let s=0;s<4;s++){
    const t=j/18-.5
    add(new T.IcosahedronGeometry(.034,0),j%4?'#ffb022':'#f15a13',
      x+(s<2?t*.9:s===2?.46:-.46),1.21-.093*Math.cos(t*3.14),z+(s<2?s===0?.46:-.46:t*.9))
  }
  const green=['#457326','#698c31','#8cab40']
  for(let i=0;i<22;i++){
    const a=i*2.4,r=.09+rand()*.32,h=.58+rand()*.5-r*.66
    const X=Math.cos(a)*r,Z=Math.sin(a)*r
    pole('#5a6725',[x,1.317,z],[x+X,1.32+h,z+Z],.012,.004)
    for(let j=0;j<10;j++){
      const t=.27+j*.079,angle=a+j*2.43
      const leaf=new T.SphereGeometry(.081,6,4).scale(1,.16,.51).rotateZ(.34).rotateY(-angle)
      add(leaf,green[Math.floor(rand()*3)],x+t*X+.061*Math.cos(angle),1.344+t*h,z+t*Z+.061*Math.sin(angle))
    }
  }
  shade(x,.136,z,2.55,2.57,.5)
}
