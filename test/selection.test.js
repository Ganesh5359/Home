import {test} from 'node:test'
import assert from 'node:assert/strict'
import {toggleTarget,editSelection,selectionState,paintOf} from '../src/selection.js'
import {defaultPaints,colorChange,findShade} from '../src/shades.js'
import {elementPainter} from '../src/elements.js'
import {interior} from '../src/rooms.js'

const first={owner:'Bedroom 1',surface:'Room walls'}
const second={owner:'Bedroom 2',surface:'Room walls'}
const painter=elementPainter()
for(const {owner} of [first,second]){
  const model=interior(owner)
  model.group.name=owner
  painter.register(model.group)
}
const {members}=painter
const recolour=code=>state=>colorChange(state,findShade(code).hex,findShade(code))
const satin=state=>({...state,finish:'Satin'})

test('Selecting a group replaces its members and leaves the other room alone',()=>{
  const [a,b]=members(first),[other]=members(second)
  assert.ok(a&&b&&other)
  const chosen=toggleTarget([a,other,b],first,members)
  assert.deepEqual(chosen,[other,first])
  assert.deepEqual(toggleTarget(chosen,{...first},members),[other])
  assert.deepEqual(toggleTarget([a,other],{...a},members),[other])
})

test('Tapping a selected group member excludes just that wall from a batch',()=>{
  const paints=defaultPaints(),[excluded]=members(first)
  const chosen=toggleTarget([first,second],excluded,members)
  assert.equal(chosen.length,members(first).length)
  const undo=[]
  editSelection(paints,chosen,members,recolour('8773'),()=>undo.push(structuredClone(paints)))
  assert.equal(undo.length,1)
  assert.deepEqual(undo[0],defaultPaints())
  assert.equal(paintOf(paints,excluded).hex,'#FFFFFF')
  for(const part of [...members(first).slice(1),...members(second)])
    assert.equal(paintOf(paints,part).asianPaints.code,'8773')
  assert.equal(selectionState(paints,[first],members).mixed,true)
  assert.equal(selectionState(paints,chosen,members).mixed,false)
})

test('A group edit covers a previous override even when its base is already that colour',()=>{
  const paints=defaultPaints(),[wall]=members(first)
  editSelection(paints,[first],members,recolour('8773'))
  editSelection(paints,[wall],members,recolour('8346'))
  editSelection(paints,[wall],members,satin)
  assert.ok(editSelection(paints,[first],members,recolour('8773')))
  assert.equal(paintOf(paints,wall).finish,'Satin')
  assert.equal(paintOf(paints,wall).asianPaints.code,'8773')
  assert.equal(selectionState(paints,[first],members).mixedFinish,true)
  editSelection(paints,[first],members,satin)
  assert.equal(selectionState(paints,[first],members).mixedFinish,false)
  assert.equal(paintOf(paints,wall).asianPaints.code,'8773')
  assert.equal(paints[second.owner][second.surface].hex,'#FFFFFF')
})

test('An empty selection or repeated colour does not consume an undo step',()=>{
  const paints=defaultPaints()
  const fail=()=>assert.fail('unexpected undo step')
  assert.equal(editSelection(paints,[],members,recolour('8773'),fail),false)
  assert.equal(selectionState(paints,[],members).state,undefined)
  editSelection(paints,[first,second],members,recolour('8773'))
  assert.equal(editSelection(paints,[first,second],members,recolour('8773'),fail),false)
})
