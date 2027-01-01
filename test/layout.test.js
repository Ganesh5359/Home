import {test} from 'node:test'
import {Raycaster,Vector3} from 'three'
import assert from 'node:assert/strict'
import {rooms,views,openings,photoFile} from '../src/layout.js'
import {interior} from '../src/rooms.js'
import {granite} from '../src/tiles.js'
import {elementPainter} from '../src/elements.js'
import {defaultPaints} from '../src/shades.js'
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
test('The veranda does not obscure any level of the paintable living hall ceiling',()=>{
  const room=models.find(m=>m.group.name==='Living hall')
  room.group.updateMatrixWorld()
  for(const [x,z,drop] of [[.3,0,.066],[1,0,0],[1.55,.4,.073],[1.48,-1.27,.073],[.5,1.82,.143]]){
    const hit=new Raycaster(new Vector3(x,2,z),new Vector3(0,1,0)).intersectObject(room.group,true)[0]
    assert.equal(hit.object.material.name,'Ceiling')
    assert.ok(Math.abs(hit.point.y-(3.16-drop))<.001)
  }
})
test('The side hall window has a grille and an open sightline to the courtyard',()=>{
  const room=models.find(m=>m.group.name==='Living hall')
  room.group.updateMatrixWorld()
  const rayAt=x=>new Raycaster(new Vector3(x,1.56,1),new Vector3(0,0,1),0,2).intersectObject(room.group,true)[0]
  assert.ok(rayAt(-1.45+.32*1.18).distance<1)
  assert.equal(rayAt(-1.45+.078),undefined)
})

test('Independent room wall selections include the plaster around windows and leave fittings alone',()=>{
  const painter=elementPainter(),colors=defaultPaints()
  const model=interior('Bedroom 1')
  model.group.name='Bedroom 1'
  painter.register(model.group)
  const walls=new Set(),others=new Map()
  for(const mesh of model.group.children){
    if(!mesh.userData.parts)continue
    if([model.paint['Room walls'],model.paint['Accent wall']].includes(mesh.material)){
      for(const range of mesh.userData.parts)walls.add(range.element)
    }else others.set(mesh,[mesh.material,mesh.material.color.getHex()])
  }
  assert.deepEqual([...walls].sort(),['Wall 1','Wall 2','Wall 3','Wall 4'])
  const state={hex:'#345678',finish:'Matte'}
  colors['Bedroom 1'].elements={'Wall 1':state,'Wall 2':state}
  painter.paint(colors)
  for(const [mesh,[original,tint]] of others){
    assert.equal(mesh.material,original)
    assert.equal(mesh.material.color.getHex(),tint)
  }
})
test('The ground-floor living spaces use the full granite sample without a grey tint',()=>{
  for(const model of models){
    const floor=model.group.children.find(c=>c.material?.map===granite)
    const name=model.group.name
    if(name.startsWith('Up')||name.startsWith('Bath')){
      assert.ok(!floor,name)
    }else{
      assert.ok(floor,name)
      assert.equal(floor.material.color.getHex(),0xffffff)
      assert.deepEqual(floor.material.map.repeat.toArray(),[1,1])
    }
  }
})

test('Camera presets start in free space and resolve local photographs when installed',()=>{
  for(const [name,list] of Object.entries(views)){
    const [,,cx,cz]=rooms[name],sign=name==='Kitchen'?-1:1
    for(const [label,photo,x,,z] of list){
      const w=name.startsWith('Up')?upstairs:space
      assert.ok(w.free(cx+x*sign,cz+z*sign),name+' · '+label)
      if(photo && (photo==='Z.jpeg'||existsSync('references'))){
        const file=photoFile(photo)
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
