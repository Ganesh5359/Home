import * as T from 'three'

// The front photograph looks straight through the open pedestrian gate.
// Dimensions here share the unscaled elevation grid with the stairwell.
export const front={gate:-2.55,column:.48,window:2.73,opening:1.48}

export function facade(k,granite,stone){
  const {box:b,paint,metal,bulbs,add,shade,pole}=k
  const {'Main walls':wall,'Trims & borders':trim,'Facade accents':accent,
    'Boundary & pillars':boundary,Doors:door}=paint
  const {gate,column,window}=front
  // The gate leaves fold inward alongside the porch. The stone treads widen at the foot.
  for(let i=0;i<5;i++){
    const h=.136*(i+1),z=5.76-i*.256
    b(stone,gate,.036+h/2,z,2.11-.02*i,h,.256)
    b(granite,gate,h+.034,z,2.15-.02*i,.037,.274)
  }
  b(granite,gate,.714,4.566,1.64,.035,.36)
  for(const s of [-1,1]){
    const post=gate+s*.842
    b(boundary,post,1.118,4.444,.304,2.166,.344)
    b(trim,post,2.22,4.444,.332,.056,.365)
    const angle=s*.4
    function leaf(m,y,along,w,h,d){
      const piece=new T.BoxGeometry(w,h,d)
      piece.translate(0,0,-along)
      piece.rotateY(angle)
      add(piece,m,gate+s*.663,y,4.456,.62)
    }
    for(let i=0;i<8;i++)leaf(door,1.427,i*.077,.042,1.375,.045)
    for(const y of [.757,1.425,2.097])leaf(metal,y,.268,.056,.038,.59)
    for(const y of [.92,1.91])b(metal,gate+s*.685,y,4.444,.061,.122,.062)
  }
  for(const [l,r] of [[-6.53,gate-.99],[gate+.99,column]]){
    b(boundary,(l+r)/2,1.047,4.455,r-l,2.023,.327)
    b(trim,(l+r)/2,2.078,4.455,r-l+.03,.065,.351)
  }
  for(const [x,y] of [[-4.94,1.76],[-.93,1.76],[-6.18,.51],[.01,.51]]){
    for(const offset of [-.17,.17])b(accent,x+offset,y,4.629,.183,.178,.078)
  }
  b(trim,-4.18,1.962,4.454,.356,3.852,.382)
  // Solid corner return, two raised panels, and the thin band wrapping the eaves.
  b(wall,-3.04,4.278,4.48,7.06,.347,.215)
  for(const [x,w,h] of [[-6.37,.39,1.04],[-4.15,1.45,1.03],[-1.43,1.31,1.04]]){
    b(wall,x,4.10+h/2,4.49,w,h,.255)
    if(x< -2)b(trim,x,4.124+h,4.49,w+.076,.071,.303)
  }
  for(const x of [-1.1,-.919])for(const y of [4.48,4.66])b(accent,x,y,4.645,.149,.145,.068)
  for(const x of [-1.65,-1.424,-1.198])b(accent,x,5.025,4.644,.11,.26,.079)
  for(const s of [-1,1]){
    const petal=new T.TorusGeometry(.241,.023,8,16,1.28)
    petal.rotateZ(s<0?3.45:4.71)
    add(petal,accent,-4.15+s*.099,4.739,4.655)
  }
  pole(accent,[-4.15,4.74,4.655],[-4.15,4.9,4.655],.017,.072)
  b(metal,-.85,4.92,4.658,.059,.1,.057)
  b(bulbs,-.85,4.855,4.673,.069,.039,.068)
  // Continuous scored strip beside the open stair windows.
  b(wall,3.04,.393,4.49,5.12,.714,.261)
  b(accent,1.185,3.75,4.443,1.41,7.47,.168,.64)
  for(let i=0;i<29;i++)b(accent,1.185,.168+i*.255,4.557,1.397,.238,.111)
  for(const x of [1.961,3.499])b(accent,x,4.067,4.464,.146,2.535,.223)
  for(const [y,h] of [[2.872,.15],[4.126,.483],[5.288,.152]])
    b(accent,window,y,4.468,1.57,h,.238)
  for(const y of [2.064,6.024])b(accent,3.628,y,4.43,2.024,.156,.152)
  b(accent,4.563,4.047,4.43,.154,3.97,.152)
  for(const y of [2.476,5.66])b(accent,2.694,y,4.43,.155,.741,.152)
  for(const x of [2.423,3.237])b(trim,x,7.15,4.437,.681,.463,.15)
  b(trim,2.832,7.067,4.503,.178,.634,.146)
  for(const x of [3.68,5.13])b(metal,x,6.816,4.398,.168,.177,.073)
  // Open masonry trough and drain in front of the stair tower.
  b(granite,2.914,.112,4.925,1.915,.13,.704)
  for(const x of [1.98,3.855])b(boundary,x,.362,4.923,.105,.655,.827)
  for(const z of [4.562,5.286])b(boundary,2.916,.36,z,1.968,.651,.106)
  pole(trim,[2.17,.171,5.3],[2.17,.13,5.465],.036)
  shade(gate,.039,5.52,4.4,2.3,.34)
  shade(2.91,.04,5.16,3.5,1.92,.38)
}
