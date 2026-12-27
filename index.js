function getMockSet(country, level, stream){
  if(country === 'general') return null;
  const c = MOCK[country];
  if(!c) return null;
  const s = c[String(level)];
  if(!s) return null;
  if(s.__streams__) return s.__streams__[stream] || null;
  return s;
}
function hasStreamsFor(country, level){
  const meta = COUNTRIES[country];
  return !!(meta && meta.streams && meta.streams.indexOf(parseInt(level,10)) !== -1);
}
function getHomework(country, level, stream){
  const c = CONTENT[country];
  if(!c) return null;
  if(country === 'general') return c.hw['all'];
  if(hasStreamsFor(country, level)) return c.hwStream[String(level)][stream];
  return c.hw[String(level)] || null;
}
function getAdvice(country, level, stream){
  const c = CONTENT[country];
  if(!c) return null;
  if(country === 'general') return c.advice['all'];
  if(hasStreamsFor(country, level)) return c.adviceStream[String(level)][stream];
  return c.advice[String(level)] || null;
}
function levelName(country, level, stream){
  const meta = COUNTRIES[country];
  if(country === 'general') return 'General \u00b7 For everyone';
  let t = levelText(meta, level);
  if(hasStreamsFor(country, level) && stream){
    const names = {science:'Science', commerce:'Commerce', arts:'Arts / Humanities'};
    t += ' \u00b7 ' + names[stream];
  }
  return t;
}


const THEME_ICONS = {
 sun:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
 moon:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>'
};
function toggleTheme(){
const cur = document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';
const next = cur==='dark'?'light':'dark';
document.documentElement.setAttribute('data-theme',next);
const b=document.getElementById('themeToggleBtn');
if(b) b.innerHTML = next==='dark'?THEME_ICONS.sun:THEME_ICONS.moon;
try{localStorage.setItem('lockerNotesTheme',next);}catch(e){}
}
(function(){const cur=document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';
const b=document.getElementById('themeToggleBtn'); if(b) b.innerHTML = cur==='dark'?THEME_ICONS.sun:THEME_ICONS.moon;})();
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}
function initReveal(){
const els=document.querySelectorAll('.reveal:not(.in-view)');
if('IntersectionObserver' in window){
const io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target);}});},{threshold:0.15});
els.forEach(function(el){io.observe(el);});
}else{els.forEach(function(el){el.classList.add('in-view');});}
}
initReveal();

let selectedCountry = null;
let selectedBoard = null;

const ICON_GLOBE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';
const ICON_FLAG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>';
const ICON_HISTORY = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>';
function renderCountries(){
const grid = document.getElementById('countryGrid');
grid.innerHTML = '';
['general','india','usa','uk','canada','ib','cambridge'].forEach(function(key){
const meta = COUNTRIES[key];
const card = document.createElement('button');
card.className = 'country-card' + (key==='general' ? ' general-card' : '') + (selectedCountry===key ? ' active' : '');
const flag = document.createElement('span');
flag.className='country-flag';
flag.innerHTML = (key==='general' || key==='ib') ? ICON_GLOBE : ICON_FLAG;
const nm = document.createElement('span');
nm.className='country-name';
nm.textContent = key==='general' ? 'General (For Everyone)' : meta.name;
const sub = document.createElement('span');
sub.className='country-sub';
sub.textContent = key==='general' ? 'Works for any class or country' : meta.sub;
card.appendChild(flag); card.appendChild(nm); card.appendChild(sub);
card.onclick = function(){ selectCountry(key); };
grid.appendChild(card);
});
}

function selectCountry(key){
selectedCountry = key;
selectedBoard = null;
renderCountries();
if(key === 'general'){
window.location.href = 'class.html?country=general';
return;
}
if(key === 'india'){
renderBoardPicker();
} else {
renderLevels(key, document.getElementById('levelArea'), true);
}
document.getElementById('levelArea').scrollIntoView({behavior:'smooth', block:'nearest'});
}

function renderBoardPicker(){
const area = document.getElementById('levelArea');
area.innerHTML = '';

const lbl = document.createElement('p');
lbl.className = 'step-label';
lbl.style.marginTop = '26px';
lbl.textContent = 'Step 2 \u2014 Your board';
area.appendChild(lbl);

const grid = document.createElement('div');
grid.className = 'level-grid';
[['india','CBSE / State Boards'],['icse','ICSE / ISC']].forEach(function(b){
const btn = document.createElement('a');
btn.className = 'level-btn' + (selectedBoard===b[0] ? ' active' : '');
btn.href = 'javascript:void(0)';
btn.textContent = b[1];
btn.onclick = function(){ selectedBoard = b[0]; renderBoardPicker(); };
grid.appendChild(btn);
});
area.appendChild(grid);

if(selectedBoard){
const sub = document.createElement('div');
sub.id = 'boardLevelArea';
area.appendChild(sub);
renderLevels(selectedBoard, sub, false);
}
}

function renderLevels(dataKey, area, isTopLevel){
const meta = COUNTRIES[dataKey];
if(isTopLevel) area.innerHTML = '';

const lbl = document.createElement('p');
lbl.className = 'step-label';
lbl.style.marginTop = '26px';
lbl.textContent = (isTopLevel ? 'Step 2' : 'Step 3') + ' \u2014 Your ' + meta.levelLabel.toLowerCase();
area.appendChild(lbl);

const grid = document.createElement('div');
grid.className = 'level-grid';
meta.levels.forEach(function(lv){
const a = document.createElement('a');
a.className = 'level-btn';
a.textContent = levelText(meta, lv);
a.href = 'class.html?country=' + dataKey + '&level=' + lv;
a.onclick = function(){ rememberClass(dataKey, lv, levelText(meta, lv)); };
grid.appendChild(a);
});
if(isTopLevel){
const gen = document.createElement('a');
gen.className = 'level-btn general-btn';
gen.textContent = 'General (For Everyone) \u2014 not sure? Start here';
gen.href = 'class.html?country=general';
grid.appendChild(gen);
}
area.appendChild(grid);
}

function copyLink(){
navigator.clipboard.writeText('https://adityashorag-crypto.github.io/Locker-Notes/').then(function(){
const fb=document.getElementById('copyFeedback');
fb.textContent='Copied!'; setTimeout(function(){fb.textContent='';},2000);
});
}

renderCountries();

// ---- Auto-Memory: remember the last country and class picked on this device ----
const MY_CLASS_KEY = 'lockerMyClass';
function rememberClass(country, lv, name){
try{ localStorage.setItem(MY_CLASS_KEY, JSON.stringify({ country: country, level: String(lv), name: name || '' })); }catch(e){}
}
function readMyClass(){
try{ const v = JSON.parse(localStorage.getItem(MY_CLASS_KEY) || 'null'); return (v && typeof v.country === 'string' && COUNTRIES[v.country]) ? v : null; }catch(e){ return null; }
}
(function(){
const mem = readMyClass();
if(!mem || mem.country === 'general') return;
// Pre-select the remembered country so its class grid is ready right away.
selectedCountry = mem.country;
renderCountries();
if(mem.country === 'india'){ selectedBoard = selectedBoard || 'india'; renderBoardPicker(); }
else { renderLevels(mem.country, document.getElementById('levelArea'), true); }
})();

// "Continue in [Country · Class]" banner for returning visitors.
(function(){
try{
if(sessionStorage.getItem('lnContinueDismissed')) return;
let href = null, name = '';
const mem = readMyClass();
if(mem){
href = 'class.html?country=' + encodeURIComponent(mem.country) + (mem.level ? '&level=' + encodeURIComponent(mem.level) : '');
const meta = COUNTRIES[mem.country];
name = mem.name || (mem.level && meta ? levelText(meta, mem.level) : (meta ? meta.name : ''));
}
let r = null;
try{ r = JSON.parse(localStorage.getItem('lockerRecent') || 'null'); }catch(e){}
if(r && typeof r.href === 'string' && /^class\.html\?/.test(r.href)){ href = r.href; name = String(r.name).slice(0, 60); }
if(!href || !name) return;
const grid = document.getElementById('countryGrid');
if(!grid) return;
const wrapEl = grid.parentNode;
if(wrapEl.querySelector('.continue-banner')) return;
const banner = document.createElement('div'); banner.className = 'continue-banner';
const icon = document.createElement('span'); icon.className = 'cb-icon'; icon.innerHTML = ICON_HISTORY;
const text = document.createElement('div'); text.className = 'cb-text';
const label = document.createElement('p'); label.className = 'cb-label'; label.textContent = 'Welcome back';
const nm = document.createElement('p'); nm.className = 'cb-name'; nm.textContent = 'Continue in ' + name;
text.appendChild(label); text.appendChild(nm);
const actions = document.createElement('div'); actions.className = 'cb-actions';
const go = document.createElement('a'); go.className = 'btn btn-solid'; go.href = href; go.textContent = 'Continue';
const dismiss = document.createElement('button'); dismiss.type = 'button'; dismiss.className = 'cb-dismiss'; dismiss.textContent = 'Not you?';
dismiss.onclick = function(){ try{ sessionStorage.setItem('lnContinueDismissed', '1'); }catch(e){} banner.remove(); };
actions.appendChild(go); actions.appendChild(dismiss);
banner.appendChild(icon); banner.appendChild(text); banner.appendChild(actions);
wrapEl.insertBefore(banner, wrapEl.firstChild);
}catch(e){}
})();

// Search across classes, subjects and topics.
(function(){
const grid = document.getElementById('countryGrid');
if(!grid) return;
const items = [];
function names(arr){ return (arr || []).map(function(s){ return s.label; }); }
Object.keys(COUNTRIES).forEach(function(k){
const m = COUNTRIES[k];
if(k === 'general'){ items.push({ title: 'General: for everyone', href: 'class.html?country=general', words: 'general everyone study skills advice', subs: '' }); return; }
m.levels.forEach(function(lv){
const hw = CONTENT[k] && CONTENT[k].hw ? CONTENT[k].hw[lv] : null;
const subs = Array.isArray(hw) ? names(hw) : (hw ? Array.prototype.concat.apply([], Object.keys(hw).map(function(s){ return names(hw[s]); })) : []);
const band = topicBand(lv);
const topics = ['math', 'science', 'english'].map(function(s){ return TOPICS[s][band].map(function(t){ return t[0]; }).join(' '); }).join(' ');
const streams = (m.streams && m.streams.indexOf(lv) !== -1) ? [['science', 'Science'], ['commerce', 'Commerce'], ['arts', 'Arts']] : [[null, '']];
streams.forEach(function(st){
items.push({
title: m.name + ': ' + levelText(m, lv) + (st[1] ? ' (' + st[1] + ')' : ''),
href: 'class.html?country=' + k + '&level=' + lv + (st[0] ? '&stream=' + st[0] : ''),
words: m.name + ' ' + levelText(m, lv) + ' ' + subs.join(' ') + ' ' + topics + ' ' + st[1],
subs: subs.filter(function(v, i, a){ return a.indexOf(v) === i; }).slice(0, 4).join(', ')
});
});
});
});
const box = document.createElement('div'); box.className = 'search-box';
const input = document.createElement('input'); input.type = 'search'; input.className = 'coach-input';
input.placeholder = 'Search a class, subject or topic, e.g. Class 5 or fractions';
input.setAttribute('aria-label', 'Search classes, subjects and topics');
const list = document.createElement('ul'); list.className = 'plan-list'; list.setAttribute('aria-live', 'polite');
function add(text, href){ const li = document.createElement('li'); if(href){ const a = document.createElement('a'); a.href = href; a.textContent = text; li.appendChild(a); } else { li.textContent = text; } list.appendChild(li); }
input.addEventListener('input', function(){
list.textContent = '';
const q = input.value.toLowerCase().replace(/\bmaths?\b/g, 'mathematics').split(/\s+/).filter(Boolean);
if(!q.length) return;
const found = items.filter(function(it){ const h = it.words.toLowerCase(); return q.every(function(w){ return h.indexOf(w) >= 0; }); });
found.slice(0, 12).forEach(function(it){ add(it.title + (it.subs ? ' - ' + it.subs : ''), it.href); });
if(!found.length) add('No matches. Try a class like "Class 5" or a subject like "Science".');
else if(found.length > 12) add('Showing 12 of ' + found.length + '. Type more words to narrow it down.');
});
box.appendChild(input); box.appendChild(list); grid.parentNode.insertBefore(box, grid);
})();

// ---- Header streak pill (same lockerProgress data as class.html) ----
(function(){
try{
const pill = document.getElementById('headerStreak'), txt = document.getElementById('headerStreakText');
if(!pill || !txt) return;
let list = [];
try{ const v = JSON.parse(localStorage.getItem('lockerProgress') || '[]'); if(Array.isArray(v)) list = v; }catch(e){}
const days = {};
list.forEach(function(it){ if(it && it.d) days[it.d] = true; });
const cur = new Date();
if(!days[cur.toISOString().slice(0, 10)]) cur.setDate(cur.getDate() - 1);
let streak = 0;
for(;;){
if(!days[cur.toISOString().slice(0, 10)]) break;
streak++; cur.setDate(cur.getDate() - 1);
}
txt.textContent = streak + '-Day Streak';
pill.hidden = streak < 1;
}catch(e){}
})();

// ---- Staggered entrance: hero cards, country tiles, bento panels ----
// 25ms steps capped at 100ms total — cards arrive as one crisp wave.
(function(){
try{
if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
var sel = '.hero .eyebrow, .hero h1, .hero > p, .cta-row, .country-card, .feature-card, .bento-card, .continue-banner';
var i = 0;
document.querySelectorAll(sel).forEach(function(el){
if(el.classList && el.classList.contains('reveal')) return;
el.style.setProperty('--ln-delay', Math.min(i * 25, 100) + 'ms');
el.classList.add('ln-enter');
i++;
});
}catch(e){}
})();

// ---- Auto-minimize the floating header while scrolling (passive, rAF-throttled;
// the .header-compact styling only exists inside the ≤768px media query) ----
(function(){
var header = document.querySelector('header');
if(!header) return;
var ticking = false;
function apply(){
var y = window.scrollY || 0;
if(y > 55){ header.classList.add('header-compact'); }
else if(y < 20){ header.classList.remove('header-compact'); }
ticking = false;
}
apply();
window.addEventListener('scroll', function(){
if(!ticking){ ticking = true; window.requestAnimationFrame(apply); }
}, {passive:true});
})();

(function(){
var intro = document.getElementById('intro');
if(!intro) return;
intro.addEventListener('animationend', function(event){
if(event.target === intro && event.animationName === 'introCurtain'){ intro.style.display = 'none'; }
});
})();
