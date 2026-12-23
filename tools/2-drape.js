// Drapes the cut pattern on an invisible body with cloth physics. Run: node 2-drape.js tee
const fs=require('fs'),name=process.argv[2]||'tee',D=JSON.parse(fs.readFileSync(name+'.json')),long=name==='long';
const nf=D.f.P.length,map=[],pos=[],flat=[],seamd=[],kind=[];
D.f.P.forEach((p,i)=>{map.push(i);flat.push(p);kind.push(D.f.k[i]);seamd.push(D.f.d[i])});
const add=(p,s,d)=>{const z=.14*Math.sqrt(Math.min(1,d/.13));pos.push(p[0],p[1],s*z)};
D.f.P.forEach((p,i)=>add(p,1,D.f.d[i]));
const bmap=D.b.P.map((p,i)=>{if(D.weld[i]!==undefined)return D.weld[i];add(p,-1,D.b.d[i]);flat.push(p);kind.push(D.b.k[i]);return pos.length/3-1});
const N=pos.length/3,X=Float64Array.from(pos),Pv=Float64Array.from(pos),V=new Float64Array(N*3);
const tris=[...D.f.T.map(t=>t.slice()),...D.b.T.map(t=>t.map(i=>bmap[i]))];
// constraints use lengths measured on the flat cloth
const edge=new Map(),flatOf=(t,panel)=>t.map(i=>panel?D.b.P[i]:D.f.P[i]);
const C=[];const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
[...D.f.T.map(t=>[t,0]),...D.b.T.map(t=>[t,1])].forEach(([t,p])=>{const w=t.map(i=>p?bmap[i]:i),q=flatOf(t,p);
 for(let k=0;k<3;k++){const a=w[k],b=w[(k+1)%3],o=w[(k+2)%3],key=a<b?a+'_'+b:b+'_'+a,L=len(q[k],q[(k+1)%3]);
  const e=edge.get(key);if(!e)edge.set(key,{a,b,L,o,qo:q[(k+2)%3],p,qa:q[k],qb:q[(k+1)%3]});else e.o2=o,e.qo2=q[(k+2)%3],e.p2=p}});
for(const e of edge.values()){const rib=kind[e.a]==='n'&&kind[e.b]==='n';C.push([e.a,e.b,e.L*(rib?.93:1),1]);
 if(e.o2!==undefined){let L;if(e.p===e.p2)L=len(e.qo,e.qo2);else L=1.75*.0068;C.push([e.o,e.o2,L,e.p===e.p2?.09:.02])}}
const M=C.length,ca=Int32Array.from(C,c=>c[0]),cb=Int32Array.from(C,c=>c[1]),cl=Float64Array.from(C,c=>c[2]),ck=Float64Array.from(C,c=>c[3]);
const ord=Int32Array.from({length:M},(_,i)=>i);let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;for(let i=M-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
// body: torso of stacked ellipses, neck, two arms
const prof=[[.2,.058,.06],[.03,.062,.062],[-.015,.085,.066],[-.05,.15,.078],[-.09,.18,.095],[-.17,.187,.118],[-.27,.178,.124],[-.40,.160,.112],[-.52,.157,.108],[-.64,.175,.118],[-.80,.18,.12]];
const ab=y=>{let i=0;while(i<prof.length-2&&y<prof[i+1][0])i++;const A=prof[i],B=prof[i+1],t=Math.max(0,Math.min(1,(A[0]-y)/(A[0]-B[0]))),s=t*t*(3-2*t);return[A[1]+(B[1]-A[1])*s,A[2]+(B[2]-A[2])*s]};
const torso=(x,y,z)=>{const[a,b]=ab(y);const e=Math.hypot(x/a,(z+.004)/b);return(e-1)};
const T=.0035;let arms=[];
const setArms=t=>{const base=D.sleeve.ang*.95,end=[1.0,.93],L=long?.62:.42;arms=[1,-1].map((s,i)=>{const a=base+(end[i]-base)*t,f=(i?.10:.05)*t+(long?.1*t:0);return{s,ax:s*.158,ay:-.098,az:0,dx:s*Math.cos(a)*Math.cos(f),dy:-Math.sin(a)*Math.cos(f),dz:Math.sin(f),L}})};
const collide=i=>{let x=X[i*3],y=X[i*3+1],z=X[i*3+2],hit=0;
 for(let r=0;r<2;r++){const F=torso(x,y,z);if(F<.2){const h=1e-4,gx=(torso(x+h,y,z)-F)/h,gy=(torso(x,y+h,z)-F)/h,gz=(torso(x,y,z+h)-F)/h,g=Math.hypot(gx,gy,gz)||1,d=F/g;if(d<T){const m=Math.min(.02,T-d)/g;x+=gx*m;y+=gy*m;z+=gz*m;hit=1}}
 for(const A of arms){if(x*A.s<.1)continue;let t=(x-A.ax)*A.dx+(y-A.ay)*A.dy+(z-A.az)*A.dz;t=Math.max(0,Math.min(A.L,t));const px=x-A.ax-A.dx*t,py=y-A.ay-A.dy*t,pz=z-A.az-A.dz*t,d=Math.hypot(px,py,pz)||1e-6,R=.058-.02*t/A.L+T;if(d<R){const m=R/d;x=A.ax+A.dx*t+px*m;y=A.ay+A.dy*t+py*m;z=A.az+A.dz*t+pz*m;hit=1}}}
 if(hit){const mu=.45;X[i*3]=x+(Pv[i*3]-x)*0;X[i*3+1]=y;X[i*3+2]=z;V[i]=0;return mu}return 0};
const frames=long?420:380,sub=14,dt=1/60/sub;
for(let f=0;f<frames;f++){setArms(Math.max(0,Math.min(1,(f-50)/150)));const damp=f>frames-90?.985:.9985;
 for(let s=0;s<sub;s++){
  for(let i=0;i<N*3;i++){const v=(X[i]-Pv[i])*damp;Pv[i]=X[i];X[i]+=Math.max(-.004,Math.min(.004,v))}
  for(let i=0;i<N;i++)X[i*3+1]-=9.8*dt*dt*(f<30?.2:1);
  for(let r=0;r<2;r++){for(let q=0;q<M;q++){const c=ord[q],a=ca[c]*3,b=cb[c]*3,dx=X[b]-X[a],dy=X[b+1]-X[a+1],dz=X[b+2]-X[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-9;let k=ck[c];if(k<1&&d>cl[c])k*=.3;const m=(d-cl[c])/d*.5*k;X[a]+=dx*m;X[a+1]+=dy*m;X[a+2]+=dz*m;X[b]-=dx*m;X[b+1]-=dy*m;X[b+2]-=dz*m}}
  for(let i=0;i<N;i++){const mu=collide(i);if(mu){for(let k=0;k<3;k++)Pv[i*3+k]+=(X[i*3+k]-Pv[i*3+k])*mu}}
 }
 if(f%60===0){let e=0;for(let i=0;i<N*3;i++)e+=Math.abs(X[i]-Pv[i]);console.log(f,(e/N).toExponential(2))}}
// light smoothing removes simulation noise but keeps the folds
const nb=Array.from({length:N},()=>new Set);for(const e of edge.values()){nb[e.a].add(e.b);nb[e.b].add(e.a)}
const bnd=new Set;for(const e of edge.values())if(e.o2===undefined){bnd.add(e.a);bnd.add(e.b)}
const smooth=l=>{const Y=X.slice();for(let i=0;i<N;i++){const ns=[...nb[i]].filter(j=>!bnd.has(i)||bnd.has(j));for(let k=0;k<3;k++){let m=0;for(const j of ns)m+=Y[j*3+k];X[i*3+k]=Y[i*3+k]+l*(m/ns.length-Y[i*3+k])}}};
for(let r=0;r<4;r++){smooth(.5);smooth(-.52)}
// normals on the sewn mesh
const Nn=new Float64Array(N*3);for(const t of tris){const[a,b,c]=t.map(i=>i*3),u=[0,1,2].map(k=>X[b+k]-X[a+k]),v=[0,1,2].map(k=>X[c+k]-X[a+k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of[a,b,c])for(let k=0;k<3;k++)Nn[q+k]+=n[k]}
// write render mesh: front and back stay separate so each has its own print area
const out=[],idx=[],W=1.4,YT=.02,YH=.74;const push=(i,p,back)=>{const l=Math.hypot(Nn[i*3],Nn[i*3+1],Nn[i*3+2])||1;out.push([X[i*3],X[i*3+1]+.36,X[i*3+2],Nn[i*3]/l,Nn[i*3+1]/l,Nn[i*3+2]/l,p[0],p[1],back])};
D.f.P.forEach((p,i)=>push(i,p,0));D.b.P.forEach((p,i)=>push(bmap[i],p,1));
D.f.T.forEach(t=>idx.push(...t));D.b.T.forEach(t=>idx.push(...t.map(i=>i+nf)));
// open edges (neck, hem, cuffs) as ordered loops for the ribbed trim
const next=new Map;for(const e of edge.values())if(e.o2===undefined){for(const[a,b]of[[e.a,e.b],[e.b,e.a]]){if(!next.has(a))next.set(a,[]);next.get(a).push(b)}}
const seen=new Set,loops=[];for(const s of next.keys()){if(seen.has(s))continue;const l=[];let c=s;while(c!==undefined&&!seen.has(c)){seen.add(c);l.push(c);c=next.get(c).find(n=>!seen.has(n))}loops.push(l)}
const inv=new Map;D.f.P.forEach((_,i)=>inv.set(i,i));bmap.forEach((w,i)=>{if(!inv.has(w))inv.set(w,i+nf)});
const S=30000,pi=Int16Array.from(out.flatMap(o=>o.slice(0,3)),v=>Math.round(v*S)),ni=Int8Array.from(out.flatMap(o=>o.slice(3,6)),v=>Math.round(v*127)),fi=Int16Array.from(out.flatMap(o=>o.slice(6,8)),v=>Math.round(v*S));
const b=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
fs.writeFileSync('../mesh-'+name+'.js',`/* 3D shirt made by tools/2-drape.js */\n(window.MESH=window.MESH||{}).${name}=${JSON.stringify({scale:S,front:nf,pos:b(pi),nor:b(ni),flat:b(fi),idx:b(Uint16Array.from(idx)),loops:loops.map(l=>l.map(i=>inv.get(i)))})};\n`);
console.log(name,'verts',out.length,'tris',idx.length/3,'loops',loops.map(l=>l.length));
let mn=[9,9,9],mx=[-9,-9,-9];for(const o of out)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],o[k]);mx[k]=Math.max(mx[k],o[k])}console.log(mn,mx);
