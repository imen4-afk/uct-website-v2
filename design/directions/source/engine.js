// One face, as a height field. Every direction draws the SAME field with a different line system.
const G=(x,y,sx,sy)=>Math.exp(-(x*x)/(2*sx*sx)-(y*y)/(2*sy*sy));
const S=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
function halfW(y){return .84*(y>.15?1-.40*Math.pow(Math.min(1,(y-.15)/1.05),1.7):1)}
function inside(x,y){const w=halfW(y);const r=(x/w)**2+(y/1.2)**2;return 1-r}
let HOLES=true;function hole(x,y){if(!HOLES)return false;const ax=Math.abs(x);const u=(ax-.335)/.185,v=(y+.115+ (ax-.335)*.16)/.074;const e=Math.abs(v)<(1-u*u)&&Math.abs(u)<1;const m=Math.abs(x)<.24&&Math.abs(y-.60+x*x*.35)<.030*(1-(x/.24)**2);return e||m}
function H(x,y,orn){const i=inside(x,y);if(i<=0)return 0;const ax=Math.abs(x);let h=Math.pow(i,.42)*.62;
h+=.16*G(ax-.33,y+.30+.12*(ax-.33),.21,.055);h-=.20*G(ax-.33,y+.12,.19,.10);
const t=S(-.34,.26,y)*(1-S(.27,.34,y));h+=.40*t*G(x,0,.055+.045*t,1);h+=.12*G(x,y-.25,.085,.06);h+=.10*G(ax-.125,y-.285,.045,.04);
h+=.13*G(ax-.47,y-.13,.17,.12);h-=.07*G(ax-.36,y-.48,.10,.17);
h+=.12*G(x,y-.52,.20,.035);h+=.13*G(x,y-.69,.15,.04);h-=.05*G(x,y-.80,.2,.035);h+=.13*G(x,y-.94,.15,.09);
if(orn){ // crenellated wall as a carved brow band, and the arch of Mahdia
 const c=y+.68-x*x*.28;const band=S(-.10,-.075,c)*(1-S(.05,.075,c));if(band>0){const f=(ax/.12+.25)%1;const m=S(.08,.2,f)*(1-S(.55,.67,f));const lo=S(-.02,.01,c);h+=.045*band*Math.max(m,lo)*S(0,.12,i)}
 const ay=y+.46,ar=Math.hypot(x,ay+.02);const arch=Math.max(1-S(.07,.095,ar),(1-S(.045,.065,ax))*S(-.01,.01,ay)*(1-S(.10,.125,ay)));h-=.05*arch}
return h}
function shade(x,y,L,orn){const e=.006;const fx=(H(x+e,y,orn)-H(x-e,y,orn))/(2*e),fy=(H(x,y+e,orn)-H(x,y-e,orn))/(2*e);const n=Math.hypot(fx,fy,1);return Math.max(0,(-fx*L[0]-fy*L[1]+L[2])/n)}
const LT=(()=>{const v=[-.62,-.62,.62],n=Math.hypot(...v);return v.map(a=>a/n)})();
// o: {box:[x0,y0,x1,y1],cx,cy,s,phi(x,y,h)->index,step,width(shade,inFace)->px,color,clip(px,py)->bool,orn,interp}
function trace(c,o){const st=o.step||1.5,[x0,y0,x1,y1]=o.box,nx=Math.ceil((x1-x0)/st)+1,ny=Math.ceil((y1-y0)/st)+1;const P=new Float32Array(nx*ny);
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const X=(x0+i*st-o.cx)/o.s,Y=(y0+j*st-o.cy)/o.s;P[j*nx+i]=o.phi(X,Y,H(X,Y,o.orn))}
const B={};const put=(ax,ay,bx,by)=>{const mx=(ax+bx)/2,my=(ay+by)/2;if(o.clip&&!o.clip(mx,my))return;const X=(mx-o.cx)/o.s,Y=(my-o.cy)/o.s;if(hole(X,Y)&&inside(X,Y)>0)return;const inn=inside(X,Y)>0;const w=o.width(inn?shade(X,Y,LT,o.orn):0,inn,X,Y);if(w<=0.05)return;const k=Math.round(w*8);(B[k]||(B[k]=[])).push(ax,ay,bx,by)};
for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=P[j*nx+i],b=P[j*nx+i+1],d=P[(j+1)*nx+i],e=P[(j+1)*nx+i+1];const lo=Math.min(a,b,d,e),hi=Math.max(a,b,d,e);if(hi-lo>3)continue;for(let k=Math.ceil(lo);k<=hi;k++){if(k===lo&&k===hi)continue;const q=[];const X=x0+i*st,Y=y0+j*st;const E=(p,r,xa,ya,xb,yb)=>{if((p<k)!==(r<k)){const t=(k-p)/(r-p);q.push(xa+(xb-xa)*t,ya+(yb-ya)*t)}};E(a,b,X,Y,X+st,Y);E(b,e,X+st,Y,X+st,Y+st);E(d,e,X,Y+st,X+st,Y+st);E(a,d,X,Y,X,Y+st);if(q.length>=4)put(q[0],q[1],q[2],q[3]);if(q.length===8)put(q[4],q[5],q[6],q[7])}}
c.strokeStyle=o.color;c.lineCap='round';for(const k in B){c.lineWidth=k/8;c.beginPath();const v=B[k];for(let n=0;n<v.length;n+=4){c.moveTo(v[n],v[n+1]);c.lineTo(v[n+2],v[n+3])}c.stroke()}}
const oct=(x,y)=>{x=Math.abs(x);y=Math.abs(y);return Math.max(x,y,(x+y)*.7071)};
function holes(c,o){c.strokeStyle=o.color;c.lineWidth=o.lw||1.6;for(const sx of o.sides){for(const g of [1,1.17]){c.beginPath();for(let u=-1;u<=1.001;u+=.02){const ax=.335+u*.185*g,y=-.115-(ax-.335)*.16-(1-u*u)*.074*g;c[u===-1?'moveTo':'lineTo'](o.cx+sx*ax*o.s,o.cy+y*o.s)}for(let u=1;u>=-1.001;u-=.02){const ax=.335+u*.185*g,y=-.115-(ax-.335)*.16+(1-u*u)*.074*g;c.lineTo(o.cx+sx*ax*o.s,o.cy+y*o.s)}c.closePath();c.globalAlpha=g===1?1:.5;c.stroke()}}c.globalAlpha=1}
function outline(c,o){c.strokeStyle=o.color;c.lineWidth=o.lw||1.5;for(const sx of o.sides){c.beginPath();for(let y=-1.2;y<=1.2001;y+=.01){const v=Math.max(0,1-(y/1.2)**2);const x=halfW(y)*Math.sqrt(v);c[y===-1.2?'moveTo':'lineTo'](o.cx+sx*x*o.s,o.cy+y*o.s)}c.stroke()}}
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
