import {createElement, House,Armchair, Pencil,Undo2,Redo2,RotateCcw,Download,ChevronDown,Image,FileJson,Sun,Sunset,Moon,DoorOpen,PaintRoller,Images,Minus,Plus,Scan,Orbit,Maximize,ChevronsRight,Pipette,X,ChevronLeft,ChevronRight,Check,SwitchCamera} from 'lucide'
import {viewer} from './viewer.js'
import {graniteURL} from './tiles.js'
import {toggleTarget,selectionState,editSelection} from './selection.js'
import {firstPlan} from './extras.js'
const publicSite=import.meta.env.MODE==='public'
import {findShade,shadeSuggestions,colorChange,defaultPaints as defaults,wallSurfaces} from './shades.js'
import {views as indoorViews,exteriorViews,exteriorSections,photoFile,roomLabel,surfaceLabel} from './layout.js'
const views={Exterior:exteriorViews,...indoorViews}
const icons={House,Armchair,Pencil,Undo2,Redo2,RotateCcw,Download,ChevronDown,Image,FileJson,Sun,Sunset,Moon,DoorOpen,PaintRoller,Images,Minus,Plus,Scan,Orbit,Maximize,ChevronsRight,Pipette,X,ChevronLeft,ChevronRight,SwitchCamera}
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
function icon(data){
  const svg=createElement(data)
  svg.classList.add('lucide')
  svg.setAttribute('aria-hidden',true)
  return svg
}
all('[data-icon]').forEach(i=>i.replaceWith(icon(icons[i.dataset.icon])))
all('button[title]').forEach(b=>b.setAttribute('aria-label',b.title))
const palettes={
  'House colors':'FFFFFF EFEFEC E4E4DF DBDDDA C5C6C1 A4A19A 898781 708894 657860 8B6547 524A43 322B29',
  'Warm neutrals':'FAF8F2 F3EFE5 E8DFCE D9CCB7 C6B69F B09A80 A79280 927B68 795F4E 624637 49352D 332B28',
  'Modern greys':'FCFCFA E6E7E5 D6D6D2 C6C9C9 B6BABC A0A6AA 8F9496 737A80 636975 50545C 3E434B 25292D',
  'Earthy tones':'F4E4CE D8BC92 CB9A64 C67851 A65338 753D35 DBDCCA BBC4A4 97A384 748465 536349 384537',
  'Coastal blues':'F5F8F8 D7EBEE ACCEDA 85B0C6 698FA8 485F7E BCDAD2 8DBEB7 579895 366D74 245264 19334D',
  'Soft pastels':'F8E6DD EACAC6 E3AFAD D5BAD3 C1B4D1 A7AECE F9EFBB E9D4AE CAD8B3 B6D6CF BBD8EE 9EB9D5'
}
let paints=defaults(),area='Exterior',surface='Main walls',spinning=false,toastTimer,pending
let project='My House'
const back=[],forward=[]
let chosen=[]
function targets(){
  return chosen.length||multiple.checked?chosen:[{owner:area,surface}]
}
function toggle(item){
  chosen=multiple.checked?toggleTarget(chosen,item,app.members):[item]
  refresh()
  return chosen.includes(item)
}
function updatePaint(change,save){
  return editSelection(paints,targets(),app.members,change,save?remember:null)
}
const setPressed=(button,on)=>button.setAttribute('aria-pressed',String(on))
const room=$('#room'),collection=$('#collection'),picker=$('#picker'),hex=$('#hex')
const shadeInput=$('#shadeCode'),shadeName=$('#shadeName')
const wallsOnly=$('#wallsOnly'),multiple=$('#multiple')
for(const key in palettes)collection.add(new Option(key))
function optionsGroup(label,options){
  const group=document.createElement('optgroup')
  group.label=label
  group.append(...options)
  return group
}
for(const [level,names] of Object.entries({
  'Ground floor':['Living hall','Kitchen','Bedroom 1','Bathroom 1','Bedroom 2','Bathroom 2'],
  'First floor':['Upstairs bedroom']
}))room.append(optionsGroup(level,names.map(key=>new Option(roomLabel(key),key))))
const app=viewer($('#viewer'),(hit,owner)=>{
  if(wallsOnly.checked&&!wallSurfaces.has(hit.surface)){
    toast('Walls only is on. Select a wall to paint.')
    return false
  }
  if(area!==owner){room.value=owner;switchArea(owner)}
  collapse(false)
  const added=toggle(hit)
  $('#studio').scrollTop=0
  return added
},next=>{
  room.value=next;switchArea(next,true)
},()=>{
  showPhoto(false);spin(false)
  document.activeElement?.blur()
})
const view=$('#view'),match=$('#match')
const angleState=new Map()
function extrasMenu(open){
  if(open&&!$('#beds').hidden)plan(false)
  $('#extras').hidden=!open
  $('#extrasButton').setAttribute('aria-expanded',open)
}
const toggles=(parent,items)=>Object.fromEntries(Object.entries(items).map(([key,text])=>{
  const label=document.createElement('label'),input=document.createElement('input')
  input.type='checkbox'
  input.onchange=applyExtras
  label.append(text,input)
  $(parent).append(label)
  return [key,input]
}))
const layers=toggles('#layers',app.layers)
const gateLabels={'Front gate':'Front porch gate','Side gate':'Side porch gate','Terrace door':'Terrace bedroom door'}
const entries=toggles('#entries',Object.fromEntries(app.entries.map(id=>[id,gateLabels[id]||id])))
const active=inputs=>Object.keys(inputs).filter(key=>inputs[key].checked)
function applyExtras(){
  const selection=active(layers)
  app.configure(selection,active(entries))
  setPressed($('#bare'),!selection.length)
  setPressed($('#diagram'),selection.length===firstPlan.length&&firstPlan.every(id=>selection.includes(id)))
  showPhoto(false)
}
function design(ids){
  for(const [id,input] of Object.entries(layers))input.checked=ids.includes(id)
  for(const [id,input] of Object.entries(entries))input.checked=id==='Side gate'
  applyExtras()
}
$('#extrasButton').onclick=()=>extrasMenu($('#extras').hidden)
$('#closeExtras').onclick=()=>extrasMenu(false)
$('#bare').onclick=()=>{garden(false);design([]);chooseView(0)}
$('#diagram').onclick=()=>{design(firstPlan);chooseView(0)}
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#extras,#extrasButton'))extrasMenu(false)
})
design(firstPlan)
function showPhoto(visible){
  match.hidden=!visible
  $('#compare').textContent=visible?'3D view':area==='Exterior'&&view.selectedIndex===0?'Diagram':'Photo'
  setPressed($('#compare'),visible)
}
function chooseView(n){
  extrasMenu(false)
  view.selectedIndex=n
  if(area==='Exterior'){
    const preset=exteriorViews[n], [label,key]=preset
    // Detail cameras show the element being inspected, without changing unrelated layers.
    const focus={'Tulasi Brindavan':'tulasi',Warehouse:'warehouse','Rear access steps':'stairs','Right passage steps':'stairs','Rear passage':'stairs','Front walkway':'walk'}
    if(focus[label])layers[focus[label]].checked=true
    if(['Front facade','Front walkway','Porch details'].includes(label))entries['Front gate'].checked=false
    const closed={'7.33.43 PM (1)':'Front gate','7.33.43 PM':'Side gate','7.33.43 PM (2)':'Driveway gate','7.33.46 PM (1)':'Terrace door'}
    if(closed[key])entries[closed[key]].checked=true
    if(layers.canopy.checked&&exteriorSections['Side courtyard'].includes(preset)){
      layers.canopy.checked=false
      toast('Canopy switched off for this photo view')
    }
    applyExtras()
  }
  showPhoto(false)
  spin(false)
  $('#beds').hidden=true
  $('#aerial').setAttribute('aria-expanded',false)
  app.fit(n)
  $('#walk').hidden=area==='Exterior'&&!app.stairs
  $('#compare').hidden=publicSite||!views[area][n][1]
}
function setDoors(){
  const controls=$('#angles')
  controls.replaceChildren()
  for(const door of app.leaves){
    const label=document.createElement('label')
    label.innerHTML='<span>'+door.label+'</span><input type="range" min="0" max="'+(area==='Living hall'?112:90)+'"><output></output>'
    const slider=label.querySelector('input')
    slider.value=angleState.get(door)??Math.abs(door.degrees)
    slider.oninput=()=>{
      const value=Number(slider.value)
      label.querySelector('output').value=value+'°'
      door.setAngle(door.degrees<0?-value:value)
      angleState.set(door,value)
      app.mark()
    }
    slider.oninput()
    controls.append(label)
  }
}

function toast(message){
  $('#toast').textContent=message;$('#toast').hidden=false
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,2200)
}
function remember(){
  back.push(structuredClone(paints));if(back.length>100)back.shift()
  forward.length=0
}
function restore(src,dst){
  if(!src.length)return
  dst.push(paints);paints=src.pop();refresh()
}
function edit(field,value,save=true){
  if(field==='hex')return setColor(value,undefined,save)
  updatePaint(old=>old[field]===value?old:{...old,[field]:value},save)
  refresh()
}
function setColor(value,shade,save=true){
  const changed=updatePaint(old=>colorChange(old,value,shade),save)
  showPhoto(false)
  refresh()
  return changed
}
function suggestCodes(prefix){
  $('#shadeList').replaceChildren(...shadeSuggestions(prefix).map(({name,code})=>new Option(name,code)))
}
function readCode(commit=false){
  const key=shadeInput.value.trim().toUpperCase()
  const match=findShade(key)
  if(match){
    setColor(match.hex,match)
    return
  }
  suggestCodes(key)
  const invalid=key.length>=4||commit&&key.length>0
  shadeInput.setAttribute('aria-invalid',String(invalid))
  shadeName.textContent=invalid?'Unknown code. Paint unchanged.':'Enter a 4-character code'
}
shadeInput.onfocus=()=>{shadeInput.select();suggestCodes('')}
shadeInput.oninput=()=>readCode()
shadeInput.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();readCode(true);if(findShade(shadeInput.value))shadeInput.blur()}
  if(e.key==='Escape'){refresh();shadeInput.blur()}
}
shadeInput.onblur=()=>{if(!shadeInput.value.trim())refresh()}
function refresh(){
  pending=false
  const element=chosen.at(-1),multi=multiple.checked,items=targets()
  const {state,mixed,mixedShade,mixedFinish}=selectionState(paints,items,app.members)
  $('#paintHint').textContent=multi?'Tap parts or surface groups to add or remove them. Choose one colour for the selection.':wallsOnly.checked?'Select a wall to paint it. Other finishes are protected.':'Click a part of the house to paint it individually.'
  $('#selection').hidden=!chosen.length
  $('#paintHint').hidden=$('#surfaces').hidden=!!element&&!multi
  $('.colors').inert=multi&&!chosen.length
  $('#selectedItems').hidden=!multi
  $('#selectedItems').replaceChildren()
  if(element){
    $('#elementName').textContent=multi?chosen.length+' selected'+(mixed?' · Mixed colours':''):surfaceLabel(area,element.label)
    $('#selection .chip').style.setProperty('--color',mixed?'linear-gradient(135deg,#ddd 50%,#666 50%)':state.hex)
    $('#clearElement').hidden=multi
    $('#leaveElement').textContent=multi?'Clear selection':'All surfaces'
    $('#clearElement').disabled=!paints[element.owner].elements?.[element.key]
    if(multi)for(const [index,item] of chosen.entries()){
      const button=document.createElement('button')
      const label=surfaceLabel(item.owner,item.label||item.surface)
      button.textContent=(item.owner!==area?roomLabel(item.owner)+' · ':'')+label+(item.key&&item.key!==item.label?' '+(index+1):'')+' ×'
      button.onclick=()=>toggle(item)
      $('#selectedItems').append(button)
    }
  }
  shadeInput.value=mixedShade?'':state?.asianPaints?.code??''
  shadeInput.removeAttribute('aria-invalid')
  shadeName.textContent=!state?'Select an area first':mixedShade?'Multiple colours':state.asianPaints?.name??'Enter a 4-character code'
  all('#surfaces button').forEach(b=>{
    b.hidden=wallsOnly.checked&&!wallSurfaces.has(b.dataset.name)
    const group={owner:area,surface:b.dataset.name}
    const summary=selectionState(paints,[group],app.members),paint=summary.state
    b.style.setProperty('--color',summary.mixed?'linear-gradient(135deg,#ddd 50%,#666 50%)':paint.hex)
    b.querySelector('.code').textContent=summary.mixed?'Mixed':summary.mixedShade?paint.hex:paint.asianPaints?.code??paint.hex
    b.title=summary.mixed?'Multiple colours':!summary.mixedShade&&paint.asianPaints?paint.asianPaints.name+' · '+paint.hex:paint.hex
    setPressed(b,items.some(e=>!e.key&&e.owner===area&&e.surface===b.dataset.name))
  })
  all('#swatches button').forEach(b=>setPressed(b,!mixed&&state?.hex===b.title))
  $('#custom').style.setProperty('--color',mixed?'linear-gradient(135deg,#ddd 50%,#666 50%)':state?.hex??'transparent')
  picker.value=state?.hex??'#ffffff'
  hex.value=mixed?'':state?.hex??''
  hex.placeholder=mixed?'Mixed colours':''
  all('#finish button').forEach(b=>setPressed(b,!mixedFinish&&b.textContent===state?.finish))
  $('#undo').disabled=!back.length;$('#redo').disabled=!forward.length
  $('#angles').hidden=multi||(element?element.surface:surface)!=='Doors'||!app.leaves.length
  app.paint(paints,$('#exact').checked?items:[],multi?chosen:[])
}
function swatches(){
  $('#swatches').replaceChildren()
  for(const code of palettes[collection.value].split(' ')){
    const b=document.createElement('button')
    b.title='#'+code;b.setAttribute('aria-label',b.title)
    b.style.setProperty('--color',b.title)
    if(parseInt(code.slice(2,4),16)<130)b.style.color='#fff'
    b.append(icon(Check));b.onclick=()=>edit('hex',b.title)
    $('#swatches').append(b)
  }
  refresh()
}
function spin(v){
  app.spin(spinning=v);setPressed($('#spin'),v)
}
function switchArea(name,walking=false){
  if(!multiple.checked)chosen=[]
  extrasMenu(false)
  $('#beds').hidden=true
  $('#aerial').setAttribute('aria-expanded',false)
  if(name!==area){area=name;spin(false);if(!walking)app.change(name)}
  showPhoto(false)
  $('#views').hidden=false
  const outside=area==='Exterior'
  const sections=outside?exteriorSections:{[roomLabel(area)]:views[area]}
  view.replaceChildren(...Object.entries(sections).map(([heading,list])=>
    optionsGroup(heading,list.map(([label])=>new Option(label)))))
  view.setAttribute('aria-label',roomLabel(area)+' viewpoint')
  $('#surfaceHeading').textContent=roomLabel(area)+' · Paint surfaces'
  if(!walking)chooseView(0)
  else $('#compare').hidden=publicSite||!views[area][0][1]
  setDoors()
  $('main').classList.toggle('inside',!outside)
  setPressed($('#outdoor'),outside);setPressed($('#indoor'),!outside)
  $('#rooms').hidden=outside
  $('#walk').hidden=outside
  surface=Object.keys(paints[area])[0]
  $('#surfaces').replaceChildren()
  for(const key in paints[area]){
    if(key==='elements')continue
    const b=document.createElement('button')
    b.dataset.name=key
    b.innerHTML='<span class="chip"></span>'+surfaceLabel(area,key)+'<span class="code"></span>'
    b.onclick=()=>{
      if(multiple.checked)toggle({owner:area,surface:key})
      else{surface=key;chosen=[];refresh()}
    }
    $('#surfaces').append(b)
  }
  $('#studio').scrollTop=0
  refresh()
}
function collapse(value){
  $('main').classList.toggle('closed',value)
  $('#studio').hidden=value;$('#show').hidden=!value
}
switchArea(area);swatches();app.draw()
wallsOnly.onchange=()=>{
  if(wallsOnly.checked){
    chosen=chosen.filter(e=>wallSurfaces.has(e.surface))
    if(!wallSurfaces.has(surface))surface=area==='Exterior'?'Main walls':'Room walls'
  }
  refresh()
}
$('#exact').onchange=refresh
multiple.onchange=()=>{
  if(!multiple.checked){
    const last=chosen.findLast(item=>item.owner===area)
    if(last&&!last.key)surface=last.surface
    chosen=last?.key?[last]:[]
  }
  refresh()
}
$('#leaveElement').onclick=()=>{chosen=[];refresh()}
$('#clearElement').onclick=()=>{
  const element=chosen.at(-1)
  if(!element||!paints[area].elements?.[element.key])return
  remember()
  delete paints[area].elements[element.key]
  refresh()
}
$('#outdoor').onclick=()=>switchArea('Exterior')
$('#indoor').onclick=()=>switchArea(room.value)
room.onchange=()=>{switchArea(room.value);room.blur()}
$('#reverse').onclick=()=>chooseView((app.view+1)%views[area].length)
view.onchange=()=>{chooseView(view.selectedIndex);view.blur()}
$('#compare').onclick=()=>{
  if(!match.hidden){showPhoto(false);return}
  app.fit(app.view)
  spin(false)
  const key=views[area][app.view][1]
  match.src=photoURL(key)
  match.alt=roomLabel(area)+' · '+view.value
  showPhoto(true)
}
document.addEventListener('pointerdown',e=>{
  if(!match.hidden&&!e.target.closest('#views,#match'))showPhoto(false)
},true)
match.onclick=()=>showPhoto(false)
collection.onchange=swatches
$('#mix').onclick=()=>picker.click()
picker.oninput=()=>{
  const continuing=pending
  pending=setColor(picker.value.toUpperCase(),undefined,!continuing)||continuing
}
picker.onchange=()=>pending=false
picker.onclick=()=>pending=false
hex.onkeydown=e=>{
  if(e.key==='Enter')hex.blur()
  if(e.key==='Escape'){refresh();hex.blur()}
}
hex.onchange=()=>{
  let v=hex.value.trim().replace(/^#/,'').toUpperCase()
  if(findShade(v)){setColor(findShade(v).hex,findShade(v));return}
  if(v.length===3)v=v.split('').map(c=>c+c).join('')
  if(/^[\dA-F]{6}$/.test(v))edit('hex','#'+v)
  else{toast('Enter a 3 or 6 digit hex code');refresh()}
}
all('#finish button').forEach(b=>b.onclick=()=>edit('finish',b.textContent))
all('#lighting button').forEach((b,i)=>b.onclick=()=>{
  all('#lighting button').forEach(x=>setPressed(x,x===b))
  $('main').dataset.light=i;app.lighting(i)
})
$('#hide').onclick=()=>collapse(true);$('#show').onclick=()=>collapse(false)
$('#undo').onclick=()=>restore(back,forward)
$('#redo').onclick=()=>restore(forward,back)
$('#reset').onclick=()=>{
  $('#exact').checked=false
  wallsOnly.checked=true
  surface=area==='Exterior'?'Main walls':'Room walls'
  multiple.checked=false
  remember();chosen=[];paints=defaults();refresh()
  for(const door of angleState.keys())door.setAngle(door.degrees)
  angleState.clear();setDoors();app.mark()
  $('#beds').hidden=true
  $('#aerial').setAttribute('aria-expanded',false)
  $('#lighting button').click();spin(false);app.fit(app.view);toast('All paints reset · Undo to restore')
}
$('#plus').onclick=()=>app.zoom(.84)
$('#minus').onclick=()=>app.zoom(1/.84)
function garden(enabled){
  app.garden(enabled)
  setPressed($('#planting'),enabled)
}
function plan(open){
  $('#aerial').setAttribute('aria-expanded',open)
  $('#beds').hidden=!open
  spin(false)
  showPhoto(false)
  if(open){garden(true);app.overhead()}
  else app.fit(app.view)
  $('#walk').hidden=area==='Exterior'&&!app.stairs
}
$('#planting').onclick=()=>{
  if(!$('#beds').hidden)plan(false)
  garden($('#planting').getAttribute('aria-pressed')!=='true')
}
$('#aerial').onclick=()=>plan($('#beds').hidden)
$('#returnView').onclick=()=>plan(false)
$('#fit').onclick=()=>plan(false)
$('#spin').onclick=()=>spin(!spinning)
$('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()}
  catch{toast('Fullscreen unavailable in this browser')}
}
function menu(v){$('#menu').hidden=!v;$('#export').setAttribute('aria-expanded',v)}
$('#export').onclick=()=>menu($('#menu').hidden)
document.addEventListener('click',e=>{if(!e.target.closest('#export'))menu(false)})
function download(url,ext){
  const a=document.createElement('a');a.href=url
  a.download=project.replace(/[^\w-]+/g,'-')+'-'+ext;a.click()
}
$('#shot').onclick=()=>download(app.screenshot(),area+'.png')
$('#json').onclick=()=>{
  const compound={extras:active(layers),closed:active(entries),garden:$('#planting').getAttribute('aria-pressed')==='true'}
  const blob=new Blob([JSON.stringify({project,paints,compound},null,2)],{type:'application/json'})
  const url=URL.createObjectURL(blob);download(url,'paints.json');setTimeout(()=>URL.revokeObjectURL(url),3000)
}
$('#name').onclick=()=>{$('#rename input').value=project;$('#rename').showModal();$('#rename input').select()}
$('#rename form').onsubmit=()=>{$('#name span').textContent=project=$('#rename input').value.trim()||project}
$('#refs').hidden=publicSite
const images=publicSite?{}:import.meta.glob([
  '../references/photos/*.jpeg','../references/plans/Plan.jpg',
  '../references/plans/compound-design-concept.png'
],{eager:true,query:'?inline',import:'default'})
const photos=[
  ['compound-design-concept.png','Compound · First plan'],
  ['4.54.11 PM','First floor · Window and bedroom door'],
  ['7.33.42 PM','Side gate · From veranda'],
  ['7.33.44 PM','Driveway gate · Floral panels'],
  ...Object.entries(indoorViews).flatMap(([name,list])=>list.filter(([,key])=>key?.startsWith('7.33.')).map(([label,key])=>[key,name+' · '+label])),
  ['28 AM (1)','Exterior · Entrances'],['29 AM','Exterior · Rear staircase'],['28 AM (2)','Exterior · Side elevation'],
  ...exteriorViews.filter(([,key],i)=>key?.includes(' PM')&&exteriorViews.findIndex(v=>v[1]===key)===i).map(([label,key])=>[key,'Exterior · '+label]),
  ['4.21.41 PM (1)','Upstairs bedroom · Entry and bathroom'],
  ['26 AM','Living hall · Entry'],['26 AM (1)','Living hall · Media unit'],
  ['25 AM.jpeg','Kitchen · Counter'],['25 AM (1)','Kitchen · Overhead storage'],
  ['27 AM.jpeg','Bedroom 1 · Window seat'],['26 AM (2)','Bedroom 1 · Wardrobe and bath'],
  ['27 AM (2)','Bedroom 2 · Wardrobe'],['27 AM (1)','Bedroom 1 · Desk'],
  ['28 AM.jpeg','Upstairs bedroom'],['Plan.jpg','Floor plan'],
  ...[1,2,3,4].map(i=>['Hall'+i+'.jpeg','Living hall · Construction view '+i]),
  ...[1,2,3,4].map(i=>['K'+i+'.jpeg','Kitchen · Construction view '+i]),
  ...[1,2,3,4,'4.1'].map(i=>['Bed1.'+i+'.jpeg','Bedroom 1 · Construction view '+i]),
  ['b.jpeg','Bedroom 1 · Desk and shelving'],
  ...[1,2,3].map(i=>['Bed2.'+i+'.jpeg','Bedroom 2 · Construction view '+i]),
  ['Z.jpeg','Ground floor · Granite tile texture']
]
function photoURL(key){
  if(key==='Z.jpeg')return graniteURL.href
  return images['../'+photoFile(key)]
}
let index=0
function reference(n){
  index=(n+photos.length)%photos.length
  const [key,label]=photos[index]
  $('#reference').src=photoURL(key)
  $('#reference').alt=label
  $('#gallery p').textContent=label+'  ('+(index+1)+' / '+photos.length+')'
}
$('#refs').onclick=()=>{
  const key=views[area]?.[app.view]?.[1]
  const chosen=key?photos.findIndex(([id])=>photoURL(id)===photoURL(key)):photos.findIndex(([,label])=>label.startsWith(area))
  reference(chosen<0?photos.findIndex(([id])=>id==='Plan.jpg'):chosen)
  $('#gallery').showModal()
}
$('#next').onclick=()=>reference(index+1)
$('#prev').onclick=()=>reference(index-1)
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
document.addEventListener('keydown',e=>{
  if($('#gallery').open){
    if(e.key==='ArrowRight')reference(index+1)
    if(e.key==='ArrowLeft')reference(index-1)
  }
  if(e.key==='Escape'){menu(false);extrasMenu(false)}
  if(e.target.matches('input[type=text],textarea')||$('dialog[open]'))return
  if(e.key==='Escape'&&multiple.checked&&chosen.length)$('#leaveElement').click()
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault();$(e.shiftKey||e.key.toLowerCase()==='y'?'#redo':'#undo').click()
  }
})
