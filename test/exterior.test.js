import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {existsSync} from 'node:fs'
import {exteriorViews,photoFile} from '../src/layout.js'
import {stepOnStairs,depthScale} from '../src/stairs.js'
import {gates,plot} from '../src/compound.js'
import {exterior} from '../src/exterior.js'
import {elementPainter} from '../src/elements.js'

const house=exterior()
house.group.updateMatrixWorld()
function first(origin,direction){
  const ray=new Raycaster(new Vector3(...origin),new Vector3(...direction).normalize())
  return ray.intersectObject(house.group,true).find(hit=>!hit.object.material.transparent)
}

test('Exterior cameras start in open space and resolve local photographs when installed',()=>{
  for(const [name,key,eye,target] of exteriorViews){
    if(key&&existsSync('references'))assert.ok(existsSync(photoFile(key)),key)
    assert.ok(!house.blocks.some(b=>eye.every((v,i)=>v>=b[i]&&v<=b[i+3])),name)
    const hit=first(eye,target.map((v,i)=>v-eye[i]))
    assert.ok(hit&&hit.distance>2,name)
  }
})
test('The terrace looks into a deep bay with two narrow windows and a perpendicular doorway',()=>{
  const across=z=>first([-5,5.52,z],[1,0,0])
  assert.ok(across(-3.42).point.x<.8)
  for(const z of [.41,2.08])assert.ok(across(z).point.x>5)
  const gate=z=>first([-5,5.25,z],[1,0,0])
  assert.equal(gate(3.16).object.material.name,'Doors')
  assert.ok(gate(4.1).point.x>5)
  assert.ok(first([1.63,5.45,0],[0,0,-1]).point.z < -2.5)
  assert.ok(first([.97,5.45,0],[0,0,-1]).point.z > -2)
})
test('Roof landing has a break in the parapet aligned with the stair flight',()=>{
  const across=z=>first([-1,8.15,z],[1,0,0])
  assert.ok(across(-4.87).point.x>5)
  assert.ok(across(-3.96).point.x<0)
})
test('The paired fins and recessed front panel meet a projecting ledge',()=>{
  const face=(x,y)=>first([x,y,9],[0,0,-1]).point.z
  for(const x of [1.08,1.43,2.124,3.54]){
    assert.ok(face(x,8.72)>face(.82,8.3))
    assert.ok(face(x,7.52)>face(x,8.72))
  }
  assert.ok(face(3.12,8.152)>face(3.12,8.207))
  assert.ok(face(3.12,8.152)<face(3.54,8.152))
  assert.equal(face(2.53,8.152),face(2.53,8.207))
})
test('Rear elevation keeps the left window and a blank right bay under its shade',()=>{
  const rear=(x,y)=>first([x,y,-9],[0,0,1]).object.material
  assert.notEqual(rear(1.78,2.24),house.paint['Main walls'])
  for(const x of [-3.5,-3.13,-2.73])assert.equal(rear(x,2.24),house.paint['Main walls'])
  assert.equal(rear(-3.13,3.02),house.paint['Trims & borders'])
})
test('The front gate opens to the door and the tower accents can be painted separately',()=>{
  const front=x=>first([x,1.44,9],[0,0,-1])
  assert.equal(front(-2.69).object.material,house.paint.Doors)
  assert.ok(front(-2.69).point.z<3.5)
  const post=front(-3.38).object.material
  assert.notEqual(post,house.paint['Boundary & pillars'])
  assert.equal(post.color.getHexString(),'dbddda')
  assert.equal(front(-3.88).object.material,house.paint['Boundary & pillars'])
  assert.equal(front(1.14).object.material,house.paint['Facade accents'])
  assert.equal(first([2.7,4.9,9],[0,0,-1]).point.z<5.15,true)
  assert.equal(first([2.7,3.45,9],[0,0,-1]).point.z<5.15,true)
})
test('The compound wall steps down and the garden leaves both gates open',()=>{
  for(const [a,b] of Object.values(gates)){
    const x=(a+b)/2
    const hit=first([x,.94,plot.road+1],[0,0,-1])
    if(a===gates.drive[0])assert.ok(hit.distance>10)
    else assert.ok(hit.distance<1.1&&hit.object.material!==house.paint['Boundary & pillars'])
    assert.ok(first([x,1,plot.road-1],[0,-1,0]).point.y<.05)
  }
  for(const x of [-6,2])assert.equal(first([x,.94,plot.road+1],[0,0,-1]).object.material.name,'Boundary & pillars')
  const coping=x=>first([x,3,-7.37],[0,-1,0]).point.y
  assert.ok(coping(2)-coping(-14)>.4)
})
test('The detached bathroom opens onto the paved side of the low wall',()=>{
  const hit=first([-8.33,1.32,3],[0,0,-1])
  assert.equal(hit.object.material.name,'Doors')
  assert.ok(Math.abs(hit.point.z+3)<.15)
  const down=x=>first([x,2,2.3],[0,-1,0]).point.y
  assert.ok(down(-11.62)>down(-9)&&down(-9)>down(-12.8))
})
test('Walk down both flights and return without hitting ceilings or crossing a wall',()=>{
  const p={x:.18,y:5.63,z:2.87*depthScale}
  const route=[[4.8,p.z],[4.8,3.73*depthScale],[-1.16,3.73*depthScale]]
  for(const [x,z] of [...route,route[1],route[0],[.18,2.87*depthScale]]){
    const dx=(x-p.x)/60,dz=(z-p.z)/60
    for(let i=0;i<60;i++){
      const prev=p.y
      stepOnStairs(p,dx,dz)
      assert.ok(Math.abs(prev-p.y)<.08)
      assert.ok(!house.blocks.some(([a,b,c,d,e,f])=>p.x>a&&p.x<d&&p.y>b&&p.y<e&&p.z>c&&p.z<f))
    }
    assert.ok(Math.hypot(x-p.x,z-p.z)<.001)
    if(x<0)assert.ok(Math.abs(p.y-2.23)<.001)
  }
  assert.ok(Math.abs(p.y-5.63)<.001)
})

test('Individual paint survives re-selection and resets without altering shared materials',()=>{
  const painter=elementPainter()
  house.group.name='Exterior'
  painter.register(house.group)
  const at=(x,y)=>first([x,y,12],[0,0,-1])
  const element=hit=>painter.pick([hit])
  const color=hit=>{
    const m=hit.object.material
    return (Array.isArray(m)?m[hit.face.materialIndex]:m).color.getHexString()
  }
  const stair=element(at(-2.55,.41)),panel=element(at(1.14,1.44))
  assert.equal(stair.label,'Front stairs')
  assert.equal(panel.label,'Grooved panel')
  const original=color(at(-2.55,.41))
  const tint={hex:'#bb5588',finish:'Satin'}
  painter.paint({Exterior:{elements:{[stair.key]:tint,[panel.key]:tint}}})
  assert.equal(color(at(-2.55,.41)),'bb5588')
  assert.equal(color(at(-2.55,.08)),'bb5588')
  assert.equal(element(at(-2.55,.41)),stair)
  assert.equal(color(at(1.14,1.44)),'bb5588')
  assert.equal(color(at(3.499,4.8)),house.paint['Facade accents'].color.getHexString())
  assert.notEqual(color(at(-4.18,2.7)),'bb5588')
  painter.paint({Exterior:{}})
  assert.equal(color(at(-2.55,.41)),original)
  assert.equal(at(1.14,1.44).object.material,house.paint['Facade accents'])
})
