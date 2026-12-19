// Dependency-free checks for lesson coverage and browser interaction logic.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
class Element {
 constructor(){this.children=[];this.attributes={};this.value='';this.className='';this.classes=new Set();this.classList={add:c=>this.classes.add(c),remove:c=>this.classes.delete(c)};}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;}
 setAttribute(k,v){this.attributes[k]=v;}
 add(option){this.children.push(option);if(this.children.length===1)this.value=option.value;}
}
function setup({supported=true,blocked=false,saved='[]'}={}) {
 const elements=new Map();let storage=saved;let lastSpeech=null,cancels=0;
 const document={getElementById:id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);},createElement:()=>new Element(),querySelectorAll:selector=>{const all=[];const walk=e=>{all.push(e);e.children.forEach(walk);};elements.forEach(walk);return all.filter(e=>selector==='.speaking'?e.classes.has('speaking'):e.className==='listen');}};
 const synth={getVoices:()=>[{name:'English',lang:'en-GB',voiceURI:'english'}],cancel:()=>cancels++,speak:u=>lastSpeech=u,addEventListener:()=>{}};
 const window={addEventListener:()=>{}};if(supported){window.speechSynthesis=synth;window.SpeechSynthesisUtterance=function(){};}
 const context=vm.createContext({window,document,Option:function(text,value){return Object.assign(new Element(),{text,value});},SpeechSynthesisUtterance:function(text){this.text=text;},localStorage:{getItem:()=>{if(blocked)throw Error('blocked');return storage;},setItem:(k,v)=>{if(blocked)throw Error('blocked');storage=v;}}});
 vm.runInContext(read('english-data.js'),context);vm.runInContext(read('english.js'),context);
 return {get:id=>document.getElementById(id),units:window.englishUnits,speech:()=>lastSpeech,storage:()=>storage,cancels:()=>cancels};
}
const app=setup();
assert.equal(app.units.length,10);
assert.equal(app.units.reduce((n,u)=>n+u.lines.length,0),32);
for(const unit of app.units){assert(unit.vocabulary.length>0);for(const line of unit.lines)assert(line.hint?.length>20);}
assert.equal(app.get('units').children.length,10);
for(let i=0;i<10;i++){
 app.get('units').children[i].onclick();
 assert.equal(app.get('lesson-title').textContent,app.units[i].title);
 for(const row of app.get('lesson-content').children){assert(!row.children[0].textContent.includes('/'));assert(row.children[1].children[1].children[1].textContent);}
 app.get('words-tab').onclick();assert.equal(app.get('lesson-content').children.length,app.units[i].vocabulary.length);
 app.get('sentences-tab').onclick();
}
app.get('speed').value='0.75';
const row=app.get('lesson-content').children[0];row.children[1].children[0].onclick();
assert.equal(app.speech().lang,'en-GB');assert.equal(app.speech().rate,.75);assert(row.classes.has('speaking'));
app.speech().onend();assert(!row.classes.has('speaking'));
row.children[1].children[0].onclick();app.speech().onerror();assert(app.get('audio-status').textContent.includes('Chưa phát'));
row.children[1].children[0].onclick();const old=app.speech();app.get('previous').onclick();old.onend();assert(!app.get('audio-status').textContent.includes('Đến lượt'));
app.get('complete').checked=true;app.get('complete').onchange();assert.equal(app.storage(),'[9]');assert.equal(app.get('progress').value,1);
app.get('complete').checked=false;app.get('complete').onchange();assert.equal(app.storage(),'[]');
assert.equal(setup({saved:'[1,1,99,"2"]'}).get('progress').value,1);
assert.equal(setup({saved:'invalid'}).get('progress').value,0);
const blocked=setup({blocked:true});blocked.get('complete').checked=true;blocked.get('complete').onchange();assert(blocked.get('save-status').textContent.includes('chưa cho lưu'));
const unsupported=setup({supported:false});assert(unsupported.get('lesson-content').children[0].children[1].children[0].disabled);
for(const html of ['index.html','tieng_anh_4.html'])for(const match of read(html).matchAll(/(?:src|href)="([^"#]+)"/g)){if(!/^https?:/.test(match[1]))assert(fs.existsSync(path.join(__dirname,match[1])),`Missing ${match[1]}`);}
console.log('PASS: 10 units, 32 structures, all hints and local links; navigation, speech lifecycle, voice settings, saved progress and fallback states.');
