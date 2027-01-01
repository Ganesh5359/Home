import * as T from 'three'
import {randomSource} from './geometry.js'
import {front} from './facade.js'

// Site dimensions are estimates from the three overlapping terrace panoramas.
// The house sits near the high rear corner. +Z faces the road.
export const plot={west:-26.4,east:7.51,rear:-7.37,road:24.2}
// One centreline runs from the porch steps to the pedestrian gate at the road.
export const gates={drive:[-24.5,-20.3],walk:[front.gate-.69,front.gate+.69]}

export function groundMap(paved){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas'),rand=randomSource(298)
  canvas.width=canvas.height=512
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=paved?'#68766f':'#b98864'
  ctx.fillRect(0,0,512,512)
  if(paved){
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
      const x=i*64+(j%2)*32,y=j*32
      ctx.fillStyle=['#bfc0b8','#b6bab4','#bcbcb7','#b4b6ae'][Math.floor(rand()*4)]
      ctx.fillRect(x+1,y+1,62,30)
      ctx.fillStyle='#73837d'
      ctx.fillRect(x+31,y,1.5,32)
    }
  }else{
    for(let i=0;i<500;i++){
      ctx.beginPath()
      ctx.fillStyle=rand()<.5?'#81492b12':'#edc6931c'
      ctx.ellipse(rand()*512,rand()*512,3+rand()*35,2+rand()*17,rand()*Math.PI,0,2*Math.PI)
      ctx.fill()
    }
  }
  const img=ctx.getImageData(0,0,512,512)
  for(let i=0;i<img.data.length;i+=4){
    const grain=(rand()-.5)*(paved?21:41)
    for(let j=0;j<3;j++)img.data[i+j]+=grain
  }
  ctx.putImageData(img,0,0)
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.repeat.set(...(paved?[2.5,6]:[6,6]))
  tex.anisotropy=4
  tex.colorSpace=T.SRGBColorSpace
  return tex
}

export function compound(k,house){
  const {box:b,fixed,pole,shade,metal}=k
  const {paint,bulbs}=house
  const {'Boundary & pillars':fence,'Trims & borders':trim,'Main walls':wall,Doors:door}=paint
  const rand=randomSource(554)
  const {west,east,rear,road}=plot
  const cx=(west+east)/2,cz=(rear+road)/2
  const soil=fixed('#ffffff'),pavers=fixed('#fffefe')
  soil.map=groundMap(false);pavers.map=groundMap(true)
  b(soil,cx,-.038,cz,east-west+.28,.145,road-rear+.28)
  shade(cx,-.114,cz,42,40,.41)
  const stone=fixed('#75695f','marble'),brown=fixed('#8b4439','',{roughness:.58})
  function boundary(x,z,w,d,h){
    b(fence,x,(h+.16)/2,z,w,h-.16,d)
    b(trim,x,h+.016,z,w+.022,.032,d+.022)
    b(stone,x,.101,z,w+.016,.132,d+.016)
  }
  const rearBreak=-10.38,sideBreak=8.47
  boundary(west,cz,.17,road-rear,1.44)
  for(const [a,c,h] of [[west,rearBreak,1.42],[rearBreak,east,1.96]])
    boundary((a+c)/2,rear,c-a,.18,h)
  for(const [a,c,h] of [[rear,sideBreak,1.96],[sideBreak,road,1.54]])
    boundary(east,(a+c)/2,.18,c-a,h)
  const [a,c]=gates.drive,[d,e]=gates.walk
  for(const [l,r] of [[west,a],[c,d],[e,east]])boundary((l+r)/2,road,r-l,.18,1.41)
  // Sliding sheet gate is parked along the inside face. The smaller gate is barred.
  for(const x of [a,c,d,e]){
    b(brown,x,.807,road,.096,1.55,.1)
    b(metal,x,1.6,road,.115,.047,.115)
  }
  b(brown,c+1.57,1.628,road-.15,3.14,.058,.063)
  b(brown,c+3.13,.84,road-.15,.055,1.56,.063)
  for(let i=1;i<12;i++)b(brown,d+(e-d)*i/12,.78,road,.02,1.43,.024)
  for(const y of [.1,.38,.78,1.17,1.48])b(brown,(d+e)/2,y,road,e-d,.034,.042)
  // Narrow grey paver court, with a low return and a stone-lined pit outside.
  b(pavers,-9.06,.045,-.25,5.12,.078,11.92)
  b(fence,-11.62,.322,-.25,.13,.57,11.92)
  b(fence,-9.06,.322,-6.21,5.24,.57,.13)
  b(trim,-11.62,.62,-.25,.15,.03,11.94)
  b(trim,-9.06,.62,-6.21,5.25,.03,.15)
  b('#302e2b',-12.42,.052,-.83,1.47,.044,1.68)
  for(let i=0;i<3;i++)for(const sign of [-1,1]){
    b(stone,-12.42+sign*.745,.083+i*.07,-.83,.14,.067,1.76,.75+rand()*.22)
    b(stone,-12.42,.083+i*.07,-.83+sign*.815,1.35,.067,.14,.78+rand()*.22)
  }
  // Detached bathroom facing down the paved court, with veined cladding and black stone reveals.
  const x=-8.33,z=-3.09,edge=fixed('#2e3036','marble'),clad=fixed('#efefed','marble')
  b(wall,x,1.398,z-1.18,1.98,2.63,2.36)
  b(clad,x,1.38,z+.011,1.985,2.59,.036)
  b(clad,x-.999,1.38,z-1.18,.028,2.59,2.38)
  b(edge,x,1.19,z+.062,1.06,2.22,.098)
  b(door,x,1.15,z+.115,.87,2.044,.032,.71)
  for(let i=0;i<6;i++)b(door,x, .325+i*.332,z+.14,.845,.316,.021,.79)
  pole(metal,[x-.315,1,z+.19],[x-.315,1.33,z+.19],.019)
  b(edge,x,.114,z+.14,1.10,.065,.34)
  b(trim,x,2.74,z-1.09,2.19,.155,2.64)
  b('#bfb9ae',x,2.824,z-1.15,1.93,.022,2.34)
  for(const t of [-1,1]){
    b(trim,x+t*.99,2.924,z-1.15,.106,.23,2.44)
    b(trim,x,2.924,z-1.15+t*1.177,1.89,.23,.086)
  }
  b(metal,x-.808,2.556,z+.063,.14,.135,.134)
  b(bulbs,x-.808,2.552,z+.14,.104,.102,.035)
  b(metal,x-1.02,2.18,z-1.81,.034,.41,.47)
  for(let j=0;j<4;j++)b(trim,x-1.05,2.04+j*.088,z-1.81,.067,.028,.5)
  shade(x,.087,z-.88,3.88,4.69,.67)
  shade(-7.11,.087,.33,3.3,3.5,.46)
  // Existing sapling in the forecourt.
  pole('#806245',[5.23,.035,11.18],[5.29,2.81,11.26],.047,.017)
  for(let j=0;j<29;j++){
    const a=j*2.4,r=rand()*.35
    k.add(new T.IcosahedronGeometry(.13+rand()*.11,0),j%3?'#779343':'#506d34',
      5.29+Math.cos(a)*r,2.1+j*.033,11.26+Math.sin(a)*r)
  }
  shade(5.23,.038,11.18,1.9,1.9,.41)
}
