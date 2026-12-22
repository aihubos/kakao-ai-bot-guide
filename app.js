'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), byId=id=>document.getElementById(id), put=(id,value)=>{byId(id).textContent=value};
const demos=[['첫 수업에 뭐 가져가면 돼요?','노트북과 충전기를 챙겨 주세요.','실습 계정에 미리 로그인해 두세요.','첫 수업 준비물 안내'],['신청 방법이랑 준비물 알려 주세요.','채널 홈에서 시간대를 고르세요.','노트북과 충전기도 필요해요.','AI 요약 · 신청 안내와 준비물 공지'],['오늘 환불받을 수 있나요?','환불 가능 여부는 확인이 필요해요.','담당자 문의를 선택해 주세요.','담당자 확인이 필요한 질문']];
const demosUI=all('[data-demo]');
demosUI.forEach(button=>button.addEventListener('click',()=>{
  const [q,line1,line2,reason]=demos[+button.dataset.demo];
  demosUI.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const scene=$('.exchange');scene.classList.remove('flash');void scene.offsetWidth;
  put('question',q);byId('answer').replaceChildren(line1,document.createElement('br'),line2);put('reason',reason);scene.classList.add('flash');
}));
all('[data-expand]').forEach(a=>a.addEventListener('click',()=>{byId(a.dataset.expand).open=true}));
function openHash(){const d=byId(location.hash.slice(1));if(d?.matches('details'))d.open=true}
window.addEventListener('hashchange',openHash);openHash();

const money=n=>Math.round(n).toLocaleString('ko-KR'), won=n=>money(n)+'원';
const limits=el=>Math.max(Number(el.min),Math.min(Number(el.max),Math.round(Number(el.value)||0)));
const val=id=>limits(byId(id));
function calculate(){
  const d=val('daily'), ratio=val('shareAI'), qty=d*30, calls=Math.round(qty*ratio/100);
  const input=val('inTok'),output=val('outTok'),fx=val('fx'),server=val('host'),events=val('sends')*15;
  const per=(input*75+output*450)/100000000;
  const ai=Math.round(calls*per*fx), save=Math.round(qty*per*fx)-ai;
  put('dailyOut',money(d)+'건');put('ratioOut',ratio+'%');
  for(const id of ['daily','shareAI']){const el=byId(id);el.style.setProperty('--fill',100*val(id)/Number(el.max)+'%');el.setAttribute('aria-valuetext',el.value+(id==='daily'?'건':'%'));}
  put('total',money(ai+server+events));put('count','월 '+money(qty)+'건 중 AI 답변 '+money(calls)+'건');
  put('usd','$'+(per*calls).toFixed(2));put('aiPay',won(ai));put('hostPay',won(server));put('sendPay',won(events));
  put('saving',qty===0?'하루 질문 수를 늘려서 비교해 보세요':ratio===100?'고정 답변을 쓰면 AI 비용을 줄일 수 있어요':save>0?'모두 AI로 답할 때보다 월 '+won(save)+' 절약':'현재 가정에서는 절감액이 0원이에요');
  put('assumption','30일 기준 · GPT-5.4 mini · AI 답변당 입력 '+money(input)+'토큰, 출력 '+money(output)+'토큰 · 1달러 '+won(fx)+' 가정');
}
const controls=all('.controls input');
controls.forEach(el=>{el.addEventListener('input',calculate);el.addEventListener('change',()=>{el.value=limits(el);calculate()});el.addEventListener('blur',()=>{if(!el.value){el.value=limits(el);calculate()}})});
$('#resetCalc').addEventListener('click',()=>{controls.forEach(el=>el.value=el.defaultValue);calculate()});calculate();

const steps=all('input[name=step]'),key='kakao-ai-bot-guide:steps:v1';
let cached=[];try{const restored=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(restored))cached=restored}catch{}
function progress(save){const list=steps.filter(s=>s.checked).map(s=>s.value);put('taskCount',list.length+' / '+steps.length);$('#taskProgress').value=list.length;
  if(save){try{localStorage.setItem(key,JSON.stringify(list))}catch{put('taskHelp','저장 기능이 꺼져 있어 이 화면에서만 체크할 수 있어요.')}}
}
steps.forEach(box=>{box.checked=cached.includes(box.value);box.addEventListener('change',()=>progress(true))});progress(false);
let notificationTimer;
function toast(value){put('toast',value);$('#toast').classList.add('show');clearTimeout(notificationTimer);notificationTimer=setTimeout(()=>$('#toast').classList.remove('show'),2200)}
async function copy(value,msg){try{await navigator.clipboard.writeText(value);toast(msg)}catch{const box=$('#manual textarea');box.value=value;$('#manual').showModal();box.focus();box.select()}}
$('#dismiss').addEventListener('click',()=>$('#manual').close());all('[data-copy]').forEach(button=>button.addEventListener('click',()=>copy(byId(button.dataset.copy).textContent.trim(),button.dataset.copy==='brief'?'개발 요청서를 복사했어요':'봇 지시문을 복사했어요')));
$('#share').addEventListener('click',async()=>{const url=$('meta[property="og:url"]').content;
  if(navigator.share){try{await navigator.share({title:document.title,url});return}catch(e){if(e.name==='AbortError')return}}
  await copy(url,'리포트 링크를 복사했어요');
});
const navLinks=all('nav a'), sections=navLinks.map(a=>byId(a.hash.slice(1)));
function setNav(){const max=document.documentElement.scrollHeight-innerHeight, fraction=Math.min(1,Math.max(0,scrollY/Math.max(1,max)));$('#progress').style.transform='scaleX('+fraction+')';
  const index=fraction>.995?sections.length-1:sections.map(s=>s.getBoundingClientRect().top).reduce((prev,y,i)=>y<Math.max(145,innerHeight*.23)?i:prev,-1);
  navLinks.forEach((link,i)=>{link.classList.toggle('on',i===index);if(i===index)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
}
let ticking=false;function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(()=>{setNav();ticking=false})}}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);window.addEventListener('load',setNav);all('details').forEach(d=>d.addEventListener('toggle',onScroll));setNav();
let printOpened=[];window.addEventListener('beforeprint',()=>{printOpened=all('details:not([open])');printOpened.forEach(d=>d.open=true)});window.addEventListener('afterprint',()=>{printOpened.forEach(d=>d.open=false)});
