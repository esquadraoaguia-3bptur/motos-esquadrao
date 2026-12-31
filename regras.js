/* Contas de manutenção: prazos, situação de cada item, previsão e rodízio. Sem tela e sem internet. */
(()=>{'use strict';
/* item: [nome, o que se registra (t trocou, c conferiu), qual zera a conta, palavra do botão c, nome curto] */
const I={oleo:['Óleo do motor','t','t'],filo:['Filtro de óleo','t','t'],rev:['Revisão geral','c','c','Fiz'],ben:['Bengala: trocar o óleo','t','t','','Óleo da bengala'],bec:['Bengala: vazamento e folga','c','c','Conferi','Conferir a bengala'],pdi:['Pastilha de freio da frente','ct','ct','Conferi'],ptr:['Pastilha ou lona de trás','ct','ct','Conferi'],flu:['Fluido de freio','t','t'],emb:['Embreagem','ct','ct','Regulei'],cor:['Corrente: limpar e lubrificar','c','c','Fiz','Corrente'],rel:['Relação: corrente, coroa e pinhão','t','t','','Relação'],pne:['Pneus: calibragem e estado','c','c','Conferi','Conferir os pneus'],pnd:['Pneu da frente','t','t'],pnt:['Pneu de trás','t','t'],far:['Filtro de ar','t','t'],vel:['Vela','t','t'],val:['Folga das válvulas','c','c','Regulei'],col:['Coluna de direção','c','c','Conferi'],rod:['Rodas: raios e rolamentos','c','c','Conferi','Rodas'],bat:['Bateria','t','t'],out:['Outra peça ou serviço','t','t']};
/* prazos [km, meses] dos manuais da Honda, conferidos em 31/12/2026: a = 2012; b = 2014 e 2015; c = 2016 em diante. Lander 2025. Sahara: só óleo e filtro, por site que cita o manual */
const T={a:{oleo:[4000,12],filo:[4000,0],pdi:[4000,0],ptr:[4000,0],flu:[16000,24],emb:[4000,0],rev:[4000,0],bec:[12000,0],col:[12000,0],cor:[1000,0],pne:[1000,0],far:[12000,0],vel:[12000,0],val:[4000,0]},
b:{oleo:[4000,12],filo:[12000,0],pdi:[4000,0],ptr:[4000,0],flu:[0,24],emb:[4000,0],rev:[4000,0],bec:[12000,0],col:[12000,0],cor:[1000,0],pne:[1000,0],far:[16000,0],vel:[48000,0],val:[8000,0]},
c:{oleo:[6000,12],filo:[12000,0],pdi:[6000,0],ptr:[6000,0],flu:[0,24],emb:[6000,0],rev:[6000,12],ben:[18000,0],bec:[12000,0],col:[6000,0],rod:[6000,0],cor:[1000,0],pne:[1000,0],far:[18000,0],vel:[48000,0],val:[6000,0]},
sah:{oleo:[6000,12],filo:[12000,0]},lan:{oleo:[5000,6],filo:[5000,6],pdi:[5000,6],ptr:[5000,6],flu:[0,24],emb:[5000,6],cor:[500,0],pne:[5000,6],far:[40000,0],vel:[20000,0]},out:{}};
const FX={a:['Até 2013','a','Prazos do manual da Honda de 2012.'],b:['2014 ou 2015','b','Prazos do manual da Honda de 2014 e 2015.'],c:['2016 a 2018','c','Prazos do manual da Honda de 2016 e 2017.'],d:['2019 em diante','c','Prazos do manual da Honda de 2019 e 2020.'],n:['Não sei','a','Sem o ano, valem os prazos mais curtos, da XRE antiga.']};
const M={xre:['Honda XRE 300'],sah:['Honda Sahara 300','Só tem o prazo do óleo e do filtro, tirado de um site que cita o manual. Confira no manual da moto.'],lan:['Yamaha Lander 250','Prazos do manual da Yamaha, de 2025. O do filtro de óleo, confira no manual da moto.'],out:['Outra moto','Prazos que a equipe colocou. Confira no manual da moto.']};
const SIT={operando:'Operando',treino:'Treino',reserva:'Reserva',preparacao:'Em preparação',oficina:'Na oficina'};
const p2=n=>String(n).padStart(2,'0'),dia=(d=new Date())=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),br=s=>s?s.slice(0,10).split('-').reverse().join('/'):'',ms=s=>+new Date(s+'T12:00'),dias=(a,b=dia())=>Math.round((ms(a)-ms(b))/864e5);
const mais=(s,m)=>{const [y,a,b]=s.split('-').map(Number),D=new Date(y,a-1+m,1,12);D.setDate(Math.min(b,new Date(D.getFullYear(),D.getMonth()+1,0).getDate()));return dia(D)},maisD=(s,n)=>{const D=new Date(ms(s));D.setDate(D.getDate()+n);return dia(D)};
const mil=n=>String(Math.round(+n||0)).replace(/\B(?=(\d{3})+$)/g,'.');
const tab=m=>m.modelo==='xre'?(FX[m.faixa]||FX.n)[1]:T[m.modelo]?m.modelo:'out',fonte=m=>m.modelo==='xre'?(FX[m.faixa]||FX.n)[2]:M[m.modelo][1];
const curto=k=>(I[k]||I.out)[4]||(I[k]||I.out)[0];
const ultima=(H,k,so)=>{const z=so||(I[k]||I.out)[2];return H.filter(r=>r.itens[k]&&z.includes(r.itens[k])).sort((a,b)=>b.km-a.km||b.data.localeCompare(a.data))[0]||null};
/* média de km por dia desde o marco zero; só com 7 dias e algum km rodado */
const ritmo=m=>{if(m.km==null||m.km0==null||!m.km0_em)return 0;const d=(Date.now()-new Date(m.km0_em))/864e5;return d>=7&&m.km>m.km0?(m.km-m.km0)/d:0};
/* v vencido, p perto, o em dia, q não sabe a última vez, n sem prazo */
const item=(m,H,k)=>{const [ik,im]=(m.prazos||{})[k]||[0,0],u=ultima(H,k),nova=!u&&m.km0!=null&&m.km0<1000&&m.km0_em,b=u?{km:u.km,d:u.data}:nova?{km:0,d:dia(new Date(m.km0_em))}:null,kk=!u&&nova&&k==='oleo'&&ik&&/^(sah|lan)$/.test(m.modelo)?1000:ik;
 const de=u?`${u.itens[k]==='t'?'Troca':I[k][3]==='Regulei'?'Regulagem':'Última vez'} aos ${mil(u.km)} km, em ${br(u.data)}`:'';
 if(!ik&&!im)return {k,s:'n',r:9e9,t:u&&m.km!=null?`${mil(Math.max(0,m.km-u.km))} km de uso`:'Sem prazo marcado',de};
 if(!b)return {k,s:'q',r:8e9,t:'Falta saber a última vez',de};if(kk&&m.km==null)return {k,s:'q',r:7e9,t:'Falta o KM da moto',de};
 const fk=kk?b.km+kk-m.km:null,dt=im?mais(b.d,im):'',fd=dt?dias(dt):null,lk=kk?Math.min(500,Math.max(100,Math.round(kk*.1))):0,ve=(fk!==null&&fk<=0)||(fd!==null&&fd<=0),pe=(fk!==null&&fk<=lk)||(fd!==null&&fd<=15);
 const t=ve?(fk!==null&&fk<=0?(fk<0?`Passou ${mil(-fk)} km`:'Chegou no KM'):`Venceu em ${br(dt)}`):[fk!==null?`${fk===1?'Falta':'Faltam'} ${mil(fk)} km`:'',dt?(fk!==null?'ou até ':'Até ')+br(dt):''].filter(Boolean).join(', ');
 const R=ritmo(m),pk=!ve&&fk!==null&&R?maisD(dia(),Math.min(3650,Math.ceil(fk/R))):'',pv=ve?'':[pk,pk?dt:''].filter(Boolean).sort()[0]||'';
 return {k,s:ve?'v':pe?'p':'o',r:Math.min(fk!==null?fk/kk:9,fd!==null?fd/(im*30.4):9),t,de,pv,rod:u&&kk&&m.km>=b.km?[m.km-b.km,kk]:null,g:Math.min(1,Math.max(0,1-Math.min(fk!==null?fk/kk:9,fd!==null?fd/(im*30.4):9)))}};
const ord={v:0,p:1,o:2,q:3,n:4},itens=(m,H)=>Object.keys(I).filter(k=>k!=='out').map(k=>item(m,H,k)).sort((a,b)=>ord[a.s]-ord[b.s]||a.r-b.r),avisos=(m,H)=>itens(m,H).filter(x=>x.s==='v'||x.s==='p');
const papelada=m=>[['Licenciamento',m.licenciamento],['Garantia',m.garantia_ate]].filter(x=>x[1]).map(([n,d])=>{const f=dias(d);return {n,d,s:f<0?'v':f<=30?'p':'o',t:f<0?'Venceu em '+br(d):f===0?'Vence hoje':f<=30?`Vence em ${f} ${f===1?'dia':'dias'}`:'Até '+br(d)}}).concat(m.garantia_km&&m.km!=null?[{n:'Garantia por KM',s:m.km>m.garantia_km?'v':m.garantia_km-m.km<=500?'p':'o',t:m.km>m.garantia_km?'Passou do KM':`Até ${mil(m.garantia_km)} km`}]:[]);
/* cor da moto: vermelho não deve rodar sem ver antes, amarelo pede atenção, cinza falta dado */
const cor=(m,H,D)=>{const A=avisos(m,H),d=D.filter(x=>x.estado!=='resolvido'),P=papelada(m).filter(x=>x.n==='Licenciamento');return m.situacao==='oficina'||d.some(x=>x.grave)||A.some(x=>x.s==='v')||P.some(x=>x.s==='v')?'v':d.length||A.length||P.some(x=>x.s==='p')?'p':m.km==null||item(m,H,'oleo').s==='q'?'q':'o'};
const rodizio=L=>L.filter(m=>m.km!=null&&m.km0!=null).map(m=>({m,n:Math.max(0,m.km-m.km0)})).sort((a,b)=>b.n-a.n);
/* km por litro entre dois tanques cheios */
const consumo=A=>{const L=A.slice().sort((a,b)=>a.km-b.km||a.data.localeCompare(b.data)),O=[];let i=-1,s=0;L.forEach((x,j)=>{if(i>=0)s+=+x.litros;if(x.cheio){if(i>=0&&s>0&&x.km>L[i].km)O.push({id:x.id,data:x.data,v:(x.km-L[i].km)/s});i=j;s=0}});return O};
window.R={I,T,FX,M,SIT,dia,br,ms,dias,mais,mil,tab,fonte,curto,ultima,ritmo,item,itens,avisos,papelada,cor,rodizio,consumo};
})();
