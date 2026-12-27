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

// Sliding active-tab highlight for the floating glass pill tabbars.
function moveTabHighlight(tabbar){
if(!tabbar) return;
let hl = tabbar.querySelector('.tab-highlight');
if(!hl){
hl = document.createElement('span');
hl.className = 'tab-highlight';
hl.setAttribute('aria-hidden', 'true');
hl.style.transition = 'none'; // first placement should not animate
tabbar.appendChild(hl);
}
const active = tabbar.querySelector('.tab-btn[aria-selected="true"]') || tabbar.querySelector('.tab-btn');
if(!active) return;
hl.style.left = active.offsetLeft + 'px';
hl.style.width = active.offsetWidth + 'px';
hl.style.top = active.offsetTop + 'px';
hl.style.height = active.offsetHeight + 'px';
if(hl.style.transition === 'none'){
void hl.offsetWidth; // force reflow so the spring transition re-enables
hl.style.transition = '';
}
}

function celebrate(){
const colors = ['#FACC15','#FDE047','#F59E0B','#F43F5E','#8B5CF6','#10B981'];
for(let i = 0; i < 60; i++){
const piece = document.createElement('div');
piece.className = 'confetti-piece';
piece.style.left = (Math.random() * 100) + 'vw';
piece.style.background = colors[Math.floor(Math.random() * colors.length)];
const duration = (1.8 + Math.random() * 1.2);
piece.style.animationDuration = duration + 's';
piece.style.animationDelay = (Math.random() * 0.4) + 's';
document.body.appendChild(piece);
setTimeout(() => piece.remove(), (duration + 0.6) * 1000);
}
}

function getBestKey(cls, subj){
return 'lockerNotesBest_' + cls + '_' + subj;
}
function getBestScore(cls, subj){
try{
const v = localStorage.getItem(getBestKey(cls, subj));
return v === null ? null : parseInt(v);
}catch(e){ return null; }
}
function setBestScore(cls, subj, score){
try{ localStorage.setItem(getBestKey(cls, subj), score); }catch(e){}
}

function updateMockProgress(total){
const answered = new Set();
document.querySelectorAll('#mockTestArea input[type=radio]:checked').forEach(input => {
answered.add(input.name);
});
const fill = document.getElementById('mockProgressFill');
if(fill){
fill.style.width = (answered.size / total * 100) + '%';
}
}

function animateScoreCount(el, finalScore, total, prefixText, suffixText, onDone){
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduceMotion || finalScore === 0){
el.textContent = prefixText + finalScore + ' / ' + total + suffixText;
if(onDone) onDone();
return;
}
let current = 0;
const stepTime = Math.max(40, 600 / finalScore);
const interval = setInterval(() => {
current++;
el.textContent = prefixText + current + ' / ' + total;
if(current >= finalScore){
clearInterval(interval);
el.textContent = prefixText + finalScore + ' / ' + total + suffixText;
if(onDone) onDone();
}
}, stepTime);
}

// 1-click WhatsApp "Beat My Score" challenge, added inside #mockResult
// once the score count-up finishes (the animation's textContent writes
// would wipe any child element added earlier).
const SITE_URL = 'https://adityashorag-crypto.github.io/Locker-Notes/';
function addChallengeButton(resultBox, score, total, subj){
if(!resultBox || resultBox.querySelector('.challenge-btn')) return;
const a = document.createElement('a');
a.className = 'btn btn-solid challenge-btn';
a.target = '_blank';
a.rel = 'noopener';
const msg = 'I scored ' + score + ' / ' + total + ' on the ' + (SUBJECT_LABELS[subj] || subj) + ' mock test on Locker Notes (' + levelName(country, level, currentStream) + ') - can you beat my score? ' + SITE_URL;
a.href = 'https://wa.me/?text=' + encodeURIComponent(msg);
a.innerHTML = '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg> Challenge a Friend on WhatsApp';
resultBox.appendChild(a);
}

function submitMockTest(){
const area = document.getElementById('mockTestArea');
const cls = area.dataset.cls;
const subj = area.dataset.subj;
const questions = document.querySelectorAll('.mock-question');
const isRetry = area.dataset.retry === '1';
const missedIdx = [];
let score = 0;
questions.forEach((qDiv, qi) => {
const correct = parseInt(qDiv.dataset.correct);
const selected = qDiv.querySelector('input[name="mockq' + qi + '"]:checked');
const labels = qDiv.querySelectorAll('.mock-option');
labels.forEach((label, oi) => {
label.classList.remove('correct', 'incorrect');
if(oi === correct){
label.classList.add('correct');
} else if(selected && parseInt(selected.value) === oi){
label.classList.add('incorrect');
}
});
if(selected && parseInt(selected.value) === correct){
score++;
} else {
missedIdx.push(qi);
}
addExplainButton(qDiv, (area._questions || [])[qi], selected ? parseInt(selected.value) : -1);
});

const prevBest = getBestScore(cls, subj);
const isNewBest = !isRetry && (prevBest === null || score > prevBest);
if(isNewBest){
setBestScore(cls, subj, score);
}

const resultBox = document.getElementById('mockResult');
const isPerfect = score === questions.length;
resultBox.className = 'mock-result visible' + (isPerfect ? ' perfect' : '');

let prefixText, suffixText;
if(isPerfect){
prefixText = 'Perfect score! ';
suffixText = '';
celebrate();
} else if(isNewBest){
prefixText = 'You scored ';
suffixText = ' — New best!';
} else {
prefixText = 'You scored ';
suffixText = '';
}
animateScoreCount(resultBox, score, questions.length, prefixText, suffixText, function(){ addChallengeButton(resultBox, score, questions.length, subj); });
showRetryMissed(area, missedIdx);
if(!isRetry) recordProgress(subj, score, questions.length);
updateMistakes(subj, area, missedIdx);
resultBox.scrollIntoView({behavior:'smooth', block:'center'});
}

// ---------- Quick Answers search ----------
const qaData = [
{tag:"math", q:"How do I add fractions?", a:"Find a common denominator, convert each fraction to it, then add the numerators and keep that denominator.", keywords:["fraction","fractions","denominator","add"]},
{tag:"math", q:"What is the order of operations?", a:"PEMDAS: Parentheses, Exponents, Multiplication/Division (left to right), then Addition/Subtraction (left to right).", keywords:["pemdas","order of operations","bodmas"]},
{tag:"math", q:"How do I solve for x in a simple equation?", a:"Do the same operation to both sides to isolate x — whatever you add, subtract, multiply, or divide on one side, do to the other too.", keywords:["solve for x","algebra","equation","isolate"]},
{tag:"math", q:"What is a prime number?", a:"A number greater than 1 that's only divisible by 1 and itself — like 2, 3, 5, 7, 11.", keywords:["prime number","prime","factors"]},
{tag:"sci", q:"What is photosynthesis?", a:"Plants use sunlight, water, and carbon dioxide to make their own food (glucose), releasing oxygen as a byproduct.", keywords:["photosynthesis","plants","chlorophyll"]},
{tag:"sci", q:"What's the difference between speed and velocity?", a:"Speed is how fast something is moving. Velocity is speed plus direction.", keywords:["speed","velocity","physics"]},
{tag:"sci", q:"What are the states of matter?", a:"Solid, liquid, and gas are the main three — particles are tightly packed in solids, loosely connected in liquids, and spread out in gases.", keywords:["states of matter","solid","liquid","gas"]},
{tag:"sci", q:"What is Newton's third law?", a:"For every action, there's an equal and opposite reaction — when you push on something, it pushes back on you just as hard.", keywords:["newton","third law","physics"]},
{tag:"eng", q:"How do I start an essay introduction?", a:"Hook the reader with a question, fact, or short story, then state your main idea in one clear sentence.", keywords:["essay","introduction","intro","thesis"]},
{tag:"eng", q:"What's the difference between a metaphor and a simile?", a:"A simile compares using 'like' or 'as.' A metaphor says one thing IS another, without 'like' or 'as.'", keywords:["metaphor","simile","figurative language"]},
{tag:"eng", q:"What's the difference between affect and effect?", a:"'Affect' is usually a verb (to influence something). 'Effect' is usually a noun (the result of something).", keywords:["affect","effect","grammar"]},
{tag:"hist", q:"How do I remember historical dates?", a:"Link each date to a story or image, and place events on a timeline instead of memorizing them in isolation.", keywords:["dates","history","memorize","timeline"]},
{tag:"hist", q:"What caused World War I?", a:"A mix of alliances, militarism, and nationalism — the immediate spark was the assassination of Archduke Franz Ferdinand in 1914.", keywords:["world war 1","ww1","causes"]},
{tag:"life", q:"How do I deal with exam stress?", a:"Break your revision into small chunks, take real breaks, and remember that one test doesn't decide everything.", keywords:["stress","exam","anxious","nervous","test anxiety"]},
{tag:"life", q:"How do I make new friends at school?", a:"Start small — ask someone about something they're into, join a club, and give it time. Most friendships build slowly.", keywords:["friends","lonely","shy","social"]},
{tag:"life", q:"How do I manage my time better?", a:"Write down your 3 most important tasks each day before anything else, and tackle the hardest one first while your energy is highest.", keywords:["time management","procrastinate","organize"]},
{tag:"life", q:"How do I stay motivated?", a:"Break big goals into small, specific tasks — motivation usually follows action, not the other way around.", keywords:["motivation","motivated","lazy"]},
{tag:"life", q:"What do I do if I'm being bullied?", a:"Tell a trusted adult right away — a teacher, parent, or counselor. You don't have to handle it alone, and it's not your fault.", keywords:["bully","bullied","bullying"]},
];

const searchInput = document.getElementById('quickSearch');
const qaResults = document.getElementById('qaResults');

function renderQaResults(query){
qaResults.innerHTML = '';
if(!query.trim()){
qaResults.innerHTML = '<p class="qa-empty">Start typing above, or <a href="#ask">ask us directly</a> for anything not listed here.</p>';
return;
}
const q = query.toLowerCase();
const matches = qaData.filter(item =>
item.q.toLowerCase().includes(q) ||
item.keywords.some(k => k.includes(q) || q.includes(k))
).slice(0, 6);

if(matches.length === 0){
qaResults.innerHTML = '<p class="qa-empty">No quick match yet — <a href="#ask">ask us directly</a> and get an instant answer instead.</p>';
return;
}
matches.forEach(item => {
const div = document.createElement('div');
div.className = 'qa-item';
div.setAttribute('data-tag', item.tag);
div.innerHTML = '<p class="q">' + item.q + '</p><p class="a">' + item.a + '</p>';
qaResults.appendChild(div);
});
}

searchInput.addEventListener('input', (e) => renderQaResults(e.target.value));
renderQaResults('');

// ---------- Ask Anything ----------
const WORKER_URL = "https://locker-notes-ai.aditya012345gupta.workers.dev";

function cleanAnswerText(text){
return text
.replace(/^#{1,6}\s*/gm, '')
.replace(/\*\*(.*?)\*\*/g, '$1')
.replace(/\*(.*?)\*/g, '$1')
.replace(/^[-*]\s+/gm, '• ')
.replace(/`([^`]*)`/g, '$1')
.trim();
}

function parseAnswer(text){
const stepsMatch = text.match(/(?:^|\n)\s*STEPS:\s*([\s\S]+)$/i);
let mainText = text;
let steps = [];
if(stepsMatch){
mainText = text.slice(0, stepsMatch.index).trim();
steps = stepsMatch[1].trim().split('||').map(s => s.trim()).filter(Boolean);
}
mainText = mainText.replace(/^ANSWER:\s*/i, '').trim();
return { mainText, steps };
}

// KaTeX math rendering (optional). If the CDN is unreachable (offline), window.__katexFailed
// is set by the onerror handlers in class.html and answers simply stay as plain text.
function renderMath(container){
try{
if(window.__katexFailed || typeof window.renderMathInElement !== 'function') return;
const t = container.textContent || '';
if(t.indexOf('$$') === -1 && t.indexOf('\\(') === -1 && t.indexOf('\\[') === -1) return;
window.renderMathInElement(container, {
delimiters: [
{left: '$$', right: '$$', display: true},
{left: '\\(', right: '\\)', display: false},
{left: '\\[', right: '\\]', display: true}
],
throwOnError: false
});
}catch(e){}
}

let loadingInterval;
function startLoadingAnimation(el){
const phrases = ['Thinking', 'Working on it', 'Almost there'];
let phraseIndex = 0;
let dotCount = 0;
el.textContent = phrases[0];
loadingInterval = setInterval(() => {
dotCount = (dotCount + 1) % 4;
if(dotCount === 0){
phraseIndex = (phraseIndex + 1) % phrases.length;
}
el.textContent = phrases[phraseIndex] + '.'.repeat(dotCount);
}, 500);
}
function stopLoadingAnimation(){
if(loadingInterval) clearInterval(loadingInterval);
}

function renderAnswer(container, rawAnswer){
const cleaned = cleanAnswerText(rawAnswer);
const { mainText, steps } = parseAnswer(cleaned);
container.innerHTML = '';

const mainDiv = document.createElement('div');
mainDiv.className = 'answer-main';
mainDiv.textContent = mainText;
container.appendChild(mainDiv);

if(steps.length > 1){
const flow = document.createElement('div');
flow.className = 'flow-chart';
steps.forEach((step, i) => {
const box = document.createElement('div');
box.className = 'flow-step';
box.textContent = (i + 1) + '. ' + step;
flow.appendChild(box);
if(i < steps.length - 1){
const arrow = document.createElement('div');
arrow.className = 'flow-arrow';
arrow.textContent = '↓';
flow.appendChild(arrow);
}
});
container.appendChild(flow);
}
renderMath(container);
}

// How long to wait for the AI Teacher before giving up (milliseconds).
const TEACHER_TIMEOUT_MS = 30000;

// Sends a request to the AI Teacher backend (the Cloudflare Worker).
// Returns {status, data}; data is null if the reply wasn't valid JSON.
async function callTeacher(payload){
const controller = new AbortController();
const timer = setTimeout(function(){ controller.abort(); }, TEACHER_TIMEOUT_MS);
try{
const res = await fetch(WORKER_URL, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload),
signal: controller.signal
});
let data = null;
try{ data = await res.json(); }catch(e){ data = null; }
return { status: res.status, data: data };
} finally {
clearTimeout(timer);
}
}

function teacherErrorMessage(result, fallback){
if(result && result.data && typeof result.data.error === 'string' && result.data.error) return result.data.error;
if(result && result.status === 429) return 'The AI Teacher is very busy right now. Please wait a minute and try again.';
return fallback;
}

function teacherCatchMessage(err){
if(err && err.name === 'AbortError') return 'That took too long. Please try again.';
return 'Something went wrong. Check your connection and try again.';
}

// Adds a "Try again" button under an error message so students can retry in one tap.
function addRetryButton(box, retryFn){
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'btn btn-ghost retry-btn';
btn.textContent = 'Try again';
btn.onclick = retryFn;
box.appendChild(document.createElement('br'));
box.appendChild(btn);
}

// Class + optional subject and topic, sent to the AI Teacher so answers fit better.
function askContext(){
const subj = document.getElementById('askSubject');
const topic = document.getElementById('askTopic');
let ctx = levelName(country, level, currentStream);
if(subj && subj.value) ctx += ' | ' + subj.value;
if(topic && topic.value.trim()) ctx += ' | ' + topic.value.trim().slice(0, 30);
return ctx;
}

// ---- Saved answers (kept in this browser only, no account) ----
const NOTES_KEY = 'lockerNotesSaved';
function readSavedNotes(){
try{ const v = JSON.parse(localStorage.getItem(NOTES_KEY) || '[]'); return Array.isArray(v) ? v : []; }catch(e){ return []; }
}
function writeSavedNotes(list){
try{ localStorage.setItem(NOTES_KEY, JSON.stringify(list.slice(0, 30))); }catch(e){}
}
function addSaveButton(box, question, answer){
const btn = document.createElement('button');
btn.type = 'button'; btn.className = 'btn btn-ghost retry-btn'; btn.textContent = 'Save this answer';
btn.onclick = function(){
const list = readSavedNotes();
list.unshift({ q: question.slice(0, 200), a: cleanAnswerText(answer).slice(0, 1500) });
writeSavedNotes(list); renderSavedNotes();
btn.textContent = 'Saved'; btn.disabled = true;
};
box.appendChild(btn);
addLockerSave(box, 'AI Teacher answer', answer, 'Question: ' + question.slice(0, 120));
}
function renderSavedNotes(){
const wrap = document.getElementById('savedNotes');
if(!wrap) return;
const list = readSavedNotes();
wrap.textContent = '';
if(!list.length) return;
const h = document.createElement('h3'); h.textContent = 'My saved answers (kept on this device only)'; wrap.appendChild(h);
list.forEach(function(n, idx){
const item = document.createElement('details'); item.className = 'saved-note';
const s = document.createElement('summary'); s.textContent = n.q;
const p = document.createElement('p'); p.textContent = n.a;
const del = document.createElement('button'); del.type = 'button'; del.className = 'btn btn-ghost'; del.textContent = 'Delete';
del.onclick = function(){ const l = readSavedNotes(); l.splice(idx, 1); writeSavedNotes(l); renderSavedNotes(); };
item.appendChild(s); item.appendChild(p); item.appendChild(del); wrap.appendChild(item);
});
}

// ---- Mock tests: retry only the missed questions ----
function showRetryMissed(area, missedIdx){
const old = document.getElementById('mockRetryRow'); if(old) old.remove();
if(!missedIdx.length) return;
const shown = area._questions || [];
const subset = missedIdx.map(function(i){ return shown[i]; }).filter(Boolean);
if(!subset.length) return;
const row = document.createElement('div'); row.id = 'mockRetryRow'; row.className = 'mock-retry-row';
const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-ghost';
btn.textContent = 'Retry the ' + subset.length + ' I missed';
btn.onclick = function(){ loadMockTest(subset); };
row.appendChild(btn); area.appendChild(row);
}

// ---- Flashcards, made from the mock test questions (question on the front, answer on the back) ----
function openFlashcards(){
const sel = document.getElementById('mockSubject');
const area = document.getElementById('mockTestArea');
if(!sel || !area || !activeMockSet) return;
const cards = (activeMockSet[sel.value] || []).map(function(q){ return { front: q.q, back: q.options[q.correct] }; });
if(!cards.length) return;
let i = 0, showBack = false;
area.innerHTML = ''; area.dataset.retry = '';
const box = document.createElement('div'); box.tabIndex = 0; box.setAttribute('role', 'button');
const count = document.createElement('p'); count.className = 'mock-note';
const row = document.createElement('div'); row.className = 'mock-retry-row';
function draw(){
box.textContent = showBack ? 'Answer: ' + cards[i].back : cards[i].front;
box.className = 'flashcard' + (showBack ? ' back' : '');
count.textContent = 'Card ' + (i + 1) + ' of ' + cards.length + '. Tap the card to flip it.';
}
function flip(){ showBack = !showBack; draw(); }
function go(step){ i = (i + step + cards.length) % cards.length; showBack = false; draw(); }
box.onclick = flip;
box.onkeydown = function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); flip(); } };
[['Previous', function(){ go(-1); }], ['Next', function(){ go(1); }], ['Shuffle', function(){ cards.sort(function(){ return Math.random() - 0.5; }); i = 0; showBack = false; draw(); }]].forEach(function(b){
const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-ghost'; btn.textContent = b[0]; btn.onclick = b[1]; row.appendChild(btn);
});
area.appendChild(box); area.appendChild(count); area.appendChild(row);
draw();
area.scrollIntoView({behavior:'smooth', block:'nearest'});
}

// ---- Study Tools tab: summary, practice question, explain my mistake, writing feedback ----
const TOOL_UI = {
summary: { ph: 'Topic, e.g. photosynthesis', text: false },
practice: { ph: 'Topic, e.g. fractions', text: false },
mistake: { ph: 'Subject or question (optional)', text: true, tph: 'Paste your answer here' },
writing: { ph: 'What is it? e.g. essay about pollution', text: true, tph: 'Paste your essay or email here' }
};
function updateToolMode(){
const ui = TOOL_UI[document.getElementById('toolMode').value];
document.getElementById('toolTopic').placeholder = ui.ph;
const t = document.getElementById('toolText');
t.style.display = ui.text ? 'block' : 'none';
if(ui.tph) t.placeholder = ui.tph;
}
function renderPractice(box, p){
box.textContent = '';
const q = document.createElement('p'); q.textContent = p.question; box.appendChild(q);
const hint = document.createElement('p'); hint.textContent = 'Hint: ' + p.hint; hint.style.display = 'none'; box.appendChild(hint);
const ans = document.createElement('p'); ans.textContent = 'Answer: ' + p.answer + (p.explanation ? '\n' + p.explanation : ''); ans.style.display = 'none'; box.appendChild(ans);
const row = document.createElement('div'); row.className = 'mock-retry-row';
[['Show hint', function(){ hint.style.display = 'block'; }], ['Show answer', function(){ ans.style.display = 'block'; }], ['Another question', runTool]].forEach(function(b){
const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-ghost'; btn.textContent = b[0]; btn.onclick = b[1]; row.appendChild(btn);
});
box.appendChild(row);
}
async function runTool(){
const mode = document.getElementById('toolMode').value;
const topic = document.getElementById('toolTopic').value.trim();
const text = document.getElementById('toolText').value.trim();
const out = document.getElementById('toolOut');
const btn = document.getElementById('toolBtn');
if((TOOL_UI[mode].text && !text) || (!TOOL_UI[mode].text && !topic)){
out.className = 'answer-box tool-out visible error';
out.textContent = TOOL_UI[mode].text ? 'Paste your work first!' : 'Type a topic first!';
return;
}
btn.disabled = true;
out.className = 'answer-box tool-out visible';
out.textContent = 'Working on it...';
try{
const result = await callTeacher({ mode: mode, topic: topic, text: text, context: levelName(country, level, currentStream) });
const d = result.data;
if(d && d.practice && d.practice.question){
renderPractice(out, d.practice);
} else if(d && d.answer){
out.textContent = cleanAnswerText(d.answer);
renderMath(out);
} else {
out.className = 'answer-box tool-out visible error';
out.textContent = teacherErrorMessage(result, 'The AI Teacher is taking a break right now. Please try again in a little while.');
addRetryButton(out, runTool);
}
} catch(err){
out.className = 'answer-box tool-out visible error';
out.textContent = teacherCatchMessage(err);
addRetryButton(out, runTool);
} finally {
btn.disabled = false;
}
}

// ---- Study plan, progress and "continue studying" (kept in this browser only) ----
const PLAN_KEY = 'lockerPlan', PROG_KEY = 'lockerProgress', RECENT_KEY = 'lockerRecent';
function readJSON(k, f){ try{ const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? f : v; }catch(e){ return f; } }
function writeJSON(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function todayStr(){ return new Date().toISOString().slice(0, 10); }
function readPlan(){
const p = readJSON(PLAN_KEY, null);
const plan = (p && Array.isArray(p.items)) ? p : { day: todayStr(), items: [] };
if(plan.day !== todayStr()){ plan.items.forEach(function(it){ it.done = false; }); plan.day = todayStr(); writeJSON(PLAN_KEY, plan); }
return plan;
}
function addPlanItem(){
const input = document.getElementById('planInput');
const t = input.value.trim();
if(!t) return;
const plan = readPlan();
if(plan.items.length >= 15) return;
plan.items.push({ t: t.slice(0, 80), done: false });
writeJSON(PLAN_KEY, plan); input.value = ''; renderPlan();
}
function renderPlan(){
const ul = document.getElementById('planList');
if(!ul) return;
ul.textContent = '';
const plan = readPlan();
if(!plan.items.length){ const li = document.createElement('li'); li.textContent = 'No goals yet. Add a small one!'; ul.appendChild(li); return; }
plan.items.forEach(function(it, i){
const li = document.createElement('li');
const label = document.createElement('label'); if(it.done) label.className = 'done';
const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!it.done;
cb.onchange = function(){ const p = readPlan(); if(p.items[i]){ p.items[i].done = cb.checked; writeJSON(PLAN_KEY, p); renderPlan(); } };
label.appendChild(cb); label.appendChild(document.createTextNode(' ' + it.t));
const del = document.createElement('button'); del.type = 'button'; del.className = 'plan-del'; del.textContent = '\u00d7'; del.setAttribute('aria-label', 'Remove goal');
del.onclick = function(){ const p = readPlan(); p.items.splice(i, 1); writeJSON(PLAN_KEY, p); renderPlan(); };
li.appendChild(label); li.appendChild(del); ul.appendChild(li);
});
}
function recordProgress(subj, score, total){
const list = readJSON(PROG_KEY, []);
list.unshift({ s: (SUBJECT_LABELS[subj] || subj), c: levelName(country, level, currentStream), n: score, t: total, d: todayStr() });
writeJSON(PROG_KEY, list.slice(0, 30)); renderProgress();
}
// Smooth count-up for the My Progress percentage (respects reduced motion).
function animatePercent(el, target){
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const from = parseInt(el.textContent, 10) || 0;
if(reduce || from === target){ el.textContent = target + '%'; return; }
const dur = 700;
const start = (window.performance && performance.now) ? performance.now() : Date.now();
function frame(now){
const p = Math.min(1, (now - start) / dur);
const eased = 1 - Math.pow(1 - p, 3);
el.textContent = Math.round(from + (target - from) * eased) + '%';
if(p < 1) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
}
// Consecutive-day streak of finished mock tests (today may be still empty).
function dayStreak(list){
const days = {};
list.forEach(function(it){ if(it && it.d) days[it.d] = true; });
const cur = new Date();
if(!days[cur.toISOString().slice(0, 10)]) cur.setDate(cur.getDate() - 1);
let streak = 0;
for(;;){
if(!days[cur.toISOString().slice(0, 10)]) break;
streak++; cur.setDate(cur.getDate() - 1);
}
return streak;
}
// Live frosted-glass streak pill in the floating header (both pages).
function renderHeaderStreak(){
const pill = document.getElementById('headerStreak'), txt = document.getElementById('headerStreakText');
if(!pill || !txt) return;
const s = dayStreak(readJSON(PROG_KEY, []));
txt.textContent = s + '-Day Streak';
pill.hidden = s < 1;
}
function updateProgressStats(){
const list = readJSON(PROG_KEY, []);
const pctEl = document.getElementById('progressPct');
const barEl = document.getElementById('progressBarFill');
const quizEl = document.getElementById('quizPill');
const streakEl = document.getElementById('streakText');
if(!pctEl && !barEl && !quizEl && !streakEl) return;
if(!list.length){
if(pctEl) pctEl.textContent = '0%';
if(barEl) barEl.style.width = '0%';
if(quizEl) quizEl.textContent = '0 tests done';
if(streakEl) streakEl.textContent = '0-day streak';
return;
}
let sum = 0;
list.forEach(function(it){ if(it.t > 0) sum += it.n / it.t; });
const pct = Math.round(sum / list.length * 100);
if(pctEl) animatePercent(pctEl, pct);
if(barEl) barEl.style.width = pct + '%';
if(quizEl) quizEl.textContent = list.length + (list.length === 1 ? ' test done' : ' tests done');
if(streakEl){ const s = dayStreak(list); streakEl.textContent = s + '-day streak'; }
}
function renderProgress(){
const ul = document.getElementById('progressList');
updateProgressStats();
renderHeaderStreak();
if(!ul) return;
ul.textContent = '';
const list = readJSON(PROG_KEY, []);
if(!list.length){ const li = document.createElement('li'); li.textContent = 'No mock tests finished yet.'; ul.appendChild(li); return; }
list.slice(0, 8).forEach(function(it){
const li = document.createElement('li');
li.textContent = it.d + ': ' + it.c + ', ' + it.s + ' test, ' + it.n + ' / ' + it.t;
ul.appendChild(li);
});
}

// ---- Explain a mock test answer with the AI Teacher ----
function addExplainButton(qDiv, q, chosen){
if(!q || qDiv.querySelector('.mock-explain-btn')) return;
const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-ghost mock-explain-btn'; btn.textContent = q.e ? 'Show explanation' : 'Explain this answer';
const out = document.createElement('p'); out.className = 'mock-explain tool-out';
btn.onclick = async function(){
if(q.e){ out.textContent = q.e; btn.disabled = true; renderMath(out); addLockerSave(out, 'Mock test explanation', q.e, 'Mock test: ' + q.q.slice(0, 120)); return; }
btn.disabled = true; out.textContent = 'Working on it...';
const L = ['A', 'B', 'C', 'D', 'E', 'F'];
const text = 'Options:\n' + q.options.map(function(o, i){ return L[i] + ') ' + o; }).join('\n') + '\nCorrect answer: ' + L[q.correct] + ') ' + q.options[q.correct] + '\nStudent chose: ' + (chosen >= 0 ? L[chosen] + ') ' + q.options[chosen] : 'nothing');
try{
const result = await callTeacher({ mode: 'explain', topic: q.q, text: text, context: levelName(country, level, currentStream) });
if(result.data && result.data.answer){
out.textContent = cleanAnswerText(result.data.answer);
renderMath(out);
addLockerSave(out, 'Mock test explanation', result.data.answer, 'Mock test: ' + q.q.slice(0, 120));
} else {
out.textContent = teacherErrorMessage(result, 'The AI Teacher is taking a break right now. Please try again later.');
}
}catch(err){ out.textContent = teacherCatchMessage(err); }
btn.disabled = false;
};
qDiv.appendChild(btn); qDiv.appendChild(out);
}

// ---- Mistakes to review, grouped by subject (kept in this browser only) ----
const MIST_KEY = 'lockerMistakes';
function updateMistakes(subj, area, missedIdx){
const shown = area._questions || [];
let list = readJSON(MIST_KEY, []);
shown.forEach(function(q, i){
list = list.filter(function(m){ return m.q !== q.q; });
if(missedIdx.indexOf(i) >= 0) list.unshift({ s: (SUBJECT_LABELS[subj] || subj), q: q.q, a: q.options[q.correct], o: q.options, c: q.correct, b: 0, d: addDays(1) });
});
writeJSON(MIST_KEY, list.slice(0, 40)); renderMistakes(); renderReview();
}
function renderMistakes(){
const wrap = document.getElementById('mistakeList');
if(!wrap) return;
wrap.textContent = '';
const list = readJSON(MIST_KEY, []);
if(!list.length){ const p = document.createElement('p'); p.textContent = 'No mistakes saved. Questions you miss in mock tests show up here until you get them right.'; wrap.appendChild(p); return; }
const groups = {};
list.forEach(function(m){ (groups[m.s] = groups[m.s] || []).push(m); });
Object.keys(groups).forEach(function(s){
const g = document.createElement('div'); g.className = 'mistake-group';
const h = document.createElement('h4'); h.textContent = s + ' (' + groups[s].length + ')'; g.appendChild(h);
const ul = document.createElement('ul'); ul.className = 'plan-list';
groups[s].forEach(function(m){ const li = document.createElement('li'); li.textContent = m.q + ' Answer: ' + m.a; ul.appendChild(li); });
g.appendChild(ul); wrap.appendChild(g);
});
const clr = document.createElement('button'); clr.type = 'button'; clr.className = 'btn btn-ghost'; clr.textContent = 'Clear this list';
clr.onclick = function(){ writeJSON(MIST_KEY, []); renderMistakes(); };
wrap.appendChild(clr);
}

// ---- Spaced review: missed questions come back after 1, 2, 4, 7 and 14 days ----
const REVIEW_STEPS = [1, 2, 4, 7, 14];
function addDays(n){ const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function dueItems(){ const t = todayStr(); return readJSON(MIST_KEY, []).filter(function(m){ return m.o && m.d && m.d <= t; }); }
function renderReview(){
const wrap = document.getElementById('reviewArea');
if(!wrap) return;
wrap.textContent = '';
const due = dueItems();
const p = document.createElement('p');
if(!due.length){ p.textContent = 'Nothing to review today. Questions you miss come back here after a day, then less often as you get them right.'; wrap.appendChild(p); return; }
p.textContent = due.length + (due.length === 1 ? ' question is' : ' questions are') + ' ready to review.';
wrap.appendChild(p);
const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-solid'; btn.textContent = 'Start review';
btn.onclick = function(){ reviewNext(wrap); };
wrap.appendChild(btn);
}
function reviewNext(wrap){
const due = dueItems();
wrap.textContent = '';
if(!due.length){ renderReview(); return; }
const m = due[0];
const q = document.createElement('p'); q.textContent = m.q; wrap.appendChild(q);
const row = document.createElement('div'); row.className = 'mock-retry-row';
const fb = document.createElement('p'); fb.setAttribute('aria-live', 'polite');
m.o.forEach(function(opt, i){
const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost'; b.textContent = opt;
b.onclick = function(){
const list = readJSON(MIST_KEY, []);
const at = list.findIndex(function(x){ return x.q === m.q; });
const right = (i === m.c);
if(at >= 0){
if(right){ const nb = (list[at].b || 0) + 1; if(nb >= REVIEW_STEPS.length){ list.splice(at, 1); } else { list[at].b = nb; list[at].d = addDays(REVIEW_STEPS[nb]); } }
else { list[at].b = 0; list[at].d = addDays(1); }
writeJSON(MIST_KEY, list);
}
Array.prototype.forEach.call(row.children, function(x){ x.disabled = true; });
fb.textContent = right ? 'Correct!' : 'Not quite. The answer is: ' + m.a;
const next = document.createElement('button'); next.type = 'button'; next.className = 'btn btn-solid'; next.textContent = 'Next';
next.onclick = function(){ renderMistakes(); reviewNext(wrap); };
wrap.appendChild(next);
};
row.appendChild(b);
});
wrap.appendChild(row); wrap.appendChild(fb);
}

// ---- Study sprint timer (optional) ----
let sprintTimer = null;
const SPRINT_RING_C = 2 * Math.PI * 52; // circumference of the r=52 sprint ring
function setSprintRing(frac, label){
const ring = document.getElementById('sprintRing'), txt = document.getElementById('sprintRingText');
const clamped = Math.max(0, Math.min(1, frac));
if(ring){ ring.style.strokeDasharray = String(SPRINT_RING_C); ring.style.strokeDashoffset = String(SPRINT_RING_C * (1 - clamped)); }
if(txt && label !== undefined) txt.textContent = label;
}
function toggleSprint(){
const btn = document.getElementById('sprintBtn'), status = document.getElementById('sprintStatus'), done = document.getElementById('sprintDone'), inp = document.getElementById('sprintMin');
if(sprintTimer){
clearInterval(sprintTimer); sprintTimer = null; btn.textContent = 'Start sprint'; status.textContent = ''; done.textContent = 'Sprint stopped.';
let m0 = parseInt(inp.value, 10); if(!(m0 >= 5)) m0 = 5; if(m0 > 60) m0 = 60;
setSprintRing(1, m0 + ':00');
return; }
let mins = parseInt(inp.value, 10); if(!(mins >= 5)) mins = 5; if(mins > 60) mins = 60; inp.value = mins;
try{ localStorage.setItem('lockerSprintMin', String(mins)); }catch(e){}
const end = Date.now() + mins * 60000;
btn.textContent = 'Stop sprint'; done.textContent = '';
function tick(){
const left = Math.max(0, Math.round((end - Date.now()) / 1000));
if(left === 0){
clearInterval(sprintTimer); sprintTimer = null; btn.textContent = 'Start sprint'; status.textContent = '';
done.textContent = 'Time for a break! Stand up, stretch and drink some water.';
setSprintRing(1, mins + ':00');
try{ if(navigator.vibrate) navigator.vibrate(300); }catch(e){}
return;
}
const label = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
status.textContent = 'Focus time left: ' + label;
setSprintRing(left / (mins * 60), label);
}
tick(); sprintTimer = setInterval(tick, 1000);
}

// ---- Focus Music: collapsible Spotify drawer inside the Study Sprint card ----
// Embeds are lazy-loaded: no iframe (and no Spotify request) exists until a
// preset pill or a saved playlist is actually clicked. Swap the playlist IDs
// in FOCUS_MUSIC below any time — everything else keeps working.
const SPOTIFY_URL_KEY = 'lockerSpotifyUrl';
const FOCUS_MUSIC = {
lofi: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWZeKCajgoygM?utm_source=generator',
classical: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO?utm_source=generator',
rain: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX3Ogo9pFvBkY?utm_source=generator'
};
function toggleFocusMusic(){
const body = document.getElementById('fmBody'), btn = document.getElementById('fmToggle');
if(!body) return;
const show = body.hidden;
body.hidden = !show;
if(btn) btn.setAttribute('aria-expanded', show ? 'true' : 'false');
}
function loadSpotifyEmbed(src, pill){
const player = document.getElementById('fmPlayer');
if(!player) return;
player.textContent = '';
const iframe = document.createElement('iframe');
iframe.src = src;
iframe.title = 'Spotify player';
iframe.loading = 'lazy';
iframe.style.border = '0';
iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
player.appendChild(iframe);
document.querySelectorAll('.fm-pill').forEach(function(p){ p.setAttribute('aria-checked', p === pill ? 'true' : 'false'); });
}
function playFocusMusic(key){
if(!FOCUS_MUSIC[key]) return;
const pill = document.querySelector('.fm-pill[data-fm="' + key + '"]');
loadSpotifyEmbed(FOCUS_MUSIC[key], pill);
const note = document.getElementById('fmNote');
if(note) note.textContent = '';
}
// Accepts open.spotify.com/playlist/<id>, open.spotify.com/intl-xx/playlist/<id> or spotify:playlist:<id>.
function spotifyEmbedFromUrl(raw){
const s = String(raw || '').trim();
const m = s.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?playlist\/([A-Za-z0-9]+)/) || s.match(/^spotify:playlist:([A-Za-z0-9]+)/);
return m ? 'https://open.spotify.com/embed/playlist/' + m[1] + '?utm_source=generator' : null;
}
function saveFocusMusicUrl(){
const input = document.getElementById('fmUrl'), note = document.getElementById('fmNote');
const raw = input ? input.value.trim() : '';
const embed = spotifyEmbedFromUrl(raw);
if(!embed){
if(note) note.textContent = "That doesn't look like a Spotify playlist link. Try a link like open.spotify.com/playlist/...";
return;
}
try{ localStorage.setItem(SPOTIFY_URL_KEY, raw); }catch(e){}
loadSpotifyEmbed(embed, null);
if(note) note.textContent = 'Saved on this device. It will be ready next time you open the locker.';
}
(function(){
try{
const saved = localStorage.getItem(SPOTIFY_URL_KEY);
const input = document.getElementById('fmUrl');
if(saved && input) input.value = saved;
}catch(e){}
})();

// ---- Saved data controls ----
const DATA_KEYS = ['lockerNotesSaved', 'lockerPlan', 'lockerProgress', 'lockerMistakes', 'lockerRecent', 'lockerTextSize', 'lockerSprintMin', 'lockerTopics', 'lockerMyClass', 'lockerAskMode', 'lockerLockerItems', 'lockerSpotifyUrl'];
function renderDataControls(){
const wrap = document.getElementById('dataControls');
if(!wrap) return;
wrap.textContent = '';
const counts = [['saved answers', readSavedNotes().length], ['study goals', readPlan().items.length], ['finished tests', readJSON(PROG_KEY, []).length], ['questions to review', readJSON(MIST_KEY, []).length]];
const p = document.createElement('p');
p.textContent = 'Saved on this device only: ' + counts.map(function(c){ return c[1] + ' ' + c[0]; }).join(', ') + '. Also your last class and text size.';
wrap.appendChild(p);
[['Delete saved answers', ['lockerNotesSaved']], ['Delete plan and progress', ['lockerPlan', 'lockerProgress', 'lockerMistakes']], ['Delete all my data on this site', DATA_KEYS]].forEach(function(b){
const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-ghost'; btn.textContent = b[0];
btn.onclick = function(){
if(!window.confirm(b[0] + '? This cannot be undone.')) return;
b[1].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
if(b[1].indexOf('lockerTextSize') >= 0) document.documentElement.style.fontSize = '';
renderSavedNotes(); renderPlan(); renderProgress(); renderMistakes(); renderReview(); renderDataControls(); renderLockerCount(); renderLockerList();
};
wrap.appendChild(btn);
});
}

// ---- My Study Locker: saved notes drawer (kept in this browser only, works offline) ----
const LOCKER_KEY = 'lockerLockerItems';
const LOCKER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>';
const LOCKER_SAVED_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/><path d="m9 10 2 2 4-4"/></svg>';
const LOCKER_PRINTER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>';
const LOCKER_TRASH_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>';
function readLocker(){ const v = readJSON(LOCKER_KEY, []); return Array.isArray(v) ? v : []; }
function writeLocker(list){ writeJSON(LOCKER_KEY, list.slice(0, 50)); }
function saveToLocker(title, body, src){
const list = readLocker();
list.unshift({ id: String(Date.now()) + Math.floor(Math.random() * 1000), title: String(title || '').slice(0, 160), body: cleanAnswerText(String(body || '')).slice(0, 2000), src: src || 'Saved', d: todayStr() });
writeLocker(list); renderLockerCount(); renderLockerList();
}
function deleteLockerItem(id){ writeLocker(readLocker().filter(function(x){ return x.id !== id; })); renderLockerCount(); renderLockerList(); }
function renderLockerCount(){
const el = document.getElementById('lockerCount');
if(!el) return;
const n = readLocker().length;
el.textContent = n > 99 ? '99+' : String(n);
el.hidden = n === 0;
}
function renderLockerList(){
const wrap = document.getElementById('lockerList');
if(!wrap) return;
wrap.textContent = '';
const list = readLocker();
if(!list.length){ const p = document.createElement('p'); p.className = 'locker-empty'; p.textContent = 'Nothing saved yet. Press Save to Locker on any AI answer or mock-test explanation.'; wrap.appendChild(p); return; }
list.forEach(function(item){
const card = document.createElement('div'); card.className = 'locker-item';
const top = document.createElement('div'); top.className = 'locker-item-top';
const badge = document.createElement('span'); badge.className = 'locker-src'; badge.textContent = item.src || 'Saved';
const date = document.createElement('span'); date.className = 'locker-date'; date.textContent = item.d || '';
top.appendChild(badge); top.appendChild(date);
const h = document.createElement('h4'); h.textContent = item.title || 'Saved note';
const p = document.createElement('p'); p.textContent = item.body || '';
const actions = document.createElement('div'); actions.className = 'locker-actions';
const printBtn = document.createElement('button'); printBtn.type = 'button'; printBtn.className = 'btn btn-ghost locker-btn';
printBtn.innerHTML = LOCKER_PRINTER_SVG + ' Print';
printBtn.onclick = function(){ printLockerNote(item); };
const delBtn = document.createElement('button'); delBtn.type = 'button'; delBtn.className = 'btn btn-ghost locker-btn';
delBtn.innerHTML = LOCKER_TRASH_SVG + ' Delete';
delBtn.onclick = function(){ deleteLockerItem(item.id); };
actions.appendChild(printBtn); actions.appendChild(delBtn);
card.appendChild(top); card.appendChild(h); card.appendChild(p); card.appendChild(actions);
wrap.appendChild(card);
});
}
// Adds a "Save to Locker" bookmark button under an answer or explanation.
function addLockerSave(container, src, body, title){
if(!container || container.querySelector('.locker-save-btn')) return;
const bm = document.createElement('button');
bm.type = 'button'; bm.className = 'btn btn-ghost retry-btn locker-save-btn';
bm.innerHTML = LOCKER_SVG + ' Save to Locker';
bm.onclick = function(){
saveToLocker(title, body, src);
bm.disabled = true; bm.innerHTML = LOCKER_SAVED_SVG + ' Saved';
};
container.appendChild(bm);
}
function printLockerNote(item){
const box = document.getElementById('printNote');
if(!box) return;
box.textContent = '';
const h = document.createElement('h2'); h.textContent = item.title || 'Saved note'; box.appendChild(h);
const meta = document.createElement('p'); meta.className = 'print-meta';
meta.textContent = (item.src ? item.src + ' \u00b7 ' : '') + (item.d || '') + ' \u00b7 Locker Notes';
box.appendChild(meta);
const body = document.createElement('div'); body.className = 'print-body'; body.textContent = item.body || '';
box.appendChild(body);
document.body.classList.add('print-note');
const finish = function(){ document.body.classList.remove('print-note'); window.removeEventListener('afterprint', finish); };
window.addEventListener('afterprint', finish);
window.print();
setTimeout(finish, 3000);
}
function toggleLockerDrawer(open){
const drawer = document.getElementById('lockerDrawer');
const overlay = document.getElementById('lockerOverlay');
const btn = document.getElementById('lockerDrawerBtn');
if(!drawer) return;
const show = (typeof open === 'boolean') ? open : !drawer.classList.contains('open');
drawer.classList.toggle('open', show);
drawer.setAttribute('aria-hidden', show ? 'false' : 'true');
if(overlay) overlay.hidden = !show;
if(btn) btn.setAttribute('aria-expanded', show ? 'true' : 'false');
document.body.classList.toggle('locker-open', show);
if(show) renderLockerList();
}
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') toggleLockerDrawer(false); });

// ---- Print my plan ----
function printPlan(){
document.body.classList.add('print-plan');
const finish = function(){ document.body.classList.remove('print-plan'); window.removeEventListener('afterprint', finish); };
window.addEventListener('afterprint', finish);
window.print();
setTimeout(finish, 3000);
}

// ---- Topic map: a typical study order, with "learn first" hints and practice links ----
const TOPIC_KEY = 'lockerTopics';
function practiceTopic(name, subjectLabel){
switchTeacherTab('tools');
document.getElementById('toolMode').value = 'practice';
updateToolMode();
document.getElementById('toolTopic').value = name + ' (' + subjectLabel + ')';
document.getElementById('teacherPanelTools').scrollIntoView({ behavior: 'smooth', block: 'start' });
runTool();
}
function renderTopicMap(){
const wrap = document.getElementById('topicMap');
if(!wrap) return;
wrap.textContent = '';
if(country === 'general'){ const p = document.createElement('p'); p.textContent = 'Pick your country and class on the home page to see a topic map for your level.'; wrap.appendChild(p); return; }
const subj = document.getElementById('topicSubject').value;
const band = topicBand(level);
const list = TOPICS[subj][band];
const done = readJSON(TOPIC_KEY, {});
const idOf = function(t){ return subj + '|' + band + '|' + t[0]; };
const next = list.findIndex(function(t){ return !done[idOf(t)]; });
const ol = document.createElement('ol'); ol.className = 'topic-list';
list.forEach(function(t, i){
const li = document.createElement('li');
const label = document.createElement('label');
const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!done[idOf(t)];
cb.onchange = function(){ const d = readJSON(TOPIC_KEY, {}); if(cb.checked) d[idOf(t)] = true; else delete d[idOf(t)]; writeJSON(TOPIC_KEY, d); renderTopicMap(); };
label.appendChild(cb); label.appendChild(document.createTextNode(' ' + t[0]));
if(cb.checked) label.className = 'done';
li.appendChild(label);
if(i === next){ const b = document.createElement('strong'); b.textContent = ' Next up'; li.appendChild(b); }
if(t[1]){ const s = document.createElement('small'); s.textContent = 'Learn first: ' + t[1]; li.appendChild(document.createElement('br')); li.appendChild(s); }
const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-ghost'; btn.textContent = 'Practice this topic';
btn.onclick = function(){ practiceTopic(t[0], TOPICS[subj].label); };
li.appendChild(document.createElement('br')); li.appendChild(btn);
ol.appendChild(li);
});
wrap.appendChild(ol);
}

// ---- About this content: what it is, when it was updated, and where the official information is ----
function renderContentNote(){
const el = document.getElementById('contentNote');
if(!el) return;
el.textContent = 'About this content: this is study help written for students. It is not an official publication and does not replace your teacher, textbook or syllabus. Content last updated: ' + CONTENT_UPDATED + '. ';
const off = OFFICIAL_LINKS[country];
if(off){
el.appendChild(document.createTextNode('Official curriculum information: '));
const a = document.createElement('a'); a.href = off[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = off[0];
el.appendChild(a); el.appendChild(document.createTextNode('.'));
} else {
el.appendChild(document.createTextNode("Check your own school, state or province for the official standards."));
}
}

// ---- Answer style modes (prepended to the question before calling the AI Teacher) ----
const ASK_MODES = {
eli12: { label: "Explain Like I'm 12", prefix: 'Answer in simple words, like I am 12 years old.' },
bullets: { label: '5-Bullet Revision', prefix: 'Answer in exactly 5 short revision bullet points.' },
exam: { label: 'Formal Exam Answer', prefix: 'Answer formally, like a full-mark exam answer with clear steps.' }
};
let currentAskMode = 'eli12';
try{ const m = localStorage.getItem('lockerAskMode'); if(m && ASK_MODES[m]) currentAskMode = m; }catch(e){}
function setAskMode(mode){
if(!ASK_MODES[mode]) return;
currentAskMode = mode;
try{ localStorage.setItem('lockerAskMode', mode); }catch(e){}
const row = document.getElementById('askModeRow');
if(!row) return;
row.querySelectorAll('.mode-pill').forEach(function(b){ b.setAttribute('aria-checked', b.getAttribute('data-mode') === mode ? 'true' : 'false'); });
}

async function askQuestion(){
const input = document.getElementById('questionInput');
const answerBox = document.getElementById('answerBox');
const askBtn = document.getElementById('askBtn');
const question = input.value.trim();

if(!question){
answerBox.className = 'answer-box visible error';
answerBox.textContent = 'Type a question first!';
return;
}

askBtn.disabled = true;
answerBox.className = 'answer-box visible loading';
startLoadingAnimation(answerBox);

// Prepend the chosen answer style, but keep the student's own text within the
// Worker's 1000-character question limit (it truncates anything longer).
let styledQuestion = question;
const modePrefix = (ASK_MODES[currentAskMode] && ASK_MODES[currentAskMode].prefix) || '';
if(modePrefix && question.length <= 850){ styledQuestion = modePrefix + '\n\n' + question; }

try{
const result = await callTeacher({ question: styledQuestion, context: askContext() });
stopLoadingAnimation();

if(result.data && result.data.answer){
answerBox.className = 'answer-box visible';
renderAnswer(answerBox, result.data.answer);
addSaveButton(answerBox, question, result.data.answer);
} else {
answerBox.className = 'answer-box visible error';
answerBox.textContent = teacherErrorMessage(result, 'The AI Teacher is taking a break right now. Please try again in a little while.');
addRetryButton(answerBox, askQuestion);
}
} catch(err){
stopLoadingAnimation();
answerBox.className = 'answer-box visible error';
answerBox.textContent = teacherCatchMessage(err);
addRetryButton(answerBox, askQuestion);
} finally {
askBtn.disabled = false;
stopLoadingAnimation();
}
}

// ---------- AI Teacher: tabs + Essay & Email Coach ----------
function switchTeacherTab(which){
const tabs = document.querySelectorAll('#teacherTabbar .tab-btn');
const names = ['ask', 'coach', 'tools'];
const ids = ['teacherPanelAsk', 'teacherPanelCoach', 'teacherPanelTools'];
names.forEach(function(n, i){
tabs[i].setAttribute('aria-selected', n === which ? 'true' : 'false');
document.getElementById(ids[i]).classList.toggle('active', n === which);
});
moveTabHighlight(document.getElementById('teacherTabbar'));
}

// Shows coaching notes as plain text (never as HTML), under a small heading.
function setCoachNotes(box, notes){
box.textContent = '';
if(!notes) return;
const heading = document.createElement('strong');
heading.textContent = 'Coach Notes';
box.appendChild(heading);
box.appendChild(document.createTextNode(String(notes)));
}

async function generateDraft(){
const typeSel = document.getElementById('coachType');
const topicInput = document.getElementById('coachTopic');
const coachBtn = document.getElementById('coachBtn');
const output = document.getElementById('coachOutput');
const draftBox = document.getElementById('coachDraft');
const notesBox = document.getElementById('coachNotesBox');
const writingType = typeSel.value;
const topic = topicInput.value.trim();

if(!topic){
output.className = 'coach-output visible';
draftBox.textContent = 'Type a topic first!';
setCoachNotes(notesBox, '');
return;
}

coachBtn.disabled = true;
output.className = 'coach-output visible';
draftBox.textContent = 'Writing a draft...';
setCoachNotes(notesBox, '');

try{
const result = await callTeacher({
mode: 'essay',
writingType: writingType,
topic: topic,
context: levelName(country, level, currentStream)
});
const data = result.data;

if(data && data.draft){
draftBox.textContent = data.draft;
setCoachNotes(notesBox, data.notes);
} else if(data && data.answer){
// An older backend that doesn't know about essay mode sends a plain answer instead.
draftBox.textContent = cleanAnswerText(data.answer);
setCoachNotes(notesBox, '');
} else {
draftBox.textContent = teacherErrorMessage(result, "Couldn't generate a draft right now. Please try again in a little while.");
addRetryButton(draftBox, generateDraft);
setCoachNotes(notesBox, '');
}
} catch(err){
draftBox.textContent = teacherCatchMessage(err);
addRetryButton(draftBox, generateDraft);
setCoachNotes(notesBox, '');
} finally {
coachBtn.disabled = false;
}
}

const params = new URLSearchParams(window.location.search);
let country = params.get('country') || 'general';
let level = params.get('level') || null;
let currentStream = params.get('stream') || 'science';
if(!COUNTRIES[country]) country = 'general';
if(country !== 'general' && (!level || COUNTRIES[country].levels.indexOf(parseInt(level)) === -1)){
country = 'general'; level = null;
}
const SUBJECT_COLORS = ['var(--blue)','var(--green)','var(--coral)','var(--mustard)'];

function hasStreams(){
const meta = COUNTRIES[country];
return !!(meta && meta.streams && meta.streams.indexOf(parseInt(level,10)) !== -1);
}

function renderContext(){
document.getElementById('ctxTitle').textContent = levelName(country, level, currentStream);
const meta = COUNTRIES[country];
document.getElementById('ctxSub').textContent = country === 'general'
? 'Advice and study help that works for any class, in any country'
: meta.name + ' \u00b7 ' + meta.sub;
document.title = 'Locker Notes \u2014 ' + levelName(country, level, currentStream);
document.getElementById('hwSub').textContent = country === 'general'
? 'Universal study strategies that work at any level.'
: 'Study strategies for ' + levelName(country, level, currentStream) + '.';
}

function renderStreamPicker(){
const area = document.getElementById('streamPickerArea');
area.innerHTML = '';
if(!hasStreams()) return;
const row = document.createElement('div');
row.className = 'stream-row';
[['science','Science'],['commerce','Commerce'],['arts','Arts']].forEach(function(p){
const b = document.createElement('button');
b.className = 'class-btn stream-btn' + (currentStream === p[0] ? ' active' : '');
b.textContent = p[1];
b.onclick = function(){
currentStream = p[0];
const u = new URL(window.location);
u.searchParams.set('stream', p[0]);
history.replaceState({}, '', u);
renderStreamPicker(); renderContext(); renderHomework(); renderAdvice(); renderMockControls();
};
row.appendChild(b);
});
area.appendChild(row);
}

function renderHomework(){
const subjects = getHomework(country, level, currentStream);
const tabbar = document.getElementById('hwTabbar');
const wrap = document.getElementById('hwPanelWrap');
tabbar.innerHTML = ''; wrap.innerHTML = '';
if(!subjects) return;
subjects.forEach(function(subj, i){
const btn = document.createElement('button');
btn.className = 'tab-btn';
btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
btn.textContent = subj.label;
btn.onclick = function(){
tabbar.querySelectorAll('.tab-btn').forEach(function(b){
b.setAttribute('aria-selected','false');
});
btn.setAttribute('aria-selected','true');
moveTabHighlight(tabbar);
wrap.querySelectorAll('.panel').forEach(function(p){ p.classList.remove('active'); });
wrap.querySelector('.panel[data-p="' + subj.key + '"]').classList.add('active');
};
tabbar.appendChild(btn);

const panel = document.createElement('div');
panel.className = 'panel' + (i === 0 ? ' active' : '');
panel.dataset.p = subj.key;
const h3 = document.createElement('h3'); h3.textContent = subj.label; panel.appendChild(h3);
const ul = document.createElement('ul'); ul.className = 'tip-list';
subj.tips.forEach(function(tip){
const li = document.createElement('li');
li.style.setProperty('--tip-color', SUBJECT_COLORS[i % 4]);
const s = document.createElement('strong'); s.textContent = tip.h;
li.appendChild(s); li.appendChild(document.createTextNode(tip.b));
ul.appendChild(li);
});
panel.appendChild(ul);
wrap.appendChild(panel);
});
moveTabHighlight(tabbar);
}

function renderAdvice(){
const data = getAdvice(country, level, currentStream);
if(!data) return;
document.getElementById('adviceTierLabel').textContent = data.label;
const board = document.getElementById('adviceCorkboard');
board.innerHTML = '';
data.notes.forEach(function(n){
const div = document.createElement('div'); div.className = 'note';
const s = document.createElement('strong'); s.textContent = n.t;
const p = document.createElement('p'); p.textContent = n.x;
div.appendChild(s); div.appendChild(p); board.appendChild(div);
});
}

const SUBJECT_LABELS = {math:'Math', science:'Science', english:'English', history:'History', geography:'Geography', computer:'Computer Basics', evs:'EVS', gk:'General Knowledge', sst:'Social Studies', socialstudies:'Social Studies', humanities:'Humanities', phy:'Physics', chem:'Chemistry', acc:'Accountancy', bst:'Business Studies', eco:'Economics', hist:'History', pol:'Political Science', geo:'Geography', eng:'English'};
Object.assign(SUBJECT_LABELS, {math:'Mathematics', eng:'English', sci:'Science', comp:'Computer Science', ss:'Social Studies', hcg:'History, Civics and Geography', lang:'Language', lang_lit:'Language and Literature', pshe:'Personal and Social Education', individuals:'Individuals and Societies', inquiry:'Units of Inquiry', lang_acq:'Language Acquisition', sciences:'Sciences', arts:'Arts', evs:'Environmental Studies (EVS)', gk:'General Knowledge', sst:'Social Studies', examskills:'Cambridge Exam Skills'});
let activeMockSet = null;

function renderMockControls(){
const area = document.getElementById('mockControlsArea');
const testArea = document.getElementById('mockTestArea');
area.innerHTML = ''; testArea.innerHTML = '';
activeMockSet = country === 'general' ? null : getMockSet(country, level, currentStream);
const flashRow = document.getElementById('flashRow'); if(flashRow) flashRow.style.display = activeMockSet ? '' : 'none';

if(!activeMockSet){
const soon = document.createElement('div');
soon.className = 'mock-soon';
const p = document.createElement('p');
p.textContent = country === 'general'
? 'Pick your country and class on the home page to get practice tests matched to your level.'
: 'Mock tests for this level are coming soon. More are being added over time.';
soon.appendChild(p);
testArea.appendChild(soon);
return;
}

const controls = document.createElement('div'); controls.className = 'mock-controls';
const sel = document.createElement('select'); sel.id = 'mockSubject';
Object.keys(activeMockSet).forEach(function(k){
const o = document.createElement('option');
o.value = k; o.textContent = SUBJECT_LABELS[k] || k;
sel.appendChild(o);
});
controls.appendChild(sel);
const btn = document.createElement('button');
btn.className = 'btn btn-solid'; btn.textContent = 'Start Test'; btn.onclick = loadMockTest;
controls.appendChild(btn);
area.appendChild(controls);
const note = document.createElement('p'); note.className = 'mock-note';
note.textContent = '5 quick questions for ' + levelName(country, level, currentStream) + '.';
area.appendChild(note);
}

function loadMockTest(subset){
const subj = document.getElementById('mockSubject').value;
const isRetry = Array.isArray(subset);
const questions = isRetry ? subset : activeMockSet[subj];
const area = document.getElementById('mockTestArea');
area.innerHTML = '';
area.dataset.cls = country + '_' + level;
area.dataset.subj = subj;
area.dataset.retry = isRetry ? '1' : '';
area._questions = questions;

const resultBox = document.createElement('div');
resultBox.id = 'mockResult'; resultBox.className = 'mock-result';
area.appendChild(resultBox);

const best = getBestScore(area.dataset.cls, subj);
const bestInfo = document.createElement('p'); bestInfo.className = 'mock-best-info';
bestInfo.textContent = isRetry ? 'Practice round: only the questions you missed. This will not change your best score.' : best !== null
? ('Your best on this test: ' + best + ' / ' + questions.length)
: 'You have not attempted this test yet.';
area.appendChild(bestInfo);

const track = document.createElement('div'); track.className = 'mock-progress-track';
const fill = document.createElement('div'); fill.className = 'mock-progress-fill'; fill.id = 'mockProgressFill';
track.appendChild(fill); area.appendChild(track);

questions.forEach(function(q, qi){
const qDiv = document.createElement('div'); qDiv.className = 'mock-question';
qDiv.dataset.correct = q.correct;
const qt = document.createElement('p'); qt.className = 'mock-q-text';
qt.textContent = (qi + 1) + '. ' + q.q; qDiv.appendChild(qt);
q.options.forEach(function(opt, oi){
const label = document.createElement('label'); label.className = 'mock-option';
const radio = document.createElement('input');
radio.type = 'radio'; radio.name = 'mockq' + qi; radio.value = oi;
radio.addEventListener('change', function(){ updateMockProgress(questions.length); });
label.appendChild(radio); label.appendChild(document.createTextNode(opt));
qDiv.appendChild(label);
});
area.appendChild(qDiv);
});

const submit = document.createElement('button');
submit.className = 'btn btn-solid'; submit.textContent = 'Submit Test'; submit.onclick = submitMockTest;
area.appendChild(submit);
area.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function copyLink(){
navigator.clipboard.writeText(window.location.href).then(function(){
const fb = document.getElementById('copyFeedback');
fb.textContent = 'Copied!'; setTimeout(function(){ fb.textContent = ''; }, 2000);
});
}

renderContext();
renderStreamPicker();
renderHomework();
renderAdvice();
renderMockControls();

renderSavedNotes();
writeJSON(RECENT_KEY, { name: levelName(country, level, currentStream), href: 'class.html' + window.location.search });
renderPlan(); renderProgress(); updateToolMode();
(function(){ const pi = document.getElementById('planInput'); if(pi) pi.addEventListener('keydown', function(e){ if(e.key === 'Enter') addPlanItem(); }); })();
renderMistakes();
['answerBox','toolOut','coachOutput'].forEach(function(id){ const el = document.getElementById(id); if(el) el.setAttribute('aria-live', 'polite'); });
renderReview(); renderDataControls(); renderLockerCount(); renderLockerList(); setAskMode(currentAskMode);
(function(){
const m = parseInt(localStorage.getItem('lockerSprintMin'), 10), inp = document.getElementById('sprintMin');
if(inp && m >= 5 && m <= 60) inp.value = m;
if(inp){
const showMins = function(){ let v = parseInt(inp.value, 10); if(!(v >= 5)) v = 5; if(v > 60) v = 60; setSprintRing(1, v + ':00'); };
if(!sprintTimer) showMins();
inp.addEventListener('change', function(){ if(!sprintTimer) showMins(); });
}
['teacherPanelAsk', 'teacherPanelCoach'].forEach(function(id){
const panel = document.getElementById(id);
if(!panel || panel.querySelector('.privacy-note')) return;
const p = document.createElement('p'); p.className = 'privacy-note';
p.textContent = "Before you ask: please don't type passwords, your full name, address, school name or other private details.";
panel.insertBefore(p, panel.firstChild);
});
})();
renderTopicMap(); renderContentNote();
// Keep the sliding tab highlight glued to the active tab (fonts, resize, load).
window.addEventListener('resize', function(){
moveTabHighlight(document.getElementById('teacherTabbar'));
moveTabHighlight(document.getElementById('hwTabbar'));
});
window.addEventListener('load', function(){
moveTabHighlight(document.getElementById('teacherTabbar'));
moveTabHighlight(document.getElementById('hwTabbar'));
});
moveTabHighlight(document.getElementById('teacherTabbar'));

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
var lastY = window.scrollY || 0;
var ticking = false;
function apply(){
var y = window.scrollY || 0;
if(y < 30 || y < lastY){ header.classList.remove('header-compact'); }
else if(y > 50){ header.classList.add('header-compact'); }
lastY = y;
ticking = false;
}
apply();
window.addEventListener('scroll', function(){
if(!ticking){ ticking = true; window.requestAnimationFrame(apply); }
}, {passive:true});
})();
