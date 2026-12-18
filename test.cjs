const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const context = vm.createContext({ assert, console });
vm.runInContext(
  ["data", "chemistry"]
    .map((n) => fs.readFileSync(__dirname + "/dist/" + n + ".js", "utf8"))
    .join("\n") +
    String.raw`
assert.equal(elements.length,118);
assert.equal(new Set(elements.map(e=>e.s)).size,118);
for(const e of elements){
 assert.equal(e.shells.reduce((s,v)=>s+v),e.z,e.name);
 assert.equal(lookup(e.name)[0].e,e);
 assert.equal(lookup(e.s)[0].e,e);
 assert.equal(lookup(String(e.z))[0].e,e);
 assert(e.iso.length&&e.iso.every(n=>n>=e.z));
 for(let n of e.iso){
  for(let term of [n+e.s,e.s+'-'+n,e.s+n])assert.equal(lookup(term)[0]?.e,e,term);
  assert(lookup(String(n),'a').some(h=>h.e===e))
 }
 for(let x of elements){
 let result=predict(e,x);assert(result[0]&&result[2]&&!result.join('').includes('undefined'));
 assert.equal(result.join(),predict(x,e).join(),e.s+x.s)
 }
}
assert.equal(lookup('24.3')[0].e.s,'Mg');
assert.equal(lookup('²⁵Mg')[0].a,25);
assert.equal(lookup('40','a').map(h=>h.e.s).join(),'Ar,K,Ca');
assert.equal(lookup('14','a').map(h=>h.e.s).join(),'C,N');
assert.equal(lookup('12')[0].e.s,'Mg');
assert.equal(lookup('35.5')[0].e.s,'Cl');
for(let [a,b,k,f] of [['Mg','Cl','Ionic','MgCl₂'],['Al','Cl','Structure depends on phase','AlCl₃'],['H','F','Polar covalent','HF'],['Li','O','Ionic','Li₂O'],['Ag','F','Ionic','AgF'],['C','O','Polar covalent','CO₂'],['Mg','N','Ionic','Mg₃N₂']]){
 let [kind,formula]=predict(bySymbol(a),bySymbol(b));
 assert.equal(kind,k);assert.equal(formula,f)
}

for(let [symbol,states] of Object.entries(charges)){
 const e=bySymbol(symbol);
 for(let q of states){
 const {full,shells}=ionState(e,q);
 assert.equal(shells.reduce((n,m)=>n+m,0),e.z-q,symbol+' charge '+q);
 const hit=lookup(symbol+chargeLabel(q))[0];
 assert.equal(hit.e,e);assert.equal(hit.charge,q);
 assert(full!=='undefined');
 }
}
for(let [q,s,a,charge] of [['Fe3+','Fe',undefined,3],['25Mg2+','Mg',25,2],['³⁷Cl⁻','Cl',37,-1],['³⁷₁₇Cl⁻','Cl',37,-1],['Cl-37-','Cl',37,-1],['²⁴₁₂Mg²⁺','Mg',24,2],['Cl-','Cl',undefined,-1],['Mg-25^2+','Mg',25,2]]){
 const hit=lookup(q)[0];assert.equal(hit.e.s,s,q);assert.equal(hit.a,a,q);assert.equal(hit.charge,charge,q);
}
for(let bad of ['H2+','Mg99+','³⁷₁₈Cl⁻','Cl-99','10.6','A:3.5','<img>','__proto__'])assert.equal(lookup(bad).length,0,bad);
for(let [q,a,b] of [['Mg + Cl','Mg','Cl'],['MgCl₂','Mg','Cl'],['AgF','Ag','F'],['AlCl3','Al','Cl'],['CO2','C','O'],['water vs O',null,null],['H2O','H','O'],['Cu vs Zn','Cu','Zn'],['Fe2O3','Fe','O'],['MgCl',null,null],['Co',null,null]]){
 const pair=readPair(q);
 if(a){assert.equal(pair?.[0].s,a,q);assert.equal(pair?.[1].s,b,q)}else assert(!pair,q);
}
assert.equal(ionState(bySymbol('Fe'),3).full,bySymbol('Ar').full+' 3d5');
assert.equal(ionState(bySymbol('Cu'),2).full,bySymbol('Ar').full+' 3d9');
assert.equal(ionState(bySymbol('Cr'),3).full,bySymbol('Ar').full+' 3d3');
assert.equal(ionState(bySymbol('Mg'),2).full,bySymbol('Ne').full);
assert.equal(ionState(bySymbol('Cl'),-1).full,bySymbol('Ar').full);
assert.equal(ionState(bySymbol('Cl'),-4),null);
assert.equal(ionState(bySymbol('H'),1).full,'');
assert.equal(elements.flatMap(e=>e.iso).length,357);
console.log('Passed all element, shell, isotope, lookup and pair checks.');
`,
  context,
);
