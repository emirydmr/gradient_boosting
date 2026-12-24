// one shop, daily sales: weekday, promo, temp, holiday; illustrative
let s=1;const R=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const N=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.28318*R());
const f=x=>100+[0,0,0,5,20,45,10][x[0]]+(x[1]?(x[0]>=4?60:15):0)+(x[2]>24?2.5*(x[2]-24):0)-(x[3]?70:0);
const gen=(n,sd)=>{const X=[],y=[],t=[];for(let i=0;i<n;i++){const x=[i%7,R()<.2?1:0,15+12*Math.sin(i/58)+3*N(),R()<.04?1:0];X.push(x);t.push(f(x));y.push(f(x)+sd*N())}return{X,y,t}};
function tree(X,y,idx,d,minL,mtry){const m=idx.reduce((a,i)=>a+y[i],0)/idx.length;if(!d||idx.length<2*minL)return{v:m};let b=null;let fs=[0,1,2,3];while(fs.length>mtry)fs.splice(Math.floor(R()*fs.length),1);
 for(const j of fs){const o=[...idx].sort((a,b)=>X[a][j]-X[b][j]);let sl=0,tot=m*idx.length;for(let k=0;k<o.length-1;k++){sl+=y[o[k]];if(k+1<minL||o.length-k-1<minL||X[o[k]][j]===X[o[k+1]][j])continue;const g=sl*sl/(k+1)+(tot-sl)**2/(o.length-k-1);if(!b||g>b.g)b={g,j,c:(X[o[k]][j]+X[o[k+1]][j])/2}}}
 if(!b||b.g<=tot2(m,idx.length)+1e-9)return{v:m};return{j:b.j,c:b.c,l:tree(X,y,idx.filter(i=>X[i][b.j]<=b.c),d-1,minL,mtry),r:tree(X,y,idx.filter(i=>X[i][b.j]>b.c),d-1,minL,mtry)}}
const tot2=(m,n)=>m*m*n;const P=(t,x)=>{while(t.j!==undefined)t=x[t.j]<=t.c?t.l:t.r;return t.v};
const rmse=(p,q)=>Math.sqrt(p.reduce((a,v,i)=>a+(v-q[i])**2,0)/p.length);
const out={};const add=(k,v)=>(out[k]??=[]).push(v);
for(let rep=0;rep<8;rep++){s=rep*7919+1;const A=gen(500,15),B=gen(1500,0),all=A.X.map((_,i)=>i);
 const one=(d,ml)=>{const t=tree(A.X,A.y,all,d,ml,4);return rmse(B.X.map(x=>P(t,x)),B.t)};
 add('tree depth 2',one(2,1));add('tree depth 4',one(4,1));add('tree full',one(30,1));
 for(const[d,k]of[[2,'forest depth 2, 200'],[30,'forest full, 200']]){const p=B.X.map(()=>0);for(let m=0;m<200;m++){const bs=all.map(()=>Math.floor(R()*all.length));const t=tree(A.X,A.y,bs,d,d>9?2:1,3);B.X.forEach((x,i)=>p[i]+=P(t,x)/200)}add(k,rmse(p,B.t))}
 for(const nu of[1,.1]){const F=A.y.map(()=>A.y.reduce((a,b)=>a+b)/A.y.length),p=B.X.map(()=>F[0]);for(let m=1;m<=400;m++){const t=tree(A.X,A.y.map((v,i)=>v-F[i]),all,2,5,4);A.X.forEach((x,i)=>F[i]+=nu*P(t,x));B.X.forEach((x,i)=>p[i]+=nu*P(t,x));if([1,10,50,100,200,400].includes(m))add(`boost depth 2, nu ${nu}, ${m}`,rmse(p,B.t))}}}
for(const k in out)console.log(k.padEnd(32),(out[k].reduce((a,b)=>a+b)/out[k].length).toFixed(1));
