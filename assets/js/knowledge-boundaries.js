(() => {
const $=id=>document.getElementById(id), N=3138, still=matchMedia('(prefers-reduced-motion: reduce)').matches, root=document.documentElement;
root.classList.add('kb-js');
// One bit per answer, in order of confidence; 1 = wrong. Recovered from the TAPS project's published risk curves.
const bits=h=>Uint8Array.from([...h].flatMap(c=>[...parseInt(c,16).toString(2).padStart(4,'0')].map(Number)).slice(0,N));
const SEL=bits('100000018100400000010000000020000000a4800900000084080210080a1078003840a04006100148001400809000005e870829ad6823b50ef14120e908c1033003f04a3080e9280813401c9dc104a00e0e0d530a022d6afd5b661064223a6713302c087f84df46a9a886418a8648c4941d31a04aa1f7350d1086845d8fbddcf1bbf0cb7d55a5aa10ac3fd2643327b20e79619d63ca3b1bfbcdb36c337eb95e5ee5bb33cf1775df55fdffbaefa737d8b96bfebe3bcf2becefb9ef7cc4dadaffdf4bfdfdf3f79bfdf7dbde7df72259fd71ecdf5bde33db4c575d77dbd5faf6ed9cbeeabf7cbffd9ffefb7ffff77f7bf9577f7777fffbabdef3ffeffffff7af7df6efcfffebaffffdbff7f7dfffdfe7ffbff7af77fffefbf66ffbdfffffff6af7fff7effffffbd6ffeffff7ff77feffffffdc5f7dfff7ffff5fbfbffedffbfecffffffbefe7f79fefffdffefeff7ffbeffe7efffdfffffffffffffdffdfffeffffcfdeefddeffffffffefffafffffdf4efddfffdfffffffffffffffffffffffffffffffffffffffffc'), TAPS=bits('00000000300004a90000422040200a0849440000518404005648060654004c00014000400020042004a24000c8c0802202402100044393848d02941c061a20640e0024592d01f01829c00011442682024082024521c01102214b7188a9011241e0c4047d20d8249209c0d1451488e118a00194cf8ac48f42608c0532b90215305908645ed33b0538d501050243c60236e4fa4580fc621c00fd87e50554b7054033744e5e3f4875ed39ad5e47fbeafd4043c6c1455a1ef259b42b594c4b5f67fd8f48561a6ffd4bf7f7580387bdc9523f7bcdc6fd47bfbf77f7afdeff5fef5bff9b57fca79777af3392aefe7bfefdb9ff3c5fbbdfeadb7daddeff7ffefeff6f5feffdb5bfff7df7cecded3ffb7a77e3fb7f5ffef7effdfffffadfffff7fffdff5ffffffff7fcffdffbf7fdbfdfbecff536f7ff94d7efffbfffe7fffd5f7bd6f7bfff77fffbf6efffef7fffdbfbf6fffffeff7bffbff7fffdefffeff7fefffefffffbfffffffdfbffffffffdd7ffffffffffffffddffffffffffffffffffffffffffffdffdffffffffc');
const cum=a=>{const o=new Uint16Array(N+1);for(let i=0;i<N;i++)o[i+1]=o[i]+a[i];return o}, CS=cum(SEL), CT=cum(TAPS);
let seed=7; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
const perm=[...Array(N).keys()]; for(let i=N-1;i;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]]}
// Before training: the same wrong answers plus 155 more. Answers are not matched across the two models, so which dots change is illustrative.
const PRE=TAPS.slice();{const right=perm.filter(i=>!TAPS[i]);for(let i=0;i<155;i++)PRE[right[i]]=1}
const GA=Math.PI*(3-Math.sqrt(5)), R=i=>Math.sqrt((i+.5)/N), A=i=>(i*GA)%(2*Math.PI);
const D=Array.from({length:N},(_,i)=>{const s=perm[i];let d=A(i)-A(s);d=((d+3*Math.PI)%(2*Math.PI))-Math.PI;return{r0:R(s),a0:A(s),r1:R(i),da:d,lag:rnd()}});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const css=(el,k)=>getComputedStyle(el).getPropertyValue(k).trim();
function fit(c){const r=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);return[g,w,h]}
// p: 0 unmarked, 1 marked (before training, with o.pre), 2 after training, 3 sorted by confidence, 4 line drawn at n
function disc(g,cx,cy,rad,p,o){
  if(rad<=0)return; // the canvas has no width yet
  const mark=clamp(p), train=clamp(p-1), sort=clamp(p-2), cut=clamp(p-3), focus=o.pre?clamp(1-Math.abs(p-2)/.55):0, n=o.n, edge=Math.sqrt(n/N), data=o.data, s=rad*Math.sqrt(1/N)*.72, L=o.lens, layer={};let seen=0,bad=0;
  const put=(k,x,y,r)=>{(layer[k]||(layer[k]=[])).push(x,y,r)};
  for(let i=0;i<N;i++){const d=D[i],t=ease(clamp(sort*1.6-d.lag*.6)),r=d.r0+(d.r1-d.r0)*t,a=d.a0+d.da*t,x=cx+Math.cos(a)*r*rad,y=cy+Math.sin(a)*r*rad,gain=o.pre&&PRE[i]&&!TAPS[i];let w=data[i];if(gain&&train<=d.lag*.98)w=1;
    let shown=mark>=1||mark>d.lag*.9+.05;
    if(L&&p<.5){const q=Math.hypot(x-L.x,y-L.y);if(q<L.r){const k=(1-(q/L.r)**2)*L.m,u=L.x+(x-L.x)*(1+.55*k),v=L.y+(y-L.y)*(1+.55*k);seen++;bad+=w;if(Math.hypot(u-L.x,v-L.y)<L.r)put(w?'w':'d',u,v,s*(1+.8*k));continue}}
    const out=cut>0&&i>=n&&(cut>=1||r>1-(1-edge)*cut);
    put((shown&&w?'w':'d')+(out?'-':focus&&!gain?'~':''),x,y,s*(out?.6:gain?1+.75*focus:1))}
  for(const k in layer){g.fillStyle=k[0]==='w'?o.wrong:o.dot;g.globalAlpha=k.endsWith('-')?.24:k.endsWith('~')?1-.72*focus:1;g.beginPath();const l=layer[k];for(let j=0;j<l.length;j+=3){g.moveTo(l[j]+l[j+2],l[j+1]);g.arc(l[j],l[j+1],l[j+2],0,7)}g.fill()}
  g.globalAlpha=1;
  if(cut>0){g.strokeStyle=o.ink;g.lineWidth=2;g.beginPath();g.arc(cx,cy,rad*(1.03-(1.03-edge)*ease(cut)),0,7);g.stroke()}
  if(L&&p<.5){g.strokeStyle=o.ink;g.lineWidth=1;g.globalAlpha=(1-2*p)*L.m;g.beginPath();g.arc(L.x,L.y,L.r,0,7);g.stroke();
    if(seen>3&&!o.quiet&&L.m===1){const t=`${bad} of ${seen} wrong`;g.font='500 12px Poppins,sans-serif';const m=g.measureText(t).width+20,ty=L.y+L.r+30>g.canvas.height/(Math.min(devicePixelRatio||1,2))?L.y-L.r-17:L.y+L.r+17;g.fillStyle=o.ink;g.beginPath();g.roundRect(L.x-m/2,ty-12,m,24,12);g.fill();g.fillStyle=o.ground;g.textAlign='center';g.textBaseline='middle';g.fillText(t,L.x,ty+1)}g.globalAlpha=1}
}

// colours from the page, so both themes work
const kbEl=document.querySelector('.kb')||document.querySelector('.kb-entry');if(!kbEl)return;let COL;const colours=()=>{COL={dot:css(kbEl,'--kb-dot'),wrong:css(kbEl,'--kb-wrong'),ink:css(kbEl,'--kb-ink'),ground:css(kbEl,'--global-bg-color')}};colours();
const redraws=[];new MutationObserver(()=>{colours();redraws.forEach(f=>f())}).observe(root,{attributes:true,attributeFilter:['data-theme']});addEventListener('resize',()=>redraws.forEach(f=>f()));

// Projects page entry: hover the card and the answers sort, then the line is drawn
{const c=$('kb-entry-disc');if(c){const card=c.closest('.kb-entry');let P=0,target=0,last=0,run=false,live=false;
 const tick=t=>{const dt=Math.min(t-last,250);last=t;const k=1-Math.exp(-dt/(target>P?420:260));P=still||Math.abs(target-P)<.002?target:P+(target-P)*k;
   const[g,w]=fit(c);disc(g,w/2,w/2,w/2-3,P,{...COL,n:1583,data:TAPS,pre:0,lens:null,quiet:1});run=live&&P!==target;if(run)requestAnimationFrame(tick)};
 const wake=()=>{if(!run){run=true;last=performance.now();requestAnimationFrame(tick)}};
 new IntersectionObserver(e=>{live=e[0].isIntersecting;if(live)wake()}).observe(c);
 card.addEventListener('pointerenter',()=>{target=4;wake()});card.addEventListener('pointerleave',()=>{target=1;wake()});
 card.addEventListener('focusin',()=>{target=4;wake()});card.addEventListener('focusout',()=>{target=1;wake()});
 target=P=1;const draw=()=>{if(!run){const[g,w]=fit(c);disc(g,w/2,w/2,w/2-3,P,{...COL,n:1583,data:TAPS,pre:0,lens:null,quiet:1})}};draw();redraws.push(draw);
 // the page it leads to goes on from what is seen here; coming back, the card is as it was at first
 addEventListener('pageswap',()=>sessionStorage.setItem('kb-disc',P));addEventListener('pageshow',e=>{if(e.persisted){P=target=1;draw()}})}}

if($('kb-index')){
// hero: a lens over the answers; the paper groups below switch it to their stage
{const c=$('kb-sky'),lines=[...$('kb-say').children],idx=$('kb-index'),groups=[...idx.querySelectorAll('.kb-index-group')];
 let pt=null,lens=null,last=0,live=false,run=false,target=0,P=0,pin=0;
 // Coming from its card (_includes/page_morph.liquid) every wrong answer shows, as it does there; here the red draws together into the lens.
 let open=0,card=1;const arrive=()=>{if(!root.classList.contains('is-disc'))return;open=1;card=+sessionStorage.getItem('kb-disc')||1;last=performance.now();tick(last)};
 const tick=t=>{const dt=Math.min(t-last,250);last=t;const k=1-Math.exp(-dt/(Math.abs(target-P)>1.5?240:160));P=still||Math.abs(target-P)<.002?target:P+(target-P)*k;
   const air=root.classList.contains('is-disc');if(air)card=1+(card-1)*Math.exp(-dt/200);else if(open)open=Math.max(0,open-dt/1300);
   const[g,w]=fit(c),cx=w/2,rad=w/2-4,lr=rad*.27,wide=ease(open);
   const inside=q=>{const d=Math.hypot(q.x-cx,q.y-cx),m=rad-lr;return d<=m?q:{x:cx+(q.x-cx)*m/d,y:cx+(q.y-cx)*m/d}};
   const go=pt&&Math.hypot(pt.x-cx,pt.y-cx)<rad+lr*.5?inside(pt):still?{x:cx+rad*.3,y:cx+rad*.12}:{x:cx+Math.cos(t/3100)*rad*.42,y:cx+Math.sin(t/2300)*rad*.4};
   const f=Math.min(1,dt/80);lens=lens&&!still?{x:lens.x+(go.x-lens.x)*f,y:lens.y+(go.y-lens.y)*f}:{...go};lens.r=lr+(rad*1.9-lr)*wide;lens.m=Math.max(0,1-wide/.12)**1.5;
   disc(g,cx,cx,rad,air?card:P,{...COL,n:1583,data:TAPS,pre:1,lens});run=live&&(P!==target||(P<.5&&!still));if(run)requestAnimationFrame(tick)};
 const wake=()=>{if(!run){run=true;last=performance.now();requestAnimationFrame(tick)}};
 const show=i=>{if(i===target)return;target=i;groups.forEach((gr,j)=>{gr.classList.toggle('on',j+1===i);gr.querySelector('.kb-index-head').setAttribute('aria-pressed',j+1===i)});idx.classList.toggle('is-live',i>0);lines.forEach((l,j)=>{l.classList.toggle('on',j===i);l.setAttribute('aria-hidden',j!==i)});wake()};
 groups.forEach((gr,j)=>{const head=gr.querySelector('.kb-index-head');
   gr.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(j+1)});gr.addEventListener('focusin',()=>show(j+1));
   head.addEventListener('click',()=>{pin=pin===j+1?0:j+1;groups.forEach((x,k)=>x.classList.toggle('pin',k+1===pin));show(pin||(matchMedia('(hover: hover)').matches?j+1:0))})});
 idx.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')show(pin)});
 idx.addEventListener('focusout',e=>{if(!idx.contains(e.relatedTarget))show(pin)});
 new IntersectionObserver(e=>{live=e[0].isIntersecting;if(live)wake()}).observe(c);
 arrive();addEventListener('pagereveal',arrive);
 c.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();pt={x:e.clientX-b.left,y:e.clientY-b.top};wake()});
 c.addEventListener('pointerleave',()=>{pt=null;wake()});
 c.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();pin=0;groups.forEach(x=>x.classList.remove('pin'));show(0);const b=lens||{x:c.clientWidth/2,y:c.clientWidth/2};pt={x:b.x+d[0]*22,y:b.y+d[1]*22};run=false;tick(performance.now())});
 redraws.push(()=>{run=false;wake();if(still)tick(performance.now())})}

// small discs by the groups: the same answers at that group's stage
{const draw=()=>document.querySelectorAll('[data-disc]').forEach(c=>{const k=+c.dataset.disc,[g,w]=fit(c);disc(g,w/2,w/2,w/2-2,k,{...COL,n:1583,data:TAPS,pre:1,quiet:1})});draw();redraws.push(draw);document.fonts?.ready.then(draw)}

// figures play once when they come into view; with reduced motion they show their end state
{const els=document.querySelectorAll('[data-play]'),go=e=>{e.classList.add('kb-play');e.dispatchEvent(new Event('kb-play'))};if(still||!('IntersectionObserver' in window))els.forEach(go);else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){go(e.target);io.unobserve(e.target)}}),{threshold:.35});els.forEach(e=>io.observe(e))}}

// the curve: one TAPS model at every answer rate; the threshold sweeps once when the figure comes into view
{const svg=$('kb-rc'),pts=[[47.23,46.29],[46.37,36.63],[50.45,37.27],[50.13,37.76],[17.43,34.73]],X=v=>34+v*4.6,Y=v=>176-v*2.3,END=Math.round(.4637*N);
 const path=q=>{let s='';for(let i=32;i<=N;i+=12)s+=(s?'L':'M')+X(i/N*100).toFixed(1)+' '+Y(q[i]/i*100).toFixed(1);return s};
 svg.innerHTML=[0,30,60].map(v=>`<line x1="34" x2="494" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--kb-rule)"/><text x="26" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('')+`<text x="34" y="12">% wrong</text><text x="494" y="194" text-anchor="end">% answered</text><text x="${X(50)}" y="192" text-anchor="middle">50</text><path class="ln a" d="${path(CS)}"/><path class="ln b" d="${path(CT)}"/><g id="kb-cut"><line y1="22" y2="176"/><circle r="5.5"/></g>`+pts.map(p=>`<rect class="sq" x="${X(p[0])-4}" y="${Y(p[1])-4}" width="8" height="8"/>`).join('')+`<text class="nm" x="${X(46.37)-10}" y="${Y(42.5)+4}" text-anchor="end">Abstention training</text><text class="nm" x="494" y="${Y(63)-9}" text-anchor="end">Selective answering</text><text class="nm us" x="${X(80)}" y="${Y(35)}">TAPS</text><text class="rd" id="kb-read" x="494" y="${Y(7)}" text-anchor="end"></text>`;
 const [ln,dot]=$('kb-cut').children,read=$('kb-read'),dials=document.querySelectorAll('.kb-tf .dial');let cur=END,user=false,held=false;
 const set=n=>{cur=n=Math.max(32,Math.min(N,n));const c=n/N,x=X(c*100).toFixed(1),r=CT[n]/n*100,t=`${Math.round(c*100)}% answered, ${Math.round(r)}% of them wrong`;ln.setAttribute('x1',x);ln.setAttribute('x2',x);dot.setAttribute('cx',x);dot.setAttribute('cy',Y(r).toFixed(1));read.textContent='TAPS: '+t;
  svg.setAttribute('aria-valuenow',Math.round(c*100));svg.setAttribute('aria-valuetext',t);dials.forEach(k=>k.setAttribute('cx',(+k.dataset.cx+50-100*c).toFixed(1)))};
 set(END);
 // the pointer takes over from the sweep: hover with a mouse, drag with a finger, arrow keys when focused
 const at=e=>{const b=svg.getBoundingClientRect();return Math.round(((e.clientX-b.left)/b.width*520-34)/460*N)},take=n=>{user=true;set(n)};
 svg.addEventListener('pointerdown',e=>{held=true;svg.setPointerCapture(e.pointerId);take(at(e))});
 svg.addEventListener('pointermove',e=>{if(held||e.pointerType==='mouse')take(at(e))});
 for(const k of['pointerup','pointercancel'])svg.addEventListener(k,()=>held=false);
 svg.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10}[e.key];if(d){e.preventDefault();take(cur+Math.round(d*N/100))}});
 if(!still&&'IntersectionObserver' in window){set(Math.round(.1*N));const io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;io.disconnect();const t0=performance.now()+1500,e=END/N;
  const step=t=>{if(user)return;const u=clamp((t-t0)/3600),f=u<.5?.1+.8*ease(u/.5):.9+(e-.9)*ease((u-.5)/.5);set(Math.round(f*N));if(u<1)requestAnimationFrame(step)};requestAnimationFrame(step)},{threshold:.6});io.observe(svg)}}
}
})();
