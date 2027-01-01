import {test} from 'node:test'
import assert from 'node:assert/strict'
import catalogue from '../src/asian-paints.json' with {type:'json'}
import {findShade,shadeSuggestions,colorChange} from '../src/shades.js'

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
