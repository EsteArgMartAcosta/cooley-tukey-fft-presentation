/* Four visible Portuguese slides of the heat application, aligned with the verified
   November 2026 experiment. Replaces the legacy heat slide factory; the original
   mathematical FFT kernel is reused. Browser plots are recomputed from that kernel.
   Timings below are labeled as Python experimental measurements, NOT browser timings. */
(function(){
"use strict";
const PI2=2*Math.PI, KAPPA=.1, $=(root,id)=>root.querySelector(id);
const val=x=>Math.sin(x)+.5*Math.sin(3*x);
const exact=(x,t)=>Math.exp(-KAPPA*t)*Math.sin(x)+.5*Math.exp(-9*KAPPA*t)*Math.sin(3*x);
const hot=x=>Math.exp(20*(Math.cos(x)-1));
const fft=window.HeatFFTNumerics.fft;
const node=(tag,attr={},text)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attr))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=String(text);return e;};
const byN=n=>Array.from({length:n},(_,j)=>PI2*j/n);
const solve=(initial,n,t)=>{
  const x=byN(n),data=x.map(initial),F=fft(data,null,false),re=F.re.slice(),im=F.im.slice();
  for(let j=0;j<n;j++){const k=j<=n/2?j:j-n;const a=Math.exp(-KAPPA*k*k*t);re[j]*=a;im[j]*=a;}
  return {x, y:fft(re,im,true).re};
};
window.HeatFFTNumerics={...window.HeatFFTNumerics,initial:val,exact:exact,localizedInitial:hot,solveHeat:solve,diffusivity:KAPPA};
const convergence=[
  {n:8,e:.20480195664720657},{n:16,e:.012842706871946108},
  {n:32,e:9.37238455733791e-8},{n:64,e:1.1102230246251565e-16},
  {n:128,e:2.220446049250313e-16},{n:256,e:2.220446049250313e-16},
  {n:512,e:1.1102230246251565e-16}
];
const bench=[
  {n:16,d:.019318,c:.040101,p:.00724356325},
  {n:32,d:.058614,c:.08609,p:.0073538755},
  {n:64,d:.248946,c:.194725,p:.0080419785},
  {n:128,d:.63158,c:.327355,p:.009304198},
  {n:256,d:1.499053,c:.464896,p:.00624726333},
  {n:512,d:8.873616,c:1.073251,p:.01059056133},
  {n:1024,d:70.96073,c:4.890349,p:.02289579}
];
function rowEquation(label,eq,extra){
  return '<div class="app26-condition"><div class="app26-cond-label">'+label+'</div><div class="app26-math '+(extra||'')+'">'+eq+'</div></div>';
}
function head(kicker,title,sub,num){
  return '<header class="app26-head"><div><div class="app26-kicker">'+kicker+'</div>'+
         '<h2>'+title+'</h2><p>'+sub+'</p></div><span class="app26-index">'+num+' / 16</span></header>';
}
function panel(title,content,cls){
  return '<article class="app26-panel '+(cls||'')+'"><div class="app26-panel-title">'+title+'</div>'+content+'</article>';
}
const scene12=[
  '<section class="scene app26-scene" id="heat-problem" data-scene-title="12 · Heat equation" aria-label="Heat equation, periodic domain, boundary conditions, and initial condition">',
  '<div class="app26-shell">',
  head('APPLICATION · PARTIAL DIFFERENTIAL EQUATION','The problem: <em>heat on a ring</em>','We know the initial temperature profile and want to predict how it evolves over time.',12),
  '<div class="app26-columns">',
  panel('MATHEMATICAL FORMULATION',
    rowEquation('Heat equation','u<sub>t</sub>(x,t) = <b>0.1</b> u<sub>xx</sub>(x,t)','app26-hero-formula')+
    '<div class="app26-duo">'+
    rowEquation('Domain','x ∈ [0, 2π), &nbsp; t &gt; 0')+
    rowEquation('Diffusivity','κ = 0.1 &gt; 0')+'</div>'+
    rowEquation('Periodic boundary conditions','u(0,t) = u(2π,t)<div class="app26-eq-second">u<sub>x</sub>(0,t) = u<sub>x</sub>(2π,t)</div>')+
    rowEquation('Initial condition · validation','u(x,0) = sin(x) + 0.5 sin(3x)','app26-input-formula')+
    '<div class="app26-note"><b>Interpretation:</b> the endpoints are the same point on the ring. Temperature is measured relative to a reference and may be positive or negative.</div>',
    'app26-formulation'),
  panel('ONE PROFILE, TWO FREQUENCIES',
    '<div class="app26-plot-wrap"><svg id="app26-problem-plot" viewBox="0 0 880 420" role="img" aria-label="Initial profile and temperature at the selected time"></svg></div>'+
    '<div class="app26-key"><span><i class="app26-line app26-grey"></i>t = 0</span><span><i class="app26-line app26-green"></i>selected time</span><b id="app26-problem-time">t = 1,00</b></div>'+
    '<div class="app26-range"><span>0</span><input id="app26-problem-slider" type="range" min="0" max="4" step="0.1" value="1" aria-label="Heat evolution time"><span>4</span></div>'+
    '<div class="app26-note">The frequency-3 mode decays faster because the rate is proportional to k².</div>',
    'app26-graph-panel'),
  '</div><div class="app26-bottom">GOAL: compute u(x,t) without integrating a time-dependent ODE at every grid point.</div></div></section>'
].join('');
const scene13=[
  '<section class="scene app26-scene" id="heat-fourier" data-scene-title="13 · Solution with FFT" aria-label="Verified exact solution and FFT–evolution–IFFT workflow">',
  '<div class="app26-shell">',
  head('APPLICATION · THE STRUCTURE BEHIND THE METHOD','From the equation <em>to the FFT</em>','We display the solution and algorithm, emphasizing the mathematical connection.',13),
  '<div class="app26-columns">',
  panel('MATHEMATICAL SOLUTION',
    rowEquation('Each Fourier mode','∂<sub>xx</sub> e<sup>ikx</sup> = −k² e<sup>ikx</sup>')+
    rowEquation('Time-dependent amplitude','A′<sub>k</sub>(t) = −0.1k² A<sub>k</sub>(t)')+
    rowEquation('Mode evolution','A<sub>k</sub>(t) = e<sup>−0.1k²t</sup>A<sub>k</sub>(0)')+
    '<div class="app26-highlight"><div class="app26-cond-label">Exact solution for the two sine waves</div>'+
    '<div class="app26-math app26-exact">u(x,t) = e<sup>−0.1t</sup> sin(x)<br>+ 0.5e<sup>−0,9t</sup> sin(3x)</div></div>'+
    '<p class="app26-explain">The decay exponent of the k = 3 mode is <b>9 times larger</b> than for k = 1.</p>',
    'app26-formulation'),
  panel('ALGORITHM AND VALIDATION',
    '<div class="app26-pipeline">'+
    '<div><small>01 · SAMPLES</small><b>u(xⱼ,0)</b></div><i>→</i>'+
    '<div><small>02 · FFT</small><b>coefficients</b></div><i>→</i>'+
    '<div><small>03 · EVOLUTION</small><b>e<sup>−0.1k²t</sup></b></div><i>→</i>'+
    '<div><small>04 · IFFT</small><b>u(xⱼ,t)</b></div></div>'+
    '<div class="app26-math app26-algorithm">u(t) = IFFT[ e<sup>−0.1k²t</sup> · FFT(u₀) ]</div>'+
    '<div class="app26-plot-wrap app26-plot-short"><svg id="app26-verification-plot" viewBox="0 0 880 350" role="img" aria-label="Analytical solution and 64 FFT points at t = 1"></svg></div>'+
    '<div class="app26-key"><span><i class="app26-line app26-green"></i>analytical solution</span><span><i class="app26-dot"></i>FFT, N = 64</span></div>'+
    '<div class="app26-number"><strong>5.55 × 10<sup>−16</sup></strong><span>Maximum error · t = 1 · NumPy measurement</span></div>'+
    '<div class="app26-note">The FFT computes the coefficients; exponential factors evolve each mode. Speed and accuracy are distinct.</div>',
    'app26-graph-panel'),
  '</div><div class="app26-bottom">COMPLEXITY: two O(N log₂N) transforms plus O(N) elementwise multiplication.</div></div></section>'
].join('');
const scene14=[
 '<section class="scene app26-scene" id="heat-analysis" data-scene-title="14 · Experiments" aria-label="Localized heat diffusion, spatial convergence, and measured runtimes">',
 '<div class="app26-shell">',
 head('NUMERICAL RESULTS · THREE QUESTIONS','Experiments and <em>evidence</em>','We examine accuracy, spatial convergence, and computational speedup.',14),
 '<div class="app26-tabs" role="group" aria-label="Select experiment">',
 '<button type="button" data-app26-tab="0" class="is-active">01 · HEAT PULSE</button>',
 '<button type="button" data-app26-tab="1">02 · CONVERGENCE</button>',
 '<button type="button" data-app26-tab="2">03 · RUNTIME</button></div>',
 '<div class="app26-experiment is-active" data-app26-view="0">',
 panel('LOCALIZED HEAT PULSE · N = 256 · κ = 0.1',
 '<div class="app26-plot-wrap app26-exp-plot"><svg id="app26-hot-chart" viewBox="0 0 900 460" role="img" aria-label="Evolution of a localized heat pulse using the FFT spectral method"></svg></div>'+
 '<div class="app26-key app26-compact-key"><span style="color:#eebc77">t=0</span><span style="color:#b0c3cf">t=0.15</span><span style="color:#6bd4b9">t=0.5</span><span style="color:#60a9e9">t=1.5</span><span style="color:#d4a2d6">t=4</span></div>',
 'app26-graph-panel'),
 panel('INITIAL CONDITION AND INTERPRETATION',
 rowEquation('Second experiment','u(x,0) = e<sup>20(cos(x)−1)</sup>','app26-input-formula')+
 '<p class="app26-explain">A heat pulse concentrated near x = 0 spreads around the ring. Unlike the two-sine case, it involves <b>many Fourier modes</b>.</p>'+
 '<div class="app26-number"><strong>FFT → e<sup>−0.1k²t</sup> → IFFT</strong><span>The same method for more general initial data.</span></div>'+
 '<div class="app26-note">This plot uses a periodic grid with 256 points and no explicit time stepping.</div>',
 'app26-formulation')
 ,'</div>',
 '<div class="app26-experiment" data-app26-view="1">',
 panel('MAXIMUM ERROR VS GRID REFINEMENT',
 '<div class="app26-plot-wrap app26-exp-plot"><svg id="app26-convergence-chart" viewBox="0 0 900 460" role="img" aria-label="Convergence of the spectral heat-pulse solution"></svg></div>',
 'app26-graph-panel'),
 panel('PROTOCOL AND RESULTS',
 rowEquation('Numerical reference','N<sub>ref</sub> = 4096, &nbsp; t = 0.5')+
 rowEquation('Measured error','max<sub>j</sub> |u<sub>N</sub>(xⱼ,t) − u<sub>ref</sub>(xⱼ,t)|')+
 '<div class="app26-result-grid"><div><small>N = 16</small><b>1.28 × 10<sup>−2</sup></b></div><div><small>N = 32</small><b>9.37 × 10<sup>−8</sup></b></div><div><small>N ≥ 64</small><b>≈ 10<sup>−16</sup></b></div></div>'+
 '<p class="app26-explain">Error decreases rapidly under grid refinement and then approaches roundoff precision for this smooth periodic example.</p>'+
 '<div class="app26-note">Errors are compared at the coarse-grid points; the fine-grid reference is numerical, not analytical.</div>',
 'app26-formulation'),
 '</div>',
 '<div class="app26-experiment" data-app26-view="2">',
 panel('MEDIAN TIME PER TRANSFORM · LOG SCALE',
 '<div class="app26-plot-wrap app26-exp-plot"><svg id="app26-benchmark-chart" viewBox="0 0 900 460" role="img" aria-label="Measured runtimes: direct DFT, Python Cooley–Tukey, and NumPy FFT"></svg></div>'+
 '<div class="app26-key app26-compact-key"><span style="color:#ecb07f">Direct DFT</span><span style="color:#6bd4b9">Cooley–Tukey (Python)</span><span style="color:#78aefa">NumPy FFT</span></div>',
 'app26-graph-panel'),
 panel('WHAT WE MEASURED',
 '<div class="app26-result-grid"><div><small>N = 1024 · DFT</small><b>70.96 ms</b></div><div><small>COOLEY–TUKEY</small><b>4.89 ms</b></div><div><small>NumPy FFT</small><b>0.0229 ms</b></div></div>'+
 '<div class="app26-number"><strong>14.5 ×</strong><span>Direct DFT / Cooley–Tukey em Python, N=1024</span></div>'+
 '<p class="app26-explain">Measured in Python: direct DFT with a NumPy matrix (including its construction), custom radix-2 FFT, and the NumPy FFT library. Implementation overheads differ.</p>'+
 '<div class="app26-note">Runtimes depend on hardware and implementation. The theory predicts O(N²) versus O(N log N), not a fixed timing ratio.</div>',
 'app26-formulation'),
 '</div>',
 '<div class="app26-bottom">EXPERIMENTAL CONCLUSION: the FFT accelerates the transform; PDE accuracy depends on grid resolution and the data.</div>',
 '</div></section>'
].join('');
function plotLines(svg,lines,ymin,ymax,opts={}){
 svg.innerHTML='';
 const W=900,H=opts.h||430,L=66,R=26,T=30,B=48,cw=W-L-R,ch=H-T-B;
 const xf=x=>L+cw*x/PI2, yf=y=>T+ch*(ymax-y)/(ymax-ymin);
 for(let i=0;i<=4;i++){
   const y=ymin+(ymax-ymin)*i/4,p=yf(y);
   svg.appendChild(node('line',{x1:L,x2:W-R,y1:p,y2:p,stroke:'#456a5e','stroke-opacity':'.36'}));
   svg.appendChild(node('text',{x:L-11,y:p+4,'text-anchor':'end',class:'app26-axis'},y.toFixed(2)));
 }
 for(let j=0;j<=4;j++){
   const x=PI2*j/4,p=xf(x);svg.appendChild(node('text',{x:p,y:H-13,'text-anchor':'middle',class:'app26-axis'},j===0?'0':j===2?'π':j===4?'2π':j===1?'π/2':'3π/2'));
 }
 lines.forEach(line=>{
   const samples=line.ys||Array.from({length:260},(_,i)=>line.fn(PI2*i/259));
   const d=samples.map((y,i)=>(i?'L':'M')+xf(PI2*i/(samples.length-1)).toFixed(2)+' '+yf(y).toFixed(2)).join(' ');
   svg.appendChild(node('path',{d,fill:'none',stroke:line.color,'stroke-width':line.width||3,'stroke-opacity':line.opacity||1,'stroke-dasharray':line.dash||'','stroke-linejoin':'round'}));
   if(line.dots)line.dots.forEach(p=>svg.appendChild(node('circle',{cx:xf(p.x),cy:yf(p.y),r:4.1,fill:'#ebbf81',stroke:'#0d2520','stroke-width':1})));
 });
 svg.appendChild(node('text',{x:W-R,y:20,'text-anchor':'end',class:'app26-axis-label'},'position x on the ring'));
 svg.appendChild(node('text',{x:L,y:19,class:'app26-axis-label'},opts.ylabel||'temperature u(x,t)'));
}
function plotLog(svg,data,series,yrange,subtitle){
  svg.innerHTML='';const W=900,H=460,L=83,R=34,T=34,B=65,cw=W-L-R,ch=H-T-B;
  const xx=i=>L+cw*i/(data.length-1),yy=v=>T+ch*(yrange[1]-Math.log10(Math.max(1e-19,v)))/(yrange[1]-yrange[0]);
  for(let p=Math.ceil(yrange[0]);p<=Math.floor(yrange[1]);p+=2){
    const y=yy(10**p);svg.appendChild(node('line',{x1:L,y1:y,x2:W-R,y2:y,stroke:'#456a5e','stroke-opacity':'.36'}));
    svg.appendChild(node('text',{x:L-10,y:y+5,'text-anchor':'end',class:'app26-axis'},'10^'+p));
  }
  data.forEach((d,i)=>svg.appendChild(node('text',{x:xx(i),y:H-25,'text-anchor':'middle',class:'app26-axis'},String(d.n))));
  series.forEach(q=>{
    svg.appendChild(node('path',{d:data.map((d,i)=>(i?'L':'M')+xx(i)+' '+yy(d[q.key])).join(' '),fill:'none',stroke:q.color,'stroke-width':3.5}));
    data.forEach((d,i)=>svg.appendChild(node('circle',{cx:xx(i),cy:yy(d[q.key]),r:4.6,fill:q.color,stroke:'#0d2520','stroke-width':1.4})));
  });
  svg.appendChild(node('text',{x:W-R,y:20,'text-anchor':'end',class:'app26-axis-label'},subtitle));
  svg.appendChild(node('text',{x:W-R,y:H-25,'text-anchor':'end',class:'app26-axis-label'},'N'));
}
function controller(element,count=1,onStep=()=>{}){
 let active=false,idx=0;
 const show=n=>{idx=Math.max(0,Math.min(count-1,Number(n)||0));element.querySelectorAll('[data-app26-view]').forEach((e,i)=>e.classList.toggle('is-active',i===idx));element.querySelectorAll('[data-app26-tab]').forEach((e,i)=>{e.classList.toggle('is-active',i===idx);e.setAttribute('aria-pressed',i===idx?'true':'false');});onStep(idx);};
 element.querySelectorAll('[data-app26-tab]').forEach((e,i)=>e.addEventListener('click',()=>show(i)));
 show(0);
 return {activate(){active=true;show(0);},deactivate(){active=false;},next(){if(idx>=count-1)return false;show(idx+1);return true;},previous(){if(idx===0)return false;show(idx-1);return true;},reset(){show(0);},setStep:show,toggleMotion(){},get step(){return idx;}};
}
window.createHeatApplicationScenes=function(){
 const main=document.getElementById('presentation');
 main.insertAdjacentHTML('beforeend',scene12+scene13+scene14);
 const p=main.querySelector('#heat-problem'),f=main.querySelector('#heat-fourier'),a=main.querySelector('#heat-analysis');
 function updateP(t){
   plotLines($(p,'#app26-problem-plot'),[
      {fn:val,color:'#9aa9a9',width:2.5,dash:'10 7'},
      {fn:x=>exact(x,t),color:'#69d9b8',width:4}
    ],-1.6,1.6,{ylabel:'relative temperature'});
   $(p,'#app26-problem-time').textContent='t = '+Number(t).toFixed(2);
 }
 const slider=$(p,'#app26-problem-slider');
 slider.addEventListener('input',()=>updateP(Number(slider.value)));updateP(1);
 const computed=solve(val,64,1);
 plotLines($(f,'#app26-verification-plot'),[
   {fn:x=>exact(x,1),color:'#69d9b8',width:3.7,
    dots:computed.x.map((x,i)=>({x,y:computed.y[i]}))}
 ],-1.35,1.35,{h:350,ylabel:'u(x,1)'});
 const timeColors=['#eebc77','#b0c3cf','#6bd4b9','#60a9e9','#d4a2d6'];
 const ts=[0,.15,.5,1.5,4];
 const hotLines=ts.map((t,i)=>({ys:solve(hot,256,t).y.concat([solve(hot,256,t).y[0]]),color:timeColors[i],width:i===0?3.4:2.8}));
 plotLines($(a,'#app26-hot-chart'),hotLines,0,1.05,{h:460,ylabel:'temperature u(x,t)'});
 plotLog($(a,'#app26-convergence-chart'),convergence,[{key:'e',color:'#6bd4b9'}],[-17,0],'maximum error · t=0.5 · reference N=4096');
 plotLog($(a,'#app26-benchmark-chart'),bench,[{key:'d',color:'#ecb07f'},{key:'c',color:'#6bd4b9'},{key:'p',color:'#78aefa'}],[-3,2],'time per transform (ms) · measured in Python');
 return {problem:controller(p),fourier:controller(f),analysis:controller(a,3)};
};
})();