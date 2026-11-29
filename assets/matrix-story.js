/* Native mathematical slide, no external dependencies. */
(function(){
  window.createMatrixStory=function createMatrixStory(section){
    const steps=[
      'Begin with N complex-valued inputs.',
      'The DFT maps each input vector to N Fourier coefficients.',
      'The transformation is represented by an N × N Fourier matrix.',
      'All entries are powers of the same root of unity.',
      'Every one of its N² entries is nonzero.',
      'Each row of F₄ produces one Fourier coefficient.'
    ];
    const expressions=[
      document.createElement('template'),
    ];
    const exampleExpressions = Array.from({length:4},(_,i)=>section.querySelectorAll('.ms-ex-matrix-row')[i]);
    const exampleEquation=section.querySelector('#ms-row-equation');
    const rowNumber=section.querySelector('#ms-active-row-number');
    const rowEquations=[
      '<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow><msub><mi>X</mi><mn>0</mn></msub><mo>=</mo><mn>1</mn><mo>+</mo><mn>2</mn><mo>+</mo><mn>3</mn><mo>+</mo><mn>4</mn><mo>=</mo><mn>10</mn></mrow></math>',
      '<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow><msub><mi>X</mi><mn>1</mn></msub><mo>=</mo><mn>1</mn><mo>−</mo><mn>2</mn><mi>i</mi><mo>−</mo><mn>3</mn><mo>+</mo><mn>4</mn><mi>i</mi><mo>=</mo><mo>−</mo><mn>2</mn><mo>+</mo><mn>2</mn><mi>i</mi></mrow></math>',
      '<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow><msub><mi>X</mi><mn>2</mn></msub><mo>=</mo><mn>1</mn><mo>−</mo><mn>2</mn><mo>+</mo><mn>3</mn><mo>−</mo><mn>4</mn><mo>=</mo><mo>−</mo><mn>2</mn></mrow></math>',
      '<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow><msub><mi>X</mi><mn>3</mn></msub><mo>=</mo><mn>1</mn><mo>+</mo><mn>2</mn><mi>i</mi><mo>−</mo><mn>3</mn><mo>−</mo><mn>4</mn><mi>i</mi><mo>=</mo><mo>−</mo><mn>2</mn><mo>−</mo><mn>2</mn><mi>i</mi></mrow></math>'
    ];
    let beat=0,active=false,motion=!matchMedia('(prefers-reduced-motion:reduce)').matches,frame=0,last=0,phase=0,row=-1,manual=false;
    const caption=section.querySelector('#ms-caption');
    const beatNum=section.querySelector('#ms-beat-counter');
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
    function setRow(n){
      n=clamp(n,0,3);
      if(n===row)return;
      row=n;
      exampleExpressions.forEach((r,i)=>r?.classList.toggle('ms-is-active',i===n));
      rowNumber.textContent=String(n+1).padStart(2,'0');
      exampleEquation.innerHTML=rowEquations[n];
    }
    function setBeat(next,isManual=false){
      const n=clamp(next,0,5);
      if(n===beat && section.dataset.beat===String(n))return;
      beat=n;
      phase=0;
      if(isManual) manual=true;
      section.dataset.beat=String(n);
      caption.textContent=steps[n];
      beatNum.textContent=String(n+1);
      if(n===5){row=-1;setRow(0);}
    }
    function animate(time){
      frame=0;
      if(!active||document.hidden)return;
      if(!last)last=time;
      const delta=Math.min(.07,(time-last)/1000);last=time;
      if(motion){
        phase+=delta;
        if(beat===5){const r=Math.min(3,Math.floor(Math.max(0,phase-.8)/1.9));setRow(r);}
        const durations=[4.5,6.2,7.3,7.4,6.1];
        if(!manual && beat<5 && phase>durations[beat])setBeat(beat+1);
      }
      if(motion)frame=requestAnimationFrame(animate);
    }
    function schedule(){if(active&&motion&&!frame&&!document.hidden){last=0;frame=requestAnimationFrame(animate);}}
    const hidden=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else schedule();};
    document.addEventListener('visibilitychange',hidden);
    const mql=matchMedia('(prefers-reduced-motion:reduce)');
    mql.addEventListener?.('change',e=>{motion=!e.matches;if(e.matches){setBeat(5);setRow(3);}else schedule();});
    setBeat(0);
    return {
      get beat(){return beat;},
      activate(){active=true;manual=false;last=0;phase=0;setBeat(mql.matches?5:0);if(mql.matches)setRow(3);schedule();},
      deactivate(){active=false;cancelAnimationFrame(frame);frame=0;},
      next(){if(beat<5){setBeat(beat+1,true);schedule();return true;}return false;},
      previous(){if(beat>0){setBeat(beat-1,true);schedule();return true;}return false;},
      reset(){manual=false;setBeat(0);last=0;phase=0;cancelAnimationFrame(frame);frame=0;schedule();},
      toggleMotion(){motion=!motion;cancelAnimationFrame(frame);frame=0;if(motion)schedule();else if(beat===5)setRow(3);},
      setBeat(n){setBeat(n,true);schedule();},
    };
  };
})();