import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const sandbox={window:{}};
const source=readFileSync(new URL('./assets/heat-application-12.js',import.meta.url),'utf8');
runInNewContext(source,sandbox,{filename:'heat-application-12.js'});
const math=sandbox.window.HeatFFTNumerics;
assert.ok(math,'math routines should be exported for reproducibility');

function near(a,b,tol=1e-12){assert.ok(Math.abs(a-b)<=tol, String(a)+' differs from '+String(b));}
function direct(values,k){
  let re=0,im=0;const n=values.length;
  for(let j=0;j<n;j++){const th=-2*Math.PI*k*j/n;re+=values[j]*Math.cos(th);im+=values[j]*Math.sin(th);}
  return {re,im};
}
for(const n of [8,16,32,64,128]){
  const arr=Array.from({length:n},(_,j)=>2+Math.sin(6*Math.PI*j/n)+.4*Math.cos(2*Math.PI*j/n));
  const fast=math.fft(arr,null,false);
  for(let k=0;k<n;k++){const want=direct(arr,k);near(fast.re[k],want.re,3e-11);near(fast.im[k],want.im,3e-11);}
  const inverse=math.fft(fast.re,fast.im,true);
  arr.forEach((v,j)=>{near(inverse.re[j],v);near(inverse.im[j],0);});
}
for(const n of [16,32,64,128]){
  for(const time of [0,.04,.08,.2,.32]){
    const result=math.spectral(n,time);
    let max=0,mean=0;
    for(let j=0;j<n;j++){
      const x=2*Math.PI*j/n;
      max=Math.max(max,Math.abs(result.x[j]-math.exact(x,time)));
      near(result.imag[j],0,1e-12);
      mean+=result.x[j]/n;
    }
    assert.ok(max<1e-12,'spectral solution should be exact for the resolved trigonometric input');
    near(mean,2,1e-12);
  }
}
const E=[16,32,64,128].map(n=>math.maxError(n,.08,'fd'));
for(let j=0;j<E.length-1;j++){const ratio=E[j]/E[j+1];assert.ok(ratio>3.8&&ratio<4.4,'FD error ratio should approach 4 (second order)');}
for(const n of [16,64,256,1024]){
  const directProducts=n*n;
  const fftProducts=n/2*Math.log2(n);
  assert.ok(fftProducts<directProducts);
}
console.log('Heat equation FFT, direct DFT identity, inverse, exact spectral solution, mean conservation, and O(h^2) finite differences verified.');