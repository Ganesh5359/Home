import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function randomSource(seed=678) {
  return () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const random=randomSource()
function texture(kind){
  if(typeof document==='undefined')return new T.Texture()
  const c=document.createElement('canvas'), w=c.width=c.height=512, ctx=c.getContext('2d')
  if(kind==='shade'){
    const g=ctx.createRadialGradient(256,256,0,256,256,256)
    ;[1,.91,.7,.37,.13,.025,0].forEach((v,i)=>g.addColorStop(i/6,'rgba(26,21,15,'+v+')'))
    ctx.fillStyle=g;ctx.fillRect(0,0,w,w)
  }else{
    const img=ctx.createImageData(w,w)
    for(let x=0;x<w;x++){
      let grain=random()*12
      for(let y=0;y<w;y++){
        const i=(y*w+x)*4
        let value=249-random()*11
        if(kind==='wood') value=247-grain-9*Math.sin(x*.7+Math.sin(y*.013+x*.06)*2)-random()*8
        if(kind==='marble'){
          const wave=x+y*.71+26*Math.sin(y/35+x/52)+6*Math.sin(x/4+y/9)+random()*5
          value-=10*Math.sin(wave*.04)+Math.pow(Math.cos(wave*.025),70)*43
        }
        if(kind==='porcelain'){
          const v=x-.68*y+12*Math.sin(.031*y+.008*x)+4*Math.sin(.098*y)+random()*3
          const vein=(at,w)=>Math.exp(-((v-at)**2)/(w*w))
          value=246-random()*7+4*Math.sin(v*.025)
          for(const n of [-170,16,344]){
            value-=vein(n,37)*13+vein(n,7)*22+vein(n,1.8)*38+vein(n+19,2)*17
          }
        }
        if(kind==='step'){
          const fleck=random()
          value=172+grain+random()*45+(fleck>.91?44:fleck<.1?-67:0)
        }
        if(kind==='glass') value=230-120*y/w+Math.sin(x*.06)*6
        img.data[i]=img.data[i+1]=img.data[i+2]=value;img.data[i+3]=255
      }
    }
    ctx.putImageData(img,0,0)
  }
  const tex=new T.CanvasTexture(c)
  tex.userData.neutralGrain=kind!=='shade'
  tex.colorSpace=T.SRGBColorSpace
  return tex
}
const maps={}
const material=(hex,kind='',options={})=>new T.MeshStandardMaterial({
  color:hex,vertexColors:true,roughness:.83,map:kind?(maps[kind]??=texture(kind)):null,...options
})
export function kit(indoor=false){
  const group=new T.Group(),paint={},mats=new Map(),batch=new Map(), solids=[]
  const fixed=(hex,kind='',options={})=>{
    const key=hex+kind+JSON.stringify(options)
    if(!mats.has(key))mats.set(key,material(hex,kind,options))
    return mats.get(key)
  }
  function surface(name,kind='plaster'){
    return paint[name]=Object.assign(material('#ffffff',kind),{name})
  }
  const metal=fixed('#28292b','',{metalness:.36,roughness:.43})
  const wood=fixed('#ae7144','wood')
  const marble=fixed('#e3dfd6','marble',{roughness:.38})
  const glass=fixed(indoor?'#dbebef':'#526677','glass',{roughness:indoor?.62:.32,metalness:indoor?.02:.16})
  const bulbs=fixed('#fff3d3','',{emissive:'#fff3d3',emissiveIntensity:.18})
  // Keep logical elements addressable after geometry is batched by material.
  let element=''
  function part(name=''){element=name}
  function add(geo,m,x,y,z,tint=1,ao=false){
    if(typeof m==='string')m=fixed(m)
    geo.translate(x,y,z)
    if(!batch.has(m))batch.set(m,[])
    batch.get(m).push({geo,tint,ao,element})
  }
  function box(m,x,y,z,w,h,d,tint=1){
    const area=w*h+h*d+w*d
    const ao=area>.26,step=indoor?.095:.19
    const segments=size=>ao?Math.min(64,Math.ceil(size/step)):1
    const geo=new T.BoxGeometry(w,h,d,segments(w),segments(h),segments(d))
    add(geo,m,x,y,z,tint,ao)
    if(area>.46 && Math.min(w,h,d)>.019)
      solids.push([x-w/2,y-h/2,z-d/2,x+w/2,y+h/2,z+d/2,Math.min(1,area*.95)])
  }
  function pole(m,a,b,r,top=r){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a))
    const geo=new T.CylinderGeometry(top,r,v.length(),10)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
    add(geo,m,...a.map((x,i)=>(x+b[i])/2))
  }
  function shade(x,y,z,w,d,opacity=.38){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:maps.shade??=texture('shade'),transparent:true,opacity,depthWrite:false}))
    mesh.rotation.x=-Math.PI/2
    mesh.position.set(x,y,z)
    group.add(mesh)
  }
  // Soften corners and joints by baking nearby occlusion into each static face.
  function bake(g,tint,ao){
    const {position:p,normal:n}=g.attributes, colors=new Float32Array(p.count*3)
    const reach=indoor?.48:.87
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    const nearby=ao?solids.filter(s=>s[0]<max.x+reach && s[1]<max.y+reach && s[2]<max.z+reach &&
      s[3]>min.x-reach && s[4]>min.y-reach && s[5]>min.z-reach):[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
      let value=tint
      if(ao){
        let closest=0,rest=0
        for(const s of nearby){
          const depth=nx?nx>0?s[3]-x:x-s[0]:ny?ny>0?s[4]-y:y-s[1]:nz>0?s[5]-z:z-s[2]
          if(depth<.001)continue
          const dx=Math.max(0,s[0]-x,x-s[3]),dy=Math.max(0,s[1]-y,y-s[4]),dz=Math.max(0,s[2]-z,z-s[5])
          const dist=dx*dx+dy*dy+dz*dz
          if(dist>reach*reach)continue
          const occ=(1-Math.sqrt(dist)/reach)**2*Math.min(1,.28+depth/reach*1.6)*s[6]
          closest=Math.max(occ,closest);rest+=occ
        }
        value*=Math.max(.37,1-.40*closest-.052*Math.min(4,rest))
      }
      colors.fill(value,i*3,i*3+3)
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    return g
  }
  function finish(){
    for(const [mat,parts] of batch){
      const mesh=new T.Mesh(mergeGeometries(parts.map(({geo,tint,ao})=>bake(geo,tint,ao))),mat)
      let start=0
      mesh.userData.parts=parts.map(({geo,element})=>{
        const count=geo.index?.count??geo.attributes.position.count
        const range={start,count,element}
        start+=count
        return range
      })
      mesh.castShadow=mesh.receiveShadow=true
      group.add(mesh)
    }
    return {group,paint,glass,bulbs,blocks:solids}
  }
  // The reference grilles have a second frame and three outlined rectangles.
  function windowUnit(frame,x,y,z,w,h,side=0,grille=metal,mirror=false,open=false){
    const put=(m,u,v,t,a,b,c)=>Math.abs(side)===1?box(m,x+side*t,y+v,z+(mirror?-u:u),c,b,a):box(m,x+u,y+v,z+(side===-2?-t:t),a,b,c)
    function rect(m,u,v,t,a,b,c,deep){
      for(const k of [-1,1]){
        put(m,u+k*(a-c)/2,v,t,c,b,deep)
        put(m,u,v+k*(b-c)/2,t,a-c*2,c,deep)
      }
    }
    if(!open)put(glass,0,0,.018,w,h,.035)
    rect(frame,0,0,.055,w+.04,h+.04,open?.041:.062,.115)
    if(w>.76){
      // Welded steel: the horizontal rails terminate at the inner frame.
      const flip=side===-2?-1:1
      rect(grille,.06*w*flip,0,.088,w*.59,h*.81,.026,.026)
      for(let i=0;i<3;i++)rect(grille,.173*w*flip,(-.281+i*.185)*h,.10,w*.246,h*.102,.023,.022)
      for(let i=0;i<=9;i++)put(grille,.06*w*flip,(i*.09-.405)*h,.082,w*.59,.014,.018)
      for(const u of [-.405,-.32,-.235,-.146,.412])put(grille,u*w*flip,0,.084,.019,h-.056,.022)
      for(const u of [-.04,.256])put(grille,u*w*flip,0,.084,.014,h-.056,.018)
    }else for(let i=-1;i<2;i++)put(grille,i*w*.22,0,.075,.017,h-.1,.02)
  }
  return {group,box,add,part,metal,marble,wood,bulbs,glass,fixed,shade,surface,finish,windowUnit,pole,paint}
}
