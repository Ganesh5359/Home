import {front} from './facade.js'

// Metres. The plan is rotated so that the main entrance faces +Z.
// Opposing sides of each opening are derived from the same coordinates.
export function photoFile(key){
  if(!key)return null
  if(key==='Z.jpeg')return 'src/textures/granite.jpeg'
  if(key==='Plan.jpg'||key.endsWith('.png'))return 'references/plans/'+key
  const suffix=/\.(jpe?g|png)$/i.test(key)?'':'.jpeg'
  if(!/^\d/.test(key))return 'references/photos/'+key+suffix
  const time=/^\d{1,2}\./.test(key)?key:'11.04.'+key
  return 'references/photos/WhatsApp Image 2027-01-01 at '+time+suffix
}
export const rooms={
  'Living hall':[4.68,3.99,0,0],
  'Kitchen':[3.63,3.99,-4.275,0],
  'Bedroom 1':[3.63,4.57,-4.275,-4.40],
  'Bedroom 2':[3.35,4.57,.835,-4.40],
  'Upstairs bedroom':[3.58,4.37,0,0],
  'Bathroom 1':[1.38,1.72,-1.65,-5.825],
  'Bathroom 2':[1.38,1.40,-1.65,-4.145]
}
export function roomLabel(name){
  return {'Bathroom 1':'Bedroom 1 bath','Bathroom 2':'Bedroom 2 bath',
    'Upstairs bedroom':'Terrace bedroom'}[name]||name
}
export function surfaceLabel(area,name){
  if(area==='Exterior')return {
    'Main walls':'House walls','Trims & borders':'Exterior trim',
    'Boundary & pillars':'Compound walls','Facade accents':'Front detailing'
  }[name]||name
  if(name==='Accent wall'){
    if(area==='Living hall')return 'Front door wall'
    if(area==='Kitchen')return 'Puja & entry wall'
    if(area.startsWith('Bedroom'))return 'Window wall'
    if(area.startsWith('Bathroom'))return 'Basin wall'
    return 'Wall facing doors'
  }
  return {'Trim & baseboards':'Skirting & trim','Room walls':'Main walls'}[name]||name
}
export const passage={left:-2.34,right:-.96,back:-3.325,entry:-2.72}
export const entryDoors=[
  {label:'Side door',side:2,u:.16,width:1.01,hinge:-1,degrees:91},
  {label:'Front door',side:1,u:.84,width:1.04,hinge:1,degrees:101}
]
const kitchen={u:-.615,width:1.57,kind:'pass'}
export function openings(name){
  if(name==='Living hall')return [
    ...entryDoors,{...kitchen,side:-1},
    {side:-2,u:(passage.left+passage.right)/2,width:passage.right-passage.left,kind:'pass'}
  ]
  if(name==='Kitchen')return [{...kitchen,u:-kitchen.u,side:-1}]
  if(name==='Upstairs bedroom')return [
    {side:1,u:1.10,width:1.02,hinge:1,degrees:84,label:'Entry'},
    {side:1,u:-1.05,width:.78,hinge:-1,degrees:-90,label:'Bath',kind:'bath'}
  ]
  const first=name.endsWith('1'),bath=name.startsWith('Bath')
  const side=first?1:-1
  const bathEntry=(first?-5.39:-3.92)-rooms[name][3]
  if(bath)return [{side:-side,u:bathEntry,width:.76,kind:'pass'}]
  return [
    {side,u:passage.entry-rooms[name][3],width:.94,hinge:1,degrees:90,label:'Entry'},
    {side,u:bathEntry,width:.76,hinge:first?1:-1,degrees:-90,label:'Bath',kind:'bath'}
  ]
}

// Exterior presets use eye, target and the width and height to frame at the target.
// Terrace photos face along the long axis of the building, across the tiled deck.
export const exteriorSections={
  'Compound':[
    ['Compound overview','compound-design-concept.png',[front.gate,34,54],[front.gate,1,8.24],46,31,'overview'],
    ['Aerial view',null,[-32,37,39],[-9.44,.54,8.38],57,47],
    ['House & courtyard','28 AM (1)',[-23,14.3,26],[-2.74,2.96,.41],30,19.5],
    ['Front yard','4.21.23 PM',[-3.73,5.73,5.86],[3.1,1,14.79],21.5,16.13,'site'],
    ['Street entrances','4.21.24 PM',[-6.19,5.72,5.51],[-16.93,1,22.52],37,27.75,'site'],
    ['Left boundary wall','4.21.24 PM (1)',[-6.22,5.74,5.43],[-25.41,1.12,7.8],42,31.5,'site'],
    ['Warehouse',null,[-20.07,4.41,12.65],[-16.25,1.27,-.19],12.2,7.75,'site'],
    ['Tulasi Brindavan',null,[-6.27,2.65,14.71],[-3.94,1.24,9.48],6.26,4.28,'site']
  ],
  'Gates & entrances':[
    ['Front walkway',null,[front.gate,4.6,31.6],[front.gate,.85,13.6],21,16.8,'site'],
    ['Front porch gate','7.33.43 PM (1)',[front.gate,1.66,10.13],[front.gate,1.47,5.5],4.4,3.29,'site'],
    ['Side porch gate','7.33.43 PM',[-10.85,1.66,.27],[-6.4,1.39,.25],4.33,3.25,'site'],
    ['Driveway gate','7.33.43 PM (2)',[-20.32,1.64,31.72],[-21.17,1.04,24],8.52,4.8,'site'],
    ['Rear access steps','7.33.45 PM (2)',[-14.2,2.06,-6.5],[-11.39,1.07,-5.54],5.72,4.59,'site'],
    ['Right passage steps','7.33.46 PM',[5.71,1.83,9.97],[4.79,1.82,5.41],6.47,4.29,'site']
  ],
  'House elevations':[
    ['Front facade','4.38.02 PM',[.38,1.68,20.41],[-.49,4.19,5.54],16.66,9.62,'site'],
    ['Porch details','4.38.02 PM',[-2.73,2.14,14.91],[-3.05,2.87,5.58],9.11,6.06,'site'],
    ['Roof trim','28 AM (1)',[-11,1.6,18.35],[2.53,8.13,5.82],6.42,4.19,'site'],
    ['Front left corner','28 AM (1)',[-10.4,1.86,10.62],[-.94,3.85,1.65],24.6,13.95],
    ['Right elevation','28 AM (2)',[22.8,2.5,3.66],[2.66,4.88,-.17],23.6,13.28],
    ['Rear elevation','29 AM',[.68,2.04,-24.4],[-.46,4.6,-.37],24.5,13.8],
    ['Rear passage',null,[-2.18,14.6,-9.85],[-2.18,.7,-6.29],22.14,8.6,'site']
  ],
  'Side courtyard':[
    ['Courtyard overview','4.21.24 PM (2)',[-6.94,5.66,5.91],[-9.26,.86,-.13],11.5,8.63,'site'],
    ['Side entrance steps','4.21.28 PM (1)',[-6.92,5.64,.09],[-9.51,.28,.14],10.6,7.95,'site'],
    ['Outdoor bathroom','4.21.28 PM',[-7.06,5.45,3.92],[-8.49,1.42,-2.34],8.45,6.34,'site'],
    ['Outdoor bath roof','4.21.39 PM',[-7.18,5.8,-.62],[-8.52,1.97,-3.83],4.85,6.46,'site']
  ],
  'Staircase & terrace':[
    ['Upper flight','4.21.40 PM',[.18,5.63,3.59],[3.18,3.71,3.59],4.32,5.76,'stairs'],
    ['Stair landing','4.21.41 PM',[4.99,3.93,4.56],[1.94,2.83,4.56],4.45,5.93,'stairs'],
    ['First-floor terrace','12.06.59 PM (1)',[-6.21,5.74,.18],[.56,5.95,.15],12.06,6.78],
    ['Bedroom entrance','7.33.46 PM (1)',[-3.79,5.61,.93],[.92,5.59,-2.32],6.45,3.63,'site'],
    ['Roof stairs','12.06.59 PM',[-6.08,5.71,4.87],[-.08,5.39,-2.93],16.36,9.2],
    ['Stairwell gate','12.07.00 PM',[-5.6,5.75,-3.75],[.56,5.22,.64],12.82,7.21],
    ['Terrace tiles','12.06.59 PM (1)',[-5.5,5.78,.15],[-3.6,4.13,.15],3.86,2.73,'site']
  ]
}
export const exteriorViews=Object.values(exteriorSections).flat()

// View label, source photo, camera X/Y/Z, yaw and pitch in degrees, vertical FOV.
export const views={
  'Living hall':[
    ['Front & side doors','26 AM',-1.13,1.54,-1.16,139,-3,66],
    ['TV wall & shelves','26 AM (1)',1.16,1.51,1.15,-34,-4,65],
    ['Front porch door','Hall4',-2.03,1.49,-.92,71,-4,66],
    ['Side courtyard door','Hall3',.12,1.48,-1.36,180,-5,66],
    ['Granite floor','Z.jpeg',-.81,1.48,1.1,24,-58,58],
    ['Kitchen entrance','Hall1',1.28,1.47,-1.13,-120,-5,63],
    ['Bedroom passage','Hall2',.24,1.46,1.64,-10,-5,67],
    ['Passage ceiling','7.33.44 PM (1)',-1.65,1.49,-2.28,0,53,87],
    ['Hall ceiling','7.33.44 PM (2)',2.12,1.42,.24,-86,51,87]
  ],
  'Kitchen':[
    ['Sink & counter','25 AM',-.11,1.49,1.30,23,-7,64],
    ['Doorway to hall','25 AM (1)',.05,1.50,-1.05,211,-5,62],
    ['Worktop','K4',-.23,1.45,1.14,27,-5,65],
    ['Puja alcove','7.33.45 PM',-1.39,1.48,1.26,48,-6,74],
    ['Overhead cabinets','7.33.45 PM (1)',.33,1.47,-1.03,203,6,67]
  ],
  'Bedroom 1':[
    ['Wardrobe & bath','26 AM (2)',-1.19,1.48,1.29,43,-6,66],
    ['Entry & bath doors','Bed1.3',-1.41,1.46,.32,91,-6,67],
    ['Window seat','27 AM',1.40,1.43,1.83,-34,-4,64],
    ['Study desk','27 AM (1)',1.47,1.41,-1.21,224,-6,64],
    ['Ceiling detail','Bed1.2',.52,1.38,1.17,-20,60,81]
  ],
  'Bedroom 2':[
    ['Entry & wardrobe','27 AM (2)',1.27,1.47,1.54,-53,-5,67],
    ['Side window','Bed2.1',-1.30,1.46,1.85,36,-4,68],
    ['Bath door','Bed2.2',1.22,1.45,1.71,-59,-3,69]
  ],
  'Upstairs bedroom':[['Wardrobe & doors','28 AM',-.99,1.42,1.86,25,-7,66],['Entry & bath','4.21.41 PM (1)',-1.31,1.55,.34,88,-5,70],
    ['Landing from door',null,1.28,1.47,.978,95,-3,73]],
  'Bathroom 1':[['Basin',null,-.29,1.45,.32,23,-15,83],['Entry',null,.35,1.42,-.12,-128,-8,86]],
  'Bathroom 2':[['Basin',null,.28,1.45,.52,-15,-15,83],['Entry',null,-.37,1.42,-.47,122,-8,86]]
}
