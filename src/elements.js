import {BufferGeometry,EdgesGeometry,LineBasicMaterial,LineSegments} from 'three'

// Three batches hundreds of pieces in one mesh. Store the triangle ranges so
// clicking a piece can override its paint without repainting the whole batch.
export function elementPainter(){
  const batches=new Map(),elements=new Map(),outlines=new Map()
  const groupsByOwner=new Map()
  const members=({owner,surface})=>groupsByOwner.get(owner+'/'+surface)??[]
  const lineMaterial=new LineBasicMaterial({color:0x2466ff,depthWrite:false})
  function outline(selection){
    const selected=new Set(selection)
    const groups=new Set(selection.filter(s=>!s.key).map(s=>s.owner+'/'+s.surface))
    for(const {mesh,ranges} of batches.values()){
      const spans=ranges.filter(r=>selected.has(r.element)||groups.has(r.element.owner+'/'+r.element.surface))
      const old=outlines.get(mesh)
      if(old){
        if(old.spans.length===spans.length&&spans.every((r,i)=>r===old.spans[i]))continue
        mesh.remove(old.line)
        old.line.geometry.dispose()
        outlines.delete(mesh)
      }
      if(!spans.length)continue
      const geometry=new BufferGeometry(),source=mesh.geometry,indices=[]
      geometry.setAttribute('position',source.attributes.position)
      for(const {start,count} of spans)for(let i=start;i<start+count;i++){
        indices.push(source.index?source.index.getX(i):i)
      }
      geometry.setIndex(indices)
      const line=new LineSegments(new EdgesGeometry(geometry,30),lineMaterial)
      line.raycast=()=>{}
      line.renderOrder=5
      mesh.add(line)
      outlines.set(mesh,{line,spans})
    }
  }
  function register(root){
    let index=0
    root.traverse(mesh=>{
      if(!mesh.isMesh||mesh.isInstancedMesh||mesh.userData.horizon||
        !mesh.material.isMeshStandardMaterial||mesh.material.transparent)return
      const owner=mesh.userData.room||root.name
      const base=mesh.material,geometry=mesh.geometry
      const serial=++index
      const batch={mesh,base,layers:new Map(),ranges:[]}
      batches.set(mesh,batch)
      const spans=mesh.userData.parts??[{start:0,count:geometry.index?.count??geometry.attributes.position.count}]
      let parent=mesh.parent
      while(parent!==root&&!parent.name)parent=parent.parent
      const group=parent===root?'':parent.name
      const gate=group.endsWith(' gate')||group==='Terrace door'
      for(const [i,span] of spans.entries()){
        const tag=span.element||(gate?group:'')
        const key=tag||root.name+'-'+serial+'-'+i
        const label=tag||group||base.name||'Surface'
        const id=owner+'/'+key
        if(!elements.has(id)){
          const item={key,owner,label,surface:base.name,base}
          elements.set(id,item)
          if(base.name){
            const scope=owner+'/'+base.name
            if(!groupsByOwner.has(scope))groupsByOwner.set(scope,[])
            groupsByOwner.get(scope).push(item)
          }
        }
        batch.ranges.push({...span,element:elements.get(id)})
      }
    })
  }
  function pick(hits){
    for(const {object,faceIndex} of hits){
      let node=object
      while(node&&node.visible)node=node.parent
      if(node)continue
      const batch=batches.get(object)
      if(batch)return batch.ranges.find(r=>faceIndex*3<r.start+r.count)?.element
      if(!object.material.transparent&&!object.userData.horizon)return
    }
  }
  function paint(colors,flash,exact=new Set()){
    for(const {mesh,base,ranges,layers} of batches.values()){
      const used=new Map()
      for(const {element} of ranges){
        const state=colors[element.owner]?.elements?.[element.key]
        if(!state&&flash!==element&&!exact.has(element))continue
        if(used.has(element))continue
        let m=layers.get(element)
        if(!m){m=base.clone();layers.set(element,m)}
        m.copy(base)
        if(state)applyPaint(m,state)
        if(exact.has(element)&&!state){
          const inherited=colors[element.owner]?.[element.surface]
          m.color.copy(element.base.color)
          if(inherited)m.color.set(inherited.hex)
        }
        exactColour(m,exact.has(element))
        if(flash===element){
          m.emissive.set('#328bf5')
          m.emissiveIntensity=.65
        }
        used.set(element,used.size+1)
      }
      for(const [element,m] of layers)if(!used.has(element)){
        m.dispose();layers.delete(element)
      }
      if(!used.size&&mesh.material===base)continue
      const geo=mesh.geometry
      if(!mesh.userData.parts){
        // Moving door faces may share their geometry with another room.
        mesh.material=layers.get(ranges[0].element)??base
        continue
      }
      geo.clearGroups()
      if(!used.size){mesh.material=base;continue}
      mesh.material=[base,...Array.from(used.keys(),e=>layers.get(e))]
      for(const {start,count,element} of ranges){
        const slot=used.get(element)??0,prev=geo.groups.at(-1)
        if(prev?.materialIndex===slot)prev.count+=count
        else geo.addGroup(start,count,slot)
      }
    }
  }
  return {register,members,pick,paint,outline,showOutline(on){lineMaterial.visible=on}}
}

export function applyPaint(m,{hex,finish}){
  m.color.set(hex)
  // Photo tiles and paving carry their own pigment. Only neutral procedural
  // grain should multiply a new paint colour.
  if(m.map&&!m.map.userData.neutralGrain){m.map=null;m.needsUpdate=true}
  m.emissive.set(0)
  m.roughness={Matte:.96,Satin:.51,'Semi-gloss':.255}[finish]
  m.metalness={Matte:0,Satin:.035,'Semi-gloss':.09}[finish]
}

// Bypass shading only on the selected surface. Three still handles occlusion
// and converts the linear diffuse uniform back to the original sRGB colour.
function flatPaint(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight = diffuse;\n#include <opaque_fragment>')
}
export function exactColour(material,on){
  if((material.onBeforeCompile===flatPaint)===on)return
  if(on)material.onBeforeCompile=flatPaint
  else delete material.onBeforeCompile
  material.needsUpdate=true
}
