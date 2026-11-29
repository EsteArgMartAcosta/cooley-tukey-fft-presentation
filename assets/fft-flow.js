/* Scene 05 — Animated Cooley–Tukey idea: dense DFT → even/odd → recursion.
   Geometry is schematic and labels N, N/2, ... express subproblem lengths,
   rather than sample amplitudes or experimental measurements. */
(function(){
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  const mk=(tag,attributes={})=>{const e=document.createElementNS(NS,tag);for(const [key,val] of Object.entries(attributes))e.setAttribute(key,String(val));return e;};
  const put=(parent,tag,attrs={})=>{const e=mk(tag,attrs);parent.appendChild(e);return e;};
  const label=(parent,t,x,y,attrs={})=>{const el=put(parent,'text',{x,y,...attrs});el.textContent=t;return el;};
  const paths={};
  const max=5;
  const captions=[
    'Every output depends on every input.',
    'Direct evaluation repeats the work across N outputs.',
    'The first insight: separate even and odd indices.',
    'Each group becomes a smaller transform of size N/2.',
    'Repeat the same split: N/4, N/8, and onward.',
    'Only log₂ N levels, with O(N) work per level.'
  ];
  const panelNodes={};
  function buildDense(svg){
    const defs=put(svg,'defs');
    const grad=put(defs,'linearGradient',{id:'fft-flow-dense-grad',x1:'0',x2:'1',y1:'0',y2:'0'});
    put(grad,'stop',{offset:'0%', 'stop-color':'#64d3d8'});put(grad,'stop',{offset:'100%', 'stop-color':'#c8d980'});
    for(let y=57;y<=336;y+=58){put(svg,'line',{x1:25,y1:y,x2:416,y2:y,'class':'flow-baseline'});}
    const g=put(svg,'g');const wires=[];
    for(let i=0;i<8;i++)for(let k=0;k<8;k++){
      const a=38+i*42.5,b=38+k*42.5;
      const wire=put(g,'path',{d:`M 68 ${a} C 165 ${a}, 275 ${b}, 370 ${b}`,'class':'flow-wire'+(k===0?' is-seed':''),stroke:'url(#fft-flow-dense-grad)', 'data-i':i,'data-k':k});
      wires.push(wire);
    }
    for(let i=0;i<8;i++){
      const y=38+i*42.5;
      put(svg,'circle',{cx:68,cy:y,r:10,'class':'flow-node-halo'});
      put(svg,'circle',{cx:68,cy:y,r:5.3,'class':'flow-node'});
      put(svg,'circle',{cx:370,cy:y,r:5.3,'class':'flow-node is-output'});
    }
    const pulse=put(svg,'circle',{r:4.7,'class':'flow-dot-particle'});
    paths.dense=wires;
    panelNodes.densePulse=pulse;
  }
  function buildSplit(svg){
    const defs=put(svg,'defs');
    const g1=put(defs,'linearGradient',{id:'fft-flow-split-even',x1:'0',y1:'0',x2:'1',y2:'0'});
    put(g1,'stop',{offset:'0%','stop-color':'#368c8b'});put(g1,'stop',{offset:'100%','stop-color':'#82dfc9'});
    const g2=put(defs,'linearGradient',{id:'fft-flow-split-odd',x1:'0',y1:'0',x2:'1',y2:'0'});
    put(g2,'stop',{offset:'0%','stop-color':'#60705c'});put(g2,'stop',{offset:'100%','stop-color':'#e1bd82'});
    const stem=put(svg,'g');
    for(let i=0;i<8;i++){
      const y=29+i*43.7;
      const yDest=i%2===0?104:276;
      const d=`M 48 ${y} C 116 ${y}, 129 ${yDest}, 194 ${yDest}`;
      put(stem,'path',{d,'class':'flow-split-link'+(i%2?' is-odd':'')});
      put(stem,'circle',{cx:48,cy:y,r:4.4,'class':'flow-node'+(i%2?' is-output':'')});
    }
    const evenD='M 116 177 C 148 177, 163 104, 219 104';
    const oddD='M 116 177 C 148 177, 163 276, 219 276';
    for(const [d,odd] of [[evenD,false],[oddD,true]]){
      put(svg,'path',{d,'class':'flow-stream-wide'+(odd?' is-odd':'')});
      const p=put(svg,'path',{d,'class':'flow-stream'+(odd?' is-odd':'')});
      if(odd)paths.odd=p;else paths.even=p;
    }
    const boxes=[{y:64,odd:false,t:'EVEN',color:'#91e3cd'},{y:236,odd:true,t:'ODD',color:'#efc491'}];
    for(const box of boxes){
      label(svg,box.t,320,box.y-18,{'class':'flow-panel-label'+(box.odd?' is-odd':'')});
      put(svg,'rect',{x:220,y:box.y,width:197,height:82,rx:24,'class':'flow-capsule'+(box.odd?' is-odd':'')});
      for(let i=0;i<4;i++){put(svg,'circle',{cx:246+47*i,cy:box.y+41,r:6.2,fill:box.color,stroke:'#f7f8e2','stroke-opacity':'.45','stroke-width':'1'});}
    }
    panelNodes.evenPulse=put(svg,'circle',{r:5.1,'class':'flow-dot-particle'});
    panelNodes.oddPulse=put(svg,'circle',{r:5.1,'class':'flow-dot-particle is-odd'});
  }
  function buildTree(svg){
    const levels=[
      [{x:220,y:39,text:'N'}],
      [{x:117,y:128,text:'N/2',odd:false},{x:322,y:128,text:'N/2',odd:true}],
      [65,169,271,375].map((x,i)=>({x,y:229,text:'N/4',odd:i>=2})),
      [30,82,133,185,236,288,339,391].map((x,i)=>({x,y:324,text:'N/8',odd:i>=4}))
    ];
    paths.tree=[];
    for(let depth=0;depth<levels.length;depth++){
      const g=put(svg,'g',{'class':'flow-tree-group','data-depth':depth});
      if(depth>0){
        for(let i=0;i<levels[depth].length;i++){
          const n=levels[depth][i],p=levels[depth-1][Math.floor(i/2)];
          const rp=depth===3?14:21;const start=depth===1?70:depth===2?149:251;
          const d=`M ${p.x} ${start} Q ${(p.x+n.x)/2} ${(start+n.y-rp)/2} ${n.x} ${n.y-rp}`;
          const path=put(g,'path',{d,'class':'flow-tree-link'+(n.odd?' is-odd':'')});
          paths.tree.push(path);
        }
      }
      for(const node of levels[depth]){
        const r=depth===0?30:depth===1?23:depth===2?20:16;
        put(g,'circle',{cx:node.x,cy:node.y,r:r+11,fill:node.odd?'#d3cc7d':'#50dcb3',opacity:'.06'});
        put(g,'circle',{cx:node.x,cy:node.y,r, 'class':'flow-tree-circle'+(node.odd?' is-odd':'')});
        label(g,node.text,node.x,node.y+1,{'class':'flow-tree-text'+(depth===3?' is-small':'')});
      }
    }
    panelNodes.treePulse=put(svg,'circle',{r:5.2,'class':'flow-dot-particle'});
  }
  window.createFFTFlow=function createFFTFlow(section){
    if(!section)throw Error('Missing Cooley–Tukey flow scene');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const caption=section.querySelector('#fft-flow-description');
    buildDense(section.querySelector('#fft-dense-viz'));
    buildSplit(section.querySelector('#fft-split-viz'));
    buildTree(section.querySelector('#fft-tree-viz'));
    let beat=reduced.matches?5:0,active=false,motion=!reduced.matches,manual=false,frame=0;
    let last=0,clock=0,phaseClock=0;
    function setBeat(next,byUser=false){
      beat=Math.max(0,Math.min(max,Math.round(next)));
      section.dataset.beat=String(beat);
      caption.textContent=captions[beat];
      if(byUser){manual=true;phaseClock=0;}
      if(!motion){draw();}
    }
    function pathPoint(path,fraction){
      const len=path.getTotalLength();return path.getPointAtLength(len*(fraction%1));
    }
    function place(dot,path,fraction,show){
      dot.setAttribute('opacity',show?'1':'0');
      if(!show||!path)return;
      const pos=pathPoint(path,fraction);
      dot.setAttribute('cx',pos.x);dot.setAttribute('cy',pos.y);
    }
    function draw(){
      // Subtle moving information pulses. Not a simulated FFT running-time measurement.
      const dense=paths.dense[(Math.floor(clock*.7)%8)*8+(Math.floor(clock*.47)%8)];
      place(panelNodes.densePulse,dense,clock*.37,beat<=1);
      place(panelNodes.evenPulse,paths.even,clock*.18,beat>=2);
      place(panelNodes.oddPulse,paths.odd,clock*.18+.42,beat>=2);
      const visible=paths.tree.slice(0,beat===3?2:beat===4?6:14);
      place(panelNodes.treePulse,visible[Math.floor(clock*.71)%Math.max(1,visible.length)],clock*.32,beat>=3);
    }
    function animate(now){
      frame=0;
      if(!active||document.hidden)return;
      const dt=last?Math.min(0.07,(now-last)/1000):0;last=now;
      if(motion){
        clock+=dt;
        if(!manual && beat<max){
          phaseClock+=dt;
          if(phaseClock>=3.35){phaseClock=0;setBeat(beat+1);}
        }
      }
      draw();
      if(motion)frame=requestAnimationFrame(animate);
    }
    const schedule=()=>{if(active&&motion&&!frame&&!document.hidden){last=0;frame=requestAnimationFrame(animate);}};
    document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else schedule();});
    reduced.addEventListener('change',e=>{motion=!e.matches;if(e.matches)setBeat(max);cancelAnimationFrame(frame);frame=0;schedule();});
    setBeat(beat);draw();
    return {
      get beat(){return beat;},
      activate(){active=true;manual=false;clock=0;phaseClock=0;setBeat(reduced.matches?max:0);schedule();draw();},
      deactivate(){active=false;cancelAnimationFrame(frame);frame=0;},
      next(){if(beat<max){setBeat(beat+1,true);return true;}return false;},
      previous(){if(beat>0){setBeat(beat-1,true);return true;}return false;},
      reset(){manual=false;clock=0;phaseClock=0;setBeat(0);schedule();draw();},
      toggleMotion(){motion=!motion;if(!motion){cancelAnimationFrame(frame);frame=0;}else schedule();draw();}
    };
  };
})();