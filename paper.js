import * as T from 'three'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)), PI=Math.PI
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
history.scrollRestoration='manual'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let seed=92344
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const view=canvas(1,1)
view.setAttribute('aria-hidden','true');document.body.append(view)
const ctx=view.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})
const R=ctx?new T.WebGLRenderer({canvas:view,context:ctx,alpha:true,antialias:true}):null
const scene=new T.Scene(),cam=new T.PerspectiveCamera(18,1,.1,12)
const distance=.5/Math.tan(PI/20)
cam.position.z=distance
scene.background=new T.Color(0x00afff)
const key=new T.DirectionalLight(0xfffdfa,2.36),fill=new T.HemisphereLight(0xfcfdff,0xcbe2ff,1.42)
key.position.set(-1.13,1.34,1.6)
key.castShadow=true
key.shadow.mapSize.set(2048,2048)
key.shadow.bias=-.00009;key.shadow.normalBias=.0008;key.shadow.radius=2.65
scene.add(key,fill)
const floor=new T.Mesh(new T.PlaneGeometry(16,8),new T.ShadowMaterial({opacity:.57,color:0x001436}))
floor.position.z=-.009;floor.receiveShadow=true;scene.add(floor)
if(R){R.shadowMap.autoUpdate=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap}
const N=240,M=36
let w,h,W,dpr,texW,texH,pitch,hole,faces=[],p=0,goal=0,velocity=0,raf=0,last=0
let letters=0,cursor=false,impact=0,finished=false,ready=false
const mainMenu=['Home','Research','Insights','About','Join Us','Contact']
const subMenu=[['WHY CIRINT'],['Research Overview','Research Articles','Demonstrations'],['Perspectives','Engineering','Explainers'],['Vision','Our Story','Company']]
let active=-1,group=0,rows=[]
function entries(){
 const a=[]
 mainMenu.forEach((s,i)=>{a.push(i);if(group===i)subMenu[i].forEach((_,j)=>a.push(i===0?70:i*10+j))})
 return a
}
const ink='#061d42',blue='#00afff'
function texture(c,color=false){
 const t=new T.CanvasTexture(c)
 if(color)t.colorSpace=T.SRGBColorSpace
 t.anisotropy=R?Math.min(2,R.capabilities.getMaxAnisotropy()):1
 return t
}
// Tile of pulp fibres. Its height derivative and density drive normal and roughness.
function pulp(){
 const a=canvas(512,512),b=canvas(512,512),c=canvas(512,512)
 const g=a.getContext('2d',{willReadFrequently:true}),q=b.getContext('2d'),r=c.getContext('2d')
 const im=g.createImageData(512,512)
 for(let i=0;i<im.data.length;i+=4){
  let v=245+(rand()+rand()+rand()-1.5)*10
  im.data.set([v,v+1,v+3,255],i)
 }
 g.putImageData(im,0,0)
 for(let i=0;i<18500;i++){
  let x=rand()*512,y=rand()*512,dx=(rand()-.5)*24,dy=(rand()-.5)*17
  g.strokeStyle=rand()<.52?'rgba(38,44,65,.064)':'rgba(255,255,255,.46)'
  g.lineWidth=.25+rand()*.9;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.5+1,y+dy*.5-1,x+dx,y+dy);g.stroke()
 }
 const v=g.getImageData(0,0,512,512).data,B=q.createImageData(512,512),C=r.createImageData(512,512)
 for(let i=0;i<v.length;i+=4){
  const x=v[i]-v[(i+4)%v.length],y=v[i]-v[(i+2048)%v.length]
  B.data.set([128+x*3,128-y*3,252,255],i);C.data.set([232,clamp(227+(v[i]-240)*2,140,255),233,255],i)
 }
 q.putImageData(B,0,0);r.putImageData(C,0,0)
 return [a,texture(b),texture(c)]
}
const [grain,normal,rough]=pulp()
function setType(g,str,width,font='"IBM Plex Sans"',weight=400){
 g.font=weight+' 100px '+font
 let size=100*width/g.measureText(str).width
 g.font=weight+' '+size+'px '+font
 return size
}
function print(f,blank=false){
 const {g,id}=f,X=texW,Y=texH
 seed=48579+id
 g.globalAlpha=1;g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,X,Y)
 g.save()
 // Broken horizontal compression lines and slight torn-edge relief.
 for(let k=0;k<=6;k++){
  let y=Y*k/6
  for(let x=0;x<X;x+=5){
   let yy=y+.48*Math.sin(x*.037)+.35*rand()
   g.fillStyle='rgba(61,67,84,'+(.03+rand()*.09)+')';g.fillRect(x,yy,5,1.15)
   g.fillStyle='rgba(255,255,255,.64)';g.fillRect(x,yy+1.15,5,1.5)
  }
 }
 g.restore()
 g.fillStyle=ink;g.textBaseline='alphabetic'
 const mobile=w<760,B=mobile?17:18,leading=B*(mobile?1.7:1.75),L=mobile?.10:.16
 const pw=.9*w,scale=X/pw,heading=mobile?26:40
 function font(px,bold=false,mono=false){
  g.font=(bold?700:400)+' '+px*scale+'px '+(mono?'"Space Mono"':'"IBM Plex Sans"')
  g.letterSpacing=(mono?-.025*px*scale:0)+'px'
 }
 function put(s,x,y,px=B,bold=false,mono=false){
  font(px,bold,mono);g.fillText(s,x*X,y*Y+px*scale*.31)
 }
 function block(str,y,title=false,width=.78){
  const size=title?heading:B
  font(size,title,title)
  let row='',step=(title?size*1.25:leading)/h
  for(const token of str.split(' ')){
   if(row&&g.measureText(row+' '+token).width>width*X){put(row,L,y,size,title,title);row='';y+=step}
   row+=(row?' ':'')+token
  }
  put(row,L,y,size,title,title);return y+step
 }
 if(!blank){
 if(!id){
  const px=mobile?36:62
  font(px,true,true)
  const text='CIRINT',metrics=g.measureText(text),base=(Y+metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2
  const start=(X-metrics.width)/2,typed=text.slice(0,letters)
  g.fillText(typed,start,base)
  if(cursor)g.fillRect(letters?start+g.measureText(typed).width:X*.5,base-px*scale*.7,scale*2,px*scale*.73)
 }else if(id===1){
  rows=entries()
  {
   const lw=(mobile?112:152)*scale
   g.drawImage(navyLogo,L*X,.125*Y-lw*110/1060,lw,lw*220/1060)
   g.fillRect(L*X,.192*Y,(1-2*L)*X,scale*.65)
   rows.forEach((id,i)=>{
    const child=id>=10,on=active===id||id===group,y=menuY(i)
    const en=child?subMenu[group][id%10]:mainMenu[id]
    const x=L+(child?64:36)/pw
    if(!child)put('0'+(id+1),L,y,mobile?13:14,false,true)
    else put(active===id?'>':'–',x-19/pw,y,14)
    put(en,x,y,child?(mobile?15:18):(mobile?19:24),true,true)
    if(on)g.fillRect(x*X,y*Y+B*.64*scale,g.measureText(en).width,scale)
    if(!child&&id>=0&&id<4)put(id===group?'−':'+',1-L-15/pw,y,B)
   })
 }
 }else if(id===2){
  const px=Math.min(mobile?36:62,Math.floor(pw*.8/9.35))
  put('Less repetition.',.1,.5-px*.625/h,px,true,true)
  put('More creation.',.1,.5+px*.625/h,px,true,true)
 }else if(id===3){
  put('WHY CIRINT',L,.184,heading,true,true)
  if(!showing)put('OPEN  >',L,.79,B,true)
 }else if(id===4){
  put('CIRINT   /   RESEARCH VISION',L,.181,mobile?13:14,false,true)
  const end=block('What can one circuit teach us about the next?',.34,true,.69)
  block('We study how AI can learn from familiar hardware to write and test software for a new device.',end+24/h,false,.68)
 }else if(id===5){
  put('Work with us.',L,.36,heading,true,true)
  put('What hardware are you building?',L,.506,B)
  put('admin@cirint.com',L,.625,B,true)
 }
 if(id>=2)put('< INDEX',L,.945,14,true,true)
 }
 g.letterSpacing='0px'
 // Alpha cutouts participate in both the beauty and depth passes.
 for(let x of [X*.024,X*.976]){
  for(let y=pitch/2;y<Y;y+=pitch){
   g.beginPath();g.arc(x,y,hole+.9,0,PI*2);g.strokeStyle='#c3c4c9';g.lineWidth=1.5;g.stroke()
   g.globalCompositeOperation='destination-out';g.beginPath();g.arc(x,y,hole,0,PI*2);g.fill();g.globalCompositeOperation='source-over'
  }
 }
 f.map.needsUpdate=true
}
function make(id){
 const c=canvas(texW,texH),map=texture(c,true)
 const geo=new T.PlaneGeometry(W,1,M,N)
 const color=new T.BufferAttribute(new Float32Array((M+1)*(N+1)*3),3)
 geo.setAttribute('color',color)
 const mat=new T.MeshStandardMaterial({map,normalMap:normal,roughnessMap:rough,normalScale:new T.Vector2(.19,.19),roughness:1,alphaTest:.5,vertexColors:true,side:T.DoubleSide})
 const mesh=new T.Mesh(geo,mat)
 mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh)
 const rim=new T.Mesh(new T.PlaneGeometry(1,1,1,N),new T.MeshBasicMaterial({color:0xa1a6ac,side:T.DoubleSide}))
 rim.frustumCulled=false
 const other=rim.clone();other.geometry=rim.geometry.clone()
 mesh.add(rim,other)
 const f={id,c,g:c.getContext('2d'),map,geo,mesh,color,rows:[]}
 print(f,reader.open&&id<3);return f
}
let previous=-1
function resize(){
 resetInk()
 previous=-1
 w=innerWidth;h=innerHeight;W=.9*w/h;dpr=Math.min(devicePixelRatio,2,Math.sqrt(2900000/(w*h)))
 if(reader.open)fitReader()
 cam.aspect=w/h;cam.updateProjectionMatrix()
 const edge=Math.max(.79,W*.58+.11)
 Object.assign(key.shadow.camera,{left:-edge,right:edge,top:.85,bottom:-.85,near:.2,far:5});key.shadow.camera.updateProjectionMatrix()
 if(R){R.setPixelRatio(dpr);R.setSize(w,h,false)}else{view.width=w*dpr;view.height=h*dpr}
 texW=Math.min(3072,Math.max(1024,Math.ceil(w*dpr*1.38)),Math.floor(3072*W))
 texH=Math.round(texW/W)
 pitch=texH/Math.round(1/(Math.min(.064,W*.042)));hole=Math.min(texW*.0065,pitch*.205)
 for(let t of [normal,rough]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(texW/512,texH/512);t.needsUpdate=true}
 for(let f of faces){scene.remove(f.mesh);for(let side of f.mesh.children){side.geometry.dispose();side.material.dispose()}f.mesh.material.dispose();f.geo.dispose();f.map.dispose()}
 faces=Array.from({length:6},(_,i)=>make(i))
 render()
}
// Integrate the tangent of a unit-speed material curve, never its screen length.
// Each pair of opposing pleats has equal arc length and returns to the platen.
function shape(p,release=1){
 const phase=p-Math.floor(p),lift=release*Math.sin(PI*phase)**1.23
 let y=.5+p,z=0
 for(const f of faces){
  const pos=f.geo.attributes.position.array,col=f.color.array
  let first=y
  for(let i=0;i<=N;i++){
   let s=f.id+i/N,cell=Math.floor(s*3+.0000001),local=s*3-cell
   const center=(cell+.5)/3-p
   const strength=lift*Math.exp(-((center-.784)**2)/.159)
   const crease=Math.abs(Math.sin(6*PI*s))
   const bend=(reduced?.46:1.40)*strength
   const ao=1-(.019+.49*strength)*Math.exp(-crease*3.9)*(Math.cos(6*PI*s)>0?1:.15)-strength*.035
   f.rows[i]=[y,z,ao]
   if(f.id>=p-1.1&&f.id<p+2.1){
    for(let j=0;j<=M;j++){
     const u=j/M,k=(i*(M+1)+j)*3
     const ripple=.00055*Math.sin(u*19+s*6)+.00038*Math.sin(u*37-s*7)+.00024*Math.cos(u*54+s*17)
     const warp=(.0028+.001*Math.cos(s*9))*(2*u-1)**8
     pos[k+1]=y;pos[k+2]=z+ripple+warp+.00045*Math.cos(s*6*PI)*Math.exp(-crease*5)
     col[k]=col[k+1]=col[k+2]=ao
    }
   }
   if(i<N){
    let theta=bend*Math.tanh(10*Math.sin(2*PI*(local+1.5/N)))
    y-=Math.cos(theta)/N;z+=Math.sin(theta)/N
   }
  }
  f.mesh.visible=first>-.56&&y<.56
  if(f.mesh.visible){
   f.geo.attributes.position.needsUpdate=true;f.color.needsUpdate=true;f.geo.computeVertexNormals()
   f.mesh.children.forEach((side,edge)=>{
    const attr=side.geometry.attributes.position
    for(let i=0;i<=N;i++){
     const k=3*(i*(M+1)+edge*M)
     attr.setXYZ(i*2,pos[k],pos[k+1],pos[k+2])
     attr.setXYZ(i*2+1,pos[k]+(2*edge-1)*.00053,pos[k+1],pos[k+2]-.00145)
    }
    attr.needsUpdate=true
   })
  }
 }
}
// CPU projection of the same centreline when WebGL2 is unavailable.
function fallback(){
 let g=view.getContext('2d'),D=h*dpr
 g.setTransform(1,0,0,1,0,0);g.fillStyle=blue;g.fillRect(0,0,view.width,view.height)
 g.translate(view.width/2,view.height/2+impact*dpr)
 for(let f of faces)if(f.mesh.visible){
  for(let i=0;i<N;i++){
   let [y,z]=f.rows[i],[t,b]=f.rows[i+1]
   g.fillStyle='#003774';g.fillRect((-W/2+z*.65+.005)*D,(-y+z*.78+.009)*D,W*D,Math.max(1,(y-t+(b-z)*.78)*D+1))
  }
 }
 for(let f of faces)if(f.mesh.visible){
  for(let i=0;i<N;i++){
   const [y,z,a]=f.rows[i],[t,b]=f.rows[i+1],scale=distance/(distance-z)
   const width=W*D*scale,top=-y*D*scale,height=-t*D*distance/(distance-b)-top+.8
   if(height<=0)continue
   g.filter='brightness('+clamp((.54+.46*((y-t)+(b-z)*.8)*N)*a,.49,1.06)+')'
   g.drawImage(f.c,0,i*texH/N,texW,texH/N,-width/2,top,width,height)
  }
 }
 g.filter='none'
}
// The reader shares the main strip. Keep native links, selection and form controls.
let readOffset=0,readVelocity=0,openedAt=0,readLast=0
function advance(position,speed,target,dt,min,max){
 for(let i=0;i<6;i++){
  speed+=((target-position)*680-44*speed)*dt/6
  position=clamp(position+speed*dt/6,min,max)
 }
 return Math.abs(target-position)<.000035&&Math.abs(speed)<.0009?[target,0]:[position,speed]
}
// Project the live typesetting onto the same six half-folds per sheet.
// The original stays interactive and becomes the sole visible copy at rest.
let inkLayer
function resetInk(){
 inkLayer?.remove();inkLayer=null
 reader.firstElementChild?.style.removeProperty('opacity')
}
function foldInk(offset){
 const source=reader.firstElementChild
 if(Math.min(offset,1-offset)<.002||!source){if(inkLayer)resetInk();return}
 if(!inkLayer){
  inkLayer=document.createElement('div')
  inkLayer.setAttribute('aria-hidden','true')
  inkLayer.style.cssText='position:fixed;inset:0 5vw;overflow:hidden;pointer-events:none;perspective:'+distance*h+'px'
  for(let n=0;n<10;n++){
   const band=document.createElement('div'),copy=source.cloneNode(true)
   copy.removeAttribute('autofocus')
   copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
   copy.removeAttribute('tabindex')
   copy.querySelectorAll('a,select').forEach(el=>{
    el.tabIndex=-1;el.style.pointerEvents='auto'
    if(el.tagName==='SELECT')el.onchange=()=>{
     const original=source.querySelector('select')
     original.selectedIndex=el.selectedIndex;original.onchange();wake()
    }
   })
   copy.querySelectorAll('select').forEach(el=>el.selectedIndex=source.querySelector('select').selectedIndex)
   band.style.cssText='position:absolute;inset:0 0 auto;overflow:hidden;transform-origin:50% 0;height:'+(h/6+.15)+'px'
   band.append(copy);inkLayer.append(band)
  }
  reader.append(inkLayer);source.style.opacity='0'
 }
 const start=Math.floor(offset*6)
 for(let n=0;n<10;n++){
  const ix=start+n,f=faces[Math.floor(ix/6)],row=ix%6*N/6
  const [y,z]=f.rows[row],[end,depth]=f.rows[row+N/6]
  const band=inkLayer.children[n]
  band.style.transform='translate3d(0,'+((.5-y)*h)+'px,'+(z*h)+'px) rotateX('+Math.atan2(depth-z,y-end)+'rad)'
  band.firstChild.style.transform='translateY('+(-Math.floor(readOffset)*h-ix*h/6)+'px)'
 }
}
function turnPage(now){
 const dt=clamp((now-readLast)/1000,.001,.05);readLast=now
 const elapsed=clamp((now-openedAt)/610)
 const end=Math.max(0,(reader.scrollHeight-reader.clientHeight)/h)
 const next=clamp(reader.scrollTop/h,0,end)
 if(reduced)readOffset=next
 else if(elapsed<1&&!next&&readOffset<0)readOffset=T.MathUtils.smoothstep(elapsed,0,1)-1
 else [readOffset,readVelocity]=advance(readOffset,readVelocity,next,dt,-1,end)
 const offset=readOffset-Math.floor(readOffset)
 // Flatten the last partial fold without appending a blank sheet.
 const release=readOffset<0?1:T.MathUtils.smoothstep(end-readOffset,0,.18)
 shape(offset,release)
 if(release===0)resetInk()
 else foldInk(offset)
 previous=-1
 for(const f of faces)f.mesh.position.y=0
 if(R){R.shadowMap.needsUpdate=true;R.render(scene,cam)}else fallback()
 if(!reduced&&(readOffset!==next||readVelocity))wake()
}
function render(){
 if(reader.open){turnPage(performance.now());return}
 if(previous!==p){
  shape(p);previous=p
  if(R)R.shadowMap.needsUpdate=true
 }
 for(let f of faces)f.mesh.position.y=-impact/h
 if(R)R.render(scene,cam);else {fallback();if(fracture){view.getContext('2d').save();const c=view.getContext('2d');c.resetTransform();c.fillStyle=blue;c.beginPath();c.ellipse(view.width/2,view.height/2,punchSize()*view.height,punchSize()*view.height*.9,0,0,PI*2);c.fill();c.restore()}}
}
function paperFrame(now){
 raf=0
 if(reader.open){turnPage(now);return}
 let dt=clamp((now-last)/1000,.001,.05);last=now
 if(reduced)p=goal
 else [p,velocity]=advance(p,velocity,goal,dt,0,5)
 impact*=Math.exp(-dt*38)
 if(impact<.12)impact=0
 render()
 if(p!==goal||impact)wake()
}
function wake(){if(!raf)raf=requestAnimationFrame(paperFrame)}
function stamp(n,show,hit=false){
 letters=n;cursor=show;impact=hit?1.52:0;print(faces[0]);wake()
}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
let introRun=0,manualScroll=false
for(const event of ['wheel','touchmove','pointerdown','keydown']){
 addEventListener(event,()=>{manualScroll=true},{passive:true,capture:true})
}
function completeIntro(){
 introRun++
 finished=true
 if(letters!==6||cursor)stamp(6,false)
}
async function intro(){
 manualScroll=false
 const run=++introRun
 finished=false
 stamp(0,false)
 // Count time only while the page can paint, including tabs opened in background.
 const pause=async ms=>{
  let elapsed=0,last=0
  while(elapsed<ms){
   const now=await new Promise(requestAnimationFrame)
   if(run!==introRun)return false
   if(document.hidden){last=0;continue}
   if(last)elapsed+=Math.min(now-last,80)
   last=now
  }
  return true
 }
 if(!await pause(800))return
 stamp(0,true)
 for(let i=0;i<6;i++){
  if(!await pause([205,146,211,134,186,157][i]))return
  stamp(i+1,true,!reduced)
 }
 if(!reduced)for(let k=0;k<5;k++){
  if(!await pause(215))return
  stamp(6,k%2===1)
 }
 completeIntro()
}
const navyLogo=new Image()
navyLogo.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDYwIDIyMCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJjaXJpbnQiPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0zMSAtODUpIj48ZyBmaWxsPSIjMDYxZDQyIj48cGF0aCBkPSJNMTU1IDEyNEgxMzRDMjQgMTI0LTkgMjcwIDkwIDI3MEgxMjBMMTMwIDIyOUgxMDRDNTggMjI5IDc4IDE2MiAxMjcgMTYySDE0NlpNMjA3IDEyNEgyMzFRMjQ2IDEyNCAyNDEgMTM5TDIzOCAxNTFRMjM1IDE2MiAyMjIgMTYySDE5OFpNMTgzIDIyOUgyMThRMjMxIDIyOSAyMjggMjQyTDIyNCAyNThRMjIxIDI3MCAyMDcgMjcwSDE3M1oiLz48L2c+PHBhdGggZmlsbD0iIzA2MWQ0MiIgZD0iTTE1MiA4N0gyMTZDMjMxIDg3IDIzMCAxMDkgMjE1IDEwOUgyMDRMMTYxIDI4M0gxNzNDMTg4IDI4MyAxODYgMzA0IDE3MyAzMDRIMTEwQzk1IDMwNCA5NyAyODMgMTExIDI4M0gxMjNMMTY1IDEwOUgxNTFDMTM2IDEwOSAxMzggODcgMTUyIDg3WiIvPjwvZz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMTEwIC01OCkiPjxnIGZpbGw9IiMwNjFkNDIiPjxwYXRoIGQ9Ik01MTkgMTI0SDU1MlE1NjcgMTI0IDU2MyAxMzlMNTYwIDE1MFE1NTcgMTYyIDU0NCAxNjJINDg4QzQyOSAxNjIgNDE4IDIyNyA0NjkgMjI3SDUzMVE1NDUgMjI3IDU0MSAyNDJMNTM3IDI1OVE1MzQgMjcxIDUyMCAyNzFINDUyQzM0OCAyNzEgMzY4IDEyNCA1MTkgMTI0WiIvPgo8cGF0aCBkPSJNNjAwIDEyNEg2MjRRNjM4IDEyNCA2MzQgMTM5TDYwOCAyNTlRNjA1IDI3MSA1OTIgMjcxSDU2OFE1NTQgMjcxIDU1NyAyNTdMNTgzIDEzN1E1ODYgMTI0IDYwMCAxMjRaIE03MzcgMTIzSDc2MFE3NzQgMTIzIDc3MCAxMzlMNzY3IDE1MVE3NjQgMTYyIDc1MSAxNjJINzI3UTcwMCAxNjIgNjk0IDE4N0w2NzkgMjU4UTY3NiAyNzEgNjY0IDI3MUg2MzlRNjI1IDI3MSA2MjggMjU4TDY0NiAxNzZRNjU4IDEyMyA3MzcgMTIzWiBNODA2IDEyNEg4MzBRODQ1IDEyNCA4NDEgMTM5TDgxNSAyNTlRODEyIDI3MSA3OTkgMjcxSDc3NVE3NjAgMjcxIDc2MyAyNTdMNzkwIDEzN1E3OTMgMTI0IDgwNiAxMjRaIE04NDUgMjcxUTgzMSAyNzEgODM1IDI1Nkw4NTAgMTkwQzg2MCAxNDUgODkyIDEyMiA5NDUgMTIyQzEwMDAgMTIyIDEwMzAgMTQ5IDEwMTggMTk5TDEwMDUgMjU4UTEwMDIgMjcxIDk4OSAyNzFIOTY1UTk1MSAyNzEgOTU0IDI1N0w5NjggMTk1Qzk3NiAxNTMgOTA5IDE1NCA5MDAgMTkyTDg4NiAyNThRODgzIDI3MSA4NzEgMjcxWiBNMTA3OCA4MEgxMTAxUTExMTQgODAgMTExMCA5NEwxMTA2IDExNFExMTA0IDEyMiAxMTEyIDEyMkgxMTU1UTExNjkgMTIyIDExNjUgMTM3TDExNjIgMTQ5UTExNTkgMTYxIDExNDcgMTYxSDExMDFRMTA5NSAxNjEgMTA5NCAxNjhMMTA4NyAyMDFRMTA4MSAyMjYgMTExMSAyMjZIMTE1NVExMTY5IDIyNiAxMTY1IDI0MEwxMTYxIDI1OFExMTU4IDI3MCAxMTQ1IDI3MEgxMDk1UTEwMjAgMjcwIDEwMzcgMjAwTDEwNjAgOTRRMTA2MyA4MCAxMDc4IDgwWiIvPjwvZz4KPHBhdGggZmlsbD0iIzA2MWQ0MiIgZD0iTTYxNCA2NUg2MzVRNjUwIDY1IDY0NiA4MEw2NDIgOTdRNjM5IDExMSA2MjUgMTExSDYwNFE1OTAgMTExIDU5MyA5N0w1OTcgNzlRNjAwIDY1IDYxNCA2NVogTTgyMSA2NUg4NDJRODU3IDY1IDg1MyA4MEw4NDkgOTdRODQ2IDExMSA4MzIgMTExSDgxMVE3OTcgMTExIDgwMCA5N0w4MDQgNzlRODA3IDY1IDgyMSA2NVoiLz48L2c+PC9zdmc+'
function menuStep(){return Math.min(.082,((w<760?17*1.7:18*1.75)+16)/h)}
function menuY(i){return .254+i*menuStep()}
async function start(){
 await navyLogo.decode()
 await Promise.all([document.fonts.load('400 100px "IBM Plex Sans"'),document.fonts.load('100px "Space Mono"'),document.fonts.load('700 100px "Space Mono"'),document.fonts.load('bold 100px "IBM Plex Sans"')])
 scrollTo(0,0)
 finished=!!location.hash&&location.hash!=="#home";letters=finished?6:0
 goal=p=clamp(scrollY/(document.documentElement.scrollHeight-innerHeight))*5
 resize();ready=true
 ScrollTrigger.create({start:0,end:'max',onUpdate(self){
  if(!finished&&!manualScroll&&self.progress>0){
   goal=0;scrollTo(0,0);return
  }
  goal=self.progress*5
  if(goal>.12&&!finished)completeIntro()
  wake()
 }})
 route()
}
let timer
addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(ready){resetPunch();resize();ScrollTrigger.refresh();if(showing&&!stageReady)puncture(1)}},130)})
view.addEventListener('webglcontextrestored',()=>{if(ready)resize()})
function go(page){
 scrollTo(0,Math.round(page*(document.documentElement.scrollHeight-innerHeight)/5))
}
function hit(e){
 if(!ready)return -1
 let x=(e.clientX/w-.05)/.90,y=e.clientY/h+p
 if(R){
  if(Math.abs(p-Math.round(p))>.025){
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*e.clientX/w-1,1-2*e.clientY/h),cam)
  const obj=ray.intersectObjects(faces.filter(f=>f.mesh.visible).map(f=>f.mesh),false)[0]
  if(!obj)return -1
  x=obj.uv.x;y=faces.findIndex(f=>f.mesh===obj.object)+1-obj.uv.y
  }
 }
 if(x<.06||x>.94)return -1
 if(y>=1&&y<2){
  if(y<1.19)return x<.49?0:-1
  const n=rows[Math.round((y-1.254)/menuStep())]??-1;return n>=0&&n<=3&&x>(w<760?.73:.70)?n+80:n
 }
 if(y>=3&&y<3.89)return 77
 if(y>5.56&&y<5.69&&x<.75)return 76
 if(y>=2&&y%1>.897&&x<.35)return 75
 return -1
}
function select(i){
 if(i===active)return
 active=i;print(faces[1]);wake()
}
let showing=false,frame,lip,exitButton,src,stageReady=false
function motionSource(){
 if(src)return src
 const pack=window.ciPack;window.ciPack=null
 const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
 const read=s=>new TextDecoder().decode(decode(s))
 const url=(data,type)=>URL.createObjectURL(new Blob([data],{type}))
 const urls={}
 for(const [name,data] of Object.entries(pack)){
  if(name==='source'||name==='three.module.js')continue
  urls[name]=url(decode(data),name.endsWith('.js')?'text/javascript':name.endsWith('.ttf')?'font/ttf':name.endsWith('.webp')?'image/webp':'application/octet-stream')
 }
 urls['three.module.js']=url(read(pack['three.module.js']).replaceAll('./three.core.js',urls['three.core.js']),'text/javascript')
 src=read(pack.source).replace(/(?:\.\/)?v1\/([\w.-]+\.(?:js|webp|ttf))/g,(_,n)=>urls[n])
 .replace("fetch('v1/'+name+'.bin')","fetch(("+JSON.stringify(urls)+")[name+'.bin'])")
 .replace('camera.lookAt(target);','camera.position.sub(target).multiplyScalar(1+0.68*(window.entryDepth||0)).add(target);camera.lookAt(target);')
 .replace("parent.scrollBy({top:dy,behavior:motionMedia.matches?'instant':'smooth'});","parent.finishStory(dir<0?2:4);")
 return src
}
let portal,play,fracture
const punchSize=()=>Math.min(.145,W*.275)
function resetPunch(){
 if(!fracture)return
 scene.remove(fracture);fracture.geometry.dispose();fracture.material.map.dispose();fracture.material.dispose()
 fracture=null;previous=-1
}
function puncture(u){
 const f=faces[3],r=punchSize()
 const cuts=[0,.41,1.19,1.96,2.3,3.15,3.74,4.68,5.27,5.97,2*PI]
 const hash=i=>{let q=Math.sin(819*i+1.234)*47583;return q-Math.floor(q)}
 if(!fracture){
  // Use the unbroken sheet as the material source, including its crease lines.
  const copy=canvas(texW,texH);copy.getContext('2d').drawImage(f.c,0,0)
  const mat=f.mesh.material.clone();mat.map=texture(copy,true);mat.vertexColors=false
  const pos=[],uv=[],indices=[],params=[],g=f.g
  g.save();g.globalCompositeOperation='destination-out';g.beginPath()
  const J=14
  for(let k=0;k<cuts.length-1;k++){
   const count=Math.ceil((cuts[k+1]-cuts[k])*84)
   for(let i=0;i<=count;i++){
    const t=i/count,a=cuts[k]*(1-t)+cuts[k+1]*t,dx=Math.cos(a),dy=Math.sin(a)
    const tooth=Math.sin(PI*t)**.67
    const rn=r*(1+.056*Math.sin(3*a)+.078*Math.cos(5*a)+.043*Math.sin(12*a)+.016*Math.sin(31*a)+.002*(hash(i+k*800)-.5)*tooth)
    const length=rn*(.036+tooth*(.16+.45*hash(k+3))*(.75+.4*t)+.013*Math.sin(23*a))
    const x=dx*rn*1.14,y=dy*rn
    g.lineTo((.5+x/W)*texW,(.5-y)*texH)
    const offset=pos.length/3
    for(let j=0;j<=J;j++){
     const m=j/J+(j===J?.067*(hash(i+401*k)-.5):0),d=m*length
     params.push([x,y,dx,dy,length,m,k,t])
     pos.push(x,y,0);uv.push(.5+(x-d*dx)/W,.5+y-d*dy)
     const l=offset+j
     if(i&&j)indices.push(l-J-2,l-J-1,l,l-J-2,l,l-1)
    }
   }
  }
  g.closePath();g.fill();g.restore();f.map.needsUpdate=true
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
  fracture=new T.Mesh(geo,mat);fracture.userData.params=params
  fracture.castShadow=fracture.receiveShadow=true;fracture.frustumCulled=false;scene.add(fracture)
 }
 const geo=fracture.geometry,attr=geo.attributes.position
 fracture.userData.params.forEach(([x,y,dx,dy,len,m,k,t],i)=>{
  const time=clamp(u*(1.3+.5*hash(k)))
  const spring=1-Math.exp(-6*time)*Math.cos(12*time)
  const angle=(1.25+1.31*hash(27+k)+.23*Math.sin(t*6+k))*spring
  const arc=angle*(.4+.69*m)
  const d=len*m*Math.cos(arc),z=len*m*Math.sin(arc)*.68
  attr.setXYZ(i,x-d*dx,y-d*dy,z+.00025)
 })
 attr.needsUpdate=true;geo.computeVertexNormals()
 if(R)R.shadowMap.needsUpdate=true
 render()
}
const blueSpace=scene.background
function resetView(){
 clearPassage()
 cam.position.set(0,0,distance);cam.rotation.set(0,0,0)
 cam.near=.1;cam.updateProjectionMatrix()
 scene.background=blueSpace;view.style.zIndex='';view.style.transform='';view.style.visibility=''
}
let passage
function buildPassage(){
 // One tractor-fed strip folds in depth, then curves up into the opening sheet.
 const width=Math.min(.49,.34*cam.aspect),N=18,rows=344
 const stock=canvas(768,1536),g=stock.getContext('2d')
 g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,768,1536)
 for(const x of [24,744]){
  g.strokeStyle='rgba(6,29,66,.16)';g.setLineDash([3,5]);g.beginPath();g.moveTo(x===24?47:721,0);g.lineTo(x===24?47:721,1536);g.stroke()
  g.globalCompositeOperation='destination-out'
  for(let y=24;y<1536;y+=48){g.beginPath();g.arc(x,y,9,0,2*PI);g.fill()}
  g.globalCompositeOperation='source-over'
 }
 const map=texture(stock,true);map.wrapT=T.RepeatWrapping
 const geometry=new T.PlaneGeometry(width,5.8,N,rows)
 const tint=new T.BufferAttribute(new Float32Array((N+1)*(rows+1)*3),3)
 geometry.setAttribute('color',tint)
 const {position:pos,uv}=geometry.attributes
 const ds=5.8/rows
 for(let j=0;j<=rows;j++)for(let i=0;i<=N;i++)uv.setXY(j*(N+1)+i,i/N,j*ds/(2*width))
 passage=new T.Mesh(geometry,new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.48,side:T.DoubleSide}))
 passage.frustumCulled=false
 passage.userData.unroll=(u,z)=>{
  // Advance a single bend through material space. Arc length and UVs stay fixed.
  const settle=T.MathUtils.smoothstep(u,.64,.94)
  const front=Math.max(1.32,1.62-z+.32*Math.sin(PI*u))
  let y=-.195,d=-.036
  for(let j=0;j<=rows;j++){
   const s=j*ds,delta=s-front
   const turn=T.MathUtils.smoothstep(delta,-.54,.61)
   const wave=Math.exp(-((delta+.55)**2)/.32)
   // A pair of equal panels shares a hinge angle. Unlock pairs in feed order.
   const feed=1-T.MathUtils.smoothstep(u,.65,.745)
   const panel=23, pair=2*panel
   const phase=PI*(j-.5)/panel
   const fold=Math.floor((j-.5)/pair)-2
   // The three creases share no motion intervals. Each rests flat for 24 ms.
   const start=.36+fold*.10
   const tension=fold>=0&&fold<3 ? 1-T.MathUtils.smoothstep(u,start,start+.09) : 0
   const hinge=Math.tanh(10*Math.sin(phase))
   const bend=(1-settle)*(.51*Math.exp(-((delta+.33)**2)/.19)-1.39*turn-.075*wave)
   const theta=.155*tension*hinge+bend*(1-feed)-feed*1.38*T.MathUtils.smoothstep(s,5*pair*ds,5*pair*ds+.34)
   if(j){y+=Math.sin(theta)*ds;d-=Math.cos(theta)*ds}
   const light=.935-tension*(.065*hinge+.20*Math.exp(-6*Math.abs(Math.sin(PI*j/panel))))-.23*Math.sin(2*theta)-.12*wave*(1-settle)
   // Match the lit stock on the first sheet, retaining the white handoff.
   const cool=1-T.MathUtils.smoothstep(u,.745,.91)
   const shade=.935+(light-.935)*.62
   for(let i=0;i<=N;i++){
    const k=j*(N+1)+i,x=i/N-.5
    pos.setXYZ(k,width*x,y+x*.024*wave*(1-settle)*(1-feed),d)
    tint.setXYZ(k,T.MathUtils.lerp(light*.988,shade*.84,cool),T.MathUtils.lerp(light,shade*.88,cool),T.MathUtils.lerp(light*1.01,shade*.92,cool))
   }
  }
  tint.needsUpdate=pos.needsUpdate=true
  passage.material.color.setScalar(1+.62*T.MathUtils.smoothstep(u,.84,.99))
 }
 scene.add(passage)
}
function clearPassage(){
 if(passage){scene.remove(passage);passage.geometry.dispose();passage.material.map.dispose();passage.material.dispose();passage=null}
 floor.visible=true;scene.background=blueSpace
}
function travel(u){
 const ease=T.MathUtils.smoothstep
 const q=u+.13*Math.sin(PI*u),v=q*q*(3-2*q)
 const z=distance-(distance+3.58)*v
 const bank=ease(u,.27,.53)*(1-ease(u,.59,.9))
 const land=ease(u,.63,.955)
 const hover=Math.min(.39,.72*cam.aspect)
 cam.position.set(-.048*bank,.02*bank+(hover-.195)*land,z)
 cam.rotation.set(-.112*bank-PI*.5*land,-.034*bank,-.058*bank)
 cam.near=.003;cam.updateProjectionMatrix()
 if(R){
  if(!passage)buildPassage()
  passage.visible=z<1.35
  if(passage.visible){
   const unfold=ease(1.35-z,0,1.38)
   passage.position.y=-.44*(1-unfold)
   passage.userData.unroll(u,z)
   floor.visible=z>.035
  }
  R.render(scene,cam)
 }else{
  view.style.transform='scale('+distance/Math.max(.08,z)+')'
  if(z<.35){view.style.visibility='hidden';portal.style.backgroundColor='rgb('+Math.round(255*v)+','+Math.round(175+80*v)+',255)'}
 }
}
window.finishStory=(dest=1)=>{
 if(!showing)return
 refreshMenu();resetView();resetPunch();showing=false;stageReady=false;print(faces[3]);wake()
 portal.remove();lip.remove();play.remove();exitButton.remove();frame=null
 document.documentElement.style.overflow='';document.body.style.cursor=''
 go(dest);wake()
}
function enterStory(){
 if(showing)return
 showing=true;print(faces[3]);wake();go(3);document.body.style.cursor='auto'
 document.documentElement.style.overflow='hidden'
 const current=portal=document.createElement('div')
 portal.style.cssText='position:fixed;inset:0;z-index:5;clip-path:circle(0);pointer-events:none;background:#00afff'
 lip=canvas(w*devicePixelRatio,h*devicePixelRatio);lip.style.zIndex=6
 play=document.createElement('button')
 play.style.cssText='position:fixed;top:79%;left:50%;transform:translate(-50%,-50%);font:700 clamp(20px,2vw,32px) "IBM Plex Sans";color:#061d42;background:none;border:none;cursor:pointer;padding:12px 22px;z-index:7'
 play.hidden=true;play.textContent='PLAY >'
 exitButton=document.createElement('button');exitButton.textContent='×';exitButton.setAttribute('aria-label','Return to index')
 exitButton.style.cssText='position:fixed;right:0;top:45%;font:28px "IBM Plex Sans";color:white;background:#061d42;border:0;width:38px;height:44px;cursor:pointer;z-index:7'
 exitButton.onclick=e=>{e.stopPropagation();window.finishStory()}
 exitButton.hidden=true
 document.body.append(portal,lip,play,exitButton)
 const alive=()=>showing&&current===portal
 let began=0
 function rip(now){
  if(!alive())return
  if(!began&&Math.abs(p-3)<.003)began=now
  if(!began){requestAnimationFrame(rip);return}
  const u=reduced?1:clamp((now-began-380)/900)
  if(u>0&&u<.14){
   previous=-1;shape()
   const geo=faces[3].geo,a=geo.attributes.position
   for(let i=0;i<a.count;i++){
    let rr=Math.hypot(a.getX(i),a.getY(i))/punchSize()
    a.setZ(i,a.getZ(i)+.075*(u/.14)**2*Math.exp(-rr*rr*1.4))
   }
   geo.computeVertexNormals();a.needsUpdate=true;if(R)R.shadowMap.needsUpdate=true;render()
  }else if(u>=.14){
   if(!fracture)previous=-1
   puncture((u-.14)/.86)
  }
  if(u<1)requestAnimationFrame(rip)
  else play.hidden=false
 }
 requestAnimationFrame(rip)
 play.onclick=async e=>{
  e.stopPropagation();if(play.disabled)return
  play.disabled=true;play.textContent='LOADING...'
  try{
   if(!src&&!window.ciPack)await new Promise((ok,fail)=>{
    const script=document.createElement('script')
    script.src='./motion-assets.js';script.onload=ok;script.onerror=fail;document.head.append(script)
   })
   if(!alive())return
   frame=document.createElement('iframe');frame.title='WHY CIRINT'
   frame.style.cssText='display:block;width:100%;height:100%;border:none;opacity:0;pointer-events:none'
   frame.srcdoc=motionSource();portal.append(frame)
   const init=performance.now()
   let startAt=0
   function run(now){
    if(!alive())return
    const doc=frame.contentDocument
    if(!startAt){
     if(now-init>20000){retry();return}
     if(!doc?.body?.dataset.webgl||doc.querySelector('#splash')){requestAnimationFrame(run);return}
     frame.contentWindow.addEventListener('keydown',e=>{if(e.key==='Escape'&&!doc.querySelector('dialog[open]'))window.finishStory()})
     startAt=now;play.hidden=true
     view.style.zIndex='6';portal.style.background='#fff';portal.style.clipPath='none'
    }
    const u=reduced?1:clamp((now-startAt)/2400)
    if(u<1){travel(u);requestAnimationFrame(run)}
    else{
     travel(1)
     clearPassage()
     const destination=frame
     destination.contentWindow.startFirstScene?.()
     requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!alive())return
      destination.style.opacity='1';view.style.visibility='hidden'
      portal.style.pointerEvents=destination.style.pointerEvents='auto';lip.remove()
      exitButton.hidden=false;stageReady=true;destination.focus()
     }))
    }
   }
   requestAnimationFrame(run)
  }catch{retry()}
  function retry(){if(alive()){frame?.remove();play.disabled=false;play.textContent='RETRY >'}}
 }
}
function refreshMenu(){active=-1;print(faces[1]);wake()}
function openEntry(i){
 if(reader.open)return
 if(showing){if(i===75&&!stageReady)window.finishStory();return}
 if(i<0)return
 if(i>=80&&i<=83){group=group===i-80?-1:i-80;refreshMenu();return}
 if(i===76){location.href='mailto:admin@cirint.com';return}
 if(i===0){group=0;refreshMenu()}
 if(i>=1&&i<=3){group=i;refreshMenu()}
 const key=i===77||i===70?'why-cirint':i===75||i===90?'index':routes[i]||slugs[i]
 if(!key)return
 if(location.hash==='#'+key)route();else location.hash=key
}
addEventListener('pointermove',e=>{
 if(reader.open||showing||!ready||e.pointerType==='touch')return
 const i=hit(e);document.body.style.cursor=i>=0?'pointer':'auto';select(rows.includes(i)?i:-1)
})
addEventListener('click',e=>openEntry(hit(e)))
addEventListener('keydown',e=>{
 if(!ready||reader.open)return
 if(showing){if(e.key==='Escape')window.finishStory();return}
 if(e.key==='Escape'){openEntry(90);return}
 if(Math.abs(p-1)<.25){
  if(e.key==='Tab'){e.preventDefault();select(rows[(rows.indexOf(active)+(e.shiftKey?rows.length-1:1))%rows.length])}
  if(e.key==='Enter'&&active>=0)openEntry(active)
  if(e.key==='ArrowRight'&&active>=0&&active<=3)openEntry(active+80)
 }
})
const articles={"a-factory-that-improves-itself": ["A Factory That Improves Itself", "Once a week the factory asks itself what to change. Anyone can propose an improvement, but it has to win on problems it has never seen, and it can never touch the judge.", "\n  \n<p>A factory that only builds products gets old. Ours also has a loop that runs on itself: record, review, propose, test, admit, observe.</p>\n<ol>\n<li><b>Record.</b> Every piece of rework is written down with its reason.</li>\n<li><b>Review.</b> Once a week we look at which warning lights are on.</li>\n<li><b>Propose.</b> Each proposal changes exactly one thing.</li>\n<li><b>Test.</b> The old and new versions solve the same held-out problems.</li>\n<li><b>Admit.</b> Anything not proven better is sent back.</li>\n<li><b>Observe.</b> If things get worse after a change, it is withdrawn.</li>\n</ol>\n<p>At the center of the loop is the judge, and the AI cannot change it.</p>\n<h2>Seven warning lights</h2>\n<ul>\n<li>A failure left nothing behind (one time is enough).</li>\n<li>A station's first-pass rate falls below 80%.</li>\n<li>A part is rejected after being checked in (twice).</li>\n<li>The same equipment causes the same kind of rework (three times).</li>\n<li>More than 10% of tests could not run.</li>\n<li>The AI's self-reported confidence runs more than 20 points above its actual pass rate.</li>\n<li>A deferred test case has expired.</li>\n</ul>\n<p>Lights look at the last ten projects only. When the problem is fixed, the light goes out by itself. Once a month we also delete rules that no longer earn their place: a factory that only ever adds rules slows down.</p>\n\n"], "only-what-passed-moves-on": ["Only What Passed Moves On", "A station can only take parts that have been inspected and stored. Five possible verdicts, a fingerprint on everything, and rollbacks that don't throw away good work.", "\n  \n<p>\"It works on my bench\" is not a handoff. In the factory, a station can only take parts that passed inspection and were checked into the store, each with a receipt saying what went into it, which versions, and who verified it.</p>\n<h2>Five verdicts</h2>\n<ul>\n<li><b>Pass.</b> The part is checked in and the next station can draw it.</li>\n<li><b>Fail.</b> The reason is written down and the part goes back to be fixed. Each failure gets an identifier. After five rounds at the same station, the line stops and a person steps in.</li>\n<li><b>Couldn't test.</b> A test rig lost power, say. That is not a failure, and nobody is allowed to \"fix\" code that was never shown to be wrong. The part waits for the rig. Three in a row, and a person steps in.</li>\n<li><b>Changed after check-in.</b> Everything in the store carries a fingerprint; change one character and it no longer matches. The whole line stops until the original is restored or the part is redone.</li>\n<li><b>Released with a known gap.</b> A test that hasn't run yet is labeled as a concession. The label follows the part all the way to the finished product, and a person decides whether it ships.</li>\n</ul>\n<h2>Going back without starting over</h2>\n<p>When a problem sends a product back, say to the source station, everything upstream of that point stays valid. Only the stations after it are redone, with their version numbers bumped. In the field, the rule is the same in spirit: when something goes wrong, roll back to the last signed version first, then find the cause.</p>\n\n"], "every-failure-buys-something-back": ["Every Failure Buys Something Back", "A failure that leaves nothing behind will happen again. How each kind of failure is turned into something reusable, and why real hardware outranks every other source of truth.", "\n  \n<p>Failures are the most expensive thing the factory produces, so we insist on getting something back for each one. What comes back depends on why it failed.</p>\n<ul>\n<li><b>The datasheet was silent or wrong</b> \u2192 a knowledge card, settled on real hardware. Nobody falls into the same hole twice.</li>\n<li><b>Parameters were unstable</b> \u2192 a verified configuration. Next time we start from a value known to work and tune fewer rounds.</li>\n<li><b>Inspection missed it</b> \u2192 a new test case. The same class of bug gets caught earlier from then on.</li>\n<li><b>The method was wrong</b> \u2192 an improvement to a piece of equipment, merged once it is shown to help. Every station that uses it benefits.</li>\n<li><b>It was just a trick</b> \u2192 a note in that station's notebook. If the trick keeps coming up, it graduates into the equipment.</li>\n</ul>\n<p>If none of these is needed, the reason has to be written down. \"Nothing to learn\" is a claim like any other.</p>\n<h2>A ladder of evidence</h2>\n<p>Embedded knowledge comes from sources that often disagree. We rank them, from least to most trusted:</p>\n<ol>\n<li>AI inference</li>\n<li>Black-box observation</li>\n<li>Design-house code</li>\n<li>Vendor code</li>\n<li>Datasheets and errata</li>\n<li>Measurement on real hardware</li>\n</ol>\n<p>When claims conflict, the real board decides. Over time this is what fills the knowledge base: not opinions about hardware, but recorded facts about it.</p>\n\n"], "the-judge-is-not-the-worker": ["The Judge Is Not the Worker", "In our factory, AI does the work and machines do the judging, and the AI cannot change the judge. Why we split every tool into process equipment and inspection equipment.", "\n  \n<p>Ask a model whether its own code is correct and it will usually say yes. That is not a property of any particular model; it is what happens whenever the worker also grades the work. So the first design rule of the factory is a separation of powers.</p>\n<h2>Two kinds of equipment</h2>\n<p><b>Process equipment</b> tells the AI how to do a job: parse a datasheet, probe a board, match an upstream driver, generate a device tree, tune display timing, tune a camera ISP, package a release. Each is a written procedure the AI follows. Process equipment is allowed to improve itself, but only after it proves the new version is better.</p>\n<p><b>Inspection equipment</b> decides whether the job was done right: reproducible builds, static gates, simulation, a farm of real boards for hardware-in-the-loop tests, observability capture, long-duration stress tests, a security sandbox, an evaluation set for the factory itself, and an evidence store that signs releases. Only people can change inspection equipment. If the AI could edit it, it would be marking its own exam.</p>\n<h2>Nobody declares victory</h2>\n<p>An AI saying \"done\" counts for nothing. A station is passed when the inspection equipment, and where the risk calls for it a person, says so. The verdict is recorded with what went in, which versions, and who checked it.</p>\n<p>Each piece of equipment exists exactly once and is borrowed by the stations that need it. When a tool gets better, every station that uses it gets better at the same time, which is a large part of why the factory speeds up.</p>\n\n"], "why-it-compounds": ["Why It Compounds", "Models, prompts and process diagrams can be copied. Records from real boards and real projects cannot. What we expect to prove at the 1st, 5th, 10th and 20th product.", "\n  \n<p>Most of what makes an AI system visible is easy to copy: the model, the prompts, the flowchart. What sits below the waterline is not: hardware truths measured on real boards, a catalog of failures and bad samples, bring-up that gets cheaper with each product, an evidence chain customers can inspect, and a team that can take over any station.</p>\n<h2>The flywheel</h2>\n<p>Get it right the first time, more often. That makes us faster and cheaper, which lets us take on more products. More products leave more records from real hardware, which means more can be reused directly, which makes getting it right the first time easier still. A newcomer has to start again from product number one.</p>\n<h2>What each milestone has to prove</h2>\n<ul>\n<li><b>Product 1.</b> Make it through the full line and measure the first baseline of hardware time.</li>\n<li><b>Product 5.</b> At least three stations are stable. If not, failures are not turning into test cases.</li>\n<li><b>Product 10.</b> Hardware time is under half of product 1. If not, check whether knowledge is actually being reused.</li>\n<li><b>Product 20.</b> More than half of projects need only reuse or parameter changes, and a new engineer can take over a station within a week.</li>\n</ul>\n<p>These are targets, not results. We will revise them against what the first product actually measures, and publish what we learn.</p>\n\n"], "reuse-retune-rewrite": ["Reuse, Retune, Rewrite", "The cheapest driver is the one you don't write. How the factory decides, component by component, whether to reuse proven code, change its parameters, or write something new.", "\n  \n<p>Most of the code a new board needs already exists somewhere: upstream in the kernel, in a vendor's reference design, in a previous product. The question is never \"can the AI write a driver?\" It is \"should anyone write one at all?\"</p>\n<h2>Three answers, in order of preference</h2>\n<ul>\n<li><b>Reuse.</b> A proven driver or configuration fits as is. This is the default and the goal.</li>\n<li><b>Retune.</b> The code is right but the parameters are not: timing, voltages, register values, ISP settings. We change numbers, not logic.</li>\n<li><b>Rewrite.</b> Only when nothing proven fits do we generate new code, and new code then faces the strictest inspection in the line.</li>\n</ul>\n<h2>Deciding needs facts, not guesses</h2>\n<p>Picking the right answer depends on knowing what is actually on the board. That is why selection comes after the board has been probed on real hardware, not just read off a schematic. When sources disagree (the datasheet says one thing, the vendor code another) the factory designs a small experiment and lets the real board settle it.</p>\n<p>Over time, the share of components that land on \"reuse\" or \"retune\" is one of the clearest signs that the factory is learning. By the twentieth product, we expect more than half of projects to be reuse or parameter changes only.</p>\n\n"], "embedded-software-factory": ["An Embedded Software Factory", "How we plan to turn board documentation into signed, traceable firmware and reuse verified findings to reduce work on the next board.", "\n  \n<p>Every new camera, display, or in-car screen needs the same thing before it can ship: software that actually works on <em>this</em> board. Today that work is done by a few experienced engineers reading datasheets, digging through vendor drivers and tuning parameters on real hardware. What they learn mostly stays in their heads. The next product starts almost from zero.</p>\n<p>We think AI changes what is possible here, but not by writing more code faster. The hard part of embedded work is not typing; it is knowing what is true about a particular piece of silicon, and proving that the result is right. So we are building a factory, not an assistant.</p>\n<h2>Ten stations</h2>\n<p>A product moves through ten stations. Each one has a clear input, a clear output, an owner, and a definition of \"done\" that a machine can check.</p>\n<ol>\n<li><b>Specification.</b> What the product must do, what it is, and which documents are missing.</li>\n<li><b>Board profile.</b> What is really on the board, probed on hardware rather than assumed from a schematic.</li>\n<li><b>Selection.</b> For every component: reuse, retune, or write new. Reuse wins whenever it can.</li>\n<li><b>Source.</b> Device trees, configuration and, only when needed, new drivers.</li>\n<li><b>Functional firmware.</b> Function proved by builds, static gates, simulation and hardware-in-the-loop tests.</li>\n<li><b>Release candidate.</b> Display timing, camera ISP, performance and power tuned to a robust optimum, then frozen.</li>\n<li><b>Soak-tested build.</b> Nothing is changed here; the candidate has to prove it stays stable.</li>\n<li><b>Approval.</b> Risk decides who has to sign off.</li>\n<li><b>Signed build.</b> Only the exact build that was tested gets signed, and it ships in small steps.</li>\n<li><b>Field.</b> Telemetry from devices is triaged and compared against the previous version.</li>\n</ol>\n<h2>The ground floor is knowledge</h2>\n<p>Underneath the stations sits a shared knowledge base: conclusions distilled from datasheets, vendor code and, above all, measurements on real boards. Every station reads from it, and every failure writes back to it. The thicker that foundation gets, the faster everything above it moves.</p>\n<p>The result we care about is simple to state: products that can be traced, rolled back to the previous signed version, and that take less hardware time to bring up with every product the factory finishes.</p>\n\n"]}
const slugs=['home','research','insights','about','join-us','contact']
const routes={10:'overview',11:'articles',12:'demonstrations',20:'perspectives',21:'engineering',22:'explainers',30:'vision',31:'our-story',32:'company'}
const link=(slug,title)=>'<a class="entry" href="#'+slug+'">'+title+' <span>→</span></a>'
const mail=(subject,label)=>'<a class="entry" href="mailto:admin@cirint.com?subject='+encodeURIComponent(subject)+'">'+label+' ↗</a>'
const list=(i)=>subMenu[i].map((name,j)=>link(routes[i*10+j],name)).join('')
const pages={
 research:['Research','How much of yesterday’s software can survive a change in hardware?',list(1)],
 insights:['Insights','Notes on the choices behind everyday electronic devices.',list(2)],
 about:['About','Circuit Intelligence explores how AI can learn to work with unfamiliar hardware.',list(3)],
 overview:['Research Overview','A new board changes what software needs to know.',`<h2>Identify the change</h2><p>Two displays can share a connector yet expect different reset timings. A schematic, a data sheet and a board on the bench answer different parts of the same question.</p><h2>Decide what to keep</h2><p>We study how AI could distinguish a reusable driver from one that needs a configuration change or new logic.</p><h2>Check on hardware</h2><p>A successful build leaves a question open. Does the screen wake reliably after repeated sleep cycles? A useful record ties that observation to the board and firmware tested.</p>`+link('articles','Read the research notes')+link('demonstrations','Explore a decision')],
 articles:['Research Articles','Seven notes on developing and verifying embedded software.',Object.entries(articles).map(([k,v])=>link(k,v[0])).join('')],
 demonstrations:['Demonstrations','What changes when a display is replaced?',`<p>Interactive illustration · No live hardware is connected. Choose a change to explore a possible engineering decision.</p><fieldset><legend>Display change</legend><select aria-label="Display change"><option>Same panel and wiring</option><option>Different reset timing</option><option>Different command set</option></select></fieldset><div aria-live="polite" id="result"></div>`+link('reuse-retune-rewrite','Read the reasoning')],
 perspectives:['Perspectives','The intelligence behind simplicity',`<p>Press a button to wake a screen. You expect your place in a message, the brightness you chose and a cursor exactly where you left it.</p><p>Those expectations survive a hardware revision. The timing between power, display and backlight may change. A single white flash can give the revision away.</p><h2>What should carry forward?</h2><p>We would start with the test that catches that flash. Preserving an ordinary moment for the person holding the device can be a demanding engineering goal.</p>`+link('engineering','How to investigate a blank screen')],
 engineering:['Engineering','A screen stays dark after a board revision.',`<h2>Keep one reference</h2><p>Record a working board, its firmware version and a repeatable wake sequence. Compare the new revision under the same conditions.</p><h2>Trace the first difference</h2><p>Check the connection, reset polarity and timing against the panel documentation. Identify where the two sequences first diverge before changing a driver.</p><h2>Make the fault repeatable</h2><p>Repeat cold starts and sleep cycles. Save the failing sequence with the fix so a future board can be checked against it.</p>`+link('demonstrations','Compare display changes')],
 explainers:['Explainers','A short guide to hardware adaptation.',`<h2>What is a driver?</h2><p>It translates software requests into operations a device understands. A display driver might send commands to set brightness or refresh an image.</p><h2>What is a device tree?</h2><p>It describes hardware and its connections to an operating system. On a supported platform, moving a pin may require only a configuration change.</p><h2>Why test on a board?</h2><p>Software can compile successfully while a display still fails to wake. Physical tests reveal whether timing and wiring agree with the assumptions in the code.</p>`+link('overview','Research Overview')],
 vision:['Vision','Bringing general-purpose AI into the electronic world.',`<p>We want AI to learn from engineering experience. A new device may combine familiar components in unfamiliar ways. Understanding those relationships could help AI decide what software to reuse and what needs a fresh test.</p><h2>Beyond one board</h2><p>Imagine teaching a camera to keep a runner in frame. Could the same model accomplish that task on a different device, with different controls? That ability to transfer experience is a long-term research goal.</p>`+link('our-story','WHY CIRINT')],
 'our-story':['Our Story','From board-level code to circuit intelligence.',`<p>Engineers once wrote the wiring of a board directly into source code. Later, a separate description could carry much of that information. Today a coding assistant can suggest an entire function.</p><p>One question connects these changes. What would AI need to understand about the board before writing the first line?</p>`+link('why-cirint','Explore the interactive timeline')],
 company:['Company','CIRINT stands for Circuit Intelligence.',`<p>Our research sits at the intersection of AI, electronics and embedded software. We study how knowledge from one hardware project could inform development on the next.</p><h2>Working with device teams</h2><p>We welcome concrete questions from engineers, researchers and device makers. A useful starting point is a hardware change and a behavior that must stay the same.</p>`+link('contact','Contact CIRINT')],
 'join-us':['Join Us','What have you built?',`<p>We welcome introductions from people working on embedded systems, machine learning and hardware verification.</p><h2>Introduce your work</h2><p>Share a project, a difficult engineering decision and the experiment that changed your mind. A public repository or a short write-up is useful. Please leave confidential material out.</p>`+mail('CIRINT — Introduction','Introduce yourself')],
 contact:['Contact','What hardware are you working on?',`<p>Write to <a href="mailto:admin@cirint.com">admin@cirint.com</a>. For a technical discussion, tell us which component is changing and what you need to preserve.</p>`+mail('CIRINT — Device partnership','Device partnerships')+mail('CIRINT — Research','Research inquiries')+mail('CIRINT — Media','Media inquiries')],
 ...articles
}
const reader=document.createElement('dialog')
function fitReader(){
 const source=reader.firstElementChild
 source.style.removeProperty('--space')
 source.classList.remove('compact','short')
 const gap=reader.clientHeight-source.offsetHeight
 if(gap<0&&gap>-140){
  source.classList.add('compact')
  if(source.offsetHeight>reader.clientHeight)source.classList.remove('compact')
 }else if(gap>0){
  if(gap>150)source.classList.add('short')
  const free=reader.clientHeight-source.offsetHeight-reader.clientHeight*.055
  const rows=source.querySelectorAll(':scope > .entry').length
  if(free>0)source.style.setProperty('--space',Math.min(28,free/(3+2*rows))+'px')
 }
}
reader.addEventListener('scroll',wake,{passive:true})
reader.id='reader';document.body.append(reader)
function route(){
 const key=location.hash.slice(1)
 if(showing)window.finishStory()
 const continuing=reader.open
 if(continuing){
  resetInk();reader.close()
  if(!pages[key])for(const f of faces.slice(0,3))print(f)
  previous=-1;wake()
 }
 if(key==='why-cirint'){completeIntro();history.replaceState(null,'','#index');enterStory();return}
 if(!key||key==='home'){
  go(0);goal=0;intro();return
 }
 completeIntro()
 if(!pages[key]){go(1);return}
 const [title,lead,copy]=pages[key]
 impact=0
 const parent=articles[key]?'articles':Object.keys(routes).find(k=>routes[k]===key)
 const back=parent==='articles'?parent:parent?slugs[Math.floor(parent/10)]:'index'
 reader.innerHTML='<div class="sheet" tabindex="-1" autofocus><nav><a href="#index">← INDEX</a><a href="#home">HOME</a></nav><h1>'+title+'</h1><p class="intro">'+lead+'</p>'+copy+'<footer>'+link(back,'Back to '+(pages[back]?.[0]||'index'))+'</footer></div>'
 if(!continuing)for(const f of faces.slice(0,3))print(f,true)
 openedAt=readLast=performance.now();readOffset=-1;readVelocity=0
 reader.showModal();reader.querySelector('.sheet').focus({preventScroll:true});reader.scrollTop=0;fitReader();turnPage(openedAt)
 const select=reader.querySelector('select')
 if(select){select.onchange=()=>{resetInk();const [head,body]=[['Reuse','Start with the existing driver. Confirm that the panel identity and startup sequence match.'],['Retune','Check whether the reset delay is configurable. Adjust it within the panel specification and repeat wake tests.'],['Adapt the driver','Look for a compatible driver first. If none fits, review the new commands and verify initialization on hardware.']][select.selectedIndex];reader.querySelector('#result').innerHTML='<h2>'+head+'</h2><p>'+body+'</p>';fitReader();wake()};select.onchange()}
}
reader.oncancel=e=>{e.preventDefault();location.hash='index'}
addEventListener('hashchange',route)

start()
