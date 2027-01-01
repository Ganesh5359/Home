// Screen swatches from https://www.asianpaints.com/decorpro/shades/colour-catalogues.html
// Store codes as strings so a shade such as 0950 keeps its leading zero.
import catalogue from './asian-paints.json' with {type:'json'}
import {rooms} from './layout.js'

export const wallSurfaces=new Set(['Main walls','Boundary & pillars','Room walls','Accent wall'])
const paint=(hex,finish='Matte')=>({hex,finish})
export function defaultPaints(){
  const data={Exterior:{
    'Main walls':paint('#FFFFFF'),'Trims & borders':paint('#F5F5F2','Satin'),
    Doors:paint('#8B6547','Semi-gloss'),'Window frames':paint('#322B29','Satin'),
    'Roof & parapet':paint('#A4A19A'),'Boundary & pillars':paint('#FFFFFF'),
    'Facade accents':paint('#ECECE9','Satin')
  }}
  for(const name in rooms)data[name]={
    'Room walls':paint('#FFFFFF'),'Accent wall':paint('#FFFFFF'),Ceiling:paint('#F5F5F2'),
    Doors:paint('#8B6547','Satin'),'Trim & baseboards':paint(name.startsWith('Up')?'#DBDDDA':'#322B29','Satin')
  }
  delete data.Kitchen.Doors
  return data
}

const shades=new Map(catalogue.map(([code,name,hex])=>[code,{code,name,hex}]))
export function findShade(value){
  return shades.get(value.trim().toUpperCase())
}
export function shadeSuggestions(prefix){
  const key=prefix.trim().toUpperCase()
  if(!key)return ['L124','0950','8482','L181','X124'].map(findShade)
  const results=[]
  for(const [code,shade] of shades){
    if(code.startsWith(key))results.push(shade)
    if(results.length===6)break
  }
  return results
}
export function colorChange(previous,hex,shade){
  if(previous.hex===hex&&previous.asianPaints?.code===shade?.code)return previous
  const next={hex,finish:previous.finish}
  if(shade)next.asianPaints={code:shade.code,name:shade.name}
  return next
}
