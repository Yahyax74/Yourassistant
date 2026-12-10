/* Quick finding entry (3.6.0): instant item search, free-text -> item
   suggestions (nothing saved without explicit confirmation), and a
   rational within-section ordering. Offline, no data changes: selections
   still go through cpTap / qa[P_itemid] exactly as before. */
(function(){
"use strict";
function norm(s){
  return String(s==null?"":s).toLowerCase()
    .replace(/[ً-ٰٟ]/g,"").replace(/ـ/g,"").replace(/[،؛؟]/g," ")
    .replace(/[إأآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
    .replace(/[٠-٩]/g,function(c){return "٠١٢٣٤٥٦٧٨٩".indexOf(c)})
    .replace(/[^a-z0-9\u0600-\u06ff]+/g," ").replace(/\s+/g," ").trim();
}
var STOP={the:1,a:1,an:1,of:1,or:1,and:1,in:1,on:1,with:1,to:1,for:1,at:1,by:1,is:1,are:1,was:1,has:1,have:1,had:1,في:1,من:1,الى:1,علي:1,مع:1,عند:1,بعد:1,قبل:1,هو:1,هي:1,ان:1,ما:1,لم:1,لن:1,كان:1,يكون:1,عنده:1,عندها:1,لديه:1,لديها:1,يشكو:1,تشتكي:1,يعاني:1,تعاني:1,المريض:1,المريضه:1,patient:1,presents:1,complains:1,reports:1,history:1};
/* Concept dictionary: [item-side keywords (EN, matched against label+phrase),
   search/free-text terms (EN abbreviations + Arabic clinical synonyms)].
   A term beginning with "!" is an inherently negated form (e.g. "لا يخف")
   that affirms an item whose label is itself negative. */
var CONCEPTS=[
[["sweating","sweat","diaphor"],["sweating","sweat","diaphoretic","تعرق","عرق","يعرق","تعرق شديد"]],
[["short of breath","shortness of breath","breathless","dyspnoea","dyspnea"],["sob","shortness of breath","breathless","dyspnea","dyspnoea","ضيق نفس","ضيق تنفس","كتمه","كتمة نفس","نهجان","يتنفس بصعوبه"]],
[["breathless lying","orthopnoea","orthopnea","lying flat"],["orthopnea","orthopnoea","pnd","ضيق عند الاستلقاء","ينام علي مخدات","مخدات","يصحي من النوم مخنوق"]],
[["nausea"],["nausea","nauseous","غثيان","لوعه","نفسه غامه"]],
[["vomit"],["vomiting","vomit","emesis","قيء","ترجيع","استفراغ","يرجع","تقيؤ"]],
[["fever","febrile","temperature"],["fever","febrile","حمي","سخونيه","حراره","ارتفاع حراره","سخن"]],
[["chills","rigor","shivering"],["chills","rigors","shivering","قشعريره","رعشه برد","برديه"]],
[["cough"],["cough","coughing","كحه","سعال","يكح"]],
[["sputum","phlegm"],["sputum","phlegm","بلغم","نخامه"]],
[["coughing blood","haemoptysis","hemoptysis"],["haemoptysis","hemoptysis","دم مع الكحه","نفث دم","يكح دم"]],
[["pressure","tight","squeezing","crushing","-blood pressure"],["pressure","tight","heavy","crushing","squeezing","ضاغط","ثقل","عاصر","ضغط علي الصدر","كابس","خنقه صدر"]],
[["burning","-rash","-skin"],["burning","حارق","حرقه","حرقان","نار"]],
[["sharp","stabbing"],["sharp","stabbing","حاد","طاعن","واخز","سكين"]],
[["tearing","ripping"],["tearing","ripping","ممزق","تمزق","يشق"]],
[["dull","ache"],["dull","ache","الم خفيف مستمر","وجع خفيف"]],
[["central","behind sternum","retrosternal","-central line","-cyanosis"],["central","retrosternal","وسط الصدر","خلف عظمه الصدر","منتصف الصدر"]],
[["left arm"],["left arm","اليد اليسري","الذراع الايسر","ايده الشمال","كتفه الشمال"]],
[["right arm"],["right arm","اليد اليمني","الذراع الايمن","ايده اليمين"]],
[["both arms"],["both arms","اليدين","الذراعين"]],
[["jaw"],["jaw","فك","الفك"]],
[["to the back","between shoulder"],["to back","radiates to back","يمتد للظهر","لظهره","بين الكتفين"]],
[["exertion","effort"],["exertion","effort","exercise","مجهود","جهد","مع المشي","عند المشي","طلوع السلم"]],
[["eased by rest","relieved by rest"],["eased by rest","relieved by rest","يخف بالراحه","يتحسن بالراحه","يرتاح بالراحه"]],
[["rest"],["rest","راحه","يرتاح","عند الراحه"]],
[["nitrate","gtn"],["gtn","nitrate","nitroglycerin","نيتروجليسرين","حبه تحت اللسان","بخاخ تحت اللسان"]],
[["palpitation"],["palpitations","خفقان","دقات سريعه","قلبه يدق"]],
[["faint","syncope","collapse"],["fainted","syncope","collapse","اغماء","غمي عليه","دوخه شديده","وقع"]],
[["dizz","vertigo","lighthead"],["dizziness","dizzy","vertigo","دوخه","دوار","الدنيا بتلف"]],
[["headache"],["headache","صداع","الم راس","وجع راس"]],
[["diabetes","diabetic"],["dm","diabetes","diabetic","سكري","سكر","مرض السكر"]],
[["blood pressure","hypertension"],["htn","hypertension","high blood pressure","ضغط","ارتفاع ضغط","ضغط عالي"]],
[["smok"],["smoker","smoking","تدخين","مدخن","يدخن","سجاير"]],
[["cholesterol","lipid"],["cholesterol","lipids","كوليسترول","دهون الدم","دهون"]],
[["calf"],["calf","سمانه","بطن الساق","عضله الساق"]],
[["ankle swelling","leg swelling"],["ankle swelling","leg swelling","تورم رجلين","تورم قدمين","تورم كاحل"]],
[["swelling","oedema","edema","swollen"],["swelling","swollen","edema","oedema","تورم","انتفاخ","ورم","متورم"]],
[["weight loss","lost weight"],["weight loss","lost weight","نقص وزن","نحف","خس","فقدان وزن"]],
[["weight gain"],["weight gain","زياده وزن","سمن"]],
[["appetite"],["appetite","شهيه","اكل قليل","ما ياكل"]],
[["diarrhoea","diarrhea","loose stool"],["diarrhea","diarrhoea","loose stool","اسهال","براز سايب"]],
[["constipation"],["constipation","امساك","ما يخرج"]],
[["blood in stool","rectal bleeding","melaena","melena"],["rectal bleeding","blood in stool","melaena","دم في البراز","نزيف شرجي","براز اسود"]],
[["back pain"],["back pain","الم ظهر","وجع ظهر"]],
[["joint"],["joint pain","arthralgia","الم مفاصل","وجع مفاصل","مفصل"]],
[["stiffness","stiff"],["stiffness","stiff","تيبس","متيبس","خشونه"]],
[["weakness","weak"],["weakness","weak","ضعف","وهن","ما يقدر يحرك"]],
[["numb","tingling","paraesthesia"],["numbness","tingling","pins and needles","تنميل","خدر","وخز"]],
[["rash"],["rash","طفح","حبوب جلد","احمرار جلد"]],
[["itch"],["itch","itching","حكه","هرش"]],
[["jaundice","yellow"],["jaundice","yellow eyes","اصفرار","يرقان","عينه صفرا"]],
[["urine","urinary"],["urine","urinary","بول","تبول"]],
[["burning urine","dysuria","painful urination"],["dysuria","burning urine","حرقان بول","حرقان عند التبول"]],
[["frequen"],["frequency","تكرار تبول","يدخل الحمام كثير"]],
[["nocturia","night urine"],["nocturia","تبول ليلي","يقوم بالليل للحمام"]],
[["blood in urine","haematuria","hematuria"],["haematuria","hematuria","دم في البول","بول دموي"]],
[["vision","visual","sight"],["vision","visual","نظر","رويه","يشوف"]],
[["confusion","confused"],["confusion","confused","تشوش","ارتباك","مش مركز","تايه"]],
[["seizure","convulsion","fit"],["seizure","convulsion","تشنج","صرع","نوبه تشنج"]],
[["tremor","shaking"],["tremor","shaking","رعشه","يرتعش"]],
[["severe"],["severe","شديد","قوي جدا"]],
[["mild"],["mild","خفيف"]],
[["sudden","abrupt"],["sudden","suddenly","abrupt","مفاجي","فجاه","علي طول"]],
[["gradual"],["gradual","gradually","تدريجي","شويه شويه"]],
[["constant","continuous"],["constant","continuous","مستمر","ثابت","ما يروح"]],
[["comes and goes","intermittent","episodic"],["intermittent","comes and goes","متقطع","يروح ويجي","نوبات"]],
[["night","nocturnal"],["night","nocturnal","ليل","بالليل","يصحيه من النوم"]],
[["morning"],["morning","صباح","الصبح"]],
[["heartburn","acid"],["heartburn","acid reflux","حموضه","حرقه معده","ارتجاع"]],
[["swallow","dysphagia"],["dysphagia","swallowing","بلع","صعوبه بلع","يشرق"]],
[["voice","hoarse"],["hoarse","voice change","بحه","صوته متغير"]],
[["ear"],["ear pain","الم اذن","وجع ودن"]],
[["eye"],["eye","عين","عيون"]],
[["nose","nasal"],["nasal","انف","مناخير"]],
[["sore throat","throat pain"],["sore throat","الم حلق","وجع زور","احتقان"]],
[["neck"],["neck","رقبه","عنق"]],
[["shoulder"],["shoulder","كتف"]],
[["knee"],["knee","ركبه"]],
[["ankle"],["ankle","كاحل"]],
[["hip"],["hip","ورك","حوض"]],
[["wrist"],["wrist","رسغ","معصم"]],
[["finger","hand"],["hand","finger","يد","اصبع","صابع"]],
[["foot","toe"],["foot","toe","قدم","رجل","اصبع القدم"]],
[["leg"],["leg","ساق","رجل"]],
[["fall","fell"],["fall","fell","وقع","سقط","طاح"]],
[["trauma","injury","accident"],["trauma","injury","accident","اصابه","حادث","خبطه"]],
[["bleeding","haemorrhage","hemorrhage"],["bleeding","hemorrhage","نزيف","ينزف","دم"]],
[["bruis"],["bruise","bruising","كدمه","كدمات"]],
[["lump","mass"],["lump","mass","كتله","ورم محسوس","حبه"]],
[["ulcer","sore"],["ulcer","قرحه","جرح ما يلتيم"]],
[["discharge"],["discharge","افرازات","صديد"]],
[["pregnan"],["pregnant","pregnancy","حامل","حمل"]],
[["period","menstrual"],["period","menstrual","دوره","حيض"]],
[["vaginal"],["vaginal","مهبلي","افرازات مهبليه"]],
[["testicular","scrotal"],["testicular","scrotal","خصيه","كيس الصفن"]],
[["alcohol"],["alcohol","كحول","خمر","يشرب"]],
[["drug","cocaine","opioid"],["drugs","cocaine","مخدرات","حشيش","كوكايين"]],
[["allergy","allergic"],["allergy","allergic","حساسيه"]],
[["asthma"],["asthma","ربو","حساسيه صدر"]],
[["cancer","malignancy"],["cancer","malignancy","سرطان","ورم خبيث"]],
[["surgery","operation","postoperative"],["surgery","operation","عمليه","جراحه","بعد العمليه"]],
[["travel"],["travel","سفر","سافر"]],
[["contact","exposure"],["contact","exposure","مخالط","تعرض"]],
[["family history"],["family history","تاريخ عائلي","في العيله"]],
[["sleep","insomnia"],["sleep","insomnia","نوم","ارق","ما ينام"]],
[["mood","depress","anxiety"],["depression","anxiety","اكتئاب","قلق","مزاج"]],
[["memory","forget"],["memory","forgetful","ذاكره","نسيان","ينسي"]],
[["speech","speaking"],["speech","كلام","نطق","يتكلم بصعوبه"]],
[["walking","gait"],["walking","gait","مشي","يمشي"]],
[["appetite loss","anorexia"],["anorexia","loss of appetite","فقدان شهيه","ما له نفس للاكل"]],
[["thirst","polydipsia"],["thirst","polydipsia","عطش","يعطش كثير"]],
[["polyuria","passing lots of urine"],["polyuria","تبول كثير","بول كثير"]],
[["constipation"],["constipation","امساك"]],
[["incontinence","leaking urine"],["incontinence","سلس","تسرب بول","ما يمسك البول"]],
[["retention","cannot pass urine"],["retention","احتباس بول","ما يقدر يتبول"]],
[["erectile"],["erectile","انتصاب","ضعف جنسي"]],
[["hair loss","alopecia"],["hair loss","تساقط شعر","شعر يطيح"]],
[["dry mouth"],["dry mouth","جفاف فم","فمه ناشف"]],
[["mouth ulcer"],["mouth ulcer","قرح فم","تقرحات فم"]],
[["gum"],["gum","لثه"]],
[["tooth","dental"],["toothache","dental","الم اسنان","وجع ضرس"]],
[["snoring","apnoea","apnea"],["snoring","sleep apnea","شخير","انقطاع نفس بالنوم"]],
[["wheeze","wheezing"],["wheeze","wheezing","صفير","ازيز","صدره يصفر"]],
[["stridor"],["stridor","صرير"]],
[["cyanosis","blue lips"],["cyanosis","blue lips","ازرقاق","شفايف زرقا"]],
[["pallor","pale"],["pallor","pale","شحوب","وجهه اصفر شاحب"]],
[["clubbing"],["clubbing","تعجر اصابع"]],
[["lymph","glands"],["lymph nodes","glands","غدد","عقد لمفاويه"]],
[["thyroid"],["thyroid","غده درقيه"]],
[["murmur"],["murmur","لغط قلب","صوت قلب"]],
[["crackles","crepitations"],["crackles","crepitations","خرخره","اصوات صدر"]],
[["tenderness","tender"],["tenderness","tender","الم عند اللمس","يوجع لما نضغط"]],
[["guarding","rigidity"],["guarding","rigidity","شد عضلي بطن","بطن مشدود"]],
[["distension","bloating"],["distension","bloating","انتفاخ بطن","بطنه منفوخ"]],
[["bowel habit","stool"],["bowel habit","stool","براز","اخراج"]],
[["black stool","tarry"],["black stool","tarry stool","براز اسود","براز قطراني"]],
[["fresh blood"],["fresh blood","دم احمر","دم طازج"]],
[["mucus"],["mucus","مخاط"]],
[["pus"],["pus","صديد"]],
[["foul","offensive smell"],["foul smell","ريحه وحشه","رائحه كريهه"]],
[["hot","warm to touch"],["hot joint","warm","ساخن","حار عند اللمس"]],
[["red","erythema"],["redness","erythema","احمرار","احمر"]],
[["cold","perishing"],["cold leg","cold limb","بارد","بروده طرف"]],
[["pulse","pulseless","no pulse"],["pulse","pulseless","نبض","ما فيه نبض"]],
[["blood pressure low","hypotension"],["hypotension","low bp","ضغط منخفض","ضغطه واطي"]],
[["tachycard","fast pulse"],["tachycardia","fast pulse","نبض سريع","دقات سريعه"]],
[["oxygen","spo2","saturation"],["spo2","oxygen saturation","اكسجين","تشبع"]],
[["ecg","st elevation","st depression"],["ecg","st elevation","تخطيط قلب","رسم قلب"]],
[["troponin"],["troponin","تروبونين","انزيمات قلب"]],
[["glucose","sugar level","hypoglycaemia","hypoglycemia"],["glucose","blood sugar","hypoglycemia","سكر الدم","هبوط سكر"]],
[["ketone"],["ketones","كيتون"]],
[["creatinine","kidney function"],["creatinine","كرياتينين","وظائف كلي"]],
[["sodium","potassium","electrolyte"],["sodium","potassium","صوديوم","بوتاسيوم","املاح"]],
[["calcium"],["calcium","كالسيوم"]],
[["anaemia","anemia","haemoglobin","hemoglobin"],["anemia","anaemia","haemoglobin","انيميا","فقر دم","هيموجلوبين"]],
[["platelet"],["platelets","صفايح"]],
[["liver","lft"],["liver function","lft","وظائف كبد","كبد"]],
[["not eased","not relieved","unrelieved"],["!لا يخف","!ما يخف","!لا يتحسن","!not relieved","!unrelieved","!does not ease"]],
[["still in pain","ongoing pain","pain now"],["still in pain","ongoing","لسا الالم موجود","الالم مستمر الان","ما زال الالم"]],
[["sense of doom"],["sense of doom","احساس بالموت","خوف شديد"]],
[["worst ever"],["worst ever","اسوا الم","اشد الم في حياته"]]
];
var NEG=["لا يوجد","لا توجد","بدون","من غير","ما فيه","مافيه","ليس هناك","ينفي","تنفي","نفي","لا","لم","ما","غير","no","not","without","denies","denied","absent","never","none of","free of"];
function canonAr(s){
  return norm(s).split(" ").map(function(w){
    if(!/[\u0600-\u06ff]/.test(w))return w;
    var v=w;
    if(v.length>=3&&v[0]==="و"&&(v.length>3||v==="ولا"))v=v.slice(1);
    if(v.length>4&&v.slice(0,3)==="بال")v=v.slice(3);
    else if(v.length>4&&v.slice(0,3)==="لل")v=v.slice(2);
    else if(v.length>3&&v.slice(0,2)==="ال")v=v.slice(2);
    return v;
  }).join(" ");
}
function itemTerms(x){
  if(x._qinT)return x._qinT;
  var hay=norm((x.label||"")+" "+(x.phrase_pos||"")+" "+(x.group||""));
  var lab=" "+norm(x.label||"")+" ";
  var terms=[];
  CONCEPTS.forEach(function(c){
    var excl=c[0].filter(function(k){return k[0]==="-"}).some(function(k){return lab.indexOf(" "+norm(k.slice(1))+" ")>-1||lab.indexOf(norm(k.slice(1)))>-1});
    if(excl)return;
    var hit=c[0].filter(function(k){return k[0]!=="-"}).some(function(k){
      var kk=norm(k);return lab.indexOf(kk)>-1;
    });
    if(hit)c[1].forEach(function(t){terms.push(canonAr(t.replace(/^!/,"")))});
  });
  x._qinT={hay:hay,terms:terms};
  return x._qinT;
}
function toks(s){return norm(s).split(" ").filter(function(t){return t&&!STOP[t]})}
function search(items,q){
  q=norm(q); if(!q)return items.slice();
  var qc=canonAr(q);
  var qt=q.split(" ").filter(Boolean);
  var out=[];
  items.forEach(function(x,idx){
    if(x.dep||x.hid)return;
    var T=itemTerms(x), score=0;
    qt.forEach(function(t){
      if(T.hay.split(" ").some(function(w){return w.indexOf(t)===0}))score+=3;
      else if(T.hay.indexOf(t)>-1)score+=2;
      else if(T.terms.some(function(term){return term===canonAr(t)||term.split(" ").some(function(w){return w.indexOf(canonAr(t))===0})}))score+=3;
      else if(T.terms.some(function(term){return term.indexOf(t)>-1}))score+=1;
    });
    /* whole-phrase synonym (Arabic multiword / abbreviation) */
    if(T.terms.indexOf(qc)>-1)score+=6;
    if(score>=qt.length*2)out.push({x:x,score:score,idx:idx});
  });
  out.sort(function(a,b){return b.score-a.score||a.idx-b.idx});
  return out.map(function(o){return o.x});
}
function clauses(text){
  return String(text||"").split(/[،,؛;.\n]+|\bbut\b|لكن|غير ان|الا ان/i).map(function(s){return s.trim()}).filter(Boolean);
}
function negatedAt(clause,pos){
  var before=norm(clause.slice(0,pos));
  var best=-1;
  NEG.forEach(function(n){
    var nn=canonAr(n), i=before.lastIndexOf(nn);
    if(i>-1&&(i===0||before[i-1]===" ")&&(i+nn.length===before.length||before[i+nn.length]===" "))best=Math.max(best,i);
  });
  if(best<0)return false;
  /* negation scope ends at a positive conjunction after it */
  var tail=before.slice(best);
  if(/ (و|and|with|مع) /.test(tail)&&tail.split(" ").length>4)return false;
  return true;
}
var NUMW={"واحد":1,"واحده":1,"اثنين":2,"اثنتين":2,"ساعتين":2,"يومين":2,"ثلاث":3,"ثلاثه":3,"اربع":4,"اربعه":4,"خمس":5,"خمسه":5,"ست":6,"سته":6,"سبع":7,"سبعه":7,"ثمان":8,"ثمانيه":8,"تسع":9,"تسعه":9,"عشر":10,"عشره":10,"one":1,"two":2,"three":3,"four":4,"five":5,"six":6,"seven":7,"eight":8,"nine":9,"ten":10,"نصف":0.5,"half":0.5};
function parseDuration(text){
  var t=norm(text), m;
  var units=[["minutes","دقيقه|دقائق|دقايق|minutes|minute|mins|min"],["hours","ساعه|ساعات|ساعتين|hours|hour|hrs|hr"],["days","يوم|ايام|يومين|days|day"],["weeks","اسبوع|اسابيع|اسبوعين|weeks|week"],["months","شهر|اشهر|شهرين|months|month"],["years","سنه|سنوات|سنتين|years|year"]];
  for(var u=0;u<units.length;u++){
    var re=new RegExp("(\\d+(?:\\.\\d+)?)\\s*(?:"+units[u][1]+")\\b");
    m=t.match(re); if(m)return{value:parseFloat(m[1]),unit:units[u][0],raw:m[0]};
    var keys=Object.keys(NUMW);
    for(var k=0;k<keys.length;k++){
      var re2=new RegExp("(?:^| )"+keys[k]+"\\s+(?:"+units[u][1]+")(?: |$)");
      if(re2.test(t))return{value:NUMW[keys[k]],unit:units[u][0],raw:keys[k]+" "+units[u][0]};
    }
    if(units[u][0]==="hours"&&/(^| )ساعتين( |$)/.test(t))return{value:2,unit:"hours",raw:"ساعتين"};
    if(units[u][0]==="days"&&/(^| )يومين( |$)/.test(t))return{value:2,unit:"days",raw:"يومين"};
    if(units[u][0]==="weeks"&&/(^| )اسبوعين( |$)/.test(t))return{value:2,unit:"weeks",raw:"اسبوعين"};
    if(units[u][0]==="months"&&/(^| )شهرين( |$)/.test(t))return{value:2,unit:"months",raw:"شهرين"};
  }
  for(var u2=0;u2<units.length;u2++){
    var re3=new RegExp("(?:منذ|من|last|past)\\s+(?:"+units[u2][1]+")(?: |$)");
    if(re3.test(t))return{value:1,unit:units[u2][0],raw:"1 "+units[u2][0]};
  }
  return null;
}
function parseFree(text,items,ccName){
  var cls=clauses(text), best={}, matchedSpans=[];
  var cand=[];
  /* the complaint's own name is context, not a finding: حمى inside Fever,
     ضيق نفس inside Shortness of breath, صداع inside Headache */
  var ccTerms={};
  if(ccName){var ccl=" "+norm(ccName)+" ";
    CONCEPTS.forEach(function(c){
      if(c[0].filter(function(k){return k[0]!=="-"}).some(function(k){return ccl.indexOf(norm(k))>-1}))
        c[1].forEach(function(t){ccTerms[canonAr(t.replace(/^!/,""))]=1});
    });}
  cls.forEach(function(cl){
    var ncl=canonAr(cl);
    items.forEach(function(x){
      if(x.dep||x.hid||x.gn||x.normal||x.hs)return;
      var T=itemTerms(x), score=0, hitTerm="";
      T.terms.forEach(function(term){
        if(term.length<2)return;
        var i=(" "+ncl+" ").indexOf(" "+term+" ");
        if(i<0&&term.length>3)i=ncl.indexOf(term);
        if(i>-1){var s=4+Math.min(4,term.split(" ").length);if(s>score){score=s;hitTerm=term}}
      });
      /* label/phrase token overlap (English dictation) */
      var lt=toks((x.label||"")+" "+(x.phrase_pos||"")).filter(function(t){return t.length>2});
      var ct=toks(cl), inter=lt.filter(function(t){return ct.indexOf(t)>-1});
      var uniq={};inter=inter.filter(function(t){return uniq[t]?false:(uniq[t]=1)});
      if(uniq && inter.length>=2&&inter.length>=Math.min(3,lt.length)){var s2=3+inter.length;if(s2>score){score=s2;hitTerm=inter.join(" ")}}
      else if(inter.length===1&&inter[0].length>=6&&lt.length<=3){if(4>score){score=4;hitTerm=inter[0]}}
      if(score<4)return;
      var pos=ncl.indexOf(hitTerm.split(" ")[0]);
      var inherent=/^(not|no|none|never)\b/i.test(x.label||"")||/^!/.test(hitTerm);
      var neg=inherent?false:negatedAt(ncl,Math.max(0,pos));
      cand.push({x:x,id:x.id,label:x.label,group:x.group,score:score,term:hitTerm,polarity:neg?2:1,clause:cl});
      matchedSpans.push(hitTerm);
    });
  });
  /* a term matching many items in this complaint is generic here
     (e.g. حمى inside Fever): keep only the three most specific labels */
  var byTerm={};
  cand.forEach(function(c){(byTerm[c.term]=byTerm[c.term]||[]).push(c)});
  Object.keys(byTerm).forEach(function(t){
    var l=byTerm[t];
    var ids={};l=l.filter(function(c){return ids[c.id]?false:(ids[c.id]=1)});
    if(l.length>5){l.forEach(function(c){c.genericDrop=true})}
    else if(l.length>3){
      l.sort(function(a,b){return (a.label||"").length-(b.label||"").length||b.score-a.score});
      l.slice(3).forEach(function(c){c.genericDrop=true});
    }
  });
  cand.filter(function(c){return !c.genericDrop&&!ccTerms[c.term]}).forEach(function(c){
    var cur=best[c.id];
    if(!cur||c.score>cur.score)best[c.id]=c;
  });
  var out=Object.keys(best).map(function(k){return best[k]});
  /* single-choice sections: keep the strongest, mark rivals as conflicts */
  var byGroup={};
  out.forEach(function(o){if(o.x.type==="single"){(byGroup[o.group]=byGroup[o.group]||[]).push(o)}});
  Object.keys(byGroup).forEach(function(g){
    var l=byGroup[g].sort(function(a,b){return b.score-a.score});
    for(var i=1;i<l.length;i++)l[i].conflict=true;
  });
  var seenTerm={};
  out.slice().sort(function(a,b){return (a.x._part==="E"?1:0)-(b.x._part==="E"?1:0)||b.score-a.score}).forEach(function(o){
    var k=o.term+"|"+o.polarity;
    if(seenTerm[k]&&seenTerm[k].x._part!==o.x._part)o.dup=true;
    else if(!seenTerm[k])seenTerm[k]=o;
  });
  out.sort(function(a,b){return b.score-a.score||String(a.label).localeCompare(String(b.label))});
  out=out.slice(0,24);
  /* unmatched content words, shown to the user, never swallowed */
  var used={};
  matchedSpans.forEach(function(s){canonAr(s).split(" ").forEach(function(w){used[w]=1})});
  NEG.forEach(function(n){norm(n).split(" ").forEach(function(w){used[w]=1})});
  var dur=parseDuration(text);
  var unmatched=toks(canonAr(text)).filter(function(t){
    return !used[t]&&!/^\d+$/.test(t)&&!(t in NUMW)&&
      !/^(دقيقه|دقائق|ساعه|ساعات|ساعتين|يوم|ايام|يومين|اسبوع|شهر|سنه|minutes|hours|days|weeks|months|years|منذ|قبل|لها|له|صار|صارلها|صارله|since|for|ago|last|over|under|more|than|very|really|quite|جدا|كثير|قليل|شوي|شويه)$/.test(t);
  });
  var seen={};unmatched=unmatched.filter(function(t){return seen[t]?false:(seen[t]=1)});
  return{suggestions:out,duration:dur,unmatched:unmatched};
}
/* Rational ordering (Nasser): keep the logical section structure of taking
   a history; inside a section, essential items first (red-flag linked,
   key evidence for a critical diagnosis, tier-1), then the most
   discriminating for the DDx, then the authored order. Single-choice
   scales (onset/severity/duration options) keep authored order because
   the scale itself is the logic. Stable: computed from content only,
   never re-sorted live while tapping. */
function order(items,D){
  if(!D||items.length<3)return items;
  var singles=items.filter(function(x){return x.type==="single"}).length;
  if(singles>=Math.ceil(items.length*0.6))return items;
  if(items.some(function(x){return x.cl}))return items; /* authored clusters */
  var rf={},crit={},disc={},df={};
  (D.RF||[]).forEach(function(r){(function walk(w){if(!w)return;if(typeof w==="string"){rf[w]=1;return}if(Array.isArray(w))return w.forEach(walk);["any","all","not"].forEach(function(k){walk(w[k])})})(r.when)});
  (D.DX||[]).forEach(function(d){
    var seen={};
    (d.for||[]).concat(d.against||[]).forEach(function(f){if(!seen[f.id]){seen[f.id]=1;df[f.id]=(df[f.id]||0)+1}});
    (d.for||[]).forEach(function(f){
      if(d.critical)crit[f.id]=Math.max(crit[f.id]||0,f.w);
      disc[f.id]=Math.max(disc[f.id]||0,f.w);
    });
  });
  var N=Math.max(2,(D.DX||[]).length);
  function essential(x){
    var s=0;
    if(rf[x.id])s+=3;
    if((crit[x.id]||0)>=3)s+=2;else if((crit[x.id]||0)===2)s+=1;
    if(!x.tier||x.tier===1)s+=0.5;
    return s;
  }
  function discriminating(x){
    var w=disc[x.id]||0;if(!w)return 0;
    var idf=Math.log((N+1)/((df[x.id]||0)+0.5))/Math.log(N+1);
    return w*(0.65+0.35*idf);
  }
  var normal=items.filter(function(x){return x.normal});
  var gn=items.filter(function(x){return x.gn&&!x.normal});
  var rest=items.filter(function(x){return !x.normal&&!x.gn});
  var idx={};items.forEach(function(x,i){idx[x.id]=i});
  rest.sort(function(a,b){
    return essential(b)-essential(a)||discriminating(b)-discriminating(a)||idx[a.id]-idx[b.id];
  });
  return normal.concat(rest).concat(gn);
}
window.QIN={norm:norm,search:search,parseFree:parseFree,parseDuration:parseDuration,order:order,CONCEPTS:CONCEPTS};

/* ---------------- UI (browser only) ---------------- */
if(typeof document==="undefined")return;
/* The main app lives inside an IIFE in index.html, so A().CP2/A().draft/cpTap/...
   are NOT globals. Everything app-side is reached through the explicit
   window.QINAPP bridge the app publishes. (3.6.0 referenced the bare
   names: the bar and ordering rendered, but every input/click handler
   threw ReferenceError and quick entry was dead in the browser.) */
function A(){return window.QINAPP||{}}
function qinFail(where,e){
  if(window.console&&console.error)console.error("quick entry "+where,e);
  var box=document.getElementById(where==="suggest"?"qinsug":"qinresH")||document.getElementById("qinresE");
  if(box)box.innerHTML='<p class="hint">Quick entry hit an error — tap the findings below instead.</p>';
}
var Q={H:"",E:""}, FREE={text:"",res:null,checked:{}};
function escQ(s){return typeof A().esc==="function"?A().esc(s):String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function itemsFor(part){return part==="H"?A().CP2.H:A().CP2.E}
window.qinBar=function(part){
  if(!window.QINAPP)return '<p class="hint">Quick entry unavailable — tap the findings below.</p>';
  var ph=part==="H"?"Find a finding… ابحث: sweating / تعرق / SOB":"Find an exam finding… ابحث";
  var h='<div class="qinbar"><input type="search" data-qinsearch="'+part+'" value="'+escQ(Q[part])+'" placeholder="'+ph+'" autocomplete="off" aria-label="Find a finding">'+
    (Q[part]?'<button type="button" class="btn s mini" data-qinclear="'+part+'">Clear</button>':"")+'</div>'+
    '<div id="qinres'+part+'"></div>';
  if(part==="H"){
    var mic=(window.SpeechRecognition||window.webkitSpeechRecognition)?'<button type="button" class="btn s mini" data-qinmic="1" aria-label="Dictate">🎙 Dictate</button>':"";
    h+='<details class="qinfree"'+(FREE.text?" open":"")+'><summary>Type or dictate the findings — يُترجم لبنود للمراجعة</summary>'+
      '<textarea id="qintext" rows="2" placeholder="e.g. ألم صدري ضاغط من ساعتين يمتد لليد اليسرى مع تعرق، لا ضيق نفس">'+escQ(FREE.text)+'</textarea>'+
      '<div class="qinrow"><button type="button" class="btn s mini" data-qinsuggest="1">Suggest findings</button>'+mic+
      '<span class="small muted">Nothing is saved until you confirm.</span></div>'+
      '<div id="qinsug">'+(FREE.res?qinSugHTML():"")+'</div></details>';
  }
  return h;
};
function qinResults(part){
  var box=document.getElementById("qinres"+part);if(!box)return;
  var q=Q[part];
  var listEl=document.getElementById(part==="H"?"hist":"findings");
  if(!q){box.innerHTML="";if(listEl)listEl.classList.remove("qinfilter");return}
  var hits=search(itemsFor(part),q).filter(function(x){return !A().cpAgeHid(A().draft,x.id)&&(!(x.dep||x.hid)||(A().draft.qa||{})[A().cpq(x.id)])});
  box.innerHTML=hits.length?('<div class="lbl xl">'+hits.length+' matching</div><div class="blk" style="--r:2">'+hits.map(function(x){return A().cpChip(x).replace('chip sm','chip sm qinhit')}).join("")+'</div>')
    :'<p class="hint">No finding matches “'+escQ(q)+'” in this complaint.</p>';
}
window.qinAfterRender=function(part){qinResults(part)};
function qinSugHTML(){
  var r=FREE.res;if(!r)return"";
  if(!r.suggestions.length&&!r.duration)
    return '<p class="hint">No findings matched. Try other words, or tap the chips below.'+(r.unmatched.length?' Not matched: '+escQ(r.unmatched.join("، ")):"")+'</p>';
  var h='<div class="lbl xl">Review, then confirm — راجع ثم أكّد</div>';
  r.suggestions.forEach(function(s,i){
    var cur=(A().draft.qa||{})[A().cpq(s.id)]||0;
    var already=cur===s.polarity;
    h+='<label class="qinsugrow"><input type="checkbox" data-qinpick="'+i+'"'+(FREE.checked[i]&&!already?" checked":"")+(already?" disabled":"")+'>'+
      '<span class="pill '+(s.polarity===1?"":"neg")+'">'+(s.polarity===1?"Yes":"No")+'</span> '+
      '<b>'+escQ(s.label)+'</b> <small class="muted">'+escQ(s.group||"")+' · “'+escQ(s.term)+'”'+
      (s.conflict?' · alternative in same group — check only if this is the one':"")+(s.dup?' · same finding on exam — check if you found it there too':"")+(already?" · already set":"")+'</small></label>';
  });
  if(r.duration){
    h+='<label class="qinsugrow"><input type="checkbox" data-qindur="1"'+(FREE.checked.dur?" checked":"")+'>'+
      '<span class="pill">Duration</span> <b>'+r.duration.value+" "+escQ(r.duration.unit)+'</b> <small class="muted">sets the complaint duration</small></label>';
  }
  if(r.unmatched.length)h+='<p class="hint">Not matched (kept visible, not saved): '+escQ(r.unmatched.join("، "))+'</p>';
  h+='<div class="qinrow"><button type="button" class="btn s mini" data-qinapply="1">Confirm selected</button>'+
     '<button type="button" class="btn s mini" data-qinall="1">Select all</button>'+
     '<button type="button" class="btn s mini" data-qinnone="1">Select none</button></div>';
  return h;
}
function qinSuggest(){
  var ta=document.getElementById("qintext");if(!ta)return;
  FREE.text=ta.value;
  A().CP2.H.forEach(function(x){x._part='H'});A().CP2.E.forEach(function(x){x._part='E'});FREE.res=parseFree(FREE.text,A().CP2.H.concat(A().CP2.E),A().draft&&A().draft.cc);
  FREE.checked={};
  FREE.res.suggestions.forEach(function(s,i){FREE.checked[i]=!s.conflict&&!s.dup});
  FREE.checked.dur=!!FREE.res.duration;
  var box=document.getElementById("qinsug");if(box)box.innerHTML=qinSugHTML();
}
function qinSet(id,val){
  var cur=(A().draft.qa||{})[A().cpq(id)]||0;
  if(cur===val)return;
  if(typeof A().cpAuto==="function"&&A().cpAuto(A().draft,id))return;
  /* drive the real tap path so single/normal/ONEOF/gn rules all apply */
  var guard=0;
  while(((A().draft.qa||{})[A().cpq(id)]||0)!==val&&guard++<3)A().cpTap(id);
}
function qinApply(){
  if(!FREE.res)return;
  var n=0;
  FREE.res.suggestions.forEach(function(s,i){
    var cb=document.querySelector('[data-qinpick="'+i+'"]');
    if(cb&&cb.checked&&!cb.disabled){qinSet(s.id,s.polarity);n++}
  });
  var dc=document.querySelector("[data-qindur]");
  if(dc&&dc.checked&&FREE.res.duration){
    A().draft.dn=String(FREE.res.duration.value);
    A().draft.du=FREE.res.duration.unit.charAt(0).toUpperCase()+FREE.res.duration.unit.slice(1);
    if(typeof A().syncDur==="function")try{A().syncDur()}catch(e){}
    n++;
  }
  if(typeof A().toast==="function")A().toast(n?n+" finding(s) added":"Nothing selected");
  FREE.res=null;FREE.checked={};
  if(typeof A().cpHist==="function")A().cpHist();
  if(typeof A().cpExam==="function")A().cpExam();
  if(typeof A().cpRefresh==="function")A().cpRefresh();
}
function qinRestNegative(part,group){
  var items=itemsFor(part).filter(function(x){return x.group===group&&!x.gn&&!x.normal&&!x.dep&&!x.hid&&!A().cpAgeHid(A().draft,x.id)});
  var rf={};
  (A().CP2.RF||[]).forEach(function(r){(function walk(w){if(!w)return;if(typeof w==="string"){rf[w]=1;return}if(Array.isArray(w))return w.forEach(walk);["any","all","not"].forEach(function(k){walk(w[k])})})(r.when)});
  var plain=items.filter(function(x){return !rf[x.id]&&!(A().draft.qa||{})[A().cpq(x.id)]});
  var flagged=items.filter(function(x){return rf[x.id]&&!(A().draft.qa||{})[A().cpq(x.id)]});
  function apply(list){list.forEach(function(x){qinSet(x.id,2)});A().cpRefresh();if(typeof A().toast==="function")A().toast(list.length+" set to No")}
  if(flagged.length&&typeof A().cfm==="function"){
    A().cfm("Rest negative","Set "+plain.length+" remaining to No. "+flagged.length+" of them feed red flags — include those too?",
      function(){apply(plain.concat(flagged))},function(){apply(plain)});
  }else apply(plain);
}
document.addEventListener("input",function(e){try{qinInput(e)}catch(err){qinFail("search",err)}});
function qinInput(e){
  var t=e.target;
  if(t&&t.dataset&&t.dataset.qinsearch!==undefined){
    var part=t.dataset.qinsearch;Q[part]=t.value;
    var bar=t.closest(".qinbar");
    if(bar&&t.value&&!bar.querySelector("[data-qinclear]")){
      var b=document.createElement("button");b.type="button";b.className="btn s mini";b.dataset.qinclear=part;b.textContent="Clear";bar.appendChild(b);
    }
    qinResults(part);
  }
  if(t&&t.id==="qintext")FREE.text=t.value;
}
document.addEventListener("click",function(e){try{qinClick(e)}catch(err){qinFail("suggest",err)}});
function qinClick(e){
  var el=e.target.closest&&e.target.closest("button");if(!el||!el.dataset)return;
  var d=el.dataset;
  if(d.qinclear!==undefined){Q[d.qinclear]="";if(d.qinclear==="H")A().cpHist();else A().cpExam();A().cpRefresh();return}
  if(d.qinsuggest!==undefined){qinSuggest();return}
  if(d.qinapply!==undefined){qinApply();return}
  if(d.qinall!==undefined||d.qinnone!==undefined){
    document.querySelectorAll("[data-qinpick]").forEach(function(cb){if(!cb.disabled)cb.checked=d.qinall!==undefined});
    return;
  }
  if(d.qinrest!==undefined){var p=d.qinrest.split(":");qinRestNegative(p[0],p.slice(1).join(":"));return}
  if(d.qinmic!==undefined){
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;
    var rec=new SR();rec.lang=/[\u0600-\u06ff]/.test(FREE.text||"")?"ar-SA":"en-US";rec.interimResults=false;
    el.textContent="🎙 Listening…";
    rec.onresult=function(ev){
      var txt=ev.results[0][0].transcript;
      var ta=document.getElementById("qintext");
      if(ta){ta.value=(ta.value?ta.value+" ":"")+txt;FREE.text=ta.value}
      el.textContent="🎙 Dictate";qinSuggest();
    };
    rec.onerror=rec.onend=function(){el.textContent="🎙 Dictate"};
    try{rec.start()}catch(err){el.textContent="🎙 Dictate"}
    return;
  }
}
})();
