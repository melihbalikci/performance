function normalizeAngle(a){return ((a+180)%360+360)%360-180}
function ftToM(ft){return Math.round(ft*.3048)}
function pressureAltitude(elevFt,qnh){return elevFt+(1013.25-qnh)*27.0}

function selectConservative(value,choices,name){
  if(!Number.isFinite(value))throw new Error(name+" geçerli değil.");
  if(value<=choices[0])return choices[0];
  for(const c of choices){if(value<=c)return c}
  throw new Error(name+" POH tablosunun dışında.");
}

function windComponents(windDirTrue,windSpeed,runwayTrue){
  const delta=normalizeAngle(windDirTrue-runwayTrue)*Math.PI/180;
  return {along:windSpeed*Math.cos(delta),cross:windSpeed*Math.sin(delta)}
}
function pohWindCorrectionPercent(alongKt){
  if(alongKt>=0)return -Math.round((alongKt/9)*10);
  return Math.round((Math.abs(alongKt)/2)*10);
}
function applyPct(v,pct){return Math.round(v*(1+pct/100))}
const types={
 GC:{name:'C172S',doc:'172SPHBUS-04 · Rev 4 · NAV III / GFC 700',unit:'lb',arm:'in',engine:'IO-360-L2A',min:2200,max:2550,ld:2550,z:Infinity,stations:[37,73,95,123,48],bag:[120,50,120],wind:[9,2,9,2],front:[[0,35],[1950,35],[2550,41]],aft:[[0,47.3],[2550,47.3]]},
 da40:{name:'DA40 NG',doc:'6.01.15-E · Rev 4',unit:'kg',arm:'m',engine:'E4-A',min:940,max:1280,ld:1216,z:1200,stations:[2.30,3.25,3.65,0,2.63],bag:[30,0,30],wind:[12,2,20,3],front:[[940,2.4],[1080,2.4],[1280,2.46],[1310,2.469]],aft:[[940,2.53],[1310,2.53]]},
 da42:{name:'DA42 NG',doc:'7.01.15-E · Rev 9',unit:'kg',arm:'m',engine:'2 × E4-B',min:1450,max:1900,ld:1805,z:1765,stations:[2.30,3.25,3.89,.60,2.63],bag:[45,30,75],wind:[14,3,14,3],front:[[1450,2.35],[1468,2.35],[1900,2.418],[1999,2.434]],aft:[[1450,2.454],[1700,2.48],[1999,2.48]]}
};
function check(ok,msg='Eksik veya aralık dışı veri'){if(!ok)throw Error(msg)}
types.vi={name:'DA42-VI',doc:'7.01.16-E · Rev 7 · MÄM 42-600',unit:'kg',arm:'m',engine:'2 × E4-C',min:1450,max:1900,ld:1805,z:1765,wind:[14,3,14,3]}
function profile(id,mt,ml){
 let p={...types[id],id}
 if(id==='da40'){if(mt)p.max=1310;if(ml){p.ld=1280;p.z=1265}}
 if(id==='da42'||id==='vi'){if(mt)p.max=1999;if(ml){p.ld=1999;p.z=1835}}
 return p
}
const fmt=(n,d=1)=>Number.isFinite(n)?String(+n.toFixed(d)):'—'
function bracket(x,axis,allowLow=false){
 check(Number.isFinite(x)&&x<=axis[axis.length-1]&&(x>=axis[0]||allowLow),'Tablo sınırı dışında veya eksik giriş')
 let i=axis.findIndex(v=>v>=x)
 if(!i||axis[i]===x)return [[axis[i],1]]
 let t=(x-axis[i-1])/(axis[i]-axis[i-1])
 return [[axis[i-1],1-t],[axis[i],t]]
}
function limit(axis,m){return bracket(m,axis.map(a=>a[0])).reduce((s,[v,t])=>s+t*axis.find(a=>a[0]===v)[1],0)}
const climbC=[[855,785,710,645],[760,695,625,560],[685,620,555,495],[575,515,450,390],[465,405,345,285],[360,300,240,180],[255,195,135,null]]
function cessna(key,m,h,t){
 const up=key==='up',to=key==='to'
 check(up||to||key==='ld','Bu konfigürasyonda tablo yok')
 check(Number.isFinite(h)&&Number.isFinite(t)&&(!up||(h>=0&&t>=-20)),'PA / OAT eksik veya tablo dışında')
 let w=to?selectConservative(m,WEIGHTS,'Mass'):2550
 let a=selectConservative(h,up?climbC.map((_,i)=>i*2000):ALTITUDES,'PA')
 let temps=up?[-20,0,20,40]:TEMPS,o=selectConservative(t,temps,'OAT'),i=temps.indexOf(o)
 let v=up?[climbC[a/2000][i]]:(to?TAKEOFF[w]:LANDING)[a][i]
 check(v[0]!=null,'Boş POH hücresi')
 let speed=up?'VY '+[74,73,73,73,72,72,72][a/2000]:to?'Lift-off / 50 ft '+({2200:'44 / 50',2400:'48 / 54',2550:'51 / 56'})[w]:'50 ft 61'
 return {v,source:up?'Fig 5-6':to?'Fig 5-5':'Fig 5-11',speed,rows:[[w,a,o,...v,1,up?180:to?177+WEIGHTS.slice().reverse().indexOf(w):186]],method:'Conservative · '+w+' lb referansı'}
}
function diamond(p,key,m,h,t,mode){
 let g=tables[p.id][key],dist=['to','short','ld','ab'].includes(key)
 check(g,'AFM tablosu yok')
 let ws=Object.keys(g).map(Number),ts=dist?TEMPS.concat(50):[-20,-10,...TEMPS,50]
 let hs=dist?ALTITUDES.concat(9000,10000):key==='ga'?[0,2000,4000,6000,8000,10000]:[0,2000,4000,6000,8000,10000,12000,14000,16000,p.id==='da40'?16400:18000]
 let rows=[],v=dist?[0,0]:[0]
 for(let [w,x] of bracket(m,ws,true))for(let [a,y] of bracket(h,hs))for(let [o,z] of bracket(t,ts,true)){
  let b=g[w],i=hs.indexOf(a)*v.length
  let values=v.map((_,j)=>b.v[i+j][ts.indexOf(o)])
  check(values.every(Number.isFinite),'AFM taralı / eksik hücre')
  rows.push([w,a,o,...values,x*y*z,b.p])
  values.forEach((n,j)=>v[j]+=n*x*y*z)
 }
 if(mode==='Conservative')v=v.map((_,j)=>(dist?Math.max:Math.min)(...rows.map(r=>r[3+j])))
 let is40=p.id==='da40', idx=ws.findIndex(w=>w>=m)
 let speed=is40?({to:'VR / V50 '+['61 / 67','65 / 70','67 / 72','67 / 72'][idx],initial:'VY 72',up:'VY 88',ab:'VREF T/O · UP '+['74 · 78','78 · 82','78 · 83','78 · 83'][idx]})[key]||'VREF '+[72,76,77,77][idx]:
 ({to:p.id==='vi'?'VR / V50 76 / 83':'VR / V50 80 / 85',short:p.id==='vi'?(m>1900?'VR / V50 74 / 79':'VR / V50 71 / 77'):'VR / V50 76 / 82',initial:'VY 85',up:'VY '+(m>1900?92:90),oei:'VYSE 85',ab:'VREF '+(m>1900?92:86)})[key]||'VREF '+(m>1900?86:84)
 if(is40&&key==='to'){
  const speeds=vals=>fmt(limit([940,1000,1100,1200,1280,1310].map((w,i)=>[w,vals[i]]),m),2)
  speed='§4A.2 VR / V50 '+speeds([56,58,61,65,67,67])+' / '+speeds([62,65,67,70,72,72])
 }
 if(is40&&['ga','ld','ab'].includes(key)&&!ws.includes(m))speed='§5 tablo referansı · '+ws[idx]+' kg · '+speed
 return {v,rows,speed,source:'§5.3.'+(is40?{to:7,initial:8,up:9,ld:12,ab:13,ga:14}:{to:6,short:6,up:7,initial:7,oei:8,ld:11,ab:11,ga:12})[key],method:mode+(m<ws[0]||t<ts[0]?' · §5.2 alt değer':'')}
}
function perf(p,key,m,h,t,wind,mode='Interpolation',wet=false){
 let landing=['ld','ab','ga'].includes(key),c=p.id==='GC'
 check(m>0&&m>=p.min&&m<=(landing?p.ld:p.max),'Kütle eksik veya limit dışı')
 let res=c?cessna(key,m,h,t):diamond(p,key,m,h,t,mode)
 if(res.v.length===1)return res
 check(Number.isFinite(wind)&&wind>=-10&&wind<50,'Rüzgâr eksik veya uygulama aralığı dışında (−10 … <50 kt)')
 let k=landing?2:0
 let pct=c?pohWindCorrectionPercent(wind):-wind*10/p.wind[k+(wind<0?1:0)]
 check(!wet||(!c&&landing),'Islak pist desteklenmiyor')
 return {...res,pct,corrected:res.v.map(x=>c?applyPct(x,pct):Math.ceil(x*(1+pct/100)*(wet?1.15:1)-1e-8))}
}
function power(id,h,t){
 let temp=[-35,-20,-10,0,10,20,30,40,50],alt=[0,2000,4000,6000,8000,10000]
 let a=[94,94,94,96,96,96,95,92,null],b=[96,96,96,96,96,96,95,92,null],d=[99,99,99,99,99,97,96,93,null]
 let g=id==='da40'?[[...a.slice(0,8),90],a,b,b,[96,96,96,96,96,95,94,91,null],[96,96,96,94,93,91,88,null,null]]:
 [[...d.slice(0,8),91],d,d,d,[99,99,98,98,98,96,95,92,null],[98,97,97,95,94,92,89,null,null]]
 let cells=bracket(h,alt).flatMap(([v])=>bracket(t,temp).map(([o])=>g[alt.indexOf(v)][temp.indexOf(o)]))
 check(cells.every(Number.isFinite),'Checklist boş hücre')
 return [...new Set(cells)]
}
const nmft=1852/.3048
function entry(inbound,heading,sign){
 let x=normalizeAngle(inbound+180-heading)*sign
 let kind=a=>a>=0&&a<=70?'Teardrop':a<0&&a>=-110?'Parallel':'Direct'
 return {x,names:[...new Set([kind(x),kind(x-5),kind(x+5)])]}
}

