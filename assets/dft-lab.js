import { N, SAMPLE_RATE, signal, samples, coefficients, phasorPath, oneSidedAmplitude } from './dft-math.js';

/**
 * Full-bleed scientific stage for the DFT narrative.
 * All plots are driven by the same sampled signal and direct DFT, not illustrative
 * spectrum data. The complex rotation diagram uses the actual DFT terms.
 */
export function createDFTLab(section) {
  const canvas = section.querySelector('#dft-canvas');
  const ctx = canvas.getContext('2d');
  const captionIndex = section.querySelector('#dft-step-number');
  const captionTitle = section.querySelector('#dft-step-title');
  const captionText = section.querySelector('#dft-step-text');
  const modeIndicator = section.querySelector('#dft-selected-k');
  const magnitudeIndicator = section.querySelector('#dft-magnitude');
  const buttons = [...section.querySelectorAll('[data-bin]')];
  const picker = section.querySelector('#dft-frequency-picker');
  picker.inert = true;
  const progressCells = [...section.querySelectorAll('.dft-step-progress > span')];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const content = [
    ['01', 'Observe', 'Two oscillations, 3 Hz and 8 Hz, form a single continuous signal.'],
    ['02', 'Sample', 'At 64 equally spaced instants, the signal becomes x₀, x₁, …, x₆₃.'],
    ['03', 'Rotate', 'Each sample becomes a complex vector, rotated by −2πkn/64.'],
    ['04', 'Reveal', 'The Fourier coefficients recover both frequencies and their amplitudes.'],
  ];
  let step = 0;
  let displayedStep = 0;
  let active = false;
  let motion = !prefersReducedMotion.matches;
  let elapsed = 0;
  let lastTime = 0;
  let animationId = 0;
  let width = 1, height = 1, ratio = 1;
  let selectedBin = 3;
  let path = phasorPath(selectedBin);
  let pathStart = 0;
  let spectrumEntry = 0;
  let lastSpectrumStage = false;
  let chartBox = null;

  const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
  const smooth = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  function ink(alpha = 1) { return `rgba(36, 61, 47, ${alpha})`; }
  function sage(alpha = 1) { return `rgba(63, 120, 95, ${alpha})`; }
  function terracotta(alpha = 1) { return `rgba(181, 111, 79, ${alpha})`; }
  function blue(alpha = 1) { return `rgba(73, 112, 125, ${alpha})`; }
  const serif = '"STIX Two Text", Georgia, serif';
  const sans = '"DM Sans", "Helvetica Neue", sans-serif';

  function line(x1, y1, x2, y2, color, lw = 1) {
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
    ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.stroke();
  }
  function dot(x,y,r,fill) {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle = fill; ctx.fill();
  }
  function text(t,x,y,{size=12,color=ink(.65),align='left',font=sans,weight='400'}={}) {
    ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t,x,y);
  }
  function strokePath(positions, color, lw = 1.7, alpha=1) {
    if (positions.length<2) return;
    ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();
    positions.forEach((p,i)=> i===0?ctx.moveTo(p[0],p[1]):ctx.lineTo(p[0],p[1]));
    ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.stroke();ctx.restore();
  }
  function arrow(x1,y1,x2,y2,color,width=2) {
    line(x1,y1,x2,y2,color,width);
    const a=Math.atan2(y2-y1,x2-x1), head=7;
    ctx.beginPath();ctx.moveTo(x2,y2);
    ctx.lineTo(x2-head*Math.cos(a-.49),y2-head*Math.sin(a-.49));
    ctx.lineTo(x2-head*Math.cos(a+.49),y2-head*Math.sin(a+.49));
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function frameLabel(label,x,y,alpha,sub='') {
    if(alpha<.02)return;
    ctx.save();ctx.globalAlpha=alpha;
    text(label.toUpperCase(),x,y,{size:11,weight:'600',color:ink(.58)});
    if(sub) text(sub,x,y+23,{size:13,color:ink(.87),font:serif});
    ctx.restore();
  }

  function drawWave(reflow, sampleVisibility) {
    const narrow = width < 760;
    const t = narrow ? (step < 2 ? 0 : 1) : smooth(clamp(reflow));
    const x0 = mix(width*.052, width*.05, t);
    const x1 = mix(width*.949, narrow ? width*.95 : width*.354, t);
    const y0 = mix(height*.52, height*.55, t);
    const amplitude = mix(height*.286, height*.245, t);
    const alpha = narrow && step>=2 ? .0 : 1;
    if(alpha===0) return;
    const waveW=x1-x0;
    ctx.save();ctx.globalAlpha=alpha;
    for(let v=-1;v<=1;v+=.5) {
      const y=y0 - v*amplitude;
      line(x0,y,x1,y,ink(v===0?.16:.055),v===0?1.05:.7);
    }
    for(let j=0;j<=4;j++){
      const x=x0+j*waveW/4;
      line(x,y0-amplitude*1.24,x,y0+amplitude*1.22,ink(.046),.75);
    }
    // Components are visible as subtle tonal traces behind the composite signal.
    const paths=[[],[],[]];
    for(let j=0;j<=600;j++){
      const t=j/600, x=x0+t*waveW;
      paths[0].push([x,y0-amplitude*.72*Math.sin(2*Math.PI*3*t)]);
      paths[1].push([x,y0-amplitude*.72*.48*Math.sin(2*Math.PI*8*t)]);
      paths[2].push([x,y0-amplitude*.72*signal(t)]);
    }
    strokePath(paths[0],sage(.15),1.3);
    strokePath(paths[1],terracotta(.18),1.3);
    strokePath(paths[2],sage(.94),2.45);

    const cursor = motion ? (elapsed*.14)%1 : .34;
    const sx=x0+cursor*waveW, sy=y0-amplitude*.72*signal(cursor);
    ctx.setLineDash([3,6]);line(sx,y0-amplitude*1.23,sx,y0+amplitude*1.22,terracotta(.19),1);ctx.setLineDash([]);
    dot(sx,sy,8,terracotta(.08));dot(sx,sy,3.45,terracotta(.94));

    const pointsAlpha=smooth(clamp(sampleVisibility));
    for(let n=0;n<N;n++){
      const start=clamp((pointsAlpha*1.18 - n/N)*5);
      if(start<.005) continue;
      const x=x0+(n/N)*waveW, y=y0-amplitude*.72*samples[n];
      dot(x,y,n%8===0?3.0:2.0,sage(.83*start));
    }
    if(sampleVisibility>.03){
      const a=clamp(sampleVisibility);
      text('x₀',x0,y0+amplitude*1.4,{size:13,color:ink(.7),font:serif});
      text('x₆₃',x1,y0+amplitude*1.4,{size:13,color:ink(.7),font:serif,align:'right'});
    }
    const label = sampleVisibility>.5 ? 'SAMPLED SIGNAL' : 'CONTINUOUS SIGNAL';
    frameLabel(label,x0,height*.115,1,
      sampleVisibility>.5?'xₙ = s(n/64) · n = 0,…,63':'s(t) = sin(2π·3t) + 0.48 sin(2π·8t)');
    text('time',x1,height*.92,{size:11,color:ink(.5),align:'right'});
    ctx.restore();
    return {x0,x1,y0,amplitude};
  }

  function drawPhasor(alpha) {
    if(alpha<.005 || (width<760 && step!==2)) return;
    const narrow=width<760;
    const cx=width*(narrow?.5:.539), cy=height*.56;
    const R=Math.min(width*(narrow?.295:.105),height*(narrow?.315:.30));
    ctx.save();ctx.globalAlpha=alpha;
    frameLabel('COMPLEX ROTATION',narrow?width*.06:width*.408,height*.115,alpha,
      `k = ${selectedBin} · 2Xₖ / 64`);
    // Mathematical complex-plane lattice and unit circle.
    ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);
    ctx.strokeStyle=sage(.25);ctx.lineWidth=1.1;ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy,R*.5,0,Math.PI*2);
    ctx.strokeStyle=sage(.09);ctx.stroke();
    line(cx-R*1.25,cy,cx+R*1.25,cy,ink(.22),1);
    line(cx,cy-R*1.25,cx,cy+R*1.25,ink(.22),1);
    text('Re',cx+R*1.25,cy-11,{size:11,color:ink(.53),font:serif,align:'right'});
    text('Im',cx+9,cy-R*1.3,{size:11,color:ink(.53),font:serif});
    dot(cx,cy,2.6,ink(.72));
    const px = p => cx + p.re*R, py = p => cy - p.im*R;
    const nactive=motion ? Math.min(N,Math.floor(((elapsed-pathStart) % 6.6)/5.4*N)) : N;
    const chosen = path.slice(0,nactive+1);
    const points=chosen.map(p=>[px(p),py(p)]);
    strokePath(points,blue(.55),1.6);
    const full=path[N];
    const ex=px(full),ey=py(full);
    ctx.setLineDash([3,5]);line(cx,cy,ex,ey,terracotta(.37),1.05);ctx.setLineDash([]);
    dot(ex,ey,8,terracotta(.11));dot(ex,ey,4.6,terracotta(.80));
    const tip=path[nactive];
    const prev=path[Math.max(0,nactive-1)];
    if(nactive>0)arrow(px(prev),py(prev),px(tip),py(tip),sage(.93),2.1);
    dot(px(tip),py(tip),5.3,sage(.13));dot(px(tip),py(tip),3.2,sage(.95));
    if(!narrow) {
      text(`n = ${String(nactive).padStart(2,'0')} / 64`,cx-R*1.21,cy+R*1.39,{size:11,color:ink(.67)});
      text(`Aₖ = ${oneSidedAmplitude(selectedBin).toFixed(2)}`,cx+R*1.21,cy+R*1.39,{size:11,color:terracotta(.91),align:'right'});
    }
    ctx.restore();
  }

  function drawSpectrum(alpha) {
    const narrow=width<760;
    if(alpha<.005 || (narrow && step!==3)) return;
    const x0=narrow?width*.11:width*.733;
    const x1=narrow?width*.94:width*.957;
    const yTop=height*.31, yBottom=height*.815;
    const Y=height*.45;
    chartBox={x0,x1,yTop,yBottom};
    ctx.save();ctx.globalAlpha=alpha;
    frameLabel('FREQUENCY DOMAIN',narrow?width*.06:width*.738,height*.115,alpha,
      'one-sided amplitude · 0…32 Hz');
    [0,.5,1].forEach(v=>{
      const y=yBottom-v*Y;
      line(x0,y,x1,y,ink(v===0?.25:.065),v===0?1:.8);
      text(v.toFixed(1),x0-9,y,{size:10,color:ink(.53),align:'right'});
    });
    const chartW=x1-x0;
    const reveal=smooth(clamp(spectrumEntry));
    for(let k=0;k<=32;k++){
      const x=x0+(k/32)*chartW;
      const heightOfBar=Y*clamp(oneSidedAmplitude(k))*reveal;
      const selected=k===selectedBin, peak=k===3||k===8;
      const color=selected?terracotta(.96):peak?sage(.9):blue(.37);
      const lw=selected?Math.max(3,narrow?5:3):peak?3.1:1.45;
      line(x,yBottom,x,yBottom-heightOfBar,color,lw);
      if(heightOfBar>3 && (selected||peak)){
        dot(x,yBottom-heightOfBar,selected?4.3:3.1,selected?terracotta(.98):sage(.92));
      }
    }
    for(const k of [0,8,16,24,32]) {
      const x=x0+k/32*chartW;
      text(`${k}`,x,yBottom+19,{size:11,align:'center',color:ink(.59)});
    }
    text('Hz',x1,yBottom+42,{size:12,align:'right',font:serif,color:ink(.55)});
    const x3=x0+3/32*chartW;
    const x8=x0+8/32*chartW;
    text('3 Hz',x3+4,yBottom-1*Y-18,{size:13,color:sage(.93),font:serif,align:'center'});
    text('8 Hz',x8+8,yBottom-.48*Y-20,{size:13,color:sage(.93),font:serif});
    ctx.restore();
  }

  function drawConnectors(reflow) {
    if(width<760)return;
    const a1=smooth(clamp(reflow-0.43));
    const a2=smooth(clamp(reflow-1.43));
    if(a1<.01 && a2<.01)return;
    const centers=[width*.352,width*.41,width*.69,width*.735];
    ctx.save();ctx.setLineDash([2,7]);
    line(centers[0],height*.55,centers[1],height*.55,blue(a1*.34),1);
    line(centers[2],height*.55,centers[3],height*.55,terracotta(a2*.34),1);
    ctx.setLineDash([]);
    if(a1>.04){const p=(elapsed*.3)%1;dot(mix(centers[0],centers[1],p),height*.55,2.6,sage(a1*.9));}
    if(a2>.04){const p=(elapsed*.24)%1;dot(mix(centers[2],centers[3],p),height*.55,2.6,terracotta(a2*.9));}
    ctx.restore();
  }
  function draw() {
    if(!ctx)return;
    ctx.clearRect(0,0,width,height);
    if(width<760){
      // On small screens, focus on one mathematical view at a time.
      const a=step;
      if(a<=1)drawWave(a, a===1?1:0);
      else if(a===2)drawPhasor(1);
      else drawSpectrum(1);
      return;
    }
    const reflow=displayedStep;
    drawWave(reflow,smooth(clamp(reflow)));
    drawConnectors(reflow);
    drawPhasor(smooth(clamp(reflow-1.32)));
    drawSpectrum(smooth(clamp(reflow-2.27)));
  }

  function animate(timestamp) {
    animationId=0;
    if(!active || document.hidden)return;
    if(!lastTime)lastTime=timestamp;
    const dt=Math.min(0.1,(timestamp-lastTime)/1000);
    lastTime=timestamp;
    if(motion)elapsed+=dt;
    displayedStep=mix(displayedStep,step, motion?clamp(dt*3.3):1);
    spectrumEntry=clamp(spectrumEntry+dt*(motion?.66:5));
    draw();
    animationId=window.requestAnimationFrame(animate);
  }
  function restart(){if(active&&!animationId){lastTime=0;animationId=window.requestAnimationFrame(animate);}}
  function resize(){
    const rect=canvas.getBoundingClientRect();
    width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    ratio=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0); draw();
  }
  function setStep(next){
    const to=Math.max(0,Math.min(3,next));
    if(to===step)return;
    const enteringSpectrum=to===3 && step!==3;
    step=to;
    if(enteringSpectrum) spectrumEntry=0;
    captionIndex.textContent=content[step][0];
    captionTitle.textContent=content[step][1];
    captionText.textContent=content[step][2];
    section.dataset.step=String(step);
    picker.inert = step !== 3;
    progressCells.forEach((cell,i)=>cell.classList.toggle('is-current',i<=step));
    if(!motion) displayedStep=step;
    draw();restart();
  }
  function selectFrequency(k){
    if(!Number.isInteger(k)||k<0||k>32)return;
    selectedBin=k;path=phasorPath(k);
    pathStart=elapsed;
    modeIndicator.textContent=String(k).padStart(2,'0');
    magnitudeIndicator.textContent=oneSidedAmplitude(k).toFixed(2);
    buttons.forEach(button=>{
      const selected=Number(button.dataset.bin)===selectedBin;
      button.classList.toggle('is-active',selected);
      button.setAttribute('aria-pressed',String(selected));
    });
    draw();
  }
  buttons.forEach(button=>button.addEventListener('click',()=>selectFrequency(Number(button.dataset.bin))));
  canvas.addEventListener('pointerdown',e=>{
    if(step!==3 || !chartBox)return;
    const rect=canvas.getBoundingClientRect(), px=e.clientX-rect.left,py=e.clientY-rect.top;
    if(px<chartBox.x0-10||px>chartBox.x1+10||py<chartBox.yTop-15||py>chartBox.yBottom+32)return;
    selectFrequency(Math.max(0,Math.min(32,Math.round(32*(px-chartBox.x0)/(chartBox.x1-chartBox.x0)))));
  });
  canvas.addEventListener('pointermove',e=>{
    const rect=canvas.getBoundingClientRect();const px=e.clientX-rect.left,py=e.clientY-rect.top;
    const inside=step===3&&chartBox&&px>=chartBox.x0-10&&px<=chartBox.x1+10&&py>=chartBox.yTop-15&&py<=chartBox.yBottom+32;
    canvas.style.cursor=inside?'crosshair':'default';
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){window.cancelAnimationFrame(animationId);animationId=0;}else restart();});
  prefersReducedMotion.addEventListener('change',e=>{motion=!e.matches;if(!motion)displayedStep=step;draw();restart();});
  new ResizeObserver(resize).observe(canvas);
  resize(); selectFrequency(3);
  return {
    get step(){return step;},
    get active(){return active;},
    setStep,
    selectFrequency,
    activate(){active=true;lastTime=0;resize();restart();},
    deactivate(){active=false;window.cancelAnimationFrame(animationId);animationId=0;},
    toggleMotion(){motion=!motion;if(!motion)displayedStep=step;draw();restart();},
  };
}
