// A point-sampled tube follows a closed trefoil. Parallel rows rotate around the tangent.
(()=>{
const canvas=document.querySelector('#knot'),g=canvas.getContext('2d'),btn=document.querySelector('.motion')
const {sin,cos,PI,hypot,min,max}=Math, tau=PI*2
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let moving=!reduced.matches, visible=true, frame=0, time=0,last=0,w,h,scale,px=0,py=0,tx=0,ty=0
const rings=428, sides=62, count=rings*sides
const data=new Float32Array(count*6), order=Array.from({length:80},()=>[]), positions=new Float32Array(count*3)
let n=0
for(let i=0;i<rings;i++){
  const u=i*tau/rings
  const x=sin(u)+2*sin(2*u),y=cos(u)-2*cos(2*u),z=-1.17*sin(3*u)
  let a=cos(u)+4*cos(2*u),b=-sin(u)+4*sin(2*u),c=-3.51*cos(3*u)
  const len=hypot(a,b,c);a/=len;b/=len;c/=len
  const d=hypot(a,b),nx=-b/d,ny=a/d
  for(let j=0;j<sides;j++){
    const v=j*tau/sides+u*2
    const r=.79+.065*cos(3*u+.8)
    const vx=nx*cos(v)-c*ny*sin(v),vy=ny*cos(v)+c*nx*sin(v),vz=d*sin(v)
    data[n++]=x+r*vx;data[n++]=y+r*vy;data[n++]=z+r*vz
    data[n++]=vx;data[n++]=vy;data[n++]=vz
  }
}
const palette=Array.from({length:80},(_,i)=>{
  const f=i/79
  return 'rgba('+Math.round(169+min(1,f*1.9)*76)+','+Math.round(50+f*41)+','+Math.round(18+f*20)+','+(.19+.80*f)+')'
})
function draw(){
  const yaw=-.24+.18*sin(time*.53)+px*.22, pitch=.24+.14*cos(time*.45)+py*.2,roll=.44+.16*sin(time*.27)
  const A=cos(yaw),B=sin(yaw),C=cos(pitch),D=sin(pitch),E=cos(roll),F=sin(roll)
  const s=min(w/7.65,h/7.98)
  let left=w,right=0,top=h,bottom=0
  for(const list of order)list.length=0
  for(let k=0,l=0;k<data.length;k+=6,l+=3){
    const x=A*data[k]+B*data[k+2],z=A*data[k+2]-B*data[k],y=C*data[k+1]-D*z
    const depth=C*z+D*data[k+1], perspective=12/(12-depth)
    const facing=(A*data[k+5]-B*data[k+3])*C+data[k+4]*D
    const light=max(0,min(1,.46+depth*.15+facing*.28))
    positions[l]=w*.5+(x*E-y*F)*s*perspective
    positions[l+1]=h*.505+(y*E+x*F)*s*perspective
    left=min(left,positions[l]);right=max(right,positions[l])
    top=min(top,positions[l+1]);bottom=max(bottom,positions[l+1])
    positions[l+2]=max(.42,s*(.010+.012*light)*perspective)
    order[(light*79)|0].push(l)
  }
  g.clearRect(0,0,w,h)
  const fit=min(1,.905*w/(right-left),.88*h/(bottom-top))
  g.save()
  g.translate(w*.5,h*.495)
  g.scale(fit,fit)
  g.translate(-(left+right)/2,-(top+bottom)/2)
  for(let i=0;i<order.length;i++){
    g.fillStyle=palette[i];g.beginPath()
    for(const l of order[i]){
      const x=positions[l],y=positions[l+1],r=positions[l+2]
      g.moveTo(x+r,y);g.arc(x,y,r,0,tau)
    }
    g.fill()
  }
  g.restore()
}
function tick(now){
  if(!moving||!visible||document.hidden)return
  if(now-last>=39){
    time+=min(70,now-last)/1000;last=now
    px+=(tx-px)*.09;py+=(ty-py)*.09;draw()
  }
  frame=requestAnimationFrame(tick)
}
function play(){
  cancelAnimationFrame(frame)
  const label=moving?'暂停动画':'播放动画'
  btn.setAttribute('aria-label',label);btn.title=label;btn.querySelector('span').textContent=moving?'暂停':'播放'
  btn.querySelector('path').setAttribute('d',moving?'M8.5 6v12M15.5 6v12':'M7 5l11 7-11 7z')
  if(moving&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
}
function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;scale=min(2,devicePixelRatio||1)
  canvas.width=w*scale;canvas.height=h*scale;g.setTransform(scale,0,0,scale,0,0);draw()
}
canvas.addEventListener('pointermove',e=>{tx=e.offsetX/w*2-1;ty=e.offsetY/h*2-1})
canvas.onpointerleave=()=>{tx=ty=0}
btn.onclick=()=>{moving=!moving;play()}
document.addEventListener('visibilitychange',play)
reduced.onchange=()=>{moving=!reduced.matches;play()}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()}).observe(canvas)
new ResizeObserver(resize).observe(canvas)
resize();play()
})()
