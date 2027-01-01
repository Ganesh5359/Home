import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3,Box3} from 'three'
import {exterior} from '../src/exterior.js'
import {firstPlan} from '../src/extras.js'
import {exteriorViews} from '../src/layout.js'
import {plot,gates} from '../src/compound.js'
import {front} from '../src/facade.js'

const {group,extras,gates:entries,garden}=exterior()
function select(ids){
  for(const [id,part] of Object.entries(extras))part.visible=ids.includes(id)
  group.updateMatrixWorld()
}
function hit(x,y,z,dir=[0,-1,0]){
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(...dir))
  return ray.intersectObject(group,true).find(h=>!h.object.material.transparent)
}
function onLayer(id,x,z,y=10){
  return hit(x,y,z).object.parent===extras[id]
}

test('First plan connects both gates and keeps the open yard and stone pit clear',()=>{
  select(firstPlan)
  const center=key=>(gates[key][0]+gates[key][1])/2
  assert.ok(onLayer('drive',center('drive'),plot.road-.45))
  assert.ok(onLayer('drive',center('drive'),-4))
  assert.ok(onLayer('warehouse',-16,-2))
  assert.ok(onLayer('loading',-16,4))
  assert.ok(onLayer('walk',center('walk'),plot.road-.45))
  assert.ok(onLayer('walk',front.gate,8.53))
  assert.ok(onLayer('cement',front.gate,7.68))
  assert.ok(hit(-10,1,14).point.y<.04)
  assert.ok(hit(-12.42,1,-.83).point.y<.08)
  assert.ok(!extras.canopy.visible&&!extras.tulasi.visible)
  select([])
  for(const x of [center('drive'),center('walk'),-16])assert.ok(hit(x,10,17).point.y<.04)
  assert.ok(hit(-16,10,-2).point.y<.04)
})

test('The pedestrian gate and both path edges line up with the porch, including with planting',()=>{
  select(firstPlan)
  const [left,right]=gates.walk
  assert.ok(Math.abs((left+right)/2-front.gate)<1e-6)
  assert.equal(extras.walk.rotation.y,0)
  const path=new Box3().setFromObject(extras.walk)
  assert.ok(Math.abs(path.getCenter(new Vector3()).x-front.gate)<1e-6)
  garden.visible=true
  group.updateMatrixWorld()
  for(const z of [8.58,12,16,20,22.9,23.88]){
    for(const dx of [-.615,0,.615])assert.ok(onLayer('walk',front.gate+dx,z))
  }
  garden.visible=false
})

test('Right landing, solid cheek and concrete apron meet the boundary without a soil gap',()=>{
  select(firstPlan)
  // The granite plinth overhangs the wall and ends at x = 5.67.
  for(const x of [5.61,5.66])assert.ok(hit(x,1,4.4).point.y>.6)
  for(const x of [5.68,6.2,6.68,7.08,plot.east-.12]){
    assert.ok(onLayer('stairs',x,4.4,1))
    assert.ok(onLayer('stairs',x,5.67,1))
    assert.ok(onLayer('cement',x,5.76,1))
    if(x>6.65)assert.ok(hit(x,1,5.5).point.y>.6)
  }
  assert.ok(hit(6.2,1,5.5).point.y<hit(6.2,1,4.7).point.y)
})

test('Raised rear passage connects both returns at one uninterrupted level',()=>{
  select(firstPlan)
  for(const x of [-11.52,-8,-6.51,-6.49,-2,2,5.59,5.61,7.38]){
    for(const z of [-7.25,-6.72,-6.31]){
      const surface=hit(x,1,z)
      assert.equal(surface.object.parent.name,extras.stairs.name)
      assert.ok(Math.abs(surface.point.y-.622)<.001)
    }
  }
  for(const z of [-6.1,-5.98,-5.97,-5.84,-5.79])assert.ok(onLayer('stairs',6.46,z,1))
})

test('Optional puja platform leaves a clear walking line and canopy clears the bathroom',()=>{
  select(Object.keys(extras))
  assert.ok(onLayer('tulasi',-4.35,9.61))
  for(let z=7.5;z<plot.road-.3;z+=.25){
    for(const dx of [-.6,0,.6])assert.ok(hit(front.gate+dx,2.4,z).point.y<.15)
  }
  const roof=new Raycaster(new Vector3(-8.33,10,-4.27),new Vector3(0,-1,0))
  assert.ok(roof.intersectObject(extras.canopy,true)[0].point.y>3.45)
  const bathroom=hit(-8.33,3.2,-4.27)
  assert.ok(bathroom.point.y>2.7&&bathroom.point.y<3.12)
  assert.ok(onLayer('stairs',-12.3,-6.78))
  assert.ok(onLayer('stairs',6.2,5.31))
})

test('Photo cameras stay outside the warehouse even with the garden and steps enabled',()=>{
  select(Object.keys(extras))
  garden.visible=true
  const bounds=new Box3().setFromObject(extras.warehouse)
  for(const [name,,eye] of exteriorViews)assert.ok(!bounds.containsPoint(new Vector3(...eye)),name)
  garden.visible=false
})

test('Closing and reopening gates and upstairs door moves the corresponding leaf',()=>{
  select([])
  for(const [name,x,y,z] of [['Driveway gate',-22.4,1,25],['Front gate',-2.57,1.42,7],['Terrace door',1.61,5.22,0]]){
    const entry=entries[name]
    entry.set(true);group.updateMatrixWorld()
    const closed=hit(x,y,z,[0,0,-1]).distance
    entry.set(false);group.updateMatrixWorld()
    assert.ok(hit(x,y,z,[0,0,-1]).distance>closed+.35,name)
  }
})
