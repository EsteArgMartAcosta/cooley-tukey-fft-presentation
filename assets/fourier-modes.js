/* Scene 06 — mathematically exact roots, modes, and a 16-point DFT experiment.
   The DFT convention uses exp(-2πikn/N); the vectors v_k use exp(+2πikn/N).
   The displayed experiment is a real signal with nonzero bins 3, 5, 11, 13. */
(function(){
  const NS='http://www.w3.org/2000/svg';
  const n=16, tau=Math.PI*2;
  const make=(tag,attrs={},txt=null)=>{const x=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));if(txt!==null)x.textContent=txt;return x;};
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const spectral=(input,k)=>{
    let re=0,im=0;
    for(let j=0;j<input.length;j++){
      const a=-tau*k*j/input.length;
      re+=input[j]*Math.cos(a);im+=input[j]*Math.sin(a);
    }
    return {re,im,mag:Math.hypot(re,im)};
  };
  const s3=q=>Math.cos(tau*3*q/n);
  const s5=q=>.45*Math.cos(tau*5*q/n);
  const sig=q=>s3(q)+s5(q);
  const samples=Array.from({length:n},(_,i)=>sig(i));
  const DFT=Array.from({length:n},(_,k)=>spectral(samples,k));
  for(const [k,mag] of [[3,8],[13,8],[5,3.6],[11,3.6]]){
    if(Math.abs(DFT[k].mag-mag)>1e-8)throw Error('Incorrect 16-point DFT data: bin '+k);
  }
  window.createFourierModesScene=function(section){
    if(!section)throw Error('Fourier mode scene missing');
    const root=section.querySelector('#fm-unit-svg');
    const rootDots=root.querySelector('#fm-root-dots');
    const modeLines=root.querySelector('#fm-mode-lines');
    const phasorLines=root.querySelector('#fm-phasor-lines');
    const pointer=root.querySelector('#fm-pointer');
    const liveCaption=root.querySelector('#fm-live-caption');
    const kicker=section.querySelector('#fm-math-kicker');
    const title=section.querySelector('#fm-heading');
    const subtitle=section.querySelector('#fm-subtitle');
    const caption=section.querySelector('#fm-bottom-caption');
    const circleLabel=section.querySelector('#fm-circle-label');
    const circleNote=section.querySelector('#fm-geometry-note');
    const little=section.querySelector('#fm-tiny-note');
    const stepNumber=section.querySelector('#fm-current-beat');
    const progress=section.querySelector('#fm-progress-fill');
    const reduced=window.matchMedia('(prefers-reduced-motion:reduce)');
    const phases=[
      ['A basis built from rotation.','The geometry behind each discrete oscillation.','Every root has modulus one.','ROOTS OF UNITY','Sixteen equal rotations.'],
      ['One rotation. Many modes.','A Fourier mode selects a regular orbit of the roots.','The index k determines the rotation step.','THE k-TH OSCILLATION','A step of k = 3.'],
      ['A Fourier coefficient is an inner product.','The conjugate of the mode supplies the negative exponential.','The same DFT now appears as a coordinate of x.','FOURIER COORDINATES','Rotate and combine.'],
      ['Orthogonality is symmetry.','Different modes have cancelling complex inner products.','The phasor sum closes exactly at zero.','ORTHOGONALITY','A closed phasor sum.'],
      ['A signal, made from two oscillations.','Sixteen samples encode two real cosines.','Two frequencies are mixed into one real sequence.','THE SIGNAL','3 and 5 cycles.'],
      ['Every cosine hides a pair of modes.','Euler’s formula produces positive and negative frequencies.','The two cosines generate four complex Fourier modes.','FOUR COMPLEX MODES','Two conjugate pairs.'],
      ['Four peaks. One exact transform.','The spectral values are determined by the original sixteen samples.','X₃ = X₁₃ = 8, and X₅ = X₁₁ = 3.6.','FOURIER SPECTRUM','Exact frequencies.']
    ];
    const c={x:310,y:244,r:169};
    const roots=[];
    for(let j=0;j<n;j++){
      const angle=-tau*j/n;
      const x=c.x+c.r*Math.cos(angle),y=c.y-c.r*Math.sin(angle);
      const r=make('circle',{cx:x,cy:y,r:j===0?5.7:4.5,class:'fm-root-dot'});
      rootDots.appendChild(r);roots.push(r);
    }
    // Mode v_3 uses POSITIVE exponent. With omega_N=e^{-2pi i/N}, these
    // are powers omega_N^{-3n}; the orbit is counterclockwise.
    const v3=Array.from({length:n},(_,j)=>{
      const angle=tau*3*j/n;
      return {x:c.x+c.r*Math.cos(angle),y:c.y-c.r*Math.sin(angle)};
    });
    const modeD=v3.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ');
    const orbit=make('path',{d:modeD,class:'fm-mode-trace'});
    modeLines.appendChild(orbit);
    const brightNodes=Array.from({length:n},(_,i)=>{
      const p=v3[i];const circle=make('circle',{cx:p.x,cy:p.y,r:5,class:'fm-mode-node'});
      modeLines.appendChild(circle);return circle;
    });
    const orbitLength=orbit.getTotalLength();orbit.style.strokeDasharray=String(orbitLength);
    // The phasor identity for <v_3,v_5> is sum exp(+2pi i (5-3)n/16) = 0.
    const tipPos=[{re:0,im:0}];
    for(let j=0;j<n;j++){
      tipPos.push({re:tipPos[j].re+Math.cos(tau*2*j/n),im:tipPos[j].im+Math.sin(tau*2*j/n)});
    }
    const factor=27;
    const tipX=q=>c.x+factor*q.re,tipY=q=>c.y-factor*q.im;
    const phasor=make('path',{d:tipPos.map((p,i)=>(i?'L':'M')+tipX(p).toFixed(2)+' '+tipY(p).toFixed(2)).join(' '),class:'fm-phasor-trace'});
    const target=make('circle',{cx:tipX(tipPos[n]),cy:tipY(tipPos[n]),r:5,class:'fm-phasor-tip'});
    phasorLines.appendChild(phasor);phasorLines.appendChild(target);
    const phasorLen=phasor.getTotalLength();phasor.style.strokeDasharray=String(phasorLen);

    const wave=section.querySelector('#fm-wave-svg');
    const grid=wave.querySelector('#fm-plot-grid');
    const first=wave.querySelector('#fm-wave-first'),second=wave.querySelector('#fm-wave-second'),total=wave.querySelector('#fm-wave-total');
    const markerHolder=wave.querySelector('#fm-sample-dots'),marks=wave.querySelector('#fm-wave-marks');
    const wx=58,wx2=680,wy=224,scale=113;
    const px=q=>wx+(wx2-wx)*q/15,py=v=>wy-scale*v;
    const waveD=fn=>Array.from({length:781},(_,i)=>{
      const q=15*i/780;return (i?'L':'M')+px(q).toFixed(2)+','+py(fn(q)).toFixed(2);
    }).join(' ');
    first.setAttribute('d',waveD(s3));second.setAttribute('d',waveD(s5));total.setAttribute('d',waveD(sig));
    for(const v of [-1.5,0,1.5]){
      const y=py(v);
      grid.appendChild(make('line',{x1:wx,y1:y,x2:wx2,y2:y,class:v===0?'fm-plot-grid-baseline':'fm-plot-grid-line'}));
      grid.appendChild(make('text',{x:wx-13,y:y+5,'text-anchor':'end',class:'fm-chart-text'},String(v)));
    }
    for(const i of [0,4,8,12,15]){
      grid.appendChild(make('line',{x1:px(i),y1:40,x2:px(i),y2:402,class:'fm-plot-grid-line'}));
      marks.appendChild(make('text',{x:px(i),y:423,'text-anchor':'middle',class:'fm-chart-text'},String(i)));
    }
    marks.appendChild(make('text',{x:699,y:425,'text-anchor':'middle',class:'fm-chart-text'},'n'));
    const dots=[];
    for(let i=0;i<n;i++){
      const circle=make('circle',{cx:px(i),cy:py(sig(i)),r:i===0?5.1:4.1,class:'fm-wave-sample','data-sample':i});
      markerHolder.appendChild(circle);dots.push(circle);
    }
    const waveLengths=[first,second,total].map(p=>{const l=p.getTotalLength();p.style.strokeDasharray=l;return l;});

    const spectrumSvg=section.querySelector('#fm-spectrum-svg');
    const spectralGrid=spectrumSvg.querySelector('#fm-spectral-grid');
    const spectralBars=spectrumSvg.querySelector('#fm-spectral-bars');
    const spectralLabels=spectrumSvg.querySelector('#fm-spectral-labels');
    const barX0=47,barX1=650,barBottom=310,barScale=28;
    const bx=k=>barX0+(barX1-barX0)*k/15;
    for(const v of [0,4,8]){
      const y=barBottom-barScale*v;
      spectralGrid.appendChild(make('line',{x1:barX0,y1:y,x2:barX1,y2:y,class:v===0?'fm-spectrum-axis':'fm-spectrum-line'}));
      spectralLabels.appendChild(make('text',{x:barX0-12,y:y+4,'text-anchor':'end',class:'fm-spectrum-label'},String(v)));
    }
    for(let k=0;k<n;k++){
      if(k%2===0||k===15)spectralLabels.appendChild(make('text',{x:bx(k),y:343,'text-anchor':'middle',class:'fm-spectrum-label'},String(k)));
    }
    spectralLabels.appendChild(make('text',{x:675,y:343,'text-anchor':'middle',class:'fm-spectrum-label'},'k'));
    const peakBars=[];
    for(let k=0;k<n;k++){
      const mag=DFT[k].mag;
      if(mag>1e-6){
        const gold=k===5||k===11;
        const line=make('line',{x1:bx(k),x2:bx(k),y1:barBottom,y2:barBottom,class:'fm-spectrum-bar'+(gold?' gold':'')});
        const dot=make('circle',{cx:bx(k),cy:barBottom,r:5.1,class:'fm-spectrum-point'+(gold?' gold':'')});
        const label=make('text',{x:bx(k),y:barBottom-mag*barScale-19,'text-anchor':'middle',class:'fm-spectrum-label'},mag.toFixed(mag===8?0:1));
        spectralBars.append(line,dot);spectralLabels.appendChild(label);
        peakBars.push({k,mag,line,dot,label});
      } else spectralBars.appendChild(make('circle',{cx:bx(k),cy:barBottom,r:2,fill:'#6aa993',opacity:'.5'}));
    }
    let beat=0,active=false,playing=!reduced.matches,manually=false,frame=0,last=0,elapsed=0,beatElapsed=0;
    const holdSecs=[5.8,6.8,7,7.5,7.1,8.4,11];
    function setBeat(next,manual=false){
      const newValue=Math.max(0,Math.min(6,Math.round(Number(next)||0)));
      beat=newValue;section.dataset.beat=String(beat);
      if(manual)manually=true;
      beatElapsed=0;
      const label=phases[beat];title.textContent=label[0];subtitle.textContent=label[1];caption.textContent=label[2];kicker.textContent=label[3];
      circleLabel.textContent=beat===3?'PHASOR SUM':beat===1||beat===2?'FOURIER MODE':'THE UNIT CIRCLE';
      circleNote.textContent=beat===3?'k = 3 · ℓ = 5':beat===1||beat===2?'N = 16 · k = 3':'N = 16';
      liveCaption.textContent=label[4];little.textContent=label[2];stepNumber.textContent=String(beat+1).padStart(2,'0');
      progress.style.width=(((beat+1)/7)*100).toFixed(1)+'%';
      draw();
    }
    function draw(){
      const t=playing?beatElapsed:holdSecs[beat];
      const effectiveRootCount=beat===0?Math.max(1,Math.min(16,Math.floor(t*5)+1)):16;
      roots.forEach((node,i)=>{
        node.style.opacity=i<effectiveRootCount?'1':'.05';
        node.setAttribute('r',i===0?5.7:4.5);
        if(beat===1||beat===2){const index=Math.min(15,Math.floor(t*3.6));const visited=Array.from({length:index+1},(_,j)=>(-3*j+16*20)%16);
          const mark=visited.includes(i);node.style.opacity=mark?'1':'.45';
          node.setAttribute('fill',mark?'#f4d79a':'#a5dfce');
        }else node.setAttribute('fill','#a5dfce');
      });
      modeLines.style.opacity=(beat===1||beat===2)?'1':'0';
      phasorLines.style.opacity=beat===3?'1':'0';
      const modeFraction=beat===1?ease(t/5.0):beat===2?1:0;
      orbit.style.strokeDashoffset=String(orbitLength*(1-modeFraction));
      brightNodes.forEach((node,i)=>node.style.opacity=(i<=Math.round(15*modeFraction)?'.9':'0'));
      const pointerIndex=Math.min(15,Math.max(0,Math.floor(15*modeFraction)));
      const p=beat===1||beat===2?v3[pointerIndex]:rootsCoord(Math.floor(t*4)%16);
      pointer.setAttribute('transform','translate('+(p.x-479).toFixed(2)+' '+(p.y-244).toFixed(2)+')');
      pointer.style.opacity=beat===3?'0':'1';
      phasor.style.strokeDashoffset=String(phasorLen*(1-(beat===3?ease(t/6.5):0)));
      const count=beat===3?Math.min(16,Math.floor(16*ease(t/6.4))):0;
      const tip=tipPos[count];target.setAttribute('cx',tipX(tip));target.setAttribute('cy',tipY(tip));target.style.opacity=count>0?'1':'0';
      // Example: the two harmonics trace first, then the combined sampled data.
      const shown=beat>=4;
      const compProgress=beat===4?ease(t/3.7):1;
      const totalProgress=beat===4?ease((t-1.9)/3.9):1;
      [first,second,total].forEach((path,i)=>path.style.strokeDashoffset=String(waveLengths[i]*(1-(i===2?totalProgress:compProgress))));
      first.style.strokeOpacity=beat===6?'.12':beat===5?'.28':'.8';
      second.style.strokeOpacity=beat===6?'.12':beat===5?'.35':'.86';
      total.style.strokeOpacity=beat===4?'.64':'1';
      dots.forEach((dot,i)=>dot.style.opacity=(shown && i/16<totalProgress)?'1':'0');
      const spectralFrac=beat===6?ease((t-.2)/3.2):0;
      peakBars.forEach(({k,mag,line,dot,label},idx)=>{
        const delay=(k===3?0:k===13?.16:k===5?.35:.53);
        const v=ease(clamp((spectralFrac-delay)/Math.max(.001,1-delay)));
        const y=barBottom-mag*barScale*v;line.setAttribute('y2',String(y));dot.setAttribute('cy',String(y));dot.style.opacity=v>.06?'1':'0';label.style.opacity=v>.85?'1':'0';
      });
    }
    function rootsCoord(j){const a=-tau*j/n;return {x:c.x+c.r*Math.cos(a),y:c.y-c.r*Math.sin(a)};}
    function animate(ms){frame=0;if(!active||document.hidden)return;if(!last)last=ms;
      const delta=Math.min(.1,(ms-last)/1000);last=ms;
      if(playing){elapsed+=delta;beatElapsed+=delta;}
      if(playing && !manually && beat<6 && beatElapsed>holdSecs[beat])setBeat(beat+1);
      draw();if(playing)frame=requestAnimationFrame(animate);
    }
    function schedule(){if(active&&playing&&!frame&&!document.hidden){last=0;frame=requestAnimationFrame(animate);}}
    const visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else schedule();};
    document.addEventListener('visibilitychange',visibility);
    const changeReduced=e=>{playing=!e.matches;manually=true;cancelAnimationFrame(frame);frame=0;draw();schedule();};
    reduced.addEventListener('change',changeReduced);
    setBeat(0);
    return {
      get beat(){return beat;},
      get active(){return active;},
      setBeat,
      activate(){active=true;manually=false;elapsed=0;beatElapsed=0;setBeat(0);schedule();},
      deactivate(){active=false;cancelAnimationFrame(frame);frame=0;},
      next(){if(beat<6){setBeat(beat+1,true);return true;}return false;},
      previous(){if(beat>0){setBeat(beat-1,true);return true;}return false;},
      reset(){manually=false;elapsed=0;beatElapsed=0;cancelAnimationFrame(frame);frame=0;setBeat(0);schedule();},
      toggleMotion(){playing=!playing;cancelAnimationFrame(frame);frame=0;draw();schedule();},
      check(){return {n,roots:rootDots.children.length,magnitudes:peakBars.map(({k,mag})=>({k,mag})),beat};}
    };
  };
})();