import assert from 'node:assert/strict';
const close=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const add=([a,b],[c,d])=>[a+c,b+d];
const sub=([a,b],[c,d])=>[a-c,b-d];
const reverseBits=(n,width)=>{let v=0;for(let i=0;i<width;i++){v=(v<<1)|(n&1);n>>=1;}return v;};
const ordered=(indices)=>indices.length===1?indices:[...ordered(indices.filter((_,i)=>i%2===0)),...ordered(indices.filter((_,i)=>i%2===1))];
const fft=input=>{
  const N=input.length, m=Math.log2(N);
  assert.ok(Number.isInteger(m));
  const a=Array.from({length:N},(_,j)=>[...input[reverseBits(j,m)]]);
  let butterflies=0, products=0, additions=0, stages=0;
  for(let s=1;s<=m;s++){
    const L=2**s;stages++;
    for(let start=0;start<N;start+=L)for(let j=0;j<L/2;j++){
      const p=start+j,q=p+L/2;
      const angle=-2*Math.PI*j/L;
      const phase=[Math.cos(angle),Math.sin(angle)];
      const w=mul(phase,a[q]);
      const old=[...a[p]];
      a[p]=add(old,w);a[q]=sub(old,w);
      butterflies++;products++;additions+=2;
    }
  }
  return {a,butterflies,products,additions,stages};
};
const dft=input=>{
 const N=input.length;
 return Array.from({length:N},(_,k)=>{
   let sum=[0,0];for(let n=0;n<N;n++){
     const ang=-2*Math.PI*k*n/N;sum=add(sum,mul(input[n],[Math.cos(ang),Math.sin(ang)]));
   }return sum;
 });
};
assert.deepEqual(Array.from({length:8},(_,n)=>reverseBits(n,3)),[0,4,2,6,1,5,3,7]);
assert.deepEqual(ordered([0,1,2,3,4,5,6,7]),[0,4,2,6,1,5,3,7]);
for(const N of [2,4,8,16,32]){
 const m=Math.log2(N);
 assert.deepEqual(ordered(Array.from({length:N},(_,n)=>n)),Array.from({length:N},(_,j)=>reverseBits(j,m)));
 const data=Array.from({length:N},(_,n)=>[Math.sin(.37*n+1),Math.cos(.23*n+.2)]);
 const out=fft(data),correct=dft(data);
 for(let k=0;k<N;k++){close(out.a[k][0],correct[k][0]);close(out.a[k][1],correct[k][1]);}
 assert.equal(out.stages,m);
 assert.equal(out.butterflies,N/2*m);
 assert.equal(out.products,N/2*m);
 assert.equal(out.additions,N*m);
}
const e1=Array.from({length:8},(_,n)=>[n===1?1:0,0]);
for(let k=0;k<8;k++){
 const [re,im]=fft(e1).a[k];close(re,Math.cos(-2*Math.PI*k/8));close(im,Math.sin(-2*Math.PI*k/8));
}
const recurrence=(N,c)=>N===1?0:2*recurrence(N/2,c)+c*N;
for(const N of [1,2,4,8,16,32,64])for(const c of [1,3,2.5])close(recurrence(N,c),c*N*Math.log2(N));
for(const N of [2,4,8,16,32,64,128])for(const C of [0.5,1,3]){
  const m=Math.log2(N);
  const levels=Array.from({length:m},(_,j)=>(2**j)*C*(N/(2**j)));
  levels.forEach(v=>close(v,C*N));
  close(levels.reduce((sum,v)=>sum+v,0),C*N*m);
  close(levels.reduce((sum,v)=>sum+v,0),recurrence(N,C));
}
console.log('Bit reversal, DIT FFT, butterfly counts and level-by-level recurrence verified.');