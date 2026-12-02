(function () {
  'use strict';
  const copy = {
    ko: {line:'너의 소원이 흐르기 시작했어.',play:'좌우 방향키나 드래그로 헤엄치기. 위쪽 방향키를 누르거나 수면 위를 터치하면 점프해요.',stage:'물속 그림자 움직이기',pixels:'소원에서 나온 변이 이미지가 픽셀로 흩어졌다 모이는 장면',virus:'물에 남은 바이러스',science:'생물학적 현상',art:'작가의 해석',missing:'바이러스 도감을 불러오지 못했어요.',retry:'다시 보기',unavailable:'변이 이미지를 불러오지 못했어요.',only:'이 문장을 쓰기까지 어떤 하루가 있었을까. 네가 골라 놓은 말 곁에 잠시 머물고 싶어.'},
    en: {line:'Your wish is beginning to flow.',play:'Swim with arrows or drag. Press Up or tap above the water to jump.',stage:'Move the underwater shadow',pixels:'Pixels drift apart and gather into your mutation',virus:'Viral traces in the water',science:'Biology',art:'Artist’s reading',missing:'The virus atlas could not be loaded.',retry:'Try again',unavailable:'The mutation image could not be loaded.',only:'I wonder what kind of day brought you to these words. I’d like to sit with them awhile.'},
    de: {line:'Dein Wunsch beginnt zu fließen.',play:'Mit Pfeiltasten oder Ziehen schwimmen. Zum Springen Pfeil nach oben drücken oder über dem Wasser tippen.',stage:'Den Schatten im Wasser bewegen',pixels:'Pixel treiben auseinander und finden zur Mutation zusammen',virus:'Virale Spuren im Wasser',science:'Biologie',art:'Künstlerische Deutung',missing:'Der Atlas konnte nicht geladen werden.',retry:'Erneut versuchen',unavailable:'Das Bild konnte nicht geladen werden.',only:'Was für ein Tag hat dich zu diesen Worten geführt? Ich möchte einen Moment bei ihnen bleiben.'},
    fr: {line:'Ton souhait commence à couler.',play:'Nage avec les flèches ou en glissant. Appuie sur la flèche haut ou touche au-dessus de l’eau pour sauter.',stage:'Déplacer l’ombre sous l’eau',pixels:'Les pixels se dispersent puis recomposent la mutation',virus:'Traces virales dans l’eau',science:'Biologie',art:'Lecture de l’artiste',missing:'L’atlas est indisponible.',retry:'Réessayer',unavailable:'L’image de la mutation est indisponible.',only:'Quelle journée t’a amené à choisir ces mots ? J’aimerais rester un instant auprès d’eux.'},
    ja: {line:'きみの願いが流れはじめた。',play:'矢印キーやドラッグで泳ぐ。上矢印または水面の上をタップしてジャンプ。',stage:'水の中の影を動かす',pixels:'ピクセルが散らばり、再び変異の像に集まる',virus:'水に残るウイルス',science:'生物学的な現象',art:'作家の解釈',missing:'図鑑を読み込めなかったよ。',retry:'もう一度',unavailable:'画像を読み込めなかったよ。',only:'どんな一日を経て、この言葉にたどり着いたのだろう。選んでくれた言葉のそばにしばらくいたい。'}
  };
  const byId = id => document.getElementById(id);
  function element(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }
  const koPassages = {
    DESTR_01:'당연하게 굳어 있던 것에 작은 틈을 내고 싶은 날이 있지. 오늘 네 문장이 처음 벌린 틈이 어디로 이어질지 궁금해.',
    STAB_02:'애써 붙들지 않아도 곁에 그대로 있어 주는 것. 네 소원을 읽는 동안 그런 자리가 떠올랐어.',
    SENS_03:'스쳐 가는 감각 하나도 누군가 붙잡아 주면 오래 남지. 네가 고른 말 사이에서 그 순간이 조금 더 머무는 것 같아.',
    BEAU_04:'눈길이 한 번 더 가는 자리에는 저마다의 이유가 있지. 네 문장을 읽고 나니 나도 거기를 조금 더 오래 바라보게 돼.',
    EXPR_05:'마음속에 있을 때와 입 밖에 놓였을 때, 같은 말도 다른 모양이 되지. 네가 적은 한 줄에 이제 머물 자리가 생겼어.',
    LOVE_06:'누군가와 함께 있고 싶은 마음에는 그 사람 몫의 자리까지 들어 있나 봐. 네 소원을 읽으니 그 빈자리가 따뜻하게 느껴져.',
    RECOG_07:'마음을 들여 해 온 일을 누군가 알아보는 순간이 있지. 네가 적은 한 줄 앞에서 나도 잠깐 걸음을 멈췄어.',
    ACHV_08:'아직 손이 닿지 않는 곳을 이렇게 또렷한 한 줄로 적었네. 오늘 네가 서 있는 곳에서도 그쪽이 보이는 것 같아.',
    FREE_09:'어느 쪽으로 갈지 직접 정하는 작은 순간이 하루를 다르게 만들기도 하지. 네가 적은 곳까지 바람이 통하면 좋겠어.',
    BELONG_10:'편히 불릴 이름 하나, 옆으로 조금 비켜 주는 자리 하나. 네 문장을 읽는 동안 함께 있다는 느낌을 생각했어.',
    POSS_11:'오래 바라본 것을 내 곁에 둘 수 있는 날은 어떤 모습일까. 네가 그려 놓은 장면에 잠시 머물러 봤어.',
    CTRL_12:'내 손으로 정할 수 있는 작은 것 하나가 하루의 리듬을 돌려주기도 하지. 네가 놓은 문장에서 그 박자를 가만히 들어 봐.',
    KNOW_13:'오래 품은 질문은 답을 얻기 전에도 사람을 움직이더라. 네가 더 알고 싶은 쪽으로 이 문장이 조용히 열려 있는 것 같아.',
    WELL_14:'몸도 마음도 덜 애쓰고 지낼 수 있는 하루를 떠올려 봐. 네가 바라는 일상에 숨을 고를 틈이 있으면 좋겠어.',
    PEACE_15:'이대로 한동안 조용해도 좋겠다는 순간이 있지. 네 문장을 서두르지 않고 그 곁에 놓아두고 싶어.',
    EXPL_16:'아직 모르는 풍경이 있다는 생각만으로 발걸음이 달라질 때가 있지. 네가 향한 쪽에는 어떤 빛이 들지 궁금해.'
  };
  function reflection(records, wish, lang, leader) {
    const prior = records.filter(r => r.question_id !== 'wish' && (r.accepted || r.analysis?.accepted || r.analysis_status === 'demo' || r.analysis?.analysis_status === 'demo'));
    const snippets=prior.map(r=>(r.input ?? r.input_redacted ?? r.text ?? '').trim()).filter(v=>v && v!==wish.trim());
    const pairs=text=>new Set(Array.from(text.toLocaleLowerCase().matchAll(/(?=([\p{L}\p{N}]{2}))/gu),m=>m[1]));
    const wishPairs=pairs(wish);
    let answer='',best=-1;
    for(const value of snippets){
      const common=[...pairs(value)].filter(k=>wishPairs.has(k)).length;
      const score=Math.min(value.length,24)*.012+common;
      if(score>best){best=score;answer=value;}
    }
    if(!answer)return (lang==='ko'&&koPassages[leader])||copy[lang].only;
    const chars = Array.from(answer);
    const fragment = chars.slice(0,42).join('') + (chars.length > 42 ? '…' : '');
    const passage=koPassages[leader]||'그 말을 곁에 두고 소원을 읽으니 네 하루의 한 장면이 그 안에도 가만히 비치는 것 같아.';
    return ({ko:`아까 들려준 “${fragment}”라는 말이 남아 있어. ${passage}`,
      en:`I paused at your words, “${fragment}”. Reading your wish beside them, I can almost see that little piece of your day again.`,
      fr:`Je me suis arrêté sur tes mots, « ${fragment} ». En lisant ton souhait à côté d’eux, je retrouve un instant de ta journée.`,
      de:`Bei deinen Worten „${fragment}“ bin ich kurz geblieben. Wenn ich jetzt deinen Wunsch lese, klingt etwas von diesem Moment nach.`,
      ja:`さっきの「${fragment}」という言葉に、少し立ち止まったよ。願いと並べて読むと、今日のひとこまがそっと浮かぶ気がする。`})[lang];
  }
  async function texture(item) {
    const img = new Image();
    if(new URL(item.src,location.href).origin!==location.origin)img.crossOrigin='anonymous';
    img.src = item.src;
    await img.decode();
    const image = document.createElement('canvas');
    let [x,y,w,h] = item.bounds || [0,0,img.naturalWidth,img.naturalHeight];
    if (!(w > 0 && h > 0 && x >= 0 && y >= 0 && x+w <= img.naturalWidth && y+h <= img.naturalHeight)) {
      [x,y,w,h] = [0,0,img.naturalWidth,img.naturalHeight];
    }
    const scale = Math.min(1,384/Math.max(w,h));
    image.width = Math.max(1,Math.round(w*scale)); image.height = Math.max(1,Math.round(h*scale));
    const g = image.getContext('2d',{willReadFrequently:true});
    g.drawImage(img,x,y,w,h,0,0,image.width,image.height);
    if (item.bounds && w === item.bounds[2] && h === item.bounds[3]) return image;
    // Uploaded PNGs can have a different transparent margin from the first specimen.
    const data=g.getImageData(0,0,image.width,image.height).data;
    let left=image.width, right=-1, top=image.height, bottom=-1;
    for(let i=0;i<data.length;i+=4) if(data[i+3]>16){
      const px=(i/4)%image.width,py=Math.floor(i/4/image.width);
      left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);
    }
    if(right<0)throw Error('empty image');
    const crop=document.createElement('canvas');
    crop.width=right-left+1;crop.height=bottom-top+1;
    crop.getContext('2d').drawImage(image,left,top,crop.width,crop.height,0,0,crop.width,crop.height);
    return crop;
  }
  function portrait(canvas, image, lang) {
    canvas.hidden=false;canvas.setAttribute('aria-label',copy[lang].pixels);
    const sample=document.createElement('canvas'),scale=90/Math.max(image.width,image.height);
    sample.width=Math.max(1,Math.round(scale*image.width));sample.height=Math.max(1,Math.round(scale*image.height));
    const scan=sample.getContext('2d',{willReadFrequently:true});
    scan.drawImage(image,0,0,sample.width,sample.height);
    const rgba=scan.getImageData(0,0,sample.width,sample.height).data, points=[];
    for(let i=0;i<rgba.length;i+=4){
      if(rgba[i+3]<28)continue;
      const n=i/4;
      points.push({u:(n%sample.width+.5)/sample.width-.5,v:(Math.floor(n/sample.width)+.5)/sample.height-.5,
        x:Math.random(),y:Math.random(),speed:(.025+.065*Math.random())*(Math.random()<.5?-1:1),
        phase:Math.random()*Math.PI*2,lag:Math.random()*.15,
        color:`rgba(${rgba[i]},${rgba[i+1]},${rgba[i+2]},${(rgba[i+3]/255).toFixed(2)})`});
    }
    const ctx=canvas.getContext('2d'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,visible=true,t=0,last=null,width=0,height=0;
    function draw(now){
      frame=0;
      if(document.hidden || !visible){last=null;return;}
      if(last!==null)t+=Math.min(.08,(now-last)/1000);
      last=now;
      const w=width,h=height;
      ctx.clearRect(0,0,w,h);
      const fit=Math.min((w*.74)/sample.width,(h*.86)/sample.height);
      // Begin with an identifiable image; every cycle leaves time to see it again.
      const phase=(t%12)/12,spread=reduced.matches?0:Math.max(0,Math.min(1,(1-Math.cos(phase*Math.PI*2))*.7-.12));
      for(const p of points){
        const f=Math.max(0,Math.min(1,(spread-p.lag)/(1-p.lag))), ease=f*f*(3-2*f);
        const ux=.5+.49*Math.sin(p.x*Math.PI*2+t*p.speed*3);
        const uy=.5+.46*Math.sin(p.y*Math.PI*2+t*p.speed*3.5+Math.sin(t*.55+p.phase)*.26);
        const x=(w*.5+p.u*sample.width*fit)*(1-ease)+ux*w*ease;
        const y=(h*.5+p.v*sample.height*fit)*(1-ease)+uy*h*ease;
        ctx.fillStyle=p.color;
        const size=Math.max(1,fit*(1-.46*ease));
        ctx.fillRect(x-size/2,y-size/2,size+.15,size+.15);
      }
      if(!reduced.matches)frame=requestAnimationFrame(draw);
    }
    function queue(){if(!frame)frame=requestAnimationFrame(draw);}
    const resize=new ResizeObserver(()=>{
      const rect=canvas.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);
      const ratio=Math.min(devicePixelRatio||1,2);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);queue();
    });resize.observe(canvas);
    const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=null;if(visible)queue();});observer.observe(canvas);
    document.addEventListener('visibilitychange',()=>{last=null;if(!document.hidden)queue();});
    reduced.addEventListener('change',queue);
  }
  function artUnavailable(lang){
    const node=element('p',copy[lang].unavailable);
    node.className='subtle';byId('pixelPortrait').after(node);
  }
  let atlas=null;
  const translatedNotes={
  "DESTR_01": {
    "en": [
      "When familiar boundaries give way, another kind of change becomes imaginable.",
      "Rabies affects the central nervous system. Some infections cause agitation and marked changes in behaviour."
    ],
    "de": [
      "Wenn vertraute Grenzen weichen, werden andere Veränderungen vorstellbar.",
      "Tollwut betrifft das zentrale Nervensystem. In manchen Fällen treten Unruhe und deutliche Verhaltensänderungen auf."
    ],
    "fr": [
      "Quand les repères vacillent, une autre transformation devient imaginable.",
      "La rage touche le système nerveux central. Certaines infections entraînent une agitation et des changements de comportement marqués."
    ],
    "ja": [
      "慣れ親しんだ境界が崩れるとき、その隙間に別の変化を思い描く。",
      "狂犬病ウイルスは中枢神経系に影響し、興奮や目立った行動の変化を伴うことがある。"
    ]
  },
  "STAB_02": {
    "en": [
      "A stone holds its place as the river changes around it.",
      "Anelloviruses are common in humans. Infection can persist for years in the same person. This duration inspired the image of stability."
    ],
    "de": [
      "Ein Stein hält seinen Platz, während das Wasser um ihn herum weiterfließt.",
      "Anelloviren sind beim Menschen häufig. Eine Infektion kann lange bestehen. Diese Dauer stand für das Bild der Beständigkeit Pate."
    ],
    "fr": [
      "Une pierre garde sa place tandis que le courant change autour d’elle.",
      "Les anellovirus sont fréquents chez l’être humain. L’infection peut durer longtemps chez une même personne. Cette durée inspire l’image de la stabilité."
    ],
    "ja": [
      "流れが変わっても同じ場所に残る石に、自分の居場所を守る心を重ねる。",
      "アネロウイルスは人によく見られ、同じ人の体内で感染が長く続くことがある。この長さが「安定」のイメージになった。"
    ]
  },
  "SENS_03": {
    "en": [
      "An absent scent reveals how richly we sensed it before.",
      "After SARS-CoV-2 infection, familiar smells or tastes may fade or change."
    ],
    "de": [
      "Ein fehlender Duft lässt ahnen, wie reich die Wahrnehmung vorher war.",
      "Nach einer SARS-CoV-2-Infektion können vertraute Gerüche oder Geschmäcker schwächer oder anders erscheinen."
    ],
    "fr": [
      "Un parfum disparu révèle la richesse d’une sensation passée inaperçue.",
      "Après une infection par le SARS-CoV-2, des odeurs ou des goûts familiers peuvent s’atténuer ou changer."
    ],
    "ja": [
      "匂いや味が消えた場所に、かつて意識しなかった感覚の豊かさが浮かぶ。",
      "SARS-CoV-2への感染後、慣れた匂いや味が弱くなったり、違って感じられたりすることがある。"
    ]
  },
  "BEAU_04": {
    "en": [
      "What harms a flower can look like a beautiful pattern to an observer.",
      "Some infected tulips develop irregular streaks of colour on their petals."
    ],
    "de": [
      "Was der Blume schadet, kann dem Betrachter als schönes Muster erscheinen.",
      "Bei manchen infizierten Tulpen entstehen unregelmäßige Farbstreifen auf den Blütenblättern."
    ],
    "fr": [
      "Ce qui abîme une fleur peut sembler un motif fascinant à qui la regarde.",
      "Certaines tulipes infectées présentent des stries de couleur irrégulières sur leurs pétales."
    ],
    "ja": [
      "花にとっての傷みが、見る人には美しい模様に映る。",
      "感染したチューリップの一部では、花びらに不規則な色の筋が現れる。"
    ]
  },
  "EXPR_05": {
    "en": [
      "A shift in the signal a plant sends can change who comes to it.",
      "In a tomato study, infection changed the plants’ scent compounds and the plants bumblebees preferred."
    ],
    "de": [
      "Ein verändertes Signal kann andere Besucher anziehen.",
      "In einem Versuch mit Tomaten veränderten sich nach der Infektion die Duftstoffe der Pflanzen und die Vorlieben der Hummeln."
    ],
    "fr": [
      "Un signal différent peut changer les rencontres d’une plante.",
      "Dans une étude sur la tomate, l’infection a modifié les composés odorants des plantes et les préférences des bourdons."
    ],
    "ja": [
      "外へ送るしるしが変わると、それに応じる相手との関係も変わる。",
      "トマトの実験では、感染後に植物の香りの成分が変わり、マルハナバチが好む植物も変わった。"
    ]
  },
  "LOVE_06": {
    "en": [
      "The distance between two people closes. I think of wanting to be beside someone.",
      "Epstein–Barr virus passes between people mainly through saliva."
    ],
    "de": [
      "Der Abstand zwischen zwei Menschen wird kleiner. Darin liegt der Wunsch nach Nähe.",
      "Das Epstein-Barr-Virus wird vor allem durch Speichel übertragen."
    ],
    "fr": [
      "La distance se réduit. J’y retrouve le désir d’être auprès de quelqu’un.",
      "Le virus d’Epstein-Barr se transmet principalement par la salive."
    ],
    "ja": [
      "距離が縮まる瞬間に、誰かのそばにいたいという心を重ねる。",
      "エプスタイン・バーウイルスは主に唾液を介して人から人へ伝わる。"
    ]
  },
  "RECOG_07": {
    "en": [
      "Between a mark on the skin and another person’s gaze lies a wish to be accepted.",
      "Some types of human papillomavirus cause visible skin warts."
    ],
    "de": [
      "Zwischen einem Zeichen auf der Haut und dem Blick anderer liegt der Wunsch nach Anerkennung.",
      "Einige Typen humaner Papillomviren verursachen sichtbare Hautwarzen."
    ],
    "fr": [
      "Entre une trace sur la peau et le regard d’autrui se dessine le désir d’être accepté.",
      "Certains types de papillomavirus humains provoquent des verrues visibles sur la peau."
    ],
    "ja": [
      "肌に現れる跡とそれを見るまなざしの間に、受け入れられたい気持ちを思う。",
      "ヒトパピローマウイルスの一部の型は皮膚に目に見えるいぼを生じさせる。"
    ]
  },
  "ACHV_08": {
    "en": [
      "Together, living things endure conditions that one alone could not.",
      "In a study of a plant–fungus partnership, a virus carried by the fungus helped the plant tolerate high temperatures."
    ],
    "de": [
      "Gemeinsam ertragen Lebewesen Bedingungen, denen eines allein kaum standhielte.",
      "In einer Studie zu einer Pflanzen-Pilz-Symbiose trug ein Virus des Pilzes zur Hitzetoleranz der Pflanze bei."
    ],
    "fr": [
      "Ensemble, des êtres vivants supportent ce que l’un d’eux ne pourrait endurer seul.",
      "Dans une étude sur une symbiose entre plante et champignon, un virus du champignon a aidé la plante à supporter la chaleur."
    ],
    "ja": [
      "ひとりでは耐えにくい環境を、別の存在との協力で乗り越える。",
      "植物と菌類の共生を調べた研究で、菌類が持つウイルスが植物の耐熱性に寄与した。"
    ]
  },
  "FREE_09": {
    "en": [
      "As one being’s hold weakens, another gains room to live.",
      "In some strains of the chestnut blight fungus, infection reduces the fungus’s ability to cause disease."
    ],
    "de": [
      "Verliert ein Wesen an Macht, gewinnt ein anderes Raum zum Leben.",
      "Bei manchen Stämmen des Kastanienrindenkrebs-Erregers schwächt die Virusinfektion die Fähigkeit, Krankheiten auszulösen."
    ],
    "fr": [
      "Quand l’emprise de l’un diminue, l’autre retrouve un espace où vivre.",
      "Chez certaines souches du champignon responsable du chancre du châtaignier, l’infection réduit sa capacité à provoquer la maladie."
    ],
    "ja": [
      "ある存在の力が弱まると、別の存在が生きる余地が生まれる。",
      "クリ胴枯病菌の一部の株では、このウイルスへの感染によって病原性が弱まる。"
    ]
  },
  "BELONG_10": {
    "en": [
      "A close bond may protect one being while constraining another.",
      "In some parasitoid wasps, an ancient virus-derived system contributes to the survival of their offspring."
    ],
    "de": [
      "Eine enge Bindung kann ein Wesen schützen und ein anderes einschränken.",
      "Bei einigen parasitoiden Wespen trägt ein System viralen Ursprungs zum Überleben der Nachkommen bei."
    ],
    "fr": [
      "Un lien étroit peut protéger un être tout en limitant un autre.",
      "Chez certaines guêpes parasitoïdes, un ancien système d’origine virale contribue à la survie de la descendance."
    ],
    "ja": [
      "強い結びつきは、ある存在を守ると同時に、別の存在を縛ることもある。",
      "一部の寄生バチでは、古いウイルスに由来する仕組みが子の生存に寄与している。"
    ]
  },
  "POSS_11": {
    "en": [
      "One being keeps a place, and a trace of itself, inside another.",
      "Human cytomegalovirus can remain latent for a long time and may reactivate."
    ],
    "de": [
      "Ein Wesen bewahrt seinen Platz und seine Spur im Inneren eines anderen.",
      "Das humane Cytomegalievirus kann lange latent bleiben und später wieder aktiv werden."
    ],
    "fr": [
      "Un être conserve sa place et sa trace au cœur d’un autre.",
      "Le cytomégalovirus humain peut rester latent longtemps et se réactiver."
    ],
    "ja": [
      "別の存在の内側にとどまり、自らの居場所と痕跡を保ち続ける。",
      "ヒトサイトメガロウイルスは体内で長く潜伏し、再活性化することがある。"
    ]
  },
  "CTRL_12": {
    "en": [
      "A change of state suggests an unseen force guiding the current.",
      "Phage lambda can remain latent in bacteria or multiply and cause the bacterial cell to burst."
    ],
    "de": [
      "Ein Zustandswechsel lässt eine unsichtbare Kraft erahnen, die den Strom lenkt.",
      "Der Lambda-Phage kann in Bakterien latent bleiben oder sich vermehren, bis die Bakterienzelle platzt."
    ],
    "fr": [
      "Un changement d’état suggère une force invisible qui oriente le courant.",
      "Le phage lambda peut rester latent dans une bactérie ou se multiplier et provoquer l’éclatement de la cellule."
    ],
    "ja": [
      "状態が切り替わる仕組みに、見えない力が流れを操る場面を思う。",
      "ラムダファージは細菌内に潜伏することも、増殖して細菌の細胞を破裂させることもある。"
    ]
  },
  "KNOW_13": {
    "en": [
      "When familiar traces disappear, what does it mean to learn a relationship again?",
      "After measles, the range of antibodies recognising previously encountered pathogens may shrink."
    ],
    "de": [
      "Wenn vertraute Spuren verschwinden, was heißt es dann, eine Beziehung neu zu lernen?",
      "Nach Masern kann die Vielfalt der Antikörper gegen bereits bekannte Erreger abnehmen."
    ],
    "fr": [
      "Quand des traces familières s’effacent, que signifie réapprendre une relation ?",
      "Après la rougeole, la diversité des anticorps reconnaissant des agents pathogènes déjà rencontrés peut diminuer."
    ],
    "ja": [
      "積み重ねた跡が消えるとき、関係を学び直すとはどういうことだろう。",
      "麻疹の後、以前に出会った病原体を認識する抗体の多様性が減ることがある。"
    ]
  },
  "WELL_14": {
    "en": [
      "A balance regained through another being suggests how life is sustained in relationship.",
      "In experiments with germ-free or antibiotic-treated mice, infection restored gut structure and some immune functions."
    ],
    "de": [
      "Ein Gleichgewicht, das mit einem anderen Wesen zurückkehrt, zeigt, wie Beziehungen Leben tragen.",
      "In Versuchen mit keimfreien oder antibiotisch behandelten Mäusen erholten sich nach der Infektion die Darmstruktur und bestimmte Immunfunktionen."
    ],
    "fr": [
      "Un équilibre retrouvé grâce à un autre être évoque la vie que soutiennent nos relations.",
      "Chez des souris sans microbiote ou traitées par antibiotiques, l’infection a restauré la structure intestinale et certaines fonctions immunitaires."
    ],
    "ja": [
      "別の存在を通じて均衡が戻る姿に、関係の中で保たれる生命力を見る。",
      "無菌マウスや抗菌薬を投与したマウスの実験では、感染後に腸の構造と一部の免疫機能が回復した。"
    ]
  },
  "PEACE_15": {
    "en": [
      "Defence and coexistence together hold a shifting balance.",
      "Some crAss-like phages coexist with their bacterial hosts in the gut for long periods."
    ],
    "de": [
      "Abwehr und Zusammenleben halten gemeinsam ein bewegliches Gleichgewicht.",
      "Einige crAss-ähnliche Phagen leben lange mit ihren Wirtsbakterien im Darm zusammen."
    ],
    "fr": [
      "Défense et coexistence entretiennent ensemble un équilibre mouvant.",
      "Certains phages apparentés aux crAssphages coexistent longtemps avec leurs bactéries hôtes dans l’intestin."
    ],
    "ja": [
      "防御と共存がともに持続する均衡をつくる。",
      "crAssphageの仲間には、腸内で宿主細菌と長く共存するものがある。"
    ]
  },
  "EXPL_16": {
    "en": [
      "A creature leaves familiar ground, drawn towards an unknown direction.",
      "Some caterpillars infected with baculoviruses respond differently to light or move to higher places."
    ],
    "de": [
      "Ein Lebewesen verlässt vertrauten Boden und wird in eine unbekannte Richtung gezogen.",
      "Manche mit Baculoviren infizierte Raupen reagieren anders auf Licht oder wandern an höher gelegene Orte."
    ],
    "fr": [
      "Un être quitte un terrain familier, attiré vers une direction inconnue.",
      "Certaines chenilles infectées par des baculovirus réagissent autrement à la lumière ou gagnent des endroits plus élevés."
    ],
    "ja": [
      "外の刺激に導かれて慣れた場所を離れ、未知の方向へ向かう。",
      "バキュロウイルスに感染した幼虫の一部は、光への反応が変わったり、高い場所へ移動したりする。"
    ]
  }
};
  async function viruses(weights,lang,leader) {
    const root=byId('endViruses'),blend=byId('virusBlend'),notes=byId('virusNotes'),status=byId('virusStatus');
    if(!weights||!Object.values(weights).some(v=>Number(v)>0)){root.hidden=true;return;}
    root.hidden=false;blend.hidden=true;status.hidden=true;notes.replaceChildren();blend.replaceChildren();
    byId('virusTitle').textContent=copy[lang].virus;
    try{
      if(!atlas){
        const response=await fetch('workshop/virus/virus_atlas.json?v=teal2');
        if(!response.ok)throw Error('atlas unavailable');
        atlas=(await response.json()).images;
      }
      const selected=atlas.map(v=>({v,weight:Number(weights[v.score_key])||0}))
        .sort((a,b)=>b.weight-a.weight||Number(b.v.score_key===leader)-Number(a.v.score_key===leader)||a.v.no-b.v.no).slice(0,2);
      blend.hidden=!selected.length;
      for(const {v,weight} of selected){
        const title=lang==='ko'?v.virus:(v.scientific_name||v.virus).replace(/ 계열/g,'');
        const im=element('img');im.alt=title;im.style.opacity='0.5';
        const folder='workshop/virus/images/';
        const paths=new Set();
        if(/^\/workshop\/virus\/images\/[\w.-]+$/.test(v.local_image))paths.add(v.local_image.slice(1));
        for(const name of ['desire_virus'+v.no,'desire'+String(v.no).padStart(2,'0')]){
          for(const ext of ['png','jpg','webp','jpeg'])paths.add(folder+name+'.'+ext);
        }
        const candidates=paths.values();
        function nextImage(){
          const next=candidates.next();
          if(!next.done){im.src=next.value;return;}
          im.hidden=true;status.textContent=title+' · '+copy[lang].unavailable;status.hidden=false;
        }
        im.addEventListener('error',nextImage);
        nextImage();
        blend.append(im);
        const details=element('details'),label=element('summary');
        label.append(element('span',title),element('small',(weight*100).toFixed(1)+'%'));
        details.append(label);
        const [art,science]=translatedNotes[v.score_key]?.[lang]||[v.interpretation,v.science];
        for(const [heading,body] of [[copy[lang].art,art],[copy[lang].science,science]])if(body){
          details.append(element('h3',heading));const p=element('p',body);p.lang=lang;details.append(p);
        }
        notes.append(details);
      }
    }catch{
      status.hidden=false;const retry=element('button',copy[lang].retry);retry.type='button';retry.className='text-button';
      retry.onclick=()=>viruses(weights,lang,leader);status.replaceChildren(document.createTextNode(copy[lang].missing+' '),retry);
    }
  }
  window.WishEnding={copy,reflection,texture,portrait,viruses,artUnavailable};
})();
