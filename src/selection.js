const sameGroup=(a,b)=>a.owner===b.owner&&a.surface===b.surface
const samePart=(a,b)=>a.owner===b.owner&&a.key===b.key

// A group and its children must never appear together in a selection.
export function toggleTarget(chosen,item,members){
  if(!item.key){
    const rest=chosen.filter(other=>!sameGroup(other,item))
    if(chosen.some(other=>!other.key&&sameGroup(other,item)))return rest
    return [...rest,item]
  }
  if(chosen.some(other=>samePart(other,item))){
    return chosen.filter(other=>!samePart(other,item))
  }
  const group=chosen.find(other=>!other.key&&sameGroup(other,item))
  if(!group)return [...chosen,item]
  return chosen.flatMap(other=>other===group
    ?members(group).filter(part=>!samePart(part,item))
    :[other])
}

export function paintOf(paints,item){
  const data=paints[item.owner]
  return data.elements?.[item.key]??data[item.surface]??{
    hex:'#'+item.base.color.getHexString().toUpperCase(),
    finish:item.base.roughness<.4?'Semi-gloss':item.base.roughness<.7?'Satin':'Matte'
  }
}

export function selectionState(paints,targets,members){
  const states=targets.flatMap(item=>{
    const parts=item.key?[]:members(item)
    return (parts.length?parts:[item]).map(part=>paintOf(paints,part))
  })
  const state=states.at(-1)
  const mixed=states.some(s=>s.hex!==state.hex)
  return {state,mixed,mixedFinish:states.some(s=>s.finish!==state.finish),
    mixedShade:mixed||states.some(s=>s.asianPaints?.code!==state.asianPaints?.code)}
}

function samePaint(a,b){
  return b&&a.hex===b.hex&&a.finish===b.finish&&a.asianPaints?.code===b.asianPaints?.code
}

// Update existing overrides with the same operation as the group, preserving
// independent finishes on a colour edit, and independent colours on a finish edit.
export function editSelection(paints,targets,members,change,beforeChange){
  const edits=[]
  for(const item of targets){
    const data=paints[item.owner]
    const old=paintOf(paints,item),next=change(old)
    if(!samePaint(old,next))edits.push([item,next])
    if(!item.key&&data.elements){
      for(const part of members(item)){
        const previous=data.elements[part.key]
        if(!previous)continue
        const updated=change(previous)
        if(!samePaint(previous,updated))edits.push([part,updated])
      }
    }
  }
  if(!edits.length)return false
  beforeChange?.()
  for(const [item,state] of edits){
    const data=paints[item.owner]
    if(!item.key)data[item.surface]=state
    else if(samePaint(state,data[item.surface])){
      if(data.elements)delete data.elements[item.key]
    }else (data.elements??={})[item.key]={...state,label:item.label}
  }
  return true
}
