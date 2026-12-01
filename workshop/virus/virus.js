(function(){
'use strict';
function rank(scores,items,limit=2){return items.map(item=>({item,score:Number(scores?.[item.score_key]??scores?.[item.id]??0)})).filter(x=>Number.isFinite(x.score)&&x.score>0).map(x=>({...x,score:Math.min(100,x.score)})).sort((a,b)=>b.score-a.score||a.item.no-b.item.no).slice(0,limit===3?3:2).map((x,i,a)=>({...x,alpha:x.score/a.reduce((s,y)=>s+y.score,0)}));}
if(typeof module!=='undefined'&&module.exports){module.exports={rank};return;}
const result=document.getElementById('result');if(!result||document.getElementById('virusCollection'))return;
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
const root=el('section',null,'va-compact');root.id='virusCollection';root.setAttribute('aria-label','바이러스 이미지 합성');result.after(root);
let data=null,last=null,limit=2,revision=0;
const title=el('h3','VIRAL TRACES'),status=el('p','소원 분석 후 연결된 바이러스 이미지가 나타납니다.','va-meta'),controls=el('label',null,'va-meta'),select=el('select');
for(const [n,t] of [[2,'1위 + 2위'],[3,'1위 + 2위 + 3위']]){const o=el('option',t);o.value=String(n);select.append(o);}controls.append(select);controls.hidden=true;
const content=el('div');root.append(title,status,controls,content);
const blend=document.getElementById('blend'),painting=document.getElementById('painting');
if(blend&&painting){
 const stage=el('div',null,'va-stage');blend.before(stage);stage.append(blend,root);
 const artSlot=document.createComment('painting position');painting.before(artSlot);
 const artButton=el('button',null,'va-painting-button');artButton.type='button';artButton.setAttribute('aria-label','추천 명화 확대');artButton.append(painting,el('span','눌러서 크게 보기','va-tap-hint'));artSlot.after(artButton);
 artButton.onclick=()=>{if(!painting.src)return;body.replaceChildren();const im=el('img');im.src=painting.src;im.alt=painting.alt;body.append(im,el('p',document.getElementById('title')?.textContent||'추천 명화'));dialog.showModal();};
 const mobile=matchMedia('(max-width: 640px)');
 function arrange(){if(mobile.matches)stage.append(artButton);else artSlot.after(artButton);}
 function sync(){artButton.hidden=result.hidden;root.hidden=result.hidden;}
 mobile.addEventListener('change',arrange);new MutationObserver(sync).observe(result,{attributes:true,attributeFilter:['hidden']});arrange();sync();
}
const form=document.getElementById('wishForm'),wish=document.getElementById('wish'),consent=document.getElementById('consent'),send=document.getElementById('send');
if(form&&wish&&consent&&send){
 wish.setAttribute('autofocus','');
 function initialFocus(){if(document.activeElement===document.body||document.activeElement===wish)wish.focus({preventScroll:true});}
 if(document.readyState==='complete')requestAnimationFrame(initialFocus);else window.addEventListener('load',()=>requestAnimationFrame(initialFocus),{once:true});
 const hint=el('p','↵ 동의 · ↵↵ 분석','va-enter-hint');hint.title='첫 Enter: 정보 저장·분석에 동의 / 두 번째 Enter: 분석 시작';hint.setAttribute('aria-live','polite');hint.id='virusEnterHint';form.append(hint);wish.setAttribute('aria-describedby',((wish.getAttribute('aria-describedby')||'')+' virusEnterHint').trim());
 let composing=false;wish.addEventListener('compositionstart',()=>composing=true);wish.addEventListener('compositionend',()=>composing=false);
 wish.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing||composing||e.keyCode===229)return;e.preventDefault();if(e.repeat||!wish.value.trim())return;if(!consent.checked){consent.checked=true;consent.dispatchEvent(new Event('change',{bubbles:true}));hint.textContent='✓ 동의 · ↵ 분석';return;}if(!send.disabled)form.requestSubmit(send);});
 consent.addEventListener('change',()=>{hint.textContent=consent.checked?'✓ 동의 · ↵ 분석':'↵ 동의 · ↵↵ 분석';});
}


const elementKeys=['wood','fire','earth','metal','water'],elementNames=['목','화','토','금','수'];
const elementColors=[['#668b70','#5b9294','#5f80a2'],['#b86c69','#c78e68','#d2bc83','#bb8196'],['#a58a60','#c1af77','#ded0a4'],['#8f98a2','#f1f1ed','#bfc5cc','#ffffff'],['#171b24','#222d49','#3c436c']];
const elementPanel=el('section',null,'five-elements');elementPanel.hidden=true;result.append(elementPanel);
document.addEventListener('workshop:result',e=>{
 const v=e.detail?.result,p=v?.five_elements_percentages;elementPanel.replaceChildren();elementPanel.hidden=false;
 if(!p||elementKeys.some(k=>!Number.isFinite(p[k]))){elementPanel.append(el('p','오행 분석을 불러오지 못했어요. 서버 업데이트 후 다시 입력해주세요.'));return;}
 elementPanel.append(el('h3','목 · 화 · 토 · 금 · 수'));const row=el('div',null,'five-elements-row');
 elementKeys.forEach((k,i)=>{const cell=el('div',null,'five-element'),orb=el('span',null,'element-orb');orb.style.background='radial-gradient(circle at 30% 25%, '+elementColors[i].join(', ')+')';cell.append(orb,el('span',elementNames[i]),el('span',p[k]+'%'));row.append(cell);});elementPanel.append(row,el('p',v.five_elements_reason||'','va-meta'),el('p','소원 문장의 오행적 해석 비중','va-meta'));
 const total=elementKeys.reduce((a,k)=>a+p[k],0);if(!total){elementPanel.append(el('p','해석할 단서가 부족합니다.'));return;}
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 // Each of the five palette slots spans one fifth of the element distribution.
 // A small share tints its neighboring pigment instead of disappearing at a cutoff.
 const colors=Array.from({length:5},(_,slot)=>{
  const start=slot*total/5,end=(slot+1)*total/5;
  const pigment=[0,0,0];
  let left=0;
  elementKeys.forEach((key,index)=>{
   const right=left+p[key], overlap=Math.max(0,Math.min(end,right)-Math.max(start,left));
   const hue=rgb(elementColors[index][slot%elementColors[index].length]);
   hue.forEach((value,ch)=>pigment[ch]+=value*overlap/(end-start));
   left=right;
  });
  const artwork=rgb(/^#[0-9a-f]{6}$/i.test(v.colors?.[slot]||'')?v.colors[slot]:'#808080');
  return '#'+pigment.map((value,ch)=>Math.round(.9*value+.1*artwork[ch]).toString(16).padStart(2,'0')).join('');
 });
 if(typeof window.setFlowPalette==='function')window.setFlowPalette(colors);
});

const dialog=el('dialog',null,'va-dialog'),close=el('button','닫기 ×'),body=el('div');close.type='button';close.onclick=()=>dialog.close();dialog.append(close,body);document.body.append(dialog);
function path(x){return /^\/workshop\/virus\/images\/[\w.-]+$/.test(x.local_image||'')?x.local_image:'';}
function details(x){body.replaceChildren();body.append(el('h3',x.virus||x.scientific_name));const im=el('img');im.src=path(x);im.alt=x.virus;body.append(im,el('p',x.scientific_name));for(const [h,t] of [['생물학적 현상',x.science],['작가의 예술적 해석',x.interpretation]])if(t)body.append(el('h4',h),el('p',t));body.append(el('p','이미지는 작가가 제공한 시각 자료이며, 생물학적 현상과 욕망의 연결은 예술적 해석입니다.'));if(x.research_url){try{const u=new URL(x.research_url);if(u.protocol==='https:'){const a=el('a','연구 자료');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';body.append(a);}}catch{}}dialog.showModal();}
function render(v){last=v;if(!data)return;const rev=++revision;content.replaceChildren();const pairs=rank(v.result?.scores,data.images,limit);controls.hidden=!pairs.length;status.hidden=!!pairs.length;if(!pairs.length){status.textContent='연결할 양수 점수가 없습니다.';return;}
const stack=el('div',null,'va-stack'),pending=el('p','이미지를 불러오는 중…','va-placeholder'),names=el('div',null,'va-names');stack.append(pending);let loaded=0,failed=0;
for(const [i,x] of pairs.entries()){const layer=el('div',null,'va-layer'),im=el('img');im.alt=x.item.virus;im.style.opacity=String(x.alpha);im.onload=()=>{if(rev!==revision)return;loaded++;pending.hidden=true;};im.onerror=()=>{if(rev!==revision)return;failed++;pending.hidden=false;pending.textContent=loaded?'일부 이미지를 불러오지 못했습니다.':failed===pairs.length?'이미지 경로를 확인해주세요.':'일부 이미지를 불러오는 중…';};im.src=path(x.item);layer.append(im);stack.append(layer);const b=el('button',x.item.virus||x.item.scientific_name);b.type='button';b.title=`${i+1}위 · 합성 비중 ${(x.alpha*100).toFixed(1)}%`;b.setAttribute('aria-label',b.textContent+' 상세 정보');b.onclick=()=>details(x.item);names.append(b);}
stack.tabIndex=0;stack.setAttribute('role','button');stack.setAttribute('aria-label','바이러스 합성 이미지 확대');
function enlarge(){body.replaceChildren();const preview=el('div',null,'va-large-stack');for(const x of pairs){const im=el('img');im.src=path(x.item);im.alt=x.item.virus;im.style.opacity=String(x.alpha);preview.append(im);}body.append(preview,el('p',pairs.map(x=>(x.item.virus||x.item.scientific_name)+' '+(x.alpha*100).toFixed(1)+'%').join(' · ')));dialog.showModal();}
stack.onclick=enlarge;stack.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enlarge();}};
content.append(stack,el('p','눌러서 크게 보기','va-meta'),names,el('p',pairs.map((x,i)=>`${i+1}위 ${(x.alpha*100).toFixed(1)}%`).join(' · ')+' · 합성 비중','va-meta'));
if(v.result?.classification_mode==='tentative')content.append(el('p','입력의 의미가 모호하여 가장 가까운 유형에 잠정 연결했습니다.','va-meta'));}
select.onchange=()=>{limit=Number(select.value);if(last)render(last);};
document.addEventListener('workshop:result',e=>render(e.detail));
document.getElementById('wishForm')?.addEventListener('submit',()=>{revision++;last=null;content.replaceChildren();controls.hidden=true;status.hidden=false;status.textContent='소원을 분석하고 있어요…';});
fetch('/workshop/virus/virus_atlas.json?v=teal2').then(r=>{if(!r.ok)throw Error();return r.json();}).then(v=>{data=v;if(last)render(last);}).catch(()=>{status.hidden=false;status.textContent='바이러스 목록을 불러오지 못했어요. 배포된 파일 경로를 확인해주세요.';});
})();
