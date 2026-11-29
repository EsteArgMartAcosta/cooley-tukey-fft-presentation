/* Cooley–Tukey lecture · Scene 07. Complete derivations from the supplied handwritten notes.
   The direct DFT uses omega_N=exp(-2 pi i/N), and the Hermitian product conjugates
   its FIRST argument. Proof slides are presented as a single scene with internal beats. */
(function(){
 'use strict';
 const MI=s=>`<mi>${s}</mi>`, MN=s=>`<mn>${s}</mn>`, MO=s=>`<mo>${s}</mo>`;
 const R=(...x)=>`<mrow>${x.join('')}</mrow>`;
 const SB=(a,b)=>`<msub>${a}${b}</msub>`;
 const SP=(a,b)=>`<msup>${a}${b}</msup>`;
 const SSP=(a,b,c)=>`<msubsup>${a}${b}${c}</msubsup>`;
 const FR=(a,b)=>`<mfrac>${a}${b}</mfrac>`;
 const OV=a=>`<mover>${a}<mo>¯</mo></mover>`;
 const SU=(a,b)=>`<munderover><mo>∑</mo>${a}${b}</munderover>`;
 const SQ=(a)=>R(MO('('),a,MO(')'));
 const math=a=>`<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">${R(a)}</math>`;
 const PLUS=MO('+'), NEG=MO('−'), EQ=MO('='), TIMES=MO('·'), COMMA=MO(','), CDOT=MO('⋅');
 const N=MI('N'),n=MI('n'),k=MI('k'),ell=MI('ℓ'),q=MI('q'),m=MI('m'),z=MI('z'),x=MI('x'),y=MI('y');
 const I=MI('I'), F=SB(MI('F'),N),FS=SP(F,MO('*')), U=SB(MI('U'),N),US=SP(U,MO('*'));
 const Xk=SB(MI('X'),k),xn=SB(MI('x'),n),Vk=SB(MI('v'),k),Vl=SB(MI('v'),ell);
 const w=SB(MI('ω'),N), W=(power)=>power===undefined?w:SP(w,power);
 const under=(a)=>R(a,EQ,MN(0)); const upper=R(N,NEG,MN(1));
 const SN=(variable=n)=>SU(under(variable),upper);
 const ex=t=>SP(MI('e'),t);
 const complexExp=(numer,denom=N,sign=NEG)=>ex(R(sign,FR(R(MN(2),MI('π'),MI('i'),numer),denom)));
 const inner=(v1,v2)=>R(MO('⟨'),v1,COMMA,v2,MO('⟩'));
 const mag=a=>R(MO('|'),a,MO('|'));
 const norm=a=>R(MO('‖'),a,MO('‖'));
 const lens=(a)=>R(SP(norm(a),MN(2)));
 const C=a=>R(a); const sh=a=>SP(a,MN(2));
 const ineq=MO('≠');
 const row=(label,expr,size='medium')=>({label,html:math(expr),size});
 const beat=(chapter,title,subtitle,tag,lines,note,vis,conclusion='')=>({chapter,title,subtitle,tag,lines,note,vis,conclusion});
 const topics=['ROOTS OF UNITY','FINITE GEOMETRIC SUMS','FOURIER ORTHOGONALITY','THE INVERSE TRANSFORM','UNITARITY AND PARSEVAL','THE FOURIER BASIS'];
 const seq=[];
 const add=(...args)=>seq.push(beat(...args));
 const omegaQ=W(q), zN=SP(z,N);
 const theta=MI('θ');
 const delta=(a,b)=>SB(MI('δ'),R(a,b));
 const fNl=FR(F,R(MI('√'),N));
 const FstarOverN=FR(FS,N);
 const omegaN1=W(SB(N,MN(1))), omegaN2=W(SB(N,MN(2)));
 const O1=SB(MI('ω'),SB(N,MN(1))),O2=SB(MI('ω'),SB(N,MN(2)));
 const suRoot=SN(n);
 // 3.1: Euler, full-turn periodicity, divisibility, factorization, half-turn.
 add(0,'One rotation. All the roots.',"Euler's identity fixes the orientation of the complex exponential.",'3.1  /  EULER AND THE N-TH ROOT',[
  row("Euler's formula", R(ex(R(MI('i'),theta)),EQ,R(MI('cos'),SQ(theta),PLUS,MI('i'),MI('sin'),SQ(theta))),'medium'),
  row('The DFT root',R(w,EQ,complexExp(MN(1))),'key'),
  row('Its modulus is one',R(mag(w),EQ,MN(1)),'medium'),
 ],'Complex exponentials lie on the unit circle.',{kind:'circle',n:4,q:1},'A rotation of −2π/N is repeated in the DFT.');
 add(0,'A complete turn returns to one.', 'The N-th power makes exactly one full clockwise revolution.','3.1  /  FULL TURN AND PERIODICITY',[
  row('Raise the root to the N-th power',R(W(N),EQ,SP(ex(R(NEG,FR(R(MN(2),MI('π'),MI('i')),N))),N),EQ,ex(R(NEG,MN(2),MI('π'),MI('i')))),'small'),
  row('Use Euler at −2π',R(ex(R(NEG,MN(2),MI('π'),MI('i'))),EQ,MI('cos'),SQ(R(NEG,MN(2),MI('π'))),PLUS,MI('i'),MI('sin'),SQ(R(NEG,MN(2),MI('π'))),EQ,MN(1)),'small'),
  row('Hence',R(W(R(MI('r'),PLUS,N)),EQ,W(MI('r'))),'key')
 ],'The powers of ωₙ repeat periodically.',{kind:'circle',n:4,q:1},'For N = 4: 1, −i, −1, i, 1, …');
 add(0,'When does a power equal one?', 'A root comes back to the starting point exactly after multiples of N steps.','3.1  /  THE DIVISIBILITY CRITERION',[
  row('If q is a multiple of N',R(q,EQ,N,MI('a'),MO('⇒'),W(q),EQ,ex(R(NEG,MN(2),MI('π'),MI('i'),MI('a'))),EQ,MN(1)),'small'),
  row('Conversely',R(W(q),EQ,MN(1),MO('⇒'),ex(R(NEG,FR(R(MN(2),MI('π'),MI('i'),q),N))),EQ,MN(1)),'medium'),
  row('The exponent is a full number of revolutions',R(FR(q,N),MO('∈'),MI('ℤ'),MO('⇔'),N,MO('∣'),q),'key')
 ],'This criterion will decide when the phasor sum vanishes.',{kind:'circle',n:8,q:2},'ωₙᵠ = 1 if and only if N divides q.');
 add(0,'A larger root contains smaller ones.','Factoring N exposes exact identities between roots of unity.','3.1  /  N = N₁N₂',[
  row('Suppose the size factors',R(N,EQ,SB(N,MN(1)),SB(N,MN(2))),'medium'),
  row('First identity',R(omegaN1,EQ,ex(R(NEG,FR(R(MN(2),MI('π'),MI('i'),SB(N,MN(1))),N))),EQ,ex(R(NEG,FR(R(MN(2),MI('π'),MI('i')),SB(N,MN(2))))),EQ,O2),'small'),
  row('Second identity',R(omegaN2,EQ,ex(R(NEG,FR(R(MN(2),MI('π'),MI('i')),SB(N,MN(1))))),EQ,O1),'medium'),
 ],'These identities make smaller transforms compatible with larger ones.',{kind:'circle',n:8,q:2},'No coprimality assumption is required.');
 add(0,'Half a turn gives the minus sign.','For even N, the root reaches −1 after N/2 steps.','3.1  /  ANTIPODAL ROOTS',[
  row('Let N be even',R(N,EQ,MN(2),m),'medium'),
  row('Half-turn relation',R(W(FR(N,MN(2))),EQ,ex(R(NEG,FR(R(MN(2),MI('π'),MI('i'),N),R(MN(2),N)))),EQ,ex(R(NEG,MI('π'),MI('i'))),EQ,NEG,MN(1)),'key'),
  row('Consequence',R(W(R(k,PLUS,FR(N,MN(2)))),EQ,NEG,W(k)),'medium')
 ],'Opposite roots differ by a minus sign: the butterfly will use this.',{kind:'circle',n:8,q:1},'This is where the paired + and − FFT outputs originate.');
 // 3.2: finite geometric sum, two cases, root sum cases.
 add(1,'The sum that makes Fourier work.', 'Prove the finite geometric-series formula instead of quoting it.','3.2  /  GEOMETRIC-SERIES LEMMA',[
  row('Define the finite sum',R(MI('S'),EQ,MN(1),PLUS,z,PLUS,SP(z,MN(2)),PLUS,MO('⋯'),PLUS,SP(z,R(m,NEG,MN(1)))),'medium'),
  row('Multiply by z',R(z,MI('S'),EQ,z,PLUS,SP(z,MN(2)),PLUS,MO('⋯'),PLUS,SP(z,m)),'medium'),
  row('Subtract: all middle terms cancel',R(MI('S'),NEG,z,MI('S'),EQ,MN(1),NEG,SP(z,m)),'key')
 ],'One subtraction removes all the intermediate powers.',{kind:'sum',n:8,q:1},'We will divide by 1−z only when z ≠ 1.');
 add(1,'Two cases. No division by zero.','Handle z = 1 separately from z ≠ 1.','3.2  /  COMPLETE GEOMETRIC FORMULA',[
  row('Rearrange',R(SQ(R(MN(1),NEG,z)),MI('S'),EQ,MN(1),NEG,SP(z,m)),'medium'),
  row('When z ≠ 1',R(MI('S'),EQ,FR(R(MN(1),NEG,SP(z,m)),R(MN(1),NEG,z))),'key'),
  row('When z = 1',R(MI('S'),EQ,R(MN(1),PLUS,MN(1),PLUS,MO('⋯'),PLUS,MN(1)),EQ,m),'medium')
 ],'The exceptional case is as important as the fraction.',{kind:'sum',n:8,q:0},'This lemma is the algebra behind orthogonality.');
 add(1,'A sum of roots is either N or zero.','Take z = ωₙᵠ and distinguish q divisible by N.','3.2  /  ROOT-OF-UNITY SUM',[
  row('If N divides q',R(N,MO('∣'),q,MO('⇒'),W(q),EQ,MN(1),MO('⇒'),suRoot,W(R(n,q)),EQ,N),'small'),
  row('If N does not divide q',R(N,MO('∤'),q,MO('⇒'),z,EQ,W(q),ineq,MN(1),COMMA,zN,EQ,MN(1)),'small'),
  row('Apply the geometric formula',R(suRoot,W(R(n,q)),EQ,FR(R(MN(1),NEG,zN),R(MN(1),NEG,z)),EQ,FR(R(MN(1),NEG,MN(1)),R(MN(1),NEG,z)),EQ,MN(0)),'small'),
 ],'The roots cancel around the circle unless all summands equal one.',{kind:'sum',n:8,q:1},'Thus Σₙ ωₙⁿᵠ = N if N ∣ q, and 0 otherwise.');
 // 3.3: adjoint and orthogonality of Fourier matrix
 add(2,'Conjugate transpose, not just transpose.','We work with the Hermitian inner product on ℂᴺ.','3.3  /  THE ADJOINT MATRIX',[
  row('Fourier matrix entries',R(SB(F,R(k,COMMA,n)),EQ,W(R(k,n))),'medium'),
  row('Conjugate transpose',R(SB(FS,R(k,COMMA,n)),EQ,OV(SB(F,R(n,COMMA,k))),EQ,W(R(NEG,n,k))),'key'),
  row('The sign of the exponent reverses',R(OV(W(R(n,k))),EQ,W(R(NEG,n,k))),'medium')
 ],'The adjoint supplies exactly the negative powers needed in the product.',{kind:'matrix',n:6,q:0},'The notation Fₙ* means conjugate transpose.');
 add(2,'Multiply one entry at a time.','Fix row k and column ℓ in the matrix product.','3.3  /  THE MATRIX PRODUCT',[
  row('Definition of matrix multiplication',R(SB(R(FS,F),R(k,COMMA,ell)),EQ,SN(n),SB(FS,R(k,COMMA,n)),SB(F,R(n,COMMA,ell))),'small'),
  row('Substitute the two entries',R(EQ,SN(n),W(R(NEG,n,k)),W(R(n,ell))),'medium'),
  row('Combine powers of ωₙ',R(EQ,SN(n),W(R(n,SQ(R(ell,NEG,k))))),'key')
 ],'Every (k,ℓ) entry is a root-of-unity sum.',{kind:'matrix',n:6,q:1},'Now we use the proposition from 3.2.');
 add(2,'All off-diagonal terms vanish.','The proposition determines every entry of Fₙ*Fₙ.','3.3  /  FOURIER ORTHOGONALITY',[
  row('Apply the root sum for 0 ≤ k,ℓ < N',R(SN(n),W(R(n,SQ(R(ell,NEG,k)))),EQ,N,delta(k,ell)),'medium'),
  row('Equivalently',R(SB(R(FS,F),R(k,COMMA,ell)),EQ,R(MO('{'),`<mtable rowspacing=".35em"><mtr><mtd>${N}</mtd><mtd>${MI('k')}${EQ}${ell}</mtd></mtr><mtr><mtd>${MN(0)}</mtd><mtd>${k}${ineq}${ell}</mtd></mtr></mtable>`)),'medium'),
  row('Matrix identity',R(FS,F,EQ,N,I),'key')
 ],'The rows of the Fourier matrix are mutually orthogonal.',{kind:'matrix',n:6,q:2},'We have proved Fₙ*Fₙ = NI without approximations.');
 // 3.4 inverse
 add(3,'The inverse is hiding in the adjoint.','Scale the orthogonality identity by 1/N.','3.4  /  MATRIX INVERSE',[
  row('Start with orthogonality',R(FS,F,EQ,N,I),'medium'),
  row('Divide by N',R(SQ(FstarOverN),F,EQ,I),'medium'),
  row('A square matrix with a left inverse is invertible',R(SP(F,R(NEG,MN(1))),EQ,FstarOverN),'key')
 ],'The inverse requires conjugation and a factor of 1/N.',{kind:'inverse',n:8,q:0},'The DFT is one-to-one and onto on ℂᴺ.');
 add(3,'Recover every input coordinate.','Apply Fₙ⁻¹ to X = Fₙx.','3.4  /  INVERSE IN COORDINATES',[
  row('Vector identity',R(x,EQ,FR(MN(1),N),FS,MI('X')),'medium'),
  row('The n-th recovered component',R(xn,EQ,FR(MN(1),N),SU(under(k),upper),SB(MI('X'),k),W(R(NEG,k,n))),'medium'),
  row('Change back to the exponential form',R(xn,EQ,FR(MN(1),N),SU(under(k),upper),SB(MI('X'),k),ex(FR(R(MN(2),MI('π'),MI('i'),n,k),N))),'key')
 ],'The inverse changes the sign in the exponent and introduces 1/N.',{kind:'inverse',n:8,q:1},'This reconstructs the original vector in exact arithmetic.');
 // 3.5 Parseval
 add(4,'Normalize once. Preserve every norm.','A simple √N factor turns the Fourier matrix into a unitary matrix.','3.5  /  THE NORMALIZED DFT',[
  row('Define the normalized transform',R(U,EQ,FR(F,SP(N,FR(MN(1),MN(2))))),'medium'),
  row('Compute its adjoint product',R(US,U,EQ,FR(MN(1),N),FS,F),'medium'),
  row('Use Fₙ*Fₙ = NI',R(US,U,EQ,FR(MN(1),N),SQ(R(N,I)),EQ,I),'key')
 ],'Uₙ is unitary: normalization makes the Fourier transform length-preserving.',{kind:'energy',n:8,q:0},'The √N normalization is essential.');
 add(4,'Inner products scale in a controlled way.','The original, unnormalized DFT multiplies inner products by N.','3.5  /  INNER-PRODUCT IDENTITY',[
  row('Start with the Hermitian product',R(inner(R(F,x),R(F,y)),EQ,SP(SQ(R(F,x)),MO('*')),SQ(R(F,y))),'small'),
  row('Regroup the matrices',R(EQ,SP(x,MO('*')),FS,F,y),'medium'),
  row('Apply orthogonality',R(EQ,N,SP(x,MO('*')),y,EQ,N,inner(x,y)),'key')
 ],'A normalized DFT preserves inner products exactly.',{kind:'energy',n:8,q:1},'⟨Fₙx,Fₙy⟩ = N⟨x,y⟩.');
 add(4,'Parseval: the energy identity.','The normalized transform preserves the sum of squared magnitudes.','3.5  /  PARSEVAL',[
  row('For Uₙ, energy is preserved',R(lens(R(U,x)),EQ,SP(x,MO('*')),US,U,x,EQ,lens(x)),'small'),
  row('For the unnormalized DFT X = Fₙx',R(lens(MI('X')),EQ,N,lens(x)),'medium'),
  row('In coordinates',R(SU(under(k),upper),SP(mag(SB(MI('X'),k)),MN(2)),EQ,N,SN(n),SP(mag(xn),MN(2))),'key')
 ],'The original DFT scales squared energy by N; Uₙ preserves it.',{kind:'energy',n:8,q:2},'Do not confuse Fₙ with Fₙ/√N.');
 // 3.6 Fourier modes and expansion
 add(5,'The columns behind the coordinates.','Fourier modes are oscillatory vectors on the unit circle.','3.6  /  MODE VECTORS',[
  row('Define the k-th Fourier mode',R(Vk,EQ,SQ(R(MN(1),COMMA,ex(FR(R(MN(2),MI('π'),MI('i'),k),N)),COMMA,MO('⋯'),COMMA,ex(FR(R(MN(2),MI('π'),MI('i'),SQ(R(N,NEG,MN(1))),k),N))))),'small'),
  row('Calculate their inner product',R(inner(Vk,Vl),EQ,SN(n),ex(FR(R(MN(2),MI('π'),MI('i'),SQ(R(ell,NEG,k)),n),N))),'medium'),
  row('Apply the root sum',R(inner(Vk,Vl),EQ,N,delta(k,ell)),'key')
 ],'The Fourier modes are orthogonal, but not yet normalized.',{kind:'modes',n:8,q:1},'Each mode has squared norm N.');
 add(5,'Normalize the modes to obtain a basis.','N orthonormal vectors in ℂᴺ form an orthonormal basis.','3.6  /  ORTHONORMAL BASIS',[
  row('Orthogonality',R(inner(Vk,Vl),EQ,N,delta(k,ell)),'medium'),
  row('Normalize each mode',R(inner(FR(Vk,SP(N,FR(MN(1),MN(2)))),FR(Vl,SP(N,FR(MN(1),MN(2))))),EQ,delta(k,ell)),'small'),
  row('Therefore, the normalized mode family is a basis',R(MO('{'),FR(Vk,SP(N,FR(MN(1),MN(2)))),MO('}')),'key')
 ],'This explains precisely why a Fourier expansion is possible.',{kind:'modes',n:8,q:2},'N orthonormal vectors span the N-dimensional space ℂᴺ.');
 add(5,'Determine the expansion coefficients.','Take the inner product with one mode to isolate its coefficient.','3.6  /  EXTRACTING A COEFFICIENT',[
  row('Expand x in the (non-normalized) modes',R(x,EQ,SU(under(k),upper),SB(MI('c'),k),Vk),'medium'),
  row('Take ⟨vⱼ,·⟩ on both sides',R(inner(SB(MI('v'),MI('j')),x),EQ,SU(under(k),upper),SB(MI('c'),k),inner(SB(MI('v'),MI('j')),Vk)),'small'),
  row('All terms vanish except j = k',R(inner(SB(MI('v'),MI('j')),x),EQ,N,SB(MI('c'),MI('j'))),'key')
 ],'The DFT coefficient is the inner product with the corresponding mode.',{kind:'modes',n:8,q:3},'Now substitute ⟨vⱼ,x⟩ = Xⱼ.');
 add(5,'Every vector has a Fourier expansion.','The final formula follows from orthogonality, not from an assumption.','3.6  /  THE COMPLETE EXPANSION',[
  row('By definition',R(SB(MI('X'),MI('j')),EQ,inner(SB(MI('v'),MI('j')),x)),'medium'),
  row('Hence the true coefficient is',R(SB(MI('c'),MI('j')),EQ,FR(SB(MI('X'),MI('j')),N)),'medium'),
  row('Reconstruct x',R(x,EQ,SU(under(k),upper),FR(Xk,N),Vk),'key')
 ],'The 1/N factor comes from ‖vₖ‖² = N.',{kind:'modes',n:8,q:4},'The DFT finds oscillatory coordinates; the inverse rebuilds the vector.');

 // Canvas geometry: meaningful animations tied to the six proofs.
 const create=section=>{
  const canvas=section.querySelector('#fdn-canvas'),ctx=canvas.getContext('2d');
  const chapter=section.querySelector('#fdn-chapter'),title=section.querySelector('#fdn-title'),sub=section.querySelector('#fdn-subtitle');
  const proofTag=section.querySelector('#fdn-proof-tag'),proofIndex=section.querySelector('#fdn-proof-index'),lines=section.querySelector('#fdn-lines'),concl=section.querySelector('#fdn-conclusion');
  const caption=section.querySelector('#fdn-visual-caption'),visualLabel=section.querySelector('#fdn-visual-label'),visualMeta=section.querySelector('#fdn-visual-meta');
  const number=section.querySelector('#fdn-progress-number'),total=section.querySelector('#fdn-progress-total'),lesson=section.querySelector('#fdn-lesson'),progress=section.querySelector('#fdn-chapter-progress');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let step=0,active=false,motion=!reduced.matches,t=0,previous=0,raf=0,W=1,H=1,scale=1;
  total.textContent=String(seq.length).padStart(2,'0');
  topics.forEach(()=>{const i=document.createElement('i');progress.append(i);});
  const min=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function resize(){const b=canvas.getBoundingClientRect();W=Math.max(1,b.width);H=Math.max(1,b.height);scale=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);ctx.setTransform(scale,0,0,scale,0,0);draw();}
  function line(x0,y0,x1,y1,color,width=1,dash=[]){ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();ctx.setLineDash([]);}
  function circle(x,y,r,fill,stroke=null,width=1){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}}
  function label(text,x,y,opts={}){ctx.save();ctx.font=`${opts.italic?'italic ':''}${opts.size||15}px ${opts.serif?'Georgia,serif':'Arial,sans-serif'}`;ctx.textAlign=opts.align||'center';ctx.textBaseline='middle';ctx.fillStyle=opts.color||'#a9d5c0';ctx.fillText(text,x,y);ctx.restore();}
  function arrow(x0,y0,x1,y1,color='#a6ebcf',width=2){line(x0,y0,x1,y1,color,width);const ang=Math.atan2(y1-y0,x1-x0),rad=Math.min(9,Math.max(5,width*3.5));ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-rad*Math.cos(ang-.55),y1-rad*Math.sin(ang-.55));ctx.lineTo(x1-rad*Math.cos(ang+.55),y1-rad*Math.sin(ang+.55));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
  function drawCircle(Nn=8,qv=1,phasor=false){
    const cx=W*.50,cy=H*.52,r=Math.min(W*.31,H*.32),tau=Math.PI*2;
    line(cx-r*1.34,cy,cx+r*1.34,cy,'rgba(143,199,167,.25)',1);
    line(cx,cy-r*1.33,cx,cy+r*1.33,'rgba(143,199,167,.25)',1);
    label('Re',cx+r*1.34-15,cy-13,{size:13});label('Im',cx+17,cy-r*1.32+9,{size:13});
    circle(cx,cy,r,null,'rgba(155,226,189,.57)',1.35);
    circle(cx,cy,2.5,'#eaf2e7');
    for(let j=0;j<Nn;j++){
      const a=-tau*j/Nn;
      const px=cx+r*Math.cos(a),py=cy+r*Math.sin(a);
      circle(px,py,j===0?5.2:3.2,j===0?'#f2d49b':'#a8e8ce');
      if(Nn===4){const labs=['1','−i','−1','i'];label(labs[j],px+Math.cos(a)*21,py+Math.sin(a)*21,{size:15,serif:true,color:'#f5d7a7'});}
    }
    if(phasor){
      const count=Math.min(Nn,Math.max(1,Math.floor((t%5.5)/5.5*Nn)+1));
      const size=qv===0?r*.14:r*.33;let bx=qv===0?cx-r*.56:cx-r*.70,by=qv===0?cy:cy-r*.38;
      for(let j=0;j<count;j++){
        const a=-tau*(qv*j)/Nn;
        const nx=bx+size*Math.cos(a),ny=by+size*Math.sin(a);
        arrow(bx,by,nx,ny,j===count-1?'#f5d293':'rgba(116,218,185,.75)',1.5);
        bx=nx;by=ny;
      }
      circle(bx,by,4,'#e5c18d');
      label(qv===0?'All terms align: sum = N':'The phasors form a closed sum',cx,H*.85,{size:14,serif:true,color:'#a6d6c2'});
    }else{
      const alpha=-tau*((t*.31)%1);
      const px=cx+r*Math.cos(alpha),py=cy+r*Math.sin(alpha);
      arrow(cx,cy,px,py,'#e8c18b',2);
      circle(px,py,5,'#e8c18b');
    }
  }
  function drawMatrix(view){
    const size=6,gap=Math.min(W*.084,H*.084),top=H*.25,left=W*.12;
    label('F*',W*.235,H*.19,{size:20,serif:true,color:'#e8c18b'});
    label('F*F',W*.76,H*.19,{size:20,serif:true,color:'#e8c18b'});
    for(let row=0;row<size;row++)for(let col=0;col<size;col++){
      const x0=left+col*gap,y0=top+row*gap;
      circle(x0,y0,3.7,'rgba(156,226,197,.79)');
    }
    arrow(W*.53,H*.51,W*.615,H*.51,'rgba(209,206,152,.8)',1.8);
    for(let row=0;row<size;row++)for(let col=0;col<size;col++){
      const x0=W*.69+(col-(size-1)/2)*gap*.8,y0=top+row*gap;
      if(view>=2){
        if(row===col){ctx.fillStyle='rgba(98,214,169,.17)';ctx.fillRect(x0-8,y0-8,16,16);circle(x0,y0,4.5,'#e4c690');}
        else circle(x0,y0,1.5,'rgba(121,162,140,.2)');
      }else circle(x0,y0,3.5,row===col?'#e4c690':'rgba(148,206,177,.58)');
    }
    label(view>=2?'N I':'∑ ωⁿ⁽ˡ⁻ᵏ⁾',W*.75,H*.86,{size:21,serif:true,color:'#d8ce9e'});
  }
  function drawInverse(view){
    const positions=[W*.20,W*.49,W*.78],y0=H*.40;
    for(let i=0;i<3;i++){
      const col=i===1?'#e2c18e':'#a6e9cd';
      circle(positions[i],y0,Math.min(27,W*.07),`rgba(${i===1?'211,170,110':'102,191,155'},.11)`,col,1.6);
      label(i===1?'X':'x',positions[i],y0,{size:24,serif:true,color:col});
    }
    arrow(positions[0]+32,y0,positions[1]-36,y0,'#9adfc3',1.8);
    arrow(positions[1]+36,y0,positions[2]-35,y0,'#e4c18c',1.8);
    label('F',W*.35,y0-27,{size:16,serif:true});
    label('F*/N',W*.63,y0-27,{size:17,serif:true,color:'#e8c795'});
    const p=(t*.35)%1;
    circle(positions[0]+35+p*(positions[1]-positions[0]-70),y0,3.2,'#82d5b8');
    circle(positions[1]+35+p*(positions[2]-positions[1]-70),y0,3.2,'#e4c18b');
    label(view===0?'A left inverse': 'xₙ is recovered exactly',W*.50,H*.75,{size:18,serif:true,color:'#bfddc3'});
  }
  function drawEnergy(view){
    const left=W*.19,mid=W*.51,y1=H*.36,y2=H*.58,max=W*.54;
    label(view===0?'Normalized transformation':'Inner-product and norm identities',W*.5,H*.22,{size:16,serif:true,color:'#e3c18a'});
    const length=Math.min(max,W*.55);
    line(left,y1,left+length,y1,'rgba(168,211,176,.27)',10);
    line(left,y1,left+length,y1,'#79cdb3',4);
    line(left,y2,left+length,y2,'rgba(168,211,176,.27)',10);
    line(left,y2,left+length,y2,'#e6bd86',4);
    circle(left+length,y1,4.7,'#91eed0');circle(left+length,y2,4.7,'#f7d29a');
    label('‖x‖₂²',left,y1-29,{size:18,serif:true,align:'left'});
    label('‖Uₙx‖₂²',left,y2-29,{size:18,serif:true,align:'left',color:'#ead09d'});
    if(view===2){label('∑ |Xₖ|² = N ∑ |xₙ|²',W*.50,H*.8,{size:19,serif:true,color:'#cce2c9'});}
  }
  function drawModes(view){
    const x0=W*.10,x1=W*.91,yc=H*.52,amp=H*.15;
    for(let j=0;j<4;j++)line(x0,yc+(j-1.5)*H*.10,x1,yc+(j-1.5)*H*.10,'rgba(132,187,162,.11)',.9);
    const comps=[{freq:1,color:'#81dcc6',shift:0},{freq:3,color:'#e6c18a',shift:0}];
    comps.forEach((c,i)=>{
      ctx.beginPath();for(let j=0;j<=400;j++){const u=j/400,px=x0+(x1-x0)*u,py=yc-amp*(i===0?.8:.55)*Math.cos(2*Math.PI*c.freq*u-(t*.17));if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.strokeStyle=c.color;ctx.lineWidth=2.2;ctx.stroke();
    });
    if(view>=3){ctx.beginPath();for(let j=0;j<=400;j++){const u=j/400,px=x0+(x1-x0)*u,py=yc-amp*(.8*Math.cos(2*Math.PI*u-t*.17)+.55*Math.cos(6*Math.PI*u-t*.17));if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.strokeStyle='#f1f4ea';ctx.lineWidth=2.6;ctx.stroke();}
    // The overlay below the canvas supplies the caption without duplicate text.
  }
  function draw(){if(!ctx)return;ctx.clearRect(0,0,W,H);if(W<30||H<30)return;const vis=seq[step].vis;
    if(vis.kind==='circle')drawCircle(vis.n,vis.q,false);
    if(vis.kind==='sum')drawCircle(vis.n,vis.q,true);
    if(vis.kind==='matrix')drawMatrix(vis.q);
    if(vis.kind==='inverse')drawInverse(vis.q);
    if(vis.kind==='energy')drawEnergy(vis.q);
    if(vis.kind==='modes')drawModes(vis.q);
  }
  function setStep(n){step=min(n,0,seq.length-1);const d=seq[step];section.dataset.step=String(step);chapter.textContent=topics[d.chapter];title.textContent=d.title;sub.textContent=d.subtitle;proofTag.textContent=d.tag;proofIndex.textContent=`${String(step+1).padStart(2,'0')} / ${String(seq.length).padStart(2,'0')}`;number.textContent=String(step+1).padStart(2,'0');lesson.textContent=d.note;concl.textContent=d.conclusion;visualLabel.textContent=({circle:'UNIT CIRCLE · ROOTS',sum:'GEOMETRIC CANCELLATION',matrix:'MATRIX ORTHOGONALITY',inverse:'INVERSE TRANSFORMATION',energy:'ENERGY PRESERVATION',modes:'OSCILLATORY BASIS'})[d.vis.kind];visualMeta.textContent=d.vis.kind==='circle'||d.vis.kind==='sum'?`N = ${d.vis.n}`:d.vis.kind==='matrix'?'F*F':d.vis.kind==='inverse'?'F⁻¹':d.vis.kind==='energy'?'U*U = I':'vₖ';caption.textContent=d.vis.kind==='circle'?'Repeated complex rotations on the unit circle.':d.vis.kind==='sum'?'A finite phasor sum, seen geometrically.':d.vis.kind==='matrix'?'Off-diagonal entries cancel.':d.vis.kind==='inverse'?'The adjoint recovers the input after scaling.':d.vis.kind==='energy'?'Normalization preserves squared norm.':'Orthogonal modes build a complete basis.';
   lines.innerHTML=d.lines.map((ln,i)=>`<div class="fdn-line fdn-${ln.size}" style="animation-delay:${i*135}ms"><div class="fdn-line-label">${ln.label}</div>${ln.html}</div>`).join('');
   [...progress.children].forEach((node,i)=>{node.className=i===d.chapter?'is-current':i<d.chapter?'is-done':'';});t=0;draw();
  }
  function animate(now){raf=0;if(!active||document.hidden)return;if(!previous)previous=now;const dt=Math.min((now-previous)/1000,.09);previous=now;if(motion)t+=dt;draw();if(motion)raf=requestAnimationFrame(animate);}
  function schedule(){if(active&&motion&&!raf&&!document.hidden){previous=0;raf=requestAnimationFrame(animate);}}
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  const onVisibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();};document.addEventListener('visibilitychange',onVisibility);
  reduced.addEventListener('change',e=>{motion=!e.matches;if(!motion){cancelAnimationFrame(raf);raf=0;}else schedule();draw();});
  resize();setStep(0);
  return {get step(){return step;},get active(){return active;},activate(){active=true;resize();schedule();},deactivate(){active=false;cancelAnimationFrame(raf);raf=0;},next(){if(step<seq.length-1){setStep(step+1);return true;}return false;},previous(){if(step>0){setStep(step-1);return true;}return false;},reset(){setStep(0);schedule();},toggleMotion(){motion=!motion;cancelAnimationFrame(raf);raf=0;if(motion)schedule();else draw();},setStep};
 };
 window.createFourierFoundationsScene=create;
})();