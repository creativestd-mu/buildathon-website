if(location.hostname==='amber-otter-gazing.cohesivity.app')location.replace('https://buildathon.cohesivity.app'+location.pathname+location.search+location.hash);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const form=$('form'),sections=$$('.form-step'),motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const yCells=[[0,0],[4,0],[1,1],[3,1],[2,2],[2,3],[2,4],[2,5]],cCells=[[1,0],[2,0],[3,0],[4,0],[0,1],[0,2],[0,3],[0,4],[1,5],[2,5],[3,5],[4,5]];
function glyph(cells,color){return `<svg viewBox="0 0 106 126" aria-hidden="true" focusable="false">${cells.map(([x,y])=>`<g transform="translate(${x*20},${y*20})"><path d="M0 0H19L24 5V24H5L0 19Z" fill="#000" stroke="#FFF0E9" stroke-opacity=".25" stroke-width=".5"/><path d="M0 0H19V19H0Z" fill="${color}"/></g>`).join('')}</svg>`}
$('#tetris-c').innerHTML=glyph(cCells,'#FFFFFF');const actor=document.createElement('span');actor.id='travel-y';actor.setAttribute('aria-hidden','true');actor.innerHTML=glyph(yCells,'#F97031');
let dock=-1,moving=false,queued=false,reduced=motionQuery.matches,frame=0,moveResolve=null,active=0;
const slot=n=>$(`[data-dock="${n}"]`);function park(n){$$('.y-slot').forEach(s=>s.classList.remove('occupied'));slot(n).classList.add('occupied');slot(n).append(actor);actor.removeAttribute('style');dock=n;document.body.dataset.yDock=n;$('#journey-status').textContent=n===4?'':'';}
// Keep a matching Y in the top YC wordmark while the travelling Y is elsewhere.
const topYCopy=document.createElement('span');
topYCopy.className='resting-y';
topYCopy.setAttribute('aria-hidden','true');
topYCopy.innerHTML=glyph(yCells,'#F97031');
slot(-1).append(topYCopy);
park(-1);
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function position(el){const r=el.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}}
function dust(){if(reduced)return;const root=$('#dust');root.replaceChildren();for(let i=0;i<22;i++){const p=document.createElement('i');p.style.setProperty('--dx',`${(i%2?-1:1)*(35+i*7)}px`);p.style.setProperty('--dy',`${-18-(i%5)*11}px`);p.style.setProperty('--delay',`${i%4*20}ms`);p.style.width=p.style.height=`${4+i%4*2}px`;root.append(p)}$('.landing-mark').classList.remove('landed');requestAnimationFrame(()=>$('.landing-mark').classList.add('landed'))}
function syncMotion(){reduced=motionQuery.matches;document.body.classList.toggle('paused',reduced);requestAnimationFrame(scrollUpdate);if(moving){cancelAnimationFrame(frame);moving=false;park(dock);moveResolve?.();moveResolve=null}}
motionQuery.addEventListener('change',syncMotion);
function fieldsValid(section,show=false){let valid=true;$$('.error',section).forEach(e=>{if(show)e.remove()});$$('input,select,textarea',section).forEach((el,i)=>{if(el.disabled)return;if(el.name==='email')el.setCustomValidity(el.value.trim()&&!/^[^\s@]+@mastersunion\.org$/i.test(el.value.trim())?'Please use your @mastersunion.org email address. Registration is for Masters’ Union students only.':'');if(el.type==='tel')el.setCustomValidity(el.value.replace(/\D/g,'').length<7?'Enter a valid WhatsApp number with at least 7 digits.':'');if(el.name==='github'){let acceptable=!el.value.trim()||/^n\/?a$/i.test(el.value.trim());try{const url=new URL(el.value.trim());acceptable=acceptable||(url.protocol==='https:'&&url.hostname==='github.com')}catch{}el.setCustomValidity(acceptable?'':'Enter a GitHub profile link, NA, or leave this blank.')}const good=el.checkValidity();valid=valid&&good;if(show){el.setAttribute('aria-invalid',String(!good));if(!good){const error=document.createElement('div');error.className='error';error.id=`error-${section.id}-${i}`;error.textContent=el.validationMessage;el.parentElement.append(error);el.setAttribute('aria-describedby',error.id)}else el.removeAttribute('aria-describedby')}});return valid}
function unlocked(n){return sections.slice(0,n).every(s=>fieldsValid(s))}
function completion(){const complete=sections.map((s,i)=>i===3?sections.slice(0,3).every(section=>fieldsValid(section)):fieldsValid(s));$$('.steps a').forEach((a,i)=>a.classList.toggle('done',complete[i]));document.body.dataset.completed=complete.filter(Boolean).length;}
let audioContext=null,soundEnabled=true,lastSound=0,lastLanded=-1;
async function unlockAudio(){if(!soundEnabled)return;audioContext??=new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')await audioContext.resume();}
addEventListener('pointerdown',()=>{unlockAudio().catch(()=>{})},{passive:true});
addEventListener('keydown',()=>{unlockAudio().catch(()=>{})});
function doom(){
 if(!soundEnabled||!audioContext||audioContext.state!=='running'||performance.now()-lastSound<700)return;
 lastSound=performance.now();const t=audioContext.currentTime;
 // Two softly enveloped low tones give weight without a sharp click or loud transient.
 for(const [start,end,volume,duration] of [[94,42,.10,.65],[150,65,.025,.38]]){
  const osc=audioContext.createOscillator(),gain=audioContext.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration*.7);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.025);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(gain).connect(audioContext.destination);osc.start(t);osc.stop(t+duration+.02);osc.onended=()=>{osc.disconnect();gain.disconnect();};
 }
}
function land(n){park(n);if(n!==4)$('.yc-lockup').classList.remove('reveal-road');if(lastLanded!==n||(n===4&&!$('.yc-lockup').classList.contains('reveal-road'))){lastLanded=n;if(!reduced){slot(n).classList.remove('heading-hit');requestAnimationFrame(()=>slot(n).classList.add('heading-hit'));}if(n===4){dust();$('.yc-lockup').classList.remove('reveal-road');requestAnimationFrame(()=>$('.yc-lockup').classList.add('reveal-road'));}if(n===4)doom();}}
let requestedDock=-1;
function flowTo(n){
 if(moving||n===dock&&actor.parentElement===slot(n))return;
 if(reduced){land(n);return;}
 const from=slot(dock).getBoundingClientRect();
 const origin={x:from.left,y:from.top+scrollY,w:from.width,h:from.height};
 const started=performance.now(),duration=850;
 moving=true;
 // Pin the current dimensions before reparenting: 100% must never resolve against the page.
 actor.style.cssText=`position:fixed;inset:auto;left:0;top:0;width:${origin.w}px;height:${origin.h}px;z-index:25;pointer-events:none;will-change:transform;animation:none;transform:translate3d(${origin.x}px,${origin.y-scrollY}px,0)`;
 document.body.append(actor);
 $$('.y-slot').forEach(s=>s.classList.remove('occupied'));
 $('.yc-lockup').classList.remove('reveal-road');
 document.body.dataset.yDock='travelling';
 function tick(now){
  const t=Math.min(1,(now-started)/duration),p=t*t*t*(t*(t*6-15)+10);
  const target=position(slot(n));
  const width=origin.w+(target.w-origin.w)*p,height=origin.h+(target.h-origin.h)*p;
  const lane=n%2===0?8:innerWidth-width-8;
  const arc=Math.sin(Math.PI*p);
  const directX=origin.x+(target.x-origin.x)*p;
  const x=directX+(lane-directX)*arc;
  const y=origin.y+(target.y-origin.y)*p-scrollY;
  actor.style.cssText=`position:fixed;inset:auto;left:0;top:0;width:${width}px;height:${height}px;z-index:25;pointer-events:none;will-change:transform;animation:none;transform:translate3d(${x}px,${y}px,0) rotate(${360*p}deg)`;
  if(t<1){frame=requestAnimationFrame(tick);return;}
  moving=false;land(n);
  if(requestedDock!==n)frame=requestAnimationFrame(()=>flowTo(requestedDock));
 }
 frame=requestAnimationFrame(tick);
}
function scrollUpdate(){
 queued=false;active=0;
 sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)active=i});
 $$('.steps a').forEach((a,i)=>{a.classList.toggle('active',i===active);if(i===active)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
 let destination=-1;
 if(scrollY>=20){
  for(let n=0;n<4;n++){
   const rect=slot(n).getBoundingClientRect();
   const threshold=innerHeight*.65;
   if(rect.top<=threshold)destination=n;else break;
  }
 }
 // Leave Ready only once the black landing banner fills the bottom 7% of the viewport.
 const bannerTop=$('.final-stage').getBoundingClientRect().top;
 if(bannerTop<=innerHeight*.93)destination=4;
 requestedDock=destination;
 if(!moving)flowTo(destination);
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(scrollUpdate)}},{passive:true});addEventListener('resize',scrollUpdate);
$$('.steps a').forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();sections[i].scrollIntoView({behavior:reduced?'instant':'smooth'})}));
$$('[name=teamType]').forEach(el=>el.addEventListener('change',()=>{const team=form.elements.teamType.value==='Complete';$('.team-fields').hidden=!team;['teamName','teammates'].forEach(n=>form.elements[n].disabled=!team);completion();updateReview()}));['teamName','teammates'].forEach(n=>form.elements[n].disabled=true);
function updateReview(){const data=new FormData(form);const rows=[['Your name',data.get('name'),1],['MUU email',data.get('email'),1],['WhatsApp',data.get('phone'),1],['Programme / cohort',data.get('programme'),1],['Team status',({Individual:'Joining individually',Partial:'Partial team',Complete:'Joining with a team'})[data.get('teamType')],2],...(data.get('teamType')&&data.get('teamType')!=='Individual'?[['Team name',data.get('teamName')||'Not provided',2],['Teammates',data.get('teammates')||'Not provided',2]]:[]),['Experience',data.get('experience'),3],['Problem / idea',data.get('pitch')||'Not provided',3],['GitHub',data.get('github')||'Not provided',3]];const root=$('#review-data');root.replaceChildren();rows.forEach(([label,value,step])=>{const row=document.createElement('div');row.className='review-row';const key=document.createElement('span');key.textContent=label;const text=document.createElement('b');text.textContent=value||'Not filled in yet';const edit=document.createElement('a');edit.href='#step-'+step;edit.textContent='Edit';edit.setAttribute('aria-label','Edit '+label.toLowerCase());row.append(key,text,edit);root.append(row)})}
form.addEventListener('input',e=>{if(e.target.name==='pitch')$('.count').textContent=e.target.value.length+' / 600';completion();updateReview();if(e.target.getAttribute('aria-invalid')==='true'&&e.target.checkValidity()){e.target.setAttribute('aria-invalid','false');e.target.parentElement.querySelector('.error')?.remove();e.target.removeAttribute('aria-describedby')}});
const registerButton=form.querySelector('.submit');
const receipt=$('#registration-feedback');

function showFeedback(state,title,detail){
 receipt.dataset.state=state;
 receipt.querySelector('strong').textContent=title;
 receipt.querySelector('small').textContent=detail;
 receipt.hidden=false;
 receipt.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'});
}

form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(registerButton.disabled)return;
 let valid=true;
 for(const section of sections)if(!fieldsValid(section,true))valid=false;
 if(!valid){
  receipt.hidden=true;
  $('[aria-invalid=true]',form)?.focus();
  $('#form-message').textContent='Please check the required fields.';
  return;
 }
 $('#form-message').textContent='';
 registerButton.disabled=true;
 registerButton.textContent='Registering…';
 showFeedback('pending','Registering…','Sending your Buildathon registration.');
 try{
  const response=await fetch('/api/register',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({...Object.fromEntries(new FormData(form)),attribution:window.buildathonAttribution||{}})
  });
  const result=await response.json();
  if(!response.ok||result.ok!==true)throw new Error(result.error||'Unable to register.');
  registerButton.textContent='Registered ✓';
  showFeedback('success','You’re registered.','Wednesday, 2 December · 3–7 PM IST');
  completion();
 }catch{
  registerButton.disabled=false;
  registerButton.textContent='Try again ↗';
  showFeedback('error','Couldn’t confirm registration.','Your details are still here. Try again.');
 }
});
updateReview();completion();syncMotion();scrollUpdate();

form.elements.email.addEventListener('blur',()=>{const el=form.elements.email;fieldsValid(sections[0]);el.parentElement.querySelector('.error')?.remove();if(el.value.trim()&&!el.checkValidity()){el.setAttribute('aria-invalid','true');const error=document.createElement('div');error.className='error';error.id='email-domain-error';error.textContent=el.validationMessage;el.parentElement.append(error);el.setAttribute('aria-describedby',error.id);}});
