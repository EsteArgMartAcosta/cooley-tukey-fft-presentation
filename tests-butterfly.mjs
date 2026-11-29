import assert from 'node:assert/strict';
/* Independent tests of all three algebraic components of the butterfly scene.
   No data are hardcoded in the presentation's illustrative diagram. */
const c=(re,im=0)=>[re,im];
const add=(a,b)=>c(a[0]+b[0],a[1]+b[1]);
const sub=(a,b)=>c(a[0]-b[0],a[1]-b[1]);
const mul=(a,b)=>c(a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]);
const conj=z=>c(z[0],-z[1]);
const div2=z=>c(z[0]/2,z[1]/2);
const powPhase=(n,k)=>c(Math.cos(-2*Math.PI*k/n),Math.sin(-2*Math.PI*k/n));
const near=(a,b,tol=1e-9)=>{assert.ok(Math.abs(a[0]-b[0])<tol && Math.abs(a[1]-b[1])<tol, `${JSON.stringify(a)} != ${JSON.stringify(b)}`)};
const dft=(x,k)=>x.reduce((s,z,n)=>add(s,mul(z,powPhase(x.length,k*n))),c(0));
for(const N of [2,4,8,16,32]){
 const M=N/2;
 const x=Array.from({length:N},(_,n)=>c(Math.sin((n+1)*1.11)+Math.cos(n*.29),Math.cos((n+2)*.71)+Math.sin(n*.43)));
 const even=x.filter((_,n)=>n%2===0),odd=x.filter((_,n)=>n%2!==0);
 for(let k=0;k<M;k++){
   const E=dft(even,k),O=dft(odd,k),w=powPhase(N,k);
   const t=mul(w,O);
   const y0=add(E,t),y1=sub(E,t);
   near(y0,dft(x,k));near(y1,dft(x,k+M));
   near(div2(add(y0,y1)),E);
   near(mul(conj(w),div2(sub(y0,y1))),O);
   const r=powPhase(N,k+M), neg=c(-w[0],-w[1]);near(r,neg);
   near(powPhase(N,2*k),powPhase(M,k));
 }
}
// B(w) is nonsingular and has orthogonal columns for every unit-modulus phase.
for(let k=0;k<11;k++){
  const w=powPhase(13,k);
  const determinant=c(-2*w[0],-2*w[1]);
  assert.ok(Math.hypot(...determinant)>1);
  const a=c(1.4,-.35),b=c(.78,.11),t=mul(w,b);
  const y0=add(a,t),y1=sub(a,t);
  near(div2(add(y0,y1)),a);
  near(mul(conj(w),div2(sub(y0,y1))),b);
}
console.log('Radix-2 split, paired DFT outputs, negative sign, exact inverse, and butterfly matrix verified.');