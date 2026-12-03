(function(){
 'use strict';
 const $=id=>document.getElementById(id),D=window.WISH_DATA,C=window.WishCore,R=window.WISH_RUNTIME;
 if(new URLSearchParams(location.search).get('preview')==='1')Object.assign(R,{transport:'local',mode:'demo'});
 const scene=new WishLandscape($('landscape')),sound=new WishStoneSound(),local=R.transport==='local';
 let splashBuffer=null,splashLoading=false,lastSplash=-Infinity;
 async function prepareSplash(){
  if(splashBuffer||splashLoading||!sound.context)return;
  splashLoading=true;
  try{
   const r=await fetch('wish-water-assets/assets/audio/water-splash.wav');
   if(r.ok)splashBuffer=await sound.context.decodeAudioData(await r.arrayBuffer());
  }catch{}finally{splashLoading=false;}
 }
 function wakeRiverSound(){if(scene.overflow&&sound.enabled){sound.unlock();void prepareSplash();}}
 scene.canvas.addEventListener('pointerdown',wakeRiverSound);
 scene.canvas.addEventListener('keydown',wakeRiverSound);
 scene.onSplash=force=>{
  const ctx=sound.context;
  if(!ctx||ctx.state!=='running'||!sound.enabled||!splashBuffer||document.hidden)return;
  if(ctx.currentTime-lastSplash<(force>1?.19:.7))return;
  lastSplash=ctx.currentTime;
  const offset=[.62,2.47,6.00][Math.floor(Math.random()*3)],volume=Math.min(.92,force*.66);
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=splashBuffer;source.connect(gain);gain.connect(ctx.destination);
  const now=ctx.currentTime;gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(volume,now+.015);
  gain.gain.setValueAtTime(volume,now+.65);gain.gain.linearRampToValueAtTime(0,now+1.24);
  sound.sources.add(source);source.onended=()=>{sound.sources.delete(source);source.disconnect();gain.disconnect();};
  source.start(now,offset,1.25);
  scene.canvas.dispatchEvent(new CustomEvent('water:splash',{detail:{offset,volume}}));
 };
 const music=new WishBackgroundMusic(sound,R.musicUrl,updateMusicButton);
 const MUSIC={ko:['♫ 음악 켜기','♫ 음악 끄기','음악을 불러오지 못했어요. 다시 눌러주세요.'],en:['♫ Music on','♫ Music off','Music could not load. Tap to retry.'],de:['♫ Musik an','♫ Musik aus','Musik nicht geladen. Erneut versuchen.'],ja:['♫ 音楽オン','♫ 音楽オフ','音楽を読み込めません。もう一度押してください。'],fr:['♫ Musique on','♫ Musique off','Musique indisponible. Réessaie.']};
 const ABOUT_COPY={"ko": ["물 속 다양한 이야기가 필요해.", "우리는 현재 어떻게 변이하고 있을까?", "우리의 진솔한 생각을 입력해야 해. 입력 없이 1분이 지나면 작성한 글을 보내고, 빈칸이면 건너뛰어. 더 생각하고 싶으면 일시정지를 눌러줘. 실시간 ai로 당신과 대화하고 질문을 할거야.", "이름·연락처는 적지 말아줘. 건너뛰거나 언제든 창을 닫아 중단할 수 있어.\n\n선택한 문화적 배경·답변·응답 시간·AI 해석은 양영주의 문화·욕망 연구를 위해 저장할 예정이야. 아주 소중한 인류의 보석으로 간직할거야.\n\n문의: transaction.artlab@gmail.com"], "en": ["The water needs many different stories.", "How are we mutating now?", "Share your honest thoughts. After one minute without typing, your draft is sent; an empty answer is skipped. Pause if you need more time to think. AI will talk with you and ask questions in real time.", "Please do not enter names or contact details. You can skip or close the window at any time.\n\nYour selected cultural context, answers, response timing and AI interpretations will be stored for Yang Yeongju’s research on culture and desire. They will be treasured as precious gems of humanity.\n\nContact: transaction.artlab@gmail.com"], "de": ["Das Wasser braucht vielfältige Geschichten.", "Wie verändern wir uns gerade?", "Teile deine ehrlichen Gedanken. Nach einer Minute ohne Eingabe wird dein Text gesendet; eine leere Antwort wird übersprungen. Pausiere, wenn du mehr Zeit zum Nachdenken brauchst. Eine KI spricht in Echtzeit mit dir und stellt Fragen.", "Bitte gib keine Namen oder Kontaktdaten ein. Du kannst Fragen überspringen oder jederzeit das Fenster schließen.\n\nDein gewählter kultureller Bezug, Antworten, Antwortzeiten und KI-Deutungen werden für Yang Yeongjus Forschung zu Kultur und Wünschen gespeichert. Sie werden als kostbare Schätze der Menschheit bewahrt.\n\nKontakt: transaction.artlab@gmail.com"], "ja": ["水の中には、さまざまな物語が必要なんだ。", "私たちは今、どう変わっているのだろう？", "素直な思いを入力してね。1分間入力がなければ文章を送り、空欄なら次へ進む。もっと考えたいときは一時停止してね。リアルタイムのAIがあなたと対話し、質問するよ。", "名前や連絡先は書かないでね。質問を飛ばしたり、いつでも画面を閉じて中断したりできるよ。\n\n選んだ文化的背景、回答、回答時間、AIの解釈は、Yang Yeongjuの文化と欲望の研究のために保存する予定だよ。人類のかけがえのない宝石として、大切にしていくよ。\n\nお問い合わせ: transaction.artlab@gmail.com"], "fr": ["L’eau a besoin de récits variés.", "Comment sommes-nous en train de muter ?", "Partage tes pensées sincères. Après une minute sans saisie, ton texte est envoyé ; une réponse vide est passée. Fais une pause si tu as besoin de réfléchir davantage. Une IA dialoguera avec toi et te posera des questions en temps réel.", "Merci de ne pas écrire de noms ni de coordonnées. Tu peux passer une question ou fermer la fenêtre à tout moment.\n\nLe contexte culturel choisi, les réponses, les temps de réponse et les interprétations de l’IA seront conservés pour la recherche de Yang Yeongju sur la culture et le désir. Ils seront gardés comme de précieux joyaux de l’humanité.\n\nContact : transaction.artlab@gmail.com"]};
 const FOLLOWUP={ko:'이 이야기를 조금 더',en:'A little more about this',de:'Ein wenig mehr dazu',ja:'この話をもう少し',fr:'Encore un peu sur ce récit'};
 const AUDIO={ko:{enabled:'돌 소리 켜기',synthetic:'임시 합성 돌 소리',choose:'내 돌 소리 파일 선택',hint:'파일은 이 기기에서만 사용해요. 임의 구간을 0.5초·1초·2초로 재생합니다.',test:'소리 들어보기',loaded:'선택한 녹음 사용 중',error:'이 파일을 읽지 못했어요. WAV 또는 MP3로 다시 골라주세요.'},en:{enabled:'Stone sounds on',synthetic:'Temporary synthesized stone sound',choose:'Choose a stone recording',hint:'The file stays on this device. Random 0.5, 1 or 2 second excerpts will play.',test:'Listen',loaded:'Using your recording',error:'Could not read this file. Please try WAV or MP3.'},de:{enabled:'Steingeräusche einschalten',synthetic:'Vorläufiges synthetisches Steingeräusch',choose:'Steinaufnahme auswählen',hint:'Die Datei bleibt auf diesem Gerät. Zufällige Ausschnitte von 0,5, 1 oder 2 Sekunden werden abgespielt.',test:'Anhören',loaded:'Deine Aufnahme wird verwendet',error:'Datei nicht lesbar. Bitte WAV oder MP3 versuchen.'}};
 const I={
 ko:{about:'작품 안내',badge:'체험 시안 · AI 미연결',serverBadge:'서버 시험 · AI 미연결',liveBadge:'참여형 웹아트',specimen:'아직 이름 없는 물결',introTitle:'너의 이야기로 <em>물길을 열어줘.</em>',introDescription:'우리는 현재 어떻게 변이하고 있을까?',countryLabel:'어느 곳의 이야기를 들려줄래?',countryPlaceholder:'나라 · 문화적 배경 선택',otherCountry:'여러 곳 / 선택하지 않음',countryHint:'국적 대신, 오늘 이야기하고 싶은 곳을 골라도 좋아.',howTime:"입력을 멈춘 뒤 1분",howPause:'잠시 멈춰도 괜찮아',howSkip:'건너뛰면 돌은 그대로',consentLabel:'작품 참여와 답변의 연구용 저장에 동의해요.',demoConsent:'동작 확인을 위한 체험에 참여할게요.',start:'물가에 앉기 ↗',answer:'너의 이야기',placeholder:'여기에 너의 이야기를 남겨줘…',pause:'Ⅱ 잠시 멈춤',resume:'▷ 다시 흐르기',skip:'이 돌은 남겨두기',send:'보내기 ↗',sending:"다음 이야기를 생각하는 중",savedError:'이야기는 저장했어. 욕망 분석은 잠시 쉬어갈게.',paused:'시간을 멈췄어. 천천히 써도 괜찮아.',hidden:'자리를 비운 동안 시간을 멈췄어. 준비되면 다시 시작해줘.',ime:'쓰던 글자를 마무리하면 보내줄게.',retry:'연결이 잠시 끊겼어. 글은 이 탭에 남아 있어. 다시 연결해줘.',retryButton:'다시 연결하기',startError:'아직 연결되지 않았어. 잠시 후 다시 시작해줘.',reply:'네가 들려준 이야기를 물가에 놓아둘게.',missing:'이 돌은 그대로 두고, 다음 이야기로 갈게.',finalTitle:'너의 소원이<br><em>흐르기 시작했어.</em>',emptyTitle:'물은 아직<br><em>기다리고 있어.</em>',emptyDescription:'마지막 소원이 비어 있었어. 준비되면 한 줄을 놓아줘.',wishAgain:'소원을 다시 놓기 ↗',trace:'남겨진 마음의 흔적',disclaimer:'이 비율은 작품 안에서 해석한 욕망의 비중이야. 심리검사나 객관적인 확률은 아니야.',demoDisclaimer:'체험 시안의 단어 규칙으로 만든 임시 비율이야. 실제 AI 분석과 연구 데이터가 아니야.',noEvidence:'지금의 말만으로 이름을 붙이지 않았어.',download:'내 기록 내려받기',restart:'새로운 물길',footer:'각자의 이야기가 만나는 물길.',aboutTitle:'물은 이야기를 기억해.',aboutText:'우리는 현재 어떻게 변이하고 있을까?',technical:"입력할 때마다 1분을 새로 기다려. 입력 없이 1분이 지나면 작성한 글을 보내고, 빈칸이면 건너뛰어. 더 생각하고 싶으면 일시정지를 눌러줘. AI는 제출한 답변만 받아.",demoPrivacy:'이 파일은 시안이야. 답변은 이 탭에서만 처리되고 외부 AI나 연구 서버에 보내지 않아. 새로고침하면 이 체험은 사라져.',serverPrivacy:'시험 데이터로 저장하며 실제 연구 통계에 포함하지 않아. 이름·연락처 등 개인정보는 적지 않아도 돼.',livePrivacy:'선택한 문화적 배경·답변·응답 시간·AI 해석을 양영주의 문화·욕망 연구를 위해 저장해. 답변은 해석을 위해 OpenAI API로 전달돼. 이름·연락처는 적지 말아줘. 건너뛰거나 언제든 창을 닫아 중단할 수 있어.',retention:'보관 기간',days:'일',contact:'문의·삭제 요청',receipt:'참여 기록 번호',remaining:'남은 돌',hint:'Enter 전송 · Shift+Enter 줄바꿈'},
 en:{about:'About',badge:'Preview · no AI',serverBadge:'Server test · no AI',liveBadge:'Participatory artwork',specimen:'An unnamed current',introTitle:'Let your words<br><em>open the water.</em>',introDescription:'How are we mutating now?',countryLabel:'Which place will your story come from?',countryPlaceholder:'Choose a cultural context',otherCountry:'Multiple places / prefer not to say',countryHint:'Choose a place you want to talk about. It does not have to be your nationality.',howTime:"1 minute after your last edit",howPause:'Pause to stay longer',howSkip:'Skip, and a stone stays',consentLabel:'I agree to participate and to have my answers stored for this research.',demoConsent:'I would like to try this interaction preview.',start:'Sit by the water ↗',answer:'Your story',placeholder:'Leave a little of your story here…',pause:'Ⅱ Pause',resume:'▷ Resume',skip:'Leave this stone',send:'Send ↗',sending:"Thinking about your story",savedError:'Your words are saved. The interpretation will rest for now.',paused:'Time is paused. Take your time writing.',hidden:'Time paused while you were away. Resume when you are ready.',ime:'Finish the character you are writing; then it will be sent.',retry:'The connection paused. Your words are still in this tab. Please reconnect.',retryButton:'Reconnect',startError:'We could not connect yet. Please try again.',reply:'I will leave your words beside the water.',missing:'This stone stays. Let us move to the next story.',finalTitle:'Your wish<br><em>is beginning to flow.</em>',emptyTitle:'The water<br><em>is still waiting.</em>',emptyDescription:'The last wish was empty. Leave a line when you are ready.',wishAgain:'Leave your wish ↗',trace:'Traces left in the water',disclaimer:'These are interpretive weights within an artwork, not a psychological test or objective probabilities.',demoDisclaimer:'These temporary weights come from simple preview keyword rules, not AI or research data.',noEvidence:'These words remain unnamed for now.',download:'Download my record',restart:'A new current',footer:'A current where our stories meet.',aboutTitle:'The water remembers stories.',aboutText:'How are we mutating now?',technical:"Each edit restarts a one-minute wait. After one minute without typing, your draft is sent; an empty answer is skipped. Pause for more thinking time. Only submitted answers are sent to AI.",demoPrivacy:'This is a preview. Answers stay in this tab and are not sent to AI or a research server. Reloading clears the experience.',serverPrivacy:'Stored as test data, excluded from live research statistics. Please avoid names, contact details or identifying information.',livePrivacy:'Your selected cultural context, answers, response timing and AI interpretations are stored for Yang Yeongju’s research on culture and desire. Answers are sent to the OpenAI API for interpretation. Please do not enter names or contact details. You may skip or close the window at any time.',retention:'Retention',days:'days',contact:'Questions / deletion requests',receipt:'Participation record',remaining:'Stones remaining',hint:'Enter to send · Shift+Enter for a new line'},
 de:{about:'Über das Werk',badge:'Vorschau · ohne KI',serverBadge:'Servertest · ohne KI',liveBadge:'Partizipative Kunst',specimen:'Eine namenlose Strömung',introTitle:'Deine Worte<br><em>öffnen das Wasser.</em>',introDescription:'Wie verändern wir uns gerade?',countryLabel:'Von welchem Ort möchtest du erzählen?',countryPlaceholder:'Kulturellen Bezug wählen',otherCountry:'Mehrere Orte / keine Angabe',countryHint:'Wähle einen Ort, von dem du erzählen möchtest. Es muss nicht deine Nationalität sein.',howTime:"1 Minute nach der letzten Eingabe",howPause:'Zeit zum Pausieren',howSkip:'Überspringen lässt den Stein',consentLabel:'Ich stimme der Teilnahme und der Speicherung meiner Antworten für diese Forschung zu.',demoConsent:'Ich möchte diese Interaktionsvorschau ausprobieren.',start:'Ans Wasser setzen ↗',answer:'Deine Geschichte',placeholder:'Lass hier ein Stück deiner Geschichte zurück…',pause:'Ⅱ Pause',resume:'▷ Weiter',skip:'Diesen Stein lassen',send:'Senden ↗',sending:"Ich denke über deine Geschichte nach",savedError:'Deine Worte sind gespeichert. Die Deutung macht gerade Pause.',paused:'Die Zeit steht still. Schreib in Ruhe.',hidden:'Während deiner Abwesenheit wurde pausiert. Starte wieder, wenn du bereit bist.',ime:'Beende das Zeichen, dann wird dein Text gesendet.',retry:'Die Verbindung wurde unterbrochen. Deine Worte sind noch in diesem Tab. Verbinde dich erneut.',retryButton:'Erneut verbinden',startError:'Die Verbindung fehlt noch. Bitte versuche es erneut.',reply:'Ich lege deine Worte ans Wasser.',missing:'Dieser Stein bleibt. Gehen wir zur nächsten Geschichte.',finalTitle:'Dein Wunsch<br><em>beginnt zu fließen.</em>',emptyTitle:'Das Wasser<br><em>wartet noch.</em>',emptyDescription:'Der letzte Wunsch war leer. Lass eine Zeile zurück, wenn du bereit bist.',wishAgain:'Deinen Wunsch ablegen ↗',trace:'Spuren im Wasser',disclaimer:'Die Anteile sind künstlerische Deutungen, kein psychologischer Test und keine objektiven Wahrscheinlichkeiten.',demoDisclaimer:'Diese vorläufigen Anteile stammen aus einfachen Stichwortregeln, nicht aus KI oder Forschungsdaten.',noEvidence:'Diese Worte bleiben vorerst ohne Namen.',download:'Meinen Eintrag herunterladen',restart:'Eine neue Strömung',footer:'Eine Strömung, in der Geschichten einander begegnen.',aboutTitle:'Das Wasser erinnert sich.',aboutText:'Wie verändern wir uns gerade?',technical:"Jede Eingabe startet die Minute neu. Nach einer Minute ohne Eingabe wird dein Text gesendet; leere Antworten werden übersprungen. Pausiere zum Nachdenken. Nur gesendete Antworten gehen an die KI.",demoPrivacy:'Dies ist eine Vorschau. Antworten bleiben in diesem Tab und werden nicht an KI oder einen Forschungsserver gesendet. Neuladen löscht das Erlebnis.',serverPrivacy:'Als Testdaten gespeichert und nicht in die Forschung einbezogen. Bitte keine Namen, Kontaktdaten oder identifizierenden Angaben eingeben.',livePrivacy:'Der gewählte kulturelle Bezug, Antworten, Antwortzeiten und KI-Deutungen werden für Yang Yeongjus Forschung zu Kultur und Wünschen gespeichert. Antworten werden zur Deutung an die OpenAI API gesendet. Bitte keine Namen oder Kontaktdaten eingeben. Du kannst Fragen überspringen oder jederzeit das Fenster schließen.',retention:'Speicherdauer',days:'Tage',contact:'Fragen / Löschanfragen',receipt:'Teilnahmebeleg',remaining:'Verbliebene Steine',hint:'Enter sendet · Shift+Enter für neue Zeile'}
 };
 Object.assign(I,window.WISH_EXTRA_LOCALES.interface);
 for(const [l,values] of Object.entries({
  ko:['AI와 대화 중','아직 소원을 읽을 수 없었어. 준비되면 다시 들려줘.','글은 저장했어. 연결 문제라서 돌은 그대로야. 잠시 후 다시 보내줘.'],
  en:['Conversation with AI','I could not read your wish yet. Try again when you are ready.','Your words are saved. A connection problem left the stone in place. Please send again shortly.'],
  de:['Gespräch mit KI','Deinen Wunsch konnte ich noch nicht lesen. Versuch es erneut, wenn du bereit bist.','Deine Worte sind gespeichert. Wegen der Verbindung bleibt der Stein. Sende sie gleich erneut.'],
  ja:['AIと対話中','まだ願いを読み取れなかったよ。準備ができたら、また聞かせてね。','言葉は保存したよ。接続の問題で石は残っているよ。少し待って再送してね。'],
  fr:['Dialogue avec l’IA','Je n’ai pas encore pu lire ton souhait. Réessaie quand tu veux.','Tes mots sont enregistrés. Un problème de connexion laisse la pierre en place. Renvoie-les dans un instant.']
 }))['liveBadge','emptyDescription','savedError'].forEach((k,i)=>I[l][k]=values[i]);
 Object.assign(AUDIO,window.WISH_EXTRA_LOCALES.audio);
 const FLAG_COPY={ko:{title:'어느 곳의 이야기를<br><em>흘려보낼까?</em>',hint:'국기를 고르면 물가로 이동해요. 국적 대신, 이야기하고 싶은 곳을 골라도 좋아.',search:'나라 이름으로 국기 찾기',change:'다시 고르기',empty:'일치하는 국기가 없어요.',bundled:'첨부한 돌 마찰음',audioError:'돌 소리를 불러오지 못했어요. 파일을 다시 선택해 주세요.'},en:{title:'Where does<br><em>your story begin?</em>',hint:'Choose a flag to reach the water. Choose the place you want to talk about.',search:'Find a flag by country name',change:'Choose again',empty:'No matching flags.',bundled:'Your stone friction recording',audioError:'Could not load the recording. Please choose the file again.'},de:{title:'Wo beginnt<br><em>deine Geschichte?</em>',hint:'Wähle eine Flagge, um ans Wasser zu kommen. Erzähle von einem Ort deiner Wahl.',search:'Flagge nach Ländernamen suchen',change:'Neu wählen',empty:'Keine passende Flagge.',bundled:'Deine Steinaufnahme',audioError:'Aufnahme nicht geladen. Bitte Datei erneut auswählen.'}};
 Object.assign(FLAG_COPY,window.WISH_EXTRA_LOCALES.flags);
 for(const [l,values] of Object.entries({ko:["물이 기다리고 있어","가는 물줄기가 길을 찾아","물살이 점점 커져","물이 흐르고 있어"],en:["THE WATER IS WAITING","A TRICKLE FINDS ITS WAY","THE CURRENT IS GROWING","THE WATER IS FLOWING"],de:["Das Wasser wartet","Ein Rinnsal findet seinen Weg","Die Strömung wird stärker","Das Wasser fließt"]})) ["waiting","trickle","growing","flowing"].forEach((k,i)=>I[l][k]=values[i]);
 let audioLoading=null;
 function loadBundledSound(){sound.unlock();if(!R.stoneAudioUrl||sound.buffer)return Promise.resolve();if(!audioLoading)audioLoading=sound.loadUrl(R.stoneAudioUrl).then(()=>setText('soundStatus',FLAG_COPY[lang].bundled)).catch(()=>{audioLoading=null;setText('soundStatus',FLAG_COPY[lang].audioError);});return audioLoading;}
 let lang='ko',s=null,phase='welcome',paused=false,active=0,pauseMs=0,pauseCount=0,last=performance.now(),idleMs=0,activityAt=last,composing=false,pending=null;
 const daily=window.WISH_DAILY_QUESTIONS,moon=window.WISH_MOON_QUESTIONS;
 function mainQuestions(){return s.main_count===10?moon:s.question_set==='river-v3'?daily:D.questions;}
 let auth=null,history=[],records=[],counters={},flashUsed=false,answers=[],wishText='';
 const T=()=>I[lang],uuid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(16)+'-'+Math.random().toString(16).slice(2);
 function setText(id,value){const el=$(id),text=String(value??'');if(el.textContent!==text)el.textContent=text;}
 function updateMusicButton(){const b=$('musicButton'),t=MUSIC[lang];b.textContent=music.playing?'♫':'♫̸';b.setAttribute('aria-label',t[music.playing?1:0]);b.setAttribute('aria-pressed',String(music.playing));b.title=music.error?t[2]:t[music.playing?1:0];}
 function countryName(code){if(code==='ZZ')return T().otherCountry;if(lang==='ko'&&D.flags?.[code]?.name_ko)return D.flags[code].name_ko;try{return new Intl.DisplayNames([lang],{type:'region'}).of(code);}catch{return code;}}
 function applyLanguage(){
  lang=$('language').value;
  const names={ko:['메뉴','언어','색깔찾기'],en:['Menu','Language','Find a color'],de:['Menü','Sprache','Farbe finden'],fr:['Menu','Langue','Trouver une couleur'],ja:['メニュー','言語','色を探す']}[lang];
  document.querySelector('#waterMenu summary').setAttribute('aria-label',names[0]);
  const privacyNames={ko:'참여·저장 안내',en:'Participation and storage',de:'Teilnahme und Speicherung',fr:'Participation et conservation',ja:'参加・保存について'};
  const privacySummary=document.querySelector('.privacy-details summary');
  privacySummary.firstChild.textContent=privacyNames[lang]+' ';privacySummary.setAttribute('aria-label',privacyNames[lang]);
  $('langIcons').setAttribute('aria-label',names[1]);document.querySelector('.menu-color').textContent=names[2];
  for(const b of $('langIcons').children)b.setAttribute('aria-pressed',String(b.dataset.locale===lang));
  for(const button of document.querySelectorAll('[data-entry-lang]'))button.setAttribute('aria-pressed',String(button.dataset.entryLang===lang));
  document.documentElement.lang=lang;const t=T();
  const ui={
   ko:['입장하기','다음','대화 진행','답변 시간','닫기','물가의 풍경'],
   en:['Enter','Next','Conversation progress','Answer time','Close','The riverside'],
   de:['Eintreten','Weiter','Gesprächsfortschritt','Antwortzeit','Schließen','Die Flusslandschaft'],
   fr:['Entrer','Suivant','Progression du dialogue','Temps de réponse','Fermer','Au bord de la rivière'],
   ja:['入場する','次へ','対話の進み具合','回答時間','閉じる','水辺の風景']
  }[lang];
  setText('startButton',ui[0]+' ↗');
  for(const [selector,label] of [['#progressDots',ui[2]],['.water-timer',ui[3]],['#closeAbout',ui[4]],['#landscapeSection',ui[5]],['#landscape',ui[5]]]){
   document.querySelector(selector).setAttribute('aria-label',label);
  }
  if(booting||starting)setText('connectionStatus',connecting[lang]);
  setText('aboutButton',t.about);setText('modeBadge',R.mode==='live'?t.liveBadge:local?t.badge:t.serverBadge);
  setText('sceneState','');setText('specimenCaption',t.specimen);
  setText('consentLabel',R.mode==='live'?t.consentLabel:t.demoConsent);
  let privacy=local?t.demoPrivacy:R.mode==='demo'?t.serverPrivacy:t.livePrivacy;
  if(!local)privacy+=` ${t.retention}: ${R.retentionDays} ${t.days}.`;
  if(R.contact)privacy+=` ${t.contact}: ${R.contact}`;
  setText('privacyNote',privacy);
  ['aboutTitle','aboutText','aboutTechnical','aboutContact'].forEach((id,i)=>setText(id,ABOUT_COPY[lang][i]));
  setText('answerLabel',t.answer);$('answer').placeholder=t.placeholder;
  setText('pauseButton',t.pause);setText('skipButton',t.skip);setText('sendButton',t.send);setText('inputHint',t.hint);
  setText('traceTitle',t.trace);setText('downloadButton',t.download);setText('restartButton',t.restart);setText('footerNote',t.footer);
  setText('retryButton',t.retryButton);setText('wishAgain',t.wishAgain);
  const a=AUDIO[lang];setText('soundLabel',a.enabled);setText('soundStatus',sound.buffer?(sound.name==='bundled'?FLAG_COPY[lang].bundled:a.loaded):R.stoneAudioUrl?FLAG_COPY[lang].bundled:a.synthetic);setText('audioFileLabel',a.choose);setText('audioHint',a.hint);setText('testSound',a.test);
  updateMusicButton();
 }
 function saveMeta(){if(local)return;try{sessionStorage.setItem('wish-water-session',JSON.stringify({auth,lang,active,pauseMs,pauseCount,pending,answers,wishText}));}catch{/* Storage may be unavailable; in-memory flow still works. */}}
 function clearMeta(){try{sessionStorage.removeItem('wish-water-session');}catch{}}
 const connecting={ko:'서버에 연결하고 있어요…',en:'Connecting…',de:'Verbindung wird hergestellt…',ja:'接続しています…',fr:'Connexion en cours…'};
 let configReady=local, starting=false, booting=false;
 const elapsedUnits={ko:'초 경과',en:' s elapsed',de:' s vergangen',fr:' s écoulées',ja:'秒経過'};
 let loadClock,initialConnect=true;
 function riverLoading(on,begin=performance.now()){
  clearInterval(loadClock);
  $('riverLoading').hidden=!on;
  $('landscapeSection').classList.toggle('is-loading',on);
  if(!on)return;
  function tick(){
   const unit=elapsedUnits[lang];
   const elapsed=Math.max(0,Math.floor((performance.now()-begin)/1000));

   setText('riverLoadTime',elapsed+unit);
  }
  tick();loadClock=setInterval(tick,1000);
 }
 async function api(path,body,timeout=65000){
  const headers={};
  if(body)headers['Content-Type']='application/json';
  if(auth&&!['/config','/ready'].includes(path)){headers['X-Session-Id']=auth.session_id;headers['X-Session-Token']=auth.session_token;}
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeout);
  try{
   let response;
   try{response=await fetch(R.apiBase+path,{priority:'high',method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,signal:controller.signal});}
   catch(cause){throw Object.assign(new Error('network_failure',{cause}),{networkFailure:true});}
   if(!response.ok){
    const detail=await response.json().catch(()=>({}));
    const err=new Error(detail.error||'connection_failed');err.status=response.status;throw err;
   }
   const data=await response.json().catch(()=>{throw Object.assign(new Error('invalid_response'),{status:502});});
   return data;
  }finally{clearTimeout(timer);}
 }
 function offerPreview(error){
  const link=$('offlinePreview');link.hidden=false;link.href='?preview=1';
  link.textContent=({ko:'저장 없이 체험하기',en:'Try without saving',de:'Ohne Speichern ausprobieren',fr:'Essayer sans enregistrer',ja:'保存せずに体験'})[lang];
  if(error.status)link.title='HTTP '+error.status;
 }
 const entryMessages={
  ko:['참여 기록 저장소를 확인하고 있어요','AI 연결을 확인하고 있어요','서버 연결을 기다리고 있어요','입장 준비를 마치지 못했어요','현재 입장 한도에 도달했어요','이 답변의 저장 상태를 확인하려면 글을 복사한 뒤 새로고침해 주세요.','다음 질문을 표시하려면 페이지를 새로고침해 주세요.'],
  en:['Checking answer storage','Checking the AI connection','Waiting for the server','Could not prepare the session','The entry limit has been reached','Copy your answer, then reload to check its status.','Reload to show the next question.'],
  de:['Antwortspeicher wird geprüft','KI-Verbindung wird geprüft','Warten auf den Server','Eintritt nicht möglich','Das Teilnahmelimit ist erreicht','Kopiere die Antwort und lade die Seite neu, um ihren Status zu prüfen.','Lade die Seite neu, um die nächste Frage zu sehen.'],
  fr:['Vérification du stockage des réponses','Vérification de la connexion à l’IA','En attente du serveur','Impossible de préparer la session','La limite de participation est atteinte','Copie ta réponse, puis recharge la page pour vérifier son état.','Recharge la page pour afficher la question suivante.'],
  ja:['回答の保存先を確認しています','AIとの接続を確認しています','サーバーを待っています','入場の準備ができませんでした','参加人数の上限に達しました','回答をコピーしてからページを再読み込みし、保存状態を確認してください。','次の質問を表示するにはページを再読み込みしてください。']
 };
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const transient=err=>err.networkFailure||[408,425,500,502,503,504].includes(err.status);
 function entryStatus(err){
  const i=err?.message==='storage_unavailable'?0:err?.message==='ai_unavailable'?1:2;
  return entryMessages[lang][i];
 }
 async function retryRequest(send,limit,onWait){
  for(let attempt=0;;attempt++){
   try{return await send();}
   catch(error){
    if(!transient(error)||attempt+1>=limit)throw error;
    if(onWait)onWait(error);
    await sleep(Math.min(15000,1200*2**Math.min(attempt,4))+Math.random()*300);
   }
  }
 }
 function waitAtEntrance(send){
  return retryRequest(send,Infinity,error=>setText('connectionStatus',entryStatus(error)));
 }
 async function connect(){
  if(booting||starting)return;
  booting=true;configReady=false;
  riverLoading(true,initialConnect?0:performance.now());initialConnect=false;
  $('offlinePreview').hidden=true;$('connectAgain').hidden=true;ready();
  setText('startError','');setText('connectionStatus',entryStatus());
  try{
   const config=await waitAtEntrance(()=>api('/ready',null,90000));
   if(config.ready!==true||!['live','demo'].includes(config.mode))throw new Error('invalid_config');
   Object.assign(R,{mode:config.mode,contact:config.contact,retentionDays:config.retentionDays});
   applyLanguage();
   await waitAtEntrance(restore);
   configReady=true;
  }catch(error){
   setText('startError',entryMessages[lang][3]+(error.status?' ('+error.status+' · '+error.message+')':''));
   setText('connectAgain',T().retryButton);$('connectAgain').hidden=false;offerPreview(error);
  }finally{
   riverLoading(false);booting=false;setText('connectionStatus','');ready();
  }
 }
 // The artist's written exclamations are shared across the language versions.
 const interjection=Object.freeze({
  DESTR_01:'으윽!', STAB_02:'하...', SENS_03:'오~', BEAU_04:'흐음~',
  EXPR_05:'후!!', LOVE_06:'뿌~', RECOG_07:'크흠', ACHV_08:'앗싸!',
  FREE_09:'하아!', BELONG_10:'힛-', POSS_11:'흡!', CTRL_12:'흡!',
  KNOW_13:'흠?', WELL_14:'캬..', PEACE_15:'호오-', EXPL_16:'하하'
 });
 function resolveArtwork(path,label){
  const key=label||'STAB_02';
  const paths=D.assets[key]||[];
  const index=paths.findIndex(src=>src===path||src.endsWith('/'+path));
  const src=paths[index]||(path.startsWith('assets/')?'wish-water-assets/'+path:path);
  return {src,bounds:index>=0?D.assetBounds?.[key]?.[index]:null};
 }
 function renderState(){
  setText('stoneCount',`${String(s.accepted_count).padStart(2,'0')} / 09`);
  $('entryLanguage').hidden=true;
  scene.moonPhase=s.completed?1:Math.min(.94,.055+.89*answers.filter(Boolean).length/(mainQuestions().length-1));
  setText('questionStep',`${String(s.next_index+1).padStart(2,'0')} / ${String(mainQuestions().length).padStart(2,'0')}`);setText('contextLabel',s.country==='ZZ'?'':countryName(s.country));
  $('questionKind').hidden=s.question_kind!=='followup';setText('questionKind',FOLLOWUP[lang]);
  $('progressDots').replaceChildren(...mainQuestions().map((q,i)=>{const dot=document.createElement('span');dot.className=answers[i]===true?'answered':answers[i]===false?'skipped':i===s.next_index?'current':'';return dot;}));
  scene.setQuestions(Math.min(D.questions.length,s.next_index+1),s.followups_used||0);
  document.querySelector('.specimen-label').hidden=true;
 }
 function entryKey(){
  const slot='wish-water-entry-'+lang;
  try{
   const previous=sessionStorage.getItem(slot);
   if(previous&&/^[0-9a-f]{64}$/.test(previous))return previous;
  }catch{}
  const bytes=crypto.getRandomValues(new Uint8Array(32));
  const key=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  try{sessionStorage.setItem(slot,key);}catch{}
  return key;
 }
 function enableForm(enabled){$('answer').readOnly=!enabled;for(const id of ['sendButton','pauseButton','skipButton'])$(id).disabled=!enabled;}
 function ask(reset=true){
  phase='asking';paused=false;if(reset){active=0;pauseMs=0;pauseCount=0;$('answer').value='';setText('charCount','0 / 3000');}
  idleMs=0;activityAt=last=performance.now();renderTimer();$('welcome').hidden=true;$('ending').hidden=true;$('talk').hidden=false;$('retryBox').hidden=true;
  setText('question',s.question);setText('statusMessage','');setText('pauseButton',T().pause);enableForm(true);renderState();saveMeta();
  $('reply').hidden=!$('reply').textContent.trim();
  // Preserve the active input across async turns, including mobile keyboards.
  $('answer').focus({preventScroll:true});
 }
 async function start(){
  if(starting||!configReady||!$('consent').checked)return;
  if(!local)riverLoading(true);
  starting=true;$('language').disabled=true;ready();setText('connectionStatus',local?'':connecting[lang]);
  loadBundledSound();music.start();
  $('startButton').disabled=true;setText('startError','');
  try{
   if(local){s={main_count:10,question_set:"river-v3",revision:0,next_index:0,question:moon[0][lang],accepted_count:0,cumulative:null,leader:null,image:null,completed:false,final_empty:false,locale:lang,country:'ZZ',residence:''};}
   else {
    const entry={country:'ZZ',residence:'',locale:lang,consent:true,protocol:'moon-v1',entry_key:entryKey()};
    // The same key also recovers a successful insert if the HTTP reply is lost.
    await waitAtEntrance(()=>api('/ready',null,90000));
    const response=await waitAtEntrance(()=>api('/session',entry,90000));
    auth={session_id:response.session_id,session_token:response.session_token};s=response;saveMeta();
    try{sessionStorage.removeItem('wish-water-entry-'+lang);}catch{}
   }
   $('language').disabled=true;ask();
  }catch(error){setText('startError',entryMessages[lang][error.status===429?4:3]+(error.status?' (HTTP '+error.status+')':''));offerPreview(error);}
  finally{riverLoading(false);starting=false;$('language').disabled=!!s;setText('connectionStatus','');ready();}
 }
 function localTurn(req){
  const text=req.trigger==='skip'?'':req.text.trim(),idx=s.next_index,final=idx===moon.length-1,v=text&&idx>0?C.classify(text):null;
  if(!final&&v)history.push(v);const cumulative=C.combine(history,final?v:null),winner=C.leader(cumulative,final&&v?C.leader(v,s.leader):s.leader),flash=C.flash(v,flashUsed,final);flashUsed||=flash;
  if(text&&idx>0)s.accepted_count++;
  const record={session_mode:'local_demo',question_id:moon[idx].id,question_presented:s.question,country:s.country,ui_language:lang,
   text,instantaneous:v,cumulative,missing_reason:text?null:req.trigger==='skip'?'manual_skip':'timeout_empty',
   analysis_status:text?'demo':'missing',cultural_observations:[],...req};records.push(record);
  return {...s,revision:s.revision+1,next_index:final?idx:idx+1,question:final?(text?'':moon[idx][lang]):moon[idx+1][lang],
   cumulative,leader:winner,image:text?C.image(winner,counters)||s.image:s.image,completed:!!(final&&text),final_empty:!!(final&&!text),
   accepted:!!text,reply:text?T().reply:T().missing,instantaneous:v,analysis_status:text?'demo':'missing',flash_image:flash?C.image('DESTR_01',{},'random'):null};
 }
 async function transmit(){
  if(phase==='sending'||!pending)return;
  phase='sending';$('retryButton').hidden=false;enableForm(false);$('retryBox').hidden=true;$('answerForm').setAttribute('aria-busy','true');$('typingIndicator').hidden=false;$('questionStage').setAttribute('data-loading','true');$('questionStage').setAttribute('aria-busy','true');$('statusMessage').className='sr-only';setText('statusMessage',T().sending);saveMeta();
  let received=false;
  try{
   const oldIdx=s.next_index,before=s.accepted_count,oldKind=s.question_kind||'main';
   const result=local?localTurn(pending):await retryRequest(()=>api('/turn',pending,90000),3);
   received=true;
   if(result.analysis_status!=='error'&&oldKind==='main')answers[oldIdx]=result.accepted;
   if(result.completed&&result.accepted)wishText=pending.text;
   if(!local)records.push({...result,question_id:result.answered_topic||mainQuestions()[oldIdx].id,input:pending.text});
   const submittedText=pending.text;
   if(result.accepted && !result.completed && result.analysis_status!=='error' && result.instantaneous){
    const type=C.leader(result.instantaneous,result.leader);
    if(result.instantaneous[type]>0)scene.addInterjection(interjection[type]);
   }
   if(result.accepted){
    const sample=pending.text.trim();
    const term=result.keywords?.find(w=>typeof w==='string' && sample.includes(w))||sample.match(/[\p{L}]{2,16}/u)?.[0];
    scene.answerPulse(result.completed?'':term?.slice(0,24));
   }
   if(result.completed){scene.words=[];scene.waterWords=[];}
   const removed=result.stone_removed??(result.accepted&&oldKind==='main');
   s=result;if(result.accepted&&!result.completed)void warmLeader(result.leader);if(removed&&s.accepted_count>before&&scene.remove(before)){sound.play();setText('sceneState',s.accepted_count<=5?'':s.accepted_count<8?T().trickle:T().growing);}else if(result.stone_sound==='tap'){sound.play(.5);}pending=null;setText('reply',result.reply);renderState();
   if(result.completed||result.final_empty)finish();else{ask();if(result.analysis_status==='error'){$('answer').value=submittedText;setText('charCount',`${submittedText.length} / 3000`);pause('paused');setText('statusMessage',T().savedError);}}
   saveMeta();
  }catch(error){
   phase='error';setText('statusMessage','');
   const reload=received||!transient(error);
   setText('retryMessage',received?entryMessages[lang][6]:reload?entryMessages[lang][5]:T().retry);
   $('retryBox').hidden=false;$('retryButton').hidden=reload;saveMeta();
   if(received)console.error('Wish Water: could not display the saved turn');

  }finally{
   $('answerForm').setAttribute('aria-busy','false');$('typingIndicator').hidden=true;$('questionStage').setAttribute('data-loading','false');$('questionStage').setAttribute('aria-busy','false');if($('statusMessage').textContent===T().sending)setText('statusMessage','');$('statusMessage').className='status-message';
  }
 }
 function submit(trigger){
  if(phase!=='asking')return;
  if(composing&&trigger!=='skip')return;
  if(trigger==='manual'&&!$('answer').value.trim())return;
  pending={turn_id:uuid(),revision:s.revision,text:trigger==='skip'?'':$('answer').value,trigger,active_ms:Math.round(Math.min(active,86400000)),paused_ms:Math.round(pauseMs),pause_count:pauseCount};
  transmit();
 }
 function pause(reason){if(phase!=='asking'||paused)return;paused=true;pauseCount++;setText('pauseButton',T().resume);setText('statusMessage',T()[reason]||T().paused);saveMeta();}
 const endingCopy={
  ko:['이루어질거에요.','16개 욕망의 비중'],
  en:['It will come true.','Your sixteen desires'],
  de:['Er wird in Erfüllung gehen.','Deine sechzehn Wünsche'],
  ja:['叶いますように。','16の欲望の割合'],
  fr:['Il se réalisera.','Tes seize désirs']
 };
 let catalogPromise, warming=false;
 const warm=new Map();
 async function list(url){try{const r=await fetch(url,{priority:'low',signal:AbortSignal.timeout(6000)});if(r.ok)return await r.json();}catch{}return null;}
 function catalogs(){
  if(!catalogPromise)catalogPromise=Promise.all([list('wish-water-assets/mutation-files.json'),local?null:list(R.apiBase+'/images')]);
  return catalogPromise;
 }
 function candidatesFor(id,files,server){
   const prefix='/wish-water-assets/assets/mutations/'+id+'/';
   const published=Array.isArray(files)?files.filter(x=>typeof x==='string'&&x.startsWith(prefix)&&/\.(png|jpe?g|webp)$/i.test(x)):[];
   const remote=server?.[id]||[];
   return published.length?published.map(src=>({src})):remote.length?remote.map(path=>({src:new URL('/'+path.split('/').map(encodeURIComponent).join('/'),new URL(R.apiBase,location.href)).href})):
    (D.assets[id]||[]).map(path=>resolveArtwork(path,id));
 }
 async function warmLeader(id){
  if(!id||warming||warm.has(id)||warm.size>=4||navigator.connection?.saveData)return;
  warming=true;
  try{
   const lists=await catalogs();if(phase==='ending')return;
   const items=candidatesFor(id,...lists);if(!items.length)return;
   const item=items[Math.floor(Math.random()*items.length)];
   const promise=WishEnding.texture(item).catch(()=>null);
   warm.set(id,{src:item.src,promise});if(!await promise)warm.delete(id);
  }finally{warming=false;}
 }
 let portraitVersion=0;
 const audienceCopy={
  ko:['다른 관객의 물결을 기다리고 있어요.','다른 관객의 물결','기록 연결을 다시 시도하고 있어요.','객체 이미지를 다시 불러오고 있어요.','참여 기록 연결이 만료됐어요.','저장 없이 체험 중이에요.'],
  en:['Waiting for another visitor’s ripple.','Another visitor’s ripple','Reconnecting to the records…','Retrying the image…','The session connection has expired.','Preview without saving.'],
  de:['Warten auf die Welle eines anderen Gastes.','Die Welle eines anderen Gastes','Verbindung wird erneut versucht…','Das Bild wird erneut geladen…','Die Sitzung ist abgelaufen.','Vorschau ohne Speicherung.'],
  fr:['En attendant la vague d’une autre personne.','La vague d’une autre personne','Reconnexion aux traces…','Nouvel essai de chargement de l’image…','La session a expiré.','Aperçu sans enregistrement.'],
  ja:['ほかの人の波紋を待っています。','ほかの人の波紋','記録に再接続しています。','画像を再度読み込んでいます。','参加記録との接続が切れました。','保存せずに体験中です。']
 };
 let stopAudience=()=>{};
 function watchAudience(updateSources,revision){
  stopAudience();
  const label=$('audienceStatus'),messages=audienceCopy[lang];
  function report(index,number){
   label.hidden=false;
   label.textContent=messages[index]+(number?' · desire'+number:'');
  }
  if(local){report(5);return;}
  let timer,busy=false,stopped=false,delay=15000;
  const active=()=>!stopped&&revision===portraitVersion&&phase==='ending';
  const wake=()=>{if(!document.hidden)void check();};
  stopAudience=()=>{
   stopped=true;clearTimeout(timer);
   document.removeEventListener('visibilitychange',wake);
   window.removeEventListener('online',wake);
  };
  async function check(){
   if(!active()||busy||document.hidden)return;
   clearTimeout(timer);busy=true;
   try{
    const result=await api('/previous-desire?scope=latest&recent=1&words=1',null,25000);
    if(!active())return;
    const records=result.recent||(result.desire_number?[result]:[]);
    const number=await updateSources(records);
    if(!active())return;
    if(number)report(1,number);
    else report(records.length?3:0);
    delay=15000;
   }catch(error){
    if(!active())return;
    if(error.status===401){report(4);stopAudience();return;}
    report(2);delay=Math.min(60000,delay*1.5);
   }finally{
    busy=false;
    if(active()&&!document.hidden)timer=setTimeout(check,delay);
   }
  }
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('online',wake);
  void check();
 }
 async function showPortrait(complete){
  const revision=++portraitVersion;
  const ending=window.WishEnding;
  $('wishPortrait').hidden=!complete;
  setText('wishEcho',complete&&wishText?'“'+wishText+'”':'');
  setText('wishBlessing',complete&&wishText?endingCopy[lang][0]:'');
  $('pixelPortrait').hidden=true;
  if(!complete)return;
  ending.viruses(s.cumulative,lang,s.leader);
  $('landscapeSection').scrollIntoView({block:'start'});
  const reveal=async()=>{
   const stage=$('landscapeSection'),hint=document.createElement('div');
   hint.className='river-cue';hint.setAttribute('aria-hidden','true');
   hint.append(...Array.from(document.querySelector('.river-icons').querySelectorAll('svg'),svg=>svg.cloneNode(true)));
   stage.append(hint);stage.classList.add('cue-active');
   await new Promise(r=>setTimeout(r,1000));hint.remove();stage.classList.remove('cue-active');
  };
  void prepareSplash();
  const intro=reveal();
  const [files,server]=await catalogs();
  const pools=new Map(), remaining=[];
  function shuffle(items){for(let i=items.length-1;i>0;i--){const n=Math.floor(Math.random()*(i+1));[items[i],items[n]]=[items[n],items[i]];}return items;}
  async function loadOne(group){
   while(group.urls.length){
    const item=group.urls.pop();
    try{return await ending.texture(item);}catch{}
   }
  }
  await Promise.all(D.taxonomy.map(async ({id})=>{
   const weight=Number(s.cumulative?.[id]);if(!(weight>0))return;
   const urls=shuffle(candidatesFor(id,files,server));
   const cached=warm.get(id);
   const group={id,weight,urls:urls.filter(item=>item.src!==cached?.src),sprites:[]};
   const picture=(cached&&await cached.promise)||await loadOne(group);
   if(picture){group.first=picture;pools.set(id,group);remaining.push(group);}
  }));
  await intro;
  remaining.sort((a,b)=>b.weight-a.weight);
  const main=pools.get(s.leader)||remaining[0];
  if(revision!==portraitVersion)return;
  scene.startOverflow(main?.first);
  scene.setWishLetters(wishText);
  const visitorSprites=new Map();
  watchAudience(async records=>{
   scene.setPeerWords(records.flatMap(row=>Array.isArray(row.wish_words)?row.wish_words:[]));
   const numbers=[...new Set(records.map(row=>Number(row.desire_number)))];
   await Promise.all(numbers.map(async number=>{
    if(visitorSprites.has(number))return;
    const type=D.taxonomy.find(item=>Number(item.number)===number);
    if(!type)return;
    const image=pools.get(type.id)?.first||await loadOne({urls:shuffle(candidatesFor(type.id,files,server))});
    if(image && revision===portraitVersion){
     visitorSprites.set(number,{sprite:scene.makeSprite(image),word:interjection[type.id]});
    }
   }));
   if(revision!==portraitVersion)return;
   const sources=records.filter(row=>visitorSprites.has(Number(row.desire_number))).map(row=>({
    ...visitorSprites.get(Number(row.desire_number)),tag:row.trace_tag||'legacy-'+row.desire_number,
    number:Number(row.desire_number)
   }));
   scene.setVisitorSources(sources);
   return sources[0]?.number;
  },revision);
  if(!main){if(s.leader)ending.artUnavailable(lang);return;}
  ending.portrait($('pixelPortrait'),main.first,lang);
  const cloud=scene.overflow;
  const variants={id:main.id,sprites:[]};
  const representative={id:main.id,sprites:[cloud.sprite]};
  const others=remaining.filter(group=>group!==main);
  const close=others.length>0 && main.weight/(main.weight+others[0].weight)<=.550000001;
  const runners=close?others:others.slice(0,4);
  const secondary=[];
  for(const group of runners){
   scene.addVariant(group.first);group.sprites.push(cloud.sprites.at(-1));secondary.push(group);
  }
  while(runners.length && secondary.length<4)secondary.push(runners[(secondary.length-runners.length)%runners.length]);
  let assignedOthers=0;
  const total=remaining.reduce((sum,g)=>sum+g.weight,0);
  const assigned=new Map(remaining.map(g=>[g,0]));
  cloud.assignGroup=(body,index)=>{
   if(close){
    // Give the next birth to the type furthest below its share of the growing population.
    let chosen=main,largest=-Infinity;
    for(const g of remaining){
     const deficit=(index+1)*g.weight/total-assigned.get(g);
     if(deficit>largest){chosen=g;largest=deficit;}
    }
    const count=assigned.get(chosen);assigned.set(chosen,count+1);
    body.group=chosen===main?(count%4===2?variants:representative):chosen;
    return;
   }
   if(index%9===7 && secondary.length && assignedOthers<5){
    body.group=secondary[assignedOthers++%secondary.length];
   }else{
    body.group=index%4===2?variants:representative;
   }
  };
  cloud.bodies.forEach(cloud.assignGroup);
  main.sprites=variants.sprites;
  const pendingGroups=[main,...runners].filter(g=>g.urls.length);
  async function nextVariant(){
   while(pendingGroups.length&&revision===portraitVersion){
    const g=pendingGroups.shift(),image=await loadOne(g);
    if(image){scene.addVariant(image);g.sprites.push(cloud.sprites.at(-1));}
    if(g.urls.length)pendingGroups.push(g);
   }
  }
  await Promise.all([nextVariant(),nextVariant()]);
 }
 const collectiveText={
  ko:['소원을 흘려보낸 사람들 · {n}명','집계를 불러오지 못했어요.','다시 보기'],
  en:['People who sent a wish · {n}','Totals unavailable.','Retry'],
  de:['Menschen, die einen Wunsch geschickt haben · {n}','Summe nicht verfügbar.','Erneut laden'],
  fr:['Personnes ayant envoyé un souhait · {n}','Total indisponible.','Réessayer'],
  ja:['願いを流した人 · {n}人','集計を読み込めませんでした。','再読み込み']
 };
 function artworkGradient(image){
  const sample=document.createElement('canvas');
  sample.width=sample.height=40;
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,40,40);
  const pixels=ctx.getImageData(0,0,40,40).data,bins=new Map();
  for(let i=0;i<pixels.length;i+=4){
   if(pixels[i+3]<64)continue;
   const rgb=[pixels[i],pixels[i+1],pixels[i+2]];
   const key=rgb.map(c=>c>>5).join(',');
   if(!bins.has(key))bins.set(key,{rgb,count:0});
   bins.get(key).count++;
  }
  const colors=[...bins.values()].sort((a,b)=>b.count-a.count);
  if(!colors.length)return '';
  const selected=[colors.shift().rgb];
  while(selected.length<3 && colors.length){
   let best=0,highest=-1;
   for(let i=0;i<colors.length;i++){
    const {rgb,count}=colors[i];
    const distance=Math.min(...selected.map(old=>rgb.reduce((sum,c,j)=>sum+(c-old[j])**2,0)));
    const score=distance*Math.sqrt(count);
    if(score>highest){best=i;highest=score;}
   }
   selected.push(colors.splice(best,1)[0].rgb);
  }
  while(selected.length<3)selected.push(selected[selected.length-1]);
  return 'linear-gradient(180deg,'+selected.map(rgb=>'rgb('+rgb.join(',')+')').join(',')+')';
 }
 const gradients=new Map();
 let painting=false;
 async function paintCollective(){
  if(painting || !$('collective').open)return;
  painting=true;
  try{
   const lists=await catalogs(),items=[...D.taxonomy];
   async function worker(){
    while(items.length && $('collective').open){
     const {id}=items.shift();
     const bar=$('collectiveBars').querySelector('[data-desire="'+id+'"]');
     if(!bar)continue;
     if(!gradients.has(id)){
      for(const item of candidatesFor(id,...lists)){
       try{
        const gradient=artworkGradient(await WishEnding.texture(item));
        if(gradient){gradients.set(id,gradient);break;}
       }catch{}
      }
     }
     if(gradients.has(id))bar.style.backgroundImage=gradients.get(id);
    }
   }
   await Promise.all([worker(),worker()]);
  }finally{painting=false;}
 }
 $('collective').addEventListener('toggle',paintCollective);
 async function showCollective(){
  const [count,error,retry]=collectiveText[lang];
  $('collective').hidden=false;setText('collectiveCount',count.replace('{n}','…'));
  $('collectiveRetry').hidden=true;
  try{
   const result=await api('/collective');
   const max=Math.max(1,...Object.values(result.points));
   $('collectiveBars').replaceChildren(...[...D.taxonomy].sort((a,b)=>a.number-b.number).map(item=>{
    const n=result.points[item.id]||0,cell=document.createElement('span'),bar=document.createElement('i');
    cell.setAttribute('role','listitem');cell.setAttribute('aria-label','desire'+item.number+' · '+n);
    cell.title='desire'+item.number+' · '+n;
    bar.dataset.desire=item.id;bar.style.height=(110*n/max)+'px';cell.append(bar,String(item.number).padStart(2,'0'));return cell;
   }));setText('collectiveCount',count.replace('{n}',result.count));void paintCollective();
  }catch{setText('collectiveCount',error);setText('collectiveRetry',retry);$('collectiveRetry').hidden=false;}
 }
 $('collectiveRetry').onclick=showCollective;
 function finish(){
  phase='ending';$('talk').hidden=true;$('ending').hidden=false;enableForm(false);
  const complete=s.completed;if(complete&&!local)void showCollective();
  $('endTitle').hidden=complete;
  if(!complete)$('endTitle').innerHTML=T().emptyTitle;
  $('riverFoot').hidden=!complete;
  setText('riverLine',WishEnding.copy[lang].line);
  setText('playHint',WishEnding.copy[lang].play);
  if(complete){const canvas=$('landscape');canvas.tabIndex=0;canvas.setAttribute('role','group');canvas.setAttribute('aria-label',WishEnding.copy[lang].stage);canvas.setAttribute('aria-describedby','playHint');canvas.focus({preventScroll:true});}
  $('endDescription').hidden=!!complete;setText('endDescription',complete?'':s.analysis_status==='rejected'?s.reply:T().emptyDescription);showPortrait(complete);
  $('wishAgain').hidden=complete;$('traceDetails').hidden=!complete;$('traceDetails').open=true;
  if(complete){const delays=scene.release()||[];for(const delay of delays)setTimeout(()=>{if(phase==='ending'&&!document.hidden)sound.play(.5);},delay);setText('sceneState','');}
  setText('traceTitle',endingCopy[lang][1]);
  const bars=$('scoreBars');bars.replaceChildren();
  const sorted=s.cumulative?D.taxonomy.map(item=>[item.id,Number(s.cumulative[item.id])||0]):[];
  for(const [id,v] of sorted){const row=document.createElement('div');row.className='score-row';const name=document.createElement('span');name.textContent='desire'+D.taxonomy.find(t=>t.id===id).number;if(id===s.leader)row.classList.add('dominant');const track=document.createElement('div');track.className='score-track';const fill=document.createElement('div');fill.className='score-value';fill.style.width=(v*100)+'%';track.append(fill);const percent=document.createElement('span');percent.className='score-number';percent.textContent=(v*100).toFixed(1)+'%';row.append(name,track,percent);bars.append(row);}
  if(!sorted.length)bars.textContent=T().noEvidence;
  setText('scoreDisclaimer',(lang==='ko'?'분석 근거가 있는 대화와 마지막 소원의 비중을 보여줍니다. ':'')+(R.mode==='live'?T().disclaimer:T().demoDisclaimer));
  setText('sessionReceipt',auth?`${T().receipt}: ${auth.session_id}`:'');saveMeta();
 }
 const IDLE_LIMIT=60000;
 function renderTimer(){
  const elapsed=Math.min(IDLE_LIMIT,idleMs)/1000;
  setText('timerNumber',Math.max(0,Math.ceil(60-elapsed))+'s');$('waterFill').style.width=(elapsed/60*100)+'%';
  document.querySelector('.water-timer').setAttribute('aria-valuenow',String(Math.floor(elapsed)));
 }
 function editing(){if(phase!=='asking')return;idleMs=0;activityAt=performance.now();renderTimer();}
 let lastSave=0;
 function clock(t){
  const previous=last,delta=Math.max(0,t-last);last=t;
  if(phase==='asking'&&!document.hidden){
   if(paused)pauseMs+=delta;
   else{
    active+=delta;
    if(composing)idleMs=0;
    else idleMs+=Math.max(0,t-Math.max(previous,activityAt));
    if(idleMs>=IDLE_LIMIT)submit('timeout');
   }
   renderTimer();
   if(t-lastSave>1000){lastSave=t;saveMeta();}
  }
  requestAnimationFrame(clock);
 }
 // UI bindings keep untrusted participant/model text out of innerHTML.
 const menu=$('waterMenu');
 document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))menu.open=false;});
 menu.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();}});
 for(const b of $('langIcons').children)b.onclick=()=>{if($('language').disabled)return;$('language').value=b.dataset.locale;applyLanguage();menu.open=false;};
 new MutationObserver(()=>{for(const b of $('langIcons').children)b.disabled=$('language').disabled;}).observe($('language'),{attributes:true,attributeFilter:['disabled']});
 $('language').addEventListener('change',applyLanguage);
 function ready(){
  $('consent').disabled=starting;
  $('startButton').disabled=!configReady||starting||!$('consent').checked;
 }
 for(const button of document.querySelectorAll('[data-entry-lang]'))button.onclick=()=>{
  if($('language').disabled)return;
  $('language').value=button.dataset.entryLang;applyLanguage();$('entryLanguage').open=false;
 };
 $('consent').addEventListener('change',ready);
 $('startButton').addEventListener('click',start);
 $('answerForm').addEventListener('submit',event=>{event.preventDefault();submit('manual');});
 $('answer').addEventListener('input',()=>{setText('charCount',`${$('answer').value.length} / 3000`);editing();});
 $('answer').addEventListener('compositionstart',()=>{composing=true;editing();});
 $('answer').addEventListener('compositionupdate',editing);
 $('answer').addEventListener('compositionend',()=>{composing=false;editing();});
 $('answer').addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&!composing&&event.keyCode!==229){event.preventDefault();submit('manual');}});
 $('pauseButton').addEventListener('click',()=>{loadBundledSound();if(paused){paused=false;setText('pauseButton',T().pause);setText('statusMessage','');last=performance.now();}else pause('paused');});
 $('skipButton').addEventListener('click',()=>submit('skip'));$('retryButton').addEventListener('click',transmit);
 $('wishAgain').addEventListener('click',()=>ask());
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pause('hidden');sound.stop();music.suspend();}else music.resume();last=performance.now();});
 $('musicButton').addEventListener('click',()=>music.toggle());
 $('restartButton').addEventListener('click',()=>{clearMeta();location.reload();});
 $('aboutButton').addEventListener('click',()=>$('aboutDialog').showModal());$('closeAbout').addEventListener('click',()=>$('aboutDialog').close());
 $('aboutDialog').addEventListener('click',event=>{if(event.target===$('aboutDialog'))$('aboutDialog').close();});
 $('soundEnabled').addEventListener('change',()=>sound.setEnabled($('soundEnabled').checked));
 $('stoneAudioFile').addEventListener('change',async()=>{const file=$('stoneAudioFile').files?.[0];if(!file)return;setText('soundStatus','…');try{await sound.loadFile(file);setText('soundStatus',AUDIO[lang].loaded+' · '+file.name);}catch{setText('soundStatus',AUDIO[lang].error);}});
 $('testSound').addEventListener('click',async()=>{sound.unlock();if(sound.context?.state==='suspended')await sound.context.resume();await loadBundledSound();sound.play();});
 $('downloadButton').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({version:D.version,mode:R.mode,session_id:auth?.session_id||'local-preview',country:s.country,language:lang,cumulative:s.cumulative,turns:records},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='wish-water-my-record.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 async function restore(){
  if(local)return;
  try{const stored=JSON.parse(sessionStorage.getItem('wish-water-session')||'null');if(!stored?.auth)return;auth=stored.auth;lang=stored.lang;$('language').value=lang;applyLanguage();s=await api('/session');records=s.turns||[];
   if(stored.pending&&!s.completed&&!records.some(r=>r.request?.turn_id===stored.pending.turn_id&&s.revision>stored.pending.revision)){
    await api('/turn',stored.pending,90000);
    s=await api('/session');records=s.turns||[];
   }
   answers=stored.answers||[];wishText=stored.wishText||records.slice().reverse().find(turn=>turn.question_id==='wish'&&turn.analysis?.accepted)?.input_redacted||'';active=stored.active||0;pauseMs=stored.pauseMs||0;pauseCount=stored.pauseCount||0;pending=stored.pending;
   // A previous POST may have committed before its reply reached this tab.
   const committed=pending&&records.find(r=>r.request?.turn_id===pending.turn_id&&s.revision>pending.revision);
   const failedDraft=committed?.analysis?.analysis_status==='error'?pending.text:'';
   if(committed){
    if(committed.question_kind==='main'&&committed.analysis?.analysis_status!=='error'){
     const index=mainQuestions().findIndex(q=>q.id===committed.question_id);
     if(index>=0)answers[index]=committed.analysis?.accepted===true;
    }
    pending=null;saveMeta();
   }
   $('language').disabled=true;$('landscapeSection').hidden=false;$('welcome').hidden=true;scene.restore(s.accepted_count,s.completed);
   if(s.completed){wishText=wishText||pending?.text||'';pending=null;renderState();finish();}
   else if(pending){throw new Error('unconfirmed_turn');}
   else if(s.final_empty){renderState();finish();}else{ask(false);if(failedDraft){$('answer').value=failedDraft;setText('charCount',failedDraft.length+' / 3000');}pause('hidden');}
  }catch(error){
   auth=null;
   if(error.status===401||error instanceof SyntaxError){clearMeta();return;}
   throw error;
  }
 }
 applyLanguage();ready();
 $('connectAgain').addEventListener('click',connect);
 if(local)riverLoading(false);else connect();
 requestAnimationFrame(clock);
})();
