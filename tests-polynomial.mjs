import assert from 'node:assert/strict';
import fs from 'node:fs';
const EPS=3e-10;
const near=(a,b)=>assert.ok(Math.abs(a-b)<EPS,`${a} is not ${b}`);
const add=([a,b],[c,d])=>[a+c,b+d];
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const root=(N,k)=>[Math.cos(-2*Math.PI*k/N),Math.sin(-2*Math.PI*k/N)];
const evaluate=(p,z)=>p.reduceRight((v,a)=>add(mul(z,v),a),[0,0]);
const transform=(x,k)=>x.reduce((sum,v,n)=>add(sum,mul(v,root(x.length,k*n))),[0,0]);
const equal=(x,y)=>{near(x[0],y[0]);near(x[1],y[1]);};
for(const N of [2,4,8,16,32]){
  const M=N/2;
  const x=Array.from({length:N},(_,j)=>[Math.sin(j*.32)+j/17,Math.cos(j*.41)-j/12]);
  const E=x.filter((_,j)=>j%2===0),O=x.filter((_,j)=>j%2===1);
  for(let k=0;k<N;k++){
    const z=root(N,k);
    equal(evaluate(x,z),transform(x,k));
    const sq=mul(z,z);
    const zM=root(M,k);
    equal(sq,zM);
    equal(evaluate(x,z),add(evaluate(E,sq),mul(z,evaluate(O,sq))));
    if(k<M){
      const neg=[-z[0],-z[1]];
      equal(root(N,k+M),neg);
      equal(evaluate(x,neg),add(evaluate(E,sq),mul(neg,evaluate(O,sq))));
      equal(transform(x,k+M),add(transform(E,k),mul(neg,transform(O,k))));
      equal(transform(x,k),add(transform(E,k),mul(z,transform(O,k))));
    }
  }
}
const html=fs.readFileSync('index.html','utf8');
assert.match(html,/David Esteban Martin Acosta/);
assert.doesNotMatch(html,/David Esteban Martínez Costa/);
assert.match(html,/id="polynomial-radix2"/);
assert.match(html,/assets\/polynomial-09\.js/);
assert.match(html,/assets\/polynomial-09\.css/);
assert.doesNotMatch(html,/id="cooley-tukey-idea"/); // removed earlier at user's request
console.log('Polynomial DFT, even–odd splitting, paired roots, cover name, scene integration verified.');