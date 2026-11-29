/* Native SVG animated radix-2 DIT and exact operation count / recurrence proof. */
(function(){
  const NS='http://www.w3.org/2000/svg';
  const mm='http://www.w3.org/1998/Math/MathML';
  const xml=(tag,atts={},str)=>{const el=document.createElementNS(NS,tag);Object.entries(atts).forEach(([k,v])=>el.setAttribute(k,String(v)));if(str!==undefined)el.textContent=str;return el};
  const el=(tag,atts={},str)=>{const o=document.createElement(tag);Object.entries(atts).forEach(([k,v])=>o.setAttribute(k,String(v)));if(str!==undefined)o.textContent=str;return o};
  const mod=(v,n)=>((v%n)+n)%n;
  const bits=n=>n.toString(2).padStart(3,'0');
  const rev=n=>parseInt(bits(n).split('').reverse().join(''),2);
  const sym=(n)=>`<msub><mi>${n}</mi><mi>N</mi></msub>`;
  const math=(inner)=>`<math xmlns="${mm}" display="block">${inner}</math>`;
  const mi=x=>`<mi>${x}</mi>`,mn=x=>`<mn>${x}</mn>`,mo=x=>`<mo>${x}</mo>`,frac=(a,b)=>`<mfrac>${a}${b}</mfrac>`,sub=(a,b)=>`<msub>${a}${b}</msub>`,sup=(a,b)=>`<msup>${a}${b}</msup>`,row=(...x)=>`<mrow>${x.join('')}</mrow>`,text=x=>`<mtext>${x}</mtext>`,par=x=>row(mo('('),x,mo(')'));
  const N=mi('N'),T=x=>row(mi('T'),par(x)),L=mi('L'), c=mi('c');
  const logN=row(sub(mi('log'),mn('2')),N);
  const root=(x)=>row(mi('ω'),sub(mi(''),x));
  const symbols={
    Nby2:frac(N,mn(2)),
    Rec:row(T(N),mo('='),mn(2),T(frac(N,mn(2))),mo('+'),c,N),
    B:row(mi('B'),par(N),mo('='),frac(N,mn(2)),logN),
    M:row(mi('M'),par(N),mo('='),frac(N,mn(2)),logN),
    A:row(mi('A'),par(N),mo('='),N,logN),
    tN:row(T(N),mo('='),c,N,logN),
  };
  const config=[
    {chapter:'BIT-REVERSED ORDER',lead:'Start with eight samples in their natural order.',foot:'The output coordinates remain in natural frequency order.',lines:[math(row(mi('x'),mo('='),par(row(sub(mi('x'),mn(0)),mo(','),sub(mi('x'),mn(1)),mo(','),mo('…'),mo(','),sub(mi('x'),mn(7))))))]},
    {chapter:'BIT-REVERSED ORDER',lead:'The recursive FFT splits indices into even and odd parts.',foot:'The first split separates four even and four odd positions.',lines:[math(row(N,mo('='),mn(2),mi('M'),mo(','),mi('M'),mo('='),frac(N,mn(2))))]},
    {chapter:'BIT-REVERSED ORDER',lead:'Apply exactly the same split inside each group.',foot:'At N = 8, the next level contains four pairs.',lines:[math(row(mn(8),mo('→'),row(mn(4),mo('+'),mn(4)),mo('→'),row(mn(2),mo('+'),mn(2),mo('+'),mn(2),mo('+'),mn(2))))]},
    {chapter:'BIT-REVERSED ORDER',lead:'Reading the leaves from left to right gives the FFT input order.',foot:'Recursive even/odd splitting produces the ordering used by iterative DIT.',lines:[`<div class="fft11-math-line hero">0, 4, 2, 6, 1, 5, 3, 7</div>`]},
    {chapter:'BIT-REVERSED ORDER',lead:'Why this ordering? Reverse the three binary digits of each index.',foot:'For N = 2³, each index uses three bits; bit reversal is an involution.',lines:[`<div class="fft11-math-line hero">(001)₂ → (100)₂ = <strong>4</strong></div>`,`<div class="fft11-math-line sub">(011)₂ → (110)₂ = <strong>6</strong></div>`]},
    {chapter:'BIT-REVERSED ORDER',lead:'The permutation moves values; it does not change them.',foot:'The next operation works on adjacent length-two blocks.',lines:[`<div class="fft11-math-line sub">yⱼ = x<sub>rev₃(j)</sub></div>`,`<div class="fft11-math-line">(x₀, x₄, x₂, x₆, x₁, x₅, x₃, x₇)</div>`]},
    {chapter:'THREE BUTTERFLY STAGES',lead:'First stage: four independent butterflies of length 2.',foot:'In each pair, the twiddle factor is 1.',lines:[math(row(L,mo('='),mn(2),mo(','),mi('w'),mo('='),mn(1))),`<div class="fft11-math-line sub">4 butterflies · local pairs (0,1), (2,3), (4,5), (6,7)</div>`]},
    {chapter:'THREE BUTTERFLY STAGES',lead:'Second stage: pairs inside the two blocks of length 4.',foot:'The nontrivial twiddle at local frequency j=1 is −i.',lines:[math(row(L,mo('='),mn(4),mo(','),mi('w'),mo('='),sup(sub(mi('ω'),mn(4)),mi('j')))),`<div class="fft11-math-line sub">4 butterflies · pairs (0,2), (1,3), (4,6), (5,7)</div>`]},
    {chapter:'THREE BUTTERFLY STAGES',lead:'Third stage: the two length-four DFTs combine into the eight outputs.',foot:'The FFT is complete; outputs X₀,…,X₇ have the usual order.',lines:[math(row(L,mo('='),mn(8),mo(','),mi('w'),mo('='),sup(sub(mi('ω'),mn(8)),mi('j')))),`<div class="fft11-math-line sub">4 butterflies · pairs (0,4), (1,5), (2,6), (3,7)</div>`]},
    {chapter:'THREE BUTTERFLY STAGES',lead:'Each butterfly reuses its one complex product in two outputs.',foot:'For the impulse x=e₁, this same network gives Xₖ=ω₈ᵏ.',lines:[math(row(mi('t'),mo('='),mi('w'),mi('b'))),math(row(sub(mi('y'),mn('0')),mo('='),mi('a'),mo('+'),mi('t'),mo(','),sub(mi('y'),mn('1')),mo('='),mi('a'),mo('−'),mi('t')))]},
    {chapter:'OPERATION COUNT',lead:'Every stage pairs all N values exactly once.',foot:'One butterfly consumes two inputs and produces two outputs.',lines:[`<div class="fft11-math-line hero">${math(frac(N,mn(2)))}</div>`,`<div class="fft11-math-line sub">butterflies per stage</div>`]},
    {chapter:'OPERATION COUNT',lead:'The block length doubles at every stage.',foot:'2 → 4 → 8 → ··· → N, hence log₂ N stages.',lines:[math(row(mi('m'),mo('='),logN)),`<div class="fft11-math-line sub">For N = 8: m = 3 stages.</div>`]},
    {chapter:'OPERATION COUNT',lead:'Multiply butterflies per stage by the number of stages.',foot:'For eight samples: 4 × 3 = 12 butterflies.',lines:[math(symbols.B),`<div class="fft11-math-line sub">B(8) = 4 × 3 = <strong>12</strong></div>`]},
    {chapter:'OPERATION COUNT',lead:'Each butterfly uses one complex product and two sums/subtractions.',foot:'These counts include trivial twiddles such as multiplication by 1.',lines:[math(symbols.M),math(symbols.A)]},
    {chapter:'SOLVING THE RECURRENCE',lead:'Two half-size problems, followed by linear-time combination.',foot:'The base case T(1)=0; c>0 measures combination work per element.',lines:[math(symbols.Rec),math(row(T(mn(1)),mo('='),mn(0)))]},

    {chapter:'SOLVING THE RECURRENCE',lead:'Every internal level performs exactly the same amount of work.',foot:'At depth j, there are 2ʲ subproblems of size N/2ʲ, so their total combination work is cN.',lines:["<div class=\"fft11-level-table\" role=\"table\" aria-label=\"Cost at each internal recursion level\"><div class=\"fft11-level-row heading\" role=\"row\"><span>LEVEL</span><span>PROBLEMS</span><span>SIZE</span><span>WORK</span></div><div class=\"fft11-level-row\" role=\"row\" style=\"--row-index:0\"><span>0</span><span>1</span><span>N</span><strong>cN</strong></div><div class=\"fft11-level-row\" role=\"row\" style=\"--row-index:1\"><span>1</span><span>2</span><span>N/2</span><strong>cN</strong></div><div class=\"fft11-level-row\" role=\"row\" style=\"--row-index:2\"><span>2</span><span>4</span><span>N/4</span><strong>cN</strong></div><div class=\"fft11-level-row general\" role=\"row\" style=\"--row-index:3\"><span>j</span><span>2ʲ</span><span>N/2ʲ</span><strong>cN</strong></div></div>", math(row(sup(mn(2),mi('j')),mo('·'),c,par(frac(N,sup(mn(2),mi('j')))),mo('='),c,N))]},
    {chapter:'SOLVING THE RECURRENCE',lead:'How many levels? Keep halving the size until it reaches one.',foot:'Only the m = log₂N internal levels require combination work; leaves have T(1) = 0.',lines:[
      math(row(N,mo('→'),frac(N,mn(2)),mo('→'),frac(N,mn(4)),mo('→'),mo('…'),mo('→'),mn(1))),
      math(row(frac(N,sup(mn(2),mi('m'))),mo('='),mn(1),mo('⇒'),sup(mn(2),mi('m')),mo('='),N)),
      math(row(mi('m'),mo('='),logN))
    ]},
    {chapter:'SOLVING THE RECURRENCE',lead:'Multiply the cost per level by the number of combining levels.',foot:'Thus T(N) = cN log₂N exactly for powers of two, and T(N) = Θ(N log N).',lines:[
      "<div class=\"fft11-cost-product\"><span class=\"fft11-cost-term\"><strong>cN</strong><small>WORK PER LEVEL</small></span><span class=\"fft11-cost-times\">×</span><span class=\"fft11-cost-term\"><strong>log₂ N</strong><small>COMBINING LEVELS</small></span></div>",
      math(row(T(N),mo('='),c,N,logN)),
      math(row(T(N),mo('='),mi('Θ'),par(row(N,logN))))
    ]},

  ];
  const total=config.length;
  window.createBitReversalCostScene=function(section){
    const original=section.querySelector('#fft11-original'), reordered=section.querySelector('#fft11-reordered');
    const route=section.querySelector('#fft11-routing');
    const split=section.querySelector('#fft11-split-tree');
    const table=section.querySelector('#fft11-bit-table');
    const network=section.querySelector('#fft11-network');
    const cost=section.querySelector('#fft11-cost-tree');
    const mainKey=section.querySelector('#fft11-proof-keyline');
    const mathPanel=section.querySelector('#fft11-proof-math');
    const foot=section.querySelector('#fft11-step-foot');
    const mainChapter=section.querySelector('#fft11-chapter');
    const progress=section.querySelector('#fft11-progress-fill');
    const counter=section.querySelector('#fft11-progress-count');
    const focus=section.querySelector('#fft11-mapping-highlight');
    const reduced=window.matchMedia('(prefers-reduced-motion:reduce)');
    const cellsO=[],cellsR=[],routePaths=[];
    for(let i=0;i<8;i++){
      const a=el('div',{'class':'fft11-bit-chip'});a.innerHTML=`<span>x<sub>${i}</sub></span>`;original.appendChild(a);cellsO.push(a);
      const v=rev(i);
      const b=el('div',{'class':'fft11-bit-chip'});b.innerHTML=`<span>x<sub>${v}</sub></span>`;reordered.appendChild(b);cellsR.push(b);
      const pos0=25+50*i, pos1=25+50*rev(i);
      const path=xml('path',{d:`M ${pos0} 8 C ${pos0} 49, ${pos1} 56, ${pos1} 98`,class:'fft11-routing-wire'});
      path.style.animationDelay=`${Math.round(i*115)}ms`;route.appendChild(path);routePaths.push(path);
      const cell=el('div',{'class':'fft11-mapcell'});
      cell.innerHTML=`${bits(i)} → <b>${bits(rev(i))}</b>`;table.appendChild(cell);
    }
    // A compact exact radix-2 recursion on the index sets, not on the numerical values.
    const treeBranches=[{x:210,y:20,v:'0…7',layer:0},{x:113,y:77,v:'EVEN',layer:1},{x:308,y:77,v:'ODD',layer:1},
      {x:57,y:131,v:'0,4',layer:2},{x:156,y:131,v:'2,6',layer:2},{x:263,y:131,v:'1,5',layer:2},{x:367,y:131,v:'3,7',layer:2}];
    const treeLeaves=[0,4,2,6,1,5,3,7].map((v,i)=>({x:28+52*i,y:198,v:String(v),layer:3}));
    const treeNodes=[...treeBranches,...treeLeaves];
    const splitEdges=[];
    const pairs=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],[3,7],[3,8],[4,9],[4,10],[5,11],[5,12],[6,13],[6,14]];
    pairs.forEach(([a,b])=>{const src=treeNodes[a],dst=treeNodes[b];const path=xml('path',{d:`M ${src.x} ${src.y+11} Q ${(src.x+dst.x)/2} ${(src.y+dst.y)/2} ${dst.x} ${dst.y-11}`,class:'fft11-tree-edge','data-level':dst.layer});split.appendChild(path);splitEdges.push(path)});
    treeNodes.forEach((node,i)=>{const rx=node.layer===0?48:node.layer===1?53:node.layer===2?44:17;split.appendChild(xml('rect',{x:node.x-rx/2,y:node.y-14,width:rx,height:28,rx:13,class:'fft11-tree-node','data-level':node.layer}));split.appendChild(xml('text',{x:node.x,y:node.y+5,'text-anchor':'middle',class:'fft11-tree-text'+(node.layer===3?' fft11-tree-leaf':''),'data-level':node.layer},node.v));});
    const netX=[88,295,506,714],netY=i=>76+52*i;
    for(let i=0;i<8;i++)network.appendChild(xml('path',{d:`M 77 ${netY(i)} H 726`,class:'fft11-network-grid'}));
    const pathsByStage=[[],[],[]],nodesByStage=[[],[],[],[]];
    for(let s=0;s<3;s++){
      const L=2**(s+1),half=L/2,sx=netX[s],dx=netX[s+1];
      for(let start=0;start<8;start+=L){for(let j=0;j<half;j++){
        const a=start+j,b=a+half;
        for(const src of [a,b])for(const dst of [a,b]){
          const y0=netY(src),y1=netY(dst);
          const d=`M ${sx} ${y0} C ${sx+82} ${y0}, ${dx-82} ${y1}, ${dx} ${y1}`;
          const edge=xml('path',{d,class:'fft11-wire'+(src!==dst?' diag':''),'data-stage':s+1});network.appendChild(edge);pathsByStage[s].push(edge);
        }
      }}
    }
    for(let col=0;col<4;col++)for(let i=0;i<8;i++){
      const node=xml('circle',{cx:netX[col],cy:netY(i),r:col===0||col===3?3.8:4.5,class:'fft11-network-node','data-col':col});network.appendChild(node);nodesByStage[col].push(node);
    }
    const labelIn=[0,4,2,6,1,5,3,7];
    for(let i=0;i<8;i++){
      const yy=netY(i);
      network.appendChild(xml('text',{x:70,y:yy+7,'text-anchor':'end',class:'fft11-net-label'},`x${labelIn[i]}`));
      network.appendChild(xml('text',{x:735,y:yy+7,'text-anchor':'start',class:'fft11-net-label out'},`X${i}`));
    }
    for(let s=0;s<3;s++)network.appendChild(xml('text',{x:(netX[s]+netX[s+1])/2,y:29,'text-anchor':'middle',class:'fft11-ct-level-label'},`STAGE ${s+1}  ·  L=${2**(s+1)}`));
    const particleNodes=Array.from({length:9},()=>{const item=xml('circle',{cx:-5,cy:-5,r:2.7,class:'fft11-phaser'});network.appendChild(item);return item});
    // Exact symbolic recurrence tree. Last row is T(1)=0, not an additional cN cost.
    const ctNodes=[{x:195,y:42,v:'N',layer:0},{x:104,y:110,v:'N/2',layer:1},{x:286,y:110,v:'N/2',layer:1},
      {x:42,y:182,v:'N/4',layer:2},{x:142,y:182,v:'N/4',layer:2},{x:249,y:182,v:'N/4',layer:2},{x:350,y:182,v:'N/4',layer:2}];
    const ctEdges=[];
    [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]].forEach(([a,b])=>{const p=ctNodes[a],q=ctNodes[b],w=xml('path',{d:`M ${p.x} ${p.y+16} C ${p.x} ${(p.y+q.y)/2}, ${q.x} ${(p.y+q.y)/2}, ${q.x} ${q.y-16}`,class:'fft11-ct-edge','data-level':q.layer});cost.appendChild(w);ctEdges.push(w)});
    ctNodes.forEach(n=>{cost.appendChild(xml('rect',{x:n.x-29,y:n.y-16,width:58,height:32,rx:16,class:'fft11-ct-node','data-level':n.layer}));cost.appendChild(xml('text',{x:n.x,y:n.y+6,'text-anchor':'middle',class:'fft11-ct-text'},n.v));});
    for(let i=0;i<8;i++){const x=20+i*50,circle=xml('circle',{cx:x,cy:241,r:5,fill:'#b9c9b6',opacity:.35,'data-leaf':1});cost.appendChild(circle)}
    for(const [depth,yv] of [[0,37],[1,105],[2,178]]){
      cost.appendChild(xml('text',{x:6,y:yv-22,class:'fft11-ct-level-label'},`j=${depth}`));
      cost.appendChild(xml('text',{x:445,y:yv+6,'text-anchor':'end',class:'fft11-ct-work','data-level':depth},'cN'));
    }
    cost.appendChild(xml('text',{x:200,y:265,'text-anchor':'middle',class:'fft11-ct-level-label'},'T(1) = 0  ·  leaves'));
    let beat=0,active=false,paused=reduced.matches,raf=0,origin=0;
    function changeBeat(next){beat=Math.min(total-1,Math.max(0,Number(next)||0));section.dataset.beat=String(beat);
      const item=config[beat];mainKey.textContent=item.lead;mathPanel.innerHTML=item.lines.map(line=>line.startsWith('<div')?line:`<div class="fft11-math-line">${line}</div>`).join('');foot.textContent=item.foot;mainChapter.textContent=item.chapter;progress.style.width=`${(beat+1)/total*100}%`;counter.textContent=String(beat+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');
      const splitLevel=beat===0?0:beat===1?1:beat===2?2:3;
      split.querySelectorAll('[data-level]').forEach(n=>{const lvl=+n.getAttribute('data-level');if(n.classList.contains('fft11-tree-edge'))n.classList.toggle('is-lit',lvl<=splitLevel);else n.style.opacity=lvl<=splitLevel?1:.2});
      split.style.opacity=beat>=4?.14:1;
      table.classList.toggle('is-visible',beat>=4);
      focus.innerHTML=beat>=4&&beat<=5?'001₂ → 100₂ &nbsp; · &nbsp; <b>1 → 4</b>':beat>=6?'The same samples are now ready for the iterative FFT.':'Reverse the three binary digits of the index.';
      routePaths.forEach(p=>p.classList.toggle('is-active',beat>=4));
      cellsO.forEach((cell,i)=>cell.classList.toggle('is-activated',beat>=4&&i===1));
      cellsR.forEach((cell,i)=>cell.classList.toggle('is-activated',beat>=4&&i===4));
      const sActive=beat<6?0:beat===6?1:beat===7?2:3;
      pathsByStage.forEach((list,s)=>list.forEach(e=>{e.classList.toggle('is-lit',s+1<=sActive);e.classList.toggle('is-current',s+1===sActive&&beat<=9)}));
      nodesByStage.forEach((list,col)=>list.forEach(e=>{e.classList.toggle('is-lit',col<=sActive&&beat>=5);e.classList.toggle('is-current',col===sActive&&beat>=6&&beat<=9)}));
      section.querySelectorAll('[data-fft11-stage]').forEach(n=>{const i=+n.dataset.fft11Stage;n.classList.toggle('is-lit',i<=sActive);n.classList.toggle('is-current',i===sActive&&beat<=9)});
      section.querySelector('.fft11-butterfly-equation').classList.toggle('is-current',beat>=6);
      let ctLvl=beat<14?-1:beat===14?1:2;
      cost.querySelectorAll('.fft11-ct-edge').forEach(e=>e.classList.toggle('is-lit',+e.dataset.level<=ctLvl));
      cost.querySelectorAll('.fft11-ct-node').forEach(e=>e.classList.toggle('is-lit',+e.dataset.level<=ctLvl));
      cost.querySelectorAll('.fft11-ct-work').forEach(e=>e.classList.toggle('is-lit',+e.dataset.level<=ctLvl));
      cost.querySelectorAll('.fft11-ct-text').forEach(e=>{const parentLevel=ctNodes.find(x=>Math.abs(x.x-+e.getAttribute('x'))<.1&&Math.abs(x.y-(+e.getAttribute('y')-6))<.1)?.layer; e.style.opacity=beat>=14?1:.48});
      if(beat>=17)mainKey.style.color='#e7d3aa';else mainKey.style.color='';
    }
    function frame(timestamp){raf=0;if(!active||paused||document.hidden)return;const elapsed=timestamp/1000;
      let source=[];
      if(beat>=6&&beat<=9){const stage=beat===6?0:beat===7?1:2;source=pathsByStage[stage].filter((_,i)=>i%4===1||i%4===2)}
      for(let i=0;i<particleNodes.length;i++){
        const point=particleNodes[i];if(!source.length){point.style.opacity=0;continue;}
        const wire=source[i%source.length];const len=wire.getTotalLength();const t=mod(elapsed*.18+i*.137,1);const p=wire.getPointAtLength(t*len);point.setAttribute('cx',p.x);point.setAttribute('cy',p.y);point.style.opacity=String(Math.min(1,t*8,(1-t)*8)*.8);
      }
      raf=requestAnimationFrame(frame);
    }
    function start(){if(!active||paused||raf||document.hidden)return;raf=requestAnimationFrame(frame)}
    function stop(){if(raf)cancelAnimationFrame(raf);raf=0;particleNodes.forEach(p=>p.style.opacity='0')}
    document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
    changeBeat(0);
    return {get step(){return beat},activate(){active=true;changeBeat(0);start()},deactivate(){active=false;stop()},next(){if(beat<total-1){changeBeat(beat+1);start();return true}return false},previous(){if(beat>0){changeBeat(beat-1);start();return true}return false},reset(){changeBeat(0);start()},setStep(n){changeBeat(n);start()},toggleMotion(){paused=!paused;if(paused)stop();else start()}};
  };
})();