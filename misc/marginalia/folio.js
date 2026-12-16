'use strict';
(() => {
const el=(tag,cls='',label='')=>{
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  node.textContent=label;
  return node;
};
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const TAU = Math.PI*2, {sin,cos,sqrt,min,max,round,pow,abs} = Math;
const clamp = (x,a,b) => max(a,min(b,x));
const mix = (a,b,t) => a+(b-a)*t;
const sum = a => a.reduce((s,x)=>s+x,0);
const fmt = x => x.toLocaleString('en-US');
const pad = n => String(n).padStart(2,'0');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const folioRoot = $('#folio');
const runningHead = $('.folio-head');
const readingTop = () => $('#navbar').offsetHeight + runningHead.offsetHeight;
const recordNode = $('#records');
const source = recordNode ? JSON.parse(recordNode.textContent) : null;

// Keep the same nodes, draft, and chapter selections in both editions.
let english = document.documentElement.lang === 'en';
const tr = (zh, en) => english ? en : zh;
const countOf = (n, unit) => fmt(n) + ' ' + unit + (n === 1 ? '' : 's');
const monthName = m => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1];
const labels = [];
for (const node of $$('[data-en], [data-en-label], [data-en-title]')) {
  if (node.hasAttribute('data-en')) {
    // A vertical bar separates the runs of text around inline figures and line breaks.
    const words = node.dataset.en.split('|');
    const runs = Array.from(node.childNodes).filter(n => n.nodeType === 3 && n.data.trim());
    runs.forEach((run, i) => labels.push([run, run.data, words[i]]));
  }
  for (const [attr, name] of [['aria-label','enLabel'], ['title','enTitle']]) {
    if (node.hasAttribute(attr)) labels.push([node.getAttributeNode(attr), node.getAttribute(attr), node.dataset[name]]);
  }
}
function translatePage() {
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  document.title = tr('改稿这一年', 'A Year of Revisions') + ' · Marginalia 2026';
  $('meta[name=description]').content = tr('有两回，页边只写了“太长了”。把一年的批注排在一起，正好 103 页。','Twice, all I wrote in the margin was “Too long.” My notes for the year fill exactly 103 pages.');
  for (const [node, zh, en] of labels) node.nodeValue = tr(zh, en);
  $('.folio-head .brand').search = english ? '?lang=en' : '';
  $('#language').lang = tr('en', 'zh-CN');
  $('#language').textContent = tr('English', '中文');
}
translatePage();

function randomSeed(n) {
  return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0; return n/4294967296};
}
function surface(w,h=w) {
  const el=document.createElement('canvas');
  el.width=w; el.height=h;
  return el;
}
function fitCanvas(el,w=el.clientWidth,h=el.clientHeight) {
  const ratio=min(2,devicePixelRatio||1,3200/max(w,h));
  el.width=round(w*ratio); el.height=round(h*ratio);
  const ctx=el.getContext('2d');
  ctx.scale(ratio,ratio);
  return ctx;
}
function dot(ctx,x,y,r,c) {
  ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
}
function line(ctx,a,b,c,width=1) {
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
}
function strokes(ctx,path,c,width) {
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke(path);
}
const press=$('#machine');
const fan=$('#fan');
for(let i=-7;i<=7;i++){
  const ray=document.createElementNS('http://www.w3.org/2000/svg','path');
  ray.setAttribute('d','M500 377 V472');
  ray.setAttribute('transform','rotate('+(i*10.5)+' 500 354)');
  fan.append(ray);
}

const keyButtons=new Map();
const symbols=['!','@','#','$','%','^','&','*','(',')','_','+',':','"','<','>','?'];
const keyRows=[
  ['1','2','3','4','5','6','7','8','9','0','-','=','Backspace'],
  ['Q','W','E','R','T','Y','U','I','O','P','[',']'],
  ['Caps','A','S','D','F','G','H','J','K','L',';',"'",'Enter'],
  ['Shift','Z','X','C','V','B','N','M',',','.','/','Shift'],
  [' ']
];
const altSymbols=Object.fromEntries([...("1234567890-=;'"+',./')].map((ch,i)=>[ch,symbols[i]]));
altSymbols['[']='{';altSymbols[']']='}';
function makeKeys(){
  const parts=$('#keys');
  keyRows.forEach((keys,row)=>{
    const step=53.5;
    const width=row===4?324:step-16;
    const height=row===4?36:width;
    keys.forEach((ch,i)=>{
      const btn=document.createElement('button');
      btn.style.setProperty('--arrival',(i*15+row*40)+'ms');
      btn.type='button';btn.className='cap';btn.tabIndex=-1;
      const legend=document.createElement('span');

      if(ch==='Enter'||ch==='Backspace'){
        legend.textContent=ch==='Enter'?'↵':'⌫';
        if(ch==='Enter')btn.classList.add('enter');
      }else if(ch===' ')btn.classList.add('space');
      else {
        legend.textContent=ch;
        if(ch==='Shift'||ch==='Caps'){btn.classList.add('long');btn.setAttribute('aria-pressed','false')}
      }
      btn.append(legend);
      const x=500+(i-(keys.length-1)/2)*step;
      btn.spoke=clamp(round((500-x)/46)+7,0,14);
      const y=[534,595,656,717,791][row];
      Object.assign(btn.style,{left:(x-width/2)/10+'%',top:(y-height/2)/9+'%',width:width/10+'%',height:height/9+'%'});
      btn.onpointerdown=e=>e.preventDefault();
      btn.onclick=()=>pressKey(ch);
      if(!keyButtons.has(ch))keyButtons.set(ch,[]);
      keyButtons.get(ch).push(btn);parts.append(btn);
    });
  });
}
function translateKeyboard(){
  const names={Enter:tr('回车','Enter'),Backspace:tr('退格','Backspace'),' ':tr('空格','Space')};
  for(const [ch,buttons] of keyButtons)
    for(const key of buttons)key.setAttribute('aria-label',names[ch]||ch);
}
makeKeys();
translateKeyboard();
press.classList.add("mounting");
setTimeout(()=>press.classList.remove("mounting"),850);
const hammer=$('.typebar'),arm=$('#typeArm'),slug=$('#slug'),guide=$('#ribbonGuide');
const grooves=$$('.groove'),handle=$('#handle'),stock=$('.stock');
const pitch=13,lineStep=38,bellColumn=26;
for(let slot=0;slot<=32;slot++){
  const tick=document.createElementNS('http://www.w3.org/2000/svg','path');
  tick.setAttribute('d','M'+(292+pitch*slot)+' 297v'+(slot%4?6:13));
  tick.setAttribute('opacity',slot%4?'.44':'.85');
  if(slot===0||slot===bellColumn){
    tick.setAttribute('stroke','#ed4c2f');tick.setAttribute('stroke-width','5');
  }
  $('#pitchScale').append(tick);
}
function punch(ch){
  let key=ch==='\n'?'Enter':['Enter','Backspace','Shift','Caps'].includes(ch)?ch:ch.toUpperCase();
  if(!keyButtons.has(key))key=Object.keys(altSymbols).find(k=>altSymbols[k]===ch)||'ASDFGHJKLQWERTYUIOP'[ch.codePointAt(0)%19];
  for(const btn of keyButtons.get(key)||[]){
    clearTimeout(btn.lift);btn.classList.add('downKey');
    btn.lift=setTimeout(()=>btn.classList.remove('downKey'),key==='Enter'?128:70);
  }
  if(key!=='Enter')strikeSound([' ','Shift','Caps'].includes(key)?'space':key==='Backspace'?'back':'type');
  return keyButtons.get(key)?.[0]?.spoke??7;
}

// The selected arm pivots at the end of its own spoke. Its head always meets the same guide.
function liftArm(spoke,amount,red){
  const ray=fan.children[spoke];
  if(amount<=0){
    ray.removeAttribute('visibility');
    hammer.setAttribute('visibility','hidden');
    guide.setAttribute('visibility','hidden');
    return;
  }
  const a=(spoke-7)*10.5*Math.PI/180;
  const dx=-sin(a),dy=cos(a);
  const x=500+dx*(1-amount)*(24+amount*105),y=mix(354+dy*24,240,amount);
  ray.setAttribute('visibility','hidden');
  arm.setAttribute('d','M'+(500+dx*118)+' '+(354+dy*118)+'L'+x+' '+y);
  slug.setAttribute('transform','translate('+x+' '+y+') rotate('+(dx*48*(1-amount))+')');
  slug.setAttribute('fill',red?inks.black:'#ed4c2f');
  hammer.setAttribute('visibility','visible');
  $('#tape').setAttribute('fill',red?inks.red:inks.black);
  guide.setAttribute('visibility',amount>.32?'visible':'hidden');
  guide.setAttribute('transform','translate(0 '+(-44*clamp((amount-.32)/.56,0,1))+')');
}

// Short contact transients, a resonating frame and a spring release. No music or audio files.
const sound=$('#sound');
let audible=true,audio,master;
const rate=32000;
function mechanical(kind,variation=0){
  const duration=kind==='bell'?1.26:kind==='return'?.53:kind==='paper'?.68:.215;
  const data=new Float32Array(Math.ceil(duration*rate)),rng=randomSeed(518+variation*93+kind.charCodeAt(0));
  function hit(at,power,pitch,loss,air){
    const first=round(at*rate);
    const f=pitch*(.965+.07*rng());
    let memory=0,slow=0;
    for(let i=first;i<data.length&&i<first+rate*8/loss;i++){
      const t=(i-first)/rate;
      const x=rng()*2-1,noise=x-memory;
      memory+=.68*noise;slow+=.37*(memory-slow);
      const env=Math.exp(-t*loss)*min(1,t*3400);
      const angle=TAU*f*t;
      const body=.43*sin(angle)+.28*sin(angle*1.683)+.15*sin(angle*3.174)+.12*sin(angle*5.36);
      data[i]+=power*env*(body*.62+air*(.47*noise+.83*memory+.65*slow));
    }
  }
  if(kind==='bell'){
    for(const [f,a,decay] of [[1786,.070,4.5],[1803,.039,5.9],[2891,.028,7.2],[4597,.021,12.2],[5830,.008,16]]){
      for(let i=0;i<data.length;i++){
        const t=i/rate;
        data[i]+=Math.exp(-t*decay)*min(t*2100,1)*a*sin(TAU*f*t);
      }
    }
    hit(0,.091,845,202,.85);
  }else if(kind==='tooth'){
    hit(0,.093,615,158,1.08);
    hit(.008,.055,182,71,.57);
  }else if(kind==='return'){
    // Take up the lever, index one line, travel across the rack, meet the stop.
    const span=.078+variation*.022,teeth=variation*2;
    hit(0,.25,203,62,.69);hit(.025,.13,776,112,1);
    hit(.065,.14,502,92,.88);hit(.095,.105,380,89,.94);
    for(let i=0;i<teeth;i++){
      const t=(i+.5)/teeth;
      hit(.082+span*Math.acos(1-2*t)/Math.PI,.053+.034*rng(),710-280*t,178,.93);
    }
    hit(.082+span,teeth?.33:.14,183,44,.68);
    hit(.093+span,.127,806,118,.86);
    hit(.159+span,.089,442,89,.78);
  }else if(kind==='rustle'){
    let fibre=0;
    for(let i=0;i<data.length;i++){
      const t=i/data.length,noise=rng()*2-1;
      fibre+=.28*(noise-fibre);
      data[i]=(.093*fibre+.014*noise)*sin(Math.PI*t)*(.68+.32*cos(t*11));
    }
    hit(.08,.04,385,130,.92);
  }else if(kind==='paper'){
    const n=17,span=.48;
    let y=0;
    for(let i=0;i<rate*span;i++){
      const t=i/(rate*span);
      y+=(rng()*2-1-y)*.4;
      data[i]+=.11*y*sin(t*Math.PI);
    }
    hit(0,.26,197,59,.8);
    for(let i=0;i<n;i++){
      const t=i/n;
      hit(.014+span*(t*.67+t*t*.33),.075+.069*rng(),850-420*t,157,.98);
    }
    hit(span+.015,.31,236,60,.7);hit(span+.037,.16,748,112,1.2);
  }else{
    const letter=kind==='type',space=kind==='space',lag=letter?.036+.004*rng():.013+.006*rng();
    hit(0,letter?.142:.197,space?214:411+21*variation,151,1.13);
    hit(.004,.122,175,59,.45);
    hit(lag,letter?.34:.21,letter?763+variation*18:space?187:393,letter?120:72,1.05);
    hit(lag+.0028,.172,space?142:259,51,.62);
    if(letter)hit(lag+.006,.081,1736+variation*15,52,.48);
    hit(lag+.023,.124,space?495:1116,165,1.2);
    hit(lag+.048+.011*rng(),.082,632,86,1.12);
  }
  for(let i=0;i<data.length;i++){
    if(i>561)data[i]+=.121*data[i-562];
    if(i>1108)data[i]+=.072*data[i-1109];
    data[i]=.78*Math.tanh(data[i]*1.12)*min(1,(data.length-i)/310);
  }
  return data;
}
const samples=new Map();
let variant=0;
function readyAudio(){
  if(!audible||!window.AudioContext)return;
  if(!audio){
    audio=new AudioContext();
    master=audio.createGain();master.gain.value=.72;
    master.connect(audio.destination);
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function strikeSound(kind,travelBand=0,elapsed=0){
  if(!audible)return;
  readyAudio();if(!audio)return;
  const variation=kind==='type'?(variant++%9):travelBand;
  const key=kind+variation;
  if(!samples.has(key)){
    const raw=mechanical(kind,variation);
    const buffer=audio.createBuffer(1,raw.length,rate);
    buffer.copyToChannel(raw,0);samples.set(key,buffer);
  }
  const src=audio.createBufferSource();
  src.buffer=samples.get(key);src.playbackRate.value=kind==='type'?1+(variation-4)*.013:1;
  src.connect(master);src.start(0,elapsed/1000);
}
const soundLabel=()=>audible?tr('键音 · 开','Sound on'):tr('键音 · 关','Sound off');
const ribbonLabel=()=>inkRed?tr('红色带','Red ink'):tr('黑色带','Black ink');
sound.onclick=()=>{
  audible=!audible;
  sound.setAttribute('aria-pressed',audible);
  $('#soundText').textContent=soundLabel();
  if(master)master.gain.setTargetAtTime(audible?.72:0,audio.currentTime,.006);
  if(audible)strikeSound('type');
};

const draft=$('#draft'), impression=$('#sheet'),carriage=$('.carriage');
const notes=(source?.notes || []).filter(n=>n[1]>0).map(([date,n,qs],i)=>{
  const bangs=source.trail.bangs[i+1]||[];
  const cells=Array.from({length:n},(_,j)=>qs.includes(j)?'?':bangs.includes(j)?'!':'·').join('');
  return {date,n,qs,bangs,i,cells};
});
const bookmarks=source?{first:notes[0],last:notes.at(-1),longest:notes.reduce((a,b)=>a.n>=b.n?a:b),questions:notes.reduce((a,b)=>a.qs.length>=b.qs.length?a:b)}:{};
const letter=()=>source?source.letter[+english]:tr('致明年的我，','Dear future me,');

const inks={black:'#1f211e',red:'#cb351e'};
const personal=$('#write'),auto=$('#auto'),printed=$('#printed'),confirmPaper=$('#confirmPaper');
const intro=$('#type');
const stateText=$('#typedState');
const cover=$('#coverCopy'),coverLines=[...cover.childNodes],resume=$('#resume');
const liveRow=el('span','liveRow');
liveRow.setAttribute('aria-hidden','true');
for(let i=0;i<32;i++)liveRow.append(el('i'));
let letterChars=Array.from(letter()),article=null;
let mode='intro',running=false,cursor=0,autoset=[],task,inkRed=false,shift=false,caps=false,composing=false;
let lastValue='',redFlags=[];
let customChars=[],caret=0;
draft.maxLength=8192;
const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
function characters(s){
  if(!graphemes)return Array.from(s,(c,i)=>({c,red:redFlags[i]}));
  return Array.from(graphemes.segment(s),g=>({c:g.segment,red:redFlags[g.index]}));
}
// One time base for the key, impression, escapement and return. The animation
// only runs while the mechanism is in motion. A new input seats the last stroke.
let settleMotion;
function runMotion(duration,pose,done){
  if(reduce.matches){pose(1);done?.(false);return}
  const start=performance.now();
  let frame;
  function finish(interrupted){
    cancelAnimationFrame(frame);
    settleMotion=null;
    pose(1);
    done?.(interrupted);
  }
  function tick(now){
    const t=max(0,(now-start)/duration);
    if(t>=1){finish(false);return}
    pose(t);
    frame=requestAnimationFrame(tick);
  }
  settleMotion=()=>finish(true);
  tick(start);
}
const travel=t=>(1-cos(Math.PI*clamp(t,0,1)))/2;
const atColumn=x=>(16-x)*pitch;
function setCarriage(x){
  carriage.style.transform='translateX('+x/10+'%)';
}
function setFeed(top,scroll,row){
  stock.style.transform='translateY('+top/2.7+'%)';
  impression.style.transform='translateY('+scroll/2.7+'%)';
  const phase=((row+.5)%2-1)*Math.PI/2;
  for(const g of grooves){
    g.setAttribute('transform','translate(0 '+(-30*sin(phase))+')');
    g.setAttribute('stroke-opacity',String(.82*cos(phase)));
  }
}
function returnTiming(from,to){
  const band=round(abs(to.x-from.x)/(4*pitch));
  return {from,to,band,stop:160+22*band};
}
function returnPose({from,to,stop},ms,reverse=false){
  const roll=reverse?travel(ms/160):travel((ms-29)/110);
  const shift=reverse?roll:travel((ms-82)/(stop-82));
  const angle=reverse?0:19*travel(ms/82)*(1-travel((ms-stop+10)/104));
  handle.setAttribute('transform','rotate('+angle+' 181 308)');
  setCarriage(mix(from.x,to.x,shift));
  // Once the paper fills the window, the text keeps travelling up one line at a time.
  setFeed(mix(from.top,to.top,roll),roll*((reverse?lineStep:-lineStep)+from.top-to.top),mix(from.row,to.row,roll));
}
function returnCarriage(from,to,reverse,done){
  const timing=returnTiming(from,to);
  const start=handOff,duration=(reverse?160:timing.stop+94)-start;
  if(reverse)punch('Backspace');
  else{
    if(!start)punch('Enter');
    strikeSound('return',timing.band,start);
  }
  runMotion(duration,t=>returnPose(timing,start+t*duration,reverse),skipped=>{
    setFeed(to.top,0,to.row);
    done(skipped);
  });
  return duration;
}
function typeStroke(ch,from,hit,to,red,paint,bell){
  const spoke=punch(ch);
  const print=ch!==' '&&ch!=='Backspace'&&ch!=='\t';
  let stamped=false;
  runMotion(print?108:82,t=>{
    const down=print?min(travel(t/.35),1-travel((t-.44)/.52)):0;
    if(print)liftArm(spoke,!stamped&&t>=.35&&t<.55?1:down,red);
    if(!stamped&&t>=(print?.35:0)){stamped=true;paint()}
    const slide=clamp(print?(t-.55)/.45:t,0,1);
    const start=mix(from,hit,travel(t/.31));
    const step=slide<.82?1.035*travel(slide/.82):1.035-.035*travel((slide-.82)/.18);
    setCarriage(mix(start,to,step));
  },()=>{if(bell)strikeSound('bell')});
}
const accentInk=/[0-9?？!！]/;
const statistics=text=>Array.from(text,c=>({c,red:accentInk.test(c)}));

// A small swatch of uncoated paper for the platen, the loose sheet and the saved image.
const paperSwatch=surface(384),fibres=paperSwatch.getContext('2d');
{
  const rng=randomSeed(1206),pixels=fibres.createImageData(384,384);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=(rng()+rng()-1)*10;
    pixels.data[i]=251+n;pixels.data[i+1]=249+n;pixels.data[i+2]=240+n;pixels.data[i+3]=255;
  }
  fibres.putImageData(pixels,0,0);
  for(let i=0;i<1250;i++){
    const x=rng()*384,y=rng()*384;
    line(fibres,[x,y],[x+rng()*9-4,y+rng()*5-2],i%3?'#a37b4312':'#ffffffaa',.4+rng()*.6);
  }
}
function paperBase(c,h){
  c.fillStyle=c.createPattern(paperSwatch,'repeat');c.fillRect(0,0,552,h);
  const light=c.createLinearGradient(0,h,552,0);
  light.addColorStop(0,'#cda77013');light.addColorStop(.42,'#ffffff14');light.addColorStop(.8,'#fffeef1f');light.addColorStop(1,'#b6915d0d');
  c.fillStyle=light;c.fillRect(0,0,552,h);
  if(h<600)return;

  // A single sheet of warm, uncoated stock. Only the edges catch the light.
  c.fillStyle='#fffdf652';c.fillRect(0,0,552,h);
  const edge=c.createLinearGradient(0,0,552,0);
  edge.addColorStop(0,'#7c60301d');edge.addColorStop(.015,'#ffeeb900');
  edge.addColorStop(.97,'#80602d00');edge.addColorStop(1,'#63441910');
  c.fillStyle=edge;c.fillRect(0,0,552,h);
  c.strokeStyle='#5a432418';c.lineWidth=.8;c.strokeRect(.4,.4,551.2,h-.8);
}
const canvasBg=surface(1104,540),pagePaint=canvasBg.getContext('2d');
pagePaint.scale(2,2);paperBase(pagePaint,270);
impression.width=1104;impression.height=540;

const cellWidth=ch=>ch==='\t'?4:ch!=='·'&&/[^\x00-\x7F]/.test(ch)?2:1;
function formatText(entries,point=entries.length){
  const lines=[[]];let x=0,y=0,mark={x:0,y:0};
  for(const [i,entry] of entries.entries()){
    const char=entry.c,isBreak=char==='\n';
    const width=cellWidth(char);
    if(!isBreak&&x+width>32){y++;x=0;lines.push([])}
    if(i===point)mark={x,y};
    if(isBreak){y++;x=0;lines.push([])}
    else{lines[y].push({...entry,x,width,i});x+=width}
  }
  if(point>=entries.length)mark={x,y};
  return {lines,mark}
}
function compose(){
  if(mode==='draft')return formatText(customChars,caret);
  if(mode==='intro')return formatText(statistics(letter()));
  return formatText(autoset)
}
function imprint(c,row,start,baseline,advance,scale=1){
  c.save();c.translate(start,baseline);c.scale(scale,scale);
  c.textBaseline='alphabetic';c.textAlign='center';
  for(const a of row){
    if(a.c==='\t'||a.c===' ')continue;
    const rand=randomSeed(a.i*2749+901);
    const x=(a.x+a.width/2)*advance;
    c.save();c.translate(x+(rand()-.5)*.64,rand()-.5);
    c.rotate((rand()-.5)*.023);
    c.fillStyle=a.red?inks.red:inks.black;
    c.font=a.width===1?'bold 22px "Courier New", monospace':'600 24px "Songti SC", "Noto Serif CJK SC", SimSun, serif';
    c.globalAlpha=.84+rand()*.15;c.fillText(a.c,0,0,a.width*advance);
    c.globalAlpha=.21;c.fillText(a.c,.47,.3,a.width*advance);c.restore();
  }
  if(row.at(-1)?.lastLine){
    c.strokeStyle=inks.red;c.lineWidth=1.6;
    c.strokeRect((row.length+.05)*advance,-16,advance*.9,19);
  }
  c.restore()
}
let phraseTask;
let carriagePos={mode:'intro',x:0,col:0,row:0,top:0};
function paintPage(lines,pos,omit){
  const c=impression.getContext('2d');
  c.setTransform(1,0,0,1,0,0);c.drawImage(canvasBg,0,0);c.scale(2,2);
  if(pos.mode==='intro')return;
  if(pos.mode==='letter'&&(article===bookmarks.first||article===bookmarks.last)){
    const row=lines[0];
    liveRow.classList.toggle('closing',row.length===31);
    for(let i=0;i<32;i++){
      const cell=liveRow.children[i],ch=row[i]?.c;
      cell.classList.toggle('dot',ch==='·');
      cell.textContent=ch==='?'?ch:'';
    }
  }
  const lead=224-pos.row*lineStep-pos.top;
  if(lead>99){c.save();c.translate(0,lead-152);letterhead(c);c.restore()}
  for(let j=max(0,pos.row-6);j<=pos.row;j++){
    const row=lines[j];
    imprint(c,omit&&j===pos.row?row.filter(a=>a!==omit):row,68,lead+j*lineStep,pitch);
  }
}
function renderInk(action='',layout=compose()){
  if(grip){returnPose(grip,0);grip=null}
  clearTimeout(phraseTask);phraseTask=null;
  const {lines,mark}=layout,from=carriagePos;
  const entry=lines[mark.y].find(a=>a.x+a.width===mark.x);
  const next=mode==='letter'?letterChars[cursor]:null;
  const width=next&&next!=='\n'?cellWidth(next):min(entry?.width||1,2);
  const introPage=mode==='intro',stationary=introPage||reduce.matches;
  const column=atColumn(mark.x+width/2);
  const to={mode,col:mark.x,row:mark.y,x:stationary?0:column,top:stationary?0:max(0,2-mark.y)*lineStep};
  $('#indexMark').setAttribute('transform','translate('+(to.x-column)+' 0)');
  const paint=()=>paintPage(lines,to);
  if(!action&&settleMotion&&from.mode===mode&&from.row===to.row&&from.col===to.col)return 0;
  settleMotion?.();
  carriagePos=to;
  if(mode==='draft'){
    stateText.hidden=false;
    stateText.textContent=tr('试打纸　·　'+customChars.length+' 个字符　·　第 '+(mark.y+1)+' 行','Draft · '+countOf(customChars.length,'character')+' · Line '+(mark.y+1));
  }
  if(!action){
    paint();
    if(from.x===to.x&&from.top===to.top){setFeed(to.top,0,to.row);return 0}
    const loading=from.mode!==mode||mode==='letter';
    runMotion(loading?334:104,t=>{
      setCarriage(mix(from.x,to.x,travel(t)));
      setFeed(mix(from.top,to.top,travel(t*1.45)),0,to.row);
    },paint);
    return 0;
  }
  const reverse=action==='Backspace';
  const feed=to.row!==from.row||action==='Enter';
  const wrapped=feed&&!reverse&&action!=='Enter'&&entry;
  const hit=!stationary&&entry&&!reverse?atColumn(entry.x+entry.width/2):from.x;
  const ending=mode==='letter'&&article===bookmarks.last;
  const bell=ending?cursor===letterChars.length:!reverse&&to.col>=bellColumn&&(feed||from.col<bellColumn);
  if(feed){
    const target=wrapped?{...to,x:hit}:to;
    return returnCarriage(from,target,reverse,skipped=>{
      if(!wrapped||skipped){paint();return}
      paintPage(lines,to,entry);
      typeStroke(action,hit,hit,to.x,entry.red,paint,bell);
    });
  }
  typeStroke(action,from.x,hit,to.x,entry?.red,paint,bell);
  return 0;
}
function modeUI(){
  const writing=mode==='draft';
  const done=mode==='letter'&&cursor===letterChars.length&&!running;
  const finished=done&&(!article||article===bookmarks.last);
  const journal=article?.journal;
  const paused=mode==='letter'&&cursor>0&&cursor<letterChars.length;
  if(article===bookmarks.first)cover.replaceChildren(tr('1 月 4 日，论文的第一页。','January 4, page one of a paper.'),liveRow);
  else if(article===bookmarks.last)cover.replaceChildren(tr('11 月 18 日，审稿回复的第一页。','November 18, page one of a rebuttal.'),liveRow);
  else if(journal)cover.replaceChildren(article.date+tr('，',', ')+journal.week+tr('。','.'),el('br'),
    tr('这天留下 '+journal.n+' 笔批注，写了 '+fmt(journal.chars)+' 个字符。',countOf(journal.n,'mark')+', '+countOf(journal.chars,'character')+'.'));
  else if(article?.short){
    const hits=source.editor.quotes[article.cells].hits;
    cover.replaceChildren('“'+article.cells+'”',el('br'),tr('这几个字，出现在 '+hits+' 条批注里。',countOf(hits,'note')+' contain this phrase.'));
  }else if(article){
    const page=1+Math.floor(article.firstRow/28);
    cover.replaceChildren(tr('翻到第 '+page+' 页。','Turn to page '+page+'.'),el('br'),
      tr('这一条写了 '+fmt(article.n)+' 个字符'+(article.qs.length?'，用了 '+article.qs.length+' 个问号':'')+'。',
        countOf(article.n,'character')+(article.qs.length?', '+countOf(article.qs.length,'question mark'):'')+'.'));
  }else if(mode==='letter')cover.replaceChildren(tr('从一月的第一个问号，','From the first question mark in January'),el('br'),
    done?tr('到十一月的最后一道删除线。','to the last strikeout in November.'):tr('一路读到十一月。','all the way to November.'));
  else if(writing)cover.replaceChildren(tr('批注写在页边。','The notes went in the margins.'),el('br'),tr('这一页，留给还没写下的话。','This page is for the words still unwritten.'));
  else cover.replaceChildren(...coverLines);
  intro.classList.toggle('inUse',mode!=='intro');
  intro.classList.toggle('redInk',inkRed);
  intro.classList.toggle('typing',writing);
  personal.querySelector('span').textContent=writing?tr('继续输入','Keep typing'):customChars.length?tr('回到草稿','Resume draft'):finished?tr('留一句给明年','Write to next year'):tr('试打几行','Try typing');
  $('#resetPaper').hidden=!writing;
  $('#backLetter').hidden=mode==='intro';
  $('#againDay').hidden=mode!=='letter'||!!article&&!journal;
  $('#againDay').textContent=journal?tr('再抽一天','Pick another'):tr('抽一天','Pick a day');
  $('#switchInk').hidden=!writing;
  $('#pull span').textContent=journal?tr('取下日签','Take the slip'):tr('取下纸页','Take the sheet');
  const typeYear=tr('敲出这一年','Type the year');
  auto.querySelector('span').textContent=running?tr('暂停','Pause'):paused?tr('接着打','Resume'):
    mode!=='letter'||finished&&article?typeYear:journal?tr('重打日签','Retype this day'):article?tr('重打批注','Retype note'):tr('从头再打','Start again');
  auto.querySelector('use').setAttribute('href',running?'#pause':'#play');
  stateText.hidden=mode==='intro'||(!article&&!writing);
  if(article===bookmarks.first)stateText.textContent='20:59:50 · '+tr('今年的第一个问号。','The year’s first question mark.');
  else if(article===bookmarks.last)stateText.textContent=done?tr('写了 31 个字符，行尾还空一格。','31 characters. One empty cell at the end.'):tr('最后一条文字批注　·　31 个字符','Last written note · 31 characters');
  else if(journal)stateText.textContent=tr('批注日签　','Day ')+pad(journal.index)+' / '+journal.total;
  else if(article)stateText.textContent=(article.short?'':tr('匿名回放 · ','Anonymous · '))+article.date+' · '+tr(fmt(article.n)+' 个字符',countOf(article.n,'character'));
  sound.classList.toggle('sing',running);
}

function restPress(){
  if(phraseTask)renderInk();
  if(document.activeElement===draft && intro.getBoundingClientRect().bottom<readingTop()+50)draft.blur();
  clearTimeout(task);
  if(!running)return;
  running=false;
  modeUI();
}
// Leave room for the carriage to travel, and for the last word of a phrase to land.
function keyDelay(ch,short=false){
  if(ch==='\n')return 475+Math.random()*100;
  if(/[。？！：.?!:]/.test(ch))return 440+Math.random()*100;
  if(/[，、]/.test(ch))return 285+Math.random()*90;
  if(short)return 230+Math.random()*85;
  if(/[ -~]/.test(ch))return 94+Math.random()*53;
  return 148+Math.random()*79;
}
function nextLetter(){
  if(!running)return;
  if(cursor>=letterChars.length){restPress();if(carriagePos.col<bellColumn)strikeSound('bell');return}
  const ch=letterChars[cursor++];
  const lastLine=cursor===letterChars.length&&article===bookmarks.last;
  autoset.push({c:ch,lastLine,red:article&&!article.journal?/[?？!！]/.test(ch):accentInk.test(ch)});
  const move=renderInk(ch==='\n'?'Enter':ch);
  const wait=ch==='·'?104:keyDelay(ch,article?.short);
  task=setTimeout(nextLetter,ch==='\n'?wait:move+max(108,wait));
}
function startLetter(){
  if(running){restPress();return}
  readyAudio();
  const fresh=mode!=='letter'||cursor>=letterChars.length;
  mode='letter';running=true;
  if(fresh){
    autoset=[];cursor=0;
    strikeSound('paper');
    renderInk();
  }
  modeUI();task=setTimeout(nextLetter,fresh?555:40)
}
auto.onclick=()=>{
  if(!running&&article===bookmarks.last&&cursor===letterChars.length)recreate(null);
  else startLetter();
};
let readingOffset=0,readingFocus;
function keepPlace(section){
  if(!section||section===intro)return;
  resume.href='#'+section.id;
  resume.querySelector('span').textContent=returnLabel(resume.hash);
  readingOffset=max(0,readingTop()-section.getBoundingClientRect().top);
  readingFocus=section.contains(document.activeElement)?document.activeElement:null;
  resume.hidden=false;
}
function returnLabel(hash){
  return tr('回到','Back to ')+$('#chapters a[href="'+hash+'"] span').textContent;
}
function recreate(item,section){
  keepPlace(section);
  restPress();article=item;
  letterChars=Array.from(item?item.cells:letter());
  cursor=0;autoset=[];mode='intro';
  intro.scrollIntoView({behavior:'instant'});
  startLetter();
  auto.focus({preventScroll:true});
}
resume.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();restPress();
  const section=$(resume.hash),rect=section.getBoundingClientRect(),top=readingTop();
  const offset=clamp(readingOffset,0,max(0,rect.height-innerHeight+top));
  window.scrollTo({top:scrollY+rect.top-top+offset,behavior:'instant'});
  (readingFocus?.isConnected?readingFocus:section).focus({preventScroll:true});
};
$('#backLetter').onclick=()=>{
  restPress();resume.hidden=true;article=null;letterChars=Array.from(letter());mode='intro';modeUI();renderInk();
  (source?auto:personal).focus({preventScroll:true});
};

function switchToDraft(focus=false){
  restPress();
  if(mode!=='draft'){
    article=null;letterChars=Array.from(letter());mode='draft';modeUI();renderInk();
  }
  if(focus){
    draft.focus({preventScroll:true});
    renderInk()
  }
}
personal.onclick=()=>{readyAudio();switchToDraft(true)};
function updateDraft(event){
  if(composing)return;
  const next=draft.value;
  if(next===lastValue){syncCaret();return}
  let s=0,b=0;
  while(s<next.length&&s<lastValue.length&&s<draft.selectionEnd&&next[s]===lastValue[s])s++;
  while(next.length-b>s&&lastValue.length-b>s&&next[next.length-b-1]===lastValue[lastValue.length-b-1])b++;
  const inserted=next.slice(s,next.length-b);
  redFlags=[...redFlags.slice(0,s),...Array(inserted.length).fill(inkRed),...redFlags.slice(lastValue.length-b)];
  lastValue=next;
  customChars=characters(next);
  caret=characters(next.slice(0,draft.selectionEnd)).length;
  const count=characters(inserted).length;
  const endOfDraft=caret===customChars.length;
  if(event?.type==='compositionend'&&endOfDraft&&count>1&&count<=12){
    let shown=caret-count;
    const advance=()=>{
      const ch=customChars[shown++].c;
      const move=renderInk(ch==='\n'?'Enter':ch,formatText(customChars.slice(0,shown)));
      if(shown<caret)phraseTask=setTimeout(advance,move+115);
    };
    advance();
    return;
  }
  const ch=count?customChars[caret-1]?.c:'Backspace';
  renderInk(ch==='\n'?'Enter':ch);
}
function syncCaret(){
  if(mode!=='draft'||composing)return;
  const end=characters(draft.value.slice(0,draft.selectionEnd)).length;
  if(end!==caret){caret=end;renderInk()}
}
draft.addEventListener('compositionstart',()=>{if(phraseTask)renderInk();composing=true});
draft.addEventListener('compositionupdate',e=>{
  $('#composition').textContent=e.data;$('#composition').hidden=!e.data;
});
draft.addEventListener('compositionend',e=>{
  composing=false;$('#composition').textContent='';$('#composition').hidden=true;
  updateDraft(e);
});
draft.onfocus=()=>switchToDraft(false);
draft.onpointerdown=e=>{
  readyAudio();
  if(mode!=='draft')switchToDraft(false);
  e.preventDefault();draft.focus({preventScroll:true});
  draft.setSelectionRange(draft.value.length,draft.value.length);
  caret=customChars.length;renderInk()
};
draft.oninput=updateDraft;
draft.onkeydown=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
  readyAudio();
  if(e.key==='Shift'||e.key==='CapsLock')punch(e.key==='Shift'?'Shift':'Caps');
  if(e.key==='Escape')draft.blur();
};
draft.onkeyup=syncCaret;
draft.onblur=()=>{if(mode==='draft')renderInk()};
draft.onselect=syncCaret;
function setShift(){
  for(const [ch,btns] of keyButtons){
    for(const btn of btns){
      if(ch==='Caps'||ch==='Shift')btn.setAttribute('aria-pressed',ch==='Caps'?caps:shift);
      else if(altSymbols[ch])btn.querySelector('span').textContent=shift?altSymbols[ch]:ch;
    }
  }
}
function pressKey(ch){
  readyAudio();switchToDraft(!matchMedia('(pointer:coarse)').matches);
  if(composing)return;
  if(ch==='Shift'||ch==='Caps'){
    if(ch==='Shift')shift=!shift;else caps=!caps;
    punch(ch);setShift();return;
  }
  let start=draft.selectionStart,end=draft.selectionEnd;
  let add=ch;
  if(ch==='Backspace'){
    if(start===end&&start>0)start-=characters(draft.value.slice(0,start)).at(-1).c.length;
    add='';
    if(start===end){punch(ch);return}
  }else if(ch==='Enter')add='\n';
  else if(/^[A-Z]$/.test(ch))add=shift!==caps?ch:ch.toLowerCase();
  else if(shift&&altSymbols[ch])add=altSymbols[ch];
  if(draft.value.length+add.length-(end-start)>draft.maxLength)return;
  draft.setRangeText(add,start,end,'end');
  if(shift){shift=false;setShift()}
  updateDraft();
}
// In draft mode the handle can also be moved by hand. Keep text untouched
// until the line-feed detent is passed and the pointer is released.
const lever=$('#lever');
let grip=null,handOff=0,dragged=false;
lever.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  dragged=false;
  if(mode!=='draft'||reduce.matches||composing||draft.selectionStart!==draft.value.length||draft.value.length>=draft.maxLength)return;
  e.preventDefault();readyAudio();
  if(phraseTask)renderInk();
  settleMotion?.();
  const row=carriagePos.row+1;
  const next={row,x:atColumn(.5),top:max(0,2-row)*lineStep};
  grip={...returnTiming(carriagePos,next),id:e.pointerId,x:e.clientX,unit:press.getBoundingClientRect().width/1000,ms:0,tooth:-1};
  lever.setPointerCapture(e.pointerId);
};
lever.onpointermove=e=>{
  if(grip?.id!==e.pointerId)return;
  const dx=e.clientX-grip.x;
  if(!dragged&&abs(dx)<4)return;
  dragged=true;
  const d=max(0,dx/grip.unit),length=max(1,grip.to.x-grip.from.x);
  const inverse=x=>Math.acos(1-2*clamp(x,0,1))/Math.PI;
  grip.ms=d<49?82*inverse(d/49):82+(grip.stop-82)*inverse((d-49)/length);
  returnPose(grip,grip.ms);
  const tooth=Math.floor((d-32)/(2*pitch));
  if(tooth>grip.tooth&&tooth<=grip.band*2){strikeSound('tooth');grip.tooth=tooth}
};
function releaseLever(e){
  if(grip?.id!==e.pointerId)return;
  const last=grip;
  grip=null;
  if(!dragged)return;
  if(e.type==='pointerup'&&last.ms>=49){
    handOff=last.ms;
    pressKey('Enter');
    handOff=0;
  }else runMotion(114,t=>returnPose(last,(1-travel(t))*last.ms));
}
lever.onpointerup=lever.onpointercancel=lever.onlostpointercapture=releaseLever;
lever.onclick=e=>{if(!dragged||!e.detail)pressKey('Enter')};
function changeRibbon(){
  inkRed=!inkRed;intro.classList.toggle('redInk',inkRed);
  for(const el of [$('#ribbon'),$('#switchInk')])el.setAttribute('aria-pressed',inkRed);
  $('#switchInk span').textContent=ribbonLabel();
  strikeSound('back');
  if(mode==='draft')renderInk()
}
for(const el of [$('#ribbon'),$('#switchInk')]){
  el.onpointerdown=e=>e.preventDefault();
  el.onclick=changeRibbon
}
$('#resetPaper').onclick=()=>{if(customChars.length)confirmPaper.showModal();else draft.focus({preventScroll:true})};
$('#keep').onclick=()=>confirmPaper.close();
$('#replace').onclick=()=>{
  confirmPaper.close();draft.value='';lastValue='';redFlags=[];customChars=[];caret=0;
  strikeSound('paper');switchToDraft(true)
};
document.addEventListener('keydown',e=>{
  if((e.target!==document.body&&e.target!==intro)||e.ctrlKey||e.altKey||e.metaKey||$('dialog[open]')||intro.getBoundingClientRect().bottom<readingTop()+100)return;
  if(e.key.length===1&&e.key!==' '&&!e.repeat){readyAudio();switchToDraft(true)}
});
renderInk();
modeUI();

reduce.addEventListener('change',()=>{settleMotion?.();renderInk()});

let printLines=[],pageIndex=0;
const perSheet=22;

const printSerif='"Libertinus Serif",Baskerville,"Times New Roman","Songti SC",STSong,serif';
const printUI='"Poppins",-apple-system,"PingFang SC","Microsoft YaHei",sans-serif';
const printMono='"Courier New",monospace';
const questionPath=new Path2D($('.question path').getAttribute('d'));
const markInk=getComputedStyle($('.question')).fill;
function letterhead(c,day=false,t=1){
  c.save();
  c.globalAlpha=travel((t-.47)/.53);
  c.textBaseline='alphabetic';
  c.textAlign='left';c.fillStyle=inks.black;c.font='italic 36px '+printSerif;
  c.fillText('Marginalia',48,56);
  const start=65+c.measureText('Marginalia').width;
  c.textAlign='right';c.fillStyle=inks.black;
  c.font=day?'500 15px '+printUI:'italic 25px '+printSerif;
  const label=day?tr('2026  /  论文批注日签','2026  /  Daybook'):'2026';
  c.fillText(label,504,55);
  const end=488-c.measureText(label).width;
  const markX=(start+end)/2;
  line(c,[start,47],[markX-20,47],'#ad6a5594',.85);
  line(c,[markX+20,47],[end,47],'#ad6a5594',.85);
  c.globalAlpha=1;
  const scale=mix(1,.135,t);
  c.translate(mix(274,markX,t),mix(129,46,t));
  c.scale(scale,scale);c.translate(-274,-129);
  c.fillStyle=markInk;c.fill(questionPath);
  c.restore();
}

// Close the year with the actual 31 keystrokes and their one empty cell.
function closingLine(c){
  const row=bookmarks.last.cells,pitch=14;
  c.textAlign='center';c.font='bold 20px '+printSerif;
  for(let i=0;i<row.length;i++){
    const x=59+i*pitch;
    if(row[i]==='?'){c.fillStyle=inks.red;c.fillText('?',x,781)}
    else dot(c,x,776,1.55,'#4e463e');
  }
  c.strokeStyle=inks.red;c.lineWidth=1.15;
  c.strokeRect(59+row.length*pitch-5,767,10,17);
}
function printLetter(c,rows,count,t=1){
  const year=source&&!article&&mode!=='draft',front=mode==='intro';
  const lead=224-carriagePos.top-(carriagePos.row-pageIndex*perSheet)*lineStep;
  const step=year?(english?31.8:33.5):30.5;
  c.save();
  if(!front)c.translate(0,(lead-152)*(1-t));
  letterhead(c,false,front?t:1);
  c.restore();
  let y=year?113:103;
  for(const [i,row] of rows.entries()){
    // Follow each baseline from the moving carriage to its place on the letter.
    const origin=front?y+196:(lead+i*lineStep)*288/270;
    const baseline=mix(origin,y,t);
    if(row.length&&baseline>-20&&baseline<830){
      imprint(c,row,mix(68,year?52:61,t),baseline,mix(pitch,year?13.9:13.4,t));
    }
    y+=step*(year&&!row.length ? .59 : 1);
  }
  if(year){
    if(front||cursor===letterChars.length)closingLine(c);
  }else{
    c.fillStyle='#776959';c.font='15px '+printMono;c.textAlign='center';
    c.fillText(count>1?pad(pageIndex+1)+'  /  '+pad(count):'—  '+pad(pageIndex+1)+'  —',276,783);
  }
}

// Daily print on the same stationery, in a 3:4 format.
function printDay(c,d){
  const {black,red}=inks;
  function text(t,x,y,font,color=black,align='left'){
    c.textAlign=align;c.fillStyle=color;c.font=font;c.fillText(t,x,y);
  }
  letterhead(c,true);
  text(pad(d.m),41,192,'128px '+printSerif);
  dot(c,177,183,7.3,red);
  text(pad(d.day),195,192,'128px '+printSerif);
  text(tr('星期'+d.week[1],d.week),504,149,'24px '+printSerif,black,'right');
  text(pad(d.index)+'  /  '+d.total,504,191,'bold 17px '+printMono,red,'right');
  const note=observations[d.date][+english];
  const words=english?note.match(/\S+\s*/g):note.match(/(?:\d+(?:[.,:]\d+)*%?|.)[，。？！、]*\s*/gu);
  c.font='500 25px '+printSerif;
  function wrap(width){
    const rows=[''];
    for(const word of words){
      const i=rows.length-1;
      if(c.measureText(rows[i]+word).width>width)rows.push(word.trimStart());
      else rows[i]+=word;
    }
    return rows;
  }
  // Balance short entries without adding lines or stranding punctuation.
  const full=wrap(456);
  const compact=wrap(min(456,c.measureText(note).width/full.length+24));
  const rows=compact.length===full.length?compact:full;
  rows.forEach((row,i)=>text(row,48,305+(i-(rows.length-1)/2)*35,'500 25px '+printSerif));
  line(c,[48,394],[504,394],'#30291f44',.9);
  const values=[fmt(d.n),fmt(d.chars),fmt(d.q),(d.mm/1000).toFixed(2)];
  tr(['批注 / 条','文字 / 字符','问号 / 个','高亮 / 米'],['Marks','Characters','Questions','Highlight (m)']).forEach((name,i)=>{
    const x=[48,150,289,400][i];
    text(name,x,419,'14px '+printUI,'#5e574f');
    text(values[i],x,463,'40px '+printSerif,i?black:red);
  });
  text(tr('一天里的批注','Marks by hour'),48,535,'16px '+printUI);
  text(d.peak,504,535,'15px '+printUI,red,'right');
  const peak=max(...d.hours),tick=456/24;
  for(let h=0;h<=24;h++){
    const x=48+h*tick;
    if(h%6===0){
      line(c,[x,557],[x,638],'#29282231',.8);
      text(pad(h),x,660,'14px '+printMono,'#544f48',h===0?'left':h===24?'right':'center');
    }
    if(h===24)break;
    const n=d.hours[h],height=n?80*n/peak:1;
    c.fillStyle=n===peak?red:n?black:'#aaa99f';
    c.fillRect(x+2,638-height,tick-4,height);
  }
  text(tr(d.files+' 份文件，'+d.pages+' 页有批注',countOf(d.files,'file')+', '+countOf(d.pages,'page')),48,703,'15px '+printUI);
  text(tr('晚八点起 '+sum(d.hours.slice(20))+' 条',sum(d.hours.slice(20))+' after 8 pm'),504,703,'15px '+printUI,red,'right');
}
// Keep a full-resolution plate for export. Resample it to the screen so
// single horizontal strokes survive even on the smallest displays.
const snapshot=$('#snapshot'),printRaster=surface(1);
function displayPrint(){
  if(!printed.open)return;
  const width=round(snapshot.getBoundingClientRect().width*min(3,devicePixelRatio||1));
  snapshot.width=width;snapshot.height=round(width*printRaster.height/printRaster.width);
  const c=snapshot.getContext('2d');
  c.imageSmoothingQuality='high';
  c.drawImage(printRaster,0,0,snapshot.width,snapshot.height);
}
function drawPrint(){
  const canvas=printRaster,s=3;
  const journal=article?.journal;
  canvas.width=552*s;canvas.height=(journal?736:817)*s;
  const c=canvas.getContext('2d');
  c.scale(s,s);
  paperBase(c,canvas.height/s);
  const visible=printLines.slice(pageIndex*perSheet,(pageIndex+1)*perSheet);
  const count=journal?1:Math.ceil(printLines.length/perSheet);
  if(journal){
    printDay(c,journal);
    snapshot.ariaLabel=article.date+tr('，'+journal.n+' 条批注。',', '+countOf(journal.n,'mark')+'. ')+observations[journal.date][+english];
  }else{
    printLetter(c,visible,count);
    snapshot.ariaLabel=mode==='draft'?tr('草稿，第 '+(pageIndex+1)+' 页','Draft, page '+(pageIndex+1)):
      visible.map(row=>row.map(a=>a.c).join('')).join('\n')||tr('空白信纸','Blank sheet');
  }
  $('#sheetNo').textContent=(pageIndex+1)+' / '+count;
  for(const node of [$('#sheetNo'),$('#sheetPrev'),$('#sheetNext')])node.hidden=count<2;
  const prev=$('#sheetPrev'),next=$('#sheetNext'),active=document.activeElement;
  prev.disabled=pageIndex===0;
  next.disabled=pageIndex+1===count;
  if(active===prev&&prev.disabled)next.focus({preventScroll:true});
  if(active===next&&next.disabled)prev.focus({preventScroll:true});
  displayPrint();
  return visible;
}

// Keep a single leading edge from the platen to the reading position.
const peel=$('#peel'),preview=$('#printPreview'),loose=surface(1);
const leaveRoll=.32;
loose.id='paperFlight';loose.setAttribute('aria-hidden','true');
let slip=null,hand=null,paperFrame=0,suppressTap=false;
function prepareFlight(){
  const src=stock.getBoundingClientRect(),slit=$('#platen').getBoundingClientRect().top;
  const lift=clamp(min(src.width*.36,src.top*.57),40,116);
  Object.assign(slip,{src,slit,lift,dx:0,dy:0});
  if(printed.open)slip.dest=snapshot.getBoundingClientRect();
  if(reduce.matches)return;
  const ratio=min(devicePixelRatio||1,2,2600/max(innerWidth,innerHeight));
  loose.width=round(innerWidth*ratio);loose.height=round(innerHeight*ratio);
  slip.ctx=loose.getContext('2d');
  slip.ctx.scale(ratio,ratio);
  press.classList.add('emptySlot');
  if(printed.open){
    printed.classList.add('moving');printed.append(loose);
  }else document.body.append(loose);
}
function startPull(){
  const playing=running;
  restPress();settleMotion?.();
  const layout=compose();
  printLines=layout.lines;
  pageIndex=article?.journal?0:Math.floor(layout.mark.y/perSheet);
  printed.classList.toggle('slip',!!article?.journal);
  $('#fullTitle').textContent=article?.journal?tr('批注日签','Day slip'):mode==='draft'?tr('草稿','Draft'):
    article?article.short?tr('批注原话','Original phrase'):tr('批注 · ','Note · ')+article.date:tr('全年回顾','The year in review');
  const rows=drawPrint();
  const face=surface(1104,printRaster.height*2/3),c=face.getContext('2d');
  c.scale(2,2);
  paperBase(c,face.height/2);
  const grain=c.createPattern(face,'no-repeat');
  slip={face,grain,rows,playing,page:pageIndex,side:1,p:0,goal:0,dest:null};
  prepareFlight();
}

// As the stock feeds, the question becomes the printer's mark. The next
// lines are already on the sheet when they emerge above the roller.
function feedingPage(p){
  const t=travel(p/.54);
  if(t===1)return printRaster;
  const {face,grain,rows}=slip,c=face.getContext('2d');
  c.save();c.resetTransform();c.fillStyle=grain;c.fillRect(0,0,face.width,face.height);c.restore();
  if(!article?.journal&&pageIndex===slip.page){
    printLetter(c,rows,Math.ceil(printLines.length/perSheet),t);
  }else{
    c.drawImage(impression,0,0,552,288);
    c.globalAlpha=t;
    c.drawImage(printRaster,0,0,552,face.height/2);
    c.globalAlpha=1;
  }
  return face;
}

function paperPose(p){
  const s=slip,{ctx:c,src,slit,lift}=s,dest=s.dest||src;
  s.p=p;
  const feed=min(1,p/leaveRoll),fly=travel((p-leaveRoll)/.63);
  const float=sin(Math.PI*fly),held=feed*(1-fly);
  const lip=sin(Math.PI*clamp((p-leaveRoll)/.38,0,1));
  const drop=clamp(s.dy/130,0,1);
  const width=mix(src.width,dest.width,fly)*(1-.04*drop);
  const height=printRaster.height/3;
  const px=mix(src.left+src.width/2,dest.left+dest.width/2,fly)-width*.045*float;
  const rise=src.top-lift*feed;
  const top=mix(rise,dest.top,fly)+s.dy-lip*min(14,src.width*.04);
  const bottom=mix(slit,dest.top+dest.height*(1-.04*drop),travel((p-.39)/.56))+s.dy-lip*min(34,src.width*.12);
  const extent=mix((slit-rise)*552/src.width,height,travel((p-leaveRoll)/.29));
  const curl=clamp(1-(bottom-top)*552/(width*extent),0,.62);
  if(printed.open){
    printed.style.setProperty('--veil',travel((p-.09)/.7)*(1-.24*drop));
    printed.style.setProperty('--actions',travel((p-.76)/.21)*(1-travel(drop/.58)));
  }
  setFeed(carriagePos.top,0,carriagePos.row+2*feed);
  c.clearRect(0,0,innerWidth,innerHeight);
  // Cross sections contract towards the roller. Their tangents turn
  // independently, so the held corner leads and the trailing edge follows.
  const edges=[],n=clamp(round((bottom-top)/5),32,112);
  for(let i=0;i<=n;i++){
    const u=i/n,v=u+curl*u*(1-u),bow=sin(Math.PI*u);
    const angle=-s.side*(.09*held*(1-u)+.052*float)+s.dx*.0009+s.side*s.dy*.00032;
    const r=width*.5*(1+.038*bow*(held+float)-.13*curl*u*u);
    const x=px+s.dx*(1-u*held)+width*bow*(s.side*.017*held+.012*float);
    const y=mix(top,bottom,v);
    edges.push({x,y,dx:r*cos(angle),dy:r*sin(angle)});
  }
  const paper=new Path2D();
  for(const a of edges)paper.lineTo(a.x-a.dx,a.y-a.dy);
  for(let i=n;i>=0;i--){
    const a=edges[i];paper.lineTo(a.x+a.dx,a.y+a.dy);
  }
  paper.closePath();
  c.save();
  if(p<=leaveRoll){c.beginPath();c.rect(0,0,innerWidth,slit);c.clip()}
  c.shadowColor='rgba(26,20,12,'+(.16+.19*fly)+')';
  c.shadowBlur=6+fly*36+float*14;c.shadowOffsetY=3+fly*12+float*14;
  c.fillStyle='#fbf9f2';c.fill(paper);c.shadowColor='transparent';c.clip(paper);
  const image=feedingPage(p),unit=extent*image.width/552/n;
  for(let i=0;i<n;i++){
    const a=edges[i],b=edges[i+1],dx=(a.dx+b.dx)/2,dy=(a.dy+b.dy)/2;
    const bleed=(.75+abs(b.dy-a.dy)*.55)/max(1,b.y-a.y);
    c.save();
    c.transform(2*dx,2*dy,b.x-a.x,b.y-a.y,a.x-dx,a.y-dy);
    c.drawImage(image,0,(i-bleed)*unit,image.width,(1+2*bleed)*unit,0,-bleed,1,1+2*bleed);
    c.restore();
  }
  const wash=c.createLinearGradient(0,top,0,bottom);
  wash.addColorStop(0,'rgba(80,58,34,'+(.08*held)+')');
  wash.addColorStop(.23,'rgba(255,255,246,'+(.17*float)+')');
  wash.addColorStop(.6,'rgba(78,57,25,'+(.045*float)+')');
  wash.addColorStop(.87,'rgba(255,252,233,'+(.26*curl)+')');
  wash.addColorStop(1,'rgba(59,42,18,'+(.19*(1-fly)+.24*curl)+')');
  c.fillStyle=wash;c.fill(paper);
  c.restore();
}
function finishPull(out){
  cancelAnimationFrame(paperFrame);paperFrame=0;
  loose.remove();loose.width=loose.height=1;
  printed.classList.remove('moving');
  printed.style.removeProperty('--veil');printed.style.removeProperty('--actions');
  setFeed(carriagePos.top,0,carriagePos.row);
  if(out){
    press.classList.add('emptySlot');slip.p=1;
    printed.querySelector('.close').focus({preventScroll:true});
  }else{
    const resumeTyping=slip.playing&&!printed.open;
    slip=null;press.classList.remove('emptySlot');
    if(printed.open)printed.close();
    snapshot.width=snapshot.height=printRaster.width=printRaster.height=1;printLines=[];
    if(resumeTyping&&!document.hidden&&mode==='letter'&&cursor<letterChars.length)startLetter();
  }
}
function moveSheet(out,speed=0){
  cancelAnimationFrame(paperFrame);
  const {p:from,dx,dy}=slip,to=Number(out),distance=abs(to-from);
  slip.goal=to;
  if(out&&!printed.open){
    printed.classList.add('moving');
    printed.style.setProperty('--veil','0');printed.style.setProperty('--actions','0');
    printed.append(loose);printed.showModal();displayPrint();
    slip.dest=snapshot.getBoundingClientRect();
  }
  if(reduce.matches||(!distance&&!dy&&!dx)){finishPull(out);return}
  const start=performance.now();
  const duration=distance?(out?938:735)*pow(distance,.68)/(1+min(.32,speed*.28)):220;
  const momentum=min(1.4,speed*1.9);
  let separated=from>=leaveRoll;
  const step=now=>{
    const t=clamp((now-start)/duration,0,1);
    // Keep the release velocity, then brake as the paper seats in the roller.
    const progress=t+t*(1-t)*(momentum*(1-t)+(out?0:t));
    const p=mix(from,to,progress);
    if((p>=leaveRoll)!==separated){
      separated=!separated;strikeSound(separated?'rustle':'tooth');
    }
    slip.dx=dx*pow(1-t,3);
    slip.dy=dy*(out?pow(1-t,3):1-travel((t-.08)/.61));
    if(t>=1){finishPull(out);return}
    paperPose(p);
    paperFrame=requestAnimationFrame(step);
  };
  step(start);
}
function takePage(){
  if(slip||composing)return;
  startPull();strikeSound('paper');moveSheet(true);
}
function putBack(){
  if(!slip||!printed.open||slip.goal===0)return;
  hand=null;
  if(!loose.isConnected)prepareFlight();
  strikeSound('rustle');moveSheet(false);
}
printed.oncancel=e=>{e.preventDefault();putBack()};
$('#pull').onclick=peel.onclick=takePage;

// A tap still chooses a day or focuses the draft. Drag up to take the
// letter, or drag the open letter down to return it to the roller.
function gripPaper(e){
  const returning=e.currentTarget===preview;
  if(!e.isPrimary||e.button!==0||composing||hand||grip||paperFrame)return;
  if(returning ? slip?.p!==1 : slip)return;
  const target=e.target.closest('button')||e.target;
  if(!returning&&mode==='draft'&&target!==peel)return;
  suppressTap=false;
  e.preventDefault();e.stopPropagation();
  hand={id:e.pointerId,x:e.clientX,y:e.clientY,source:target,returning,tick:0,amount:0,speed:0,time:e.timeStamp};
  target.setPointerCapture(e.pointerId);
  readyAudio();
}
function dragPaper(e){
  if(hand?.id!==e.pointerId)return;
  const dx=e.clientX-hand.x,dy=(e.clientY-hand.y)*(hand.returning?1:-1);
  if(!hand.dragging){
    if(Math.hypot(dx,dy)<5)return;
    suppressTap=true;
    if(dy<4||dy<abs(dx)*.6)return;
    hand.dragging=true;
    if(hand.returning)prepareFlight();else startPull();
    const box=hand.returning?slip.dest:slip.src;
    slip.side=clamp(2*(hand.x-box.left)/box.width-1,-1,1);
    hand.range=hand.returning?clamp(box.height*.24,74,156):slip.lift;
  }
  const amount=clamp(dy/hand.range,0,1),dt=max(1,e.timeStamp-hand.time);
  hand.speed=mix(hand.speed,(amount-hand.amount)*hand.range/dt,.65);
  hand.amount=amount;hand.time=e.timeStamp;
  if(reduce.matches)return;
  if(hand.returning){
    slip.dx=clamp(dx*.45,-70,70);
    slip.dy=hand.range*(1-Math.exp(-max(0,dy)/hand.range));
    paperPose(1);
  }else{
    slip.dx=clamp(dx*.65,-slip.src.width*.33,slip.src.width*.33);
    const tick=Math.floor(amount*4);
    if(tick>hand.tick)strikeSound('tooth');
    hand.tick=tick;
    paperPose(leaveRoll*amount);
  }
}
function releasePaper(e){
  if(hand?.id!==e.pointerId)return;
  const last=hand;hand=null;
  if(!last.dragging){
    if(!suppressTap&&last.source===draft&&e.type==='pointerup')switchToDraft(true);
    return;
  }
  const speed=e.timeStamp-last.time<85?last.speed:0;
  const commit=e.type==='pointerup'&&last.amount>.24&&last.amount+speed*58/last.range>.53;
  if(commit)strikeSound('rustle');
  moveSheet(last.returning?!commit:commit,commit?max(0,speed):0);
}
for(const area of [stock,preview]){
  area.addEventListener('pointerdown',gripPaper,true);
  area.onpointermove=dragPaper;
  area.onpointerup=area.onpointercancel=area.onlostpointercapture=releasePaper;
  area.addEventListener('click',e=>{
    if(suppressTap&&e.detail){e.stopPropagation();e.preventDefault()}
    suppressTap=false;
  },true);
}
function cancelPull(){
  if(!hand)return;
  suppressTap=true;
  releasePaper({pointerId:hand.id,type:'pointercancel'});
}
addEventListener('blur',cancelPull);
function settleSheet(){
  if(hand)suppressTap=true;
  hand=null;
  if(slip&&(loose.isConnected||!printed.open))finishPull(!!slip.goal);
  displayPrint();
}
addEventListener('resize',settleSheet);
reduce.addEventListener('change',settleSheet);
printed.onkeydown=e=>{
  if(paperFrame||hand||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    $(e.key==='ArrowRight'?'#sheetNext':'#sheetPrev').click();
  }
};

$('#sheetNext').onclick=()=>{pageIndex++;drawPrint()};
$('#sheetPrev').onclick=()=>{pageIndex--;drawPrint()};
$('#save').onclick=()=>{
  const a=document.createElement('a');
  a.href=printRaster.toDataURL('image/png');
  a.download='Marginalia-2026-'+(article?.journal?.date||pad(pageIndex+1))+'.png';
  a.click();
};

$('#guide').onclick=()=>{restPress();$('#manual').showModal()};

for(const dialog of $$("dialog:not(#confirmPaper)")){
  const close=dialog===printed?putBack:()=>dialog.close();
  dialog.querySelector('.close').onclick=close;
  let onBackdrop=false;
  function outside(e){
    const r=dialog.getBoundingClientRect();
    return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
  }
  dialog.onpointerdown=e=>{onBackdrop=outside(e)};
  dialog.onclick=e=>{if(onBackdrop&&outside(e))close();onBackdrop=false};
}

function changeLanguage(next) {
  if(hand)cancelPull();
  if (english === next) return;
  const section = source ? $($('#chapters a[aria-current]').hash) : intro;
  const offset = section.getBoundingClientRect().top;
  const playing = running;
  if(source)finishPhrase();
  restPress();
  if(source){setMenu(false);clearPoint()}

  english = next;
  translatePage();
  translateKeyboard();
  $('#soundText').textContent = soundLabel();
  $('#switchInk span').textContent = ribbonLabel();
  if (article?.journal) article = dayArticle(article.journal);
  if (article?.short) article.date = tr('批注原话','Original phrase');
  if (source && (!article || article.journal)) {
    const progress = cursor / letterChars.length;
    letterChars = Array.from(article ? article.cells : letter());
    if (mode === 'letter') {
      cursor = Math.round(progress * letterChars.length);
      autoset = statistics(letterChars.slice(0, cursor));
    }
  }
  modeUI();
  renderInk();
  if(!source)return;
  if (playing && cursor < letterChars.length) startLetter();
  updatePageLabels();
  inspectRow(paperPage * 28 + paperRow, false, paperGlyph);
  renderBookends();
  refreshEditorial();
  renderClockLabels();
  renderEnding();
  for(const refresh of refreshSpreads)refresh();
  updateTails();
  for (const back of [resume, $('#traceBack'), $('#stackBack')]) {
    if (!back.hidden) back.querySelector('span').textContent=returnLabel(back.hash);
  }
  window.scrollBy({top: section.getBoundingClientRect().top - offset, behavior:'instant'});
  scrollState();
}
$('#language').onclick = () => {
  changeLanguage(!english);
  if (location.protocol === 'file:') return;
  const url = new URL(location.href);
  if (english) url.searchParams.set('lang', 'en');
  else url.searchParams.delete('lang');
  history.replaceState(null, '', url);
};
if (location.protocol !== 'file:') {
  addEventListener('popstate', () => changeLanguage(new URLSearchParams(location.search).get('lang') === 'en'));
}

// The yearbook and the writing desk share the same machine.
if(!source)return;

// Only the narrative links reset a chapter. Contents links keep the reader's choices.
const storyEntry={},refreshSpreads=[];
const {days,trail,passages,observations,bookNotes,nightText,hourNotes}=source;
const times=source.hours.map((h,i)=>({...h,n:sum(days.map(d=>d.hours[i]))}));

// Each line starts at a comment boundary or after 32 non-whitespace characters.

const rows=[];
for(const n of notes){
  n.firstRow=rows.length;
  for(let j=0;j<n.n;j+=32)rows.push({note:n,part:n.cells.slice(j,j+32),start:j===0});
}
const pageCount=Math.ceil(rows.length/28);

const manuscript=$('#manuscript'),pgKnob=$('#pageKnob'),book=$('#proof');
pgKnob.max=pageCount;
let paperPage=0,paperRow=0,selectedNote,paperGlyph;
function sheetProof(){
  const c=fitCanvas(manuscript,900,1164);
  c.scale(1.5,1.5);
  c.drawImage(canvasBg,0,0,600,776);
  const top=paperPage*28;
  c.font='bold 15px "Courier New",monospace';
  c.fillStyle='#b03521';c.textAlign='left';
  c.fillText('M A R G I N A L I A',40,43);
  const a=rows[top].note.date,b=rows[top+27].note.date;
  c.textAlign='right';c.fillText(a===b?'2026.'+a:a+' — '+b,560,43);
  line(c,[40,58],[560,58],'#b3412d',1.2);
  const rng=randomSeed(top+670);
  c.textBaseline='middle';c.textAlign='center';
  for(let j=0;j<28;j++){
    const y=88+j*22.9;
    const {note,part,start}=rows[top+j];
    if(selectedNote===note){
      c.fillStyle='#f044251e';c.fillRect(28,y-11.45,544,22.95);
      c.fillStyle='#dc3a22';c.fillRect(27,y-11.45,2.5,22.95);
    }
    if(start){
      c.fillStyle='#774937';c.font='13px "Courier New", monospace';
      c.fillText(String(note.i+1).padStart(4,'0'),56,y);
    }
    for(let k=0;k<part.length;k++){
      const x=92+k*14.77;
      if(part[k]!=='·'){
        if(note===selectedNote&&paperGlyph===(top+j-note.firstRow)*32+k){
          c.strokeStyle=inks.red;c.lineWidth=1.5;c.strokeRect(x-8,y-10,16,20);
        }
        c.font='bold 22px "Courier New", monospace';c.fillStyle='#b6271a';c.fillText(part[k],x,y+1);
      }else{
        c.globalAlpha=.51+.43*rng();
        dot(c,x+rng()-.5,y+rng()-.5,2+rng()*.53,'#27221e');
        c.globalAlpha=1;
      }
    }
  }
  c.fillStyle='#7a4733';c.font='bold 14px Menlo,monospace';
  c.fillText('—  '+String(paperPage+1).padStart(3,'0')+'  —',300,739);
}
function inspectRow(j,play=false,glyph=null){
  paperGlyph=glyph;
  const prev=paperPage;
  paperPage=clamp(Math.floor(j/28),0,pageCount-1);
  paperRow=clamp(j-paperPage*28,0,27);
  const n=rows[paperPage*28+paperRow].note;
  selectedNote=n;sheetProof();
  const pages=n=>String(n).padStart(3,'0');
  const measure=document.createElement('strong');
  const num=document.createElement('b');num.textContent=fmt(n.n);
  const symbols=[];
  if(n.qs.length || !n.bangs.length)symbols.push(tr(n.qs.length+' 个问号',countOf(n.qs.length,'question mark')));
  if(n.bangs.length)symbols.push(tr(n.bangs.length+' 个叹号',countOf(n.bangs.length,'exclamation point')));
  measure.append(num,tr(' 个字符，',' '+(n.n===1?'character':'characters')+', ')+symbols.join(tr('，',', ')));
  const special=Object.keys(bookmarks).find(key=>bookmarks[key]===n);
  const comment=special?bookNotes[special][+english]:storyOf(n.mark);

  $('#annotation').replaceChildren(n.date+tr('　/　第 '+(n.i+1)+' 条文字批注',' / Note '+(n.i+1)),measure,comment);

  for(const b of $$('.bookmarks button'))b.setAttribute('aria-pressed',n===bookmarks[b.dataset.place]);
  $('#folioNum').textContent=pages(paperPage+1)+' / '+pageCount;
  pgKnob.value=paperPage+1;
  pgKnob.style.setProperty('--progress',(paperPage/(pageCount-1)*100)+'%');
  $('#paperBack').disabled=!paperPage;$('#paperForward').disabled=paperPage===pageCount-1;
  manuscript.setAttribute('aria-valuenow',paperRow+1);
  manuscript.setAttribute('aria-valuetext',tr('第 '+(paperPage+1)+' 页，第 '+(paperRow+1)+' 行，','Page '+(paperPage+1)+', line '+(paperRow+1)+', ')+measure.textContent);
  if(play&&prev!==paperPage){
    strikeSound('paper');
    if(!reduce.matches)manuscript.animate([{transform:'perspective(600px) rotateY('+(paperPage>prev?11:-11)+'deg)',opacity:.68},{transform:'none',opacity:1}],{duration:285,easing:'ease-out'});
  }
}
onAxis(manuscript,27,()=>paperRow,j=>inspectRow(paperPage*28+j),()=>recreate(selectedNote,book));
manuscript.onclick=e=>{
  const b=manuscript.getBoundingClientRect(),y=(e.clientY-b.top)/b.height*776;
  if(y>=74&&y<719)inspectRow(paperPage*28+clamp(round((y-88)/22.9),0,27));
};
for(const b of $$('.bookmarks button'))b.onclick=()=>inspectRow(bookmarks[b.dataset.place].firstRow,true);
pgKnob.oninput=()=>inspectRow((+pgKnob.value-1)*28);
$('#paperBack').onclick=()=>inspectRow((paperPage-1)*28,true);
$('#paperForward').onclick=()=>inspectRow((paperPage+1)*28,true);
$('#sendToPress').onclick=()=>recreate(selectedNote,book);

// The order in the original paper is retained. An index carries only time, page,
// kind, document category, continuity with the last mark and topic matches.
const kindOf=m=>tr(['文字','高亮','删除线','方框','手绘','印章','直线','空文本框'],
  ['Note','Highlight','Strikeout','Box','Sketch','Stamp','Line','Empty box'])[m.kind];
const filePage=m=>tr(['论文稿','审稿回复','未归类材料'][m.genre]+'第 '+m.page+' 页',
  ['Paper','Rebuttal','Other'][m.genre]+', p. '+m.page);

const timeOf=s=>pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60)+':'+pad(s%60);
const stampOf=m=>m.date.replace('-','.')+'　'+timeOf(m.s);
const markDate=m=>{const [month,day]=m.date.split('-').map(Number);return tr(month+' 月 '+day+' 日',monthName(month)+' '+day)};
const marks=[],questionMarks=[];
let textIndex=0;
days.forEach((day,di)=>{
  for(let k=1;k<=day.n;k++){
    const id=marks.length+1,[s,page,kind,genre,same,topics]=trail.marks[id-1];
    const note=kind===0?notes[textIndex++]:null;
    const [bang,run,terms]=trail.signals[id]||[0,0,0];
    const m={id,s,page,kind,genre,same,topics,note,di,k,date:day.day,bang,run,terms,
      q:note?.qs.length||0,n:note?.n||0};
    marks.push(m);
    if(note){
      note.mark=m;
      m.firstQ=questionMarks.length+1;
      for(const pos of note.qs)questionMarks.push({m,pos});
    }
  }
});

const heavyMarks=marks.filter(m=>m.run||m.bang);
const topicNames=["Experiments", "Motivation", "Structure", "Clarity", "Brevity", "Notation", "Layout", "Reviewers"];
const topicName=i=>tr(source.editor.themes[i].label,topicNames[i]);
const clockOrder=marks.slice().sort((a,b)=>a.s-b.s||a.id-b.id);
const byHour=Array.from({length:24},(_,h)=>clockOrder.filter(m=>Math.floor(m.s/3600)===h));
const isSamePage=(a,b)=>b?.same&&a.page===b.page;
const markLabel=m=>m.note?m.n+tr(' 字符',' chars'):kindOf(m);
const markInfo=m=>[filePage(m),markLabel(m),
  m.q?tr(m.q+' 个问号',countOf(m.q,'question mark')):'',
  m.bang?tr(m.bang+' 个叹号',countOf(m.bang,'exclamation point')):''].filter(Boolean).join(' · ');

function storyOf(m){
  if(passages[m.id])return passages[m.id][+english];
  const prev=marks[m.id-2],next=marks[m.id];
  const wait=seconds=>seconds<60?seconds+tr(' 秒',' s'):Math.floor(seconds/60)+tr(' 分',' min')+(seconds%60?' '+seconds%60+tr(' 秒',' s'):tr('钟',''));
  const day=days[m.di];
  const tags=tr(source.topicWords,topicNames).filter((_,i)=>m.topics&(1<<i)).slice(0,2);
  const intro=tags.length?tr('这条谈到'+tags.join('，也提到')+'。','This note touches on '+tags.join(' and ').toLowerCase()+'. '):'';
  if(!m.note&&next?.note&&isSamePage(m,next))
    return tr('再过 '+wait(next.s-m.s)+'，同一页就多了一条文字批注。'+fmt(next.n)+' 个字符'+(next.q?'，其中 '+next.q+' 个是问号':'')+'。',
      wait(next.s-m.s)+' later a note appeared on the same page. '+countOf(next.n,'character')+(next.q?', including '+countOf(next.q,'question mark'):'')+'.');
  if(m.note&&prev&&!prev.note&&isSamePage(prev,m))
    return intro+tr('就在 '+wait(m.s-prev.s)+' 前，这页刚添了一处'+kindOf(prev)+'。',wait(m.s-prev.s)+' earlier on this page: '+kindOf(prev).toLowerCase()+'.');
  if(m.note&&m.n*4>=day.chars){
    const share=(100*m.n/day.chars).toFixed(1)+'%';
    return intro+(m.n===day.chars?tr('这一天写下的字，全在这一条里。','This note contains all the writing I did that day.'):tr('当天写下的字，光这一条就占了 '+share+'。','This note alone took '+share+' of the day’s text.'));
  }
  if(m.q>1){
    const first=m.note.qs[0]+1,last=m.note.qs.at(-1)+1;
    return intro+tr('写到第 '+first+' 格，先问了一回。到第 '+last+' 格，又添了一个问号。','I asked a question in cell '+first+' and another in cell '+last+'.');
  }
  if(m.k===1){
    const end=timeOf(marks[m.id+day.n-2].s);
    return intro+tr('这天从这里开始。等到最后一笔，已经是 '+end+' 了。','The day began here. By the last mark it was '+end+'.');
  }
  if(m.k===day.n)return intro+tr('这天改了 '+day.pages+' 页，留下 '+day.n+' 笔。到这里收笔。','I marked up '+countOf(day.pages,'page')+' that day. This was the last of '+day.n+' marks.');
  if(isSamePage(m,next))
    return intro+tr(wait(next.s-m.s)+' 后，下一笔还在这一页。'+(next.n?'下一条又写了 '+fmt(next.n)+' 个字符。':'接下来是'+kindOf(next)+'。'),
      wait(next.s-m.s)+' later, on this same page, '+(next.n?countOf(next.n,'character')+' more':kindOf(next).toLowerCase())+'.');
  if(next?.same)return intro+tr('下一笔从第 '+m.page+' 页'+(next.page<m.page?'又回到':'改到了')+'第 '+next.page+' 页。',
    'From page '+m.page+' I went '+(next.page<m.page?'back ':'')+'to page '+next.page+'.');
  return intro+tr('今天一共 '+day.n+' 笔，数到这里是第 '+m.k+' 笔。','This was mark '+m.k+' of '+day.n+' that day.');

}
inspectRow(bookmarks.questions.firstRow);
function positionTip(box,x,top,bottom){
  box.hidden=false;
  const w=box.offsetWidth,h=box.offsetHeight;
  const left=clamp(x-w/2,10,document.documentElement.clientWidth-w-10);
  const above=top>h+readingTop()+8;
  box.classList.toggle('below',!above);
  box.style.left=left+'px';
  box.style.top=clamp(above?top-h-4:bottom+4,6,innerHeight-h-6)+'px';
  box.style.setProperty('--stem',clamp(x-left,12,w-12)+'px');
}
const pointTip=$('#pointTip'),markCard=$('#markCard');
let pointAnchor,focusMark,markSet,openMarkDay,focusGlyph,markTag,markOrigin;
function clearPoint(){
  if(!pointAnchor)return;
  pointAnchor.removeAttribute('aria-describedby');
  pointAnchor=null;pointTip.hidden=true;
  $$('.traced').forEach(node=>node.classList.remove('traced'));
}
function tipFor(node,m,tag='',x,y){
  clearPoint();
  if(!m||$('dialog[open]'))return;
  pointAnchor=node;
  node.setAttribute('aria-describedby','pointTip');
  const r=node.getBoundingClientRect();
  const head=el('div','dateHead');
  head.append(el('strong','',stampOf(m)),el('span','',tag||tr('第 '+fmt(m.id)+' 笔','Mark '+fmt(m.id))));
  pointTip.replaceChildren(head,el('div','dayRank',markInfo(m)),el('p','dayStory',storyOf(m)));
  positionTip(pointTip,x??r.left+r.width/2,y==null?r.top:y-12,y==null?r.bottom:y+12);
  if(node.matches('.seam,#hourFact,#halfDates button')&&!foldFrame){
    const dot=points.find(p=>p.m===m);
    if(dot)locateRing(bead,dot.x,dot.y);
  }
  if(node.matches('#bookendLines button')&&m.q&&!turn){
    const last=seedOrder[m.firstQ+m.q-2],scale=seeds.clientWidth/600;
    locateRing($('#pickedSeed'),last.x*scale,last.y*scale);
  }
}
function linkMark(btn,m,group=marks,tag=''){
  btn.type='button';
  btn.setAttribute('aria-label',[tag,stampOf(m),markInfo(m)].filter(Boolean).join(tr('，',', ')));
  btn.setAttribute('aria-haspopup','dialog');
  btn.onpointerenter=e=>{if(e.pointerType!=='touch')tipFor(btn,m,tag)};
  btn.onpointerleave=btn.onblur=clearPoint;
  btn.onfocus=()=>{if(btn.matches(':focus-visible'))tipFor(btn,m,tag)};
  btn.onclick=()=>inspectMark(m,btn.closest('section').id,group,tag);
}
function inspectMark(m,origin,group=marks,tag='',posInText=null){
  clearPoint();
  if($('#dayCard').open)$('#dayCard').close();
  markOrigin=origin;
  focusMark=m;markSet=group;markTag=tag;
  const n=m.note;
  focusGlyph=posInText??(m.run?n.qs.find((v,i)=>n.qs[i+1]===v+1):m.bang?n.bangs[0]:null);
  const pos=group.indexOf(m);
  const ordinal=tr('全年第 '+fmt(m.id)+' 笔','Mark '+fmt(m.id));
  $('#markIndex').textContent=tag?tag+'　·　'+ordinal:ordinal+tr('　·　当天第 '+m.k+' 笔',' · '+m.k+' of '+days[m.di].n+' today');
  $('#markHeading').textContent=stampOf(m);
  $('#markFacts').textContent=markInfo(m)+(posInText==null?'':tr(' · 第 '+(posInText+1)+' 格',' · Cell '+(posInText+1)));
  $('#markStory').textContent=storyOf(m);
  const pairStart=source.midpointMarks[1]-3;
  const pairs=m.id>pairStart&&m.id<=pairStart+6;
  $('#neighbours').classList.toggle('pairs',pairs);
  $('#pairText').hidden=!pairs;
  const start=pairs?pairStart:clamp(m.id-2,0,marks.length-3);
  const neighbours=marks.slice(start,start+(pairs?6:3)).flatMap(x=>{
    const btn=el('button','nearby'),current=x===m;
    btn.setAttribute('aria-pressed',current);
    btn.append(el('time','',timeOf(x.s)),el('b','',markLabel(x)));
    if(!pairs)btn.append(el('span','',current?tr('这一笔',"This mark"):x.di!==m.di?markDate(x):filePage(x)));
    btn.onclick=()=>{if(!current){inspectMark(x,markOrigin);$('#neighbours [aria-pressed=true]').focus({preventScroll:true})}};
    if(pairs&&x.note)return [el('span','delay',(x.s-marks[x.id-2].s)+tr(' 秒'," s")),btn];
    return [btn];
  });
  $('#neighbours').replaceChildren(...neighbours);
  $('#markPosition').textContent=fmt(pos+1)+' / '+fmt(group.length);
  $('#markPosition').classList.toggle('wholeYear',group===marks);
  $('#prevMark').disabled=pos===0;
  $('#nextMark').disabled=pos===group.length-1;
  const page=m.note&&1+Math.floor((m.note.firstRow+Math.floor((focusGlyph||0)/32))/28);
  $('#markPage').textContent=m.note?tr('纸本第 '+page+' 页','Book p. '+page):tr('查看页痕','Page traces');
  if(!markCard.open)markCard.showModal();
}
function shiftMark(step){
  const target=markSet[markSet.indexOf(focusMark)+step];
  if(target)inspectMark(target,markOrigin,markSet,markSet===heavyMarks?tr('叹号和连着的问号','Exclamations and repeated questions'):markSet===marks?'':markTag);
}
$('#prevMark').onclick=()=>shiftMark(-1);
$('#nextMark').onclick=()=>shiftMark(1);
markCard.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();shiftMark(e.key==='ArrowLeft'?-1:1)}
};
$('#markDay').onclick=()=>{markCard.close();openMarkDay(focusMark.di,markOrigin)};
$('#markPage').onclick=()=>{
  const m=focusMark;
  markCard.close();
  const back=m.note?$('#traceBack'):$('#stackBack'),origin=$('#chapters a[href="#'+markOrigin+'"]');
  back.hidden=origin.hash===(m.note?'#proof':'#paper');
  back.href=origin.hash;back.querySelector('span').textContent=returnLabel(back.hash);
  if(m.note){
    inspectRow(m.note.firstRow+Math.floor((focusGlyph||0)/32),true,focusGlyph);
    book.scrollIntoView({behavior:'instant'});
    const pageBox=manuscript.getBoundingClientRect();
    const rowY=pageBox.top+(88+paperRow*22.9)*pageBox.height/776;
    if(rowY>innerHeight-55){
      const caption=$('#annotation').getBoundingClientRect().top-readingTop()-14;
      window.scrollBy({top:max(caption,rowY-innerHeight+55),behavior:'instant'});
    }
    manuscript.focus({preventScroll:true});
  }else{
    if(longOnly)chooseCohort(false);
    choosePage(m.page-1,false);
    $('#paper').scrollIntoView({behavior:'instant'});
    bars.focus({preventScroll:true});
  }
};
addEventListener('scroll',clearPoint,{passive:true});
addEventListener('resize',clearPoint);
document.addEventListener('keydown',e=>{if(e.key==='Escape')clearPoint()});
// The two sets of three are the actual first and last actions.
function bookends(id,slice,label){
  const host=$(id);
  host.replaceChildren(el('time','',label));
  for(const m of slice){
    const btn=el('button','stepMark ink'+m.kind);
    btn.append(el('i','',m.note?'?':''),el('b','',m.note?tr('文字',"Note"):kindOf(m)));
    linkMark(btn,m,marks,m.id<=3?tr('开年三笔',"Opening marks"):tr('收尾三笔',"Closing marks"));
    host.append(btn);
  }
}
function renderBookends(){
  bookends('#startLine',marks.slice(0,3),marks[0].date.replace('-','.'));
  bookends('#firstLine',marks.slice(0,3),marks[0].date.replace('-','.'));
  bookends('#lastLine',marks.slice(-3),marks.at(-1).date.replace('-','.'));
  linkMark($('#pairsLink'),marks[source.midpointMarks[1]-1],marks,tr('先高亮，再写批注',"Highlight then note"));
}
renderBookends();
for(const back of [$('#traceBack'),$('#stackBack')]){
  back.onclick=e=>{
    e.preventDefault();
    const dest=$(back.hash);
    back.hidden=true;
    dest.scrollIntoView({behavior:'instant'});
    dest.focus({preventScroll:true});
  };
}

let finishPhrase, refreshEditorial, dayArticle;

// All displayed phrases are a reviewed allowlist. No notes are loaded at runtime.
{
  const {voice,quotes,totals,themes,dates,toneH,association}=source.editor;
  const {voices,memos,termsEN,highlights,toneCopy}=source;
  const byId=id=>document.getElementById(id);
  const pc=(v,n)=>n?(v/n*100).toFixed(1)+'%':'—';
  const options=id=>id==='monthList'?$$('.monthPick'):Array.from(byId(id).children);
  function select(group,i){
    options(group).forEach((button,j)=>button.setAttribute('aria-pressed',j===i));
  }
  function connect(id,action){
    const buttons=options(id);
    buttons.forEach((button,i)=>button.onclick=()=>{
      action(i);
      if(innerWidth>860)return;
      const target={sayings:'.quoteBody',topicRows:'.penMemo',monthList:'.monthText'}[id];
      if(!target)return;
      const b=$(target).getBoundingClientRect();
      if(b.top<readingTop()||b.bottom>innerHeight)
        $(target).scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'nearest'});
    });
    byId(id).onkeydown=e=>{
      const idx=buttons.indexOf(e.target);
      if(idx<0||!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
      e.preventDefault();
      const delta=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
      const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(idx+delta+buttons.length)%buttons.length;
      buttons[next].focus({preventScroll:true});
      action(next);
    };
  }
  function appear(target){
    if(!reduce.matches)target.animate([{opacity:.3,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:250,easing:'ease-out'});
  }

  const selections=[voice[0].indexOf('应该'),voice[1].indexOf('为什么'),5,0];
  let genre=0,phrase='',quoteTimer,quoteLabel;

  const quote=byId('quote'),body=$('.quoteBody');
  finishPhrase=()=>{
    if(!quoteTimer)return;
    clearTimeout(quoteTimer);
    quoteTimer=0;
    quote.textContent=phrase;
    if(!english)quoteLabel.textContent=phrase;
    body.setAttribute('aria-busy','false');
    sound.classList.toggle('sing',running);
  };
  function typePhrase(animate){
    if(!animate){quote.textContent=phrase;return}
    restPress();
    readyAudio();
    const glyphs=Array.from(phrase);
    let i=0;
    body.setAttribute('aria-busy','true');
    sound.classList.add('sing');
    quoteLabel=$('#sayings [aria-pressed=true] span');
    if(!english)quoteLabel.replaceChildren();
    quote.replaceChildren();
    function hit(){
      const ch=glyphs[i++];
      quote.append(ch);
      if(!english)quoteLabel.append(ch);
      strikeSound('type');
      if(i===glyphs.length)finishPhrase();
      else quoteTimer=setTimeout(hit,keyDelay(ch,true));
    }
    quoteTimer=setTimeout(hit,95);
  }
  function say(index,animate=true){
    finishPhrase();

    selections[genre]=index;
    phrase=voice[genre][index];
    const q=quotes[phrase];
    select('sayings',index);
    byId('quoteType').textContent=q.whole===q.hits?tr('整条批注','Whole note'):q.sent===q.hits?tr('完整问句',"Full question"):tr('原话片段',"Excerpt");
    typePhrase(animate&&!reduce.matches);
    byId('gloss').hidden=!english;
    byId('gloss').textContent=voices[phrase][2];
    byId('quote').dataset.length=phrase.length>6?'long':'normal';
    byId('quotedCounts').textContent=tr(q.hits+' 条批注　/　'+q.docs+' 份文件　/　出现 '+q.occ+' 次',countOf(q.hits,'note')+' / '+countOf(q.docs,'file')+' / '+countOf(q.occ,'occurrence'));
    const [paper,reply,other]=q.split;
    byId('contextSplit').textContent=tr('论文稿 '+paper+' 条　·　回复 '+reply+' 条'+(other?'　·　未归类 '+other+' 条':''),'Papers '+paper+' · Rebuttals '+reply+(other?' · Unclassified '+other:''));
    byId('quoteNote').textContent=voices[phrase][+english];
  }
  function switchGenre(group,animate=true){
    genre=group;
    select('genres',group);
    const list=voice[group];
    const buttons=list.map(t=>{
      const count=quotes[t].hits;
      const button=el('button');
      const ink=el('i');
      for(let i=0;i<count;i++)ink.append(el('i'));
      ink.setAttribute('aria-hidden','true');
      button.append(el('span','',tr(t,voices[t][2])),ink,el('b','',count));
      button.setAttribute('aria-label',tr(t+'，'+count+' 条批注',voices[t][2]+', '+countOf(count,'note')));

      return button;
    });
    byId('sayings').replaceChildren(...buttons);
    connect('sayings',say);
    say(selections[group],animate);
  }
  connect('genres',switchGenre);
  switchGenre(genre,false);
  let bag=[];
  byId('another').onclick=()=>{
    bag=bag.filter(t=>t!==phrase);
    if(!bag.length)bag=voice.flat().filter(t=>t!==phrase);
    const text=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
    const tab=voice.findIndex(arr=>arr.includes(text));
    selections[tab]=voice[tab].indexOf(text);
    switchGenre(tab);
  };
  byId('sayIt').onclick=()=>{
    finishPhrase();
    recreate({short:true,cells:phrase,n:phrase.length,date:tr('批注原话','Original phrase')},$('#voice'));
  };

  // Within each corpus, a note counts once per topic even if several keywords match.

  const dataset=totals.slice(0,2);
  let denominator=0,subject=0;
  const share=(i,k)=>themes[i].data[k][denominator]/dataset[k][denominator?'files':'n'];
  const rateLabel=v=>(100*v).toFixed(1)+'%';
  function switchTopic(i){
    subject=i;select('topicRows',i);
    const topic=themes[i],memo=memos[i];
    byId('topicName').textContent=topicName(i);
    const [p,r]=[0,1].map(j=>topic.data[j][denominator]);
    const suffix=denominator?' 份':' 条';
    byId('topicRaw').textContent=tr('论文稿 '+p+suffix+'　/　回复 '+r+suffix,'Papers '+p+' / Rebuttals '+r);
    byId('penFact').textContent=denominator
      ? tr('摊开来看，55 份论文稿里有 '+p+' 份提到了这件事。换成审稿回复，22 份里有 '+r+' 份。',
        'I raised this in '+p+' of the 55 papers and '+r+' of the 22 rebuttals.')
      : memo[0][+english];
    byId('penQuestion').replaceChildren(el('span','',tr('再读一遍',"On rereading")),document.createTextNode(memo[1][+english]));
    appear(byId('penSummary'));
  }
  function rebuildTopics(mode){
    denominator=mode;select('denominator',mode);
    byId('penLead').textContent=mode
      ? tr('同一个问题，在一份稿子里可能提过好几回。把重复的合在一起，看看有多少份稿子都遇到了。',
        'The same issue can come up several times in one draft. Count it once per file and see how many drafts share it.')
      : tr('一句“效果更好”，写进论文也许只占一行。写进审稿回复，就得把凭据摆出来。',
        '“It works better” might take one line in a paper. In a reply to reviewers, I want to see the evidence.');
    const counts=dataset.map(x=>mode?x.files:x.n);
    const unit=english?'':mode?' 份':' 条';
    const columns=$$('.colNames b');
    columns[0].textContent=tr('论文稿　',"Papers ")+counts[0]+unit;
    columns[1].textContent=tr('审稿回复　','Rebuttals ')+counts[1]+unit;
    byId('scaleName').textContent=tr(mode?'覆盖率':'提及率',mode?'File share':'Note share');
    byId('coverage').textContent=mode
      ? tr('只算写过文字批注的文件。一份稿子可以谈到好几件事。','Only files with written notes count. One draft can cover several topics.')
      : tr('按提到这组词的批注占比来算。同一条批注可能谈了好几件事。','Share of notes that mention these terms. A note can cover several topics.');
    const top=Math.ceil(max(...themes.flatMap((_,i)=>[share(i,0),share(i,1)]))*4)/4;
    const buttons=themes.map((topic,i)=>{
      const btn=el('button'),label=el('span','topicLabel',topicName(i));
      const ratios=[share(i,0),share(i,1)];
      function bar(value,cls){
        const node=el('span','ratioBar '+cls),line=el('i');
        line.style.setProperty('--ratio',value/top);line.setAttribute('aria-hidden','true');
        node.append(el('b','',rateLabel(value)),line);return node;
      }
      btn.append(bar(ratios[0],'leftBar'),label,bar(ratios[1],'rightBar'));
      btn.setAttribute('aria-label',topicName(i)+tr('，论文稿 ',', papers ')+rateLabel(ratios[0])+tr('，回复 ',', rebuttals ')+rateLabel(ratios[1]));
      return btn;
    });
    byId('topicRows').replaceChildren(...buttons);
    connect('topicRows',switchTopic);switchTopic(subject);
  }
  connect('denominator',rebuildTopics);
  rebuildTopics(0);
  byId('termsBtn').onclick=()=>{
    const t=themes[subject], [p,r]=t.data;
    byId('dictName').textContent=topicName(subject);
    const labels=t.terms.map((term,i)=>{
      const row=el('tr');row.append(el('th','',english?term+' · '+termsEN[subject][i]:term),el('td','',p[2][i]),el('td','',r[2][i]));
      return row;
    });
    byId('dictTable').replaceChildren(...labels);
    byId('dictTotal').textContent=tr('论文稿的 976 条批注里，有 '+p[0]+' 条提过这组词。审稿回复的 209 条里，有 '+r[0]+' 条。',
      'These terms appeared in '+p[0]+' of 976 notes on papers and '+r[0]+' of 209 notes on rebuttals.');

    const d=byId('dictionary');d.showModal();d.scrollTop=0;
  };

  // Monthly totals come from exactly the same dated records as the clock.
  const months=Array.from({length:12},(_,i)=>({month:i+1,items:[],days:new Date(2026,i+1,0).getDate()}));
  days.forEach((d,i)=>{
    const [m,day]=d.day.split('-').map(Number);
    const [reply,other]=dates[i];
    months[m-1].items.push({...d,date:d.day,m,day,reply,other});
  });
  const measures=[
    ['批注量','条',d=>d.n,'Marks','marks'],['批注日均','条',d=>d.n,'Daily average','per day'],
    ['文字量','字符',d=>d.chars,'Characters','characters'],['问号','个',d=>d.q,'Questions','questions'],
    ['高亮','米',d=>d.mm/1000,'Highlights (m)','m'],['回复批注','条',d=>d.reply,'Rebuttals','marks']
  ];
  const metricName=k=>measures[k][english?3:0];
  const metricUnit=k=>measures[k][english?4:1];

  const quantity=(n,k)=>k===4?n.toFixed(2):k===1?n.toFixed(1):fmt(n);
  const metricTotal=(m,k)=>sum(m.items.map(measures[k][2]))/(k===1?max(m.items.length,1):1);
  let metric=0,peakMonth=8,activeMonth=10,dayIndex=0;
  const allDays=months.flatMap(m=>m.items);
  const dayPeak=max(...days.map(day=>day.n));
  const dayTip=byId('dayTip'),dayCard=byId('dayCard'),daily=byId('daily');
  const dayName=d=>tr(d.m+' 月 '+d.day+' 日',monthName(d.m)+' '+d.day);
  const weekday=d=>{
    const i=new Date(2026,d.m-1,d.day).getDay();
    return tr('周'+'日一二三四五六'[i],['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]);
  };
  const stamp=(m,d)=>Date.UTC(2026,m-1,d)/86400000;
  const dayRank=(d,k)=>{
    const field=measures[k][2],n=field(d);
    const rank=1+allDays.filter(x=>field(x)>n).length;
    return (allDays.some(x=>x!==d&&field(x)===n)?tr('并列','tied '):'')+tr('第 ',"#")+rank;
  };
  function comparison(d){
    const k=metric===1?0:metric,[name,unit,field]=measures[k],n=field(d);
    const total=metricTotal(months[d.m-1],metric);
    const rank=tr(name+' '+quantity(n,k)+' '+unit,metricName(k)+' '+quantity(n,k));
    if(!n)return rank+' · '+tr(allDays.length+' 个批注日中有 '+allDays.filter(x=>!field(x)).length+' 天如此','Zero on '+allDays.filter(x=>!field(x)).length+' of '+allDays.length+' days');
    const amount=english?pc(n,total)+(metric===1?' of daily avg.':' of month'):metric===1?'当月日均的 '+pc(n,total):'占当月 '+pc(n,total);
    return rank+' · '+amount+tr(' · 全年',' · Year ')+dayRank(d,k);
  }
  function peakTime(d){
    const peak=max(...d.hours);
    const hours=d.hours.flatMap((n,h)=>n===peak?[pad(h)]:[]);
    if(english)return hours.length>2?hours.length+' hours tied at '+peak:hours.join(':00 & ')+':00 · '+countOf(peak,'mark')+(hours.length>1?' each':'');
    if(hours.length>2)return hours.length+' 个时段并列，每小时 '+peak+' 条';
    return hours.join('、')+' 时'+(hours.length>1?'各':' ')+peak+' 条';
  }
  function plotHours(d,detail=false){
    const plot=el('div','dayPlot'),peak=max(...d.hours);
    plot.setAttribute('role',detail?'group':'img');
    plot.setAttribute('aria-label',d.hours.flatMap((n,i)=>n?[tr(i+' 时 '+n+' 条',pad(i)+':00 '+countOf(n,'mark'))]:[]).join(tr('，',', ')));
    for(const [h,n] of d.hours.entries()){
      const bar=el(n&&detail?'button':'i',n===peak?'hot':n?'':'zero');
      if(n&&detail){
        const group=byHour[h].filter(m=>m.date===d.date);
        const title=tr(pad(h)+' 时，共 '+n+' 笔',pad(h)+':00 · '+countOf(n,'mark'));
        bar.setAttribute('aria-label',title);bar.setAttribute('aria-haspopup','dialog');
        bar.title=title;
        bar.onmouseenter=bar.onfocus=()=>byId('dayCard').querySelector('.hoursKey b').textContent=title;
        bar.onmouseleave=bar.onblur=()=>byId('dayCard').querySelector('.hoursKey b').textContent=peakTime(d);
        bar.onclick=()=>inspectMark(group[0],'months',group,pad(h)+tr(' 时',":00"));
      }
      bar.style.height=n/peak*100+'%';
      plot.append(bar);
    }
    return plot;
  }
  function showDetails(box,d,full){
    const head=el('div','dateHead');
    const title=el(full?'h2':'strong','',dayName(d));
    if(full)title.id='cardDate';
    head.append(title,el('span','',weekday(d)));
    const story=el('p','dayStory',observations[d.date][+english]);
    box.replaceChildren(head,el('div','dayRank',comparison(d)),story);
    if(!full){
      head.append(plotHours(d));
      const peak=peakTime(d);
      if(peak.length<11)head.append(el('small','',peak));
      return;
    }
    const stats=el('dl','dayStats');
    for(const k of [0,2,3,4]){
      const [name,unit,field]=measures[k],item=el('div');
      item.append(el('dt','',english?metricName(k):name+' / '+unit),el('dd','',quantity(field(d),k)));
      stats.append(item);
    }
    const label=el('div','hoursKey',tr('按小时看批注 ↗',"By hour ↗"));
    label.append(el('b','',peakTime(d)));
    const sources=tr(['论文稿 '+(d.n-d.reply-d.other)+' 条','回复 '+d.reply+' 条'],['Papers '+(d.n-d.reply-d.other),'Rebuttals '+d.reply]);
    if(d.other)sources.push(tr('未归类 '+d.other+' 条','Unclassified '+d.other));
    const meta=tr(d.files+' 份文件，'+d.pages+' 页有批注　·　'+sources.join(tr('，',', ')),countOf(d.files,'file')+', '+countOf(d.pages,'page')+' · '+sources.join(', '));
    const ruler=el('div','plotTicks');
    for(const h of [0,6,12,18,24])ruler.append(el('span','',pad(h)));
    box.append(stats,el('p','dayMeta',meta),label,plotHours(d,true),ruler);
  }
  function showGap(m,day){
    const t=stamp(m,day);
    const a=allDays.filter(d=>stamp(d.m,d.day)<t).at(-1);
    const b=allDays.find(d=>stamp(d.m,d.day)>t);
    const span=a?stamp(a.m,a.day):stamp(1,1)-1;
    const end=b?stamp(b.m,b.day):stamp(12,14)+1;
    const gap=end-span-1;
    const title=el('div','dateHead');
    title.append(el('strong','',dayName({m,day})),el('span','',tr('无记录',"No marks")));
    const from=a?tr('上次 ',"Before ")+dayName(a):tr('从年初起',"From Jan 1"),to=b?tr('下次 ',"Next ")+dayName(b):tr('截至 12 月 14 日',"Through Dec 14");
    dayTip.replaceChildren(title,el('p','gapStory',from+'　·　'+to),
      el('div','dayRank',tr(gap===1?'两次批注只隔了这一天。':'连续 '+gap+' 天没有批注记录。', countOf(gap,'day')+' without a recorded mark.')));
  }
  let anchor;
  function hideTip(){
    if(!anchor)return;
    anchor.removeAttribute('aria-describedby');
    anchor=null;dayTip.hidden=true;
  }
  function preview(cell,d,m,day){
    if(dayCard.open||cell===anchor)return;
    hideTip();
    anchor=cell;
    if(d)showDetails(dayTip,d,false);else showGap(m,day);
    cell.setAttribute('aria-describedby','dayTip');
    const r=cell.getBoundingClientRect();
    positionTip(dayTip,r.left+r.width/2,r.top,r.bottom);
  }
  document.addEventListener('pointerdown',e=>{if(!anchor?.contains(e.target))hideTip()});
  addEventListener('resize',hideTip);
  addEventListener('scroll',hideTip,{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip()});
  function bindDate(axis,m,day,d){
    const hit=el(d?'button':'span','dayHit'),dot=el('i',d?'active':'');
    hit.append(dot);
    hit.onpointerenter=e=>{if(e.pointerType!=='touch')preview(hit,d,m,day)};
    hit.onpointerleave=e=>{if(e.pointerType!=='touch')hideTip()};
    if(d){
      dot.style.setProperty('--amp',Math.sqrt(d.n/dayPeak));
      hit.tabIndex=-1;
      hit.setAttribute('aria-haspopup','dialog');
      hit.setAttribute('aria-label',dayName(d)+'，'+comparison(d));
      hit.onfocus=()=>{if(hit.matches(':focus-visible'))preview(hit,d,m,day)};
      hit.onblur=hideTip;
      hit.onclick=()=>openDay(d);
      hit.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();
        const cells=$$('button.dayHit'),i=cells.indexOf(hit);
        const offset=e.key==='ArrowLeft'?-1:1;
        const j=e.key==='Home'?0:e.key==='End'?cells.length-1:(i+offset+cells.length)%cells.length;
        cells[j].focus();
      };
    }else hit.onclick=e=>{
      openMonth(m-1);
      if(e.pointerType==='touch'||matchMedia('(hover:none)').matches)preview(hit,d,m,day);
    };
    axis.append(hit);
  }
  function displayDay(idx){
    const list=months[activeMonth].items;
    dayIndex=list.length?(idx+list.length)%list.length:0;
    const d=list[dayIndex];
    byId('dayBefore').disabled=byId('dayAfter').disabled=list.length<2;
    const prev=$('.monthMarks .marked');
    if(prev){prev.parentNode.tabIndex=-1;prev.classList.remove('marked')}
    daily.disabled=!d;
    if(!d){daily.textContent=tr('本月没有批注记录',"No marks this month");return}
    const cell=byId('monthList').children[activeMonth].querySelector('.monthMarks').children[d.day-1];
    cell.tabIndex=0;
    cell.firstChild.classList.add('marked');
    const detail=tr(metric===4?(d.mm/1000).toFixed(2)+' 米高亮':metric===5?d.reply+' 条回复批注':fmt(d.chars)+' 字符',metric===4?(d.mm/1000).toFixed(2)+' m':metric===5?d.reply+' on replies':fmt(d.chars)+' chars');
    daily.replaceChildren(el('b','',dayName(d)),el('span','',tr(d.n+' 条批注 · '+detail+' · '+d.q+' 个问号',countOf(d.n,'mark')+' · '+detail+' · '+d.q+' ?')));
  }
  const activeDay=()=>months[activeMonth].items[dayIndex];
  let dayOrigin;
  function openDay(d,origin='months'){
    hideTip();
    if(activeMonth!==d.m-1)openMonth(d.m-1);
    displayDay(months[activeMonth].items.indexOf(d));
    showDetails(byId('cardContent'),d,true);
    byId('cardIndex').textContent=pad(allDays.indexOf(d)+1)+' / '+allDays.length;
    if(!dayCard.open){dayOrigin=$('#'+origin);dayCard.showModal()}
    else appear(byId('cardContent'));
  }
  openMarkDay=(di,origin)=>openDay(allDays[di],origin);
  function turnDay(step){openDay(allDays[(allDays.indexOf(activeDay())+step+allDays.length)%allDays.length])}
  byId('prevDate').onclick=()=>turnDay(-1);
  byId('nextDate').onclick=()=>turnDay(1);
  dayCard.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turnDay(e.key==='ArrowLeft'?-1:1)}
  };
  daily.onclick=()=>openDay(activeDay());
  byId('dayBefore').onclick=()=>displayDay(dayIndex-1);
  byId('dayAfter').onclick=()=>displayDay(dayIndex+1);
  // Sliding across a row previews the date under the finger. Vertical pans remain native.
  function slideDates(axis,m){
    let start,sliding=false,pick;
    axis.onpointerdown=e=>{start=e.clientX;sliding=false};
    axis.onpointermove=e=>{
      if(e.pointerType!=='touch'||!e.isPrimary||!e.buttons||(!sliding&&abs(e.clientX-start)<5))return;
      sliding=true;
      const r=axis.getBoundingClientRect();
      const day=clamp(1+Math.floor((e.clientX-r.left)*31/r.width),1,m.month===12?14:m.days);
      pick=m.items.find(d=>d.day===day);
      preview(axis.children[day-1],pick,m.month,day);
    };
    axis.onpointercancel=()=>{sliding=false;hideTip()};
    axis.onpointerup=()=>{if(sliding&&pick)openDay(pick)};
    axis.addEventListener('click',e=>{if(sliding&&e.detail)e.stopPropagation()},true);
  }
  // Draw without replacement, including days picked directly from the calendar.
  let remaining=[];
  dayArticle=d=>{
    const date=dayName(d),week=weekday(d);
    const cells=date+'  '+week+'\n'+tr(d.n+' 条批注，'+fmt(d.chars)+' 个字符。',countOf(d.n,'mark')+', '+fmt(d.chars)+' characters.')+'\n'+observations[d.date][+english];
    const journal={...d,week,index:allDays.findIndex(day=>day.date===d.date)+1,total:allDays.length,peak:peakTime(d)};
    return {date,cells,journal};
  };
  function typeDay(d){
    const origin=dayCard.open?dayOrigin:null;
    if(dayCard.open)dayCard.close();
    hideTip();
    recreate(dayArticle(d),origin);
    remaining=remaining.filter(day=>day!==d);
  }
  function drawDay(){
    if(!remaining.length)remaining=allDays.filter(d=>d.date!==article?.journal?.date);
    typeDay(remaining[Math.floor(Math.random()*remaining.length)]);
  }
  byId('drawDay').onclick=byId('againDay').onclick=drawDay;
  byId('typeDate').onclick=()=>typeDay(activeDay());

  function openMonth(i){
    activeMonth=i;select('monthList',i);
    const m=months[i],k=metric,list=m.items,field=measures[k][2];
    const n=metricTotal(m,k),unseen=!list.length;
    const peak=list.reduce((best,d)=>!best||field(d)>field(best)?d:best,null);
    const replies=metricTotal(m,5),other=sum(list.map(d=>d.other));
    const legend=k===1?tr('每个有批注的日子','Daily average'):metricName(k);
    byId('monthCaption').textContent=tr(m.month+' 月　/　'+legend+(i===peakMonth?' · 全年最多':''),monthName(m.month)+' / '+legend+(i===peakMonth?' · Peak':''));
    const amount=el('em',n>=10000?'wide':'',unseen&&k===1?'—':quantity(n,k));
    byId('monthAmount').replaceChildren(amount,unseen&&k===1?'':metricUnit(k));
    let story=source.monthNotes[i][+english];
    if(k&&!unseen){
      const most=quantity(field(peak),k);
      if(i===peakMonth)story=highlights[k][+english];
      else if(!n)story=tr('把这月的 '+metricTotal(m,0)+' 笔翻了一遍，没有一笔写在审稿回复上。',
        'Of the '+metricTotal(m,0)+' marks I made that month, none were on rebuttals.');
      else if(k===1)story=tr('这月有 '+list.length+' 天动过笔。就数 '+peak.day+' 号改得多，单是这一天就有 '+peak.n+' 笔。',
        'I worked on '+countOf(list.length,'day')+' this month. '+dayName(peak)+' was the busiest, with '+countOf(peak.n,'mark')+'.');
      else{
        const part=pc(field(peak),n);
        const action={2:'就写了 '+most+' 个字符',3:'就敲了 '+most+' 个问号',4:'荧光笔就画了 '+most+' 米',5:'就在审稿回复上改了 '+most+' 处'};
        const en={2:'wrote '+countOf(field(peak),'character'),3:'typed '+countOf(field(peak),'question mark'),4:'highlighted '+most+' m',5:'made '+countOf(field(peak),'mark')+' on rebuttals'};
        story=tr('光 '+peak.day+' 号那天，'+action[k]+'，占了这月的 '+part+'。','On '+dayName(peak)+' alone I '+en[k]+', '+part+' of the month’s total.');
      }
    }
    byId('monthStory').textContent=story;

    const main=metricTotal(m,0)-replies-other;
    byId('monthMeta').textContent=tr(unseen?'':'落笔 '+list.length+' 天　·　论文稿 '+main+' 条　·　回复 '+replies+' 条'+(other?'　·　未归类 '+other+' 条':''),unseen?'':countOf(list.length,'day')+' · Papers '+main+' · Rebuttals '+replies+(other?' · Unclassified '+other:''));
    displayDay(max(0,list.indexOf(peak)));
    appear($('.monthText'));
  }
  function showMonths(k,month){
    metric=k;
    select('metricPick',k);
    const values=months.map(m=>metricTotal(m,k)),peak=max(...values);
    peakMonth=values.indexOf(peak);
    byId('rulerMetric').textContent=tr(measures[k][0]+' / '+measures[k][1],['Marks','Avg.','Chars','Questions','Meters','Replies'][k]);
    hideTip();
    const nodes=months.map((m,i)=>{
      const row=el('div','monthRow'),btn=el('button','monthPick');
      const axis=el('span','monthMarks');
      slideDates(axis,m);
      for(let day=1;day<=31;day++){
        if(day>m.days||m.month===12&&day>14)axis.append(el('i','out'));
        else bindDate(axis,m.month,day,m.items.find(d=>d.day===day));
      }
      const scale=el('span','monthScale'),value=k===1&&!m.items.length?'—':quantity(values[i],k);
      scale.style.setProperty('--ratio',values[i]/peak);
      scale.append(el('i'),el('b','',value));
      row.append(btn,el('span','monthName',tr(m.month+' 月',monthName(m.month))),axis,scale);
      btn.setAttribute('aria-label',tr(m.month+' 月，'+measures[k][0]+' '+value+' '+measures[k][1]+'，'+m.items.length+' 天有批注',monthName(m.month)+', '+metricName(k)+' '+value+', '+countOf(m.items.length,'active day')));
      return row;
    });
    byId('monthList').replaceChildren(...nodes);
    connect('monthList',openMonth);
    openMonth(month??peakMonth);
  }
  connect('metricPick',showMonths);
  storyEntry.months=()=>showMonths(0,10);
  storyEntry.months();

  // These are punctuation patterns, not emotion classifications.
  const signal=g=>g[1]+g[2]+g[3];
  const combine=rows=>rows.reduce((a,b)=>a.map((v,i)=>v+b[i]),[0,0,0,0]);

  // Each printed symbol links to the same record as its clock point.
  function toneButton(m){
    const code=(m.bang?1:0)+(m.run?2:0);
    const btn=el('button','hitMark '+(code?'pattern'+code:'ordinary'),['','!','??','!?'][code]);
    const label=tr('第 '+(m.note.i+1)+' 条文字批注','Note '+(m.note.i+1));
    linkMark(btn,m,code?heavyMarks:marks,label);
    if(m===heavyMarks[0])btn.classList.add('firstBurst');
    return btn;
  }
  function openingDay(){
    const plot=byId('emphMarks');
    plot.className='opening';
    const labels=[];
    for(const k of [0,1]){
      const group=el('div','firstDay');
      const subset=marks.filter(m=>m.di===k&&m.note);
      const count=subset.filter(m=>m.run||m.bang).length;
      const label=markDate(subset[0])+'　'+count+' / '+subset.length+tr(' 条'," notes");
      const lines=el('div','openGrid');
      lines.append(...subset.map(toneButton));
      labels.push(label);
      group.append(el('div','stampTotal',label),lines);
      plot.append(group);
    }
    plot.setAttribute('aria-label',labels.join(tr('。','. ')));
    byId('emphLegend').append(el('span','',tr('·　其余文字批注',"· Other notes")),el('span','',tr('!　叹号',"! Exclamation")),el('span','',tr('??　连问号',"?? Repeated")));
  }
  function toneLink(label,id){
    const button=el('button','textJump',label);
    const m=marks[id-1];
    linkMark(button,m,m.run||m.bang?heavyMarks:marks);
    return button;
  }
  function focusStamps(){
    const buttons=$$('#emphMarks .hitMark');
    const initial=max(0,buttons.indexOf($('.firstBurst')));
    buttons.forEach((btn,i)=>btn.tabIndex=i===initial?0:-1);
    byId('emphMarks').onkeydown=e=>{
      const from=buttons.indexOf(e.target);
      if(from<0)return;
      const jump=byId('emphMarks').classList.contains('opening')?7:1;
      const change={ArrowLeft:-1,ArrowRight:1,ArrowUp:-jump,ArrowDown:jump,Home:-Infinity,End:Infinity}[e.key];
      if(!change)return;
      e.preventDefault();
      const target=buttons[clamp(from+change,0,buttons.length-1)];
      e.target.tabIndex=-1;target.tabIndex=0;target.focus();
    };
  }
  const toneSample=byId('toneSample');
  function showTone(i){
    select('tonePick',i);
    const sample=marks[[51,1101,793,2158][i]-1];
    const offset=sample.run?sample.note.qs.find((q,j,a)=>a[j+1]===q+1):sample.note.bangs[0];
    const signs=sample.note.cells.slice(offset).match(/^[?!]+/)[0];
    toneSample.replaceChildren(el('span','',sample.note.cells.slice(max(0,offset+signs.length-10),offset)),el('b','',signs));
    linkMark(toneSample,sample,heavyMarks,tr(['开年第一对问号','三个问号，三个叹号','给这张图的四个叹号','谈到逻辑时的三个问号'],
      ['The first pair of question marks','Three question marks and three exclamations','Four exclamations for a figure','Three questions about logic'])[i]);
    const [title,copy,foot]=toneCopy[i][+english];
    byId('toneLine').textContent=title;byId('toneStory').textContent=copy;byId('toneAside').textContent=foot;
    const plot=byId('emphMarks'),legend=byId('emphLegend');
    plot.replaceChildren();legend.replaceChildren();
    const names=[];
    clearPoint();
    const links=byId('toneLinks');
    links.replaceChildren(...source.toneLinks[i].map(([id,zh,en])=>toneLink(tr(zh,en),id)));
    if(i===0){openingDay();focusStamps();appear(plot);return}
    if(i<3){
      const labels=tr(['20 点前','20 点起'],['Before 8 pm','From 8 pm']);
      const data=i===1?[combine(toneH.slice(0,20)),combine(toneH.slice(20))]:toneH.slice(8);
      plot.className=i===2?'hourPunct':'rowsPunct';
      data.forEach((g,j)=>{
        const row=el('div','stampGroup'),num=signal(g),caption=i===2?pad(j+8):labels[j];
        const glyphs=el('div','glyphs');
        const inGroup=heavyMarks.filter(m=>i===1?Number(m.s>=72000)===j:Math.floor(m.s/3600)===j+8);
        glyphs.append(...inGroup.map(toneButton));
        const label=el('div','stampTotal');
        label.append(el('span','',caption));
        if(i!==2)label.append(el('span','',num+' / '+fmt(g[0])+tr(' 条　'," · ")+pc(num,g[0])));
        row.append(label,glyphs);plot.append(row);
        names.push(tr(caption+(i===2?' 时':'')+' '+fmt(g[0])+' 条里有 '+num+' 条',caption+(i===2?':00':'')+', '+num+' of '+fmt(g[0])));
      });
      legend.append(el('span','',tr('!　叹号',"! Exclamation")),el('span','',tr('??　连问号',"?? Repeated")),el('span','',tr('!?　两者都有',"!? Both")));
      if(i===2)legend.append(el('span','',tr('00–07 时无记录',"No marks before 8 am")));
    }else{
      plot.className='pairedPunct';
      const header=el('div','assocHeader');
      header.append(el('span','',tr('含词比例',"Mentions")),el('span','',tr('这 38 条','These 38')),el('span','',tr('其余批注',"Other notes")));plot.append(header);
      for(const [index,term] of source.termOrder.entries()){
        const termLabel=tr(term,['Logic','Writing','How come','Experiment','I feel'][index]);
        const row=el('button','asso');
        const matches=heavyMarks.filter(m=>m.terms&(1<<index));
        linkMark(row,matches[0],matches,tr('提到','Mentions of ')+termLabel);
        row.setAttribute('aria-label',termLabel+tr('，这 38 条批注里有 '+matches.length+' 条提到这个词',', mentioned in '+matches.length+' of the 38 notes'));
        row.append(el('b','',termLabel));
        const counts=association[term].slice(0,2);
        for(const [num,hits] of counts){
          const cell=el('span','',pc(hits,num));
          cell.style.setProperty('--ratio',hits/num*3);row.append(cell);
        }
        names.push(termLabel+tr('，',', ')+counts.map(([n,h])=>h+' / '+n).join(tr(' 与 '," and ")));
        plot.append(row);
      }
      legend.append(el('span','',tr('看这几个词，在两边各有多少条批注提到过。','How often did these words come up in each group?')));

    }
    plot.setAttribute('aria-label',names.join(tr('。','. ')));
    focusStamps();appear(plot);
  }
  connect('tonePick',showTone);
  storyEntry.emphasis=()=>showTone(2);
  storyEntry.emphasis();
  refreshEditorial=()=>{
    const tone=options('tonePick').findIndex(b=>b.getAttribute('aria-pressed')==='true');
    const month=activeMonth,day=dayIndex;
    switchGenre(genre,false);
    rebuildTopics(denominator);
    showMonths(metric,month);
    displayDay(day);
    showTone(tone);
  };
}

$('#about').onclick=()=>{
  restPress();finishPhrase();setMenu(false);info.showModal();
};

// Chapter links stay within the reading column when the site header is fixed.
const menu=$('#menu'), contents=$('#chapters'), index=$('.chapter-index');
const small=matchMedia('(max-width: 860px)');
const chapters=$$('main section');
for(const chapter of chapters)chapter.tabIndex=-1;
const tails=[];
for(const [i,section] of chapters.entries()){
  if(!section.dataset.next)continue;
  const tail=el('div','pageTail'),label=el('span'),group=el('b'),link=el('a'),caption=el('span');
  label.append(el('em','',pad(i)),group);
  link.href='#'+chapters[i+1].id;
  link.append(caption,$('.storyActions svg').cloneNode(true));
  tail.append(label,link);section.append(tail);
  tails.push({section,group,caption});
}
function updateTails(){
  const groups=tr(['纸上的痕迹','落笔的时刻','写下的话'],['Marks on paper','When I wrote','What I wrote']);
  tails.forEach(({section,group,caption},i)=>{
    group.textContent=groups[Math.floor(i/3)];
    caption.textContent=english?section.dataset.nextEn:section.dataset.next;
  });
}
updateTails();
for(const link of $$('#openBook,.storyActions a,.pageTail a')){
  link.onclick=e=>{
    if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)storyEntry[link.hash.slice(1)]?.();
  };
}
storyEntry.paper=()=>{
  if(longOnly)chooseCohort(false);
  choosePage(0,false);
  $('#stackBack').hidden=true;
};
storyEntry.night=()=>{
  if(folded)toggleFold();
  selectHour(21);
};
storyEntry.proof=()=>{
  inspectRow(bookmarks.questions.firstRow);
  $('#traceBack').hidden=true;
};
storyEntry.end=()=>{if(isBloom)changeEnding()};
// A new fragment navigation can be dropped while the previous smooth scroll settles.
let lastScroll=-Infinity;
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||performance.now()-lastScroll>100)return;
  const link=e.target.closest('a[href^="#"]');
  if(!link)return;
  const page=chapters.find(s=>'#'+s.id===link.hash);
  if(page)requestAnimationFrame(()=>{
    if(location.hash===link.hash)page.scrollIntoView({behavior:'instant'});
  });
});
function setMenu(open){
  folioRoot.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.ariaLabel=tr(open?'关闭目录':'章节目录',open?'Close chapters':'Chapters');
  menu.querySelector('path').setAttribute('d',open?'M5 5L19 19M5 19L19 5':'M8 5h14M8 12h14M8 19h14M2 5h2M2 12h2M2 19h2');
  if(open)$('#chapters a[aria-current]').focus({preventScroll:true});
}
menu.onclick=()=>setMenu(!folioRoot.classList.contains('open'));
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||$('dialog[open]'))return;
  if(hand)cancelPull();
  if(folioRoot.classList.contains('open')){setMenu(false);menu.focus()}
  else {restPress();finishPhrase()}
});
function closeOutside(e){
  if(folioRoot.classList.contains('open')&&!contents.contains(e.target)&&!menu.contains(e.target))setMenu(false);
}
document.addEventListener('pointerdown',closeOutside);
document.addEventListener('focusin',closeOutside);
contents.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(!link)return;
  setMenu(false);
  $(link.hash).focus({preventScroll:true});
});
small.addEventListener('change',()=>setMenu(false));
function scrollState(event) {
  if(event?.type==='scroll')lastScroll=performance.now();
  const offset=readingTop();
  folioRoot.classList.toggle('compact',index.getBoundingClientRect().bottom<=offset+1);
  const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  const readingLine=offset+Math.min((innerHeight-offset)*.42,260);
  const current=atEnd?chapters.at(-1):chapters.filter(s=>s.getBoundingClientRect().top<=readingLine).pop()||intro;
  const active=$('#chapters a[href="#'+current.id+'"]');
  if(!active.hasAttribute('aria-current')){
    $('#chapters a[aria-current]').removeAttribute('aria-current');
    active.setAttribute('aria-current','location');
  }
  if(current.id!=='voice'){
    const voiceRect=$('#voice').getBoundingClientRect();
    if(voiceRect.bottom<=offset||voiceRect.top>=innerHeight)finishPhrase();
  }
  if(current!==intro)restPress();
}
addEventListener('scroll',scrollState,{passive:true});
addEventListener('resize',scrollState);
new ResizeObserver(scrollState).observe(folioRoot);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelPull();restPress();finishPhrase()}});
scrollState();
function onAxis(el,last,pos,choose,confirm) {
  el.onkeydown=e=>{
    const keys={ArrowLeft:pos()-1,ArrowRight:pos()+1,ArrowDown:pos()-1,ArrowUp:pos()+1,Home:0,End:last};
    if(Object.hasOwn(keys,e.key)){
      e.preventDefault();choose(clamp(keys[e.key],0,last));
    }else if(confirm&&e.key==='Enter')confirm();
  };
}
// Each hour occupies a 15-degree wedge. Each bead is a single annotation.
const dial=$('#dial'),foldYear=$('#foldYear'),hours=$('#hours');
const hourAngle=h=>TAU*(h/24-.25);
const half=sum(times.map(d=>d.n))/2;
let hour=Number($('.peaks button').dataset.hour),folded=false,fold=0,foldFrame;
function drawClock(){
  const size=dial.clientWidth,R=size/2;
  if(!size)return;
  const c=fitCanvas(hours);
  c.translate(R,R);
  const pt=(a,r)=>[cos(a)*r*R,sin(a)*r*R];
  const arc=(a,b,r,color,weight)=>{
    c.beginPath();c.arc(0,0,r*R,a,b);c.strokeStyle=color;c.lineWidth=weight;c.stroke();
  };
  const a0=hourAngle(hour-.5),a1=hourAngle(hour+.5);
  const tone=hour<20?inks.black:inks.red,first=size<480?.424:.395;
  const face=1-clamp(fold*3,0,1);
  if(face){
    c.globalAlpha=face;
    for(let i=0;i<5;i++){
      const t=first+(.862-first)*i/4;
      arc(0,TAU,t,i===0?'#37372966':'#37372924',i===4?1:.7);
    }
    c.beginPath();c.arc(0,0,R*.865,a0,a1);c.arc(0,0,R*first,a1,a0,true);
    c.closePath();c.fillStyle=tone+'13';c.fill();
    arc(a0,a1,.865,tone,2.4);
    arc(a0,a1,first,tone,1.8);
    for(let h=0;h<144;h++){
      const a=hourAngle(h/6),major=h%6===0;
      line(c,pt(a,.87),pt(a,major?.904:.883),major?'#2f302eb0':'#2f302e52',major?1.2:.75);
    }
    for(let h=0;h<24;h++){
      const b=hourAngle(h-.5);
      line(c,pt(b,first),pt(b,.86),'#29282029',.8);
      c.textAlign='center';c.textBaseline='middle';
      c.font=(h===hour?'600 ':'400 ')+clamp(size*.024,11,18)+'px -apple-system, sans-serif';
      c.fillStyle=h===hour?tone:'#54544e';c.fillText(pad(h),...pt(hourAngle(h),.95));
    }
  }
  // Clock order is stable for equal seconds. The same marks move to their calendar positions.
  points.length=0;
  let index=0;
  const curve=u=>-.19*sin(Math.PI*u*.9)-.065*u;
  function bookPlace(rank){
    const j=rank%half,row=Math.floor(j/27);
    const u=(j%27+.5)/min(27,half-row*27),v=(row+.5)/44;
    return [(rank<half?-1:1)*R*(.035+.897*u),R*(-.48+1.17*v+curve(u)),u,v];
  }
  const pages=[new Path2D(),new Path2D()];
  for(let h=0;h<24;h++){
    const n=times[h].n,a=hourAngle(h);
    for(let k=0;k<n;k++,index++){
      const layer=Math.floor(k/14),col=k%14;
      const rad=mix(first+.012,.844,(layer+.6)/32);
      const ang=a+((col+.5)/min(14,n-layer*14)-.5)*.226;
      let [x,y]=pt(ang,rad),radius=max(.64,R*rad*.0066);
      const m=clockOrder[index];
      if(fold){
        const [cx,cy,u,v]=bookPlace(index),[dx,dy]=bookPlace(m.id-1);
        const t=clamp((fold-.16*v-.08*u)/.76,0,1),f=.5-.5*cos(Math.PI*t);
        x=mix(x,mix(cx,dx,orderMix),f);
        y=mix(y,mix(cy,dy,orderMix),f)-sin(f*Math.PI)*R*(.09+.15*u);
        radius=mix(radius,R*.0087,f);
      }
      points.push({m,x:x+R,y:y+R,i:index});
      const path=pages[fold>.5?Number(x>=0):Number(h>=20)];
      path.moveTo(x+radius,y);path.arc(x,y,radius,0,TAU);
    }
  }
  c.globalAlpha=1;
  c.fillStyle=inks.black;c.fill(pages[0]);
  c.fillStyle='#df3e24';c.fill(pages[1]);
  if(fold>.73){
    c.globalAlpha=(fold-.73)/.27;
    c.scale(R,R);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const edge=new Path2D();
      edge.moveTo(0,.745);edge.bezierCurveTo(.23,.535,.60,.51,.96,.602);edge.lineTo(.96,-.592);
      strokes(c,edge,inks.black,.007);
      c.restore();
    }
    c.fillStyle=inks.red;
    c.fill(new Path2D('M-.03 .725 Q0 .721 .03 .725 V.843 L0 .813 L-.03 .843 Z'));
  }
}

const hourFact=$('#hourFact'),foldBy=$('#foldBy'),bead=$('#bead');
let chosenPoint,orderMix=1,byDate=true;
const points=[];
function nightTotals(){
  const mode=!folded?0:byDate?1:2;
  const ordered=mode===1?marks:clockOrder;
  const mid=folded?half:ordered.findIndex(m=>m.s>=72000);
  $('.balance').style.gridTemplateColumns=mid+'fr '+(ordered.length-mid)+'fr';
  $$('#nightTitle span').forEach((s,i)=>s.hidden=i!==mode);
  $('#nightCopy').textContent=nightText[mode][+english];
  $$('.balance div').forEach((box,i)=>{
    const page=i?ordered.slice(mid):ordered.slice(0,mid);
    const endpoint=i?page[0]:page.at(-1);
    const edge=box.querySelector('.seam');
    edge.hidden=!folded;
    if(folded){
      const side=tr(i?'右页首笔':'左页末笔',i?'Right opens':'Left ends');
      edge.textContent=side+' · '+markLabel(endpoint);
      linkMark(edge,endpoint,marks,side);
    }
    box.querySelector('span').textContent=folded?stampOf(endpoint):i?'20:00 – 24:00':'00:00 – 20:00';
    box.querySelector('strong').textContent=fmt(page.length);
    box.querySelector('small').textContent=tr(fmt(sum(page.map(m=>m.n)))+' 字符 · '+sum(page.map(m=>m.q))+' 个问号',fmt(sum(page.map(m=>m.n)))+' chars · '+sum(page.map(m=>m.q))+' ?');
  });
  foldBy.hidden=!folded;
  $('.peaks').hidden=hourFact.hidden=folded;
  $('#halfDates').hidden=mode!==1;
  $$('#foldBy button').forEach((btn,i)=>btn.setAttribute('aria-pressed',byDate===!i));
  dial.setAttribute('aria-label',folded?
    tr((byDate?'按日期':'按钟点')+'排列的 '+fmt(marks.length)+' 笔批注，左右各 '+fmt(half)+' 笔',
      fmt(marks.length)+' marks in '+(byDate?'date':'time')+' order, '+fmt(half)+' on each page'):
    tr('每个点代表一笔批注，选择小时','Each dot is a mark. Select an hour.'));
  dial.setAttribute('aria-valuemin',folded?1:0);
  dial.setAttribute('aria-valuemax',folded?marks.length:23);
  if(folded)bookValue(half-1);
}
function animateOrder(){
  clearPoint();
  chosenPoint=null;
  cancelAnimationFrame(foldFrame);
  nightTotals();
  const start=performance.now(),from=fold,to=+folded,sortFrom=orderMix;
  const duration=reduce.matches?0:max(1180*abs(to-from),790*abs(sortFrom-Number(byDate)));
  function step(t){
    const p=duration?clamp((t-start)/duration,0,1):1;
    fold=mix(from,to,p);
    orderMix=mix(sortFrom,+byDate,.5-.5*cos(p*Math.PI));
    drawClock();
    foldFrame=p<1?requestAnimationFrame(step):null;
  }
  step(start);
}
function toggleFold(){
  strikeSound('paper');
  folded=!folded;
  if(folded){byDate=true;if(!fold)orderMix=1}
  $('#night').classList.toggle('folded',folded);
  foldYear.setAttribute('aria-pressed',folded);
  foldYear.querySelector('span').textContent=tr(folded?'回到钟面':'对折这一年',folded?'Back to clock':'Fold the year');
  animateOrder();
  if(!folded)selectHour(hour);
}
foldYear.onclick=toggleFold;
$$('#foldBy button').forEach((btn,i)=>btn.onclick=()=>{
  if(byDate===!i)return;
  byDate=!i;
  strikeSound('paper');animateOrder();
});
function renderClockLabels(){
    foldYear.querySelector('span').textContent=tr(folded?'回到钟面':'对折这一年',folded?'Back to clock':'Fold the year');
  $$('#halfDates button').forEach((btn,i)=>{
    const m=marks[source.midpointMarks[i]-1];
    linkMark(btn,m,marks,btn.querySelector('span').textContent);
  });
  nightTotals();
  if(!folded)selectHour(hour);
}
function selectHour(h){
  hour=(h+24)%24;
  const t=times[hour],item=hourNotes[hour-8];
  const range=pad(hour)+':00 – '+pad(hour+1)+':00';
  $('#hourCount').style.color=hour<20?'var(--ink)':'var(--brick)';
  $('.readout time').textContent=range;
  $('#hourCount').replaceChildren(el('b','',t.n),tr(' 条'," marks"));
  $('#hourWords').textContent=fmt(t.chars)+tr(' 字符'," chars");
  $('#hourQuestions').textContent=t.q+tr(' 个问号'," questions");
  hourFact.disabled=!item;
  hourFact.textContent=item?item[english?2:1]:tr('这一小时，现有文件中没有新建的批注。',"No marks were recorded this hour.");
  if(item)linkMark(hourFact,marks[item[0]-1],marks,tr('这一小时',"This hour"));
  else {
    hourFact.removeAttribute('aria-label');hourFact.removeAttribute('aria-haspopup');
    hourFact.onclick=hourFact.onpointerenter=hourFact.onfocus=null;
  }
  dial.setAttribute('aria-valuenow',hour);
  dial.setAttribute('aria-valuetext',tr(range+'，'+t.n+' 条批注，'+t.chars+' 字符，'+t.q+' 个问号',[range,countOf(t.n,'mark'),countOf(t.chars,'character'),countOf(t.q,'question mark')].join(', ')));
  $$('.peaks button').forEach(btn=>btn.setAttribute('aria-pressed',hour===+btn.dataset.hour));
  drawClock();
}
function bookValue(i){
  const m=(byDate?marks:clockOrder)[i];
  dial.setAttribute('aria-valuenow',i+1);
  dial.setAttribute('aria-valuetext',stampOf(m)+'，'+markInfo(m));
}
renderClockLabels();
new ResizeObserver(drawClock).observe(dial);
$('#earlier').onclick=()=>selectHour(hour-1);
$('#later').onclick=()=>selectHour(hour+1);
$$('.peaks button').forEach(btn=>btn.onclick=()=>selectHour(+btn.dataset.hour));
function tracePoint(node,ring,m,x,y,tag){
  const b=node.getBoundingClientRect();
  tipFor(node,m,tag,b.left+x,b.top+y);
  locateRing(ring,x,y);
}
function locateRing(ring,x,y){
  ring.style.left=x+'px';ring.style.top=y+'px';
  ring.classList.add('traced');
}
function showClockMark(p){
  chosenPoint=p;
  if(!p){clearPoint();return}
  const {m,x,y}=p;
  if(folded)bookValue(byDate?m.id-1:p.i);
  else if(hour!==Math.floor(m.s/3600))selectHour(Math.floor(m.s/3600));
  tracePoint(dial,bead,m,x,y);
}
function probe(e){
  if(foldFrame)return;
  const b=dial.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,r=b.width/2;
  let match=null,best=e.pointerType==='touch'?14**2:8**2;
  for(const p of points){
    const d=(p.x-x)**2+(p.y-y)**2;
    if(d<best){match=p;best=d}
  }
  if(!match&&!folded){
    const dist=Math.hypot(x-r,y-r);
    const h=(round(Math.atan2(y-r,x-r)/TAU*24)+30)%24;
    if(dist>r*.39&&dist<=r&&h!==hour)selectHour(h);
  }
  if(match!==chosenPoint||!pointAnchor)showClockMark(match);
}
dial.onpointerdown=e=>{dial.setPointerCapture(e.pointerId);probe(e)};
dial.onpointermove=e=>{if(e.pointerType!=='touch'||dial.hasPointerCapture(e.pointerId))probe(e)};
dial.onpointerleave=dial.onpointercancel=dial.onblur=()=>showClockMark(null);
dial.onclick=e=>{
  if(e.button!==0||foldFrame)return;
  probe(e);
  if(chosenPoint)inspectMark(chosenPoint.m,'night');
};
dial.onkeydown=e=>{
  if(foldFrame)return;
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault();
    const m=chosenPoint?.m||(folded?(byDate?marks:clockOrder)[+dial.getAttribute('aria-valuenow')-1]:byHour[hour][0]);
    if(m)inspectMark(m,'night');
    return;
  }
  const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,Home:-Infinity,End:Infinity}[e.key];
  if(!dir)return;
  e.preventDefault();
  if(!folded&&!e.shiftKey){showClockMark(null);selectHour(clamp(hour+dir,0,23));return}
  const group=folded?(byDate?marks:clockOrder):byHour[hour];
  if(!group.length)return;
  const i=folded?+dial.getAttribute('aria-valuenow')-1:group.indexOf(chosenPoint?.m);
  const target=group[clamp(i+dir,0,group.length-1)];
  showClockMark(points.find(p=>p.m===target));
};

// Projection uses a common 100 x 140 grid. No document text or per-file identifiers.
const bars=$('#bars'),stack=$('#stack');
const counts=[],leafArt=[];
let longOnly=false,folio=0,turnFrame,shown=0;
function grouped(p){return longOnly?source.folios[p].slice(1):source.folios[p]}
function sheet(marks) {
  const k=4,W=100*k,H=140*k;
  const layer=surface(W,H),c=layer.getContext('2d');
  c.fillStyle='#fffefb';c.fillRect(0,0,W,H);
  const cells=new Uint16Array(14000);
  for(const [x,y,w,h] of marks){
    for(let row=y;row<y+h;row++){
      const pos=row*100+x;
      for(let t=0;t<w;t++)cells[pos+t]++;
    }
  }
  // The intensity transfer is the same for every page and both file cohorts.
  const inks=['#fffefb','#f8e3d5','#f6d6c2','#f9c4aa','#f6a086','#f38668','#eb603e','#d44428','#c23821','#b42e1b','#982c1b','#78291b','#60211c','#491c19'];
  for(let i=0;i<cells.length;i++)if(cells[i]){
    c.fillStyle=inks[min(inks.length-1,round(1.48+cells[i]*.43))];
    c.fillRect(i%100*k,Math.floor(i/100)*k,k,k);
  }
  for(const [x,y,w,h] of marks){
    c.strokeStyle='#a1321d47';c.lineWidth=.75;
    c.strokeRect(x*k,y*k,w*k,h*k);
  }
  return layer;
}
function pageStack(){
  const c=fitCanvas(stack),u=stack.clientWidth/600;
  c.scale(u,u);
  // Later pages sit behind the selected sheet. Previously viewed edges stay on the left.
  const order=leafArt.map((_,i)=>i).sort((a,b)=>abs(b-shown)-abs(a-shown));
  for(const i of order){
    const d=i-shown,depth=abs(d),a=pow(.86,depth);
    const x=136+Math.sign(d)*(1-pow(.85,depth))*110+(shown-7.5)*5.4;
    const y=68+(1-a)*43;
    c.save();
    c.translate(x,y);
    c.transform(.651+.047*a,-.062+.018*a,.048+.04*a,.707+.092*a,0,0);
    c.globalAlpha=.5+.5*pow(.49,depth);
    c.drawImage(leafArt[i],0,0);
    c.globalAlpha=.25+.7*a;
    c.strokeStyle='#635d4e';c.lineWidth=1.2;c.strokeRect(0,0,400,560);
    if(depth<.5){
      c.globalAlpha=(1-depth*2)*.85;
      c.fillStyle='#2c2d26';c.font='18px "Libertinus Serif", Georgia, serif';c.textAlign='center';
      c.fillText(pad(i+1),200,542);
      c.fillStyle='#c6371e';c.fill(new Path2D('M350 0H370V40L360 32L350 40Z'));
    }
    c.restore();
  }
}
function choosePage(n,animate=true) {
  folio=clamp(n,0,15);
  const c=counts[folio],f=sum(grouped(folio).map(g=>g.files));
  const pageName=tr('第 '+(folio+1)+' 页','Page '+(folio+1));
  const label=tr(pageName+'，'+f+' 份文件有 '+c+' 条批注',[pageName,countOf(f,'file'),countOf(c,'mark')].join(', '));
  bars.setAttribute('aria-valuenow',folio+1);
  bars.setAttribute('aria-valuetext',label);
  stack.ariaLabel=label+tr('，相同页码上的批注叠印在一起，颜色越深越密集。',". Marks overlay the same page across files. Darker areas are denser.");
  $('#prevPage').disabled=folio===0;
  $('#nextPage').disabled=folio===15;
  const b=document.createElement('b');
  b.textContent=tr(c+' 条批注',countOf(c,'mark'));
  $('#pageReadout').replaceChildren(pageName+' · '+tr(f+' 份文件 · ',countOf(f,'file')+' · '),b);
  Array.from(bars.children).forEach((el,i)=>{
    el.classList.toggle('on',i===folio);
    el.firstChild.hidden=i!==folio;
  });
  cancelAnimationFrame(turnFrame);
  if(!animate||reduce.matches||folio===shown){shown=folio;pageStack();return}
  const start=performance.now(),from=shown;
  function turn(t){
    const p=clamp((t-start)/355,0,1);
    shown=mix(from,folio,1-(1-p)**3);
    pageStack();
    if(p<1)turnFrame=requestAnimationFrame(turn);
  }
  turnFrame=requestAnimationFrame(turn);
}
function chooseCohort(isLong){
  longOnly=isLong;
  $$('#cohorts button').forEach((b,i)=>b.setAttribute('aria-pressed',!!i===isLong));
  bars.replaceChildren();
  source.folios.forEach((_,i)=>{
    const marks=grouped(i).flatMap(g=>g.marks);
    counts[i]=marks.length;
    leafArt[i]=sheet(marks);
    const bar=document.createElement('span');
    bar.className='bar';bar.ariaHidden='true';
    const count=document.createElement('b');
    count.textContent=counts[i];
    const col=document.createElement('i');
    bar.style.setProperty('--height','max(2px, calc((100% - 30px)*'+counts[i]/counts[0]+'))');
    const key=document.createElement('small');
    key.textContent=i+1;
    bar.append(count,col,key);bars.append(bar);
  });
  $('#startLine').hidden=isLong;
  updatePageLabels();
}
function updatePageLabels(){
  const three=sum(counts.slice(0,3)),num=sum(counts);
  const part=(100*three/num).toFixed(1)+'%';
  const title=$('#paperTitle');
  if(longOnly)title.replaceChildren(tr('稿子长了，','Even in longer drafts,'),el('br'),tr('开头还是最密。',' most marks come early.'));
  else title.replaceChildren(tr('第一个问号，','The first question mark'),el('br'),tr('落在第一页。',' fell on page one.'));
  $('#pageStory').textContent=source.pageStory[+longOnly][+english]
    .replace('{part}',part).replace('{total}',fmt(num));

  choosePage(folio,false);
}
$$('#cohorts button').forEach((btn,i)=>btn.onclick=()=>{if(longOnly!==!!i)chooseCohort(!!i)});
$('#prevPage').onclick=()=>choosePage(folio-1);
$('#nextPage').onclick=()=>choosePage(folio+1);
onAxis(bars,15,()=>folio,choosePage);
function pickBar(e,animate){
  const b=bars.getBoundingClientRect(),p=clamp(Math.floor((e.clientX-b.left)/b.width*16),0,15);
  if(p!==folio)choosePage(p,animate);
}
bars.onpointerdown=e=>{bars.setPointerCapture(e.pointerId);pickBar(e,true)};
bars.onpointermove=e=>{if(bars.hasPointerCapture(e.pointerId))pickBar(e,false)};
let startX;
stack.onpointerdown=e=>{startX=e.clientX;stack.setPointerCapture(e.pointerId)};
stack.onpointerup=e=>{
  if(!stack.hasPointerCapture(e.pointerId))return;
  const delta=e.clientX-startX;
  const rightHalf=e.clientX>stack.getBoundingClientRect().left+stack.clientWidth/2;
  choosePage(folio+(abs(delta)>20?delta<0?1:-1:rightHalf?1:-1));
};
chooseCohort(false);
new ResizeObserver(pageStack).observe(stack);

// Both spreads advance on demand. A second click can reverse a move in progress.
{
  const roman=getComputedStyle(folioRoot).getPropertyValue('--roman'),verm='#ed4c2f',leaf='#fffefb';
  const dark=()=>document.documentElement.dataset.theme==='dark';
  const plotInk=()=>dark()?'#efefed':inks.black,plotRed=()=>dark()?'#ff826b':inks.red;
  function spreadSteps(id,steps,describe,draw){
    const section=$(id),art=section.querySelector('.storyArt'),canvas=art.querySelector('canvas');
    const title=section.querySelector('h2'),copy=section.querySelector('.lede');
    const [primary,next,other]=section.querySelector('.storyActions').children;
    const detail=section.querySelector('.textJump');
    let step=0,point=0,frame,ctx,w,h;
    function paint(){
      ctx.clearRect(0,0,w,h);
      draw(ctx,w,h,point);
    }
    function resize(){
      w=canvas.clientWidth;h=canvas.clientHeight;
      ctx=fitCanvas(canvas,w,h);
      paint();
    }
    function show(i){
      step=i;
      const [heading,summary,action,shortcut]=steps()[i];
      const parts=heading.split(/([\d,.]+|\n)/).filter(Boolean);
      title.replaceChildren(...parts.map(s=>s==='\n'?el('br'):/^\d/.test(s)?el('em','',s):s));
      copy.textContent=summary;
      const followFocus=document.activeElement===primary||document.activeElement===next;
      primary.hidden=i===2;next.hidden=i!==2;
      if(!primary.hidden)primary.querySelector('span').textContent=action;
      if(followFocus)(next.hidden?primary:next).focus({preventScroll:true});
      art.setAttribute('aria-label',heading.replace('\n',tr('',' '))+' '+action);
      other.textContent=shortcut||action;
      describe(i,detail);
    }
    function go(target){
      clearPoint();cancelAnimationFrame(frame);
      const from=point,started=performance.now(),duration=target===0?720:target===2?1250:1100;
      show(target);
      strikeSound(id==='#retrace'?'paper':'back');
      function tick(now){
        const t=reduce.matches?1:clamp((now-started)/duration,0,1);
        point=mix(from,target,t);paint();
        if(t<1)frame=requestAnimationFrame(tick);
      }
      tick(started);
    }
    primary.onclick=art.onclick=()=>go((step+1)%3);
    other.onclick=()=>go(step?0:2);
    storyEntry[section.id]=()=>{
      cancelAnimationFrame(frame);
      point=0;show(0);paint();
    };
    refreshSpreads.push(()=>show(step));
    new MutationObserver(paint).observe(document.documentElement,{attributeFilter:['data-theme']});
    show(0);resize();
    new ResizeObserver(resize).observe(art);
  }

  // Each arc joins two consecutive marks within one document and one date.
  const backward=marks.filter((m,i)=>m.same&&m.di===marks[i-1]?.di&&m.page<marks[i-1].page);
  const returns=backward.filter(m=>m.page===1);
  const landing=returns.find(m=>m.date==='09-21'&&marks[m.id-2].page===9);
  const pair=[marks[landing.id-2],landing];
  const paths=Array.from({length:source.folios.length},()=>new Map());
  for(const m of backward){
    const row=paths[marks[m.id-2].page];
    row.set(m.page,(row.get(m.page)||0)+1);
  }
  function drawArcs(c,w,h,t){
    const dx=w*.9/14,x=p=>w*.05+(p-1)*dx,y=h*.74;
    const sheet=min(dx*.89,h*.127);
    c.save();
    c.translate(0,h*.13*(1-travel(t/.5)));
    for(let p=1;p<paths.length;p++){
      c.fillStyle=p===1?inks.red:'#efeee8';
      c.fillRect(x(p)-sheet/2,y,sheet,sheet*1.32);
      c.fillStyle=p===1?leaf:inks.black;
      c.textAlign='center';
      c.font='500 '+max(11,round(sheet*.54))+'px '+roman;
      c.fillText(p,x(p),y+sheet*.85);
      c.fillRect(x(p)-sheet*.26,y+sheet,sheet*.52,.9);
    }
    c.lineCap='round';
    for(const red of [false,true]){
      paths.forEach((row,from)=>row.forEach((count,to)=>{
        if((to===1)!==red)return;
        for(let i=0;i<count;i++){
          const offset=(i+.5)/count-.5;
          const progress=travel((t-.022*(15-from)-.12*(offset+.5))/.55);
          const a=x(from)-offset*sheet*.85,b=x(to)+offset*sheet*.85;
          const rise=h*(.11+.066*(from-to)+offset*.21)*progress;
          c.lineWidth=max(1.15,w/485);
          c.globalAlpha=(red?.86:.3)*progress;
          c.strokeStyle=red?plotRed():plotInk();
          c.beginPath();c.moveTo(a,y);c.bezierCurveTo(a,y-rise,b,y-rise,b,y);c.stroke();
        }
      }));
    }
    c.restore();
  }
  function drawPage(c,w,h,page,focus,visible,back){
    c.save();
    c.shadowColor='#332b1c33';c.shadowBlur=w*.055;c.shadowOffsetY=h*.022;
    c.fillStyle=leaf;c.fillRect(0,0,w,h);
    c.restore();
    c.fillStyle='rgba(42,40,35,'+(.1*(1-focus))+')';
    c.fillRect(0,0,w,h);
    c.fillStyle=inks.black;
    const size=mix(min(w*.194,visible*.8),w*.262,focus);
    c.font=size+'px '+roman;
    c.textAlign=back?'right':'left';
    const inset=mix(min(visible*.3,w*.07),w*.09,focus);
    c.fillText(page,back?w-inset:inset,h*.204);
    c.fillRect(.1*w,.25*h,.8*w,.004*h);
    c.fillRect((back?.1:.7)*w,.174*h,.2*w,.011*h);
    c.fillRect((back?.1:.62)*w,.198*h,.28*w,.006*h);
    const rng=randomSeed(page*251);
    for(let col=0;col<2;col++){
      const x=w*(.1+.42*col);
      for(let j=0;j<24;j++){
        const y=h*(.296+.025*j),heading=j===0||j===16;
        if(!col&&j>=8&&j<15)continue;
        c.fillStyle=heading?'#46443e':'#99978d';
        const length=w*(heading?.26:j%8===7?.19:.365);
        c.fillRect(x,y,length*(.92+rng()*.08),h*(heading?.011:.006));
        c.fillStyle=leaf;
        for(let k=0;k<3;k++)c.fillRect(x+length*rng(),y,w*.012,h*.008);
      }
    }
    c.fillStyle='#605f57';
    for(let j=0;j<7;j++){
      const bar=(.025+.095*rng())*h;
      c.fillRect(w*(.12+.046*j),h*.635-bar,w*.031,bar);
    }
    c.fillRect(.095*w,.64*h,.374*w,.004*h);
    c.fillRect(.1*w,.924*h,.8*w,.002*h);
  }
  function drawPages(c,w,h,t){
    const front=8*(1-t),ph=min(h*.725,w*.485),pw=ph*.73;
    const reach=min(w*.3,w*.49-.55*pw-.16*ph);
    const room=pw*clamp((.29-reach*.2175/pw)*6,0,1)*.13;
    const pages=Array.from({length:9},(_,n)=>{
      const q=n/4-1,active=max(0,1-abs(n-front));
      const extra=n===0||n===8?0:room*(8*t-n)/7;
      const x=.5*w+reach*(q*.87+.11*(1-2*t))+extra;
      const y=h*.49+(q*q-.42)*ph*.079-active*ph*.047;
      return {n,x,y,angle:.216*q+(.5-t)*.18,scale:1+.093*active,active};
    });
    function pin(page,u,v){
      const x=(u-.5)*pw*page.scale,y=(v-.5)*ph*page.scale,a=page.angle;
      return [page.x+cos(a)*x-sin(a)*y,page.y+sin(a)*x+cos(a)*y];
    }
    const start=pin(pages[8],.852,.49),end=pin(pages[0],.91,.344);
    pages.sort((a,b)=>abs(b.n-front)-abs(a.n-front));
    for(const p of pages){
      c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.scale(p.scale,p.scale);
      c.translate(-pw/2,-ph/2);
      drawPage(c,pw,ph,p.n+1,p.active,reach*.2175,p.n>front+.6);
      if(p.n===8){
        c.fillStyle=inks.red;
        for(let j=0;j<3;j++)c.fillRect(.535*pw,(.49+j*.025)*ph,(j===2?.177:.268)*pw,.012*ph);
      }
      if(p.n===0&&t>.78){
        c.strokeStyle=inks.red;c.lineWidth=max(1.75,pw*.014);
        c.setLineDash([(pw*1.66+ph*.282)*(t-.78)/.22,3*pw]);
        c.strokeRect(pw*.079,ph*.278,pw*.83,ph*.141);
      }
      c.restore();
    }
    const sweep=travel(t/.8),x=mix(w*.076,end[0],sweep),y=mix(h*.76,end[1],sweep);
    const offset=max(0,end[0]/w-.32),thickness=max(2.8,w*.0057);
    c.save();c.beginPath();c.moveTo(...start);
    c.bezierCurveTo(w*.975,start[1]+.06*h,w*.952,h*.99,w*.655,h*.863);
    c.bezierCurveTo(w*mix(.425,.34,t),h*mix(.77,.74,t),w*mix(.26,.63+offset,t),h*mix(.395,.15,t),w*mix(.21,.39+offset,t),h*mix(.628,.34,t));
    c.bezierCurveTo(w*mix(.127,.243+offset,t),h*mix(.917,.46,t),w*mix(.39,.43+offset,t),h*mix(.878,.75,t),w*mix(.307,.49+offset,t),h*mix(.617,.57,t));
    c.bezierCurveTo(w*mix(.23,.585+offset,t),h*mix(.383,.32,t),mix(w*.095,x+w*.045,t),mix(h*.427,y-h*.06,t),x,y);
    c.lineCap='round';c.lineWidth=thickness;c.strokeStyle=verm;c.stroke();
    c.lineWidth=.9;c.setLineDash([1.2,2.4]);c.strokeStyle='#fff1d984';c.stroke();c.restore();
    for(const point of [start,[x,y]]){
      dot(c,...point,thickness*1.78,inks.red);
      dot(c,...point,thickness*.8,leaf);
    }
  }
  spreadSteps('#retrace',()=>english?[
    ['Page 9.\nWhere next?', 'Nearly ten at night on September 21. I’d just written '+pair[0].n+' characters on page nine. Half a minute later, I drew a box in the same draft.', 'Turn the page','All the returns'],
    ['Back to\npage one.', 'A few pages on, a sentence at the beginning suddenly seemed worth another look. How often did I turn back?', 'Count them','Back to page 9'],
    ['Back to page one,\n31 times.', 'Some marks on page one came later. Of '+backward.length+' turns back, '+returns.length+' landed on the first page. Trace a red line to see where I’d been.', 'Start again']
  ]:[
    ['改到第 9 页，\n下一笔在哪儿？','9 月 21 日，快晚上十点了。第九页上刚写下 '+pair[0].n+' 个字符。半分钟后，同一份稿子上又多了一个方框。','翻过去看','看全年折返'],
    ['又回到了\n第一页。','往后读了好几页，开头有句话，忽然值得回去再看一眼。这样的折返，一年里有多少次？','数一数','回到第 9 页'],
    ['回到第一页，\n一共 31 次。','原来，第一页上也有从后面折回来的笔迹。全年 '+backward.length+' 次往回翻，其中 31 次落在第一页。顺着红线往回看，还能找到前一笔写在哪一页。','再翻一次']
  ],(i,detail)=>{
    const group=i===2?returns:pair,m=i===2?returns[0]:pair[i];
    const tag=i===2?tr('回到第一页','Back to page one'):tr('9 月 21 日的折返','September 21');
    detail.textContent=i===2?tr('逐笔看这 '+returns.length+' 次折返','Explore all '+returns.length+' returns'):timeOf(m.s)+'　·　'+kindOf(m);
    linkMark(detail,m,group,tag);
  },(c,w,h,t)=>{
    const fade=travel((t-1)/.32);
    if(fade<1){
      c.save();c.globalAlpha=1-fade;drawPages(c,w,h,travel(t));c.restore();
    }
    if(t>1)drawArcs(c,w,h,t-1);
  });

  // Keep the reference line at 100 metres. All distances come from the day totals.
  let metres=0;
  const lengths=days.map(d=>metres+=d.mm/1000);
  const crossing=lengths.findIndex(x=>x>=100),before=lengths[crossing-1];
  const after=lengths[crossing];
  const dateAt=i=>Date.parse('2026-'+days[i].day);
  const gap=(dateAt(crossing)-dateAt(crossing-1))/86400000-1;
  function marker(c,w,h,t,tip,y){
    const enter=travel(t/.22),pause=travel((t-.83)/.17)*(1-travel((t-1)/.15));
    const leave=travel((t-1.78)/.22);
    const size=min(w/730,h/264),s=size*(1-.49*enter-.24*pause);
    c.save();
    c.translate(mix(w/2-141*size,tip,enter)+w*.22*leave,mix(h/2+39*size,y,enter)-(.14*pause+.18*leave)*h);
    c.rotate(-.265-.124*enter);c.scale(s,s);
    c.globalAlpha=1-enter;
    c.fillStyle='#f2a085';
    c.fill(new Path2D('M-172 7L-164 -12H8L3 9Z'));
    c.fillStyle=verm;c.fillRect(-172,7,176,2);
    c.globalAlpha=1-leave;
    function part(x,y,width,height,r,color){
      c.fillStyle=color;c.beginPath();c.roundRect(x,y,width,height,r);c.fill();
    }
    c.fillStyle=verm;c.fill(new Path2D('M-4 9L3 -12H23V9Z'));
    const body=plotInk(),lettering=dark()?inks.black:leaf;
    part(17,-16,68,32,4,body);
    part(51,-29,65,58,6,body);
    part(423,-37,28,74,9,body);
    part(87,-43,349,86,10,body);
    part(99,-43,19,86,0,verm);
    part(402,-43,14,86,0,verm);
    for(let i=0;i<4;i++)part(59+i*6,-17,2,34,1,lettering);
    c.fillStyle=lettering;c.font='italic 46px '+roman;c.fillText('Marginalia',143,13,200);
    c.fillStyle=verm;c.fillRect(353,-12,31,22);
    for(let i=0;i<3;i++)dot(c,359+9.5*i,-1,2.4,leaf);
    c.restore();
  }
  function drawDistance(c,w,h,t){
    const start=w*.059,unit=w*.008,finish=start+unit*100,y=h*.52;
    const length=before*travel((t-.22)/.61)+(after-before)*travel((t-1.15)/.31)+(metres-after)*travel((t-1.46)/.32);
    const tip=start+length*unit;
    if(t>0){
      c.save();
      c.globalAlpha=travel(t/.22);
      c.textAlign='center';c.fillStyle=plotInk();
      c.font='italic '+clamp(w*.023,16,34)+'px '+roman;
      const top=y-h*.2,bottom=y+h*.2;
      for(let n=0;n<=110;n++){
        const major=n%25===0,px=start+n*unit;
        if(w<490&&!major&&n%5)continue;
        line(c,[px,top],[px,top+h*(major?.067:n%5?.012:.031)],major?'#55564e':'#a9a799',major?1.3:.8);
        if(major&&(w>=490||n%50===0))c.fillText(n+(n===100?' m':''),px,top-13);
      }
      line(c,[0,top],[w,top],'#827d6f');
      line(c,[0,bottom],[w,bottom],'#827d6f');
      line(c,[start,top],[start,bottom],'#827d6f');
      if(length>0){
        const radius=h*.066;
        c.fillStyle='#ef9676';
        c.beginPath();c.moveTo(start,y-radius);c.lineTo(tip,y-radius);
        c.lineTo(max(start,tip-radius*.4),y+radius);c.lineTo(start,y+radius);c.fill();
        for(let j=0;j<12;j++){
          const tint=j===11?verm:'rgba(165,47,23,'+(.095+.06*sin(j*13))+')';
          const yy=y-radius+2*radius*j/11;
          line(c,[start,yy],[max(start,tip-radius*.4*j/11),yy],tint,j===11?2:.9);
        }
      }
      const side=h*.4/16;
      c.fillStyle=plotInk();
      for(let j=0;j<16;j++)c.fillRect(finish-side*(j%2),top+j*side,side,side);
      if(length>8){
        c.textAlign='right';c.fillStyle=plotRed();
        c.font='italic '+clamp(w*.046,27,64)+'px '+roman;
        c.fillText(length.toFixed(2)+' m',max(tip,start+145),bottom+h*.2);
      }
      c.restore();
    }
    if(t<2)marker(c,w,h,t,tip,y);
  }
  spreadSteps('#hundred',()=>english?[
    ['How far can one\nhighlighter go?', 'Of '+returns.length+' returns to page one, only that one left a box. On '+returns.filter(m=>m.kind===1).length+' others I used a highlighter. Would the year’s 924 highlights stretch a hundred meters?', 'Join the lines','See the distance'],
    [(100-before).toFixed(2)+' meters to go.', 'On October 11, I was a few steps from the hundred-meter line. Then the pen stood still for '+gap+' days.', 'Keep going','Back to the start'],
    [(metres-100).toFixed(2)+' meters\npast the line.', 'On November 12, I picked up the pen and added '+(after-before).toFixed(2)+' meters in a day. Six days later the last highlight brought the line to '+metres.toFixed(2)+' meters.', 'Draw again']
  ]:[
    ['一支荧光笔，\n能画多远？','折回第一页的 '+returns.length+' 次里，只有那一回画了框，另有 '+returns.filter(m=>m.kind===1).length+' 次用的是荧光笔。要是把全年 924 处高亮一行行接起来，够不够一百米？','接成一笔','直接看结果'],
    ['还差 '+(100-before).toFixed(2)+' 米。','10 月 11 日，离百米线只差几步。笔迹却在这里停了整整 '+gap+' 天。','接着画','回到起点'],
    ['过了百米，\n又多出 '+(metres-100).toFixed(2)+' 米。','11 月 12 日，再动笔，一天就添了 '+(after-before).toFixed(2)+' 米。六天后，最后一道高亮把这条线留在了 '+metres.toFixed(2)+' 米。','再划一次']
  ],(i,detail)=>{
    const di=[landing.di,crossing-1,crossing][i],d=days[di];
    const [month,date]=d.day.split('-').map(Number);
    detail.hidden=false;
    detail.textContent=tr(month+' 月 '+date+' 日　·　'+(i?'查看日签':'当天的高亮共 '+(d.mm/1000).toFixed(2)+' 米'),
      monthName(month)+' '+date+' · '+(i?'View day':(d.mm/1000).toFixed(2)+' m highlighted'));
    detail.onclick=()=>openMarkDay(di,'hundred');
  },drawDistance);
}

// A question mark blooms into windborne seeds.
const seeds=$('#seeds'),scatter=$('#scatter');
const punct=sum(source.questions.map((n,i)=>n*i));
const originalTitle=$('#endTitle'),originalPhrase=$('#lastPage p');
const rand=randomSeed(2026);
let seedCtx,seedLayer,turn=0,isBloom=false,windFrame;
// Use a low-discrepancy sequence across the width of the curve.
function shapeQuestion(i) {
  const bulb=74;
  if(i<bulb){
    const a=i*2.399963,r=57*sqrt((i+.5)/bulb);
    return [302+cos(a)*r,532+sin(a)*r];
  }
  const t=(i-bulb+.5)/(punct-bulb);
  const q=(i*.61803398875)%1-.5;
  if(t<.72){
    const a=(.965+1.186*t/.72)*Math.PI;
    const r=150+q*(115+14*cos(a*2));
    return [306+r*cos(a),211+r*sin(a)];
  }
  const v=(t-.72)/.28,u=1-v;
  const x=439*u**3+3*u*u*v*405+3*u*v*v*302+302*v**3;
  const y=279+v*145;
  const dx=3*(-34*u*u-206*u*v);
  const len=Math.hypot(dx,145),span=q*(115-43*v);
  return [x+145/len*span,y-dx/len*span];
}
const seedList=Array.from({length:punct},(_,i)=>{
  const [x,y]=shapeQuestion(i);
  const a=i*2.39996322,z=2*i/punct-1;
  const r=sqrt(1-z*z)*(177+rand()*34);
  const dx=cos(a)*r,dy=sin(a)*r;
  const drift=i%39===0;
  const tx=272+dx,ty=260+dy;
  return {x,y,dx,dy,z,a,drift,tx:drift?420+rand()*147:tx,ty:drift?40+rand()*167:ty,
    size:13+rand()**1.65*9,rot:(rand()-.5)*.7,delay:.29*rand(),bend:(rand()-.6)*230,alpha:rand()*.25+.75};
});
// Gently separate adjacent glyphs along the tighter bends of the question mark.
for(let pass=0;pass<5;pass++){
  for(let i=1;i<seedList.length;i++){
    const a=seedList[i];
    for(let j=max(0,i-55);j<i;j++){
      const b=seedList[j],dx=a.x-b.x,dy=a.y-b.y;
      const minSpace=(a.size+b.size)*.37;
      const dist=sqrt(dx*dx*1.7+dy*dy);
      if(dist>=minSpace||!dist)continue;
      const f=(minSpace-dist)*.48/dist;
      a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f;
    }
  }
}
function dandelion(side){
  const img=surface(side),c=img.getContext('2d');
  c.scale(side/600,side/600);
  const stalk=new Path2D('M275 263 Q326 380 220 612 Q339 380 275 263Z');
  c.fillStyle=inks.black;c.fill(stalk);
  strokes(c,stalk,inks.black,1.2);
  const rand=randomSeed(27);
  for(const s of seedList){
    const {dx,dy,tx,ty,z,a,drift}=s;
    const ratio=.68+.35*z,offset=drift?26:0;
    const baseX=drift?tx-15:272+dx*.048,baseY=drift?ty+offset:260+dy*.048;
    const stem=new Path2D();
    stem.moveTo(baseX,baseY);
    stem.quadraticCurveTo((tx+baseX)/2+z*dy*.055,(ty+baseY)/2-z*dx*.055,tx,ty);
    c.globalAlpha=ratio;
    strokes(c,stem,drift?inks.red:'#4038327d',.8);
    const angle=drift?-1:a;
    const fan=new Path2D();
    for(let k=0;k<13;k++){
      const dir=angle-1.35+2.7*k/12,len=(drift?2:1)*(.64+ratio*.6)*(6+rand()*8);
      const px=tx+cos(dir)*len,py=ty+sin(dir)*len;
      fan.moveTo(tx,ty);
      fan.quadraticCurveTo((tx+px)/2-cos(dir+1)*2,(ty+py)/2-sin(dir+1)*2,px,py);
      dot(c,px,py,rand()*.75,drift?inks.red:'#322e2b');
    }
    strokes(c,fan,drift?inks.red:'#5f54494a',drift?.85:.57);
  }
  c.globalAlpha=1;
  dot(c,272,260,11,inks.red);
  return img;
}
function showSeeds(p){
  const c=seedCtx;
  c.clearRect(0,0,600,600);
  if(p>0){
    c.globalAlpha=p*p;
    c.drawImage(seedLayer,0,0,600,600);
  }
  c.textAlign='center';c.textBaseline='middle';
  for(const s of seedList){
    const t=clamp((p-s.delay)/.71,0,1),f=.5-.5*cos(t*Math.PI);
    const x=mix(s.x,s.tx,f)+sin(Math.PI*f)*s.bend;
    const y=mix(s.y,s.ty,f)-sin(Math.PI*f)*(100+s.bend*.4);
    c.globalAlpha=s.alpha;
    if(f<.99){
      c.save();c.translate(x,y);c.rotate(s.rot+f*4);
      c.font='bold '+round(s.size*(1-.74*f))+'px "Libertinus Serif", Georgia, serif';
      c.fillStyle=s.y>460?'#e33d22':inks.black;
      c.fillText('?',0,0);
      c.restore();
    }else{
      dot(c,x,y,s.drift?2:.55+s.size*.042,s.drift||s.size>19?inks.red:inks.black);
    }
  }
  c.globalAlpha=1;
}
function refreshSeeds(){
  seedCtx=fitCanvas(seeds);
  seedCtx.scale(seeds.clientWidth/600,seeds.clientWidth/600);
  seedLayer=dandelion(seeds.width);
  showSeeds(turn);
}
new ResizeObserver(refreshSeeds).observe(seeds);
function renderEnding(){
  $('#typeLast').hidden=isBloom;
  $('#nextLetter').hidden=!isBloom;
  seeds.setAttribute('role',isBloom?'button':'slider');
  scatter.setAttribute('aria-pressed',isBloom);
  $('#scatter span').textContent=tr(isBloom?'再看问号':'让问号开花',isBloom?'Back to questions':'Let them bloom');
  seeds.ariaLabel=isBloom?tr('问号化成一朵蒲公英','Question marks forming a dandelion'):
    tr(punct+' 个小问号排成一个大问号',punct+' small question marks form a single question mark');
  if(isBloom){
    for(const a of ['aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext'])seeds.removeAttribute(a);
    const title=el('h2'),caption=el('p','lede');
    title.id='endTitle';
    title.append(tr('后来呢？','And then?'),el('br'),tr('得翻到下一稿。','Turn to the next draft.'));
    caption.textContent=source.lastWords[+english];

    $('#lastPage').replaceChildren(title,caption);

  }else{
    seeds.setAttribute('aria-valuemin',1);seeds.setAttribute('aria-valuemax',punct);seeds.setAttribute('aria-valuenow',tracked+1);
    $('#lastPage').replaceChildren(originalTitle,originalPhrase);
  }
}
function changeEnding(){
  clearPoint();
  isBloom=!isBloom;
  renderEnding();
  if(isBloom)strikeSound('bell');
  const start=performance.now(),origin=turn,target=isBloom?1:0;
  cancelAnimationFrame(windFrame);
  if(reduce.matches){turn=target;showSeeds(turn);return}
  function step(t){
    const p=clamp((t-start)/(1550*abs(target-origin)||1),0,1);
    turn=mix(origin,target,p);showSeeds(turn);
    if(p<1)windFrame=requestAnimationFrame(step);
  }
  windFrame=requestAnimationFrame(step);
}
// Read along the hook first, and finish in the red dot.
const seedOrder=seedList.slice(74).concat(seedList.slice(0,74));
let tracked=punct-1;
function questionAt(e){
  const r=seeds.getBoundingClientRect();
  const x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*600/r.height;
  let best=(e.pointerType==='touch'?30:16)**2,found=-1;
  seedOrder.forEach((s,i)=>{
    const dist=(s.x-x)**2+(s.y-y)**2;
    if(dist<best){best=dist;found=i}
  });
  return found;
}
function traceQuestion(i,open=false){
  const {m,pos}=questionMarks[i],tag=tr('第 '+(i+1)+' 个问号','Question '+(i+1));
  const point=seedOrder[i],ratio=seeds.clientWidth/600;
  tracked=i;
  seeds.setAttribute('aria-valuenow',i+1);
  const page=Math.floor((m.note.firstRow+Math.floor(pos/32))/28)+1;
  seeds.setAttribute('aria-valuetext',tr(tag+'，'+markDate(m)+'，纸本第 '+page+' 页',tag+', '+markDate(m)+', typescript page '+page));
  if(open){inspectMark(m,'end',marks,tag,pos);return}
  tracePoint(seeds,$('#pickedSeed'),m,point.x*ratio,point.y*ratio,tag);
}
seeds.onpointermove=e=>{
  if(isBloom||turn||e.pointerType==='touch')return;
  const i=questionAt(e);
  if(i<0)clearPoint();
  else if(i!==tracked||!pointAnchor)traceQuestion(i);
};
seeds.onpointerleave=seeds.onblur=clearPoint;
seeds.onclick=e=>{
  const i=questionAt(e);
  if(!isBloom&&turn===0&&i>=0)traceQuestion(i,true);
  else changeEnding();
};
seeds.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault();
    if(isBloom)changeEnding();else traceQuestion(tracked,true);
    return;
  }
  if(isBloom||turn)return;
  const keys={Home:0,End:punct-1,ArrowRight:tracked+1,ArrowLeft:tracked-1,ArrowUp:tracked+1,ArrowDown:tracked-1};
  if(Object.hasOwn(keys,e.key)){e.preventDefault();traceQuestion(clamp(keys[e.key],0,punct-1))}
};
scatter.onclick=changeEnding;
for(const [id,n,q] of [['#firstTypes',bookmarks.first,0],['#lastTypes',bookmarks.last,questionMarks.length-1]]){
  const strip=$(id);
  for(const ch of n.cells)strip.append(el('i','',ch==='·'?'':ch));
  if(n===bookmarks.last)strip.append(el('i'));
  strip.onclick=()=>traceQuestion(q,true);
}
$('#typeLast').onclick=()=>recreate(bookmarks.last,$('#end'));
$('#fullLetter').onclick=()=>recreate(null,$('#end'));
$('#nextLetter').onclick=()=>{
  keepPlace($('#end'));
  intro.scrollIntoView({behavior:'instant'});
  readyAudio();switchToDraft(true);
};
$('#aboutBottom').onclick=()=>info.showModal();

})();
