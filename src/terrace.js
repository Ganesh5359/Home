import * as T from 'three'

// Looking from the open terrace toward +X, the stairwell is on the right (+Z).
// The middle bay steps back twice, with a door in its left return wall.
export function terrace(k){
  const {box:b,add,pole,paint,fixed,marble,windowUnit,metal,bulbs}=k
  const {Doors:door,'Window frames':frame,'Main walls':wall,'Roof & parapet':roof,'Trims & borders':trim}=paint
  const iron=fixed('#713c34','',{roughness:.59,metalness:.22})
  const floor=4.13,ceiling=7.395,lintel=6.34
  const tiles=fixed('#ffffff','terrace',{roughness:.58})
  tiles.map.wrapS=tiles.map.wrapT=T.RepeatWrapping
  tiles.map.repeat.set(6,10)
  b(tiles,-2.97,floor-.023,-.12,7.06,.046,9.38)
  b(marble,3.08,floor-.026,.31,5.04,.052,3.72)
  // Work from wall limits so the deep window reveals and openings remain clear.
  function block(x0,x1,z0,z1,y0=floor,y1=ceiling,m=wall){
    b(m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0)
  }
  block(.56,5.6,-4.72,-4.52)
  block(.56,.76,-4.52,-3.34)
  block(.56,.76,-2.26,-1.55)
  block(.56,.76,-3.34,-2.26,floor,4.92)
  block(.56,.76,-3.34,-2.26,6.29)
  windowUnit(frame,.704,5.605,-2.8,1.055,1.34,-1,iron,true)
  b(trim,.28,6.38,-2.8,.64,.099,1.55)
  block(.76,1.12,-1.75,-1.55)
  block(2.11,3.17,-1.75,-1.55)
  block(1.12,2.11,-1.75,-1.55,lintel)
  for(const x of [1.135,2.095])b(door,x,5.235,-1.64,.068,2.21,.225)
  b(door,1.615,lintel,-1.64,1.025,.084,.225)
  // The bedroom door swings into the room, clear of the terrace opening.
  const swing=new T.BoxGeometry(.91,2.135,.045)
  swing.translate(.455,0,0);swing.rotateY(1.47)
  add(swing,door,1.17,5.20,-1.73)
  pole(metal,[1.25,5.1,-2.53],[1.36,5.1,-2.53],.029)
  block(2.97,3.17,-1.55,-.15)
  block(.76,2.97,-4.52,-1.75,4.079,4.13,fixed('#716a63'))
  block(3.17,5.4,-.35,-.15)
  block(5.4,5.6,-4.52,4.37)
  for(const z of [.33,1.69]){
    windowUnit(frame,5.396,5.56,z,.46,1.18,-1,iron)
    windowUnit(frame,5.603,5.56,z,.46,1.18,1,iron)
    b(trim,5.83,6.24,z,.53,.097,.81)
    for(let j=0;j<7;j++)b(iron,5.31,5.2+j*.12,z,.36,.014,.39)
  }
  windowUnit(frame,1.78,5.65,-4.73,1.18,1.26,-2,iron)
  b(trim,1.78,6.39,-4.95,1.6,.1,.57)
  // Stairwell enclosure and paired grille leaves, the right leaf opens outward.
  block(.56,5.4,2.17,2.35)
  block(.56,.75,2.35,2.56)
  block(.56,.75,3.59,4.37)
  block(.56,.75,2.56,3.59,lintel)
  block(.75,5.4,4.19,4.37)
  b(trim,.26,6.41,3.075,.66,.107,1.54)
  for(const hinge of [2.56,3.59]){
    const open=hinge>3
    const rail=(u,y,w,h)=>b(door,.53-(open?u:0),y,hinge+(open?0:u),open?w:.035,h,open?.035:w,.78)
    for(let i=0;i<=6;i++)rail(i*.084,5.235,i%6?.014:.034,2.2)
    for(const y of [4.15,4.53,5.20,5.25,5.97,6.31])rail(.252,y,.53,.028)
    rail(.45,5.235,.033,.33)
  }
  block(.56,5.4,2.35,4.19,4.078,floor,marble)
  // Beam over the bay, skirting, drains and projecting concrete sunshades.
  block(.56,.81,-1.55,2.17,7.15,ceiling,trim)
  for(const z of [-1.65,2.26])block(-.31,.56,z-.092,z+.092,7.15,ceiling,trim)
  for(const z of [-4.34,3.99]){
    pole(trim,[.49,4.3,z],[.49,ceiling,z],z>0?.059:.029)
    pole(trim,[.49,4.3,z],[.34,4.18,z],.058)
    for(const y of [4.42,6.82])pole(trim,[.49,y,z],[.49,y+.055,z],.066)
  }
  for(const [a,c] of [[-4.72,-1.55],[2.17,2.56],[3.59,4.37]])b('#b1b2ad',.535,4.195,(a+c)/2,.05,.13,c-a)
  b(trim,3.31,4.18,2.146,4.18,.1,.048)
  for(const x of [1.8,4.21])b(bulbs,x,7.38,1,.19,.032,.19)
  // Thin edge band below roof parapet, with a break at the top landing.
  b(trim,2.85,7.52,-.15,6.32,.25,9.86)
  b(roof,2.86,7.682,-.15,6.19,.074,9.74)
  for(const [a,c] of [[-4.85,-4.50],[-3.42,4.62]]){
    b(roof,-.18,8.105,(a+c)/2,.204,.89,c-a)
    b(trim,-.18,8.56,(a+c)/2,.245,.054,c-a)
    b(trim,-.29,7.734,(a+c)/2,.105,.147,c-a+.025)
  }
  b(roof,5.64,8.105,-.115,.2,.89,9.47)
  b(trim,5.64,8.56,-.115,.25,.054,9.51)
  for(const z of [-4.76,4.52]){
    b(z>0?wall:roof,2.72,8.11,z,5.64,.89,.21)
    b(trim,2.72,8.56,z,5.64,.054,.26)
  }
  // Long flight visible from the rear. Both handrails meet the roof opening.
  const x0=-5.18,x1=-.31,base=floor,top=7.72
  for(let j=1;j<=18;j++){
    const x=x0+(x1-x0)*(j-.5)/18,y=base+(top-base)*j/18
    for(let t=-1;t<=1;t++)b(iron,x+t*.088,y-.026,-3.96,.081,.052,1.016)
  }
  for(const z of [-4.47,-3.45]){
    for(const h of [0,.39,.65,.8,1.04])pole(iron,[x0,base+h,z],[x1,top+h,z],h?.021:.069)
    for(const t of [0,.25,.5,.75,1]){
      const x=x0+(x1-x0)*t,y=base+(top-base)*t
      pole(iron,[x,y,z],[x,y+1.06,z],.026)
      if(t===.5)pole(iron,[x,floor,z],[x,y,z],.044)
    }
  }
  // Mid-terrace piers visible above the tiled deck.
  for(const z of [-2.18,1.86]){
    b(wall,-3.77,4.498,z,.31,.735,.31)
    b('#aaaba7',-3.77,4.185,z,.346,.11,.346)
  }
}
