// lê o KM do painel dentro do próprio celular. A foto não sai dele e não é guardada
(()=>{const W=160,H=32;let M;
const rede=()=>{if(M)return M;const b=atob(window.KMPESO.d),u=new Int8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);let p=0;M=window.KMPESO.c.map(c=>{const n=c.a*c.b*c.i*c.o,w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=u[p++]*c.s[i%c.o];return{...c,w}});return M};
// imagem HxWxcanal em sequência; conv, ativação e redução pelo maior valor
const roda=x=>{let h=H,w=W,c=1;for(const l of rede()){const {a,b,o,w:k}=l,pt=a===3?1:0,pl=b>>1,h2=a===2?h-1:h,y=new Float32Array(h2*w*o);
  for(let i=0;i<h2;i++)for(let j=0;j<w;j++){const q=(i*w+j)*o;for(let m=0;m<a;m++){const r=i+m-pt;if(r<0||r>=h)continue;for(let n=0;n<b;n++){const s=j+n-pl;if(s<0||s>=w)continue;for(let z=0;z<c;z++){const v=x[(r*w+s)*c+z];if(!v)continue;const g=((m*b+n)*c+z)*o;for(let t=0;t<o;t++)y[q+t]+=v*k[g+t]}}}for(let t=0;t<o;t++){const v=y[q+t]+l.v[t];y[q+t]=l.f||v>0?v:0}}
  h=h2;c=o;x=y;if(l.p){const [ph,pw]=l.p,H2=h/ph|0,W2=w/pw|0,z=new Float32Array(H2*W2*o).fill(-1e9);for(let i=0;i<H2*ph;i++)for(let j=0;j<W2*pw;j++)for(let t=0;t<o;t++){const q=((i/ph|0)*W2+(j/pw|0))*o+t,v=x[(i*w+j)*o+t];if(v>z[q])z[q]=v}x=z;h=H2;w=W2}}
 return{x,n:w}};
// devolve {t: algarismos, c: certeza de 0 a 1}
const le=px=>{let m=0,s=0;for(const v of px)m+=v;m/=px.length;for(const v of px)s+=(v-m)**2;s=Math.sqrt(s/px.length)+.02;const {x,n}=roda(px.map(v=>(v-m)/s));let t='',c=1,a=10;for(let i=0;i<n;i++){let b=0,e=0;const L=x.subarray(i*11,i*11+11);for(let k=1;k<11;k++)if(L[k]>L[b])b=k;for(let k=0;k<11;k++)e+=Math.exp(L[k]-L[b]);const p=1/e;if(b!==a&&b!==10){t+=b;c=Math.min(c,p)}else if(b===a&&b!==10)c=Math.max(c,Math.min(c,p));else c=Math.min(c,Math.max(p,.5));a=b}return{t,c:t?c:0}};
const C=document.createElement('canvas');C.width=W;C.height=H;const G=C.getContext('2d',{willReadFrequently:true});
const tira=(f,x,y,w,h)=>{const q=Math.min(W,Math.max(8,Math.round(w*H/h))),o=(W-q)>>1,px=new Float32Array(W*H);
  // reduz aos poucos, para não perder os traços finos
  let s=f,sx=x,sy=y,sw=w,sh=h;while(sw>q*2&&sh>H*2){const d=document.createElement('canvas');d.width=Math.max(q,Math.round(sw/2));d.height=Math.max(H,Math.round(sh/2));d.getContext('2d').drawImage(s,sx,sy,sw,sh,0,0,d.width,d.height);s=d;sx=sy=0;sw=d.width;sh=d.height}
  G.clearRect(0,0,W,H);G.drawImage(s,sx,sy,sw,sh,o,0,q,H);const D=G.getImageData(o,0,q,H).data,v=new Float32Array(q*H);for(let i=0;i<v.length;i++)v[i]=(D[i*4]*.299+D[i*4+1]*.587+D[i*4+2]*.114)/255;
  const md=v.slice().sort()[v.length>>1];px.fill(md);for(let i=0;i<H;i++)for(let j=0;j<q;j++)px[i*W+o+j]=v[i*q+j];return px};
// tenta algumas alturas em volta do traço do dedo e fica com a leitura mais certa
window.lerKM=(f,r,dica)=>{const A=new Map(),cy=r.y+r.h/2;for(const k of [1,.8,.62,1.25])for(const d of k===1?[0,-.12,.12]:[0]){const h=r.h*k,y=Math.max(0,cy+d*r.h-h/2),hh=Math.min(h,f.height-y),x=Math.max(0,r.x),w=Math.min(r.w,f.width-x);if(hh<6||w<12)continue;const z=le(tira(f,x,y,w,hh));if(!z.t||z.t.length>6)continue;const n=+z.t,g=dica==null?0:n>=dica&&n-dica<=3000?.35:n<dica||n-dica>20000?-.5:0,a=A.get(n)||{n,p:0,c:0};a.p+=z.c+g*z.c;a.c=Math.max(a.c,z.c);A.set(n,a)}
 return[...A.values()].sort((a,b)=>b.p-a.p)[0]||null};window.lerKMcru=le})();
