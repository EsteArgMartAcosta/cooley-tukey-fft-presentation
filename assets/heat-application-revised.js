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
  '<section class="scene app26-scene" id="heat-problem" data-scene-title="12 · Problema do calor" aria-label="Equação do calor, domínio periódico, condições de contorno e condição inicial">',
  '<div class="app26-shell">',
  head('APLICAÇÃO · EQUAÇÃO DIFERENCIAL PARCIAL','O problema: <em>calor em um anel</em>','Conhecemos a temperatura inicial e queremos calcular sua evolução no tempo.',12),
  '<div class="app26-columns">',
  panel('FORMULAÇÃO MATEMÁTICA',
    rowEquation('Equação do calor','u<sub>t</sub>(x,t) = <b>0,1</b> u<sub>xx</sub>(x,t)','app26-hero-formula')+
    '<div class="app26-duo">'+
    rowEquation('Domínio','x ∈ [0, 2π), &nbsp; t &gt; 0')+
    rowEquation('Difusividade','κ = 0,1 &gt; 0')+'</div>'+
    rowEquation('Condições periódicas','u(0,t) = u(2π,t)<div class="app26-eq-second">u<sub>x</sub>(0,t) = u<sub>x</sub>(2π,t)</div>')+
    rowEquation('Condição inicial · validação','u(x,0) = sen(x) + 0,5 sen(3x)','app26-input-formula')+
    '<div class="app26-note"><b>Interpretação:</b> os extremos representam o mesmo ponto do anel. A temperatura aqui é relativa; pode ser positiva ou negativa.</div>',
    'app26-formulation'),
  panel('UMA DISTRIBUIÇÃO, DUAS FREQUÊNCIAS',
    '<div class="app26-plot-wrap"><svg id="app26-problem-plot" viewBox="0 0 880 420" role="img" aria-label="Perfil inicial e perfil de temperatura no tempo selecionado"></svg></div>'+
    '<div class="app26-key"><span><i class="app26-line app26-grey"></i>t = 0</span><span><i class="app26-line app26-green"></i>t selecionado</span><b id="app26-problem-time">t = 1,00</b></div>'+
    '<div class="app26-range"><span>0</span><input id="app26-problem-slider" type="range" min="0" max="4" step="0.1" value="1" aria-label="Tempo de evolução térmica"><span>4</span></div>'+
    '<div class="app26-note">O termo de frequência 3 diminui mais rapidamente porque sua taxa de decaimento é proporcional a k².</div>',
    'app26-graph-panel'),
  '</div><div class="app26-bottom">OBJETIVO: encontrar u(x,t) sem resolver numericamente uma EDO temporal para cada ponto da malha.</div></div></section>'
].join('');
const scene13=[
  '<section class="scene app26-scene" id="heat-fourier" data-scene-title="13 · Solução com FFT" aria-label="Solução exata verificada e procedimento FFT, evolução, IFFT">',
  '<div class="app26-shell">',
  head('APLICAÇÃO · A ESTRUTURA QUE TORNA O MÉTODO EFICIENTE','Da equação à <em>FFT</em>','Apresentamos a solução e o algoritmo. A demonstração completa pode ser feita no quadro, se necessário.',13),
  '<div class="app26-columns">',
  panel('SOLUÇÃO MATEMÁTICA',
    rowEquation('Cada modo de Fourier','∂<sub>xx</sub> e<sup>ikx</sup> = −k² e<sup>ikx</sup>')+
    rowEquation('Amplitude temporal','A′<sub>k</sub>(t) = −0,1k² A<sub>k</sub>(t)')+
    rowEquation('Evolução do modo','A<sub>k</sub>(t) = e<sup>−0,1k²t</sup>A<sub>k</sub>(0)')+
    '<div class="app26-highlight"><div class="app26-cond-label">Solução exata para os dois senos</div>'+
    '<div class="app26-math app26-exact">u(x,t) = e<sup>−0,1t</sup> sen(x)<br>+ 0,5e<sup>−0,9t</sup> sen(3x)</div></div>'+
    '<p class="app26-explain">A componente k = 3 decai <b>9 vezes</b> mais rapidamente no expoente do que a componente k = 1.</p>',
    'app26-formulation'),
  panel('ALGORITMO E VERIFICAÇÃO',
    '<div class="app26-pipeline">'+
    '<div><small>01 · AMOSTRAS</small><b>u(xⱼ,0)</b></div><i>→</i>'+
    '<div><small>02 · FFT</small><b>coeficientes</b></div><i>→</i>'+
    '<div><small>03 · EVOLUÇÃO</small><b>e<sup>−0,1k²t</sup></b></div><i>→</i>'+
    '<div><small>04 · IFFT</small><b>u(xⱼ,t)</b></div></div>'+
    '<div class="app26-math app26-algorithm">u(t) = IFFT[ e<sup>−0,1k²t</sup> · FFT(u₀) ]</div>'+
    '<div class="app26-plot-wrap app26-plot-short"><svg id="app26-verification-plot" viewBox="0 0 880 350" role="img" aria-label="Solução analítica e 64 pontos calculados com FFT em t igual a 1"></svg></div>'+
    '<div class="app26-key"><span><i class="app26-line app26-green"></i>solução analítica</span><span><i class="app26-dot"></i>FFT, N = 64</span></div>'+
    '<div class="app26-number"><strong>5,55 × 10<sup>−16</sup></strong><span>Erro máximo · t = 1 · medição em NumPy</span></div>'+
    '<div class="app26-note">A FFT calcula os coeficientes. O fator exponencial resolve a evolução de cada modo. Não confundimos velocidade com precisão.</div>',
    'app26-graph-panel'),
  '</div><div class="app26-bottom">COMPLEXIDADE: duas transformadas de custo O(N log₂N) e uma multiplicação de custo O(N).</div></div></section>'
].join('');
const scene14=[
 '<section class="scene app26-scene" id="heat-analysis" data-scene-title="14 · Experimentos" aria-label="Resultados da difusão localizada, convergência espacial e tempos efetivamente medidos">',
 '<div class="app26-shell">',
 head('RESULTADOS NUMÉRICOS · TRÊS PERGUNTAS','Experimentos e <em>evidências</em>','Verificamos a solução, a convergência espacial e o ganho computacional.',14),
 '<div class="app26-tabs" role="group" aria-label="Escolher o experimento">',
 '<button type="button" data-app26-tab="0" class="is-active">01 · PICO DE CALOR</button>',
 '<button type="button" data-app26-tab="1">02 · CONVERGÊNCIA</button>',
 '<button type="button" data-app26-tab="2">03 · TEMPO DE EXECUÇÃO</button></div>',
 '<div class="app26-experiment is-active" data-app26-view="0">',
 panel('PICO LOCALIZADO · N = 256 · κ = 0,1',
 '<div class="app26-plot-wrap app26-exp-plot"><svg id="app26-hot-chart" viewBox="0 0 900 460" role="img" aria-label="Evolução de um pico inicial com o método espectral e FFT"></svg></div>'+
 '<div class="app26-key app26-compact-key"><span style="color:#eebc77">t=0</span><span style="color:#b0c3cf">t=0,15</span><span style="color:#6bd4b9">t=0,5</span><span style="color:#60a9e9">t=1,5</span><span style="color:#d4a2d6">t=4</span></div>',
 'app26-graph-panel'),
 panel('CONDIÇÃO INICIAL E INTERPRETAÇÃO',
 rowEquation('Segundo experimento','u(x,0) = e<sup>20(cos(x)−1)</sup>','app26-input-formula')+
 '<p class="app26-explain">Um pico de temperatura concentrado próximo de x = 0 se espalha ao longo do anel. Diferentemente de dois senos, essa condição contém <b>muitos modos de Fourier</b>.</p>'+
 '<div class="app26-number"><strong>FFT → e<sup>−0,1k²t</sup> → IFFT</strong><span>Mesmo método para dados iniciais mais gerais.</span></div>'+
 '<div class="app26-note">O gráfico foi calculado numericamente em uma malha periódica de 256 pontos, sem passo temporal explícito.</div>',
 'app26-formulation')
 ,'</div>',
 '<div class="app26-experiment" data-app26-view="1">',
 panel('ERRO MÁXIMO VERSUS REFINAMENTO',
 '<div class="app26-plot-wrap app26-exp-plot"><svg id="app26-convergence-chart" viewBox="0 0 900 460" role="img" aria-label="Convergência da solução espectral para o pico de calor"></svg></div>',
 'app26-graph-panel'),
 panel('PROTOCOLO E RESULTADO',
 rowEquation('Referência numérica','N<sub>ref</sub> = 4096, &nbsp; t = 0,5')+
 rowEquation('Erro avaliado','max<sub>j</sub> |u<sub>N</sub>(xⱼ,t) − u<sub>ref</sub>(xⱼ,t)|')+
 '<div class="app26-result-grid"><div><small>N = 16</small><b>1,28 × 10<sup>−2</sup></b></div><div><small>N = 32</small><b>9,37 × 10<sup>−8</sup></b></div><div><small>N ≥ 64</small><b>≈ 10<sup>−16</sup></b></div></div>'+
 '<p class="app26-explain">O erro cai rapidamente quando refinamos a malha e depois fica próximo do limite de arredondamento. Isto ocorre neste exemplo suave e periódico.</p>'+
 '<div class="app26-note">Valores obtidos por comparação nas posições da malha mais grossa; a referência fina não é uma solução analítica.</div>',
 'app26-formulation'),
 '</div>',
 '<div class="app26-experiment" data-app26-view="2">',
 panel('TEMPO MEDIANO POR TRANSFORMADA · ESCALA LOGARÍTMICA',
 '<div class="app26-plot-wrap app26-exp-plot"><svg id="app26-benchmark-chart" viewBox="0 0 900 460" role="img" aria-label="DFT direta, Cooley Tukey em Python e NumPy FFT: tempos experimentais"></svg></div>'+
 '<div class="app26-key app26-compact-key"><span style="color:#ecb07f">DFT direta</span><span style="color:#6bd4b9">Cooley–Tukey (Python)</span><span style="color:#78aefa">NumPy FFT</span></div>',
 'app26-graph-panel'),
 panel('O QUE MEDIMOS',
 '<div class="app26-result-grid"><div><small>N = 1024 · DFT</small><b>70,96 ms</b></div><div><small>COOLEY–TUKEY</small><b>4,89 ms</b></div><div><small>FFT NumPy</small><b>0,0229 ms</b></div></div>'+
 '<div class="app26-number"><strong>14,5 ×</strong><span>DFT direta / Cooley–Tukey em Python, N=1024</span></div>'+
 '<p class="app26-explain">Tempos medidos em Python: DFT direta por matriz NumPy (com construção da matriz), implementação radix-2 própria e biblioteca NumPy. Os métodos têm custos de implementação diferentes.</p>'+
 '<div class="app26-note">Medições dependem do hardware e não são uma garantia universal. A teoria prevê O(N²) versus O(N log N), não um fator fixo de tempo.</div>',
 'app26-formulation'),
 '</div>',
 '<div class="app26-bottom">CONCLUSÃO EXPERIMENTAL: a FFT acelera a transformada; a qualidade da solução depende da resolução espacial e dos dados.</div>',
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
 svg.appendChild(node('text',{x:W-R,y:20,'text-anchor':'end',class:'app26-axis-label'},'posição x no anel'));
 svg.appendChild(node('text',{x:L,y:19,class:'app26-axis-label'},opts.ylabel||'temperatura u(x,t)'));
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
    ],-1.6,1.6,{ylabel:'temperatura relativa'});
   $(p,'#app26-problem-time').textContent='t = '+Number(t).toFixed(2).replace('.',',');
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
 plotLines($(a,'#app26-hot-chart'),hotLines,0,1.05,{h:460,ylabel:'temperatura u(x,t)'});
 plotLog($(a,'#app26-convergence-chart'),convergence,[{key:'e',color:'#6bd4b9'}],[-17,0],'erro máximo · t=0,5 · referência N=4096');
 plotLog($(a,'#app26-benchmark-chart'),bench,[{key:'d',color:'#ecb07f'},{key:'c',color:'#6bd4b9'},{key:'p',color:'#78aefa'}],[-3,2],'tempo por transformada (ms) · medido em Python');
 return {problem:controller(p),fourier:controller(f),analysis:controller(a,3)};
};
})();