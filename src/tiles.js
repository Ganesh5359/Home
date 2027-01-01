import * as T from 'three'

function photo(url){
  const map=typeof document==='undefined'?new T.Texture():new T.TextureLoader().load(url.href,texture=>{
    texture.dispatchEvent({type:'loaded'})
    window.dispatchEvent(new Event('stone-ready'))
  })
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return map
}

export function applyTile(material,map){
  function bind(){
    material.map=map
    material.color.set('#ffffff')
    material.needsUpdate=true
    map.removeEventListener('loaded',bind)
  }
  if(map.image||typeof document==='undefined')bind()
  else map.addEventListener('loaded',bind)
}

// Keep the stone's original 4:3 proportions and colour. Run its long axis
// along the long edge of each ground-floor slab, including the passage.
export const graniteURL=new URL('./textures/granite.jpeg',import.meta.url)
export const granite=photo(graniteURL)
granite.wrapS=granite.wrapT=T.MirroredRepeatWrapping
granite.rotation=Math.PI/2
granite.center.set(.5,.5)

const terracePhoto=photo(new URL('./textures/terrace-tile.jpg',import.meta.url))

// Four grout intersections in the 1600 x 900 terrace photograph bound a
// two-by-two tile repeat. Project UVs onto that trapezoid to undo foreshortening.
function terraceRepeat(w,d){
  const g=new T.PlaneGeometry(w,d,10,10).rotateX(-Math.PI/2)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++){
    const across=1-uv.getY(i),forward=1-uv.getX(i)
    const v=forward*175/(239-64*forward)
    const left=685-44*v,right=860+19*v
    const x=left+(right-left)*across
    const y=750+84*v+across*(4+2*v)
    uv.setXY(i,(x-640)/242,1-(y-748)/90)
  }
  return g
}

export function terraceFloor(k,y,placement){
  const tile=k.fixed('#adadab','',{roughness:.63})
  applyTile(tile,terracePhoto)
  const w=7.06/6,d=9.38/10
  const repeat=terraceRepeat(w,d)
  // The house depth is scaled by exterior.js after assembly.
  for(let i=0;i<6;i++)for(let j=0;j<10;j++){
    const geo=repeat.clone().translate(-6.5+(i+.5)*w,y,-4.81+(j+.5)*d)
    if(placement)geo.applyMatrix4(placement)
    k.add(geo,tile,0,0,0,1.24)
  }
  if(!placement)k.box('#acaaa5',-2.97,y-.025,-.12,7.06,.044,9.38)
}
