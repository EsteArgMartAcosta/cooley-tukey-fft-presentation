/* Scene 04: concept-first animation. Visual networks and grouping, no fabricated timings. */
(function(){
  const NS='http://www.w3.org/2000/svg';
  const svgEl=(tag,attrs={})=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);return e;};
  const txt=(value,attrs={})=>{const e=svgEl('text',attrs);e.textContent=value;return e;};
  const g=(cls)=>svgEl('g',{'class':cls});
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  window.createStructureScene=function createStructureScene(section){
    const svg=section.querySelector('#structure-diagram');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const notes=[...section.querySelectorAll('[data-note]')];
    const y=i=>86+50*i;
    const left=g('direct-map'); svg.appendChild(left);
    const right=g('structured-map'); svg.appendChild(right);
    left.appendChild(svgEl('rect',{x:22,y:32,width:610,height:455,rx:22,'class':'structure-plate'}));
    left.appendChild(txt('DIRECT EVALUATION', {x:52,y:57,'class':'net-label'}));
    right.appendChild(svgEl('rect',{x:800,y:32,width:680,height:455,rx:22,'class':'structure-plate'}));
    right.appendChild(txt('REORGANIZE THE WORK', {x:835,y:57,'class':'net-label right'}));
    svg.appendChild(svgEl('line',{x1:716,y1:91,x2:716,y2:430,'class':'divider'}));
    svg.appendChild(svgEl('path',{d:'M 664 259 L 771 259 M 756 246 L 771 259 L 756 272','class':'arrowstroke'}));
    const dense=[];
    for(let i=0;i<8;i++){
      for(let k=0;k<8;k++){
        const p=svgEl('path',{d:`M 125 ${y(i)} L 519 ${y(k)}`,'class':'dense-wire'});
        left.appendChild(p);dense.push(p);
      }
    }
    for(let i=0;i<8;i++){
      left.appendChild(txt(`x${i}`,{x:89,y:y(i)+6,'text-anchor':'middle','class':'node-name plain'}));
      left.appendChild(svgEl('circle',{cx:125,cy:y(i),r:6.1,'class':'dense-dot'}));
      left.appendChild(txt(`X${i}`,{x:553,y:y(i)+6,'text-anchor':'middle','class':'node-name plain'}));
      left.appendChild(svgEl('circle',{cx:519,cy:y(i),r:6.1,'class':'dense-dot output'}));
    }
    left.appendChild(txt('8 × 8 CONTRIBUTIONS',{x:323,y:463,'text-anchor':'middle','class':'tiny-label'}));
    const step0=g('structure-beat structure-beat-0');right.appendChild(step0);
    step0.appendChild(txt('64 individual contributions',{x:1140,y:244,'text-anchor':'middle','class':'soft-label'}));
    step0.appendChild(txt('Can we share some of this work?',{x:1140,y:289,'text-anchor':'middle','class':'bridge-label'}));
    // First decomposition: the original sample order separates into even and odd subsequences.
    const split=g('structure-beat structure-beat-1');right.appendChild(split);
    split.appendChild(txt('EVEN SAMPLES',{x:1045,y:115,'class':'structure-stage-tag'}));
    split.appendChild(txt('ODD SAMPLES',{x:1045,y:310,'class':'structure-stage-tag'}));
    for(let i=0;i<8;i++){
      const sy=99+i*45;
      const odd=i%2===1;
      const j=Math.floor(i/2);
      const desty=(odd?335:140)+j*37;
      const path=svgEl('path',{d:`M 856 ${sy} C 941 ${sy}, 958 ${desty}, 1036 ${desty}`,'class':`structure-split-wire ${odd?'odd':''}`});
      path.style.strokeDasharray='9 9';split.appendChild(path);
      split.appendChild(txt(`x${i}`,{x:834,y:sy+6,'class':'node-name plain','text-anchor':'middle'}));
      split.appendChild(svgEl('circle',{cx:855,cy:sy,r:4.8,'class':`structure-split-dot ${odd?'odd':''}`}));
      split.appendChild(svgEl('circle',{cx:1039,cy:desty,r:5.2,'class':`structure-split-dot ${odd?'odd':''}`}));
    }
    for(const [odd,x,yc] of [[false,1200,183],[true,1200,378]]){
      const yy=yc-41;
      split.appendChild(svgEl('rect',{x:x-76,y:yy,width:153,height:83,rx:14,'class':`structure-block ${odd?'odd':''}`}));
      split.appendChild(txt('DFT of length 4',{x,y:yc+8,'class':'structure-block-label'}));
      for(let j=0;j<4;j++){
        const sy=(odd?335:140)+j*37;
        split.appendChild(svgEl('path',{d:`M 1044 ${sy} L 1122 ${yc-14+(j-1.5)*8}`,'class':`structure-split-wire ${odd?'odd':''}`}));
      }
    }
    split.appendChild(txt('Same problem, two smaller pieces',{x:1155,y:469,'text-anchor':'middle','class':'tiny-label'}));
    // Recursive subdivision tree: 8 -> 4+4 -> 2+2+2+2, visual only.
    const tree=g('structure-beat structure-beat-2');right.appendChild(tree);
    tree.appendChild(txt('REPEAT THE SAME IDEA',{x:852,y:89,'class':'structure-stage-tag'}));
    const root={x:868,y:260};
    const level1=[{x:1089,y:170,odd:false},{x:1089,y:350,odd:true}];
    const level2=[{x:1327,y:112,odd:false},{x:1327,y:223,odd:false},{x:1327,y:307,odd:true},{x:1327,y:417,odd:true}];
    for(const [i,p] of level1.entries()){
      tree.appendChild(svgEl('path',{d:`M ${root.x+34} ${root.y} C 965 ${root.y},990 ${p.y},${p.x-33} ${p.y}`,'class':`structure-tree-edge ${p.odd?'odd':''}`}));
      for(let j=0;j<2;j++){
        const q=level2[2*i+j];
        tree.appendChild(svgEl('path',{d:`M ${p.x+33} ${p.y} C 1200 ${p.y},1255 ${q.y},${q.x-35} ${q.y}`,'class':`structure-tree-edge ${p.odd?'odd':''}`}));
      }
    }
    const makeTreeNode=(p,t,r=32)=>{
      tree.appendChild(svgEl('circle',{cx:p.x,cy:p.y,r,'class':`structure-tree-node ${p.odd?'odd':''}`}));
      tree.appendChild(txt(t,{x:p.x,y:p.y+9,'class':'structure-tree-text'}));
    };
    makeTreeNode({...root,odd:false},'8',35);
    level1.forEach(p=>makeTreeNode(p,'4',32));
    level2.forEach(p=>makeTreeNode(p,'2',30));
    tree.appendChild(txt('ONE LENGTH-8 DFT',{x:859,y:355,'class':'tiny-label'}));
    tree.appendChild(txt('TWO LENGTH-4 DFTs',{x:1002,y:450,'class':'tiny-label'}));
    tree.appendChild(txt('FOUR LENGTH-2 DFTs',{x:1267,y:480,'class':'tiny-label'}));
    // Radix-2 DIT butterfly. Input indices here are in bit-reversed order.
    const butter=g('structure-beat structure-beat-3');right.appendChild(butter);
    const xpos=[855,988,1117,1250,1399];
    const y2=i=>114+i*44;
    const order=[0,4,2,6,1,5,3,7];
    butter.appendChild(txt('REORDERED INPUT',{x:841,y:468,'class':'tiny-label'}));
    butter.appendChild(txt('FOURIER OUTPUTS',{x:1318,y:468,'class':'tiny-label'}));
    const paths=[];
    for(let stage=0;stage<3;stage++){
      const startX=xpos[stage+1],endX=xpos[stage+2],stride=2**stage;
      for(let group=0;group<8;group+=2*stride){
        for(let j=0;j<stride;j++){
          const a=group+j,b=a+stride;
          for(const [from,to,cross] of [[a,a,false],[a,b,true],[b,a,true],[b,b,false]]){
            const p=svgEl('path',{d:`M ${startX} ${y2(from)} L ${endX} ${y2(to)}`,'class':`structure-butter-wire ${cross?'diagonal':''}`});
            butter.appendChild(p); paths.push(p);
          }
        }
      }
    }
    // Connect labels to stage 1, and stage 3 to labels.
    for(let i=0;i<8;i++){
      butter.appendChild(svgEl('line',{x1:xpos[0]+16,y1:y2(i),x2:xpos[1],y2:y2(i),'class':'structure-butter-wire'}));
      butter.appendChild(txt(`x${order[i]}`,{x:xpos[0]-7,y:y2(i)+6,'class':'node-name plain','text-anchor':'middle'}));
      butter.appendChild(txt(`X${i}`,{x:xpos[4]+18,y:y2(i)+6,'class':'node-name plain','text-anchor':'middle'}));
      for(let s=1;s<=3;s++) butter.appendChild(svgEl('circle',{cx:xpos[s],cy:y2(i),r:4.8,'class':'structure-butter-junction'}));
      butter.appendChild(svgEl('circle',{cx:xpos[4],cy:y2(i),r:5.2,'class':'dense-dot output'}));
    }
    for(let s=1;s<=3;s++) butter.appendChild(txt(`STAGE ${s}`,{x:(xpos[s]+xpos[s+1])/2,y:109,'text-anchor':'middle','class':'tiny-label'}));
    const particle=svgEl('circle',{r:4.3,cx:0,cy:0,'class':'structure-flow-particle'});butter.appendChild(particle);
    let step=0, active=false, motion=!reduced.matches, auto=true;
    let frame=0, timestamp0=null, begin=0;
    const stages=[0,1,2,3];
    const timeWindows=[0,4.2,8.4,12.6];
    const resizeView=()=>{
      const narrow=window.innerWidth<650;
      svg.setAttribute('viewBox',narrow?(step===0?'15 12 630 540':'800 12 685 540'):'0 0 1500 550');
    };
    const change=(to,manual=false)=>{
      const next=clamp(to,0,3);
      if(manual) auto=false;
      if(next===step && manual)return;
      step=next;section.dataset.step=String(step);resizeView();
      notes.forEach((n,i)=>n.classList.toggle('is-selected',step===i+1));
      dense.forEach((p,i)=>p.classList.toggle('is-hot',step===0 && i%8===Math.floor((performance.now()/480)%8)));
    };
    const draw=(ts)=>{
      frame=0;if(!active||document.hidden)return;
      if(timestamp0===null){timestamp0=ts;begin=ts;}
      const elapsed=(ts-begin)/1000;
      if(auto&&motion){
        const newStep=elapsed<timeWindows[1]?0:elapsed<timeWindows[2]?1:elapsed<timeWindows[3]?2:3;
        if(step!==newStep)change(newStep);
      }
      const hot=motion?Math.floor(ts/310)%8:0;
      dense.forEach((p,i)=>p.classList.toggle('is-hot',step===0 && (i%8===hot)));
      if(step===3){
        const elapsed2=(ts/1500)%paths.length;
        const selected=paths[Math.floor(elapsed2)];
        if(selected){
          const q=motion?elapsed2%1:.5;
          const len=selected.getTotalLength();const xy=selected.getPointAtLength(q*len);
          particle.setAttribute('cx',xy.x);particle.setAttribute('cy',xy.y);
        }
        particle.style.opacity=motion?'1':'0';
      } else particle.style.opacity='0';
      if(motion)frame=requestAnimationFrame(draw);
    };
    const request=()=>{if(active&&!frame){timestamp0=null;frame=requestAnimationFrame(draw);}};
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){cancelAnimationFrame(frame);frame=0;}
      else request();
    });
    reduced.addEventListener('change',e=>{motion=!e.matches;if(!motion){change(3);auto=false;}cancelAnimationFrame(frame);frame=0;request();});
    if(reduced.matches){step=3;section.dataset.step='3';resizeView();}
    else change(0);
    window.addEventListener('resize',resizeView,{passive:true});
    return {
      get step(){return step;},
      activate(){active=true;change(reduced.matches?3:0);auto=!reduced.matches;request();},
      deactivate(){active=false;cancelAnimationFrame(frame);frame=0;},
      next(){if(step<3){change(step+1,true);return true;}return false;},
      previous(){if(step>0){change(step-1,true);return true;}return false;},
      reset(){change(0,true);auto=!reduced.matches;cancelAnimationFrame(frame);frame=0;request();},
      toggleMotion(){motion=!motion;cancelAnimationFrame(frame);frame=0;if(!motion)particle.style.opacity='0';request();}
    };
  };
})();
