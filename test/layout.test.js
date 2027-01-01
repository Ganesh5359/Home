import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rooms,views,openings} from '../src/layout.js'
import {interior} from '../src/rooms.js'
import {walkSpace,roomAt} from '../src/walk.js'
import {existsSync} from 'node:fs'

const models=Object.keys(rooms).map(name=>{
  const room=interior(name)
  room.group.name=name
  return room
})
const ground=models.filter(m=>!m.group.name.startsWith('Up'))
const space=walkSpace(ground)
const upstairs=walkSpace(models.filter(m=>m.group.name.startsWith('Up')))

test('Camera presets start in free space and use existing photographs',()=>{
  for(const [name,list] of Object.entries(views)){
    const [,,cx,cz]=rooms[name],sign=name==='Kitchen'?-1:1
    for(const [label,photo,x,,z] of list){
      const w=name.startsWith('Up')?upstairs:space
      assert.ok(w.free(cx+x*sign,cz+z*sign),name+' · '+label)
      if(photo){
        const file=(/^\d/.test(photo)?'WhatsApp Image 2027-01-01 at 11.04.':'')+photo+'.jpeg'
        assert.ok(existsSync(file),file)
      }
    }
  }
})
test('Openings fit the walls',()=>{
  for(const [name,[w,d]] of Object.entries(rooms)){
    for(const op of openings(name)){
      const span=Math.abs(op.side)===1?d:w
      assert.ok(Math.abs(op.u)+op.width/2<=span/2+.0001,name)
    }
  }
})
test('Walk from the hall through every ground floor opening, in both directions',()=>{
  const p={x:0,z:-.7}
  let room='Living hall'
  const visit=(x,z,expected)=>{
    space.move(p,x-p.x,z-p.z)
    assert.ok(Math.hypot(p.x-x,p.z-z)<.001,'Blocked heading to '+expected+' at '+JSON.stringify(p))
    room=roomAt(p.x,p.z,room);assert.equal(room,expected)
  }
  const waypoints=[[-3.5,-.7,'Kitchen'],[-1.65,-.7,'Living hall'],[-1.65,-2.72,'Living hall'],
    [-3.68,-2.72,'Bedroom 1'],[-3.68,-5.39,'Bedroom 1'],[-1.96,-5.39,'Bathroom 1'],
    [-3.68,-5.39,'Bedroom 1'],[-3.68,-2.72,'Bedroom 1'],[-1.65,-2.72,'Living hall'],
    [.22,-2.72,'Bedroom 2'],[.22,-3.92,'Bedroom 2'],[-1.46,-3.92,'Bathroom 2']]
  for(const point of [...waypoints,...waypoints.reverse()])visit(...point)
})
test('A shut bedroom door blocks walking until reopened',()=>{
  const door=ground.find(m=>m.group.name==='Bedroom 1').leaves.find(d=>d.label==='Entry')
  const p={x:-1.66,z:-2.72}
  door.setAngle(0)
  space.move(p,-1.8,0)
  assert.ok(p.x>-2.46)
  door.setAngle(90)
  space.move(p,-1.8,0)
  assert.ok(p.x<-2.46)
})
