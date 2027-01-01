import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {existsSync} from 'node:fs'
import {exteriorViews} from '../src/layout.js'
import {exterior} from '../src/exterior.js'

const house=exterior()
house.group.updateMatrixWorld()
function first(origin,direction){
  const ray=new Raycaster(new Vector3(...origin),new Vector3(...direction).normalize())
  return ray.intersectObject(house.group,true).find(hit=>!hit.object.material.transparent)
}

test('All exterior presets have photographs and start in open space',()=>{
  for(const [name,key,eye,target] of exteriorViews){
    const time=key.startsWith('12.')?key:'11.04.'+key
    assert.ok(existsSync('WhatsApp Image 2027-01-01 at '+time+'.jpeg'),key)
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
  assert.equal(gate(3.4).object.material.name,'Doors')
  assert.ok(gate(4.1).point.x>5)
  assert.ok(first([1.63,5.45,0],[0,0,-1]).point.z < -2.5)
  assert.ok(first([.97,5.45,0],[0,0,-1]).point.z > -2)
})
test('Roof landing has a break in the parapet aligned with the stair flight',()=>{
  const across=z=>first([-1,8.15,z],[1,0,0])
  assert.ok(across(-4.87).point.x>5)
  assert.ok(across(-3.96).point.x<0)
})
test('The compound wall steps down and the garden leaves both gates open',()=>{
  for(const x of [-11,-3.62]){
    assert.ok(first([x,.94,13],[0,0,-1]).distance>4)
    assert.ok(first([x,1,11],[0,-1,0]).point.y<.05)
  }
  for(const x of [-6,2])assert.equal(first([x,.94,13],[0,0,-1]).object.material.name,'Boundary & pillars')
  const coping=x=>first([x,3,-7.37],[0,-1,0]).point.y
  assert.ok(coping(2)-coping(-7)>.4)
})
