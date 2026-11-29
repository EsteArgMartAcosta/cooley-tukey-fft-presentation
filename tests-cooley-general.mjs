import assert from 'node:assert/strict';

// Independent exact-factorization numerical checks, no external dependencies.
const W=(N,p)=>[Math.cos(-2*Math.PI*p/N),Math.sin(-2*Math.PI*p/N)];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
const near=(a,b,tol=2e-10)=>{assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<tol,`${a} != ${b}`);};
const N1=3,N2=4,N=N1*N2;
const pi=Array.from({length:N},(_,j)=>{const a=Math.floor(j/N2),b=j%N2;return a+N1*b;});
assert.deepEqual(pi,[0,3,6,9,1,4,7,10,2,5,8,11]);
assert.equal(new Set(pi).size,N);
for(let n=0;n<N;n++){
  const a=n%N1,b=Math.floor(n/N1);
  assert.equal(n,a+N1*b);
  assert.equal(pi[a*N2+b],n);
}
for(let a=0;a<N1;a++)for(let b=0;b<N2;b++)for(let c=0;c<N2;c++)for(let d=0;d<N1;d++){
  const n=a+N1*b,k=c+N2*d;
  near(W(N,n*k),mul(mul(W(N2,b*c),W(N,a*c)),W(N1,a*d)));
  assert.equal(n*k,a*c+a*N2*d+N1*b*c+N*b*d);
}
const dft=(arr)=>arr.map((_,k)=>arr.reduce((acc,z,n)=>add(acc,mul(z,W(arr.length,n*k))),[0,0]));
for(let seed=0;seed<5;seed++){
  const x=Array.from({length:N},(_,n)=>[Math.sin(n+.3*seed)*.8+n/9,Math.cos(.7*n+.13*seed)]);
  const direct=dft(x);
  const z=pi.map(i=>x[i]);
  const y=Array.from({length:N1},(_,a)=>dft(z.slice(a*N2,(a+1)*N2)));
  const t=y.map((line,a)=>line.map((value,c)=>mul(value,W(N,a*c))));
  const res=Array.from({length:N},()=>[0,0]);
  for(let c=0;c<N2;c++){
    const col=dft(Array.from({length:N1},(_,a)=>t[a][c]));
    for(let d=0;d<N1;d++)res[c+N2*d]=col[d];
  }
  for(let k=0;k<N;k++)near(res[k],direct[k]);
}
function matMul(A,B){return Array.from({length:A.length},(_,i)=>Array.from({length:B[0].length},(_,j)=>A[i].reduce((acc,z,k)=>add(acc,mul(z,B[k][j])),[0,0])));}
function kron(A,B){return Array.from({length:A.length*B.length},(_,r)=>Array.from({length:A[0].length*B[0].length},(_,c)=>mul(A[Math.floor(r/B.length)][Math.floor(c/B[0].length)],B[r%B.length][c%B[0].length])));}
const fftMat=(n)=>Array.from({length:n},(_,k)=>Array.from({length:n},(_,j)=>W(n,k*j)));
const eye=(n)=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>[+(i===j),0]));
const P=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>[+(j===pi[i]),0]));
const D=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>i===j?W(N,Math.floor(i/N2)*(i%N2)):[0,0]));
const factored=matMul(matMul(matMul(kron(fftMat(N1),eye(N2)),D),kron(eye(N1),fftMat(N2))),P);
const original=fftMat(N);
for(let k=0;k<N;k++)for(let n=0;n<N;n++)near(factored[k][n],original[k][n]);
const rev=(n,m)=>{let y=0;for(let j=0;j<m;j++)y=(y<<1)|((n>>j)&1);return y;};
assert.deepEqual(Array.from({length:8},(_,n)=>rev(n,3)),[0,4,2,6,1,5,3,7]);
console.log('Verified: mixed-radix bijection, phase identity, short DFT passes, full 12×12 matrix factorization, and distinct radix-2 bit reversal.');