
if(!String.prototype.replaceAll)String.prototype.replaceAll=function(x,y){return this.split(x).join(y)}
const $=id=>document.getElementById(id),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const val=(name,d='')=>view[name]??d
function num(k,d=NaN){let v=String(val(k)).trim().replace(',','.');return v===''?d:Number(v)}
function input(k,label,placeholder='',kind='number'){
 if((k==='nm'||k==='vda')&&currentApp())return ''
 if(k==='macg'&&currentApp()?.rw==='09')return ''

 return '<label>'+label+'<input id="'+k+'" '+(kind==='number'?'inputmode="decimal" ':'')+'type="'+(kind==='number'?'text':kind)+'" step="any" placeholder="'+esc(placeholder)+'" value="'+esc(val(k))+'"></label>'
}
const select=(k,label,opts)=>'<label>'+label+'<select id="'+k+'">'+opts.map(o=>{let [v,l]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(v)+'" '+(String(val(k))===String(v)?'selected':'')+'>'+esc(l)+'</option>'}).join('')+'</select></label>'
const fields=(...items)=>'<div class="fields">'+items.join('')+'</div>',card=(title,s)=>'<section class="card"><h2>'+title+'</h2>'+s+'</section>',grid=(a,b)=>'<div class="grid">'+a+b+'</div>',note=s=>'<p>'+s+'</p>',warn=s=>'<p class="warn">'+s+'</p>',metric=(k,v)=>'<div class="mini"><span>'+k+'</span><strong>'+v+'</strong></div>',row=(...v)=>'<div class="row">'+v.join('')+'</div>',details=(title,s)=>'<details><summary>'+title+'</summary>'+s+'</details>'
const table=(cols,rows)=>'<div class="scroll"><table><thead><tr>'+cols.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const btn=(name,act,cls='')=>'<button type="button" class="'+cls+'" onclick="'+act+'">'+name+'</button>'
function attempt(fn){try{return fn()}catch(e){return warn(esc(e.message))}}
const keys=['dep','arr','alt']
const labels={to:'Takeoff',short:'Short field · APP',ld:'Landing',ab:'Abnormal flaps',up:'Flaps UP',initial:'Initial climb',ga:'Go-around',oei:'OEI · UP'}
function cruisePage(print=false){
 let c=A==='GC',rows=cruise[A],chosen=rows[num('cr')],h=chosen?.[3],trip=h*num('mins')/60,total=trip+num('taxi')+num('extra')+h*num('reserve')/60
 let option=([a,d,p,g,s])=>a+' ft · ISA '+d+' · '+p+(c?' RPM':'%')+' · '+s+' kt'
 return grid(card('Cruise · AFM',note(P.doc+' · '+P.engine+' · '+(c?'2550 lb · Fig 5-8 · recommended lean ≤75% MCP · speed fairings':A==='da40'?'1310 kg · §5.3.11 · wheel fairings':A==='vi'?'1999 kg · §5.3.10 · gear UP':'1999 kg · §5.3.10 · gear UP, OÄM 42-278/193 etkisini kontrol et')+' · Referans tablo satırı, gerçek kütleye uyarlanmaz.')+
 (print?'':select('cr','PA / ΔISA / power',[['','Satır seç'],...rows.map((v,i)=>[i,option(v)])]))+
 (chosen?note(option(chosen))+row(metric('TAS',chosen[4]+' kt'),metric('Fuel flow',h+' USG/h')):warn('Satır seçilmedi.'))),
 card('Fuel planning',(print?note('Cruise '+esc(val('mins'))+' min · Reserve '+esc(val('reserve'))+' min · Taxi '+esc(val('taxi'))+' USG · Ek '+esc(val('extra'))+' USG'):fields(input('mins','Cruise · min'),input('reserve','Reserve · min'),input('taxi','Taxi · USG'),input('extra','Diğer tüm fazlar · USG'),input('fuel','Usable · USG')))+
 (['mins','reserve','taxi','extra'].every(k=>num(k)>=0)&&Number.isFinite(total)?row(metric('Cruise',fmt(trip,2)+' USG'),metric('Plan toplamı',fmt(total,2)+' USG'))+(num('fuel')<total?warn('Planlanan yakıt yetersiz'):note('Kalan '+fmt(num('fuel')-total,2)+' USG')):warn('Plan eksik'))+note('Rezerv aynı debide. Diğer fazlar, alternate ve contingency manuel. M&B trip tüketimi ayrıca girilir.')))
}
function holdTime(){
 const prev=num('prevout'),meas=num('measin'),next=prev+60-meas
 return prev>0&&meas>0&&next>0?metric('Sonraki outbound · 60 sn inbound hedefi',fmt(next,1)+' sn'):''
}
function holding(){
 let a=num('inbound'),b=num('heading'),s=val('turn')==='Left'?-1:1
 if(!(a>=0&&a<=360&&b>=0&&b<=360))return warn('Inbound course ve fix’e geliş başını gir.')
 let {x,names}=entry(a,b,s),pt=(d,r=82)=>[110+s*r*Math.sin(d*Math.PI/180),100-r*Math.cos(d*Math.PI/180)]
 return '<svg class="plot" viewBox="0 0 220 202"><g font-size="10" text-anchor="middle" fill="currentColor">'+[[-110,0,'#8a73de','Parallel'],[0,70,'#00a7ae','Teardrop'],[70,250,'#0071e3','Direct']].map(([l,r,c,t])=>{
 let [u,v]=pt((l+r)/2,53)
 return '<path d="M110 100 L'+pt(l)+' A82 82 0 0 '+(s>0?1:0)+' '+pt(r)+'Z" fill="'+c+'" fill-opacity=".24" stroke="'+c+'"/><text x="'+u+'" y="'+v+'">'+t+'</text>'}).join('')+
 '<path d="M110 100 L'+pt(x,89)+'" stroke="currentColor" stroke-width="2"/><circle cx="'+pt(x,89)[0]+'" cy="'+pt(x,89)[1]+'" r="4" fill="currentColor"/><text x="110" y="11">HDG '+b+'°</text></g></svg>'+metric('Outbound '+((a+180)%360)+'° · heading up',names.join(' / '))+note('Çizgi outbound course. Sınırın ±5° yakınında komşu sektör de gösterilir. §2.7.5 · Şekil 2-133.')
}
function gradient(k,print){
 let sid=k==='sid',w=wx[sid?'dep':'arr'],keys=A==='GC'?['up']:sid?['initial','up',...(A==='da42'||A==='vi')?['oei']:[]]:['ga','up',...(A==='da42'||A==='vi')?['oei']:[]]
 let key=val(k+'cfg',keys[0]),g=num(k+'g'),gs=num(k+'gs'),h=num(k+'start',w.pa),end=num(k+'end'),t=num(k+'temp',w.oat),t2=num(k+'last'),req=g*gs*nmft/6000
 return '<h3>'+(sid?'SID':'Missed approach · MACG')+'</h3>'+(print?'':fields(select(k+'cfg','Config',keys.map(x=>[x,labels[x]])),input(k+'g','Required %'),k==='mac'&&currentApp()?'':input(k+'gs','Climb GS kt'),input(k+'start','Start PA ft',fmt(w.pa)),input(k+'temp','Start OAT °C',fmt(w.oat)),input(k+'end','End PA ft'),input(k+'last','End OAT °C')))+
 (g>0&&gs>0?note(labels[key]+' · '+g+'% × '+gs+' kt ≈ '+fmt(g*gs)+' fpm · geometrik '+fmt(req,2)+' fpm')+attempt(()=>{
 check(end>h&&end<=18000&&h>=0&&Number.isFinite(t+t2),'PA aralığını ve sıcaklıkları tamamla')
 check(sid||A==='GC'||!(weight(true)>weight(false)),'Landing Weight kalkış ağırlığını aşıyor.');let m=weight(!sid),pts=new Set([h,end])
 for(let i=Math.ceil(h/500)*500;i<end;i+=500)pts.add(i)
 let rows=[...pts].sort((a,b)=>a-b).map(a=>{
 let o=t+(t2-t)*(a-h)/(end-h),v=perf(P,key,m,a,o,0,'Interpolation').v[0]
 return [a,o,v,v*6000/nmft/gs,v-req]})
 let min=Math.min(...rows.map(r=>r[4]))
 return table(['PA','°C','Avail fpm','Avail %','Δ fpm'],rows.map(r=>r.map(n=>fmt(n,2))))+(min<0?warn:note)('En düşük örnek marjı '+fmt(min,2)+' fpm · '+P.doc)
 }):warn('Gradient ve GS gerekli.'))+note('500 ft örnekleme · doğrusal OAT · sabit konfigürasyon, GS ve kütle. Aradaki tüm noktalar veya engel ayrımı doğrulanmaz.')
}
function ifrPage(print=false){
 let gs=num('gs'),ias=num('ias'),h=num('altitude'),tas=ias*(1+.02*h/1000),nm=num('nm'),loss=num('loss'),angle=num('vda'),ang=angle*Math.PI/180,mdh=num('mdh'),alpha=num('alpha')*Math.PI/180,cross=num('speed')*Math.sin(alpha),dme=num('dme'),cold=num('cold',wx.arr.oat),ref=num('ref'),target=num('target'),height=target-ref
 let bank=r=>Math.atan(tas*1852/3600*r*Math.PI/180/9.80665)*180/Math.PI
 let air=gs>0&&gs<1000,ok=angle>0&&angle<90,valid=tas>0&&ias>0
 let pairs=[
 ['TAS · kt',valid?tas:NaN,NaN],
 ['Bank · 3°/s',valid?tas/10+7:NaN,valid?bank(3):NaN],
 ['Bank · 1.5°/s',valid?tas/20+7:NaN,valid?bank(1.5):NaN],
 ['WCA °',air?60*cross/gs:NaN,valid?Math.asin(cross/tas)*180/Math.PI:NaN],
 ['Arka giriş NM',air?gs/200:NaN,NaN],
 ['Radial lead °',air&&dme>0?60/dme*gs/200*Math.sin(alpha):NaN,NaN],
 ['Descent gradient %',ok?angle/.57:NaN,ok?100*Math.tan(ang):NaN],
 ['ROD · VDA fpm',air&&ok?angle/.57*gs:NaN,air&&ok?Math.tan(ang)*gs*nmft/60:NaN],
 ['ROD · Δh fpm',NaN,air&&loss>0&&num("desnm")>0?loss*gs/60/num("desnm"):NaN],
 ['FAF → MAP sec',NaN,air&&nm>0?3600*nm/gs:NaN],
 ['TOD · NM',loss>0&&ok?loss/(angle*100):NaN,loss>0&&ok?loss/(nmft*Math.tan(ang)):NaN],
 ['VDP · NM to THR',mdh>0&&ok?mdh/(angle*100):NaN,mdh>0&&ok?mdh/(nmft*Math.tan(ang)):NaN]]
 return grid(card('IFR · Uçuş hesapları',
 (print?note('GS '+fmt(gs)+' kt · IAS '+fmt(ias)+' kt · '+fmt(h)+' ft · '+fmt(angle)+'° · '+fmt(nm)+' NM'):fields(...Object.entries({gs:'GS kt',ias:'IAS kt',altitude:'Altitude ft',speed:'Wind kt',alpha:'α · signed °',dme:'DME NM',nm:'FAF–MAPt NM',desnm:'Alçalma mesafesi NM',loss:'Altitude loss ft',vda:'VDA °',mdh:'MDH ft'}).map(([k,l])=>k==='gs'&&currentApp()?'':input(k,l))))+
 table(['Hesap','Pratik','Geometri'],pairs.map(([l,x,y])=>[l,fmt(x,2),fmt(y,2)]))+note('TAS ≈ IAS × (1 + 0.02h/1000). Bank ve WCA geometrisinde de tahmini TAS kullanılır. α rüzgâr için course’a göre sağdan pozitif, radial lead için kesişme açısıdır. VDP eşik referanslı, DME offset hariç. Holding bank sınırını ayrıca kontrol et.')+
 '<h3>Cold temperature</h3>'+(print?'':fields(input('cold','Source °C',fmt(wx.arr.oat)),input('ref','Source elev ft'),input('target','Published ft')))+
 (height>0&&cold> -15&&cold<15-.0019812*ref?metric('Yaklaşık +ft · %4 / 10°C',Math.ceil(height*.004*(15-.0019812*ref-cold))):warn('Kaynak sıcaklığını ve yüksekliği kontrol et. −15°C ve altında onaylı tablo gerekli.'))+
 '<h3>Holding entry</h3>'+(print?'':fields(input('inbound','Inbound °'),input('heading','Heading °'),select('turn','Turns',['Right','Left'])))+holding()+'<h3>Holding · 1 dk inbound</h3>'+fields(input('prevout','Önceki outbound · sn'),input('measin','Son inbound · sn'))+holdTime()),
 card('Required vs available',gradient('sid',print)+gradient('mac',print)))
}
function sidSimple(){
 return attempt(()=>{
 const p=sidProfile(), f=p.first,l=p.last,ceil=Math.ceil,floor=Math.floor;
 const req=ceil(f.required),last=ceil(l.required);
 return '<div class="sidReport v14sid">'+row(metric('Gerekli gradient',sidPreset()+'%'),metric('Gerekli ROC · başlangıç',req+' fpm'),metric('Mevcut ROC · başlangıç',floor(f.roc)+' fpm'))+
 row(metric('GS · başlangıç / 7.000 ft',fmt(f.gs,1)+' / '+fmt(l.gs,1)+' kt'),metric('7.000 ft · gerekli / mevcut',last+' / '+floor(l.roc)+' fpm'),metric('En düşük ROC farkı', (p.low.delta>=0?'+':'')+floor(p.low.delta)+' fpm'))+
 '<div class="v14status '+(p.low.delta<0?'bad':'')+'">'+(p.low.delta<0?'Hesaplanan ROC yetersiz':'Örneklenen AEO ROC, gradienti karşılıyor')+' · '+(p.fixed?'Girilen GS':'Rüzgârsız GS tahmini')+(val('sidlast')?'':' · Tahmini OAT')+' · Flaps UP</div>'+
 details('Profil · gradient ve hesap',table(['PA ft','°C','GS kt','Gerekli fpm','ROC fpm','Mevcut %'],p.samples.map(x=>[fmt(x.h,0),fmt(x.t,1),fmt(x.gs,1),ceil(x.required),floor(x.roc),fmt(x.available,2)]))+note('AEO, sabit kütle, 500 ft örnekleme. Engel ayrımı ve OEI değerlendirilmez.'))+'</div>'
 })
}
function briefKind(){return val('briefKind','takeoff')}
function briefTitle(){return ({takeoff:'KALKIŞ BRİFİNGİ',cruise:'DÜZ UÇUŞ BRİFİNGİ',approach:'YAKLAŞMA BRİFİNGİ'})[briefKind()]||'BRİFİNG'}
function briefFields(){
 const k=briefKind();return k==='takeoff'?[['threat','Tehdit / önlem'],['wx','Önemli hava / ATIS'],['ops','Pilot / koltuk · flap · M&B'],['route','Taksi / SID veya rota / MSA / müsaade'],['emg','Reject / motor arızası / unreliable speed / COM'],['sys','Sistemler / yakıt'],['plus','İlgili NOTAM / diğer']]:[['threat','Tehdit / önlem'],['wx','Önemli hava / ATIS'],['ops','Stabil yaklaşma / flap / teker koyma'],['route','STAR / yaklaşma / taksi / minima'],['emg','Missed approach / COM / divert'],['sys','Sistemler / yakıt / zaman'],['plus','İlgili NOTAM / diğer']]
}
function drawWind(wd){
  const line=$("windLine");
  if(!Number.isFinite(wd)){
    line.setAttribute("opacity","0");
    return;
  }
  const theta=wd*Math.PI/180;
  const cx=500,cy=250,L=300;
  const ux=Math.sin(theta),uy=-Math.cos(theta); // direction FROM center toward source
  const x1=cx+ux*L/2,y1=cy+uy*L/2;             // source side
  const x2=cx-ux*L/2,y2=cy-uy*L/2;             // wind travels toward here
  line.setAttribute("x1",x1);line.setAttribute("y1",y1);
  line.setAttribute("x2",x2);line.setAttribute("y2",y2);
  line.setAttribute("opacity",".88");
}

function updateWindVisual(){
  const wd=read("windDir");
  const ws=read("windSpd");
  drawWind(wd);

  if(!Number.isFinite(wd)||!Number.isFinite(ws)||ws<0){
    $("windLabel").textContent="Wind —";
    $("headPill").textContent="H/T —";
    $("crossPill").textContent="XW —";

    return;
  }

  $("windLabel").textContent="FROM "+wd+"°T · "+ws+" kt"
  const r=runway();if(!Number.isFinite(r.trueBearing))return;
  const c=windComponents(wd,ws,r.trueBearing);
  $("windLabel").textContent=`FROM ${String(Math.round(wd)).padStart(3,"0")}°T · ${ws} kt`;
  $("headPill").textContent=c.along>=0?`${Math.abs(c.along).toFixed(1)} kt HW`:`${Math.abs(c.along).toFixed(1)} kt TW`;
  $("crossPill").textContent=Math.abs(c.cross)<.05?"0.0 kt XW":`${Math.abs(c.cross).toFixed(1)} kt XW ${c.cross>0?"R":"L"}`;

 }
function parseRawMetar(raw,code=station){
  const full=(raw||"").trim().toUpperCase().replace(/\s+/g," "); if(/^TAF\b/.test(full)||/\b\d{4}\/\d{4}\b/.test(full))throw Error('TAF yerine METAR gir.'); const txt=full.split(/ (?:RMK|TEMPO|BECMG|NOSIG) /)[0];
  if(!new RegExp("^(?:(?:METAR|SPECI) +)?(?:COR +)?"+code+" +").test(txt))throw new Error(code+" METAR bulunamadı.");
  const time=txt.match(/\b(\d{2})(\d{2})(\d{2})Z\b/);
  const wind=txt.match(/\b(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT\b/);
  const temp=txt.match(/\b(M?\d{2})\/(M?\d{2}|\/\/)\b/);
  const qnh=txt.match(/\bQ(\d{4})\b/);
  const out={rawOb:full,sector:txt.match(/\b\d{3}V\d{3}\b/)?.[0]||''};
  if(time)out.obsGroup=time[0];
  if(wind){out.wdir=wind[1]==="VRB"?null:Number(wind[1]);out.wspd=Number(wind[2]);out.wgst=wind[3]?Number(wind[3]):null}
  if(temp)out.temp=temp[1].startsWith("M")?-Number(temp[1].slice(1)):Number(temp[1]);
  if(qnh)out.altim=Number(qnh[1]);
  return out;
}


function metarEpoch(m){
  const raw=(m&&m.rawOb)||"";
  const hit=raw.match(/\b(\d{2})(\d{2})(\d{2})Z\b/);
  if(!hit)return 0;

  const day=Number(hit[1]),hour=Number(hit[2]),minute=Number(hit[3]);
  const now=new Date();
  const y=now.getUTCFullYear(),mon=now.getUTCMonth();
  const candidates=[];

  for(const dm of [-1,0,1]){
    const d=new Date(Date.UTC(y,mon+dm,day,hour,minute,0));
    if(d.getUTCDate()===day)candidates.push(d.getTime());
  }
  if(!candidates.length)return 0;

  const nowMs=now.getTime();
  const allowedFuture=nowMs+5*60*1000;
  const past=candidates.filter(x=>x<=allowedFuture);
  if(past.length)return Math.max(...past);
  return candidates.reduce((a,b)=>Math.abs(a-nowMs)<Math.abs(b-nowMs)?a:b);
}

const read=id=>{let s=$(id).value.trim().replace(',','.');return /^-?\d+(?:\.\d+)?$/.test(s)?Number(s):NaN}
const get=(k,d)=>{try{return localStorage.getItem('perf.'+k)||d}catch{return d}}
const store=(k,v)=>{try{localStorage.setItem('perf.'+k,v)}catch{}}
let manualRwy=false,A,P,view={},wx={},station='LTBD',selectedRunway='',report=null,version=0,computed=false
const ends=()=>Object.keys(airports[station]||{}).sort((a,b)=>Number(!!runwayData(a).restricted)-Number(!!runwayData(b).restricted)||a.localeCompare(b))
const runwayData=id=>airports[station][id]
const switches=['rwy09','rwy27','alt1','alt2']
function drawSwitches(){
 const ids=ends()
 $('limited').hidden=ids.length<4
 switches.forEach((k,i)=>{
  const b=$(k),id=ids[i]
  b.textContent=id?'RWY '+id:''
  b.hidden=!id
  b.onclick=()=>{if(id)pick(id)}
 })
}
function windMode(){
 manualRwy=false
 const valid=fresh(report)&&Number.isFinite(report.wspd)&&(Number.isFinite(report.wdir)||report.wdir===null)
 if(valid){
  pinned.delete('windDir');pinned.delete('windSpd')
  applyWeather()
 }else{
  update()
  if(!fresh(report)){const ad=station;refresh().then(()=>{if(ad===station&&!manualRwy&&fresh(report)&&Number.isFinite(report.wspd)){pinned.delete('windDir');pinned.delete('windSpd');applyWeather()}})}
 }
}
const codes=[...new Set(['LTBD','LTFB','LTAY','LTFE','LTBJ','LTBZ','LTBO',...get('codes','').split(',').filter(c=>/^[A-Z]{4}$/.test(c))])]
const plane=$('planeWrap').innerHTML
const diamond40='data:image/png;base64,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',diamond42='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAbgAAAEZCAYAAADlijD4AABfkUlEQVR42u29eXxdd3nn/zn7uavuouVq3yzbivclm5OQOBtJQyDQsKRACbSTzgClLbS/znTKDwpl2s6UljKlFFoYaKFhaRqYtIEEEhKSeInjNbZlWZZlydqvdCXd/ezzx7nn+GqzZfteWUqe9+slW7rLOed+7/l+P9/n+T7P82VAEEQ5ia1fv37d7bff/v2qqqoawzCgqip++dJLPzvw6qsPA0hSExEEQRCrjttvv/2DX/nKV6ypqSnLwTRNa+/evdbvfOIT/xeAh1qJIAiCWFW0tLQ0f/nLXz6lqqq1EN3d3dY73vGOf6eWIgiCIFYN119//drPfvaz53Vdty7Gd7/73akbbrihlVqMIAiCWBXceuut3xsYGLAuhaqq1ic+8YlTXq93K7UaQRAEsaLZsGHDvd/85jfHDMOwlsLevXut3bt3/zYAhlqPIEoHS01AECVF9vv9d2/fvr2aZZfWvTZt2oR169b9JYAaaj6CIIEjiBWJKIqNN9188x+s6ehY8nt8Ph8eeOABsbW19aPUggRBAkcQK5KOjg7+huuvh8/rvaz33XXXXdi5c+fHqQUJggSOIFYkra2t//eOO+647Pd5PB7s2LFD7+zs7KBWJAgSOIJYcWzdutVTV1d3Re99+OGHq6LR6F9QKxIECRxBrChuuummP7r//vsrr/T9dXV12Lp1q079kiBI4AhiJVFdU1Pz1s2bN0tXeoCCm/KdbW1tv07NSRAkcASxIqiqqvrVO+644y3eywwumUtnZyff2dlpUYsSBAkcQawIOjo6ctdffz2Wmvu2GG1tbQgGg38IoIFalSBI4AjiWiO3tLR01NRcfZ52VVUVtm7d2gmqakIQJHAEca0JBALNsVjsjxobG0tyvObmZjQ2Nv4GtSxBkMARxLXtRCyrrF27FpIkleR4N910E1pbW3+PWpYgSOAI4ppyxx13bOrs7IRpmjAMw/0xTROWZS3pZ64Ft3Hjxgy1LEFcHTw1AUFcZSfi+W9VVFSgu7sbpmm6jzMMA47j3L9N05z1fDHFQicIAurr6ymSkiBI4Aji2lJTU5Nvbm5eULyKrbOFrLWFXgcAu3ffGd22bdt/P3z48BeohQmCBI4glp3q6uq2G264QQyFQqW2CqWGhoZthw8fpkYmiCuE1uAI4ipoamr6q82bN1eW+riyLCMSiXR4vd4t1MoEQQJHEMtOQ0NDvrm5ueTHlWUZmzdv3hyJRN5CrUwQJHAEsdxU1tXVRb0+X+k7Jsti06ZNaGhoUKmZCYIEjiCWlWAw+N6Wlpa7JVEsj3pWViISiSjU0gRBAkcQy8r69ev17du3g2HKU1WrsrISDMP8PoBGam2CIIEjiGWjsbExX1lZWbbjV1VVYcOGDRv8fn+AWpsgSOAIYrmIBAKBt1VXV5ftBLIso7m5GYFAwKTmJggSOIJYFkRRjDU0NDxcToEDgEAgAJ/Pp1GLEwQJHEEsC9Fo1KypqZlViqscrFu3Dlu27OikFicIEjiCWBZCoVAuGAyW/Tzt7e0wDOWfqMUJggSOIJYFy7K+1NjYVPbzhMNh1NbWUi4cQZDAEcTy0NzcvHvNmvbyd1CWRTgcpp0FCIIEjiCWh8bGxnwsFluWc7W2tvoCgcAD1OoEQQJHEGXH6/VagiAsy7k2btwYqKur+xi1OkGQwBFEWZFluam2tlZYrvM1Nzejvr4+Sy1PECRwBFFWKisr//d1110XXa7z+f1+RCIRaniCIIEjiPKyfv16bf369ct2PkEQUFtbSw1PECRwBFFeJElCTU3NsgpcIBB4myRJH6bWJwgSOIIoG+FwWOd5ftnOx3EcNm3aJDU0NHip9QmCBI4gyoIoivdHo9HbxDLtAbcYtbW1qKyspHw4giCBI4jyIAhCRywWq1tOCw6wA00kSaIvgCBI4AiiPLS0tOidnZ1l2+R0MXw+H9auXUu7exMECRxBlIdwOLysASYOFRUVmJqa+jhod2+CWDI8NQGxEvjMZz4Tisfjz/T29g4888wz716xM0KWxXJVMCkmFAqhoaFhqyAIFZqmnV9p7RIIBKLvf//7/+nGm27a8crLL3//1Vdf/aNjx45l6M4myIIj3tTce++9jR6P59/e9a533fCxj31s89/8zd9ct1Kvtb29XfH5fMt+XlmWUVdXt2J397799ts/vH3Hjl+pr6urue222z6xe/fu6+nOJkjgiDc927dv39TU1LRbEAREIpG158+ff1KSpJYVeKkN2Wz24+FweNlPzDAMQqEQljt6cyls2bKuZf36zg/VVFdDlmU0NTfD5/P9CQCKiiFI4Ig3L4899pjAcdy3vT4fPB4PRFHEDTfcuPaDH3z0BgDMSrpWQRBCtbW1W5djo9OFWO7IzaVqb2fnthuamho3chwHv98PURDQ2dn5lgcffHAd3eEECRzxpqW/v/991TU1lTzHIRKJIFRRAa/PC0FgvwVgReV9BQIBs6amBrIsX5Pzh8Nh3HjjjSut6LLl8Xi+JckyRElCNBpFMBiE1+dDNBr9Nt3hBAkc8aalubn5jxiGAc/z8Hg88Hg8YBgG7e3tws6dOz+zkq5VFEWEw+FlTxFwaGxsxNDQ0P9cSW1y9913f6a5uVkwDAOiIMDj8UCWZbAsi5aWluYNGzb8Ot3lBAkc8abjhhtu+Ew4HHa3xeZ53nbDWRYEQeC3bt1650oTuGsRQelQV1eH6urqt66kNlmzZs2doiDwDMOAYRgIggCe52GaJnw+X/jGG2/cTHc6ca2gNAHimrFr1y6P3+cTLNOEZVnQNA2WaYLlOKeCfvWdd9553fPPP39yJVzvtm3bstciwMShoqICNTU1+XIdPxqNXs9x3DbTNGEYxiVfHwgEIAhCdSqdhs/vd79DXdcBywJvF4neHIvFqkZHR+N0xxMkcMQ1t+qrq6u/zHFcFcdxi75IVdWLHsSyZi+fMQwDlmXB8zwsywLHcUin01uqKisBALphIJfLQVVVHD1yBMeOHUM+n1+fTCaf7OjoOOJeHMs6x+csy+KKjm9ZlmVmMpl/HR4e/l45Gubs2bN/UVdXd82+GK/Xi3IGuHAc9x6WZX8/GAxesiyYZVngeR6HDh0Cy7KIRCKIxWJoa2tDLpeDaZqwTBPxePyeUCj0H7W1tUPlbBvLsjA4OPiLiYmJL1MXJkjgiAWpqqr6w6qqqo9xHLfoWtOl1qAcMSvGNE0wDOMKn2EYtsUGwDBMaKqKZDKJRCKBAwcO4PTp0+A4DizLrg0EAmtZloVlWfbAaVkwDMNiWXbENE3k83moqqqyLPsggJFytU04HL7vWgrcQu1aSgzD+JxhGH8dCASQSCQ+bBjGh1iWhd/vd1yOrp4AyHAcVwOgTlVVSJIEQRAwPT2NXC4HXdeRz+cRDAbh8/nqTNOsY8q4eJnL5cAwzAD1YIIEjliUeDz+Z4IgBEzTrFwoLN00TXcwWwjn+bmRhqqqguM4ZLNZMAyT9fv9TV6v952qqkJVNSQSAXg8HgDAjh07wLIsWJbFuXPnMDw8/L1wOJzK5/PI5XLI5/OwLOvJiYmJnyxn27S3t+cjkUjwWn4/tbW1ZYssnZycTAFITU5OAsAXCj+LXccju3btelcoFHoYsN2nXV2nMDQ0BF3XMTmZQCIxCUEQ0NjY+L0f/ehHv0+9iyCBI645w8PDf1TO44dCoT+67bbb1rW2tkLXdQiCiGw2i4Hz5wELCASC2LXrFnAci/b2dnR3dzNPPPHEY9e6XYLBILzea7slWyQSqaioqPjUzMzMF6/VNdx0002fefe73/3ZW265BYZhwLKsWdY1AHeCwjAM0un0p3w+X/v+/fufOHPmzHeohxEE8UaEffTRR//67//+a1YymbQymYyVTqetTCbr/m7/nbGy2ayVzWatXC5nTUxMWB/4wAeGKioqPnctL/73fu/3xqxrzPPPP2/V1dX95Fq1wUMPPfS5p59+2jJN87KuOx6PW1/84hfV3bt3f5C6AUEQbzg+8pGP/O+TJ09e0cA+OTlpfeADH7AEQfjTa3X9n//856+5wB07dsy66aabnrwWn/8973nPn7788stXdf1PPPGEdeedd36AegNBEG8Y3v3ud3/p9ddfv6rBcXh42PrCF75g1dTUfPZafIavfvWr11zgRkdHrfvuu2/ZBW737t2f3b9/f0k+w+OPP65u2bKFRI4giFWPb+PGjV96+umnSzI4GoZhffSjHz0GYFlL+tfV1f3jj3/8Y+NaC9zMzIz10EMPLavAeTyej/7pn/5pyT7D5OSk9eEPf/jxmpoaH3UPopxQJROirESj0XseeOCB39m9e3dpbliWxWc/+9lNH/rQhx73+XzLtvNoMBisrq6uvub9heO4ZS263NraWvMHf/AH933sYx8r2TEjkQje9773va++vv5W6iEECRyxatm5c6f29re/vaQFiquqqnD33Xc/WF1dvXa5PkdVVZURjUavfYdlWUSj0WXbE27t2rVrb7/99gdDoVBJj7tp0ya85S1v+W8APNRLiHJBaQJEOfF0dHR8a+PGjSU/8AMPPIBnnnnmO319fc3L8UHC4TAikcglX2cYhpN4DsuyoKoqTNOEaV7QJCeHkOd5cIWyZEutc1nIKwsACAJIlvtzt7S0fGfnzp0lP25tbS3q6upuFwShQ9O0Y9RVCBI4YlURjUYfXrNmTWU5ykuFw2HccMMN9T/5yU8empyc/NFyWE6LbTZqWRbGxsYwPT0NnueRyWSQSqUgSRJ8Ph9kWYZTjBgAnIT1ZNLWp+JdFDiOQywWQyAQWLjD8jxEUbwnEok8mkgkylqWqrq6+qFbbrmlvlzlwbZu3Yrm5uYfnDlzZj31FoIEjlhVBIPBP9m+fXvZjv/QQw9xTz755B//4he/KLvASZI0r0yWpmk4d+4cpqenUVFRAUmSEI1EEGxvB+ZUpbIsE5qqQTcMiKI4ax3NsixkMhkkZ2aQzmQwMDCAZDKJ5uZmxGKxeeeNxWIIh8NmIpEo62fu7Oz847e+9a1cuY5//fXXY+vWrfqZM2eosxAkcMTqorOzM7t2bfmWyRobG7Fu3TrrF7/4RRjAVDk/SywW053i04qiIJFIoK+vD83NzWhqaoQkybBMEzPpDI6f6kZfXx/ODI+hbyyOdDYHy9Ddih9OTUm/14OaaBTtlSE0NTejrb0djZWVEFkWumFgaHgYzz33HNra2lBfX++uY0ajUfj9/nJ/feHNmzdb1dXVZTtBKBRa1FIlCBI4YkVTVVWFqqqqsp5j+/btO6PR6CcnJyc/Xa5ziKK4PhKNtsmyjFQqhZ6eHvA8j127dgEARoaH8XpvH14/fgKHes5iKpXGvKrCDAOGZWEZBhiWg2UaGAPQOzCIPQUrjmVZrGtpwvXXrUfn+nW4rq0ZbW1t6O/vx4kTJ1BfX49YLIZQKFTWXQUKIvrJlpbWneW+R2pra03qKQQJHLHqCAQCVjmr3wPA5s2bsWbNGrNQILhc/ArPcdvPnTuHyUQC69Z2wO8PoP/cOfz0pb040n0a/WNxmKYFgefAF20zxPCFdTsGAMMCpgmwhf9nCSBgaSpO9fXj9Z5ehJ7/JTZ1tGH3DTtw6403oKa6GoODgzgyOgpBEKBpWlnbdc2aNeb27dvKfo9UVIQao9HoBycnJ/+ZegxBAkesCoLBYCQUConlPk84HC57AeRYLKb6fD7wPI+tmzcjlcniW49/H8/sO4iZdBoWw4LnWPA8a1tqvGivwVkWwDpiV9gEgOXs39nipS0LsCwwogzeMsHpGrKKgleOvI7DXafx1Auv4INvvx/XretAOp3Bk08+iebmZuzbt69sn9nv95fd+rat/MqQYRi3ASCBI0jgiNWBZVl/6vV6y56nJoriksL3r1KsEYvF0NDQgL2vvop//NFPMDQ2bouaE9rPcWA43hYuhoHF8WAsC9ZSkrJNE4yh278bBhiRA2dZYDkVmmHg9Z4z+MxX/gH33Hoz3nf/Pbj77rtx+vTpfDk/s73Lg1D2+6S6uhq1tbXK9PQ0dRqCBI5YJTcWzxvLYQEIgoByJ2BHo1FUVlbi20/8CP/+/IvIqBpEwe46tqixAMvB4niAY21XJCxYjG2lMSwPyzLs1xZPAkwDDMPCgg6LLRi7rGG/R9fA8CIY1gTDalA1DU88+zwGh4Zw785tONXV9Z8A/ARAWXbK9vv9y1IxZRmCZQgSOIIo/cBVWVm5HEJa9oCLcDCIf37qJ5jMa7BMy15jYxjbWuNtq80SxAvrbK7wFV7HMHbQyZzUAcYquCZ5ATBNWIZWJI4MGE0FGBYMy4KxTHgYBge7TmMonkAip9wgABGtTAIXCASWReCCwSCJHEECR6w+gZMkaVnOJQiCUs7jhyoqkM0rsCwOLAuAZe11NpYFWBYWL7i/M5zgKC/AC7ZVBwC8YK/JzYFRFVgcB0ZVwOisa9mBYWGxLBjDAEwDMAxAECEAmEyloJoWYjU15vmxsbJ8ZlEU3cT0clvg5XYxE29eqBYlURYsyzKXQ+B4nkd//8B7AKwr1zkykg8GL4JlrFniZgmibbmxdmCJ+7jHZ/9IHoDj7Z8FxA0ALFEGOB6W1w/L64MlSmAYFowgguF4WJxtHVocD4blwPACGMuC3+dDU1OsrO26XAJnWRalChAkcMSqETdm/fr1wXJHNwKAIIoQBH4LgLpynUPzVygma6+tFYsb2IIQCTLAcbBkLyxfEBAl29VYcEEu+OM2luk0GsCLgOSB5a+wRVEQwTjHEgT7MV4ARBm+QACxSPkErrq6Wl2OIBOGYXDdddc9+thjj/0aAI56D0ECR6xk5Le+9a1/fc899zzq85V/uy+B5+HxeADAKNMpKibOn7+F4QQwwmxxgyDa62ySZIuSUJQecEGBZ/+Isi1Sksf+4fn5wseysHwBWF4/wHJF5xVgiRLAADwvQBDLloVRPTk5uYPjyq83pmliw4YNwampqe8CiFL3IUrqiaAmIEotCJFI5HdaWlqgKErZT8ZxXFnX+gSgKTk+8qGq1nbAsi5Ybrxgr5MJEiB73DQ31xoTRFvIuAvrc7bJwtpWm/N6QQCcpG01f0HkLMt2XXr8YHJpMLwIS1ftYBS28HhtbblEfcPkZOKdy+GiNAwDNTU16OzshM/nQyaToR5EkMARKxarvr4ekUgEhmGU/WQMw7jFi3VdL/nxNSDNcXYC9wVxEwFRgiV7beGy3Iux/xY9hQhLAYBlixrjOEssgOGLPwDAiXZlE44HdA1QFTjJ3+A42+2pa2DyDCw1DwgCNFNC94lj9QBGAUyX3LXDsih3FRrA3lnB7/eTuBEkcMQqUTjLgt/vR7mr3TvnKlPZquZNmzbtCvl8DaH6ehgsB9s3KNii4/FdCPu3CiIme+3nGc4WOo63hcqJuCx2XTrv1RRbIE3jwntECVCyFyw7hrEfMww7eVzXYFombt+6+ee1PI5IHs//FEUR+197DYP9/XsBnLvKzz7CMDiu6/rGcn9/hmEgGAyWZXJCECRwRMmZnJyEIAjIZLNu9fxyoes6MpkMdF2/2pPUbtu27fPbtm1DNBpFNBrd1tnZud0ry/jJ/kM4NZMDL8mFtTBpdk4bywCSF+AlgONs643j7fU1B0m+YMUxsC014EIwiqnbVpym2i5MyQtYWfvvwrqeJYh2ArjAQMtx+NjHH4PIYOurBw78y5HDh518wMMej+fQ8ePHsX///scVRXnuCtriVCwW+56maX9a7slJPp9HVVUVylxLlCCBI4iSYI6Pj0/quh5NzsyUXeByuRwqKyv/FsCrS3h52OPxeO+8806sXbsWvb29awVB+HpjYyN8Pp/HMIz6QsAKbr75ZrzlLW9BLpPGv+89ULCuWECQAY+3yBpjAI8fcESP5QBRBFjeFj65EEk6q4oJY1t1jvWnqfb6G1s4pq7Zr/EGgGzqgshxHCyvH0w2BUsUYYFBW1srkskkek6fRltbG1iW3WYYxrZQKISbbrrp3aqqjicSCQwMDPz9rl27vtfT04PnnnsOiUTiogniAwMD4nKsoaYzGXi9XnR1dU0CoHQBggSOWNFMmKb5kYmJiR+PjIzAWiT/q1Rks1kMDw/HAeQWeLpdluXr77jjDrS0tKCrq+uP/X7/hqamJng8HuzcuXNBq0LTNJiFav/pbBbJXA6M4AMYDpbsuRDxyLCA129HRjKM/T/LFkL5pcIaXEHciyMSLVxYhzN1gPUU3JK5C3lzmgYYGuAN2iKnq+5xLNkLRtOgFtx6qqrCNM1ZkwlJkiDLchBAMBKJYM2aNX+padpf1tXV4bbbbkNFRcWnNU07c/jwYfT09GiGYTwxS3jS6bIHCZmmidGREbAMg0wm8xEAE9R9CBI4YkVz6tQpfmBgAKqqwjAMlDPcPJVKoa+vb9Zj11133SdbWlo6dV2/oaKiYnNDQwP8fj8aGhrAMAwMw4BlWa6ILTTwOut6uglkwYNlWViSfOFFLGu7EZ3UAFGyH5M9BcFjC1aXYEdKLib0llSInmQA2WevxWXT9ns1C9B12wrMFyw9xxrkBFeAHHGbK9RzH+M4DpFIxNkl4POyLOPBBx/Eyy+/jEQi8X+SyaTR29urdHd3f7y3t1c/ffo01q9fX7bvzjAMZLNZDAwMYHBwkMYiggSOWPlks9ln9+7d+4MbbrjxPZOTk6itrS3bufbv3494PP47b33rWz9QX1+P1tZWbNq0qWPTpk2oqKjASy+9jGPHjtpitcRABsuy3AhQ3TCRVg2wFT7bDemIhuy13YwMe8FykzwXIigLf1scB0OQYICxBUeSAU0DZ5ngGYDRVXutTlML62+WbRXm0oAl2hagZRVcnZZt2TEMLK8feVUtCNzSrWTLsqDrOjRNQ0tLCx555BG8613vQiaT+bCzmevx48fvPXr0aPSpp57CfffdB7FM+XZTU1NgGAZ79+79QSqVepZ6DkECR6x44vF4+vTp00/fcMMNbz158mRFuQQuk8ng3Llz+NKXvhTZtGlTJBaLzVvv43kehmFccci7BQuGroFlit7PcvYamxPxyHKALBfEjS/8LsPgOFi8iIagB3WyAC/HuIIUNxj05kzkdR2ikgEUxX5fNgMYui1y2bTt4TQNW9xYHmBskWZYBrl8vnA844rWOh0RlyQJkiQhEomgubkZd999dwcAPPnkkxgaGkJra2tZvr/e3l5omjZz6tSpp+PxeJp6DkECR6wKnnvuuW+HQqH/euedd1bcddddZTnH2bNnce+99+KWW265qMVyuTAMc+F9pllwNRZVHBHEC9GSjltSku30AMkOQjHAoi7kx/01fmwLcmgSAM4VIAtTOoNTWR0/nebx6iTA8yIYVbEttmzaXqfzFCw5jreLLYuyvRZXcK3mcvayo7NmWOrq/zt27MCBAwfKJnCHDx/Gt7/97ZEjR458m3oMUQ6oVBdRNk6ePPlro6OjZQtW2L9/Pzo6OspybFfgGMYWLSePjRfsvzkekCRbhES5YLl5bHETZDRXhfDpNQG8q5JHq8gUiRsAMAjzwM1BHv+1UcTDNRIMXrZz60TJtt4K62z28aULOXKSd5YFW06qqqowMTFRljzDTCaDkZERnDhx4teopxAkcMSqo6ur69R//Md/vHL48OGSH1vXdSQSU2XbS8xx35mAbak5Ylco0WXXopQvuCglGZC90AQZsaAff9jkQZN06eAaDwM8WivigSoBFsPBkv32sXx++1wsZ6cLOCLH84WITAb5XFk39YYoimhobMTIyEjJj33w4EE8++yzP9M0rYt6CkECR6xGcplM5tMDAwMlP/Do6Ci2bt1S9j3nDMuyK/qbVqEMl2y7KCWPHR3JsLYgiTIsyQPB68PbqkU0y0uPHOUYBo/UCKgMSTBZHpAKAS1SIdWAKSSSi7Id2CJIYGAhmdfK+tk5jkNlJILBwcGyfH8cx2VQviLZBEFrcMRlM2+PFq/Xi2w2i+uvvx7nzp1DS0sLLMv6nfb29neGw2H/6Ogo0ul0Sa2t0dFR+P3+sqUgOBacqmq2a5CBLTIsd+FHkAoVS0RA9sKUvGiUGLwtfPnXFOEYvCvC4at5EZxSiKQ0TTtNwDIBQS/kwhXWA8EgZ5iFa7TTMcqxA7fs8aC3t7ekx8zn8/B6vfj85z//0NjYWNe+ffv0VCoFr9cLnufxi1/8AslkEgzDgOO4zxqG8UI8Hkc2m3XvNwfnsSLGQQnjBAncm16kbuU4DhUVFRBFEX6/HxUVFfMG+IqKClRUVCAQCMDj8UR6e3u/5vV6EY1G4fP5EAqF4PP53GLHgiCgtrYW69atw/r16xEMBvHd734Xk5OTJRW4vr4+tLW1lb2hNNOy89+sQjFkpyalp7AVkCABHhmQfbAsC++o9kC4wsotd3gZPOHjkFAYMBxvi5yh2ZVNeBHgVbs6imBbcdlCmkA5k+llWS75Maenp6FpOh544C4wDNP+/ve/H4ZhYGRkBMePH8dv/dZvIR6PY2ZmBslk8vFcLodsNgtVVd08RsMwoCgKpqenkc1mkUwmMTk5iYqKir+tra19cWRkBKqqIpfLYWZmxrVIDcOAqqpIJBJQVRUzMzNQ7XY8B+A1GhpI4IgVgtfrfUwQhK2yLCMYDMLr9aKiogJz92FjGAahUMit2q4oymbDNG8Jh0IIhULwer2uwPE8D1mWwTCMW6lfFEUIggCv1wuv1wuPx+OGlvM871oOBw4cwPr16xEIBObN2PP50q4XKYpSFovFaS8nCdyyLDui0bHW2EJRZaZQbksQAcEDy7IQFlns8F652Pg5YJcMPOmRIebzduCKKANqIXLScY1m04VNVfNlv8f8fj9kjweapqFUG6Cm02kkEpOz0ho4joPf70dNTQ02bNiwZCtb0zRomubWJM1msx/P5/Mfz+VybsK+E2Wq6zpUVUU6nUY6nUYymUQqlUIymYSiKCM1NTU/Gh8fRzKZhKZpSKfT7uTBNE2YpolUKoVcLod8Pu+Kq67rJ3K53FdoRCKBe6NRDbcW06Xx+XzuT3V1NSYmJj5gmuZviqIISZIQDAbh8Xjg8/ng9XohSZIrNAzDwOv1QhRFeDwehEIhMAzT4Q8EuEg47IqX1+tFIBCAIAjgOA6CIDiuHncLFEeUBEEAy7IlqxWpKAry+fw8gQuFQiWtFm9ZFoLBoFNc+JKvvdJzOAMbgCK3pFgI9BAubHoqiDAsYH1QRFi8cpcpCwadXuDfMiygsPYKuSDZa31Kzv49X/hf12Zda7nqfcqyDI5loShKyQROUZQFk8cvVl1mITiOA8dxrpUZDocv+zt2kvp1Xa/Vdf2/6Lo+q9KNU7pNURRomgbHmsxms0ilUkilUpiamjI5jvt4NptFJpNxrUbnHio+jyOqzmt0XYeiqvB5vb/j9/uPZjIZZDIZjI+PX2mU7BgNy29ugbsTQMiZnTpuM8cycTqes7ajqio4jnOtI4/Hg0AggEAg4Dl06NA/eTweVpZl91iOlSPLsisyjlUgyzJ4nockSYXjheAP2O/zyDJEUYQsy5BlGR6PByzLQhTFZdmXqxQ4A8NcqqqqkE6XLo9XVVVX6C9FPm/P5C+3DZ3PoSiKXWTZWevjuAtluHjBdiMCMHgBdTIL3rqcKc98ahgLNYyFhFcGm84UKp/IQC5rr8FxPMDYrrpUqvy50R6PB6ZpIpPJlMzFrGkaampqFnzucgSuFJY6wzBgWfZqxZsFsGhNM6dyjK7ryOfzUBQFqqq6E8LpmRmkU6lnHHepU8LMSa9xxNY5TjabRS6XQy6Xg6qqSCaTyGQyUFUNNTWxPwuFgq+pqopUKuW6YLPZ7Kz1aqeEnnMcZy3TsW6LOAPgGAlc6WeOvy4Iwo0sy4LjOPh8Pvj9fjAMA5/PB47jXEGyLMv98py1I2d9yXGlBYNB+P1+9PWd+w1ZliTHJeccw3HTOYIiSdIscXJ2jnasH9tNJ0OWZ7vqBEFwLaM3G4tZg1VVVRgbK93EUlEU131aXiwYhm6LiiDB3ttNKIgMc6HGJMPAknm0yAyu1pCKCCxiXmAiDbDObt/OuTTFdlHmM7Y1yTBlFwVJkmAYhutiHhkZQTqddq0nwE4ncDwExd+LIx4cx8GyLNfSyufziEajC94/5XI7X9NBtsiNP9e7cSWeBV3XYZomFEVxhc8RS03T/ls2m53lni1YqGAYxn3vXCF11jgdsctks8hls2AY9lxtbezpZDKJbDbrWqGONet4D5zxzjRNdwx2riObzbq5lJlMBul0GoZhuPdtLpd7XNf1l5dd4N75zndW+3w+HDlypHNmZubvHBeXKIru7CcUCrl/8zzvWiFer9f90MU3rbNI7ByneC3HES2v1wtN09ZIkiQ6FpOz7uPM3B2Rcdxwzv/OOR1RKu5kxf/zPO92yHJu5/JmYrF29Pv9OH36tNsZjh8/jvPnz4MrBKZoqgrDMKEoedcl5FiDxbPWxsZGPPzww1BVFZZllT1FoHjCBBQKKhd22bZFRwR4ASbDIMQxqGav0nwD4IcJPwNYbMFq1DR7zS+TKlRTUQv7zQkwUX6BcwIznAHqxRdfhKZpqK2tdd3OqqZBU1WYplUYWNVZOxyMjY2hpaUFH/jAB2BZlrPF0aIWFXHxPuZYm6W+/x1XquNOLYhQi2maH3UEybEmnd+LXfmOleq4eVVVdX+c9U9HiBVFKVidKkzTfB+AUcMwkMlkoGmaE/jjuobz+byrHc6EyZlYHTly5GOvvPLKESyws/2CAnfjjTfeev/999/S0NDw5z6fD7/6q7/qCpcoSa47zTHtHdGQZdld53HWj5zneZ6nm/cNDleYNMwlFAphenoapmmC4zj0nTsHXdOwbds2dwIyd/ZfPJsXRREDAwM4fPiw2/mKO3o50DQNhq5D1TQwXOE8LOcmWbvFlsHANIEqgUWkBMaHzDIIsAArAnAKwDCcbbnphVQBXgA0FdOMMMuderkD5VLf51gABc8Ktm3bhnXr1s1z5y72dzwex7//+7+7f2cymXmBUMXvvRKXMlE6l60zsVlGIoWfy2JoeBjxeByHDx36xcTExM+7u7vvWZLAtbW1/cVHPvKRXbl8HgG/v6zV4Ik3kMAVLOa5eDweZDIZd+ATBAFbNm9GU1PTko8dDocRCoVgWZY7Eyz7IGgBlmnZ1hTD2GtvxTsKFAw7iKUTWoZl4OUKp3DW/ooCSpyteaxsxrUVy71u5czmF7OyLvW3MwF2BMwJwNB1fZ53hybBxJK7Z+G+//CHPwyGYTq/9KUv3Xv06NFZu1LMGyHWrVv3Ww8++OCWxsZGexFT06gliaUJ3AJrcJOTk3j11VcxOjo667kLrr/Lc584bgrHBV1uTNOEJAjQLMAwTTtykmFs9XOuTeDhYSxIzMIWka7ryGazmJqawvnz5xGPxy+aNmEWhJMVCyXBHLUFYLI8dBMQOBaspsAquIvKKQyO26lUTE5O4tChQzh//vw8YXTcT8T8+z+fzy9rEM4qaRgAwK5du+qDweBbAQgXteBaW1vDO3bs8C02G3szMzMzg5GREXi9XjQ0NJAbZYFOOJdEIgHbjWe6LspynKfUrhrDMKAZBio44L9sbcVZIYRX+kcxqlsQBAYcw9quQ9OCyQCMOH/1TdM0DA0NFXYdH8HE5ASqCwWMW1tbEQqF0NDQMC8aVDBMmBYDw2JsWbMAgxVgGBZ8loGNsRDua12P57991Bbda/TdXumEgWEYtLe3zxusHbdpqe6TNwrZbBa9vb1QFAWhUAhNTU3LEGC18ilexojFatHa2vrJvXv3PqHr+p7FBK41Fou9IxKx3aGmYSy+E/GbjP7+fiSTSUiShHw+j7Nnz6K9vZ0mAHMGr4XEwolgLeUg6Vhx5UY3TfBKCvc2BLHrpk50Kwx6dB5nDRYmJ9rqwxrYJvLwcxeu7+zZs255sqamJtTX1+PYsWO47bbb8NJLL2H79u0YHh7G2bNnoSgqOjvXu0K3g7dwnmdwXtdhCQDLCWiqrESsRsJmycIan4CJ4UEoueyyCH6phdLJqaO+c2kMw8ChQ4fQ2NiIpqYmDAwMoL+/H+3t7TTBLiIQ8GPbtm144YUXUFz7dpbAybLc0NLScpOTMOlEyrzZyefzGB8fR0dHB0KhEACgp6cHiURiwXDnNysLrcHZ6ypwImNLNvMs933pRILpuo5INApvsAKp4X6sZRjsiNWD9foB6AWrI4egZSE1oaB7ZAQzMzNoamrCmjVr3NyxqampWdVROI6DswwwOTmJY8eOwePxIBaLYY3Xi0/4eOS9jL2ht8lAMFUoyRwmhofRZ1loam6eFfW22gZtURQXtOAuJ/jlzUAqlYIsy2hubgYA1NfXo6enB6lUalZpvTc7TkT/XG/ILIETBMEojna0Ow81HsMwbvpCcSfVaH1ynsAtNKtkGAaSJJVs4HJSQspZwaN4zS9UUYHa2lrU1NQgl8thaHAQ8XO90DUdHMdBUVXIHg8qCi7HDRs2LOhiW+jzezweNDQ0oL6+HjMzMxgcHEQqlYQsSpAkEQwY5JU8FEVFTSyG9Rs3wuPxuGk5juu33N9rKfPTLrb+SAI3G0mSZiVeO3ls5KKc36cWum/4i73BNC262Qo3WSgUwoEDr2H79m1uQmR7ezvdYXMEYYERy00nudzAkktZWMu1VuNINsuy8Pl8WLtuHYB1l3eMQt7nYmLkzEAdD4GTpFuYeC6YEiEW2rSU7boQoiiWVOAc9yQFTFwaWZZRX1+PkydPut91XV3dkqr4vNFhWfaS+kS1KJdILBYDz/M4duwYBEHA+vXry5qH9YYRuKJBrVTnsYsC8GUVOOfz5PN5HDo3iHRFFRp8ImSOg8Ayl73+EQgEUFVVheeeew47d+5ckgjMbTMFgKrqmFY0DGUUJATfskxAncT7UrXrYgJXgpJZb0jvUUdHBxKJBBRFgd/vv+pqKG+09rligeM4FixLC8GAXY0lFouhurqa8nUWvV/mr8HxHAeL590E7VLc0HbZIZS1rJNpmmAsC0mLwze7x8AP/BJCOIp2n4jWcAVa66rRHPRijYeFuIRbgWVZdHR0XHZwwIBiYjhvoDtn4WRGRU9vP7RcBmY+h4gYALtMLr1SCZzz/TnJ/XOfc9Y9l6NKzWrCCfwjZt8vxePNQqXeyIK7ArOYWHhmvliiN8MwSKfTJZudm8uQ+zVL6BgWDADdBE6mDRw3Vei5GYTCHLb4GNwQ4HBniAO/hHtjqffPGdXCT7IMXp/U0J/WwGgquPQ0OF0HAwYM7HQ8y1qePLhSuROLA0moLxFXey9d6h66uAW3SOklgliq6DgJwolEomSz8svdVuVKOs6F2ntm8Ynt4iIMIHAMcpqJX05Z2G8I6GGAjwQteLirF5qjeeDvZhj0ZgFJASQG9kanrjfFWtb0nVKLZzgchqIo8yxPSvQmSm6QXGogIVcccTUDoTNb93q9JbuXnKi+cg6EC6bIqMqsbG6WAWQW0C0Wr2dZJMzSfL49KtBvAl7GFtM5LQoYhr3TN5irShNY6vuKdw4oxT0SiUbd4rkLXRMJHHE5E9ErFjiCuJzBcrG1yVwuh1AoVFJvQCndZot9nnkDrewprtBVLDkoZagLc9GOadm7CvASGACGYV5xGa2lComTklCSGTXLoiIYRCqVWvAaKPeWuByBu9SkmQSOKJkgLATP81AUBcFgxaz8yisVu+JtMkpZH/EiJwRM3ZadXAZFFY7t/dmWw8NhWYCaL0gfY1tvmnK1O/MsGWefw8sRxcWse4Zh4Pf7kU6nF82ZJIjLva+uSOAEWoMjSsDMzAwikbB7M3o9HqTTmcs6RjqdQT6fd/cQFEWxrIn2sxKonUHd+ds0C/vC8fb/5cpDsyx3Q1VwPGDocNffCmuDplXeRG9FUWbtnl68+elSOXz4MLZt2+b+7fP5EI/H540tTgI/5ccRZbPgKASeuFJBWCiqybIsJBIJhEIh975au3Yt9uzZc1nHHx8fQzhsi6TX64VlWchkMmXrOIu7yhhAUwE1Z1tRYABFLX176gA0w94DzrIAJWuvAc66Jqbsa1bZbBYsy7olx3bu3Inu7m5ks9klv39waAhrOjrcxyRJQjweX9AiLN7pmSCWYr0598tCxtisR2RZxsTEBEZHR6n1iCsSuHl5cDyP0dHRWZUXampq0NbWipdfvvQu9c6O0ENDQ7j55pvd+1RRFORyubJ9Hkc4LgRXWPOFrpztaWBZz7cYyWQS2WzWLVPX3NyMtrY2PPXUU4jH4+7OywuRy+Wwd+9e7Ni+Hd6i718QhFk7fhPE1fRTlmXR09ODvXv3or6+fvb4U/xHfX09RkZGcPDgQTzwwAOFhFqy5ojLm1EVw3EcpqamZqUIsCyLu+66C//6r/+Kp556Cp2dnWhpaXEDGXRdx+TkJIaGhjA9PY3jx4/jsccec+vvORbW1NQUWlpaluEzMbb1xAsX3IbXrkdfsCKLIinLxczMDHRdn5XDuGPHDoTDYTz99NOIRCKoqqoCx3EIBAJgGAa5XA6KomDg/Hk0NjRg8+bNs47p8XgQCASgKMqse6Z4uxyCWCqapqGrqwuhUAhTU1PZRQUul8up9913H8bHx5HNZhdN3CWIxWZSc+8XRVHg9XrnReFZloWHH34Yv/jFL9DV1YXjx4/b7jCGgdfngyRJUBQFra2t+MQnPjHvfE75onKmssx3uTL22pfFXjOLyvZdFgSt4L501iLL0RaZTAZtbW3zHm9ra0NbWxsGBwdx7NgxqKoKURTBMAwURYHH48G999yzYMV7SZJcgVvMciaIS8GyLDiOw/T0NBKJBB555BEcOnTodwH8BgBjnsBt3br1H++//3709/fj1KlTkGXZLfrquJ+KfwjCHXcXqWqfy+UQDodn7cRQbO3t3r0bhmFgdHQUuVzOXWOrqKiY955impqacOzYsQW34Cm+DqdAbXEE56XuXdM0oSgKsrnsygiyWmTAN0wT8XgcpmmCLwSELVZdfe7vpmmnFxS7eYtfwzAMNE3D4OAQ7r77rkUvraGhAQ0NDZf1cbxerxtJSeMIUTyxWejHcWU7eW+GYcCyLMTjcRiGgRMnTmDr1q3YtGkTbr755g8dO3bs90dGRiZmCVxjY+Otd91116aamhr4fD780z/9E95y++04c+YMpqam3CK3ThFYwzDcBNDirUWcSCin1pyTlOvUCXNeQyL5xrxJFxK4UDgMn8+36Ps4jpvnO78UwWAQw8PDOHXq1LzNVJ1ABY7jIMsyGhsb3XtNEATXXVocul78O2CvHZ49exbZbNbOBHBck6YBsPyFNAGOBzgByCsAU6L6iQwA0wKcaMV8ZlbkpLNAZ5oGBEHAXXfd5XZ6Z03M+d2yLDAAtKKBwdB16LoBlmXx6oEDsCwLuqbCMEyYpgWet/u1pmk4e7YX4fDDJb1PPB4PeJ7H5OTkvFqCVMlk9U1qnTqzzt/OhsTO/86PbhgwDcPd5mnuxNgxpAzDgKIo7kRTUVUYBTe5s7OFz+eDruvgeR6vvvoqfvu3fxsA8PDDD+O55557fGRk5J5ZAtfa2vrFX/mVX2EBexG/uroaM9PT2LhxI0KhkGvJaZoG0zShqio0TUM+n3d/dxJCHQEzTdMVOudinMVltyEKIdeOYIqi6IqhI6jOViPOsZzfnf3HHFdSOYvvEpeGXyCtJJ1OQ+B5yLJc8vPV1NRAURREo9FZIlW8p+Gdd945qwpH8VqS85pi1+osN6tl4Yc/eRaWkgM8fltgVAUQZDsvTVyOgsCM7ZJUlaKIyhwA+55vXcB9WCqmp6fR29tbtsnQzMzMkj0BxOXh5IgWC09xMWtnsuOM5c7fmqZB1/VZoqUoijt+O/swOmOx01/m1hid6zGwLAuarsPQDciy5BpCPM+7ea2iKLq/OztLLLTsUTy2nDx5Ek1NTW6/3rBhA7Zs2bL+0KFDd2cymZ/zAHDfffdJv/IrD+jOLJrnebS3t+PVV1/Fxo0bF92PaikK7zRisaLPVfrihWWncZx1BecYiqK44lgcgaXruiu6lmXBME3k83lohTUBzhFJhoEoiu4X4Ay4xaLqWJcAZs3yiyufOyLqWKzFomp/wc7v9j/MnMEUV/j35Tw29/nlsJSdDjX3XNPT07Nu/rm7UC/0e/HfxbPA4k6n67ob1HC51t/StYWBoWl2ntvcNrRwIS9ueabLRdfgCDAD0zDAlmnLoKmpKYRCIbz4y1/a/dGyIMuyO5l0xgVBEMBxHCRJciegTl9y+o7TT5z7Q9d1KIoyL6cun88jl8tddq7dxbwIsz291kX7XHHpp+LnnbFmoeeKH5+7a0bx9ei6PqufOELiuIOLrSGnHxTv9+dsslz8eidQp9gocAyM4v/NwrgYDofd78Upd+eM7c536YzBzvPOj2NUFI+JxePmQo+X08XPABgbG0NLa+uscfgd73hHw969e289ePCgLXCapn3i5ptvunmun3yhZMzLwXmvo9al9NUudlMXD45zB1XDMNDb2wtRFBGLxdwbDIDrznEGVGd2OXc24/xomua+Vyu8xjQMKIWcKJ7nwBW5ZLlCWxQL5UI3TnEHKrY8nNfMnd06M6qFOrZT9eNSLh/n+eLv2nlsbidfTEQzmQwymcw8a2hychI8z2NkZMR1OxiGAUPXgUInL3ZjmKaJTDYLyzQhiCKEQhs6rgmnHURRRDgcRjKZLK/btTg9wDTtbmXoAMsub5wJA/u8lmmP0ZYJpshSLQczMzOoqKhAXW3trFl6sZVVvJ6XzWbdQdxZ93R+Vwt7yjmupuGREaiKgr379s06p1GIoD3X339ZTeOIv3GREm66bswSuFmT0wU8QIIgzPuKiwdup38WWzRzJ7xOv3YEo1jonV3uiy2juZ6IuddZ/LcjREuZLE9PT6O/vx8bNmyYN86sVliOQ39/Pzo7O2c93tnZiebm5taDBw+GeQCtwWDw7Q0NDbM+aUVFBerr68taLeLKJtVXZ5EEg0FIkrRgdNdy+a3nWrjFA8VClk3xjG+h4qKXCq0uFuOlznqd4y1F4AAgFAohHA7Pu2av14upqSmcPn3aDYZwOrVRcJtYBVe2XFib8Xg8YFnWfb3j6i5eJ3NSWJyE4XJxwbVq2WtuHm/57xH9YpkIjP0CQ4dllDeNZ3BwEB6PB8lk0h7AOQ5s0azcGeidfEHHirvgzbAWDO7heR5DQ0PwyDJ233EH+ROXQwyKLKs3CqqqLhiMVl1dja1bt/76iy+++C2+pqamZdeuXbdWV1fPepHf70cwGCxrMu218k1fy12Di2+wN0MZtGAwCIZhsHbtWnfQcwIJTMsCW1Q1hOW4wj5nF6wFtsjyLfb3A3bJp6NHj5b1+gVBvEQvywFSaV2EDOsYJIy91meac/1sy0I6ncbOnTsRi8WW5AGY62J2JmNzrT1nAp1Op2nHEuKK0TQNkiTNKiLhWN7r1q1DdXV1lo9EIkZra+u8wVaSJHdr+TcSFKG1vHAcB5/Ph5qamrIIulOVvnwCJ9huQdOwIyZVJ3KSB5S8nfxdcHyV6s4yTcDSzUJ8iWkndCt5W/VymQtCV+a+OTExsaTgoLkRqAu5AOfi8XiQy+XcaFeivJR7e6lr5Q1zAlXmUlVVhYqKil18R0eHEggEFrQ0dF3HgQMHsG7dOvj9frfoqizL19QKuhqMQpgqsXxtrSiKm/xbUkunhNu4XNTi1rVCJROp+OS2Epm2EIkABKZQZeQqqWAMCEre1jDb7TD3k18Q3DIyPT1dlvZ1Erz9fj8J3DJ6jhZKrF9JhoeqqlBV1c5BzWaRz+cRn5hANpNBLpdDNpud5R0YHR2FpmnYvXv3vOO1tbejIhT6Kz6dTv+fNWvWzHvBzMwMnnjiCevAgQPpQCAAr9eLUCiEpqYmd8G/OOLQSd6sqKhAKBQKRKNRyLKMiooK+P1+yLI8K1pxITfUcqCqKgncMt60gUAAo6OjSKVSZRG4Uu0SvqgFJ4pYcHXT1AHYkzwTQJA14S/ROb26Cc4qFsuCmFqzr6TCKu92QV6vtyxbEjkDVSAQoJSAZRS4csRTOMsLxTEEToRsNptFLpdDLpcrVBuZwuTkRC6bzepOjdPi9+TzeWSzWSSTSUxOTiKZSqEyGv0vXq+3Z3Jycl6NZF3XsX79+o+8+93v/q1QKDTrueqqKqzt6ABfW1vbGQ6HZz2paRp++tOf6qdOnfpoT0/Pty/3Q9fV1X0/EAgEPB4PIpEIZFl2d3S2LAsejwfBYBA+nw/5fP6GcDgciMViCAaD8Pv98Pv98BXKNTkhx06kkSiK8Hq9kCTJjUq6HDeqY9YSy+NCkGUZqVRqydXnL/f45Y6i5FkGMiyYDAtYhm3JSfKFdTHLAnQDPASUatok84y7NjlrKx5Dt8+r2tadXGaBq6qqKsusP5VKIZlMIhqNksAtE7Isg1nAkHAiYB3rKZ/Pz8t5dhKvs9ks0uk0pqenMT09jXh8AgyDfdlsNpNIJJBMJqHrurvGnkwmYRgGUqkU4vE40uksFCX3n5PJ5MDl2CQXe7Kvr+/Vv/zLv7Q++clPPrZ27Vr3Azr1Tvk1a9YgGAzOetOTTz6Jb3zjG//50KFD37iSxhweHn7nUl8riuKDLMtu4nne8Zu61l5xxnsgEEA0GsXU1NSvSbK8IVj4OxKJwOPxQBRFOK5WZ2bvCKnX60NFRRBerxeZjL2vmGOBvhGji1aSBeeESZcjWEnTNMyduZWaAM+iVgAGNBWc5LFdk0oeECTbTagqMNks/JwMsUSetmqJh8SpyGo6GCVrF1ZmCgWfLcO1LP1w6lKWZy0uEolgenoaNTU1JbfgHM8PrYlffALnCJAjNk6KkvN/cT6hbQXloGmF1IyCu8/xXE1NTeH8wID7nlQqBUVREI/HMT09jampKdTW1v5PRVFmJicnMTU15UYwO9eRz+ddwcrn88jn818EcE19n1/72td+e3R09D9/7Wtfm3ev8nPzrfbs2YMf/OAHH3/++ee/sRwXp6rqUwCeAuyorSXwHQB1xSrtLDQWW2bBYBDV1dVoaGjAa6+99k2Px9MYjUbh9/vdUkEsy7oh6cVVUVz3VKEkmdfrdQNu/H6/I46M3+/3CYIAn88Hr9cLURTda5EkyS1TJsuym8tVXLqsWFQXyk1ZqJTUakNTVaxfv74sllYymURDQ2N5XZQcBz/PwVI0QFeB4qjKwhqcBQYiy4IpkdDMHvIZew1wjmtmXW01/DlPWWNN6urqMDU1VfLjptNptLS0ID9nN4FrMQErjgCd+9hcN1yxRVOcaO1YO05FJ1VVkcvlkMlmoeQVKEoe+Xw+YxiG5VQNcSwlZ+LnCEmxu89J+HbyCw3DcH93BC2XyyGTybivDYVCn66trd2naZprKTsCuXnzZuzfvx88z0PXdbdPjo+PF3/cfatxLr13797f+s53vvP3n/rUp9wbyuv1gi/2y3Z1deFzn/vc6DPPPPPCCv4wA4Uf17+7BDbjEruXXwHeqqqqHzAMwxcs0VniKUmSW9nBcac6IlrcwRwhLa6s4kSw+v1+ZDKZNYIgNgqCAI9HdkXdCfRxrF2O4+DxeNyqEk4ytHPO4nDsYqvVee3cuqFORYNiK/dyC21LkgSGZbFx40a89NJLJb8RpqenUVsbK+8s2tBRFQmjShcwkc6B07VCknch4ZsBWAaQuNIN1GHGhMgAWTAXjDNDd61H07KwrjIIccoLC1bZ8s1ra2vx3HPPYfPmzW4y80LMnSTPfW6uqAwNDeHGG290N04tFg1nPUYvJGwXV/EorvDhem0LlkpxLc5iAclms25JQU3TMD09jUwmC13X4PP5fuEM/k5hBycgKp/Pu593bu5qsVvPWaPM5/NQFMUteOBUYilcay4ej78HwHIkFS/q0nv99dffqMauMT4+/vWnnnrKWrdu3d+97W1v4x0DiHe+vFQqha985StjXV1dvwrgxBusAcqxWKHG4/F7l+Hat3u93vuLO5qTrO4E7fj9fleEnECO4kAap1M6Lt/idUwnOEgQBCQSiZ3JZOohjmPddVOfz+eKtvO/LbYe1yotLqRdvPEpz/PIZrPo6+vD0aNHsWHDhkVzpooHrOJZ87wvsjCQMQB6enpw4403lrXxWV7AddEAMpqIsVQW7jCuKoDshaXrEFkgKpZu/hRmLQiWCUtXC9VLCkWeDR2mZSHo82F9tALne6yypsX5/X4MDAxgcHDQXVtZ6LtxAsXm7h851zpyOHDgAA4cOICJiQnwPA/H2lBUFR5ZPtzY2PiEIxKOV8f5Wy+qVFIsuI7QOHUTndJUjgg5VXScpHXLslK5XO7L5Ah94/Diiy/+g8fjMSRJ+sY999yDXC4H3rlpv/nNb6YPHz5838DAwBFqqhXFoWw2e6j4gSut07eUMQ3AprkPBgIBaJqGYDDoCqdjLc4ll8u5IhiJRNDe3o7h4WFUV1f/QNO0Bp/PN2vgm1uizHnOcdnMtQzMQlV/juPws5/9DA8++GB5p4amCQ/HYG1jG14bmnDF9YLAaZANDdWe0oW6h3gWAgBLyQPOjtmmARgGdNNCW8iLzqgfg3x581RlWUYkEkFdXd2sCdPF3HgXcwM6QnX8+PHBZ5555j2CAORy+txIzfMABqnbE1fCT3/602+2tbVJHR0df6eqKvhz587h61//+ugLL7zwtj179pC4vblJA9g790EnmfpKhHXPnj0AgLa2tud7e3t//YEHHijNlVoWJEnC8PAwQqGQu05a6hQQnucxk0rjjtZaPLlPgGK5Zksh2doCZ1nwldBFybEMvAI767M6/7Msg47aaogs4CsUm74il0bBNeesFzmuOcfaz2QymJychKpqSCQSaGpqKslnO3nyJM6dO/d8Pp/fW755GvFm5t/+7d9eGB4eHk+lUgl+z549/39/f/9zL7300kFqGqJcnD179qNdXV0ffOCBB0qiBCOjozhy5Ij58ssv/4tpmh+IxWKorq52xc7n87li5+Rx+v0BRKMRBAIBSJIEWZYvKYg8z2N8YgL1fhnttdU4PjR2wU1pmYDJQGSAcImjGaslFj2ueWRbOCYAL8/j9rZ6TCcnEY1EXIFTVRXZbNb9f2ZmBqlUCqlUyl1/coIS0uk0pqamMDExgcnJSQSDwX/M5XID4+PjyGazEEXRiZBDKBRq6uxc/5ulErg9e/ZYR48e/Sj1CKJcjI6Odv30pz99Tz6f7+PPnj37+bNnz1KrEOXGMzg4yKiFbYyulp6eHvT19f3Wiy+++E8AvgoA4XAYHo/HXSt0aG5uRnV1Nbq6uv5ckqQdlZWVCIfDiEQixRXdNVEUK8LhMILBIBoaGlBVVYV4PO6KyDvXN+LYYJHAFURH0vKo4wwApbMe6z28XYfS0F3htCwL7XXVWFNZgf29p/Hss8/i5ZdfdreXSaVSmJycxPT0tBWPx3OiKH4tHA7/6/j4uBuM5YicI34F9hU+yjza29t3TE5O/mYpPpOqqjh//jwDwAMgQ12CKBf5fP5FlLRHEsQlxreDhw69fravb9P6deuu+mCDg4MYHh4+BjtqbA9g71+2UFh7d3e38+tuOOVH5nD33Xd/sLm5+evxeBx+vx+9vb3o7+/H+Pg4HLfqdU11aI1Von9yBhwvFsplcfAKHMRSukYtCy2CCaawGTBgB5lYpoW3rmkAwGBkZBhHjx49tnXr1s07duxARUUFRkdHEY/H8eKLL878/Oc/rwdw1dn1iqKo58+fP6eqasvVTkzO9vXh4KFDr+MSybsEUSpI4IjlIqmp6qf6zp599moFTlEUHDx4ECMjI5e7TbhR+JkLU1NT86U///M/dxPHv/e972FgYOBfent7x8+cOfO7+VwOAY8Hb2mO4VsjcXCCCKgKGI+ADZWB0rYUw6BdKOTDmXahZz2Xw7poADc0VAGwUyReeeWVD3R1db391KlT73rve9+7/ZFHHgEAnDlzxgJQksz6wcHB119//fWvj42N/Y/GxqvLOew7exaaqn4KQJK6A0ECR7yhGBgY8JbCHT48PIzjx49/I51OHymVpCiKosiy7O3p6cHjjz/e9fTTTz928ODBAwAqz53r/9j0TFKIeTy4ta0ez50ewGBOgwAGpmlgY0205G0VEhjUQMWYaYK1AJgG7l1TD78kuiIfCASM3t7eL/T29n77zJkzm1Op1I/e9773CYVUCwYl2uDg3LlznvHxcVyNwJmmiZ6eHn1wcJDGHGLZoPpUxLIRj8fjzz777NDVVscYGRlBKpUaKqUlYFmWtW/fPvzxH/9x9+c///nbDh48+DLsEkQjLMv8YSIxCQBoqPDjnjUNgGkio2mI+n3Y6Cl9W3lFAXetqYNh6Mjk89heV4WbW+oA2OtohQLWznLg4JEjR57+yle+cu8Xv/jFRC6XC5fyWsbGxs7u379/5mqOMTMzg56enq8ODQ09Sz2BIAuOeMOh6/qeZDL5LwMDA38wt8D3ZQgRfvnLX/aPjIw8X6rr+sxnPoOf/exnkT/7sz87fOjQoXcCmCw2PmZmZtTiijm/urkdoiSiX7Fwz5p6VEilL97NAnh7zA9hQyMS6Szua4sh5LF3TiiUYHp6ampqVnn1gwcPvpBMJt/b3Ny8y7Isq1Q5ct3d3d965ZVXPvToo4/eMXf35Muw3nHkyBEGC7uICYIgVj/V1dV/8bd/+7eGdYUkk0nroYceernU19XZ2XkbgAV9cFu2bPn4M888Y60UTp8+bX3sYx/7zeX83tatW/ezffv2XfE1//Vf//XpnTt3tlEPIJYTclESy8r4+Pgfv/LKK2evdBuW/fv3m6dPnz5W6uvq6up6CXYVjXmcOXNGfO2111ZM5fvp6WkcP35cXs5zdnd3P7xnz54risrMZrN4+eWXzddee43ykQgSOOINjTY+Pv53r7zyyhW9+aWXXrJOnjz5seW8YNM0Xzl27Nip/AopvTExMYFcLrfcywv5559/Xh4eHr7sNz7zzDM4d+7c1+jWJ5YbWoMjlp3nnnvuKzfeeONf3HrrrcJiVegXeR8OHTr0CZQwQnAp5HK5/fl8/riu6+sXe03xbg0lEtUFq/ebpomhoaGXZ2ZmfrDcE5O+vr7f/upXv/qVrVu3guN45zPrDMNYpmkKAMAwjGFZJmdZgCSJGB0dww9/+APt4MGDX6E7nyCBI94UVtyJEyfu/chHPvKFy9nRubB/1s+xSNWNcjI0NBQcGhrC+vXzNW5gYACBQABXGjizEOfOnUMsFsPcoA5VVXHgwIGx7u7u4WVuAnNsbOzn//AP/7AHgLuLhCRJv5vLGVlNy3wdQE4QhL/geX5tLperZxjm9kJV//+O5dkqhiAIgrhcqqurH/nHf/zH9NzgiTNnzlivv/56yQNJMpmMdeLECSuTycx6PB6PW/fee++P6BshiEtDa3AEsQTGx8cfP3XqVHrOY0in09iwYUPJz+f1etHa2oq+vj5kMhfKNh4+fNg6deoUlboiCBI4gigdg4ODPmcDTgBIJBKoqa4u255sPM/PW9s7fPjwxMDAwK/Tt0EQJHAEUTK6urq+fuzYhQwFy7KgaOVbWpqYmADHce4u7YZhoFDqjHZSIwgSOIIoHTMzM18+deqU+7fP50M+ny9bfpyiKLN2PO/r68OxY8fIPUkQJHAEUVqGhoYCp0+fhqraGtPY2Ih4PD5rjaxUGIaBVCqFWCzmPrZv3z6Mj4+/g74JgiCBI4iSomna+KuvvvrMuXPnAAAMw2BNezvO9vWV/FxTU1NgGAbBYBCA7Q4dHh7G6OgouScJggSOIErOeDqdfmJwcNB9IBaLQZYk9Pf3l9R66+7uRkdHR7H1iHPnzn05k8mco6+BIEjgCKLkdHV1JV544YVEYc81AEBHR4drYRU/PhfLsi66XmeaJsbHx3HixAls3rwZkiS5zw0ODuLQoUPdADL0LRAECRxBlJx0Ov1EV1fXz4vrUjIMg5aWFrAse1GBSyQSGB0dvajApdNprF+/HoFAYNbjx48f756ZmTlE3wBBkMARRNk4f/48uru75z0ei8UgiuLFxBEX2+yV53m0tbXNO0Y+n8fPf/7zw6dOndpHrU8QJHAEUTaGhoYe/fGPfzx+ue/jeR6CIFzJ+TA4OBiklieIy+xz1AQEcXkMDg7mBgcHLU3TLkuwKisroev6ZZ/vhz/818yxY8cep5YnCLLgCKLsvPbaa8aBAwcu6z2SJMHn8132uQYG+vOpVOo71OoEQQJHEGVneHj47cePHy/7eU6cOIFTp06doBYnCBI4glgW8vl8pr+/361qUi4OHTqEkZGRR6nFCYIEjiCWhXQ6fb63t/fL58+fL+t5JicnkUwmZWpxgiCBI4jlIjM0NHQkHo+X7QTj4+PYs2fPwOjoaI6amyBI4Ahi2RgaGvL19PSU7fiDg4NIpVJ/AuActTZBkMARxLLR19f344MHD75UrnW4kZERjI6OknuSIEjgCGLZOd/f3z+Uy5Xeg2iaJvbu3Tt98uTJMWpmgiCBI4hlZ2BgwFfYZbukZLNZ9PX1/VRV1SeolQmCBI4glp3e3t7PvPzyy4lSHzeZTCKRSJB7kiBI4Aji2jAzM3O4p6cnf7FdBK6Effv2aWfOnOmhFiYIEjiCuGbE43HmYrsEXAlHjhyJnzlz5v+j1iUIEjiCuGYcO3bMOnXqVMmOp2kaxsfHRWpZgiCBI4hrSiqVesfp06dLdryJiQmMjIyeopYlCBI4grimjI+PT4+MjJTseAcOHICi5D9ILUsQVwftB0cQV4miKOzrr79uHT58mPF4PDBNc8HXmaa54HPFASocx+HMmTNIJBLkoiQIEjiCuOb0JhKJT01PT/9VU1PTrE1NGYYBx3Hu35ZlLXoQlmWhKArOnDmDrq4u8q4QBAkcQVxzjEQikTJNE9Fo9KoO1N3djVOnTj2XTqcT1KwEcXXQLJEgSkB/fz+zf//+Rd2TSyWRSEBRlG8BGKdWJQgSOIK45kxMTPxzT0/Pj662LmV/fz8mJiaC1KIEQQJHECuF/Pj4eD6fz1/xAUzTxPDwcE88Hj9CzUkQJHAEsWJQVZWZnJy4coXM53H27Ln9U1NTe6g1CYIEjiBWDIODg57z5wev+P2apmFg4JxALUkQJHAEsaIYGRn50bFjr2eu9P3T09Mo1+apBEECRxDEFTMzM/N/Bgb6r7jq8vnz59Hf308NSRAkcASx8lBVlbnS9w4PD4+Mj48/Rq1IECRwBLHiyGazyGazV/Te3t5eM5FIJKkVCYIEjiBWHOfPn+cTiSsrQjIxMUENSBAkcASxMhkcHDw7MDCw4HO6riOTySxYj9I0TVxNDh1BECRwBFFW6urqHhkaGlrwufHxcezZs2fBSMlUKnXFrk2CIEjgCKLs9PT0CNPT0ws+l06n0dd3btZuA8UC19/fT8XPCYIEjiBWJoqiLJrLpigKpqenF3RRxuNxjI+P91ELEgQJHEGsWDRNW/BxhmHAsgt3ub6+PjQ3N7+PWo8gSOAIYkWSTCYRj8cXdENe6n3d3d1UposgSOAIYmWiKAo7PDyMhbbN0XUdur6wdZfNZhGPx6kBCYIEjiBWLNPT09O/nFok0GQxTNNEMEjbwBEECRxBrFzGq6urv5ZKzi9IwjAMVFVdMMgknU4jmaQiJgRBAkcQK5ixsTHPYpGUhmHMEzhFUTA1NQVFUajxCIIEjiBWtMAtWJXENM0Frbd8Po/BwUEoikL9kSBI4Ahi5cJx3IJRlKZpwjTNeY9ns1n4fL6vAxim1iMIEjiCWLFomnZZdSVTqRQqKipeApCm1iMIEjiCWLGkUiksVK5rMQsunU6ju7tbopYjCBI4gljRJBIJjI+PLyhwhmGAYZh5Ft/0ZaYVEARBAkcQy8709LQwMjKyoLWmKMq8x3VdX/C1BEGQwBHEisIwjBOpVPqspukLWnBzWax2JUEQJHAEsaLQdf0lnudeMgx9rvAt6KKcmZmhzU4JggSOIFYH09PTwly3o2VZUFV1njtyamoKiUSCGo0gSOAIYuWTSqUWdEfOtd4KYki7eRMECRxBrA7y+fw8S80wDORyuVnVTAzDwHg8junpaeqLBEECRxCrg7n1KA3DmBdQYhgGkjPJjGmaVGmZIEjgCGJ1WHBz94TjOA4Mw8yy4HRdhySJT2qa9n1qNYIggSOIFU8ul0Mmk7mkwBmGgcnJSeqHBEECRxCrg+np6XnVSSzLgqZp8wSOIigJggSOIFYNMzMztIEpQZDAEcQbj0wmw8Xj8XmPcxw3y4JbaH84giBI4AhixaKq6m8rijJS/BjP8/PqTlL+G0GQwBHEqiKdTsenp6e1udbb3CCTuakEBEGQwBHEiiebzc4qW2IYBlh2dpfL5XKYmJigxiIIEjiCWD3MTROwLAs+n2+WyFGZLoIggSOIN4TAMQwzaw0uk8mQwBEECRxBrG4YhpkXRZmYmsLk5CRPrUMQJHAEsWowTXOWteYIXDG6ro8oivIJai2CIIEjiFWDrutucWXLsqDrOmRZnrWNTmJyUstkMmPUWgRBAkcQq4ZsNjtrp26O4yFJ0qzXJJNJhlqKIEjgCGJVkc/noes6ANtdaVkmBEGYK3DUUARBAkcQq4u5KQAsy8Lj8cxyUc7dH44gCBI4gljxzMzMuC5Ky7JgmiZYlqVKJgRBAkcQqxtFUVwLzrIsWJYFURTBMLTsRhAkcASxisnlcl5njc0ROJZl3XU5wzBmuSsJgiCBI4hVgSzLn0+n067AMQwDWZZdF+XcnQUIgiCBI4hVwXXXXff9VCrlCpymaeD5C0VLSOAIggSOIFYlfX19XscF6VhtHMe5bsl8Pk91KAmCBI4gVh8zMzNQFMUVOMuyIEmSuwanKAomJyepoQiCBI4gVhfj4+OzoigNw4AgXIiiVBSF8uAIggSOIFYnxS5Ku9gyC9O03ZW5XA7j4+PUSARBAkcQqxiGga7rYBgGlmWL3tz94giCIIEjiFWBJElulCTLsujp6cHIyIhrwc3MzFAlE4IggSOI1YeiKK6ATU9NQZIkPProo3juuecAuLsN+KilCIIEjiBWHY7AjYyMoLOzEz6fD5WVlUgmk9A0DRzHfYFaiSBI4AhiVZHP55HJZGAYBk6fPo3Ozk4AQGdnJ3p7e6FpGiorK/+FWoogSOAIYlWhKAoymQw0TcPIyAjC4TAAIBqN4uzZs1BVFWNjY15qKYIoDzw1AUGUD03ToCgKdF13y3R5vV6k02moqoqZmRlqJIIgC44gVqcVl0qlUFdX5z4mCAJCoRByuRwqKiqokQiCBI4gVh/TMzMYGxtDrLbWfUwURQQCAapDSRAkcASxamGUXA6Dg4OojEZnCZwkSUgmk2TBEQQJHEGsSs6vX7fu0+PjcXi9F2JJBEGAaVpIJlOQJIlaiSBI4Ahi1aFWhMPnRkaGIcvyBbOOYQBYyOWysx4nCKK0UBQlQZSRZDLJ5/P5eQLH8zzy+Tw1EEGQBUcQq5NcLqfm83mIogjDMODs8M0wDHK5HKqqqnLUSgRBFhxBrDqOHj16fXNzM375y19CUVRMTk6gqakJPT09SCaTOHr06AMA9gE4Tq1FEKWFoSYgiJISuP766z8XiUTQ2toa6ujoeLS1tRWSJKG2thZtbW3o6upCf38/BEHAoUOHcOLEiXOqqv5oYGAAAwMDryWTye9SMxIECRxBXCsqAHAA0NLS8sNNmzZFY7EY1q9fL998883rYrEYKioqEAqFwLKLrwTouo6ZmRkkk0mcP38eL7zwgjI4OHgqkUhg//79LwwODn6u6OVTACxqeoIggSOI0ipaRcVdjY2NUiwWgyRJ/7xhw4ZQLBbDpk2b2G3btiFalOt2tYyNjeHVAwfQfeqUOTIygiNHjmB8fPzvAfxHf38/UqnUQQBj9K0QBAkcQVwRra2tf9Le3u5vbGxEfX39J7dt24ZQKIR169ahtrb2otZZqVBVFePj4zh9+jTGxsZw5MgRHD58+CVd1w8MDg4e6+np+TZ9UwRBAkcQixpoANjq6uovtLS03Lx27Vq0tLRg+/btWzds2IBQKIRIJOIWTL6WKIqCRCKB6elpvPrqq9qJEydOjI2N4ezZszh16tTfTUxM/GvhpTMATPpqCRI4gnhzsa2ysjLW0tKCLVu2MKZp/ktjY6O/tbWVu+mmm+AEhqwWFEXB2bNn8corr2BsbMzo6urCqVPd3zQM/cn+3l5MpVJHAQzT106QwBHEGxBJkn5z7dq165ubm+H3+99/0003xdasWYPq6mp0dHQgFAq9YT5rIpFAd3c3hoaGcPz4cfScObN3bHR0z/n+fpw9d+7Huq6/RHcEQQJHEKsPDwAJAOrr6//Xli1btjc2NqKurm7zXXfdxRcE7g0laBfDidRMp9N4/fhxvLp//8TAwMBAX18furq6vhGPx51dxVMADLp9CBI4glhZ7IjFYlWNjY3gOO5/bNmyZXNrayvWrVvH7dq1C9XV1dRCRViWhdOnT+Pll1/GwMCAMTg4iKNHj/5zLpf7fjKZxODg4HEAg9RSBAkcQVwjNm/e/IXGxkbB5/N9+Lbbbqtcs2YNGhoasHbtWoiiSA20RKanp3H8+HFMTk6ir68P+/fvPzAxMfHCwMAA+vv7f6ooyvPUSgQJHEGUmYceeuhWv9//pfb2dnbXrl3b1q1bh2CwAuFwiBqnRNZdIpFAKpXCoUOH8OKLLybGx8e7+/v7H9q7d28SAFWJJgiCKDXvfe97d33ta1/La5pmEctHMpm0Pv3pT+ubNm36I7oLidUCR01ArBZ27Nhxz+7du//t3nvvDdTU1FCDLCOSJMHn87HRaNQ7NTX1zNDQUJJahVjp0HY5xKphw4br3nbPPfdElqN6CDEbwzDg8/lw66233gzgWZocEyRwBFEauDVr1vzeQw+98+PXXXcdcjnaQm25sSwLmUwG119/Pd71rnd1+v3+W6lVCBI4grh65J07d/7V7bffzlqWBdOk6lPXSuRM08R73/tebNq06a+oRQgSOIK4Stra2nz33HOPEolEYJomdF2nRrkGmKYJy7LQ0tKC++67b63f7/9P1CoECRxBXAUbN278wSOPPCIBgCAIMAwqtrHcMAwzy3J+73vf69+5c+fdACLUOgQJHEFcAWvWrLl39+7dHR6Pxx1o0+k0zp07h/7+fiSTFMxXTnK5HBRFQS6Xg2ma7vZATU1NuP76699TXV29g1qJWKnw1ATESqaysvLO+++/v67Yksjn8+A4DgMDA8hkMrjuuuuoocqAaZo4cOAAWJaFLMtQNQ0MY9eG8Hg8uPPOO7F3715pfHycAe00TpDAEcTSqaioCD/wwAON9fX1swZdnhfQ2NgIj8eD119/HR6PB5ZV2vH1YsdbKE1hsdczDHPF18YwDDiOW/K1Xk0bLPTe6elp5PN53HnnndB1Ha/s2TPr+euuuw7+QOAHAGpgF2omCBI4glgKwWDw+qampl/z+/2zBn1JEp3n0dnZWZaoSsuyLkswFno9wzDz1q7KgWVZV32ehd4bCATQ2NgInuftCMo5a591dXXYumWL8NOf/ISsN4IEjiAuh+3bt+caGhrmmjWuBSWKImKxGDXUMmBZ1rzgHp7n0dnZacViMc/o6GiaWolYaVCQCbFS4ViW3RmNRmfrG+xISmL5WcjKW7t2reDz+Z6k1iFI4Ahi6fiGhob+Spbl2arHceB5cjwsN4IgLDixCIVCiMViErUQsRKhkYJYqWSi0ejv5nK5LzkPaJqGnp4eHD58OHOmt9e7bu1aJhqNoqKiAl6vF4IggCm4MJ1oP+LyLDRnLVFRFKTTaczMzCAej2NgYEDNZDLWwMCA1NjY6LZvIpHAxMREllqPIIEjiKVjjI+PP3/48OGxysrKmpMnT+Lxxx8fPnPmzHG/3//2Q4cOfZDn+Q+0trairq7OFbVIJIKqqiqWYdjbmpubEA6HEY1G4fP5IEkSeJ4Hz/MQRRGCIECWZciyDI7jwHHcG0IYTdOEYRgwDAOqqiKfzyOfz0PTNLcKTDabRSqVwszMDCYmJjA4NKQq+fzesbExpFIpmKaJbDaLZDKJ4eFh5PP5T7S0tBg//OEPv9LR0XHzb/zGb4iVlZX4/ve/j+7u7nfR7UqsRGiaS6xobrnllls3bdq0+/Dhwzh48OCzuq7vX8r7ZFn+w0gkIgaDQdfCY1kWLMsiGAyiqqoKlmU1JJPJxyKRCCorK+HxeODz+RAMBiEIAjiOcyMUBUGAx+NxxVEUJYiiAFEUwbKsK5DOOZwfJ5JyIYrD+531LV3X3XJkhmHAME1oqgq18KPrOhRFgaZp0DTNtbgMw0A+n0c6nUY+n0cymcTU1BRmkkk0NTZ+dmRkxEwkEkin0+55stkscrkcpqenMTU1dTaTyXx3iW37/ltuuaWtpaUF+/btM0+cOPG/AKh0txIkcASxwjQUAPx+v2vRRSJ29SnH4uF5Hh6PBw0NDU99/OMfD9fU1EBRFJimOevHsZqckH1HeC4mcI5L1bEeTdN0Xa2OsDq5dIIgYHBwEH/zN3/zkqIo/y2VSkHTNAD2Gpmmacjn7c22i8RMA/Aqfc3EmxFyURJvdl4B4Fo2ADAyMrLgC2OxmLp169ZrmpoQDAah6/r4vn37XqGvjiBI4AiiJGiaxpw8eRLZbLbklVMWsu7mwjAMurq6wC2lvAlBECRwBLFU+vr68KlPfQqyLC8qcBzHwTRNlEODGIZBJpPB1NQUfRkEsQT+H+UAfwqnTOPxAAAAAElFTkSuQmCC'
const wxFields={oat:'temp',qnh:'altim',windDir:'wdir',windSpd:'wspd'}
const pinned=new Set()
function setType(a){
 if(A===a)return
 const changed=A&&A!==a;A=a;P=profile(A);store('type',a);resetProcedures();if(changed){for(const k of ['nav_takeoff','nav_emergency','nav_approach','nav_go'])delete view[k];persistDraft()}
 $('model').textContent=A==='GC'?'CESSNA 172S · GFC 700':'DIAMOND · '+P.name
 document.querySelectorAll('[data-type]').forEach(b=>b.classList.toggle('active',b.dataset.type===A))
 $('wu').textContent=P.unit;$('weight').placeholder=P.min+'–'+P.max;$('weight').setAttribute('aria-label','Takeoff weight '+P.min+'–'+P.max+' '+P.unit);$('weight').value=$('landing').value=''
 $('landBox').hidden=A==='GC';$('weights').classList.toggle('two',A!=='GC')
 $('planeWrap').innerHTML=A==='GC'?plane:'<img class="c172-photo-real" alt="'+esc(P.name)+'" src="'+(A==='da40'?diamond40:diamond42)+'">' 
 $('planeWrap').setAttribute('aria-label',P.name)
 reset();update()
}
function runway(){
 if(airports[station])return airports[station][selectedRunway]||{}
 return {trueBearing:read('bearing'),elevation:read('elev')}
}
let strips={}
function validStrip(x){
 return x&&/^(0[1-9]|[12][0-9]|3[0-6])[LCR]?$/.test(x.id)&&[x.trueBearing,x.elevation,x.length].every(Number.isFinite)&&x.trueBearing>=0&&x.trueBearing<=360&&x.elevation>=-1500&&x.elevation<=18000&&x.length>0
}
function savedStrips(){
 strips={}
 if(!airports[station])try{
  for(let x of JSON.parse(get('rwy.'+station,'[]')))if(validStrip(x))strips[x.id]=x
 }catch{}
 $('stripBox').hidden=!!airports[station]
 $('stripList').innerHTML='<option value="">Kayıtlı pistler</option>'+Object.keys(strips).sort().map(id=>'<option>'+id+'</option>').join('')
 $('stripMsg').textContent=''
}
function fillStrip(id){
 const x=strips[id]
 for(let [key,field] of [['rwy','id'],['bearing','trueBearing'],['elev','elevation'],['len','length']])$(key).value=x?x[field]:''
 $('stripList').value=id
}
$('stripList').onchange=()=>{let id=$('stripList').value;fillStrip(id);pick(id)}
$('saveStrip').onclick=()=>{
 const x={id:selectedRunway,...runway(),length:read('len')}
 if(!validStrip(x)){$('stripMsg').textContent='Pist, gerçek yön, yükseklik ve uzunluğu kontrol et.';return}
 strips[x.id]=x
 store('rwy.'+station,JSON.stringify(Object.values(strips)))
 savedStrips();$('stripList').value=x.id
 $('stripMsg').textContent=strips[x.id]?'Kaydedildi · Otomatik seçim için en az iki pist yönü kaydet.':'Kayıt yapılamadı.'
 update()
}
$('forgetStrip').onclick=()=>{
 delete strips[selectedRunway]
 store('rwy.'+station,JSON.stringify(Object.values(strips)))
 savedStrips();fillStrip('');pick('')
}
function autoChoice(){
 const d=read('windDir'),s=read('windSpd')
 if(!(s>0&&s<=150&&d>=0&&d<=360)||d===0&&!pinned.has('windDir'))return ''
 
 const list=Object.entries(airports[station]||strips).filter(([,a])=>!a.restricted).map(([r,a])=>[r,windComponents(d,s,a.trueBearing).along]).sort((a,b)=>b[1]-a[1])
 return list.length>=2&&list[0][1]>.05&&list[0][1]-list[1][1]>.1?list[0][0]:''
}
function setStrip(r){
 if(selectedRunway!==r){
  resetProcedures(true)
  $('panel').innerHTML=''
 }
 selectedRunway=r
 $('windAuto').classList.toggle('active',!manualRwy)
 $('windAuto').setAttribute('aria-pressed',String(!manualRwy))
 switches.forEach((key,i)=>{
  let match=!!r&&ends()[i]===r
  $(key).classList.toggle('active',manualRwy&&match)
  $(key).classList.toggle('suggested',!manualRwy&&match)
  $(key).setAttribute('aria-pressed',String(manualRwy&&match))
 })
 if(runway().restricted)$('limited').open=true
 $('planeWrap').style.visibility=r?'visible':'hidden'
 $('planeWrap').classList.toggle('rwy27',!!r&&!!airports[station]&&runway().trueBearing>180)
}
function pick(r){manualRwy=!!r;setStrip(r);update()}
function syncStrip(){
 const home=!!airports[station]
 const canAuto=home||Object.keys(strips).length>=2
 $('runways').hidden=!canAuto
 if(!canAuto)return
 if(!home){let ids=Object.keys(strips).sort();for(let i=0;i<2;i++){const b=$(switches[i]);b.hidden=false;b.textContent='RWY '+ids[i];b.onclick=()=>{fillStrip(ids[i]);pick(ids[i])};b.classList.toggle('active',manualRwy&&selectedRunway===ids[i])}}
 if(!manualRwy){
  const r=autoChoice()
  if(!home)fillStrip(r)
  setStrip(r)
 }
 $('runwayTip').textContent=manualRwy?'Manuel · RWY '+selectedRunway+(runway().restricted?' · Kısıtlı':''):selectedRunway?'RWY '+selectedRunway+' · Rüzgâr önerisi · ATIS / ATC ile doğrula.':!Number.isFinite(read('windSpd'))?'Rüzgâr verisi bekleniyor · METAR veya manuel giriş.':'Tek yön önerilmiyor · Hesapla ile pistleri karşılaştır.'
}
function quickResult(k){
 const sid=k==='sid',w=state(),m=weight(!sid),g=num(k+'g'),gs=num(k+'gs')
 if(!sid&&currentApp()?.rw==='09'&&!g)return note('AFM kıyası için yukarıdan MACG satırını seç.')
 if(!(gs>0&&gs<1000&&g>0&&g<100))return note('Chart gradientini ve planlanan yer hızını gir.')
 const req=g*gs*nmft/6000
 const head=note('GS '+fmt(gs)+' kt · '+fmt(g,2)+'%')+row(metric('Gerekli ROC',Math.ceil(req)+' fpm'),metric('Gradient',fmt(g*nmft/100,1)+' ft/NM'))
 return head+attempt(()=>{
  check(selectedRunway&&Number.isFinite(w.pa+w.oat),'Pist, QNH ve OAT gerekli.')
  check(sid||A==='GC'||!(m>weight(false)),'Landing Weight kalkış ağırlığını aşıyor.')
  const keys=A==='GC'?['up']:sid?['initial','up']:['ga','up']
  const show=(h,t)=>table(['Konfig.','ROC · fpm','Mevcut','Δ fpm'],keys.map(key=>{
   try{
    const v=perf(P,key,m,h,t,0).v[0]
    return [key==='initial'?(A==='da40'?'Flaps T/O':'AEO · APP'):labels[key],fmt(v,1),fmt(v*6000/nmft/gs,2)+'%',(v<req?'<strong class="warn">':'')+Math.floor(v-req)+(v<req?'</strong>':'')]
   }catch(e){return [labels[key],'—','—',esc(e.message)]}
  }))
  let s=note('Pist PA '+fmt(w.pa,0)+' ft · '+w.oat+' °C · '+(A==='GC'?'2550 lb':fmt(m)+' kg'))+show(w.pa,w.oat)
  let end=num(k+'end'),t=num(k+'last')
  if(Number.isFinite(end)||Number.isFinite(t))s+=end>w.pa&&Number.isFinite(t)?note('Son PA '+end+' ft · '+t+' °C')+show(end,t):warn('Son irtifa hesabı için son PA ve OAT gir.')
  return s+note('Sabit GS · Yalnızca gösterilen noktalar. Konfigürasyonlar ayrı değerlendirilir.')
 })
}
function approachResult(){
 let gs=num('gs'),a=num('vda'),d=num('nm'),l=num('loss'),t=Math.tan(a*Math.PI/180)
 const ok=a>0&&a<90,air=gs>0&&gs<1000
 return row(metric('ROD · Δh',air&&l>0&&num('desnm')>0?fmt(l*gs/60/num('desnm'),0)+' fpm':'—'),metric('ROD · VDA',ok&&air?fmt(t*gs*nmft/60,0)+' fpm':'—'),metric('FAF → MAPt',air&&d>0?fmt(d*3600/gs,0)+' sn':'—'),metric('TOD',ok&&l>0?fmt(l/(t*nmft),2)+' NM':'—'))
}
function activeSID(){return !!(sidPreset()&&view.useLimit&&num('sidg')===sidPreset())}
function sidProfile(){
 const w=state(),end=num('sidend'),g=sidPreset(),m=weight(false)
 check(activeSID(),'SID seç.')
 check(Number.isFinite(w.pa)&&Number.isFinite(w.oat)&&Number.isFinite(end),'Ana ekranda QNH ve sıcaklığı tamamla.')
 check(!report||fresh(report)||['qnh','oat'].every(k=>pinned.has(k)),'METAR eski. Yenile veya QNH ve OAT gir.')
 check(w.pa>=0&&end>w.pa&&end<=18000,'Basınç irtifası tablo dışında.')
 check(w.oat>=-20&&w.oat<=50,'Meydan sıcaklığı tablo dışında.')
 check(m>0&&m>=P.min&&m<=P.max,'Kalkış ağırlığını kontrol et ('+P.unit+').')
 const tEnd=num('sidlast',w.oat-(end-w.pa)*.0019812)
 check(tEnd>=-20&&tEnd<=50,'Son irtifa sıcaklığı tablo dışında.')
 const fixed=val('sidgs').trim()!==''
 if(fixed)check(num('sidgs')>0&&num('sidgs')<1000,'Planlanan GS değerini kontrol et.')
 const levels=[w.pa]
 for(let h=Math.ceil(w.pa/500)*500;h<end;h+=500)if(h>w.pa)levels.push(h)
 levels.push(end)
 const samples=levels.map(h=>{
  const t=w.oat+(tEnd-w.oat)*(h-w.pa)/(end-w.pa)
  const q=perf(P,'up',m,h,t,0)
  const ias=Number(q.speed.match(/VY (\d+)/)?.[1])
  const sigma=(1-6.87535e-6*h)**5.25588*288.15/(273.15+t)
  const tas=ias/Math.sqrt(sigma),gs=fixed?num('sidgs'):tas
  const roc=q.v[0],required=g*gs*nmft/6000,available=roc*6000/nmft/gs
  check(Number.isFinite(available+tas+required),'Hız veya performans verisi eksik.')
  return {h,t,gs,tas,roc,required,available,delta:roc-required}
 })
 return {samples,first:samples[0],last:samples.at(-1),low:samples.reduce((a,b)=>a.delta<b.delta?a:b),fixed}
}
function sidPreset(){
 if(station!=='LTBD'||!departuresLTBD[selectedRunway]?.includes(view.depProc))return null
 if(selectedRunway==='09')return 4.5
 return ['NODKO 1U','LAVTA 1U'].includes(view.depProc)?4:null
}
function syncLimit(){
 if(!view.useLimit||!sidPreset())return
 const q=read('qnh')
 view.sidend=q>=850&&q<=1100?String(Math.round(pressureAltitude(7000,q))):''
}
// LTBD. Point-in-time chart data, no automatic operational minima selection.
let lastSignature='';
function appsHere(){return station==='LTBD'?appLTBD.filter(a=>!a.rw||a.rw===selectedRunway):[]}
function currentApp(){return appsHere().find(a=>a.id===view.appId)}
function appName(a){return a.name+(a.rw?' RWY '+a.rw:' · Circling')}
function pickApp(id){
 for(const k of ['vda','nm','mdh','desnm','loss','macg','macstart','mactemp','macend','maclast','macroc','macChoice','maccfg'])delete view[k]
 view.appId=id
 const a=currentApp()
 if(a){view.nm=String(a.nm);view.vda=a.vda?String(a.vda):''}
}
function selectProc(id,value){
 if(id.startsWith('v15'))return v15Change(id,value);

 if(id==='appId')return pickApp(value)
 if(id==='macChoice')view.macg=value

 if(id==='depProc'&&value!==view.depProc){
  for(const key of ['sidg','sidend','sidlast','sidgs','sidstart','sidtemp','useLimit'])delete view[key]
 }
 if(id==='sidg'||id==='sidend'){
  if(id==='sidg'&&view.useLimit)delete view.sidend
  delete view.useLimit
 }
 view[id]=value
 if(id==='depProc'&&sidPreset()){
  view.useLimit=true;view.sidg=String(sidPreset());syncLimit()
 }
}
$('panel').onclick=e=>{
 if(e.target.id==='editFlight'){
  openFlight('')
  const el=!selectedRunway?$('ad'):!(weight(false)>0)?$('weight'):!Number.isFinite(read('qnh'))?$('qnh'):$('oat')
  el.focus();el.scrollIntoView({block:'center'});return
 }
 if(e.target.id!=='applySID'||!sidPreset())return
 view.useLimit=true;view.sidg=String(sidPreset());syncLimit();panel()
}

function refreshQuick(){
 if($('standardSID'))$('standardSID').innerHTML=v16SIDRefBox();
 if($('briefPreview'))$('briefPreview').innerHTML=flightMode==='VFR'?vfrPreview():briefPreview();
 if($('v15sidResult'))$('v15sidResult').innerHTML=v15SidResult();
 if($('v15appCalc'))$('v15appCalc').innerHTML=v15AppCalc();
 if($('autoSidText'))$('autoSidText').innerHTML=sidSimple()
 if($('tool').value!=='Chart'||!$('tools').open)return
 for(let k of ['sid','mac'])if($(k+'out'))$(k+'out').innerHTML=quickResult(k)
 if($('appout'))$('appout').innerHTML=approachResult()
}
function airport(id){
 resetProcedures();station=id;resetArrival();store('station',id)
 $('ad').innerHTML=codes.map(k=>'<option>'+k+'</option>').join('')+'<option value="+">+ ICAO</option>'
 $('ad').value=id;$('customBox').hidden=true
 const chart=$('aip')
 chart.hidden=!airports[id]||id==='LTBD'
 if(!chart.hidden){
  const adc=['LTBD','LTFB'].includes(id)
  chart.href='https://'+(adc||id==='LTBJ'?'www.':'')+'dhmi.gov.tr/AIPDocuments/LT_AD_2_'+id+(adc?'_ADC':'')+'_en.pdf'
  chart.textContent='Meydan kartı ↗'
 }
 let home=!!airports[id];$('limited').open=false;drawSwitches()
 $('runways').hidden=!home;$('other').hidden=home
 $('other').innerHTML=home?'':[['rwy','RWY'],['bearing','Heading °T'],['elev','THR elev. ft'],['len','Length ft']].map(([k,title])=>'<label>'+title+'<input id="'+k+'" inputmode="'+(k==='rwy'?'text':'decimal')+'" style="padding:12px"></label>').join('')
 $('metarTitle').textContent=id+' METAR';$('metarPaste').placeholder='METAR '+id+' …';$('metarPaste').value=''
 report=null;pinned.clear();reset();savedStrips();manualRwy=false;setStrip('');applyWeather()
 try{
  const cached=JSON.parse(get('wx.'+id,'{}'))
  if(cached.observedAt&&fresh({at:Date.parse(cached.observedAt)}))accept(cached.rawOb,'Son kayıt',cached.observedAt)
 }catch{}
 try{
  const db=JSON.parse($('embedded-metar').textContent)
  let ob=db[id]||(id==='LTBD'?db:null)
  if(ob?.rawOb&&ob.observedAt&&Date.now()-Date.parse(ob.observedAt)<7*86400000)accept(ob.rawOb,ob.source||'GitHub',ob.observedAt)
 }catch{}
 refresh()
}
function reset(){computed=false;$('results').classList.remove('show')}
function weight(ld){return read(ld&&A!=='GC'?'landing':'weight')}
function state(){
 let r=runway(),oat=read('oat'),q=read('qnh'),s=read('windSpd'),d=s===0?0:read('windDir'),h=r.trueBearing
 let pa=q>=850&&q<=1100&&r.elevation>=-1500&&r.elevation<=18000?pressureAltitude(r.elevation,q):NaN
 let along=h>=0&&h<=360&&d>=0&&d<=360&&s>=0&&s<=150?windComponents(d,s,h).along:NaN
 return {oat,pa,qnh:q,along,id:station,rwy:selectedRunway,z:'r_',length:airports[station]?r.length:read('len')}
}
function renderAirport(r,w){
 const data=airports[station]||strips
 const ids=airports[station]?ends():Object.keys(strips).sort()
 const list=selectedRunway?[[selectedRunway,r,w.length]]:
  ids.filter(id=>!data[id].restricted).map(id=>[id,data[id],data[id].length])
 if(!list.length)list.push(['—',r,w.length])
 const text=(key,fn)=>{$(key).textContent=list.map(fn).join('\n')}
 const prefix=(id,a)=>list.length>1?id+' · ':a.magnetic?String(a.magnetic).padStart(3,'0')+'°M · ':''
 text('headingText',([id,a])=>Number.isFinite(a.trueBearing)?prefix(id,a)+a.trueBearing.toFixed(2).padStart(6,'0')+'°T':'—')
 text('elevText',([id,a])=>Number.isFinite(a.elevation)?fmt(a.elevation)+' ft':'—')
 $('lengthText').textContent=[...new Set(list.map(([id,a,len])=>len>0?Math.round(len).toLocaleString('en-US')+' ft':'—'))].join('\n')
}
function update(){
 const signature=[A,station,selectedRunway,read('landing'),read('weight'),read('qnh'),read('oat'),read('windDir'),read('windSpd'),v15Arr(),v15Rwy(),JSON.stringify(v15Wx()||{})].join('/')
 if(lastSignature&&signature!==lastSignature){delete view.macroc;delete view.v15macroc;delete view.v15minimum;delete view.v15rvr;for(const id of ['macroc','v15macroc','v15minimum','v15rvr'])if($(id))$(id).value=''}
 lastSignature=signature
 syncStrip()
 let r=runway(),w=state()
 wx.dep=wx.arr=w;syncLimit()
 renderAirport(r,w)
 if(!airports[station])$('runwayTip').textContent=Object.keys(strips).length<2?'Güncel meydan kartından iki pist yönünü kaydet.':$('runwayTip').textContent+' · Kayıtlı yönleri doğrula.'
 $('headPill').textContent='H/T —';$('crossPill').textContent='XW —'
 const reverse=!!airports[station]&&r.trueBearing>180
 const left=reverse?r.reciprocal:selectedRunway
 const right=reverse?selectedRunway:r.reciprocal
 $('visual').querySelector('.rwy-label.left').textContent=left||ends()[0]||''
 $('visual').querySelector('.rwy-label.right').textContent=right||ends()[1]||''
 updateWindVisual()
 $('visual').querySelector('.north').hidden=station!=='LTBD'
 const orientation=airports[station]?.[left||ends()[0]]?.trueBearing??r.trueBearing
 drawWind(read('windSpd')>0?read('windDir')-orientation+90:NaN)
 if(!pinned.has('windDir')&&fresh(report)&&report.wdir===null&&read('windSpd')>0)$('windLabel').textContent='VRB · '+read('windSpd')+' kt'
 $('windDir').placeholder=!pinned.has('windDir')&&fresh(report)&&report.wdir===null?'VRB':'—'
 if(read('windSpd')===0)$('windLabel').textContent='CALM · 0 kt'
 if(selectedRunway){
  const tail=w.along<-.05
  const mode=manualRwy?'Manuel':pinned.has('windDir')||pinned.has('windSpd')?'Elle girilen rüzgâr':'Otomatik'
  const wind=Number.isFinite(w.along)?' · '+Math.abs(w.along).toFixed(1)+' kt '+(tail?'arka rüzgâr':'karşı rüzgâr'):''
  $('runwayTip').textContent=(r.restricted?'Kısıtlı pist':tail?'Arka rüzgâr'+wind:'')
 }
 $('runwayInfo').hidden=!!selectedRunway&&!r.restricted&&!(w.along<-.05);$('runwayTip').classList.toggle('warn',w.along<-.05||!!r.restricted)
 $('headPill').classList.toggle('tail',w.along<-.05)
 drawArrival()
 if(computed)calculate(false)
 if($('tools').open){if(!$('panel').innerHTML||!$('panel').contains(document.activeElement))panel();else refreshQuick()}
}
function fresh(m){return m&&m.at>0&&Date.now()-m.at>=-300000&&Date.now()-m.at<=5400000}
function accept(raw,source,date){
 const ob=parseRawMetar(raw)
 check(ob.obsGroup&&+ob.obsGroup.slice(2,4)<24&&+ob.obsGroup.slice(4,6)<60,'METAR saati geçersiz')
 ob.at=metarEpoch(ob);ob.source=source
 if(!ob.at||ob.at>Date.now()+300000)throw Error('METAR tarihi geçersiz')
 if(date&&(!Number.isFinite(Date.parse(date))||Math.abs(Date.parse(date)-ob.at)>3600000))throw Error('Tarih uyuşmuyor')
 if(!report||ob.at>=report.at){
  report=ob
  if(fresh(ob)&&!['Manuel','Son kayıt'].includes(source))store('wx.'+station,JSON.stringify({rawOb:ob.rawOb,observedAt:new Date(ob.at).toISOString()}))
  applyWeather()
 }
}
function applyWeather(failed=false){
 const live=fresh(report)
 for(let [id,key] of Object.entries(wxFields)){
  if(!pinned.has(id))$(id).value=live&&Number.isFinite(report[key])?report[key]:''
  document.querySelector('label[for="'+id+'"]').classList.toggle('manual',pinned.has(id))
 }
 $('auto').hidden=!pinned.size
 $('rawMetar').textContent=report?.rawOb||'—'
 $('metarStatus').textContent=report?live?report.obsGroup+' · '+report.source+(failed?' · Yenilenemedi':''):'Güncel METAR yok · Son rapor '+new Date(report.at).toLocaleDateString('tr-TR',{day:'numeric',month:'short',timeZone:'UTC'})+' '+report.obsGroup.slice(2,4)+':'+report.obsGroup.slice(4,6)+' UTC':(failed?'METAR alınamadı':'METAR alınıyor…')
 $('metarDot').className='dot '+(live&&!failed&&Object.keys(wxFields).every(k=>Number.isFinite(read(k)))?'ok':'warn')
 update()
}
const requests=new Set()
function cancelRequests(){for(const ctl of requests)ctl.abort();requests.clear()}
async function request(url,asText=false){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000)
 requests.add(controller)
 try{
  const r=await fetch(url,{cache:'no-store',signal:controller.signal})
  if(!r.ok)throw Error('HTTP '+r.status)
  return asText?await r.text():await r.json()
 }finally{clearTimeout(timer);requests.delete(controller)}
}
async function refresh(){
 const ticket=++version,ad=station,button=$('reloadMetar')
 cancelRequests();button.disabled=false;button.textContent='Yenile';button.setAttribute('aria-busy','true')
 let ok=false
 if(!report)$('metarStatus').textContent='METAR alınıyor…'
 function receive(raw,source,stamp){
  if(ticket!==version||!raw)return
  accept(raw,source,stamp)
  if(fresh(report)&&metarEpoch({rawOb:raw})===report.at){ok=true;button.setAttribute('aria-busy','false')}
 }
 async function live(){
  try{
   const data=await request('https://mesonet.agron.iastate.edu/json/current.py?station='+ad+'&network=TR__ASOS')
   const ob=data.last_ob
   if(ob?.raw){
    receive(ob.raw,'IEM',ob.utc_valid)
    if(ok)return
   }
  }catch{}
  if(ticket!==version||ok)return
  try{
   const csv=await request('https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station='+ad+'&data=metar&hours=3&tz=Etc%2FUTC&format=onlycomma&latlon=no&elev=no',true)
   for(let line of csv.split(/\r?\n/)){
    const fields=line.split(',')
    if(fields[0]!==ad||!fields[2])continue
    const raw=fields.slice(2).join(',').replace(/^"|"$/g,'')
    try{receive(raw,'IEM ASOS',fields[1].replace(' ','T')+'Z')}catch{}
   }
  }catch{}
 }
 async function packaged(){
  if(location.protocol==='file:')return
  try{
   const ob=(await request('./metar.json?station='+ad+'&t='+Date.now()))[ad]
   if(ob?.observedAt)receive(ob.rawOb,ob.source||'GitHub',ob.observedAt)
  }catch{}
 }
 await Promise.all([live(),packaged()])
 if(ticket!==version)return
 button.setAttribute('aria-busy','false');applyWeather(!ok)
 if(!report)$('metarStatus').textContent='METAR alınamadı · Elle giriş açık'
}
function liveWind(){
 const fromMetar=!pinned.has('windDir')&&fresh(report)
 return {d:read('windDir'),s:read('windSpd'),vrb:fromMetar&&report.wdir===null,
  gust:fresh(report)&&!pinned.has('windSpd')?report.wgst:null,
  sector:fromMetar?report.sector:null,oat:read('oat'),q:read('qnh')}
}
function compareEnds(code,weather,arrival=false,only=''){
 const fields=airports[code]||(code===station?strips:{})
 const ids=Object.keys(fields).sort().filter(id=>only?id===only:!fields[id].restricted)
 if(!ids.length)return note('Bu meydanın pist yönlerini ve eşik yüksekliklerini kaydet.')
 const {d,s,vrb,sector,oat,q,gust}=weather
 const bad=[]
 if(!(oat>=-60&&oat<=60))bad.push('OAT')
 if(!(q>=850&&q<=1100))bad.push('QNH')
 if(!(s>=0&&s<=150))bad.push('rüzgâr hızı')
 if(s>0&&!vrb&&!(d>=0&&d<=360))bad.push('rüzgâr yönü')
 if(bad.length)return warn('Güncel METAR veya manuel veri gerekli · '+bad.join(', '))
 const c=A==='GC',u=c?'ft':'m',twin=A==='vi'||A==='da42'
 const usesVrb=vrb&&s>0
 const info=s===0?'Sakin rüzgâr · 0 kt':usesVrb?'VRB · Yön bilinmiyor. Her pist için ayrı ayrı '+s+' kt tam arka rüzgâr senaryosu. Gerçek bileşen bilinmiyor.':
  d+'°T / '+s+' kt'+(sector?' · '+sector+' değişimi · Ortalama yön kullanıldı.':'')
 const cols=ids.map(id=>{
  const r=fields[id],pa=pressureAltitude(r.elevation,q)
  const along=s===0?0:usesVrb?-s:windComponents(d,s,r.trueBearing).along
  return {id,pa,along,length:r.length}
 })
 const rows=[],issues=new Set()
 const line=(label,fn)=>rows.push([label,...cols.map(fn)])
 line('PA · ft',x=>fmt(x.pa,0))
 if(!usesVrb)line('Rüzgâr',x=>Math.abs(x.along)<.05?'0 kt':fmt(Math.abs(x.along))+' kt '+(x.along<0?'TW':'HW'))
 const phases=arrival?['ld',...c?[]:['ga'],...twin?['ab']:[]]:['to','ld',...c?['up']:['initial','up','ga'],...twin?['oei','ab']:[]]
 for(const k of phases){
  const ld=['ld','ga','ab'].includes(k)
  const mass=weight(ld)
  const dist=['to','ld','ab'].includes(k)
  const vals=cols.map(x=>{
   try{
    check(mass>0,(ld&&!c?'Landing':'Takeoff')+' Weight gir.')
    check(!ld||c||!Number.isFinite(weight(false))||mass<=weight(false),'Landing Weight kalkış ağırlığını aşıyor.')
    const v=perf(P,k,mass,x.pa,oat,x.along)
    if(dist&&v.corrected.some(n=>(c?n:n/.3048)>x.length))issues.add('RWY '+x.id+' · Mesafe fiziksel pist uzunluğunu aşıyor.')
    if(!dist&&v.v[0]<=0)issues.add('RWY '+x.id+' · '+labels[k]+' pozitif tırmanış yok.')
    return dist?v.corrected:v.v
   }catch(e){issues.add(e.message);return []}
  })
  const title=k==='initial'?(twin?'AEO APP':'Flaps T/O'):k==='ab'?'APP / UP':labels[k]
  if(dist){
   for(let i=0;i<2;i++)rows.push([title+(i?' · 50 ft':' roll')+' ('+u+')',...vals.map(v=>fmt(v[i],0))])
  }else rows.push([title+' · fpm',...vals.map(v=>fmt(v[0],0))])
 }
 if(gust)issues.add('Gust '+gust+' kt · Sürekli hız kullanıldı.')
 if(c)issues.add('C172S · İniş ve ROC için 2550 lb referansı.')
 if(only&&fields[only]?.restricted)issues.add('Kısıtlı pist · AIP ve ATC ile doğrula.')
 if(usesVrb&&s>10)issues.add('VRB senaryosu arka rüzgâr hesap sınırını aşıyor.')
 if(!usesVrb&&cols.some(x=>Math.abs(windComponents(d,s,fields[x.id].trueBearing).cross)>(c?15:25)))issues.add('Yan rüzgârı ve uçak limitlerini doğrula.')
 return (usesVrb?warn:note)(info)+table(['',...ids.map(id=>'RWY '+id)],rows)+
  (issues.size?warn([...issues].map(esc).join(' · ')):'')+note('Kuru, sert, düz pist · Aktif pisti ATIS / ATC ile doğrula.')
}
function comparisonMode(){
 return !selectedRunway&&!manualRwy&&Object.keys(airports[station]||strips).length>=2
}
function comparison(show,scroll){
 $('normalOutput').hidden=show
 $('comparison').hidden=!show
 $('comparison').innerHTML=''
 if(!show)return
 for(let id of ['toRoll','to50','ldgRoll','ldg50'])$(id).textContent='—'
 $('runwayBadge').textContent=station+' · Otomatik'
 $('comparison').innerHTML=compareEnds(station,liveWind())
 if(scroll)$('results').scrollIntoView({behavior:'smooth',block:'start'})
}
let arrivalReport=null,arrivalToken=0
function drawArrival(){
 const code=$('destination').value
 $('destOutput').innerHTML=''
 if(!code)return
 const m=arrivalReport
 $('destRaw').textContent=m?.rawOb||'—'
 if(!fresh(m)){
  if(m)$('destStatus').textContent='Eski METAR · '+m.obsGroup+' · Güncel rapor gir.'
  return
 }
 $('destStatus').textContent=code+' · '+m.obsGroup+' · '+m.source
 $('destOutput').innerHTML=compareEnds(code,{d:m.wdir===null?NaN:m.wdir,s:m.wspd,vrb:m.wdir===null,sector:m.sector,oat:m.temp,q:m.altim,gust:m.wgst},true);if($('briefPreview'))$('briefPreview').innerHTML=briefPreview()
}
function receiveArrival(code,raw,source,date){
 if(!raw||code!==$('destination').value)return
 const m=parseRawMetar(raw,code)
 m.at=metarEpoch(m);m.source=source
 check(m.obsGroup&&+m.obsGroup.slice(2,4)<24&&+m.obsGroup.slice(4,6)<60&&m.at>0,'METAR saati geçersiz.')
 if(date)check(Math.abs(Date.parse(date)-m.at)<3600000,'METAR tarihi uyuşmuyor.')
 if(!arrivalReport||m.at>=arrivalReport.at){arrivalReport=m;drawArrival()}
}
async function loadArrival(){
 const code=$('destination').value,ticket=++arrivalToken
 if(!code)return
 const receive=(raw,src,date)=>{if(ticket===arrivalToken)receiveArrival(code,raw,src,date)}
 try{
  const cached=JSON.parse($('embedded-metar').textContent)[code]
  if(cached?.observedAt)receive(cached.rawOb,'Kayıt',cached.observedAt)
 }catch{}
 const urls=['https://mesonet.agron.iastate.edu/json/current.py?station='+code+'&network=TR__ASOS']
 if(location.protocol!=='file:')urls.push('./metar.json?station='+code+'&t='+Date.now())
 await Promise.all(urls.map(async(url,i)=>{
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),6000)
  try{
   const res=await fetch(url,{cache:'no-store',signal:c.signal})
   if(!res.ok)return
   const data=await res.json(),m=i?data[code]:data.last_ob
   if(m)receive(i?m.rawOb:m.raw,i?m.source||'GitHub':'IEM',i?m.observedAt:m.utc_valid)
  }catch{}finally{clearTimeout(timer)}
 }))
 if(ticket!==arrivalToken)return
 drawArrival()
 if(!arrivalReport)$('destStatus').textContent='Rapor yok · Güncel METAR yapıştır.'
}
function resetArrival(){
 ++arrivalToken;arrivalReport=null
 $('destination').innerHTML='<option value="">İniş meydanı seç</option>'+Object.keys(airports).filter(id=>id!==station).map(id=>'<option>'+id+'</option>').join('')
 $('destination').value='';$('destBody').hidden=true;$('arrival').open=false
 $('destOutput').innerHTML='';$('destPaste').value=''
}
$('destination').onchange=()=>{
 arrivalReport=null;$('destStatus').textContent='METAR alınıyor…';$('destPaste').value='';$('destBody').hidden=!$('destination').value
 drawArrival();loadArrival()
}
$('destRefresh').onclick=loadArrival
$('destUse').onclick=()=>{
 try{
  const code=$('destination').value,raw=$('destPaste').value
  check(fresh({at:metarEpoch({rawOb:raw.toUpperCase()})}),'Güncel METAR gerekli.')
  check(!arrivalReport||metarEpoch({rawOb:raw.toUpperCase()})>=arrivalReport.at,'Daha yeni rapor mevcut.')
  receiveArrival(code,raw,'Manuel');$('destPaste').value=''
 }catch(e){$('destStatus').textContent=e.message}
}

function phase(key){
 const w=state(),ld=['ld','ga','ab'].includes(key),m=weight(ld)
 check(/^(0[1-9]|[12][0-9]|3[0-6])[LCR]?$/.test(selectedRunway),'Tek pist hesabı için pist bilgilerini tamamla.')
 check(Number.isFinite(w.pa)&&w.oat>=-60&&w.oat<=60,'OAT, QNH ve pist yüksekliğini kontrol et.')
 check(m>0&&m>=P.min&&m<=(ld?P.ld:P.max),(ld?'Landing':'Takeoff')+' Weight · '+P.min+'–'+(ld?P.ld:P.max)+' '+P.unit)
 check(!ld||A==='GC'||!Number.isFinite(weight(false))||m<=weight(false),'Landing Weight kalkış ağırlığından büyük.')
 return {...perf(P,key,m,w.pa,w.oat,w.along),dist:['to','ld','ab','short'].includes(key)}
}
function factLayout(items,c){
 const group=(title,rows)=>rows.length?'<section><h3>'+title+'</h3>'+rows.map(([k,v])=>'<div class="line"><span>'+k+'</span><b>'+String(v).replace(/ (ft|KIAS|fpm|m)$/,' <small>$1</small>')+'</b></div>').join('')+'</section>':''
 const env=[],climb=[],speed=[],ab=[]
 for(let [k,v] of items){
  if(k.includes('altitude'))env.push([k==='Pressure altitude'?'Pressure altitude':'Density altitude ≈',v])
  else if(k.includes('ROC'))climb.push([k.split(' · ROC')[0],v])
  else if(k.startsWith('Flaps APP / UP'))ab.push(['Flaps APP / UP · Roll / 50 ft',v])
  
  else speed.push([k.split(' · §')[0],v])
 }
 const ref=group('Short field · POH',speed)+group('Flaps UP · 2550 lb',climb)
 return group(c?'Meydan':'Koşullar',env)+(c?(speed.length||climb.length?'<div>'+details('POH · Hızlar ve tırmanış',ref)+'</div>':''):group('Tırmanış · ROC',climb)+group('Hızlar',speed)+group('Abnormal flaps',ab))
}
function calculate(scroll=true){
 if(report&&!fresh(report)&&Object.keys(wxFields).some(k=>!pinned.has(k)&&$(k).value)){computed=false;applyWeather()}
 computed=true
 drawArrival()
 $('results').classList.add('show')
 const dual=comparisonMode()||(!pinned.has('windDir')&&fresh(report)&&report.wdir===null&&read('windSpd')>0&&!!airports[station])
 comparison(dual,scroll)
 if(dual){
  if(selectedRunway){
   $('runwayBadge').textContent=station+' · RWY '+selectedRunway+' · VRB'
   $('comparison').innerHTML=compareEnds(station,liveWind(),false,selectedRunway)
  }
  return
 }
 const w=state(),c=A==='GC',u=c?'ft':'m',issues=new Set(),facts=[],sources=[]
 const add=(k,v)=>facts.push([k,v])
 $('results').classList.add('show')
 $('runwayBadge').textContent=station+' · RWY '+(selectedRunway||'—')
 for(let id of ['toRoll','to50','ldgRoll','ldg50']){
  $(id).textContent='—';$(id+'M').textContent='';$(id+'Bar').style.width='0'
 }
 if(Number.isFinite(w.pa)){
  add('Pressure altitude',fmt(w.pa,0)+' ft')
  add('Density altitude ≈',fmt(w.pa+120*(w.oat-15+w.pa*.0019812),0)+' ft')
 }
 for(let key of ['to','ld',...c?['up']:['initial','up','ga',...(A==='da42'||A==='vi')?['oei']:[]]]){
  const ld=key==='ld'
  if((ld||key==='ga')&&!c&&!$('landing').value.trim()){issues.add('İniş için Landing Weight gir.');continue}
  if((c||!ld&&key!=='ga')&&!$('weight').value.trim()){issues.add('Takeoff Weight gir.');continue}
  try{
   const q=phase(key)
   if(q.dist){
    q.corrected.forEach((n,i)=>{
     let id=(ld?'ldg':'to')+(i?'50':'Roll'),ft=c?n:n/.3048
     $(id).textContent=n.toLocaleString('en-US')+' '+u
     $(id+'M').textContent=c?ftToM(n)+' m':Math.ceil(ft)+' ft'
     if(w.length>0){
      $(id+'Bar').style.width=Math.min(100,100*ft/w.length)+'%'
      $(id+'Bar').style.background=ft>w.length?'var(--bad)':'var(--accent)'
      if(ft>w.length)issues.add('Mesafe pist uzunluğunu aşıyor.')
     }
    })
    if(!ld)add(c?'Lift-off / 50 ft · '+q.rows[0][0]+' lb':'VR / V50',q.speed.replace(/^.*?([0-9.]+ \/ [0-9.]+)$/,'$1')+' KIAS')
    else if(A==='da40'){
     add('Approach · §4A.2',fmt(limit([[940,66],[1000,72],[1100,76],[1200,76],[1280,77]],weight(true)),2)+' KIAS')
    }else add(c?'Landing · 50 ft':'VREF',q.speed.replace(/^(50 ft |VREF )/,'')+' KIAS')
   }else{
    add((key==='initial'?(A==='da40'?'Flaps T/O':'AEO · APP'):key==='up'&&A!=='da40'&&!c?'AEO · UP':labels[key])+' · ROC'+(c?' · 2550 lb':''),fmt(q.v[0],0)+' fpm')
    if(q.v[0]<=0)issues.add(labels[key]+' · Pozitif tırmanış yok.')
   }
   sources.push('<b>'+labels[key]+' · '+q.source+'</b> · '+q.speed+' KIAS<br>'+q.rows.map(r=>r[0]+' '+P.unit+' / '+r[1]+' ft / '+r[2]+' °C → '+r.slice(3,-2).join(' / ')+' '+(q.dist?u:'fpm')+(q.rows.length>1?' × '+fmt(r[r.length-2],5):'')).join('<br>')+(q.dist?'<br>'+q.v.map(n=>fmt(n,2)).join(' / ')+' '+u+' · Wind '+fmt(q.pct,2)+'%':''))
  }catch(e){issues.add(e.message)}
 }
 const box=$('powerInfo')
 box.innerHTML=''
 if(!c&&Number.isFinite(w.pa)&&Number.isFinite(w.oat)){
  let loads=[]
  try{loads=power(A,w.pa,w.oat)}catch{}
  const info=loads.length===1?'Tablo referansı · '+loads[0]+'%':loads.length?'Komşu tablo değerleri · '+loads.map(x=>x+'%').join(' ve ')+'. Ara koşul için tek bir eşik hesaplanmadı.':'Bu koşullar için tablo değeri yok.'
  box.innerHTML=details('Motor güç kontrolü · Min LOAD'+(loads.length===1?' <span class="pvalue">'+loads[0]+'%</span>':''),note('Yerdeki güç kontrolünde motor göstergesinde beklenen en düşük LOAD yüzdesidir. Uçak ağırlığıyla ilgili değildir.')+'<small>'+info+'</small>'+note('Referans, uçak sabit ve hava sakinken geçerlidir. Uçağa ait AFM ve kontrol listesini esas al.'))
 }
 if(Number.isFinite(w.along)){
  let cross=read('windSpd')===0?0:Math.abs(windComponents(read('windDir'),read('windSpd'),runway().trueBearing).cross)
  if(cross>(c?15:25))issues.add(c?'Demonstrated XW · T/O 20 kt, LDG FULL 15 kt':'Demonstrated XW 25 kt aşıldı.')
 }
 if(!c&&A!=='da40'){
   try{let q=phase('ab');add('Flaps APP / UP · Roll / 50 ft',q.corrected.join(' / ')+' m');sources.push('Abnormal flaps · '+q.source)}catch(e){if($('landing').value)issues.add('Abnormal flaps · '+e.message)}
 }
 if(runway().restricted)issues.add('Kısıtlı pist · AIP ve ATC ile doğrula.')
 if(selectedRunway)$('runwayBadge').textContent+=manualRwy?' · Manuel':' · Öneri'
 if(!pinned.has('windDir')&&fresh(report)&&report.sector)issues.add('Yön değişimi '+report.sector+' · Ortalama yön kullanıldı.')
 if(w.along<-.05)issues.add('RWY '+selectedRunway+' · '+Math.abs(w.along).toFixed(1)+' kt arka rüzgâr · Aktif pisti doğrula.')
 if(fresh(report)&&report.wgst)issues.add('Gust '+report.wgst+' kt · sürekli rüzgâr kullanıldı.')
 if(c&&($('weight').value&&weight(false)<2200||w.pa<0||w.oat<0))issues.add('POH referansı · '+[weight(false)<2200?'2200 lb':'',w.pa<0?'SL':'',w.oat<0?'0°C':''].filter(Boolean).join(' · '))
 $('notice').hidden=!issues.size;$('notice').textContent=[...issues].join(' · ')
 $('source').innerHTML='<p>Fiziksel pist · dry, paved, level · mesafeler short-field teknik koşullarına göre (C172S).</p><p>'+P.doc+' · '+P.engine+' · '+(c?'Conservative · 10° / FULL · landing ve ROC 2550 lb':'§5.2 · Linear interpolation · normal T/O / LDG')+' · dry, paved, level</p>'+sources.map(s=>'<p>'+s+'</p>').join('')
 $('facts').innerHTML=c&&flightMode==='VFR'?'':factLayout(facts,c);if(c&&flightMode==='VFR')$('source').innerHTML+=factLayout(facts,c)
 $('extra').innerHTML=c?'':details('Diğer konfigürasyonlar',((A==='da42'||A==='vi')?['short','ab']:['ab']).map(k=>attempt(()=>{let q=phase(k);return '<p>'+labels[k]+' · '+q.corrected.join(' / ')+' m · '+q.speed+' KIAS · '+q.source+'</p>'})).join(''))
 if(A==='vi'||A==='da42')$('extra').innerHTML+=details('OEI koşulları',note('Flaps UP · Gear retracted · 92% · Feathered. APP için tek motor verisi yok.'))
 if(scroll)$('results').scrollIntoView({behavior:'smooth',block:'start'})
}
let inBrief=false
function panel(){
 const k=inBrief?'Briefing':$('tool').value
 $('toolsTitle').textContent=inBrief?'Brifing': 'SID / IFR'
 $('tool').hidden=inBrief
 $('print').hidden=true
 $('tools').classList.toggle('briefMode',inBrief)
 $('panel').innerHTML=flightMode==='VFR'?vfrBrief():(k==='Chart'?procedureBox():k==='Cruise'?cruisePage():k==='IFR'?ifrPage():brief())
}
function openFlight(page){
 if(flightMode==='VFR'&&page)page='Briefing';
 inBrief=page==='Briefing'
 $('tools').open=!!page
 $('openSID').setAttribute('aria-expanded',String(!!page&&!inBrief))
 $('openBrief').setAttribute('aria-expanded',String(inBrief))
 if(page){if(!inBrief)$('tool').value=page;panel()}
}
function showSection(page){
 openFlight($('tools').open&&inBrief===(page==='Briefing')?'':page)
 $('openBrief').parentElement.scrollIntoView({block:'start'})
}
$('openSID').onclick=()=>showSection('Chart')
$('openBrief').onclick=()=>showSection('Briefing')
$('backMain').onclick=()=>openFlight('')
$('tool').onchange=panel
$('panel').oninput=e=>{if(e.target.tagName==='SELECT'||e.target.type==='checkbox')return
 if(e.target.id&&e.target.id!=='templateName'){selectProc(e.target.id,e.target.value);persistDraft()}
 if(e.target.id==='sidg'&&$('sidend'))$('sidend').value=val('sidend')
 refreshQuick()}
$('panel').onchange=e=>{if(e.target.tagName==='SELECT'&&e.target.id!=='savedTemplate'){selectProc(e.target.id,e.target.value);persistDraft();panel()}}
$('panel').onfocusout=()=>setTimeout(()=>{if(!$('panel').contains(document.activeElement)&&$('tools').open&&!inBrief&&$('tool').value!=='Chart')panel()},100)
$('panel').onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.id!=='templateName'){e.preventDefault();panel()}}
// V15: regional chart catalog. Archived source values are not operational clearances/minima.
function ltbdSidLine(){let x=ltbdSidFacts[view.depProc];return x?x.initial+'; '+x.route:''}
function ltbdStarLine(){return v15Airport.LTBD.star.find(x=>x[0]===v15Star())?.[1]||''}
function ltbdAppDetail(a){if(!a)return '';return [a.entry,a.msa,a.hold,a.miss,a.circle].filter(Boolean).map(x=>'<p>'+esc(x)+'</p>').join('')+(a.profile?table(['CLD DME','Altitude ft'],a.profile):'')}
function ltbdGround(){return details('Meydan / taksi / eğitim sahaları','<p>'+esc(ltbdRef.airport)+' · '+esc(ltbdRef.airportDate)+'</p><p>'+esc(ltbdRef.taxi)+'</p><p>'+esc(ltbdRef.parking)+'</p>'+details('Saha referansları · '+ltbdRef.overviewDate,'<p>'+esc(ltbdRef.area.join(' · '))+'</p><p>2022 referansı; güncel saha sınırları ve irtifaları için kullanılmaz.</p>'))}
function v15Arr(){return Object.hasOwn(view,'v15arr')?(view.v15arr||station):($('destination').value||station)}
function v15Rwy(){const c=v15Arr();return val('v15rwy')||(c===station?selectedRunway:'')}
function v15Data(){return v15Airport[v15Arr()]||{}}
function v15Apps(){let c=v15Arr(),r=v15Rwy();if(c==='LTBD')return appLTBD.filter(a=>!a.rw||a.rw===r).map(a=>({...a,name:appName(a),angle:a.vda,fix:a.fix+' / '+a.alt+' ft',...ltbdAppFacts[a.id],nm:a.nm}));return (v15Data().app||[]).filter(a=>!a.rw||a.rw===r)}
function v15App(){return v15Apps().find(a=>a.id===val('v15app',v15Arr()===station&&v15Rwy()===selectedRunway?val('appId'):''))}
function v15StarList(){let d=v15Data();return v15Arr()==='LTBD'?['LAVTA 1B','NODKO 1B','OZNEF 1B','OKESA 1M']:[...(d.star||[]).map(a=>a[0]),...(v15Rwy()==='28R'?(d.star28||[]):[])]}
function v15Star(){return val('v15star')==='manual'?val('v15starName'):val('v15star',v15Arr()===station?val('arrProc'):'')}
function v15Dep(){return val('v15sid')==='manual'?val('v15sidName'):val('v15sid')||val('depProc')}
function v15SidList(){return (v15Airport[station]?.sid||{})[selectedRunway]||[]}
function v15Links(code,r,kind){if(code==='LTBD')return '';let links=[];let d=v15Airport[code];if(kind==='dep'&&code==='LTBD'&&['09','27'].includes(r))links.push(['SID kartı',chartURL(code,'SID',r==='27'?2:1)]);if(['LTFB','LTBZ','LTBO','LTAY'].includes(code))links.push(['ADC',chartURL(code,'ADC')]);if(d?.ad)links.push(['Kart listesi',d.ad]);if(kind==='dep'&&code==='LTFE'&&r==='10L')links.push(['SID 3 RNAV',chartURL(code,'SID',3)]);if(kind==='dep'&&code==='LTBO'&&['09','27'].includes(r))links.push(['SID '+(r==='09'?1:2),chartURL(code,'SID',r==='09'?1:2)]);if(kind==='arr'&&code==='LTAY'&&r==='23')links.push(['STAR 3',chartURL(code,'STAR',3)]);if(kind==='dep'&&code==='LTBZ'&&r==='13')links.push(['SID 1',chartURL(code,'SID',1)]);if(kind==='arr'&&code==='LTFE'){links.push(['STAR 1',chartURL(code,'STAR',1)]);if(r==='28R')links.push(['STAR 3',chartURL(code,'STAR',3)])}if(kind==='arr'&&v15App()?.n)links.push(['IAC '+v15App().n,chartURL(code,'IAC',v15App().n)]);links.push(['AIP',v15Index]);return '<div class="v15links">'+links.map(([t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+' ↗</a>').join('')+'</div>'}
function v15Change(id,value){
 if(id==='v15arr'){
  for(let k of Object.keys(view))if(/^v15(rwy|app|star|starName|appName|gs|mac|final|fix|map|angle|nm|miss|hold|msa|nav|minimum|rvr|qnh|oat|wind|verified)/.test(k))delete view[k];
  view[id]=value;
  if(!value&&$('destination').value){$('destination').value='';$('destination').dispatchEvent(new Event('change'));}
  if(value&&value!==station&&$('destination').value!==value){$('destination').value=value;$('destination').dispatchEvent(new Event('change'));}
  return;
 }
 if(id==='v15rwy'){for(let k of Object.keys(view))if(/^v15(app|star|mac|final|fix|map|angle|nm|miss|hold|msa|nav|minimum|rvr|verified)/.test(k))delete view[k]}
 if(id==='v15app'){for(let k of Object.keys(view))if(/^v15(mac|final|fix|map|angle|nm|miss|hold|msa|nav|minimum|rvr|verified)/.test(k))delete view[k]}
 if(id==='v15sid'){for(let k of ['v15sidg','v15sidgs','v15sidalt','v15sidtemp','v15sidName','v15sidroute'])delete view[k]}
 view[id]=value;
}
function v15Field(id,label,placeholder=''){return input(id,label,placeholder,'text')}
function v15Choice(id,label,opts,cur){return '<label>'+esc(label)+'<select id="'+id+'">'+opts.map(o=>{let [v,l]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(v)+'" '+(String(cur)===String(v)?'selected':'')+'>'+esc(l)+'</option>'}).join('')+'</select></label>'}
function v15SidResult(){let g=num('v15sidg'),gs=num('v15sidgs'),end=num('v15sidalt'),w=state(),m=weight(false);if(!(g>0&&g<=30&&gs>0&&gs<400&&end>0))return '';return attempt(()=>{let e=pressureAltitude(end,w.qnh);check(e>=w.pa&&e<=18000&&m>=P.min&&m<=P.max,'Ağırlık / irtifa kontrolü');check(!report||fresh(report)||['qnh','oat'].every(k=>pinned.has(k)),'Güncel QNH / OAT gerekli.');let tEnd=num('v15sidtemp',w.oat-(e-w.pa)*.0019812);let hs=[w.pa];for(let h=Math.ceil(w.pa/500)*500;h<e;h+=500)if(h>w.pa)hs.push(h);if(e>w.pa)hs.push(e);let req=Math.ceil(g*gs*nmft/6000);let rates=hs.map(h=>Math.floor(perf(P,'up',m,h,w.oat+(tEnd-w.oat)*(e===w.pa?0:(h-w.pa)/(e-w.pa)),0).v[0]));let low=Math.min(...rates);return row(metric('Gerekli ROC',req+' fpm'),metric('Başlangıç',rates[0]+' fpm'),metric('En düşük ROC',low+' fpm'))+ '<div class="v15micro '+(low<req?'v15alert':'')+'">AEO / UP · '+(low<req?'Gereken ROC karşılanmıyor':'Örneklenen en düşük fark '+(low-req)+' fpm')+' · '+(val('v15sidtemp')?'OAT girildi':'OAT tahmini')+' · Engel/OEI analizi değil</div>'})}
function v16StandardSID(){return station==='LTBD'&&selectedRunway==='27'&&['OKESA 1U','OZNEF 1U'].includes(view.depProc)}
function v16SIDRef(){
 const g=num('sidg',3.3),w=state(),m=weight(false),manual=val('sidgs').trim()!=='';let gs=num('sidgs'),roc=NaN;
 try{check(Number.isFinite(w.pa+w.oat)&&w.oat>-273.15&&m>=P.min&&m<=P.max,'Performans girdileri eksik.');check(!report||fresh(report)||['qnh','oat'].every(k=>pinned.has(k)),'Güncel QNH/OAT gerekli.');const q=perf(P,'up',m,w.pa,w.oat,0);roc=q.v[0];if(!manual){const ias=Number(q.speed.match(/VY (\d+)/)?.[1]),sigma=(1-6.87535e-6*w.pa)**5.25588*288.15/(273.15+w.oat);gs=ias/Math.sqrt(sigma)}}catch(e){}
 return {g,gs,roc,manual,valid:g>0&&g<=30&&gs>0&&gs<400};
}
function v16SIDRefBox(){const p=v16SIDRef();return row(metric(val('sidg')?'Girilen gradient':'Standart referans',fmt(p.g,2)+'%'),metric('GS'+(p.manual?'':' · tahmini'),p.valid?fmt(p.gs,1)+' kt':'—'),metric('Gerekli ROC',p.valid?Math.ceil(p.g*p.gs*nmft/6000)+' fpm':'—'),metric('AEO UP · meydan',Number.isFinite(p.roc)?Math.floor(p.roc)+' fpm':'—'))+'<div class="v15micro">Özel gradient / son irtifa yayımlanmamış · yalnız meydan koşullarında referans hesabı.</div>'+(p.valid&&Number.isFinite(p.roc)&&p.roc<p.g*p.gs*nmft/6000?warn('Meydan koşullarında gereken ROC karşılanmıyor.'): '');}
function v15DepBox(){if(station==='LTBD'){
 const list=departuresLTBD[selectedRunway]||[];
 return '<div class="v15section"><div class="v15head"><h3>SID · '+esc(station)+'</h3><span class="v15micro">RWY '+esc(selectedRunway||'—')+'</span></div>'+fields(select('depProc','SID',[['','Seç'],...list]))+(activeSID()?'<div id="autoSidText">'+sidSimple()+'</div>'+fields(input('sidgs','Plan GS · kt','Otomatik tahmin'))+details('OAT',input('sidlast','7000 ft · °C','Otomatik tahmin')):v16StandardSID()?'<div id="standardSID">'+v16SIDRefBox()+'</div>'+fields(input('sidgs','Plan GS · kt','Otomatik tahmin'))+details('Manuel gradient',input('sidg','Gradient %','3.3')):view.depProc?fields(input('sidg','Gradient %'),input('sidgs','Plan GS kt'),input('sidend','Son PA ft'))+'<div id="sidout">'+quickResult('sid')+'</div>':'')+(ltbdSidLine()?'<div class="v15micro">'+esc(ltbdSidLine())+' · '+esc(ltbdRef.sidDate)+'</div>':'')+details('SID rota / irtifa / MSA',v15Field('v15sidroute','Chart notu'))+ltbdGround()+v15Links(station,selectedRunway,'dep')+'</div>';
 }
 return '<div class="v15section"><div class="v15head"><h3>SID · '+esc(station)+'</h3><span class="v15micro">RWY '+esc(selectedRunway||'—')+'</span></div>'+fields(v15Choice('v15sid','SID',[['','Seç'],...v15SidList(),['manual','Karttan gir']],val('v15sid')))+(val('v15sid')==='manual'?fields(v15Field('v15sidName','SID adı')):'')+(v15Dep()?fields(input('v15sidg','Gradient %'),input('v15sidgs','Plan GS kt'),input('v15sidalt','Gradient son irtifa MSL ft'))+'<div id="v15sidResult">'+v15SidResult()+'</div>'+details('Rota ve OAT',v15Field('v15sidroute','Rota / MSA / ilk irtifa')+input('v15sidtemp','Son OAT °C','Tahmini')):'')+v15Links(station,selectedRunway,'dep')+'</div>'}
function v15Wx(){let c=v15Arr(),r=v15Rwy(),ad=airports[c]?.[r];if(!ad)return null;
 if(c===station&&r===selectedRunway){let w=state();let stale=report&&!fresh(report)&&Object.keys(wxFields).some(k=>!pinned.has(k));return {q:w.qnh,t:w.oat,d:read('windDir'),s:read('windSpd'),along:w.along,pa:w.pa,stale,ad}}
 let m=c===station?report:($('destination').value===c?arrivalReport:null);let freshM=fresh(m);let q=num('v15qnh',freshM?m.altim:NaN),t=num('v15oat',freshM?m.temp:NaN),d=num('v15windDir',freshM?m.wdir??NaN:NaN),s=num('v15windSpd',freshM?m.wspd:NaN);let along=s===0?0:(Number.isFinite(d+s)?windComponents(d,s,ad.trueBearing).along:NaN);return {q,t,d,s,along,pa:pressureAltitude(ad.elevation,q),ad,stale:!freshM&&!(val('v15qnh')&&val('v15oat')&&val('v15windSpd')&&(s===0||val('v15windDir')))}
}
function v15Landing(k){let w=v15Wx(),m=weight(true);check(w&&!w.stale&&Number.isFinite(w.q+w.t+w.pa+w.along)&&w.q>=850&&w.q<=1100&&w.t>=-60&&w.t<=60,'İniş meydanı QNH/OAT/rüzgâr eksik');check(Number.isFinite(m)&&m>=P.min&&m<=P.ld&&(A==='GC'||m<=weight(false)),'Landing weight kontrolü');return perf(P,k,m,w.pa,w.t,w.along)}
function autoMissedROC(){if(A==='GC')return NaN;try{return Math.floor(v15Landing('ga').v[0])}catch{return NaN}}
function v15AppCalc(){let a=v15App(),gs=num('v15gs'),mg=num('v15macgs'),roc=autoMissedROC(),angle=num('v15angle',a?.angle),nm=num('v15nm',a?.nm),out=[];if(gs>0&&gs<400){if(angle>0&&angle<10)out.push(metric('ROD',Math.round(Math.tan(angle*Math.PI/180)*gs*nmft/60)+' fpm'));if(nm>0){let sec=Math.round(nm*3600/gs);out.push(metric(a&&!a.rw&&v15Arr()==='LTBD'?'Tahmini süre':'FAF–MAPt',Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')))}}let gsRows=val('v15macg')?[num('v15macg')]:a?.mac||[];if(mg>0&&mg<400)for(let g of gsRows)if(g>0&&g<30){let req=Math.ceil(g*mg*nmft/6000);out.push(metric('MACG '+g+'%',req+' fpm'))}if(Number.isFinite(roc))out.push(metric('AEO go-around · meydan',roc+' fpm'));else if(a&&gsRows.length)out.push(metric('Go-around ROC','Hesap yok'));return (out.length?row(...out):'')+(Number.isFinite(roc)?note('Meydan referansı; missed approach profilinin tamamı değil.'):'')}
function v15AppSummary(){let a=v15App(),d=v15Data(),r=v15Rwy();if(!a)return '';let vals=[['Course',a.crs?a.crs+'°':''],['FAF / FAP',a.fix],['MAPt',a.map],['Glide path',a.angle?a.angle+'°':'']].filter(x=>x[1]);return (vals.length?row(...vals.map(([k,v])=>metric(k,esc(v)))):'')+(a.oca?'<div class="v15micro">'+esc(a.oca)+' · '+esc(a.date||'')+'</div>':'')+(a.restrict?'<div class="v15alert">'+esc(a.restrict)+'</div>':'')}
function v15ArrBox(){let c=v15Arr(),r=v15Rwy(),a=v15App(),d=v15Data();let opts=[['','Ana meydan · '+station],...Object.keys(airports).filter(x=>x!==station).map(x=>[x,x+' · '+(v15Names[x]||'')])];let stars=v15StarList();let selected=val('v15app',c===station?val('appId'):'');return '<div class="v15section"><div class="v15head"><h3>STAR / Approach</h3><span class="v15micro">'+esc(v15Names[c]||c)+'</span></div>'+fields(v15Choice('v15arr','İniş meydanı',opts,c===station?'':c),v15Choice('v15rwy','İniş pisti',[['','Seç'],...Object.keys(airports[c]||{}).filter(x=>!airports[c][x].restricted)],r))+
 (c!==station||r!==selectedRunway?details('İniş havası · METAR / manuel',fields(input('v15qnh','QNH','METAR'),input('v15oat','OAT °C','METAR'),input('v15windDir','Wind °T','METAR'),input('v15windSpd','Wind kt','METAR'))):'')+
 fields(v15Choice('v15star','STAR',[['','Seç'],...stars,['manual','Karttan gir']],val('v15star',c===station?val('arrProc'):'')),v15Choice('v15app','Approach',[['','Seç'],...v15Apps().map(a=>[a.id,a.name]),['vfr','VFR / görerek yaklaşma'],['manual','Karttan gir']],selected))+
 (val('v15star')==='manual'?v15Field('v15starName','STAR adı'):'')+(val('v15app')==='manual'?v15Field('v15appName','Yaklaşma adı'):'')+
 (c==='LTBD'&&ltbdStarLine()?'<div class="v15micro">'+esc(ltbdStarLine())+' · '+esc(ltbdRef.starDate)+'</div>':'')+v15AppSummary()+(c==='LTBD'&&a?details('Prosedür detayları',ltbdAppDetail(a)):'')+((a||val('v15app')==='manual')?fields(input('v15gs','Approach GS kt'),input('v15macgs','Missed GS kt'))+'<div id="v15appCalc">'+v15AppCalc()+'</div>'+details('Kart / minima / MACG',fields(v15Field('v15nav','NAV / frekans',a?.nav||d.nav||''),v15Field('v15final','Final course °',a?.crs||''),v15Field('v15fix','FAF / irtifa',a?.fix||''),v15Field('v15map','MAPt',a?.map||''),input('v15angle','VDA / GP °',a?.angle||''),input('v15nm','FAF–MAPt NM',a?.nm||''),v15Field('v15msa','MSA',a?.msa||''),v15Field('v15hold','Holding',a?.hold||''),input('v15macg','MACG %',a?.mac?.join(' / ')||''),v15Field('v15minimum','Seçilen DA/MDA (H) / CAT'),v15Field('v15rvr','RVR / VIS'),v15Field('v15miss','Missed approach',a?.miss||''))):'')+v15Links(c,r,'arr')+(d.source?details('Kart referansı','<div class="v15micro">'+esc(d.source)+'</div>'):'')+'</div>'}
function procedureBox(){return '<section class="card lite"><div class="v15head"><h3>SID / STAR</h3></div>'+v15DepBox()+v15ArrBox()+'</section>'}
function v15Value(id,fallback=''){return String(val(id)).trim()||String(fallback||'')}
function v15Blank(id){return v15Value(id)||'________'}
function v15Dist(q){return q.corrected.join(' / ')+(A==='GC'?' ft':' m')+' · '+q.speed+' KIAS'}
function briefRows(kind=briefKind()){
 const w=state(),out=[],add=(l,v)=>out.push([l,String(v)]),b=k=>v15Blank('b_'+kind+'_'+k),a=v15App(),c=v15Arr(),r=v15Rwy(),d=v15Data();
 const stale=report&&!fresh(report)&&Object.keys(wxFields).some(k=>!pinned.has(k));
 const safe=(fn)=>{try{return fn()}catch(e){return '— ('+e.message+')'}};
 const phaseSafe=k=>{check(!stale,'METAR eski');return phase(k)};
 if(kind==='takeoff'){
  add('Uçuş',station+' · RWY '+(selectedRunway||'—')+' · '+P.name+' '+val('reg'));
  add('T · Tehdit / önlem',b('threat'));
  add('W · Hava', (stale?'METAR eski · ':'')+'Q'+fmt(w.qnh)+' · '+fmt(w.oat)+' °C · '+(read('windSpd')===0?'CALM':fmt(read('windDir'))+'° / '+fmt(read('windSpd'))+' kt')+' · '+b('wx'));
  add('O · Kalkış planı',fmt(weight(false))+' '+P.unit+' · '+b('ops'));
  add('T/O roll / 50 ft',safe(()=>v15Dist(phaseSafe('to'))));
  add('ROC',safe(()=>A==='GC'?'UP (2550 lb) '+Math.floor(phaseSafe('up').v[0])+' fpm':'Initial '+Math.floor(phaseSafe('initial').v[0])+' / UP '+Math.floor(phaseSafe('up').v[0])+' fpm'+(['da42','vi'].includes(A)?' / OEI UP '+Math.floor(phaseSafe('oei').v[0])+' fpm':'')));
  let s=v15Dep();if(s){let t=s;
   if(activeSID())try{let p=sidProfile();t+=' · '+sidPreset()+'% to 7000 ft · Req/ROC '+Math.ceil(p.first.required)+'/'+Math.floor(p.first.roc)+' fpm; end '+Math.ceil(p.last.required)+'/'+Math.floor(p.last.roc)+' fpm; GS '+fmt(p.first.gs,1)+'/'+fmt(p.last.gs,1)+' kt · '+(p.fixed?'fixed GS':'still-air estimate')+(val('sidlast')?'':' / OAT est.')+(p.low.delta<0?' · ROC yetersiz':'')}catch(e){t+=' · '+e.message}
   else if(v16StandardSID()){let p=v16SIDRef();t+=' · '+fmt(p.g,2)+'% '+(val('sidg')?'manuel':'standart referans')+(p.valid?' · GS '+fmt(p.gs,1)+' kt'+(p.manual?'':' (tahmin)')+' · gereken '+Math.ceil(p.g*p.gs*nmft/6000)+' fpm':' · GS: ____')+(Number.isFinite(p.roc)?' · AEO UP meydan '+Math.floor(p.roc)+' fpm':'')+' · Son irtifa belirtilmemiş';} else {let g=num('v15sidg',num('sidg')),gs=num('v15sidgs',num('sidgs'));if(g>0&&gs>0)t+=' · '+g+'% / '+gs+' kt = '+Math.ceil(g*gs*nmft/6000)+' fpm gerekli';else t+=' · Gradient/GS: ____';if(val('v15sidalt'))t+=' · son MSL '+val('v15sidalt')+' ft'}
   add('P · SID',t+(station==='LTBD'&&ltbdSidLine()?' · '+ltbdSidLine():'')+(val('v15sidroute')?' · '+val('v15sidroute'):''));
  }else add('P · SID / rota',v15Blank('v15sidroute'));
  let rr=runway();add('P · Pist / taksi',(Number.isFinite(w.length)?Math.round(w.length*.3048)+' m'+(station==='LTBD'?' × 30 m':'')+' · ': '')+(Number.isFinite(rr.elevation)?'THR '+rr.elevation+' ft · ':'')+b('route'));
  add('P · Emergency',b('emg'));add('S · Sistem / yakıt',b('sys'));add('+ · Diğer',b('plus'));
 }else{
  let aw=v15Wx();add('Uçuş',c+' · RWY '+(r||'—')+' · '+P.name+' '+val('reg'));
  add('T · Tehdit / önlem',b('threat'));
  add('W · Hava',(aw&&!aw.stale?'Q'+fmt(aw.q)+' · '+fmt(aw.t)+' °C · '+fmt(aw.d)+'° / '+fmt(aw.s)+' kt':'METAR / QNH / OAT: ____')+' · '+b('wx'));
  add('O · İniş planı',fmt(weight(true))+' '+P.unit+' · '+b('ops'));
  add('LDG roll / 50 ft',safe(()=>v15Dist(v15Landing('ld')))+(A==='GC'?' · 2550 lb ref.':''));
  if(A!=='GC')add('Go-around ROC',safe(()=>Math.floor(v15Landing('ga').v[0])+' fpm'));
  if(['da42','vi'].includes(A))add('Abnormal flap LDG',safe(()=>v15Dist(v15Landing('ab'))));
  let star=v15Star();if(star)add('P · STAR',star+(d.star?.find(x=>x[0]===star)?.[1]?' · '+d.star.find(x=>x[0]===star)[1]:''));else add('P · STAR / rota','________');
  let name=a?.name||(val('v15app')==='vfr'?'VFR / görerek yaklaşma':v15Value('v15appName'));add('P · Approach',name||'________');
  let nav=v15Value('v15nav',a?.nav||d.nav),course=v15Value('v15final',a?.crs),fix=v15Value('v15fix',a?.fix),map=v15Value('v15map',a?.map);if(nav||course||fix||map)add('NAV / final', [nav,course?course+'°':'',fix,map?'MAPt '+map:''].filter(Boolean).join(' · '));
  if(d.freq)add('COM / TA',d.freq+(d.ta?' · TA '+d.ta+' ft / TL ATC':''));
  let msa=v15Value('v15msa',a?.msa),hold=v15Value('v15hold',a?.hold);if(msa||hold)add('MSA / holding',[msa,hold].filter(Boolean).join(' · '));
  let gs=num('v15gs'),angle=num('v15angle',a?.angle),nm=num('v15nm',a?.nm);if(gs>0&&gs<400&&(angle>0||nm>0)){let sec=Math.round(nm*3600/gs);add(a&&!a.rw&&c==='LTBD'?'Final GS / tahmini süre':'Final GS / ROD / time',gs+' kt'+(angle>0&&angle<10?' · '+Math.round(Math.tan(angle*Math.PI/180)*gs*nmft/60)+' fpm':'')+(nm>0?' · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):''))}
  let g=num('v15macgs'),roc=autoMissedROC(),mg=val('v15macg')?[num('v15macg')]:a?.mac||[];if(mg.length&&g>0&&g<400)add('MACG',mg.filter(x=>x>0&&x<=30).map(x=>x+'% = '+Math.ceil(x*g*nmft/6000)+' fpm').join(' / ')+(Number.isFinite(roc)?' · AEO GA (meydan) '+roc+' fpm':' · GA ROC: ____'));
  if(a?.oca)add('Kart OCA / minima',a.oca);if(val('v15app')!=='vfr')add('Seçilen DA/MDA · RVR',v15Blank('v15minimum')+' / '+v15Blank('v15rvr'));
  let miss=v15Value('v15miss',a?.miss);add('Missed approach',miss||'________');if(a?.restrict)add('Kısıt',a.restrict);
  add('P · Pist / taksi',(aw?.ad?Math.round(aw.ad.length*.3048)+' m'+(c==='LTBD'?' × 30 m':'')+' · THR '+aw.ad.elevation+' ft · ':'')+(c==='LTBD'?'GND 121.9 · ':'')+b('route'));
  add('P · Emergency / divert',b('emg'));add('S · Sistem / yakıt',b('sys'));add('+ · Diğer',b('plus'));
  if(a?.date||d.source)add('Kart referansı',(c==='LTBD'&&a?a.id+' · ':a?.n?'IAC '+a.n+' · ':'')+(a?.date||d.source));
 }
 return out;
}
function briefPreview(){return '<div class="v15preview"><h3>'+esc(briefTitle())+'</h3>'+briefRows().map(([l,v])=>'<div class="sheetRow"><span>'+esc(l)+'</span><strong>'+esc(v)+'</strong></div>').join('')+'</div>'}
function brief(){if(!['takeoff','approach'].includes(val('briefKind')))view.briefKind='takeoff';const k=briefKind();let t=k==='takeoff';return card('Brifing', templateBar()+'<div class="v15tabs"><button type="button" class="'+(t?'active':'')+'" onclick="view.briefKind=\'takeoff\';panel()">Kalkış</button><button type="button" class="'+(!t?'active':'')+'" onclick="view.briefKind=\'approach\';panel()">Yaklaşma</button></div>'+fields(v15Field('reg','Tescil'))+(t?v15DepBox():v15ArrBox())+'<div id="briefPreview">'+briefPreview()+'</div>'+details('TWOPS+ · Operasyon notları',briefFields().map(([id,label])=>v15Field('b_'+k+'_'+id,label)).join(''))+'<div class="v15export"><button type="button" class="btn-small v17pdf" onclick="downloadBrief(\'both\')">Kalkış + Yaklaşma · A5 PDF</button></div>')}
function downloadBrief(){
 if(flightMode==='VFR')return downloadVfr();
 const rows=[['@','KALKIŞ BRİFİNGİ'],...briefRows('takeoff'),['@','YAKLAŞMA BRİFİNGİ'],...briefRows('approach')];
 try{
 const pdf=makeA5(rows,'UÇUŞ BRİFİNGİ');const url=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));
 const a=document.createElement('a');a.download='FlightPerf-'+station+'-'+v15Arr()+'-A5.pdf';a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }catch(e){alert(e.message)}
}

$('print').onclick=downloadBrief
$('windAuto').onclick=windMode
$('other').oninput=()=>{manualRwy=true;setStrip($('rwy').value.trim().toUpperCase());update()}
$('ad').onchange=()=>{if($('ad').value==='+'){$('customBox').hidden=false;$('ad').value=station;$('custom').focus()}else airport($('ad').value)}
$('add').onclick=()=>{let v=$('custom').value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(v))return $('custom').focus();if(!codes.includes(v))codes.push(v);store('codes',codes.join(','));airport(v)}
$('custom').onkeydown=e=>{if(e.key==='Enter')$('add').click()}

for(let b of document.querySelectorAll('[data-type]'))b.onclick=()=>setType(b.dataset.type)
for(let k of Object.keys(wxFields)){
 $(k).oninput=()=>{pinned.add(k);$('auto').hidden=false;document.querySelector('label[for="'+k+'"]').classList.add('manual');update()}
}
$('auto').onclick=async()=>{
 const ad=station
 if(!fresh(report))await refresh()
 if(ad!==station)return
 if(fresh(report)){
  for(let [k,key] of Object.entries(wxFields))if(Number.isFinite(report[key])||k==='windDir'&&report.wdir===null)pinned.delete(k)
  applyWeather()
 }else $('metarStatus').textContent='Güncel METAR yok · Manuel değerler korundu'
}
$('parseMetar').onclick=()=>{
 try{let ob=parseRawMetar($('metarPaste').value);check(fresh({at:metarEpoch(ob)}),'METAR eski veya saat eksik.');check(!report||metarEpoch(ob)>=report.at,'Daha güncel gözlem mevcut.');pinned.clear();accept(ob.rawOb,'Manuel');$('metarPaste').closest('details').open=false}
 catch(e){$('metarStatus').textContent=e.message;$('metarDot').className='dot warn'}
}
$('reloadMetar').onclick=refresh
$('calculate').onclick=async()=>{
 if(!fresh(report)&&Object.keys(wxFields).some(k=>!(k==='windDir'&&read('windSpd')===0)&&!pinned.has(k)&&!Number.isFinite(read(k)))){
  const original=station,airframe=A
  $('calculate').textContent='METAR alınıyor…';$('calculate').disabled=true
  try{await refresh()}finally{$('calculate').textContent='Hesapla';$('calculate').disabled=false}
  if(station!==original||A!==airframe)return
 }
 computed=false;update();calculate()
}
for(let id of ['weight','landing']){$(id).oninput=()=>{update()};$(id).onkeydown=e=>{if(e.key==='Enter')$('calculate').click()}}

// Local briefing state. Small text only; never saves METAR, weight, clearances or performance results.
let flightMode=get('flightMode','VFR')==='IFR'?'IFR':'VFR';
const isDraftKey=k=>k==='reg'||k==='memo'||k==='briefKind'||k.startsWith('b_')||k.startsWith('note')||k.startsWith('nav_')||k==='v15sidroute';
function resetProcedures(runwayOnly=false){
 const kept=Object.fromEntries(Object.entries(view).filter(([k])=>isDraftKey(k)||(runwayOnly&&['v15arr','v15rwy','v15qnh','v15oat','v15windDir','v15windSpd'].includes(k))));
 view=kept;
}
function localJson(key,fallback){try{return JSON.parse(get(key,JSON.stringify(fallback)))}catch{return fallback}}
function persistDraft(){store('briefDraft',JSON.stringify(Object.fromEntries(Object.entries(view).filter(([k])=>isDraftKey(k)&&!['nav_confirm','nav_mb','nav_squawk'].includes(k)))))}
function templates(){const t=localJson('briefTemplates',{});return t&&typeof t==='object'&&!Array.isArray(t)?t:{}}
function templateBar(){let t=templates();return '<div class="v19template"><select id="savedTemplate" aria-label="Kayıtlı şablon"><option value="">Şablon seç</option>'+Object.keys(t).filter(k=>k!=='__proto__').map(k=>'<option>'+esc(k)+'</option>').join('')+'</select><button class="btn-small" type="button" onclick="applyTemplate()">Uygula</button><input id="templateName" maxlength="40" placeholder="Şablon adı"><button class="btn-small" type="button" onclick="saveTemplate()">Kaydet</button><button class="btn-small" type="button" onclick="deleteTemplate()">Sil</button><button class="btn-small" type="button" onclick="clearBriefNotes()">Clear</button></div><div id="templateStatus" class="v19status" role="status"></div>'}
function templateMessage(t){if($('templateStatus'))$('templateStatus').textContent=t}
function saveTemplate(){let name=$('templateName').value.trim();if(!name||['__proto__','constructor','prototype'].includes(name))return templateMessage('Şablon adı gir.');let t=templates();if(Object.keys(t).length>=30&&!Object.hasOwn(t,name))return templateMessage('En fazla 30 şablon.');let data=Object.fromEntries(Object.entries(view).filter(([k])=>isDraftKey(k)&&!['nav_squawk','nav_confirm','nav_mb'].includes(k)));if(flightMode==='VFR')for(const k of Object.keys(navDefaults()))if(!Object.hasOwn(data,k)&&!['nav_squawk','nav_confirm','nav_mb'].includes(k))data[k]=navVal(k);t[name]={mode:flightMode,aircraft:A,data};store('briefTemplates',JSON.stringify(t));panel();$('savedTemplate').value=name;templateMessage('Şablon kaydedildi.');}
function applyTemplate(){let name=$('savedTemplate').value,t=templates()[name];if(!t?.data)return templateMessage('Şablon seç.');if(t.aircraft&&t.aircraft!==A)return templateMessage('Şablon '+types[t.aircraft]?.name+' için. Önce uçağı seç.');for(const k of Object.keys(view))if(isDraftKey(k)&&k!=='nav_squawk')delete view[k];for(const [k,v] of Object.entries(t.data))if(isDraftKey(k)&&!['nav_squawk','nav_confirm','nav_mb'].includes(k)&&typeof v==='string')view[k]=v;;persistDraft();if(t.mode!==flightMode)setFlightMode(t.mode);else panel();$('savedTemplate').value=name;templateMessage('Şablon uygulandı.');}
function deleteTemplate(){let name=$('savedTemplate').value;if(!name)return templateMessage('Şablon seç.');let t=templates();delete t[name];store('briefTemplates',JSON.stringify(t));panel();templateMessage('Şablon silindi.');}
function clearBriefNotes(){for(const k of Object.keys(view))if(isDraftKey(k))delete view[k];for(const k of ['nav_squawk','nav_route','nav_first','nav_toc','nav_depart','nav_arrival','nav_arrtext','nav_vmc','nav_other'])view[k]='';persistDraft();panel();templateMessage('Notlar temizlendi. Kayıtlı şablonlar korundu.');}
function setFlightMode(m){flightMode=m==='IFR'?'IFR':'VFR';store('flightMode',flightMode);document.body.dataset.mode=flightMode;for(const [id,mode] of [['modeVFR','VFR'],['modeIFR','IFR']]){$(id).classList.toggle('active',mode===flightMode);$(id).setAttribute('aria-pressed',String(mode===flightMode));}$('openBrief').textContent=flightMode==='VFR'?'Seyrüsefer brifingi · A5':'IFR brifingi · A5';$('openSID').hidden=flightMode==='VFR';if($('tools').open)openFlight(flightMode==='VFR'?'Briefing':inBrief?'Briefing':'Chart');if(computed)calculate(false);}
function navDefaults(){return {
 nav_squawk:'',nav_route:'',nav_first:'',nav_toc:'',nav_depart:'',nav_arrival:'',nav_arrtext:'',
 nav_initial:A==='GC'?'1500':'',nav_turn:A==='GC'?'kuzey':'',nav_follow:A==='GC'?'çevre yolunun kuzeyinde kalarak':'',nav_joinalt:A==='GC'?'1500':'',
 nav_mbtext:'uçağın **MASS & BALANCE** hesaplamaları kalkış için güvenli sınırlar içerisindedir.',
 nav_mbarrival:'uçağın **Mass & Balance** hesapları iniş için uygundur.',
 nav_takeoff:A==='GC'?"Kalkış sol sandalyeden tarafımca **Flaps 10°** konfigürasyonuyla gerçekleştirilecektir.\nVr süratim **55 KIAS**. Tırmanma süratimiz **AAL +400 feet'e** kadar **74 KIAS**, daha sonra **Flaps UP**, **Landing Light Off** **80 KIAS** olacaktır.":'',
 nav_approach:A==='GC'?"**Base Leg’e** gelmeden **Flaps 10°**, süratimiz **80 KIAS**; **Base Leg’de** **Flaps 20°**, süratimiz **70 KIAS** olacaktır.":'',
 nav_emergency:A==='GC'?"Kalkış rulesi esnasında Vr süratine gelmeden önce herhangi bir emergency olması durumunda **“STOP STOP STOP”** ikazında bulunularak **Throttle IDLE** ve **Brakes APPLY** şeklinde kalkış iptal edeceğim.\n**AAL +400 feet'e** ulaşmadan **Engine Failure** olması durumunda **65 KIAS** süzülüş süratiyle pist üzerindeysek piste, pist üzerinde değilsek istikamette en uygun araziye mecburi iniş yapacağım.\n**AAL +400 feet'ten** sonra **Engine Failure** olması durumunda süzülüş süratimiz **70 KIAS** olup uygun araziye mecburi iniş yapacağım.\n**AAL +1000 feet** alınmadan piste geri dönüş uygulamayacağım.\nGerçek bir emergency olması durumunda **kumandalar, konuşmalar ve checklist bende** olacaktır.":'',
 nav_go:A==='GC'?'Herhangi bir **pas geçme** durumunda istikamette tırmanışa geçip meydan turuna katılacağız.':'',nav_other:'',nav_vmc:''}}
function navVal(k){return String(view[k]??navDefaults()[k]??'')}
function nv(k){return navVal(k).trim()||'________'}
function navInput(k,label,placeholder=''){return '<label>'+esc(label)+'<input id="'+k+'" type="text" maxlength="160" placeholder="'+esc(placeholder)+'" value="'+esc(navVal(k))+'"></label>'}
function navText(k,label){return '<label class="full">'+esc(label)+'<textarea id="'+k+'" maxlength="1600">'+esc(navVal(k))+'</textarea></label>'}
function phonetic(reg){const a='Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');return /^[A-Z]{2}-[A-Z]{3}$/.test(reg)?reg.replace('-','').split('').map(c=>a[c.charCodeAt(0)-65]).join(' '):''}
function validDepartureWeather(){let w=state();check(Number.isFinite(w.pa+w.oat+w.along),'Güncel QNH, OAT, rüzgâr ve pist gerekli.');check(!report||fresh(report)||Object.keys(wxFields).every(k=>pinned.has(k)||(k==='windDir'&&read('windSpd')===0)),'METAR eski. Yenile veya manuel hava gir.');return w}
function fourDistances(){validDepartureWeather();const to=phase('to'),ld=phase('ld');return [...to.corrected,...ld.corrected]}
async function copyFour(){try{const values=fourDistances(),u=A==='GC'?'ft':'m',txt=['Takeoff roll','Takeoff 50 ft','Landing roll','Landing 50 ft'].map((k,i)=>k+': '+values[i]+' '+u).join('\n');try{await navigator.clipboard.writeText(txt)}catch{let el=document.createElement('textarea');el.value=txt;document.body.appendChild(el);el.select();if(!document.execCommand('copy'))throw Error('Kopyalama izni yok.');el.remove()}$('copyResults').textContent='Kopyalandı';setTimeout(()=>{$('copyResults').textContent='Kopyala'},1800)}catch(e){alert(e.message)}}
function navRows(strict=false){
 const w=state(),u=A==='GC'?'ft':'m',reg=val('reg').trim().toUpperCase();let distances=['—','—','—','—'];
 try{distances=fourDistances().map(x=>x+' '+u)}catch(e){if(strict)throw e}
 const c=v15Arr(),ar=v15Rwy(),aw=v15Wx();let land=distances.slice(2);
 if(c!==station||ar!==selectedRunway){try{land=v15Landing('ld').corrected.map(x=>x+' '+u)}catch(e){land=['—','—'];if(strict)throw e}}
 if(strict){check(!!ar,'İniş pistini seç.');check(/^$|^[0-7]{4}$/.test(navVal('nav_squawk').trim()),'Squawk dört adet 0–7 rakamı olmalı.')}
 const b=x=>'**'+String(x).replace(/\*\*/g,'')+'**',v=k=>b(nv(k)),f=x=>Number.isFinite(x)?fmt(x,0):'________';
 const row=[['@','BEFORE TAKEOFF BRIEFING:'],['~',b((reg||'________')+(phonetic(reg)?' '+phonetic(reg).toUpperCase():''))],
 ['~','Aktif pistimiz '+b('RWY '+(selectedRunway||'____'))+' olup, pistin uzunluğu ve genişliği ile '+(navVal('nav_mbtext').trim()||'**MASS & BALANCE:** ________')],
 ['~','Bugün alınan en son **METAR**’a göre **Sıcaklığımız** '+b(f(w.oat))+' °C, **QNH** değerimiz '+b(f(w.qnh))+' hPa’dır. **Squawk** kodumuz '+v('nav_squawk')+'.']];
 const labels=['Düzeltilmiş kalkış koşu mesafesi:','50 ft engel üzeri düzeltilmiş kalkış mesafesi:','Düzeltilmiş iniş koşu mesafesi:','50 ft engel üzeri düzeltilmiş iniş mesafesi:'];
 labels.forEach((label,i)=>row.push(['~',label+' '+b(i<2?distances[i]:land[i-2])]));
 if(A==='GC'){
 row.push(['~',nv('nav_takeoff')]);
 row.push(['~','Bugün '+v('nav_route')+' seyrüsefer uçuşu yapmayı planlıyorum. '+(navVal('nav_depart').trim()||('Kalkıştan sonra pist istikametinde '+b(nv('nav_initial')+' feet’e')+' kadar tırmanacağım. '+b(nv('nav_initial')+' feet’te')+' '+nv('nav_turn')+' yönüne tırmanışlı dönüş yapıp, '+nv('nav_follow')+' tırmanışa devam edeceğim. İlk kontrol noktamız '+v('nav_first')+' olacak ve hesaplanan **TOC’da** '+b(nv('nav_toc')+' feette')+' olmayı planlıyorum. '+v('nav_first')+' **3 dakika** kontrollerini ve **1 dakika** kontrollerini yapacağım; '+v('nav_first')+' üzerinde **5T** kontrolleri ile seyrüsefere devam edeceğim.'))]);
 }else{row.push(['~',nv('nav_takeoff')],['~','Rota '+v('nav_route')+' · TOC '+v('nav_toc')+' ft · İlk kontrol noktası '+v('nav_first')+'. '+nv('nav_depart')]);}
 row.push(['~',nv('nav_emergency')],['@','ALÇALMA BRİFİNGİ']);
 if(['da42','vi'].includes(A))try{row.splice(8,0,['~','**AEO / OEI UP:** '+Math.floor(phase('up').v[0])+' / '+Math.floor(phase('oei').v[0])+' fpm'])}catch(e){if(strict)throw e}
 row.push(['~',b(v15Names[c]||c)+' Meydanı için meteorolojik koşullar '+v('nav_vmc')+'. **QNH** değerimiz '+b(aw&&!aw.stale?f(aw.q):'________')+'. **Sıcaklık** '+b(aw&&!aw.stale?f(aw.t):'________')+' °C.'],
 ['~','Aktif pistimiz '+b('RWY '+(ar||'____'))+' olup, pistin uzunluğu ve genişliği ile '+(navVal('nav_mbarrival').trim()||'**Mass & Balance:** ________')+(A==='GC'?' İniş sol sandalyeden tarafımca gerçekleştirilecektir.':'')],
 ['~',navVal('nav_arrtext').trim()|| (v('nav_arrival')+' kontrol noktasına doğru ilerleyip, bu kontrol noktasında '+b(nv('nav_joinalt')+' feete')+' alçalıp, kule talimatına göre meydan turuna katılacağız.')],['~',nv('nav_approach')],['~',nv('nav_go')]);
 if(navVal('nav_other').trim())row.push(['~',navVal('nav_other')]);
 if(strict){const scale=A==='GC'?1:1/.3048, vals=fourDistances();if(w.length>0&&vals[1]*scale>w.length)row.push(['~','**UYARI:** Kalkış 50 ft mesafesi fiziksel pistten uzun.']);if(aw?.ad&&parseFloat(land[1])*scale>aw.ad.length)row.push(['~','**UYARI:** İniş 50 ft mesafesi fiziksel pistten uzun.']);}
 return row;
}
function richHtml(t){return esc(t).split('**').map((p,i)=>i%2?'<strong>'+p+'</strong>':p).join('').replace(/\n/g,'<br>')}
function vfrPreview(){return '<div class="v19paper v20paper v21paper">'+vfrBlocks(navRows()).map(b=>b.kind==='head'?'<h3>'+esc(b.text)+'</h3>':b.kind==='reg'?'<div class="brief-reg">'+richHtml(b.text)+'</div>':b.kind==='distance'?'<div class="brief-distance"><span>'+esc(b.label)+'</span><strong>'+richHtml(b.text)+'</strong></div>':'<p class="brief-'+b.kind+'">'+richHtml(b.text)+'</p>').join('')+'</div>'}
function vfrBrief(){let dest=v15Arr(),r=v15Rwy(),opts=[['','Kalkış meydanı'],...Object.keys(airports).filter(c=>c!==station)];return '<section class="card v19brief"><h2>Seyrüsefer brifingi</h2>'+templateBar()+fields(v15Field('reg','Tescil','TC-TNK'),navInput('nav_squawk','Squawk','ATC'),navInput('nav_route','Seyrüsefer rotası','ÇILDIR – ODALAR – BARAJ – ÇILDIR'),navInput('nav_toc','TOC / seyir irtifası · ft'),navInput('nav_first','İlk kontrol noktası','KAVŞAK'),navInput('nav_initial','Dönüş irtifası · ft'),navInput('nav_turn','Dönüş yönü'),navInput('nav_follow','Tırmanış güzergâhı'),navInput('nav_arrival','Geliş noktası','UMURLU'),navInput('nav_joinalt','Katılım irtifası · ft'),v15Choice('v15arr','İniş meydanı',opts,dest===station?'':dest),v15Choice('v15rwy','İniş pisti',[['','Seç'],...Object.keys(airports[dest]||{}).filter(x=>!airports[dest][x].restricted)],r),navInput('nav_vmc','Meteorolojik değerlendirme','VMC / görüş ve bulutluluk'))+(dest!==station||r!==selectedRunway?details('İniş havası',fields(input('v15qnh','QNH','METAR'),input('v15oat','OAT °C','METAR'),input('v15windDir','Wind °T','METAR'),input('v15windSpd','Wind kt','METAR'))):'')+details('Brifing metnini düzenle',fields(navText('nav_depart','Özel kalkış planı (boşsa otomatik)'),navText('nav_arrtext','Özel alçalma planı (boşsa otomatik)'),navText('nav_mbtext','Kalkış M&B beyanı'),navText('nav_mbarrival','İniş M&B beyanı'),navText('nav_takeoff','Kalkış'),navText('nav_emergency','Emergency'),navText('nav_approach','Yaklaşma / konfigürasyon'),navText('nav_go','Pas geçme'),navText('nav_other','Diğer notlar')))+'<div id="briefPreview">'+vfrPreview()+'</div><div class="v15export"><button type="button" class="btn-small v17pdf" onclick="downloadVfr()">A5 PDF indir</button></div></section>'}
function downloadVfr(){try{const pdf=makeVfrA5(navRows(true)),url=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));const a=document.createElement('a');a.download='VFR-'+station+'-'+(val('reg')||P.name)+'-A5.pdf';a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch(e){alert(e.message)}}

Object.assign(view,Object.fromEntries(Object.entries(localJson('briefDraft',{})).filter(([k,v])=>isDraftKey(k)&&!['nav_squawk','nav_confirm','nav_mb'].includes(k)&&typeof v==='string')));
$('modeVFR').onclick=()=>setFlightMode('VFR');$('modeIFR').onclick=()=>setFlightMode('IFR');$('copyResults').onclick=copyFour;
setType(Object.hasOwnProperty.call(types,get('type','GC'))?get('type','GC'):'GC')
airport(codes.includes(get('station','LTBD'))?get('station','LTBD'):'LTBD');setFlightMode(flightMode)
setInterval(()=>{refresh();if($('destination').value)loadArrival()},300000)
setInterval(()=>{if(arrivalReport&&!fresh(arrivalReport))drawArrival()},30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('destination').value){drawArrival();loadArrival()}})
setInterval(()=>{if(report&&!fresh(report))applyWeather()},30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){applyWeather();refresh()}})

