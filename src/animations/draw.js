// Coordenadas em pixels lógicos. O canvas fica ampliado com nearest-neighbor.
const tau=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const frac=x=>x-Math.floor(x);
export function draw(c,fx,a,b,t,size){
 const {shape,color,variant:n}=fx,white="#fffbe6";
 const x=b.x,y=b.y,r=size,u=clamp(t/.64),pulse=Math.sin(Math.PI*t);
 const dot=(i,j,w=1,col=color)=>{
   c.fillStyle=col;c.fillRect(Math.round(i-w/2),Math.round(j-w/2),w,w);
 };
 function line(x0,y0,x1,y1,w=1,col=color){
  const len=Math.ceil(Math.hypot(x1-x0,y1-y0))||1;
  for(let i=0;i<=len;i++)dot(x0+(x1-x0)*i/len,y0+(y1-y0)*i/len,w,col);
 }
 function arc(cx,cy,rx,ry,start=0,end=tau,w=1,col=color){
  const count=Math.ceil(Math.abs(end-start)*Math.max(rx,ry)*1.3)+1;
  for(let i=0;i<=count;i++){
   const angle=start+(end-start)*i/count;
   dot(cx+Math.cos(angle)*rx,cy+Math.sin(angle)*ry,w,col);
  }
 }
 function rays(cx,cy,len,count){
  for(let i=0;i<count;i++){
   const angle=i*tau/count+.37;
   const dx=Math.cos(angle)*len,dy=Math.sin(angle)*len;
   line(cx+dx*.56,cy+dy*.56,cx+dx,cy+dy,1,i%3?color:white);
  }
 }
 function rune(cy,flat){
  const h=r*flat;
  arc(x,cy,r,h);arc(x,cy,r*.76,h*.76);
  for(let i=0;i<6;i++){
   const angle=tau*i/6+t*(n%2?1:-1);
   const pt=k=>[x+r*Math.cos(k),cy+h*Math.sin(k)];
   line(...pt(angle),...pt(angle+tau/3));dot(...pt(angle),2,white);
  }
 }
 c.save();c.globalAlpha=clamp((1-t)*4)*clamp(t*12);
 switch(shape){
  case "orb":case "volley":case "drain":{
   const reverse=shape==="drain",arrow=shape==="volley";
   const from=reverse?b:a,to=reverse?a:b;
   const count=arrow||reverse?n:1;
   for(let k=0;k<count;k++){
    const p=clamp(t/.7-k*.045);
    const pos=q=>[from.x+(to.x-from.x)*q,from.y+(to.y-from.y)*q+
     Math.sin(q*Math.PI)*(k-(count-1)/2)*r*.7+(reverse?Math.sin(q*tau+k)*r*.24:0)];
    const [cx,cy]=pos(p);
    for(let i=1;i<12;i++){const q=Math.max(0,p-i*.012);dot(...pos(q),i<6?2:1);}
    if(arrow){
     const d=Math.sign(to.x-from.x)||1;
     line(cx-10*d,cy,cx,cy,1,white);for(const j of [-3,3])line(cx,cy,cx-4*d,cy+j);
    }else{
     for(let i=0;i<6;i++)dot(cx+Math.sin(i+t*15)*(n+1),cy+Math.cos(i+t*15)*(n+1),2);
     dot(cx,cy,3,white);
    }
   }
   if(reverse)arc(x,y,r*(1-u),r*(1-u));
   break;
  }
  case "slash":
   for(let i=0;i<n;i++){
    const q=clamp((t-i*.08)*1.55),d=i%2?-1:1;
    const cx=x+d*r*(q*2-1),cy=y+r*(q*2-1);
    line(cx-d*r*.7,cy-r*.7,cx,cy,3);
    line(cx-d*r*.7,cy-r*.7,cx,cy,1,white);
   }break;
  case "slam":{
   const cy=y-r*2.8*(1-u*u);
   line(x,cy-r,x,cy,3,white);line(x-r*.6,cy,x+r*.6,cy,4+n);
   if(u===1)arc(x,y+r*.65,(t-.64)*r*4,(t-.64)*r);
   break;
  }
  case "summon":case "seal":
   rune(shape==="summon"?y+r*.9:y,shape==="summon"?.34:1);
   for(let i=0;i<15;i++)dot(x+Math.sin(i*31)*r,y+r*(1-2*frac(i*.37+t)),1+(i%2));
   break;
  case "wave":case "burst":
   for(let i=0;i<n;i++){const q=frac(t+i/n);arc(x,y,r*(.25+q),r*(.25+q));}
   rays(x,y,pulse*r*1.4,6+n*2);break;
  case "bones":case "shield":{
   const d=r*(.6+.4*pulse);
   arc(x,y,d,d*1.12,0,tau,2);arc(x,y,d-3,d*1.12-3,0,tau*t,1,white);
   if(shape==="bones")for(const sign of [-1,1]){
    line(x-sign*d*.52,y-d*.52,x+sign*d*.52,y+d*.52,2);
    for(const j of [-1,1])dot(x+j*sign*d*.52,y+j*d*.52,4,white);
   }else for(let i=0;i<n;i++)arc(x,y,d+3,d*1.12+3,i*tau/n+t*3,i*tau/n+t*3+.55,2,white);
   break;
  }
  case "lightning":case "beam":
   for(let i=0;i<n;i++){
    let px=x+(i-(n-1)/2)*7,py=0;
    for(let j=1;j<=12;j++){
     const cy=y*j/12;
     const cx=shape==="beam"?px:x+(j===12?0:Math.sin(j*45+Math.floor(t*13)+i*6)*r*.53);
     if(cy<=y*clamp(t*3)){line(px,py,cx,cy,3);line(px,py,cx,cy,1,white);}
     px=cx;py=cy;
    }
   }break;
  case "chains":case "roots":
   for(let k=0;k<4+n;k++){
    let px=x+r*Math.cos(k*5),py=y+r;
    for(let j=1;j<=12*u;j++){
     const cx=x+r*Math.cos(k*5+j*.24),cy=y+r-j*r/6;
     if(shape==="chains")arc(cx,cy,2,1.5);else line(px,py,cx,cy,j<6?2:1);
     px=cx;py=cy;
    }
   }break;
  case "fire":case "swarm":case "heal":
   for(let i=0;i<12+n*5;i++){
    const q=frac(i*.673+t),cx=x+r*Math.sin(i*11+t*(shape==="swarm"?7:1))*(shape==="fire"?1-q:.86);
    const cy=y+r*(1-2*q);
    if(shape==="heal"&&i%4===0){line(cx-2,cy,cx+2,cy);line(cx,cy-2,cx,cy+2,1,white);}
    else dot(cx,cy,shape==="fire"?Math.ceil(5*(1-q)):2,i%4?color:white);
   }break;
 }
 if(t>.55&&shape!=="drain")rays(x,y,(t-.55)*r*2,10);
 c.restore();
}
