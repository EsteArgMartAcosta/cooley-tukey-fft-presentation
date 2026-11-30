/* IMPA numerical analysis: two cinematic concluding scenes, self-contained SVG and exact mathematical statements. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  const svg = (tag,attrs={},txt) => {
    const el = document.createElementNS(NS,tag);
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
    if (txt!==undefined) el.textContent = String(txt);
    return el;
  };
  const alpha=(x) => clamp(x,0,1);
  const limitSteps=[
    {
      chapter:'MAIN RESULT',lead:'The same DFT, with substantially less work.',
      detail:'Cooley–Tukey computes exactly the same discrete Fourier transform by reusing intermediate results. The gain is asymptotic, not a change in the transformation.',
      formula:'<span>Θ(N²)</span> &nbsp;→&nbsp; <strong>Θ(N log₂N)</strong>',
      hint:'Same transform · more efficient computation',focus:0,alias:false
    },
    {
      chapter:'RADIX-2 REQUIREMENT',lead:'This radix-2 implementation needs powers of two.',
      detail:'The iterative radix-2 method repeatedly halves the input. More general Cooley–Tukey factorizations also handle other composite lengths.',
      formula:'<strong>N = 2<sup>m</sup></strong> &nbsp; for radix-2',
      hint:'Radix-2 is one FFT variant, not the entire family',focus:0,alias:false
    },
    {
      chapter:'MODEL ASSUMPTIONS',lead:'Our heat equation has explicit assumptions.',
      detail:'We study uₜ = 0.1uₓₓ on the periodic interval [0,2π). The validation starts from sin(x)+0.5sin(3x), which contains only two resolved modes.',
      formula:'u(x,0) = sin(x) + 0.5 sin(3x)',
      hint:'κ = 0.1 · periodic data · exact reference solution',focus:1,alias:false
    },
    {
      chapter:'SAMPLING LIMIT',lead:'Sampling can lose information before the FFT.',
      detail:'At N=16 sample points, sin(x) and sin(17x) produce exactly the same samples, although the continuous signals differ. The FFT cannot recover information already lost.',
      formula:'sin(17·2πj/16) = <strong>sin(2πj/16)</strong>',
      hint:'Aliasing: different continuous signals · identical samples',focus:1,alias:true
    },
    {
      chapter:'PDE ACCURACY',lead:'A faster FFT does not guarantee accurate solutions.',
      detail:'For the localized heat pulse, convergence depends on grid resolution and smoothness. Fourier coefficients evolve analytically in time for this linear model, but spatial discretization and roundoff remain.',
      formula:'<strong>FFT speed</strong> ≠ guaranteed accuracy',
      hint:'Separate spatial error, floating-point error and cost',focus:2,alias:false
    },
    {
      chapter:'MEASURED RUNTIME',lead:'Operation counts are not wall-clock timings.',
      detail:'In the recorded Python run at N=1024, direct DFT took 70.96 ms and the custom radix-2 FFT took 4.89 ms, a 14.5× speedup. Results depend on implementations and hardware.',
      formula:'70.96 ms &nbsp;vs.&nbsp; <strong>4.89 ms</strong>',
      hint:'Experiment-specific timings · O(N log N) asymptotic cost',focus:3,alias:false
    }
  ];
  const finaleSteps=[
    {chapter:'THE ORIGINAL COST',lead:'A dense transform <em>repeats work.</em>',
      detail:'Computing N output frequencies directly takes N weighted sums: quadratic arithmetic work.',
      metric:'Direct DFT &nbsp; Θ(N²)',activate:0,time:0},
    {chapter:'THE KEY STRUCTURE',lead:'Symmetry creates <em>reusable answers.</em>',
      detail:'Separating even and odd indices turns one transform into two smaller transforms with paired outputs.',
      metric:'Xₖ = Eₖ + ωₙᵏOₖ &nbsp; · &nbsp; Xₖ₊ₘ = Eₖ − ωₙᵏOₖ',activate:1,time:0},
    {chapter:'THE BUTTERFLY',lead:'Small transforms form <em>a fast network.</em>',
      detail:'Each butterfly shares a complex product and generates complementary outputs; the network reconstructs the DFT without losing information.',
      metric:'N/2 butterflies × log₂N stages',activate:2,time:0},
    {chapter:'THE COMPLEXITY PROOF',lead:'A recursion tree explains <em>the gain.</em>',
      detail:'Each internal level performs O(N) combination work; there are log₂N levels.',
      metric:'T(N) = 2T(N/2) + cN &nbsp;⇒&nbsp; Θ(N log₂N)',activate:3,time:0},
    {chapter:'APPLICATION TO A PDE',lead:'Fourier modes make <em>heat flow simple.</em>',
      detail:'Apply the FFT to the initial temperature, evolve each Fourier mode by its exponential factor, and use IFFT to reconstruct the solution.',
      metric:'ûₖ(t) = e⁻⁰·¹ᵏ²ᵗ ûₖ(0)',activate:4,time:.26},
    {chapter:'WHAT NUMERICAL ANALYSIS ADDS',lead:'We verify <em>both speed and accuracy.</em>',
      detail:'A low operation count is a computational advantage; the comparison to an exact solution and mesh refinement establish accuracy for this specific example.',
      metric:'Complexity ≠ numerical error',activate:5,time:.42},
    {chapter:'THANK YOU',lead:'<em>Thank you.</em>',detail:'David Esteban Martin Acosta · Numerical Analysis · IMPA',
      metric:'Structure → efficiency → reliable computation',activate:6,time:.42}
  ];

  const limitMarkup = [
    '<section class="scene fftend-scene" id="fft-limitations" data-scene-title="Limitations and extensions" aria-label="Animated FFT limitations including spectral assumptions and sampling aliasing">',
    '<div class="fftend-shell"><header class="fftend-header"><div>',
    '<div class="fftend-kicker">CRITICAL INTERPRETATION · NUMERICAL ANALYSIS</div>',
    '<h2 class="fftend-heading">Fast—but <em>under what conditions?</em></h2>',
    '<p class="fftend-subheading">A faster algorithm does not eliminate sampling, modeling or floating-point limitations.</p>',
    '</div><div class="fftend-number">15 / 16</div></header>',
    '<div class="fftend-frame">',
    '<div class="fftend-panel fftend-viz">',
    '<div class="fftend-panel-title"><span>CONTINUOUS SIGNALS · DISCRETE DATA</span><span><i class="fftend-glowdot"></i>16 SAMPLES</span></div>',
    '<div class="fftend-viz-inner"><svg class="fftend-svg" id="fftend-sampling" viewBox="0 0 980 520" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Sampling aliases sin x and sin 17x for sixteen uniformly spaced sample points"></svg></div>',
    '<div class="fftend-viz-caption"><span id="fftend-caption">SAME DFT · LESS REDUNDANT WORK</span><strong id="fftend-alias-status">xⱼ = 2πj/16</strong></div>',
    '</div>',
    '<div class="fftend-panel fftend-main-copy">',
    '<div><div class="fftend-highlight-label" id="fftend-limit-key"></div>',
    '<h3 class="fftend-statement" id="fftend-limit-topic"></h3>',
    '<p class="fftend-explanation" id="fftend-limit-detail"></p></div>',
    '<div class="fftend-math" id="fftend-limit-math"></div>',
    '<div class="fftend-qualifiers" aria-label="Categories of limitations">',
    '<div class="fftend-qualifier" data-q="0"><b>01 · Scope</b><small>Radix-2 and other factorizations</small></div>',
    '<div class="fftend-qualifier" data-q="1"><b>02 · Sampling</b><small>Periodicity, resolution and aliasing</small></div>',
    '<div class="fftend-qualifier" data-q="2"><b>03 · Accuracy</b><small>Discretization and roundoff</small></div>',
    '<div class="fftend-qualifier" data-q="3"><b>04 · Performance</b><small>Operation counts versus runtime</small></div>',
    '</div></div></div>',
    '<div class="fftend-progress"><div class="fftend-progress-text" id="fftend-limit-progress"></div>',
    '<div class="fftend-progress-n" id="fftend-limit-count"></div>',
    '<div class="fftend-progress-track"><span id="fftend-limit-bar"></span></div></div>',
    '</div></section>'
  ].join('');

  const finalMarkup = [
    '<section class="scene fftend-scene" id="fft-conclusion" data-scene-title="Conclusions and thanks" aria-label="Animated synthesis of DFT cost, butterfly FFT and heat equation, ending with thank you">',
    '<div class="fftend-shell fftend-final-shell">',
    '<header class="fftend-header"><div>',
    '<div class="fftend-kicker">THE COMPLETE MATHEMATICAL STORY · COOLEY–TUKEY FFT</div>',
    '<h2 class="fftend-final-title">From a sum to <em>a solver.</em></h2>',
    '<p class="fftend-final-summary">One chain of reasoning: expose the structure, prove the speedup, solve a differential equation.</p>',
    '</div><div class="fftend-number">16 / 16</div></header>',
    '<div class="fftend-final-body">',
    '<svg id="fftend-final-graphic" class="fftend-final-svg" viewBox="0 0 1180 440" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Dense Fourier transform, radix-2 butterfly network, and evolving heat profile"></svg>',
    '<div class="fftend-thanks" id="fftend-thanks" aria-hidden="true">',
    '<div class="fftend-thanks-eyebrow">NUMERICAL ANALYSIS · IMPA</div>',
    '<div class="fftend-thanks-title">Thank <em>you.</em></div>',
    '<div class="fftend-thanks-rule"></div>',
    '<div class="fftend-thanks-person">David Esteban Martin Acosta</div>',
    '</div>',
    '<div class="fftend-final-overlays">',
    '<div class="fftend-math-chips"><span class="fftend-math-chip" id="fftend-chip-dense">O(N²)</span>',
    '<span class="fftend-math-chip" id="fftend-chip-fast">O(N log N)</span>',
    '<span class="fftend-math-chip" id="fftend-chip-pde">uₜ = 0.1uₓₓ</span></div>',
    '<div class="fftend-footerline"><span id="fftend-last-time">t = 0.00</span></div>',
    '</div></div>',
    '<div class="fftend-final-copy" aria-live="polite">',
    '<div class="fftend-highlight-label" id="fftend-last-key"></div>',
    '<h3 class="fftend-final-claim" id="fftend-last-claim"></h3>',
    '<p class="fftend-final-explain" id="fftend-last-detail"></p>',
    '<div class="fftend-final-metric" id="fftend-last-math"></div>',
    '</div>',
    '<div class="fftend-progress"><div class="fftend-progress-text" id="fftend-last-progress"></div>',
    '<div class="fftend-progress-n" id="fftend-last-count"></div>',
    '<div class="fftend-progress-track"><span id="fftend-last-bar"></span></div></div>',
    '</div></section>'
  ].join('');

  function drawSampling(section){
    const g=section.querySelector('#fftend-sampling');
    const axes=svg('g'),first=svg('path',{class:'fftend-wave-a'}),
      second=svg('path',{class:'fftend-wave-b'}),dots=svg('g');
    [103,191,280,369,456].forEach(y=>axes.append(svg('line',{class:'fftend-axis',x1:56,x2:942,y1:y,y2:y})));
    for(let k=0;k<=4;k++){
      const x=56+k*886/4;
      axes.append(svg('line',{class:'fftend-axis',x1:x,x2:x,y1:78,y2:461}));
      axes.append(svg('text',{x,y:489,'text-anchor':'middle'},['0','π/2','π','3π/2','2π'][k]));
    }
    const label=svg('text',{x:63,y:59,class:'fftend-graphlabel'},'Two continuous waves · one sampled sequence');
    g.append(axes,second,first,dots,label);
    function make(freq){
      let path='';
      const n=1100;
      for(let j=0;j<=n;j++){
        const x=TAU*j/n,xx=56+886*j/n,yy=280-126*Math.sin(freq*x);
        path+=(j?' L ':'M ')+xx.toFixed(2)+' '+yy.toFixed(2);
      }
      return path;
    }
    first.setAttribute('d',make(1));
    second.setAttribute('d',make(17));
    const nodes=[];
    for(let j=0;j<16;j++){
      const x=TAU*j/16,xx=56+886*j/16,yy=280-126*Math.sin(x);
      const p=svg('circle',{class:'fftend-sample',cx:xx.toFixed(3),cy:yy.toFixed(3),r:5.4});
      dots.append(p);nodes.push(p);
    }
    second.style.opacity='0';
    return function(alias){
      second.style.opacity=alias?'.78':'0';
      first.style.opacity=alias?'0.96':'1';
      nodes.forEach(node=>node.style.fill=alias?'#f4d296':'#c5f6d9');
      label.textContent=alias?'sin(x) vs sin(17x) · identical 16 samples':'A continuous wave, observed at 16 positions';
    };
  }

  function makeFinalGraphic(section){
    const root=section.querySelector('#fftend-final-graphic'),
      backdrop=svg('g'),denseG=svg('g'),butterflyG=svg('g'),heatG=svg('g');
    const dense=[],wires=[],nodes=[],signalPaths=[],particles=[];
    root.append(backdrop,denseG,butterflyG,heatG);
    // Three fields share a single perspective and a consistent color language.
    [340,758].forEach(x=>backdrop.append(svg('line',{x1:x,y1:28,x2:x,y2:419,stroke:'#739f83','stroke-opacity':'.19'})));
    const title=(x,s)=>root.append(svg('text',{x,y:38,'text-anchor':'middle',class:'fftend-heading-visual'},s));
    title(170,'THE DENSE DFT');title(548,'THE FFT NETWORK');title(961,'HEAT DIFFUSION');
    const y=i=>92+38*i;
    for(let i=0;i<8;i++){
      denseG.append(svg('circle',{cx:54,cy:y(i),r:4.1,class:'fftend-node'}));
      denseG.append(svg('circle',{cx:305,cy:y(i),r:4.1,class:'fftend-node'}));
    }
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const d='M 59 '+y(i)+' C 119 '+y(i)+', 238 '+y(j)+', 301 '+y(j);
      const p=svg('path',{d,class:'fftend-dense'});
      denseG.insertBefore(p,denseG.firstChild);dense.push(p);
    }
    denseG.append(svg('text',{x:169,y:420,'text-anchor':'middle'},'8 × 8 · 64 connections'));
    const xx=[395,485,584,705];
    for(let stage=0;stage<3;stage++){
      const size=2**(stage+1),half=size/2;
      for(let start=0;start<8;start+=size)for(let j=0;j<half;j++){
        const a=start+j,b=a+half;
        for(const s of [a,b])for(const dest of [a,b]){
          const p=svg('path',{d:'M '+xx[stage]+' '+y(s)+' C '+(xx[stage]+31)+' '+y(s)+', '+(xx[stage+1]-31)+' '+y(dest)+', '+xx[stage+1]+' '+y(dest),class:'fftend-wire','data-stage':String(stage+1)});
          butterflyG.append(p);wires.push(p);
        }
      }
    }
    for(let col=0;col<4;col++)for(let i=0;i<8;i++){
      const nd=svg('circle',{cx:xx[col],cy:y(i),r:4.2,class:'fftend-node'});
      butterflyG.append(nd);nodes.push(nd);
    }
    butterflyG.append(svg('text',{x:549,y:420,'text-anchor':'middle'},'3 stages · 4 butterflies each'));
    const hx0=820,hx1=1138,hbottom=356,hheight=224;
    for(let q=0;q<5;q++){
      heatG.append(svg('line',{x1:hx0,y1:137+q*51,x2:hx1,y2:137+q*51,class:'fftend-axis'}));
    }
    const initial=svg('path',{class:'fftend-initial'}),solution=svg('path',{class:'fftend-solution'});
    heatG.append(initial,solution);
    heatG.append(svg('text',{x:979,y:420,'text-anchor':'middle'},'uₜ = uₓₓ · periodic domain'));
    function temperature(x,t){return 2+Math.exp(-t)*Math.cos(x)+.5*Math.exp(-16*t)*Math.cos(4*x);}
    function lineAt(t){
      let p='';
      for(let j=0;j<=150;j++){
        const x=TAU*j/150,yy=hbottom-hheight*(temperature(x,t)/4);
        p+=(j?'L':'M')+(hx0+(hx1-hx0)*j/150).toFixed(3)+' '+yy.toFixed(3)+' ';
      }
      return p;
    }
    initial.setAttribute('d',lineAt(0));
    const particleG=svg('g');butterflyG.append(particleG);
    for(let k=0;k<10;k++){
      const dot=svg('circle',{r:2.6,cx:-10,cy:-10,class:'fftend-particle'});
      particleG.append(dot);particles.push(dot);
    }
    let phase=0;
    return function(step,ts,moving) {
      const active=step.activate;
      for(let i=0;i<dense.length;i++)dense[i].classList.toggle('is-lit',active===0 && i%4===0);
      wires.forEach(p=>p.classList.toggle('is-lit',active>=1));
      nodes.forEach(n=>n.classList.toggle('is-lit',active>=2));
      denseG.style.opacity=active===0?'1':active===6?'.07':'.42';
      butterflyG.style.opacity=active===0?'.15':active===6?'.09':'1';
      heatG.style.opacity=active>=4&&active<6?'1':active===6?'.06':'.28';
      if(moving && active>=1 && active<6) phase=(phase+.004)%1;
      if(active>=4){
        const t=step.time+(moving?.045*Math.sin(phase*TAU):0);
        solution.setAttribute('d',lineAt(Math.max(.01,t)));
      }else solution.setAttribute('d',lineAt(.16));
      for(let k=0;k<particles.length;k++){
        const p=particles[k];
        if(active>=1&&active<6&&moving){
          const wire=wires[(k*7)%wires.length],len=wire.getTotalLength(),pos=(phase+k*.113)%1;
          const v=wire.getPointAtLength(pos*len);
          p.setAttribute('cx',v.x.toFixed(2));p.setAttribute('cy',v.y.toFixed(2));
          p.style.opacity=String(Math.min(1,pos*9,(1-pos)*9)*.84);
        }else p.style.opacity='0';
      }
    };
  }

  function controller(section,steps,paint){
    let idx=0,active=false,motion=!window.matchMedia('(prefers-reduced-motion: reduce)').matches,raf=0;
    function render(force){
      section.dataset.beat=String(idx);
      paint(steps[idx],idx,force,motion);
    }
    function frame(){
      raf=0;if(!active||document.hidden)return;
      render(false);
      raf=requestAnimationFrame(frame);
    }
    function start(){if(active&&!raf&&!document.hidden)raf=requestAnimationFrame(frame);}
    function stop(){if(raf)cancelAnimationFrame(raf);raf=0;}
    document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
    render(true);
    return {
      get step(){return idx;},
      activate(){active=true;idx=0;render(true);start();},
      deactivate(){active=false;stop();},
      next(){if(idx>=steps.length-1)return false;idx++;render(true);return true;},
      previous(){if(idx<=0)return false;idx--;render(true);return true;},
      reset(){idx=0;render(true);start();},
      setStep(n){idx=clamp(Number(n)||0,0,steps.length-1);render(true);start();},
      toggleMotion(){motion=!motion;render(true);}
    };
  }
  window.createFFTFinaleScenes=function(){
    const pres=document.getElementById('presentation');
    if(!pres)throw Error('Presentation root not found');
    pres.insertAdjacentHTML('beforeend',limitMarkup+finalMarkup);
    const l=pres.querySelector('#fft-limitations');
    const c=pres.querySelector('#fft-conclusion');
    const setAlias=drawSampling(l),drawFinal=makeFinalGraphic(c);
    const q=x=>l.querySelector(x),r=x=>c.querySelector(x);
    let lastL=-1,lastC=-1;
    const limitControl=controller(l,limitSteps,(step,i,force,moving)=>{
      if(!force&&i===lastL)return;
      lastL=i;
      q('#fftend-limit-key').textContent=step.chapter;
      q('#fftend-limit-topic').textContent=step.lead;
      q('#fftend-limit-detail').textContent=step.detail;
      q('#fftend-limit-math').innerHTML=step.formula;
      q('#fftend-caption').textContent=step.hint;
      q('#fftend-alias-status').textContent=step.alias?'16 samples · same discrete values':'grid: xⱼ = 2πj/16';
      q('#fftend-limit-count').textContent=String(i+1).padStart(2,'0')+' / '+String(limitSteps.length).padStart(2,'0');
      q('#fftend-limit-progress').textContent=step.chapter;
      q('#fftend-limit-bar').style.width=(100*(i+1)/limitSteps.length)+'%';
      l.querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('is-current',Number(x.dataset.q)===step.focus));
      setAlias(step.alias);
    });
    const finalControl=controller(c,finaleSteps,(step,i,force,moving)=>{
      if(force||lastC!==i){
        lastC=i;
        r('#fftend-last-key').textContent=step.chapter;
        r('#fftend-last-claim').innerHTML=step.lead;
        r('#fftend-last-detail').textContent=step.detail;
        r('#fftend-last-math').innerHTML=step.metric;
        r('#fftend-last-progress').textContent=step.chapter;
        r('#fftend-last-count').textContent=String(i+1).padStart(2,'0')+' / '+String(finaleSteps.length).padStart(2,'0');
        r('#fftend-last-bar').style.width=100*(i+1)/finaleSteps.length+'%';
        r('#fftend-thanks').setAttribute('aria-hidden',String(i!==finaleSteps.length-1));
        ['dense','fast','pde'].forEach((kind,j)=>r('#fftend-chip-'+kind).classList.toggle('is-lit',step.activate>=([0,1,4][j])));
      }
      drawFinal(step,performance.now(),moving);
      r('#fftend-last-time').textContent=step.activate>=4&&step.activate<6?'t ≈ '+step.time.toFixed(2):step.activate===6?'IMPA · Numerical Analysis':'Fourier structure';
    });
    return {limitations:limitControl,conclusion:finalControl};
  };
})();