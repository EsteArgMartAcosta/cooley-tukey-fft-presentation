/* Application to the periodic 1D heat equation: genuine radix-2 FFT, spectral solution,
   exact reference, second-order centered-difference semidiscretization, and honest operation counts.
   All plots and numerical values are generated locally in the browser; no image assets or benchmarks. */
(function(){
  "use strict";
  const TAU=2*Math.PI;
  const SS='http://www.w3.org/2000/svg';
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const f=x=>2+Math.cos(x)+0.5*Math.cos(4*x);
  const exact=(x,t)=>2+Math.exp(-t)*Math.cos(x)+0.5*Math.exp(-16*t)*Math.cos(4*x);
  const fd=(x,t,n)=>{
    const h=TAU/n;
    const lambda=k=>-4*Math.sin(k*h/2)**2/(h*h);
    return 2+Math.exp(lambda(1)*t)*Math.cos(x)+0.5*Math.exp(lambda(4)*t)*Math.cos(4*x);
  };
  function fft(re0,im0,inverse){
    const n=re0.length, r=re0.slice(), im=(im0||Array(n).fill(0)).slice();
    if(!Number.isInteger(Math.log2(n)))throw Error('Radix-2 FFT requires N=2^m');
    for(let i=1,j=0;i<n;i++){
      let bit=n>>1;
      while(j&bit){j^=bit;bit>>=1;}
      j^=bit;if(i<j){[r[i],r[j]]=[r[j],r[i]];[im[i],im[j]]=[im[j],im[i]];}
    }
    for(let size=2;size<=n;size*=2){
      const theta=(inverse?1:-1)*TAU/size;
      const wr=Math.cos(theta),wi=Math.sin(theta);
      for(let offset=0;offset<n;offset+=size){
        let fr=1,fi=0;
        for(let j=0;j<size/2;j++){
          const a=offset+j,b=a+size/2;
          const tr=fr*r[b]-fi*im[b],ti=fr*im[b]+fi*r[b];
          const ar=r[a],ai=im[a];
          r[a]=ar+tr;im[a]=ai+ti;r[b]=ar-tr;im[b]=ai-ti;
          const nr=fr*wr-fi*wi;
          fi=fr*wi+fi*wr;fr=nr;
        }
      }
    }
    if(inverse)for(let i=0;i<n;i++){r[i]/=n;im[i]/=n;}
    return {re:r,im:im};
  }
  function spectral(n,t){
    const samples=Array.from({length:n},(_,j)=>f(TAU*j/n));
    const F=fft(samples,null,false), re=F.re.slice(),im=F.im.slice();
    for(let j=0;j<n;j++){const k=j<=n/2?j:j-n,w=Math.exp(-k*k*t);re[j]*=w;im[j]*=w;}
    const out=fft(re,im,true);
    return {x:out.re,imag:out.im,F:F};
  }
  function maxError(n,t,kind){
    const vals=kind==='fft'?spectral(n,t).x:null;
    let worst=0;
    for(let j=0;j<n;j++){const x=TAU*j/n,approx=vals?vals[j]:fd(x,t,n);worst=Math.max(worst,Math.abs(approx-exact(x,t)));}
    return worst;
  }
  window.HeatFFTNumerics={fft:fft,initial:f,exact:exact,finiteDifference:fd,spectral:spectral,maxError:maxError};
  function s(tag,props){const e=document.createElementNS(SS,tag);Object.entries(props||{}).forEach(([k,v])=>e.setAttribute(k,String(v)));return e;}
  function nice(v){return v<1e-12?'< 1e−12':v.toExponential(2).replace('e-','×10⁻').replace('e+','×10⁺');}
  function sci(v){const exp=Math.floor(Math.log10(v)),mant=(v/Math.pow(10,exp)).toFixed(2);return mant+' × 10'+(exp===-1?'⁻¹':exp===-2?'⁻²':exp===-3?'⁻³':exp===-4?'⁻⁴':exp===-5?'⁻⁵':'⁻'+Math.abs(exp));}
  function head(kicker,title,summary,num){
    return '<header class="h12-header"><div><div class="h12-eyebrow">'+kicker+'</div>'+
      '<h2 class="h12-title">'+title+'</h2><p class="h12-summary">'+summary+'</p></div>'+
      '<div class="h12-slide-index">APPLICATION<br><strong>'+num+' / 03</strong></div></header>';
  }
  function progress(tag,total){return '<div class="h12-progress"><div class="h12-beat-label">'+tag+'</div><div class="h12-beat-count"><span data-count>01</span> / '+String(total).padStart(2,'0')+'</div><div class="h12-progress-rail"><span data-rail></span></div></div>';}
  const intro=[
    {tag:'THE PHYSICAL QUESTION',t:0,lead:'What happens to an uneven temperature profile?',detail:'Watch the hot and cold regions redistribute. Our goal is to predict the temperature everywhere, at any later time.',formula:'A periodic one-dimensional rod'},
    {tag:'THE DIFFERENTIAL EQUATION',t:0,lead:'Heat flows from hotter regions toward colder ones.',detail:'The second spatial derivative determines the local rate of change. We choose diffusivity equal to 1.',formula:'<i>u</i><sub>t</sub> = <strong><i>u</i><sub>xx</sub></strong>'},
    {tag:'INITIAL CONDITION',t:0,lead:'Start with two waves of different spatial frequency.',detail:'The constant 2 is the mean temperature. The slow wave has frequency 1; the rapid oscillation has frequency 4.',formula:'<i>f</i>(<i>x</i>) = 2 + cos <i>x</i> + ½ cos(4<i>x</i>)'},
    {tag:'SAMPLED INPUT',t:0,lead:'We store the initial profile at 64 equally spaced points.',detail:'Periodic boundary conditions identify the left endpoint with the right. The discrete samples are the inputs to our FFT.',formula:'<i>x</i><sub>j</sub> = 2π<i>j</i> / 64'},
    {tag:'EARLY DIFFUSION',t:0.04,lead:'The small oscillations begin to disappear.',detail:'Move through time: the fourth-frequency component decays sixteen times faster in the exponent than the first-frequency component.',formula:'<i>u</i>(<i>x</i>,<i>t</i>) = 2 + <i>e</i><sup>−t</sup> cos <i>x</i> + ½<i>e</i><sup>−16t</sup> cos(4<i>x</i>)'},
    {tag:'TWO TIME SCALES',t:0.12,lead:'Fast oscillations are suppressed first.',detail:'The frequency-4 amplitude is now much smaller. The low-frequency shape persists longer.',formula:'<i>e</i><sup>−16t</sup> &lt; <i>e</i><sup>−t</sup> for <i>t</i> &gt; 0'},
    {tag:'THE RESULT WE WANT',t:0.32,lead:'Eventually the rod approaches its mean temperature.',detail:'The constant mode is preserved. Now we will obtain this evolution numerically, using the exact Cooley–Tukey algorithm you just studied.',formula:'mean temperature = <strong>2</strong>'}
  ];
  const trans=[
    {tag:'FROM SAMPLES TO FREQUENCIES',t:0,lead:'We already know the tool: the radix-2 FFT.',detail:'Start with 64 samples. Cooley–Tukey computes exactly the same discrete Fourier transform as the direct formula, with fewer operations.',formula:'samples → <strong>FFT</strong> → Fourier coefficients',stage:1},
    {tag:'THE FFT IS NOT THE PDE SOLVER',t:0,lead:'The FFT converts the spatial data into modes.',detail:'Each frequency has its own coefficient. The transformed heat equation will tell us how that coefficient evolves.',formula:'<i>u</i>(<i>x</i>,<i>t</i>) = Σ <i>c</i><sub>k</sub>(<i>t</i>) <i>e</i><sup>ikx</sup>',stage:2},
    {tag:'THE KEY IDENTITY',t:0,lead:'Spatial derivatives become simple multipliers.',detail:'Differentiating a Fourier mode twice multiplies it by minus its frequency squared.',formula:'∂<sub>xx</sub> <i>e</i><sup>ikx</sup> = <strong>−<i>k</i><sup>2</sup></strong> <i>e</i><sup>ikx</sup>',stage:2},
    {tag:'A SIMPLE DIFFERENTIAL EQUATION',t:0,lead:'One independent equation for each frequency.',detail:'The original PDE is now a family of scalar ordinary differential equations.',formula:'<i>c</i>′<sub>k</sub>(<i>t</i>) = −<i>k</i><sup>2</sup> <i>c</i><sub>k</sub>(<i>t</i>)',stage:2},
    {tag:'SOLVE IN FOURIER SPACE',t:0.04,lead:'Every mode receives one exponential factor.',detail:'The mean mode has k = 0 and does not decay. Higher frequencies are damped increasingly strongly.',formula:'<i>c</i><sub>k</sub>(<i>t</i>) = <strong><i>e</i><sup>−k²t</sup></strong> <i>c</i><sub>k</sub>(0)',stage:3},
    {tag:'SEE THE FILTERING',t:0.12,lead:'The fourth mode fades much faster than the first.',detail:'These bars show cosine amplitudes, not raw complex FFT coefficients. There are only two nonzero oscillatory modes.',formula:'<i>a</i><sub>1</sub>(<i>t</i>) = <i>e</i><sup>−t</sup>; &nbsp; <i>a</i><sub>4</sub>(<i>t</i>) = ½<i>e</i><sup>−16t</sup>',stage:3},
    {tag:'RECONSTRUCT IN PHYSICAL SPACE',t:0.12,lead:'Apply the inverse FFT to recover the temperature.',detail:'We multiply the FFT coefficients by their exact time factors and apply the inverse radix-2 transform.',formula:'<i>u</i>(<i>t</i>) = <strong>IFFT</strong>( <i>e</i><sup>−k²t</sup> · FFT(<i>f</i>) )',stage:4},
    {tag:'THE COMPLETE ALGORITHM',t:0.24,lead:'Two fast transforms and a diagonal multiplication.',detail:'FFT is used to enter Fourier space; IFFT is used to leave it. The exponential multipliers solve the evolution in between.',formula:'<strong>FFT</strong> → mode decay → <strong>IFFT</strong>',stage:4}
  ];
  const analysis=[
    {tag:'WHY THE FAST TRANSFORM MATTERS',n:16,lead:'We compare efficiency and numerical accuracy separately.',detail:'Speed comes from Cooley–Tukey. Accuracy comes from the spatial discretization and floating-point arithmetic.',focus:'intro'},
    {tag:'DIRECT DFT',n:16,lead:'The direct transform evaluates N sums with N terms.',detail:'A straightforward DFT uses N² complex products. The count is algebraic, not an invented timing measurement.',focus:'cost'},
    {tag:'COOLEY–TUKEY',n:16,lead:'The same Fourier coefficients require fewer operations.',detail:'A radix-2 FFT has log₂N stages, with N/2 butterflies per stage. This multiplication count includes trivial factors.',focus:'cost'},
    {tag:'64 SAMPLE POINTS',n:64,lead:'At N = 64, the savings are already substantial.',detail:'4096 complex products for the direct DFT, versus 192 butterfly products for the FFT: a factor of about 21.',focus:'cost'},
    {tag:'256 SAMPLE POINTS',n:256,lead:'The advantage grows with the problem size.',detail:'At N = 256, the direct count is 65,536 while the FFT uses 1,024 butterfly products: 64 times fewer.',focus:'cost'},
    {tag:'AN EXACT REFERENCE SOLUTION',n:16,lead:'Numerical analysis also asks: how accurate is the answer?',detail:'Our initial condition has an explicit exact solution. That gives a reliable reference to measure maximum error.',focus:'error'},
    {tag:'SECOND-ORDER FINITE DIFFERENCES',n:16,lead:'Compare with a centered-difference spatial method.',detail:'Here we solve the semidiscrete finite-difference system exactly in time. Its displayed error is purely spatial.',focus:'error'},
    {tag:'GRID REFINEMENT',n:16,lead:'A coarse grid has a visible finite-difference error.',detail:'For the trigonometric example, the Fourier spectral solution is exact at the grid points up to floating-point roundoff.',focus:'error'},
    {tag:'REFINE THE GRID',n:32,lead:'Doubling N reduces the finite-difference error.',detail:'The centered-difference error decreases by roughly a factor of 4, consistent with second-order accuracy.',focus:'error'},
    {tag:'REFINE ONCE MORE',n:64,lead:'At N = 64, the error shrinks again.',detail:'The Fourier spectral result stays near machine precision because every active Fourier mode is exactly resolved.',focus:'error'},
    {tag:'128 POINTS',n:128,lead:'The O(h²) spatial convergence becomes unmistakable.',detail:'The spectral result and the exact answer remain essentially indistinguishable on the plot.',focus:'error'},
    {tag:'THE NUMERICAL TAKEAWAY',n:64,lead:'FFT accelerates Fourier computations; it does not magically improve every method.',detail:'Here the FFT-based spectral method is highly accurate because the smooth periodic data are exactly resolved. Both conclusions matter.',focus:'final'}
  ];
  function panel(label,body,extra){return '<div class="h12-panel '+(extra||'')+'"><div class="h12-panel-top">'+label+'<span class="h12-light"><span class="h12-live-pulse"></span> LIVE MODEL</span></div>'+body+'</div>';}
  const introHTML='<section class="scene heat12-scene" id="heat-problem" data-scene-title="Heat equation: the physical question" aria-label="Animated one-dimensional periodic heat equation and initial temperature sampling">'+
    '<div class="h12-shell">'+head('A NEW ROLE FOR THE FFT','Heat <em>in motion</em>','A physical question anyone can see: how does an uneven temperature profile smooth out?', '01')+
    '<div class="h12-main">'+panel('TEMPERATURE PROFILE · POSITION x ∈ [0, 2π)', 
     '<div class="h12-chart-wrap"><svg id="h12-physical-chart" viewBox="0 0 900 400" aria-label="Animated initial and current temperature curves on a periodic domain"></svg></div>'+
     '<div class="h12-legend"><span><i class="h12-l-initial"></i>initial state</span><span><i class="h12-l-current"></i>temperature at time t</span><span id="h12-sample-caption">CONTINUOUS PROFILE</span></div>'+
     '<div class="h12-rod-shell"><div class="h12-rod-title"><span>THE SAME TEMPERATURE AS A ROD</span><span>PERIODIC BOUNDARY</span></div><div class="h12-rod" id="h12-rod"></div></div>'+
     '<div class="h12-time"><span class="h12-time-name">TIME</span><div class="h12-time-track"><span class="h12-time-progress" id="h12-time-progress"></span><span class="h12-time-thumb" id="h12-time-thumb"></span><input class="h12-time-input" id="h12-time-slider" type="range" min="0" max="0.32" step="0.005" value="0" aria-label="Explore time for heat diffusion"></div><span class="h12-time-val" id="h12-time-val">t = 0.00</span></div>', 'h12-primary')+
     panel('THE MODEL · ONE EQUATION',
       '<div class="h12-aside-main"><div><span class="h12-eyeline" id="h12-intro-tag"></span><h3 class="h12-focus" id="h12-intro-lead"></h3><p class="h12-description" id="h12-intro-detail"></p></div>'+
       '<div class="h12-equation" id="h12-intro-equation"></div>'+
       '<div><div class="h12-panel-top">TWO COSINE WAVES</div><div class="h12-mode-row"><span>k = 1</span><div class="h12-mode-track"><div class="h12-mode-fill" id="h12-mode1"></div></div><strong id="h12-mode1-n"></strong></div>'+
       '<div class="h12-mode-row"><span>k = 4</span><div class="h12-mode-track"><div class="h12-mode-fill" id="h12-mode4"></div></div><strong id="h12-mode4-n"></strong></div></div></div>','h12-aside')+
     '</div>'+progress('PHYSICAL INTERPRETATION',intro.length)+'</div></section>';
  const transHTML='<section class="scene heat12-scene" id="heat-fourier" data-scene-title="Heat equation: Fourier-space solution" aria-label="Animated Fourier mode decay and working Cooley–Tukey FFT and inverse FFT">'+
    '<div class="h12-shell">'+head('THE MATHEMATICAL TRICK','Solve <em>in frequencies</em>','Cooley–Tukey finds the Fourier coefficients. An exponential evolves each mode. The inverse FFT reconstructs the answer.','02')+
    '<div class="h12-main">'+panel('COSINE-MODE AMPLITUDE · ONE-SIDED',
      '<div class="h12-chart-wrap"><svg id="h12-spectrum" class="h12-spectrum-chart" viewBox="0 0 900 420" aria-label="Animated cosine amplitudes at frequencies zero through eight"></svg></div>'+
      '<div class="h12-pipeline"><div class="h12-pipe-box" data-pipe="1"><small>01 · INPUT</small><b>64 samples</b></div>'+
      '<div class="h12-pipe-box" data-pipe="2"><small>02 · COOLEY–TUKEY</small><b>FFT</b></div>'+
      '<div class="h12-pipe-box" data-pipe="3"><small>03 · EVOLVE</small><b>e<sup>−k²t</sup></b></div>'+
      '<div class="h12-pipe-box" data-pipe="4"><small>04 · REBUILD</small><b>Inverse FFT</b></div></div>'+
      '<div class="h12-rod-shell"><div class="h12-rod-title"><span>RECONSTRUCTED TEMPERATURE · N = 64</span><span id="h12-reconstruction-note">t = 0.00</span></div><div class="h12-rod" id="h12-reconstructed-rod"></div></div>','h12-primary')+
      panel('THE ENTIRE DERIVATION',
      '<div class="h12-aside-main"><div><span class="h12-eyeline" id="h12-trans-tag"></span><h3 class="h12-focus" id="h12-trans-lead"></h3><p class="h12-description" id="h12-trans-detail"></p></div>'+
      '<div class="h12-spectral-formula" id="h12-trans-formula"></div>'+
      '<div class="h12-divider"></div><div class="h12-panel-top">EVOLUTION OF THE TWO ACTIVE WAVES</div>'+
      '<div class="h12-k-comparison"><div class="h12-k-box"><small>k = 1 · SLOW MODE</small><strong id="h12-trans-amp1">1.000</strong></div><div class="h12-k-box"><small>k = 4 · FAST MODE</small><strong id="h12-trans-amp4">0.500</strong></div></div>'+
      '<p class="h12-step-foot">Displayed bars are cosine amplitudes. The actual FFT uses complex coefficients.</p></div>','h12-aside')+
      '</div>'+progress('MODE EVOLUTION · EXACT IN TIME',trans.length)+'</div></section>';
  const analysisHTML='<section class="scene heat12-scene" id="heat-analysis" data-scene-title="Heat equation: numerical analysis" aria-label="Exact verification of FFT spectral solution, finite differences, grid convergence, and FFT operation counts">'+
    '<div class="h12-shell">'+head('NUMERICAL ANALYSIS · WHAT THE ALGORITHM DELIVERS','Speed <em>and accuracy</em>','Separate two questions: How much work does the transform require? How close is the numerical solution to the exact solution?','03')+
    '<div class="h12-main">'+panel('MAXIMUM ERROR AT t = 0.08 · GRID REFINEMENT',
      '<div class="h12-matrix-top"><span class="h12-eyeline">CENTERED DIFFERENCES VS FOURIER SPECTRAL</span><span class="h12-light">PERIODIC GRID</span></div>'+
      '<div class="h12-chart-wrap h12-analytics-chart"><svg id="h12-error-chart" viewBox="0 0 900 340" aria-label="Logarithmic finite difference error decreasing with number of grid points"></svg></div>'+
      '<div class="h12-legend"><span><i class="h12-l-initial"></i>second-order differences</span><span><i class="h12-l-current"></i>FFT spectral: near rounding error</span></div>'+
      '<div class="h12-rod-shell"><div class="h12-panel-top">ERROR TABLE · EXACT REFERENCE</div><table class="h12-error-table"><thead><tr><th>N</th><th>FINITE DIFFERENCES</th><th>FFT SPECTRAL</th></tr></thead><tbody id="h12-error-rows"></tbody></table></div>',
      'h12-primary')+
      '<div class="h12-analysis-right">'+panel('OPERATIONS FOR ONE TRANSFORM',
        '<div class="h12-metric-top"><span class="h12-eyeline" id="h12-analysis-tag">DIRECT DFT VS FFT</span><span class="h12-big-number" id="h12-factor">8×</span></div>'+
        '<div class="h12-panel-top">NUMBER OF COMPLEX PRODUCTS · N = <span id="h12-ops-n">16</span></div>'+
        '<div class="h12-op-row"><span>Direct DFT</span><div class="h12-op-track"><div class="h12-op-bar dft" id="h12-dft-bar"></div></div><strong id="h12-dft-n"></strong></div>'+
        '<div class="h12-op-row"><span>Radix-2 FFT</span><div class="h12-op-track"><div class="h12-op-bar fft" id="h12-fft-bar"></div></div><strong id="h12-fft-n"></strong></div>'+
        '<div class="h12-analytics-tabs"><button type="button" class="h12-chip" data-choice="16">N=16</button><button type="button" class="h12-chip" data-choice="64">N=64</button><button type="button" class="h12-chip" data-choice="256">N=256</button></div>'+
        '<div class="h12-meaning">Theoretical complex-product counts—not measured runtimes. Trivial twiddle multiplications are included.</div>','')+
       panel('WHAT THE COMPARISON ACTUALLY MEANS',
        '<span class="h12-eyeline" id="h12-analysis-part"></span><h3 class="h12-focus" id="h12-analysis-lead"></h3>'+
        '<p class="h12-description" id="h12-analysis-detail"></p>'+
        '<div class="h12-stat-note">The finite-difference method is integrated <strong>exactly in time</strong>. Therefore its plotted error is spatial; the FFT spectral result is exact for this resolved trigonometric example up to floating-point roundoff.</div>','')+
       '</div></div>'+progress('OPERATION COUNTS · SPATIAL ERROR',analysis.length)+'</div></section>';
  function initCurve(svg){
    svg.innerHTML='<g>'+Array.from({length:5},(_,i)=>{const y=360-i*72;return '<line class="h12-gridline" x1="55" x2="862" y1="'+y+'" y2="'+y+'"/><text x="14" y="'+(y+5)+'">'+i+'</text>';}).join('')+
    '<text x="58" y="390">0</text><text x="445" y="390">π</text><text x="832" y="390">2π</text>'+
    '<text x="24" y="18">u(x,t)</text></g>'+
    '<path class="h12-reference"/><path class="h12-curve-glow"/><path class="h12-curve"/><g class="h12-dots"></g>';
    return {initial:svg.querySelector('.h12-reference'),glow:svg.querySelector('.h12-curve-glow'),main:svg.querySelector('.h12-curve'),dots:svg.querySelector('.h12-dots')};
  }
  function drawCurve(g,t,showDots){
    const pts=[],q=[];
    for(let j=0;j<=256;j++){
      const x=TAU*j/256,sx=55+807*j/256;
      pts.push((j?'L':'M')+sx.toFixed(2)+' '+(360-72*exact(x,t)).toFixed(2));
      q.push((j?'L':'M')+sx.toFixed(2)+' '+(360-72*f(x)).toFixed(2));
    }
    const d=pts.join(' ');g.initial.setAttribute('d',q.join(' '));g.main.setAttribute('d',d);g.glow.setAttribute('d',d);
    g.dots.innerHTML='';
    if(showDots)for(let j=0;j<64;j+=2){const x=TAU*j/64;g.dots.appendChild(s('circle',{cx:55+807*j/64,cy:360-72*exact(x,t),r:2.7,class:'h12-dot'}));}
  }
  function heatColor(v){
    const q=clamp((v-0.4)/3.3,0,1);
    const hue=174-138*q, sat=49+25*q,light=27+23*q;
    return 'hsl('+hue.toFixed(0)+' '+sat.toFixed(0)+'% '+light.toFixed(0)+'%)';
  }
  function drawRod(element,t,fromFFT){
    const vals=fromFFT?spectral(64,t).x:Array.from({length:64},(_,j)=>exact(TAU*j/64,t));
    const parts=vals.map((v,i)=>heatColor(v)+' '+(100*i/64).toFixed(3)+'%');
    parts.push(heatColor(vals[0])+' 100%');
    element.style.background='linear-gradient(90deg,'+parts.join(',')+')';
  }
  function initSpectrum(svg){
    const g=s('g');svg.appendChild(g);
    for(let i=0;i<5;i++){const y=353-i*77;g.appendChild(s('line',{x1:65,x2:850,y1:y,y2:y,class:'h12-spectral-grid'}));const lab=s('text',{x:20,y:y+5});lab.textContent=(i*.5).toFixed(1);g.appendChild(lab);}
    const bars=[];
    for(let k=0;k<=8;k++){
      const x=85+k*92,rect=s('rect',{x:x,y:353,width:44,height:0,rx:6,class:'h12-spectrum-bar'+(k===4?' h12-special':'')});
      g.appendChild(rect);bars.push(rect);
      const tx=s('text',{x:x+22,y:377,'text-anchor':'middle',class:'h12-spectrum-n'});tx.textContent=String(k);g.appendChild(tx);
    }
    const foot=s('text',{x:812,y:410,'text-anchor':'end'});foot.textContent='spatial frequency k';g.appendChild(foot);
    const title=s('text',{x:65,y:23});title.textContent='cosine amplitude';g.appendChild(title);
    return bars;
  }
  function drawSpectrum(bars,t){
    for(let k=0;k<bars.length;k++){
      const amp=k===0?2:k===1?Math.exp(-t):k===4?.5*Math.exp(-16*t):0;
      const h=clamp(amp/2*308,0,308);
      bars[k].setAttribute('height',h.toFixed(3));
      bars[k].setAttribute('y',(353-h).toFixed(3));
      bars[k].classList.toggle('h12-silent',amp<.01);
    }
  }
  function drawErrorChart(svg){
    svg.innerHTML='';
    const width=790,x0=92,base=292,top=32,labels=[16,32,64,128];
    for(let j=1;j<=4;j++){
      const y=top+(j-1)*(base-top)/3;
      svg.appendChild(s('line',{x1:x0,x2:870,y1:y,y2:y,class:'h12-spectral-grid'}));
      const lab=s('text',{x:12,y:y+5});lab.textContent='10⁻'+j;svg.appendChild(lab);
    }
    const pts=[];
    for(let i=0;i<labels.length;i++){
      const n=labels[i],x=x0+width*i/3,v=maxError(n,.08,'fd');
      const y=top+((Math.log10(v)+1)/(-3))*(base-top);
      pts.push([x,y,n,v]);
    }
    svg.appendChild(s('path',{d:pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' '),class:'h12-reference',style:'stroke-width:3.5;stroke-dasharray:none;opacity:1'}));
    for(const [x,y,n,v] of pts){
      svg.appendChild(s('circle',{cx:x,cy:y,r:6,fill:'#e7c18d',stroke:'#092319','stroke-width':2}));
      const t=s('text',{x:x,y:326,'text-anchor':'middle'});t.textContent='N='+n;svg.appendChild(t);
      const val=s('text',{x:x,y:y-16,'text-anchor':'middle',style:'fill:#e5cb9a;font-size:13px'});val.textContent=v.toExponential(2);svg.appendChild(val);
    }
    const tag=s('text',{x:865,y:20,'text-anchor':'end',style:'font-size:12px;fill:#9edeb9'});tag.textContent='FFT spectral errors < 10⁻¹² (below range)';svg.appendChild(tag);
  }
  function makeController(section,items,handler){
    const counter=section.querySelector('[data-count]'),rail=section.querySelector('[data-rail]');
    let beat=0,active=false,paused=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    let current=0,target=0,frameId=0,last=0;
    function setStep(index){
      beat=clamp(Math.round(Number(index)||0),0,items.length-1);target=items[beat].t||0;
      section.dataset.beat=String(beat);
      counter.textContent=String(beat+1).padStart(2,'0');rail.style.width=100*(beat+1)/items.length+'%';
      section.querySelector('.h12-beat-label').textContent=items[beat].tag;
      handler(beat,current,items[beat],true);
    }
    function loop(ts){
      frameId=0;if(!active||document.hidden)return;
      const dt=last?clamp((ts-last)/1000,0,.07):.016;last=ts;
      if(!paused)current+= (target-current)*(1-Math.exp(-4.4*dt));
      else current=target;
      if(Math.abs(current-target)<.00004)current=target;
      handler(beat,current,items[beat],false);
      frameId=window.requestAnimationFrame(loop);
    }
    function start(){if(!frameId&&active){last=0;frameId=requestAnimationFrame(loop);}}
    function stop(){if(frameId)cancelAnimationFrame(frameId);frameId=0;last=0;}
    document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
    setStep(0);
    return {
      get step(){return beat;},
      activate(){active=true;current=0;setStep(0);start();},
      deactivate(){active=false;stop();},
      next(){if(beat<items.length-1){setStep(beat+1);return true;}return false;},
      previous(){if(beat>0){setStep(beat-1);return true;}return false;},
      reset(){current=0;setStep(0);start();},
      setStep:setStep,
      setTime(value){current=target=clamp(Number(value)||0,0,.32);handler(beat,current,items[beat],false);start();},
      toggleMotion(){paused=!paused;if(paused)current=target;handler(beat,current,items[beat],false);}
    };
  }
  window.createHeatApplicationScenes=function(){
    const main=document.getElementById('presentation');
    main.insertAdjacentHTML('beforeend',introHTML+transHTML+analysisHTML);
    const p1=main.querySelector('#heat-problem'),p2=main.querySelector('#heat-fourier'),p3=main.querySelector('#heat-analysis');
    const g=initCurve(p1.querySelector('#h12-physical-chart'));
    const bars=initSpectrum(p2.querySelector('#h12-spectrum'));
    const introState={beat:-1,t:-1},transState={beat:-1,t:-1},analysisState={beat:-1};
    const I={
      tag:p1.querySelector('#h12-intro-tag'),lead:p1.querySelector('#h12-intro-lead'),
      detail:p1.querySelector('#h12-intro-detail'),eq:p1.querySelector('#h12-intro-equation'),
      val:p1.querySelector('#h12-time-val'),progress:p1.querySelector('#h12-time-progress'),
      thumb:p1.querySelector('#h12-time-thumb'),slider:p1.querySelector('#h12-time-slider'),caption:p1.querySelector('#h12-sample-caption'),
      m1:p1.querySelector('#h12-mode1'),m4:p1.querySelector('#h12-mode4'),
      m1n:p1.querySelector('#h12-mode1-n'),m4n:p1.querySelector('#h12-mode4-n'),
      rod:p1.querySelector('#h12-rod')
    };
    const F={
      tag:p2.querySelector('#h12-trans-tag'),lead:p2.querySelector('#h12-trans-lead'),
      detail:p2.querySelector('#h12-trans-detail'),formula:p2.querySelector('#h12-trans-formula'),
      amp1:p2.querySelector('#h12-trans-amp1'),amp4:p2.querySelector('#h12-trans-amp4'),
      rod:p2.querySelector('#h12-reconstructed-rod'),note:p2.querySelector('#h12-reconstruction-note')
    };
    function updateI(beat,t,item,force){
      if(force||beat!==introState.beat){
        I.tag.textContent=item.tag;I.lead.textContent=item.lead;I.detail.textContent=item.detail;I.eq.innerHTML=item.formula;
        I.caption.textContent=beat>=3?'64 SAMPLED VALUES':'CONTINUOUS PROFILE';
        introState.beat=beat;
      }
      if(!force && Math.abs(introState.t-t)<.0003)return;
      introState.t=t;drawCurve(g,t,beat>=3);drawRod(I.rod,t,false);
      const percent=100*t/.32;
      I.val.textContent='t = '+t.toFixed(2);I.progress.style.width=percent+'%';I.thumb.style.left=percent+'%';I.slider.value=String(t);
      const a=Math.exp(-t),b=.5*Math.exp(-16*t);
      I.m1.style.width=100*a+'%';I.m4.style.width=100*b/.5+'%';
      I.m1n.textContent=a.toFixed(3);I.m4n.textContent=b.toFixed(3);
    }
    function updateF(beat,t,item,force){
      if(force||beat!==transState.beat){
        F.tag.textContent=item.tag;F.lead.textContent=item.lead;F.detail.textContent=item.detail;F.formula.innerHTML=item.formula;
        p2.querySelectorAll('[data-pipe]').forEach(e=>{
          const stage=Number(e.dataset.pipe);
          e.classList.toggle('is-lit',stage===item.stage);
          e.classList.toggle('is-gold',stage===3&&stage===item.stage);
        });
        transState.beat=beat;
      }
      if(!force&&Math.abs(transState.t-t)<.0003)return;
      transState.t=t;drawSpectrum(bars,t);drawRod(F.rod,t,true);
      F.amp1.textContent=Math.exp(-t).toFixed(3);
      F.amp4.textContent=(.5*Math.exp(-16*t)).toFixed(3);
      F.note.textContent='t = '+t.toFixed(2);
    }
    drawErrorChart(p3.querySelector('#h12-error-chart'));
    const rows=p3.querySelector('#h12-error-rows');
    [16,32,64,128].forEach(n=>{
      const row=document.createElement('tr');row.dataset.n=String(n);
      row.innerHTML='<td>'+n+'</td><td>'+maxError(n,.08,'fd').toExponential(3)+'</td><td>'+maxError(n,.08,'fft').toExponential(3)+'</td>';
      rows.appendChild(row);
    });
    const A={
      tag:p3.querySelector('#h12-analysis-tag'),part:p3.querySelector('#h12-analysis-part'),
      lead:p3.querySelector('#h12-analysis-lead'),detail:p3.querySelector('#h12-analysis-detail'),
      factor:p3.querySelector('#h12-factor'),n:p3.querySelector('#h12-ops-n'),
      direct:p3.querySelector('#h12-dft-n'),fast:p3.querySelector('#h12-fft-n'),
      dbar:p3.querySelector('#h12-dft-bar'),fbar:p3.querySelector('#h12-fft-bar')
    };
    function updateA(beat,t,item,force){
      if(!force&&analysisState.beat===beat)return;
      analysisState.beat=beat;A.tag.textContent=item.tag;A.part.textContent=item.tag;A.lead.textContent=item.lead;A.detail.textContent=item.detail;
      const n=item.n,d=n*n,q=(n/2)*Math.log2(n),ratio=d/q;
      A.n.textContent=n.toLocaleString('en-US');A.factor.textContent=ratio.toFixed(1)+'×';
      A.direct.textContent=d.toLocaleString('en-US');A.fast.textContent=q.toLocaleString('en-US');
      A.dbar.style.width='100%';A.fbar.style.width=(100*q/d).toFixed(3)+'%';
      p3.querySelectorAll('[data-choice]').forEach(e=>e.classList.toggle('is-active',Number(e.dataset.choice)===n));
      p3.querySelectorAll('#h12-error-rows tr').forEach(e=>{
        e.style.background=Number(e.dataset.n)===n?'rgba(98,205,151,.12)':'transparent';
        e.style.color=Number(e.dataset.n)===n?'#eaf6dc':'';
      });
    }
    const first=makeController(p1,intro,updateI);
    const second=makeController(p2,trans,updateF);
    const third=makeController(p3,analysis,updateA);
    I.slider.addEventListener('input',e=>first.setTime(e.target.value));
    I.slider.addEventListener('change',e=>e.target.blur());
    p3.querySelectorAll('[data-choice]').forEach(e=>e.addEventListener('click',()=>third.setStep(({16:2,64:3,256:4})[Number(e.dataset.choice)])));
    return {problem:first,fourier:second,analysis:third};
  };
})();