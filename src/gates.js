import * as T from 'three'
import {kit} from './geometry.js'
import {gates,plot} from './compound.js'
import {depthScale} from './stairs.js'
import {front} from './facade.js'

// Hinges and the sliding rail stay put when the compound is reconfigured.
export function fitGates(house){
  const settings={}
  function mount(label,group,position,move,closed=false){
    group.position.set(...position)
    group.name=label
    house.group.add(group)
    settings[label]={closed,set(value){
      this.closed=value
      move(group,value)
    }}
    settings[label].set(closed)
  }
  function pair(label,width,height,location,angle,closed){
    const pivot=new T.Group(),leaves=[]
    pivot.rotation.y=angle
    for(const s of [-1,1]){
      const k=kit(),{box:b,metal,pole}=k
      const m=k.fixed('#82493e','',{roughness:.54,metalness:.18})
      const span=width/2-.012
      for(let i=0;i<9;i++)b(m,-s*(.024+i*(span-.048)/8),height/2,0,.047,height,.038)
      for(const y of [.024,height-.024])b(m,-s*span/2,y,0,span,.048,.048)
      for(const y of [.208,height-.209])b(metal,0,y,0,.072,.096,.057)
      b(metal,-s*(span-.068),height*.53,.032,.036,.107,.025)
      if(s>0){
        const x=-span+.072,y=height*.53
        for(let i=0;i<8;i++)pole('#bea576',[x,y,.056],[x+.086*Math.sin(i*.785),y+.086*Math.cos(i*.785),.056],.01,.003)
        b(metal,-span,height*.53,-.042,.188,.024,.036)
      }
      const {group}=k.finish()
      group.position.x=s*width/2
      pivot.add(group)
      leaves.push([group,s])
    }
    mount(label,pivot,location,(_,shut)=>{
      for(const [leaf,s] of leaves)leaf.rotation.y=shut?0:-s*1.23
    },closed)
  }
  pair('Front gate',1.36,1.373,[front.gate,.747,4.456*depthScale],0,false)
  pair('Side gate',1.84,1.222,[-6.4,.747,.205*depthScale],-Math.PI/2,true)

  const [l,r]=gates.drive
  mount('Driveway gate',slidingGate(r-l),[(l+r)/2,0,plot.road-.248],(g,shut)=>{
    g.position.x=(l+r)/2+(shut?0:r-l+.046)
  })
  mount('Terrace door',bedroomDoor(house.paint.Doors),[1.17,4.139,-1.64*depthScale],(g,shut)=>{
    g.rotation.y=shut?0:1.47
  })
  house.gates=settings
}

function slidingGate(w){
  const k=kit(),{box:b,add}=k
  const red=k.fixed('#904d41','',{roughness:.55,metalness:.23})
  b(red,0,.798,0,w,1.414,.052,.73)
  for(const s of [-1,1]){
    b(red,s*(w/2-.025),.798,0,.057,1.47,.102)
    for(const y of [.102,1.5])b(red,0,y,0,w,.069,.094)
    for(let j=0;j<15;j++)b(red,s*1.664,.18+j*.088,0,.804,.082,.062)
    for(const x of [-1.91,1.91])b(k.metal,x,.079,0,.082,.078,.073)
  }
  // Six framed floral panels between the ribbed steel ends.
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.414
    b(red,x,.835,0,.392,1.234,.075)
    for(const s of [-1,1]){
      b(red,x+.199*s,.835,0,.028,1.28,.091)
      b(red,x,.835+.629*s,0,.394,.036,.091)
    }
    for(let j=0;j<6;j++){
      const y=.37+j*.179,sign=(j+i)%2?1:-1
      const leaf=new T.SphereGeometry(.07,8,5).scale(1,.38,.18).rotateZ(sign*.63)
      for(const side of [-1,1])add(leaf.clone(),'#482d28',x+.076*sign,y,side*.038)
      for(const s of [-1,1]){
        const curl=new T.TorusGeometry(.064,.007,5,15,4.4).rotateZ(sign>0?1.62:-1.5)
        add(curl,'#482d28',x-sign*.056,y+.033,s*.039)
      }
    }
  }
  return k.finish().group
}

function bedroomDoor(door){
  const k=kit(),{box:b,pole,add,metal}=k
  b(door,.445,1.066,0,.89,2.132,.048,.59)
  for(let j=1;j<12;j++)b(door,.89*j/12,1.07,.025,.005,2.12,.005,.22)
  const ivory='#efe5cc'
  const disk=(m,y,r,d)=>add(new T.CylinderGeometry(r,r,.012,32).rotateX(Math.PI/2),m,.431,y,d)
  b(ivory,.431,1.074,.033,.238,1.286,.012)
  for(const y of [.431,1.717])disk(ivory,y,.119,.033)
  for(let i=0;i<5;i++){
    const y=.474+i*.296
    disk('#653627',y,.064,.045)
    disk('#b48650',y,.036,.053)
  }
  b(metal,.802,1.052,.041,.062,.182,.032)
  pole('#b3b2a7',[.802,1.102,.081],[.684,1.102,.081],.017)
  b('#b3b2a7',.785,.858,.052,.216,.032,.035)
  return k.finish().group
}
