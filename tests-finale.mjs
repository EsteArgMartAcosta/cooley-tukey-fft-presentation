import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const js=readFileSync(new URL('./assets/finale-15.js',import.meta.url),'utf8');
const index=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('./assets/finale-15.css',import.meta.url),'utf8');

const state={};
const doc={getElementById(){return {insertAdjacentHTML(position,html){state.html=html;throw new Error('MARKUP_CAPTURED')}}}};
runInNewContext(js,{window:state,document:doc},{filename:'finale-15.js'});
assert.equal(typeof state.createFFTFinaleScenes,'function');
assert.throws(()=>state.createFFTFinaleScenes(),/MARKUP_CAPTURED/);
const html=state.html;
assert.ok(html.includes('id="fft-limitations"')&&html.includes('id="fft-conclusion"'));
assert.ok(html.includes('id="fftend-thanks"'));
assert.ok(html.includes('Thank <em>you.</em>'));
assert.ok(html.includes('David Esteban Martin Acosta'));
assert.equal((html.match(/class="scene fftend-scene"/g)||[]).length,2);

const stack=[],voidTags=new Set(['input','br','hr','meta','img','link']);
for(const tag of html.matchAll(/<(\/?)([a-z][\w-]*)(?:\s[^<>]*?)?\s*(\/?)>/gi)){
  const name=tag[2].toLowerCase();
  if(voidTags.has(name)||tag[3]==='/')continue;
  if(tag[1])assert.equal(stack.pop(),name,'closing tag matches last opening tag');
  else stack.push(name);
}
assert.equal(stack.length,0,'all finale tags must close');

assert.ok(index.includes('assets/finale-15.css'), 'final CSS is loaded');
assert.ok(index.includes('assets/finale-15.js'), 'final JS is loaded');
assert.ok(index.includes('createFFTFinaleScenes()'), 'final scenes are created before deck navigation');
for(const slug of ['fft-limitations','fft-conclusion']){
  assert.ok(index.includes("scene.id === '"+slug+"'"),slug+' is navigable');
  assert.ok(index.includes("this.scenes[this.index]?.id === '"+slug+"'"),slug+' is activated');
}
assert.ok(index.includes("finaleScenes.conclusion.next()"));
assert.ok(index.includes("finaleScenes.conclusion.previous()"));
assert.ok(css.includes('.fftend-scene[data-beat="6"] .fftend-thanks'),
  'last beat has dedicated quiet thank-you transition');

const N=16,TAU=2*Math.PI;
for(let j=0;j<N;j++){
  const x=TAU*j/N;
  assert.ok(Math.abs(Math.sin(x)-Math.sin(17*x))<1e-13,'exact aliasing at sample '+j);
}
const x=TAU/31;
assert.ok(Math.abs(Math.sin(x)-Math.sin(17*x))>.1,
  'different continuous signals yield identical samples');
const direct=64**2;
const radix2=64/2*Math.log2(64);
assert.equal(direct,4096);
assert.equal(radix2,192);
console.log('FFT finale HTML, navigation, aliasing identity, operation counts and thank-you transition verified.');