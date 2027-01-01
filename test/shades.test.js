import {test} from 'node:test'
import assert from 'node:assert/strict'
import catalogue from '../src/asian-paints.json' with {type:'json'}
import {findShade,shadeSuggestions,colorChange,defaultPaints,wallSurfaces} from '../src/shades.js'
import {rooms} from '../src/layout.js'
import {applyPaint} from '../src/elements.js'
import {MeshStandardMaterial,Texture} from 'three'

test('Only walls start and reset to pure white, with all existing finishes retained',()=>{
  const data=defaultPaints()
  assert.deepEqual(Object.keys(data),['Exterior',...Object.keys(rooms)])
  for(const surfaces of Object.values(data)){
    for(const [key,paint] of Object.entries(surfaces))assert.equal(paint.hex==='#FFFFFF',wallSurfaces.has(key))
  }
  assert.equal(data.Exterior.Doors.hex,'#8B6547')
  assert.equal(data.Exterior['Window frames'].hex,'#322B29')
  assert.equal(data['Bedroom 2'].Ceiling.hex,'#F5F5F2')
  assert.equal(data['Bedroom 1']['Trim & baseboards'].hex,'#322B29')
  data['Bedroom 1']['Room walls'].hex='#123456'
  assert.equal(data['Bedroom 2']['Room walls'].hex,'#FFFFFF')
  assert.equal(defaultPaints()['Bedroom 1']['Room walls'].hex,'#FFFFFF')
})

test('Repainting replaces the pigment of a photo texture and removes emission',()=>{
  const m=new MeshStandardMaterial({map:new Texture(),emissive:0x112255,color:0xcc8822})
  applyPaint(m,{hex:'#DE0066',finish:'Satin'})
  applyPaint(m,{hex:'#3388CC',finish:'Matte'})
  assert.equal(m.color.getHex(),0x3388cc)
  assert.equal(m.emissive.getHex(),0)
  assert.equal(m.map,null)
  m.map=new Texture()
  m.map.userData.neutralGrain=true
  const grain=m.map
  applyPaint(m,{hex:'#FFFFFF',finish:'Matte'})
  assert.equal(m.map,grain)
})

test('All catalogue entries can be looked up by their complete four-character code',()=>{
  assert.equal(catalogue.length,2200)
  assert.equal(new Set(catalogue.map(([code])=>code)).size,catalogue.length)
  for(const [code,name,hex] of catalogue){
    assert.match(code,/^[A-Z0-9]{4}$/)
    assert.match(hex,/^#[0-9A-F]{6}$/)
    assert.deepEqual(findShade(code),{code,name,hex})
  }
})
test('Codes preserve leading zeros and accept lower case, but never guess a shade',()=>{
  assert.deepEqual(findShade(' l124 '),{code:'L124',name:'Pure Ivory',hex:'#F3EEDD'})
  assert.equal(findShade('0950').name,'Old Lace')
  assert.equal(findShade('8482').hex,'#D5CDB6')
  assert.equal(findShade('950'),undefined)
  assert.equal(findShade('ZZZZ'),undefined)
  assert.ok(shadeSuggestions('l12').every(s=>s.code.startsWith('L12')))
})
test('Shade edits preserve the finish, export the code, and clear it on custom color changes',()=>{
  const old={hex:'#FFFFFF',finish:'Satin'},shade=findShade('L124')
  const changed=colorChange(old,shade.hex,shade)
  assert.deepEqual(JSON.parse(JSON.stringify(changed)),{
    hex:'#F3EEDD',finish:'Satin',asianPaints:{code:'L124',name:'Pure Ivory'}
  })
  assert.equal(colorChange(changed,shade.hex,shade),changed)
  assert.deepEqual(colorChange(changed,'#C0FFEE'),{hex:'#C0FFEE',finish:'Satin'})
  assert.deepEqual(old,{hex:'#FFFFFF',finish:'Satin'})
})
