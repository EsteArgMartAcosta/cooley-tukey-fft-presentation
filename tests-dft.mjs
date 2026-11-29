import assert from 'node:assert/strict';
import { signal, N, SAMPLE_RATE, samples, dft, coefficients, oneSidedAmplitude, phasorPath } from './assets/dft-math.js';
const near=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
assert.equal(N,64);assert.equal(SAMPLE_RATE,64);
for(let n=0;n<N;n++) near(samples[n],signal(n/SAMPLE_RATE));
near(oneSidedAmplitude(3),1);
near(oneSidedAmplitude(8),.48);
for(const k of [0,1,2,4,5,6,7,9,10,16,32]) near(oneSidedAmplitude(k),0);
near(coefficients[3].re,0); near(coefficients[3].im,-N/2);
near(coefficients[8].re,0); near(coefficients[8].im,-.48*N/2);
near(coefficients[61].re,coefficients[3].re);
near(coefficients[61].im,-coefficients[3].im);
let energy=0, specEnergy=0;
for(const value of samples) energy+=value*value;
for(const coeff of coefficients)specEnergy+=coeff.magnitude**2/N;
near(energy,specEnergy,1e-8);
for(const k of [0,3,5,8,16,32]){
 const path=phasorPath(k);
 assert.equal(path.length,N+1);
 near(path.at(-1).re,2*coefficients[k].re/N);
 near(path.at(-1).im,2*coefficients[k].im/N);
}
assert.throws(()=>dft(samples,64),RangeError);
console.log('DFT spectral accuracy, bin symmetry, Parseval and phasor geometry verified.');

// Exact four-point matrix-vector example from the mathematical study notes.
const fourPointInput=[1,2,3,4];
const fourPointExpected=[[10,0],[-2,2],[-2,0],[-2,-2]];
for(let k=0;k<4;k++){
  const coeff=dft(fourPointInput,k);
  near(coeff.re,fourPointExpected[k][0]);
  near(coeff.im,fourPointExpected[k][1]);
}
console.log('Exact four-point DFT matrix-vector example verified.');

// Sixteen-sample signal and Fourier modes, matching the course study notes.
const sample16=Array.from({length:16},(_,n)=>Math.cos(2*Math.PI*3*n/16)+0.45*Math.cos(2*Math.PI*5*n/16));
for (let k=0;k<16;k++) {
  const z=dft(sample16,k);
  const expected=(k===3||k===13)?8:(k===5||k===11)?3.6:0;
  near(z.re,expected);
  near(z.im,0);
}
for(let k=0;k<16;k++)for(let l=0;l<16;l++) {
  let re=0,im=0;
  for(let j=0;j<16;j++) {const a=2*Math.PI*(l-k)*j/16;re+=Math.cos(a);im+=Math.sin(a);}
  near(re,k===l?16:0);near(im,0);
}
console.log('16-point real-signal Fourier peaks and mode orthogonality verified.');

// The mathematical foundations (3.1–3.6): roots, adjoint, inversion, Parseval, modes.
const cmul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const cadd=([a,b],[c,d])=>[a+c,b+d];
const cexp=theta=>[Math.cos(theta),Math.sin(theta)];
for(const S of [2,4,8,16]){
 for(let q=-2*S;q<=2*S;q++){
   let rootSum=[0,0];for(let n=0;n<S;n++)rootSum=cadd(rootSum,cexp(-2*Math.PI*n*q/S));
   near(rootSum[0],q%S===0?S:0,1e-9);near(rootSum[1],0,1e-9);
 }
 let F=Array.from({length:S},(_,k)=>Array.from({length:S},(_,n)=>cexp(-2*Math.PI*k*n/S)));
 for(let k=0;k<S;k++)for(let l=0;l<S;l++){
   let inner=[0,0];for(let n=0;n<S;n++)inner=cadd(inner,cmul([F[k][n][0],-F[k][n][1]],F[l][n]));
   near(inner[0],k===l?S:0,1e-9);near(inner[1],0,1e-9);
 }
 const x=Array.from({length:S},(_,j)=>[Math.sin(j+.4),Math.cos(j*.57)]);
 const X=Array.from({length:S},(_,k)=>F[k].reduce((sum,a,j)=>cadd(sum,cmul(a,x[j])),[0,0]));
 const rec=Array.from({length:S},(_,n)=>X.reduce((sum,z,k)=>cadd(sum,cmul(cexp(2*Math.PI*n*k/S),z)),[0,0]).map(v=>v/S));
 for(let n=0;n<S;n++){near(rec[n][0],x[n][0],1e-9);near(rec[n][1],x[n][1],1e-9);}
 const ein=x.reduce((s,[a,b])=>s+a*a+b*b,0),eout=X.reduce((s,[a,b])=>s+a*a+b*b,0);
 near(eout,S*ein,1e-9);
}
console.log('Roots of unity, Fourier orthogonality, inverse and Parseval verified.');
