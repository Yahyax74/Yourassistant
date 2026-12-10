/* Quick finding entry (3.7.0): instant item search, free-text -> item
   suggestions (nothing saved without explicit confirmation), and a
   rational within-section ordering. Offline, no data changes: selections
   still go through cpTap / qa[P_itemid] exactly as before. */
(function(){
"use strict";
function norm(s){
  return String(s==null?"":s).toLowerCase()
    .replace(/[ً-ٰٟ]/g,"").replace(/ـ/g,"").replace(/[،؛؟]/g," ")
    .replace(/[إأآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/ء/g,"")
    .replace(/[٠-٩]/g,function(c){return "٠١٢٣٤٥٦٧٨٩".indexOf(c)})
    .replace(/[۰-۹]/g,function(c){return "۰۱۲۳۴۵۶۷۸۹".indexOf(c)})
    .replace(/\+ve\b/g," positive ").replace(/-ve\b/g," negative ")
    .replace(/↑/g," high ").replace(/↓/g," low ")
    .replace(/\bw\/o\b/g," without ").replace(/\bw\/\b/g," with ")
    .replace(/\bc\/o\b/g," complains of ").replace(/\bo\/e\b/g," on examination ")
    .replace(/\bn\/v\b/g," nausea vomiting ").replace(/\bs\/s\b/g," signs symptoms ")
    .replace(/\b(don't|doesn't|didn't|isn't|aren't|wasn't|weren't|hasn't|haven't|hadn't)\b/g," do not ")
    .replace(/\bcan't\b/g," cannot ").replace(/\bcouldn't\b/g," could not ")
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

[["chest pain"],["cp","chest pain","الم صدر","وجع صدر","الم في الصدر","وجع في الصدر","صدره يوجعه","صدرها يوجعها","صدري يوجعني","الم صدري","وجع صدري"]],
[["abdominal pain","belly pain"],["abdominal pain","tummy ache","stomach ache","belly pain","الم بطن","وجع بطن","الم في البطن","بطنه يوجعه","بطني يوجعني","مغص بطن","الم معده","وجع معده"]],
[["diarrhoea","diarrhea","loose stool"],["loose stools","watery stools","runny stools","diarrhea","diarrhoea","اسهال","ليونه","براز لين","براز سايل","بطنه سايبه","مغص واسهال"]],
[["constipation","not opened bowels"],["constipated","constipation","امساك","ما اخرج","ما خرج","بطنه ماسكه","صعوبه اخراج"]],
[["feels feverish","feverish"],["feverish","feels feverish","حاسس بسخونيه","حرارته مرتفعه","جسمه سخن","سخونيه","حمي"]],
[["world spins","spinning","vertigo"],["room spinning","world spins","vertigo","الدنيا بتلف","الغرفه بتلف","دوار شديد","احساس بالدوران","يلف راسه"]],
[["light-headed","lightheaded","feel faint","near-faint","prefaint","near faint"],["lightheaded","light headed","feel faint","near faint","خفه راس","راسه خفيف","بيغمي عليه","هيغمي عليه","قرب يغمي","دوخه خفيفه"]],
[["throwing up","vomit"],["throwing up","being sick","vomiting","vomit","ترجيع","استفراغ","قيء","يرجع","استفرغ","رجع"]],
[["nausea"],["nausea","nauseous","feeling sick","غثيان","لوعه","نفسه غامه","حاسس بغثيان","معدته قالبه"]],
[["short of breath","breathless","dyspnoea"],["winded","out of breath","cannot catch breath","cant catch breath","shortness of breath","breathless","كتمه","ضيقه صدر","ضيق صدر","نهجان","مش قادر يتنفس","مو قادر يتنفس","ما يقدر يتنفس","نفسه ضيق","يتنفس بصعوبه","صعوبه تنفس"]],
[["tight chest","chest tightness","tightness"],["tight chest","chest tightness","صدره مقبوض","قبضه صدر","ضيق صدر"]],
[["palpitation","fast heartbeat"],["racing heart","heart pounding","heart racing","flutter","خفقان","رفرفه","قلبه يدق بسرعه","دقات قلب سريعه","نبضه سريع"]],
[["skipped","dropped beat","thump"],["skipped beat","dropped beat","thump","دقه ناقصه","قلبه يفوت دقه","خبطه في القلب"]],
[["faint","blackout","lost consciousness","collapse"],["passed out","blacked out","fainted","اغمي عليه","غمي عليه","فقد الوعي","وقع مغمي"]],
[["night sweats"],["night sweats","تعرق ليلي","يعرق بالليل","عرق بالليل","يصحي غرقان عرق"]],
[["weight loss","lost weight","clothes looser"],["losing weight","lost weight","خس وزن","نقص وزنه","ملابسه وسعت","نحف كثير"]],
[["poor appetite","off food","anorexia"],["off food","no appetite","poor appetite","ما له نفس للاكل","شهيته مسدوده","ما يشتهي الاكل","اكله قل"]],
[["tired","fatigue","exhausted","malaise"],["tired","fatigue","exhausted","worn out","تعبان","ارهاق","خمول","جسمه مهدود","تكسير جسم","الم جسم"]],
[["muscle pain","aching muscles","myalgia"],["muscle pain","aching muscles","myalgia","الم عضلات","وجع عضلات","تكسير جسم"]],
[["bone pain"],["bone pain","الم عظام","وجع عظام","عظامه توجعه"]],
[["stiff neck","neck stiffness"],["stiff neck","neck stiffness","رقبه متيبسه","تيبس رقبه","ما يقدر يحني رقبته","رقبته مشدوده"]],
[["light hurts","photophobia","light noise hurts"],["photophobia","light hurts eyes","الضوء يوجع عينه","ينزعج من الضوء","النور يضايقه"]],
[["double vision","diplopia"],["double vision","diplopia","ازدواج رويه","يشوف اتنين","يشوف مزدوج","رويه مزدوجه"]],
[["blurred vision","vision blurred"],["blurred vision","blurry vision","زغلله","رويه ضبابيه","نظره مشوش","يشوف ضبابي"]],
[["floaters"],["floaters","ذباب طاير","نقط سودا قدام عينه","خيوط قدام عينه"]],
[["flashes"],["flashes","ومضات","فلاشات","نور يلمع في عينه"]],
[["visual loss","lost vision","vision loss","cannot see"],["vision loss","lost vision","cannot see","فقد البصر","ما يشوف","راح نظره","عمى مفاجي"]],
[["red eye","eye redness"],["red eye","احمرار عين","عينه حمرا"]],
[["eye pain","painful eye"],["eye pain","الم عين","وجع عين","عينه توجعه"]],
[["hearing loss","deaf"],["hearing loss","deaf","ضعف سمع","ما يسمع","سمعه قل","طشاش"]],
[["ringing","tinnitus"],["ringing in ears","tinnitus","طنين","صفير في ودنه","زن في الاذن"]],
[["ear discharge"],["ear discharge","افرازات اذن","صديد من ودنه","ودنه تنزل"]],
[["epistaxis","nosebleed","nose bleed"],["nosebleed","epistaxis","رعاف","نزيف انف","انفه ينزف","مناخيره بتنزف"]],
[["blocked nose","nasal block","congestion"],["blocked nose","stuffy nose","nasal congestion","انسداد انف","انفه مسدود","مناخيره مسدوده","احتقان انف"]],
[["runny nose","catarrh","rhinorrhoea"],["runny nose","catarrh","رشح","انفه سايب","سيلان انف"]],
[["sore throat","throat pain"],["sore throat","الم حلق","وجع زور","حلق يوجعه","زوره يوجعه"]],
[["difficulty swallowing","dysphagia","trouble swallowing"],["trouble swallowing","difficulty swallowing","صعوبه بلع","ما يقدر يبلع","الاكل يقف في حلقه","يشرق"]],
[["hoarse"],["hoarse voice","بحه صوت","صوته مبحوح","صوته رايح"]],
[["dry cough"],["dry cough","كحه ناشفه","سعال جاف","كحه بدون بلغم"]],
[["sputum","productive"],["productive cough","كحه ببلغم","بلغم","نخامه"]],
[["yellow sputum","purulent"],["yellow sputum","purulent sputum","بلغم اصفر","بلغم اخضر","نخامه صفرا"]],
[["orthopnoea","lying flat","breathless lying"],["orthopnea","cannot lie flat","ما يقدر ينام مستلقي","ينام علي مخدات","يختنق اذا نام","ضيق عند النوم"]],
[["wakes gasping","pnd"],["wakes gasping","pnd","يصحي مخنوق","يصحي من النوم يلهث"]],
[["ankle swelling","leg swelling","swollen legs"],["swollen legs","ankle swelling","تورم رجلين","رجليه متورمه","تورم قدمين","انتفاخ رجلين"]],
[["calf pain","calf swelling"],["calf pain","الم سمانه","وجع بطه الرجل","سمانته توجعه"]],
[["cold leg","cold limb","perishing"],["cold leg","cold limb","رجله بارده","طرف بارد"]],
[["varicose"],["varicose veins","دوالي","عروق بارزه في الرجل"]],
[["leg ulcer","ulcer"],["leg ulcer","قرحه ساق","جرح في الرجل ما يلتيم"]],
[["hot joint","red hot","painful hot joint"],["hot joint","red hot joint","مفصل ساخن","مفصل احمر وحار","ركبته سخنه"]],
[["morning stiffness"],["morning stiffness","تيبس صباحي","متيبس الصبح","خشونه الصبح"]],
[["joint swelling","swollen joint"],["swollen joint","joint swelling","تورم مفصل","مفصله متورم","ركبته متورمه"]],
[["confused","confusion"],["confused","confusion","مشوش","متلخبط","تايه","مش مركز","وعيه مشوش"]],
[["memory","forget"],["forgetful","memory loss","نسيان","ينسي كثير","ذاكرته ضعفت"]],
[["slurred speech","speech difficulty","speech change"],["slurred speech","speech difficulty","كلامه متلخبط","تلعثم","ما يقدر يتكلم","لسانه تقيل"]],
[["facial droop","face droops","facial numbness"],["face droop","facial droop","وجهه مايل","اعوجاج وجه","بقه مايل","نص وجهه نازل"]],
[["one side","weak arm","weak leg","weakness one side"],["one sided weakness","ضعف نص","ايده ضعيفه","رجله ضعيفه","ضعف في جهه"]],
[["numbness","tingling","pins and needles"],["pins and needles","numbness","tingling","تنميل","خدر","وخز ابر","ايده منمله"]],
[["tremor","shaking"],["tremor","shaking","رعشه","رجفه","ايده ترتعش","يرتجف"]],
[["involuntary movements","jerking","twitching"],["involuntary movements","jerking","twitching","حركات لا اراديه","نفضات","ارتعاشات"]],
[["seizure","fit","convulsion"],["seizure","fit","convulsion","تشنجات","نوبه صرع","صرع","اتشنج"]],
[["insomnia","cannot sleep","sleep"],["insomnia","cannot sleep","ارق","ما ينام","نومه متقطع","صعوبه نوم"]],
[["snoring"],["snoring","شخير","يشخر"]],
[["low mood","depress"],["low mood","depressed","مزاج منخفض","مكتئب","حزين","ما له نفس لشي"]],
[["anxiety","panic"],["anxiety","panic attack","قلق","نوبه هلع","خوف شديد","توتر"]],
[["self harm","suicidal"],["self harm","suicidal","يؤذي نفسه","افكار انتحار","يفكر يموت"]],
[["alcohol","drinking"],["alcohol","drinking","كحول","خمر","يشرب خمر","مدمن كحول"]],
[["drug","cocaine","cannabis","opioid"],["drugs","cannabis","cocaine","مخدرات","حشيش","ياخد مخدرات"]],
[["smoker","smoking"],["smoker","smoking","مدخن","يدخن","سجاير","شيشه"]],
[["allergy","allergic"],["allergy","allergic","حساسيه","عنده حساسيه"]],
[["asthma"],["asthma","ربو","حساسيه صدر","بخاخ ربو"]],
[["copd"],["copd","انسداد رئوي مزمن","انتفاخ رئه"]],
[["heart failure"],["heart failure","hf","ضعف عضله القلب","قصور قلب","فشل قلب"]],
[["kidney failure","kidney disease","renal"],["kidney failure","ckd","renal failure","فشل كلوي","قصور كلي","غسيل كلي"]],
[["liver disease","liver failure"],["liver disease","مرض كبد","تليف كبد","كبده تعبان"]],
[["thyroid"],["thyroid","غده درقيه","درقيه"]],
[["diabetes","diabetic"],["dm","diabetes","diabetic","سكري","عنده سكر","مرض السكر"]],
[["hypertension","high blood pressure","high bp"],["htn","hypertension","high bp","ضغط عالي","ارتفاع ضغط","عنده ضغط"]],
[["low bp","hypotension","blood pressure low"],["low bp","hypotension","ضغط واطي","ضغط منخفض","ضغطه نازل"]],
[["blood thinner","anticoagulant","warfarin"],["blood thinner","anticoagulant","warfarin","مميع دم","مسيل دم","ياخد وارفارين"]],
[["steroid"],["steroids","steroid","كورتيزون","ياخد كورتيزون"]],
[["antibiotic"],["antibiotics","antibiotic","مضاد حيوي","ياخد مضاد"]],
[["painkiller"],["painkillers","painkiller","مسكن","مسكنات","ياخد مسكن"]],
[["rash","itchy"],["itchy rash","طفح وحكه","حبوب تحكه","جلده يحكه"]],
[["blister"],["blisters","blister","فقاعات","بثور","حبوب مائيه"]],
[["purple","does not fade","purpura"],["purple spots","purpura","بقع بنفسجيه","بقع حمرا ما تروح بالضغط"]],
[["lip swelling","tongue swelling","face swelling"],["lip swelling","tongue swelling","تورم شفايف","لسانه متورم","وجهه متورم"]],
[["jaundice","yellow eyes"],["jaundice","yellow eyes","اصفرار عين","عينه صفرا","يرقان"]],
[["pale","pallor"],["pale","pallor","شاحب","وجهه شاحب","لونه باهت"]],
[["bruising","bruise"],["bruising","bruises","كدمات","يكدم بسرعه","علامات زرقا"]],
[["bleeding gums","gum bleeding"],["bleeding gums","نزيف لثه","لثته تنزف"]],
[["vomiting blood","vomit blood","haematemesis","hematemesis"],["vomiting blood","throwing up blood","قيء دم","ترجيع دم","استفرغ دم"]],
[["coffee grounds"],["coffee grounds","قيء مثل القهوه","ترجيع اسود"]],
[["black stool","melaena","melena","tarry"],["black stool","tarry stool","براز اسود","براز قطراني","اخراجه اسود"]],
[["blood in stool","rectal bleeding","fresh blood"],["blood in stool","rectal bleeding","دم في البراز","دم مع الاخراج","نزيف شرجي"]],
[["mucus in stool","mucus"],["mucus in stool","مخاط في البراز","براز بمخاط"]],
[["distension","swollen belly","bloating"],["bloated","abdominal distension","انتفاخ بطن","بطنه منفوخه","غازات"]],
[["bowel habit","change in bowel"],["change in bowel habit","تغير اخراج","اخراجه تغير","عادات الاخراج تغيرت"]],
[["flank pain","loin pain"],["flank pain","loin pain","الم خاصره","وجع جنب","الم في الجنب"]],
[["loin to groin","groin"],["loin to groin","الم يمتد للاربيه","وجع من الخاصره للاربيه"]],
[["burning urine","dysuria","burning on passing"],["burning when peeing","burning urine","dysuria","حرقان بول","يحرق عند التبول","حرقان اثناء التبول"]],
[["frequency","passing urine often"],["urinary frequency","peeing a lot","تكرار تبول","يتبول كثير","يدخل الحمام كثير"]],
[["urgency"],["urinary urgency","urgency","الحاح تبول","ما يقدر يمسك البول","مستعجل للحمام"]],
[["hesitancy","poor stream","weak stream"],["hesitancy","weak stream","poor stream","تردد تبول","دفع البول ضعيف","خط البول ضعيف"]],
[["nocturia","night urination"],["nocturia","يقوم بالليل يتبول","تبول ليلي"]],
[["incontinence","leaking urine","wet himself"],["incontinence","leaking urine","سلس بول","تسرب بول","يبول علي نفسه"]],
[["cannot pass urine","retention","passing little urine"],["cannot pee","urinary retention","احتباس بول","ما يقدر يتبول","ما نزل بول"]],
[["blood in urine","haematuria","hematuria"],["blood in pee","blood in urine","دم في البول","بوله احمر","بول دموي"]],
[["frothy urine","protein in urine"],["frothy urine","رغوه في البول","بول برغوه","بروتين في البول"]],
[["cloudy urine","pus in urine"],["cloudy urine","بول عكر","صديد في البول"]],
[["vaginal discharge","genital discharge"],["vaginal discharge","افرازات مهبليه","افرازات بيضا","افرازات لها ريحه"]],
[["vaginal bleeding","abnormal vaginal"],["vaginal bleeding","نزيف مهبلي","دم من المهبل","نزيف من تحت"]],
[["missed period","absent period","late period"],["missed period","late period","دوره متاخره","ما جتها الدوره","انقطعت الدوره"]],
[["heavy period","heavy bleeding"],["heavy periods","دوره غزيره","نزيف دوره كثير"]],
[["breast lump"],["breast lump","كتله في الثدي","حبه في الصدر","ورم في الثدي"]],
[["nipple discharge"],["nipple discharge","افرازات حلمه","ينزل من الحلمه"]],
[["testicular","scrotal pain","scrotal swelling"],["testicular pain","scrotal swelling","الم خصيه","تورم خصيه","خصيته متورمه"]],
[["groin lump","hernia"],["groin lump","hernia","فتق","انتفاخ اربي","كتله في الاربيه"]],
[["hot flush","hot flash","flushes"],["hot flushes","hot flashes","هبات ساخنه","سخونيه مفاجئه","تعرق وهبات"]],
[["heat intolerance"],["heat intolerance","ما يتحمل الحر","يضايقه الحر"]],
[["cold intolerance"],["cold intolerance","ما يتحمل البرد","يبرد بسرعه"]],
[["hair loss","alopecia"],["hair loss","تساقط شعر","شعرها يطيح","شعره يقع"]],
[["dry mouth"],["dry mouth","جفاف فم","فمه ناشف","ريقه ناشف"]],
[["mouth ulcer","mouth sores"],["mouth ulcers","mouth sores","قرح فم","تقرحات في الفم","حبوب في الفم"]],
[["thirst","polydipsia"],["very thirsty","polydipsia","عطش شديد","يعطش كثير","يشرب ماء كثير"]],
[["polyuria","lots of urine","passing much urine"],["polyuria","passing lots of urine","بول كثير","يتبول كميات كبيره"]],
[["left side","left chest","left arm","left leg"],["left side","on the left","الجهه اليسري","الناحيه الشمال","علي الشمال"]],
[["right side","right chest","right arm","right leg"],["right side","on the right","الجهه اليمني","الناحيه اليمين","علي اليمين"]],
[["upper","above"],["upper","الجزء العلوي","فوق"]],
[["lower","below"],["lower","الجزء السفلي","تحت"]],
[["getting worse","worse"],["getting worse","worse","يزيد","يسوء","حالته تسوء","الالم يزيد"]],
[["getting better","improving","better"],["getting better","improving","يتحسن","خف الالم","صار احسن"]],
[["recurrent","recurrent attacks","same before"],["recurrent","same before","متكرر","صار له قبل","نفس الشي قبل","يرجع له"]],
[["first time","first ever"],["first time","first ever","اول مره","لاول مره"]],
[["travel","travel abroad"],["travel","travelled","سافر","سفر","راجع من سفر"]],
[["ill contacts","contact"],["ill contacts","sick contact","مخالط مرضي","خالط مريض"]],
[["new drug","new medicine"],["new drug","new medicine","دواء جديد","بدا دواء جديد","غير الدواء"]],
[["recent surgery","operation"],["recent surgery","operation","عمليه قريبه","عمل عمليه","بعد العمليه"]],
[["pregnant","pregnancy"],["pregnant","pregnancy","حامل","حمل","حامل في"]],
[["family history"],["family history","fhx","تاريخ عائلي","في العيله","اهله عندهم"]],
[["past medical","known","history of"],["pmh","past medical history","known","معروف عنده","عنده تاريخ","سابقا عنده"]],

[["dry","-mouth","-skin","-eyes"],["dry cough","كحه ناشفه","سعال جاف"]],
[["green"],["green sputum","green phlegm","بلغم اخضر","نخامه خضرا"]],
[["yellow"],["yellow sputum","yellow phlegm","بلغم اصفر","نخامه صفرا"]],
[["rusty"],["rusty sputum","بلغم صدئي","بلغم بلون الصدا"]],
[["pink and frothy","pink frothy"],["pink frothy sputum","بلغم وردي رغوي"]],
[["down back of leg","sciatica"],["sciatica","shooting down leg","يمتد للرجل","ينزل للرجل","عرق النسا","الم يمتد من الظهر للرجل"]],
[["small joints"],["small joints","مفاصل اليدين","مفاصل صغيره","مفاصل الاصابع"]],
[["long standing","standing"],["long standing","while standing","وهو واقف","عند الوقوف","واقف طويلا"]],
[["one limb","one arm","weak arm"],["weak arm","one limb","ايده ضعيفه","ضعف ذراع","ضعف ايد"]],
[["first or worst","worst ever"],["worst headache","اسوا صداع","اشد صداع","اسوا الم"]],
[["right lower"],["right lower","اسفل البطن اليمين","الجهه اليمني السفليه","يمين اسفل البطن"]],
[["left lower"],["left lower","اسفل البطن الشمال","الجهه اليسري السفليه"]],
[["blood or coffee"],["vomiting blood","ترجيع دم","قيء دم","دم مثل القهوه"]],
[["one side"],["one sided","one side","جهه واحده","ناحيه واحده","نص واحد"]],
[["turning in bed"],["turning in bed","looking up","لما يقلب في السرير","عند قلب الراس"]],
[["colicky"],["colicky","مغصي","الم مغصي","يجي ويروح بموجات"]],
[["red, hot","red hot"],["hot swollen","hot and swollen","سخنه ومتورمه","حار ومتورم"]],
[["will not move","cannot move"],["cannot move it","will not move","ما يقدر يحركه","مش قادر يحركه"]],
[["fast heartbeat"],["racing heart","fast heartbeat","قلبه يدق بسرعه","نبض سريع"]],
[["ankle swelling"],["ankle oedema","ankle edema","تورم كاحل","تورم قدمين"]],
[["swollen belly"],["bloated","swollen belly","بطنه منفوخه","انتفاخ بطن"]],
[["coughing blood"],["coughing up blood","coughing blood","يكح دم","دم مع الكحه"]],
[["upper middle","epigastric"],["epigastric","upper middle","اعلي البطن","فم المعده","شرسوفي"]],
[["worse after eating","after a meal"],["after meals","after eating","بعد الاكل","بعد الوجبه"]],
[["eased by antacid"],["eased by antacid","relieved by antacid","يخف بمضاد الحموضه","يرتاح علي مضاد الحموضه"]],
[["forceful"],["forceful vomiting","ترجيع بقوه","قيء اندفاعي"]],
[["without nausea"],["!without nausea","!no nausea","!بدون غثيان","!مافي غثيان"]],
[["one stripe"],["in a band","one stripe","في شريط واحد","جهه واحده في الجلد"]],
[["painful or tender skin"],["painful skin","جلد مؤلم","الجلد يوجع"]],
[["on standing"],["on standing","لما يقوم","عند القيام","اذا وقف"]],
[["constipation","not opened bowels"],["constipated","constipation","امساك","ما اخرج"]],
[["not eased","not relieved","unrelieved"],["!لا يخف","!ما يخف","!لا يتحسن","!not relieved","!unrelieved","!does not ease"]],
[["still in pain","ongoing pain","pain now"],["still in pain","ongoing","لسا الالم موجود","الالم مستمر الان","ما زال الالم"]],
[["sense of doom"],["sense of doom","احساس بالموت","خوف شديد"]],
[["worst ever"],["worst ever","اسوا الم","اشد الم في حياته"]]
];
/* Negation cues, Arabic (fusha + Saudi/Gulf, Egyptian, Levantine) and
   English, matched on canonical tokens. Scope is token-based below:
   a cue negates findings after it until a positive reset (مع/عنده/فيه/
   with/has...) or clause end; list conjunctions (و/ولا/or/nor) carry
   the negation across a list. Postposed cues (ضيق تنفس: لا, SOB
   negative) negate backwards. Exceptions (إلا/except) and double
   negation are flagged ambiguous, never silently resolved. */
var NEGPRE=["ما في","مافي","ما فيه","مافيه","ما فيها","ما عنده","ما عندها","ما عندهش","ما عندوش","ما اشتكى من","ما يشتكي من","ما بيشتكي من","ما حس","ما حاسس","ما لاحظ","ما صار عنده","لا يوجد","لايوجد","لا توجد","لا يوجد عنده","ليس عنده","ليس هناك","ليس","ليست","مو عنده","مش عنده","ماني","مانه","مو","مش","بدون ما","بدون","من غير ما","من غير","غير مصحوب","غير مصحوبه","خالي من","خال من","خاليه من","ينفي وجود","ينفي","تنفي","نفى","انكر","ينكر","تنكر","سلبي ل","سلبيه ل","لا","لم","لن","ما","ولا","ابدا ما","عمره ما","no evidence of","no sign of","no signs of","negative for","free of","denies any","denies","denied","deny","without any","without","neither","nor","no","not","never","none of","none","absent","nil","w o"];
var NEGPOST=["غير موجود","غير موجوده","غير موجودين","مش موجود","مو موجود","ما فيه","مافيه","سلبي","سلبيه","منفي","لا","absent","negative","nil","no","none","not present","not seen","not noted"];
var POSRESET=["عنده","عندها","عندهم","فيه","فيها","في","يعاني","تعاني","يشتكي","تشتكي","بيشتكي","حس","حاسس","لاحظ","ظهر","صار عنده","صار","معه","معها","مع","with","has","have","had","reports","complains","positive for","positive","present","noted","seen"];
var ABILITY=["قادر","قادره","يقدر","تقدر","قدر","قدرت","عرف","يعرف","نام","ينام","تنام"];
function tokOffsets(str){var out=[],re=/\S+/g,m;while((m=re.exec(str)))out.push({t:m[0],i:m.index});return out}
function phraseAt(toks,phrases,from,to){
  /* longest cue phrase whose tokens lie within [from,to); returns {a,b,phrase} token range */
  var best=null;
  phrases.forEach(function(ph){
    var pt=canonAr(ph).split(" ");
    for(var i=from;i+pt.length<=to;i++){
      var ok=true;
      for(var j=0;j<pt.length;j++)if(toks[i+j].t!==pt[j]){ok=false;break}
      if(ok&&(!best||pt.length>best.b-best.a||i>best.a))best={a:i,b:i+pt.length,phrase:ph};
    }
  });
  return best;
}
function polarityAt(clauseCanon,termStart,termEnd){
  var toks=tokOffsets(clauseCanon);
  var ti=toks.findIndex(function(x){return x.i>=termStart});
  if(ti<0)ti=toks.length;
  var te=toks.findIndex(function(x){return x.i>=termEnd});
  if(te<0)te=toks.length;
  var res={neg:false,ambiguous:false,note:""};
  /* exception after the term: ما في ألم إلا عند المشي */
  var after=toks.slice(te,te+4).map(function(x){return x.t}).join(" ");
  var hasExcept=/(^| )(الا|عدا|سوي|except|only when|only on|only with)( |$)/.test(after)||/(^| )(الا|except)( |$)/.test(toks.slice(Math.max(0,ti-2),te+5).map(function(x){return x.t}).join(" "));
  /* postposed negation within 3 tokens */
  var post=phraseAt(toks,NEGPOST,te,Math.min(toks.length,te+4));
  if(post&&post.a<=te+1){
    if(/ruled out/.test(toks.slice(te,te+4).map(function(x){return x.t}).join(" "))){res.ambiguous=true;res.note="ruled out — diagnosis excluded, check meaning";return res}
    res.neg=true;if(hasExcept){res.ambiguous=true;res.note="exception after negation — check"}return res;
  }
  if(/(^| )ruled out( |$)/.test(toks.slice(te,te+4).map(function(x){return x.t}).join(" "))){res.ambiguous=true;res.note="ruled out — check meaning";return res}
  /* preposed cue: nearest cue ending at/before term, within 8 tokens */
  var cue=phraseAt(toks,NEGPRE,Math.max(0,ti-8),ti);
  if(!cue)return res;
  /* double negation: لا ينفي / ما أنكر */
  if(/(ينفي|تنفي|انكر|ينكر|denies|deny)/.test(cue.phrase)){
    var before=toks.slice(Math.max(0,cue.a-2),cue.a).map(function(x){return x.t}).join(" ");
    if(/(^| )(لا|ما|مش|مو|not|never)( |$)/.test(before)){res.ambiguous=true;res.note="double negation — check";return res}
  }
  var between=toks.slice(cue.b,ti).map(function(x){return x.t});
  /* inability is a positive finding: مش قادر يتنفس / ما يقدر يبلع */
  if(/^(ما|مو|مش|لا|not|cannot|can)$/.test(cue.phrase)&&between.some(function(t){return ABILITY.indexOf(t)>-1}))return res;
  /* positive reset between cue and term ends the scope,
     unless the reset is itself inside a ولا/nor list continuation */
  var reset=phraseAt(toks,POSRESET,cue.b,ti);
  if(reset){
    var seg=toks.slice(cue.b,ti).map(function(x){return x.t}).join(" ");
    if(!/(^| )(ولا|nor)( |$)/.test(seg))return res;
    if(reset.a>cue.b+2)return res;
  }
  /* bare و joining a new positive clause after a long gap ends scope,
     but و/ولا/or/nor in a list carries negation: بدون تعرق وغثيان */
  res.neg=true;
  if(hasExcept){res.ambiguous=true;res.note="exception after negation (إلا/except) — conditional, check"}
  return res;
}
var WSTART={وجع:1,ورم:1,وجه:1,وقت:1,وهن:1,وخز:1,وذمه:1,ولاده:1,وجود:1,وحش:1,واضح:1,واسع:1,واطي:1,واحد:1,واحده:1,ولا:1,وين:1,وصل:1,وقف:1,وقع:1,وسط:1,وسع:1,وش:1};
function canonAr(s){
  var out=[];
  norm(s).split(" ").forEach(function(w){
    if(!w)return;
    if(!/[\u0600-\u06ff]/.test(w)){out.push(w);return}
    var v=w;
    /* split conjunction و/ف into its own token so negation scope can see it,
       except words that genuinely start with و */
    if(v.length>=4&&v[0]==="و"&&!WSTART[v]){out.push("و");v=v.slice(1)}
    else if(v.length>=5&&v[0]==="ف"&&v.slice(1,3)==="ال"){out.push("ف");v=v.slice(1)}
    if(v.length>4&&v.slice(0,3)==="بال")v=v.slice(3);
    else if(v.length>4&&v.slice(0,3)==="لل")v=v.slice(2);
    else if(v.length>3&&v.slice(0,2)==="ال")v=v.slice(2);
    else if(v.length>4&&(v[0]==="ب"||v[0]==="ل"||v[0]==="ك")&&v.slice(1,3)==="ال")v=v.slice(3);
    /* pronoun suffixes: صدره/بطنها/رجليه -> صدر/بطن/رجل (same both sides) */
    var suf=["هما","ها","هم","هن","نا","كم","كن","يه","يها","ه","ك"];
    for(var i=0;i<suf.length;i++){
      if(v.length-suf[i].length>=3&&v.slice(-suf[i].length)===suf[i]&&!/^(فيه|عليه|اليه|منه|عنه|به|له|فيها|عليها)$/.test(v)){v=v.slice(0,-suf[i].length);break}
    }
    out.push(v);
  });
  return out.join(" ");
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
    if(hit)c[1].forEach(function(t){terms.push((t[0]==="!"?"!":"")+canonAr(t.replace(/^!/,"")))});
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
  return String(text||"").split(/[،,؛;.\n]+|\bbut\b|\bhowever\b|لكن|بس(?=\s)|غير ان|الا ان|مع ذلك/i).map(function(s){return s.trim()}).filter(Boolean);
}
var NUMW={"واحد":1,"واحده":1,"اثنين":2,"اثنتين":2,"ساعتين":2,"يومين":2,"ثلاث":3,"ثلاثه":3,"اربع":4,"اربعه":4,"خمس":5,"خمسه":5,"ست":6,"سته":6,"سبع":7,"سبعه":7,"ثمان":8,"ثمانيه":8,"تسع":9,"تسعه":9,"عشر":10,"عشره":10,"one":1,"two":2,"three":3,"four":4,"five":5,"six":6,"seven":7,"eight":8,"nine":9,"ten":10,"نصف":0.5,"half":0.5};
function parseDuration(text){
  var raw=String(text||"").toLowerCase(), m0;
  if((m0=raw.match(/\bx\s*(\d+)\s*([dwmy])\b/)))return{value:+m0[1],unit:{d:"days",w:"weeks",m:"months",y:"years"}[m0[2]],raw:m0[0]};
  if((m0=raw.match(/\b(\d+)\s*\/\s*(7|52|12)\b/)))return{value:+m0[1],unit:m0[2]==="7"?"days":(m0[2]==="52"?"weeks":"months"),raw:m0[0]};
  var t=norm(text), m;
  if(/(^| )(امس|البارح|البارحه|yesterday)( |$)/.test(t))return{value:1,unit:"days",raw:"yesterday"};
  if(/(last night|الليله الماضيه|ليله امس)/.test(t))return{value:1,unit:"days",raw:"last night"};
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
function edit1(a,b){
  if(Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length){var df=[];for(var q=0;q<a.length;q++)if(a[q]!==b[q])df.push(q);
    if(df.length===2&&df[1]===df[0]+1&&a[df[0]]===b[df[1]]&&a[df[1]]===b[df[0]])return true;}
  var i=0,j=0,d=0;
  while(i<a.length&&j<b.length){
    if(a[i]===b[j]){i++;j++;continue}
    if(++d>1)return false;
    if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}
  }
  return d+(a.length-i)+(b.length-j)<=1;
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
      var T=itemTerms(x), score=0, hitTerm="", hitPos=-1, fuzzy=false;
      var clToks=ncl.split(" ");
      T.terms.forEach(function(rawTerm){
        var term=rawTerm.replace(/^!/,"");
        if(term.length<2)return;
        var i=(" "+ncl+" ").indexOf(" "+term+" ");
        if(i>-1)i=i; else if(term.length>3)i=ncl.indexOf(term);
        /* joined writing: ضيقتنفس / chestpain */
        if(i<0&&term.indexOf(" ")>-1){
          var flat=ncl.replace(/ /g,""), ft=term.replace(/ /g,""), fi=flat.indexOf(ft);
          if(fi>-1){var s0=4+Math.min(4,term.split(" ").length)-1;if(s0>score){score=s0;hitTerm=term;hitPos=Math.min(fi,ncl.length-1);fuzzy=false}return}
        }
        if(i>-1){var s=4+Math.min(4,term.split(" ").length)+(term.length>=8?1:0);if(s>score){score=s;hitTerm=rawTerm;hitPos=i;fuzzy=false};return}
        /* one-letter spelling slip on a long single word: تعرقق/سخونيه/breathles */
        if(term.indexOf(" ")<0&&term.length>=6){
          for(var k=0;k<clToks.length;k++){
            if(clToks[k].length>=6&&clToks[k][0]===term[0]&&edit1(clToks[k],term)){
              if(4.5>score){score=4.5;hitTerm=term;hitPos=ncl.indexOf(clToks[k]);fuzzy=true}
              break;
            }
          }
        }
      });
      /* label/phrase token overlap (English dictation) */
      var lt=toks((x.label||"")+" "+(x.phrase_pos||"")).filter(function(t){return t.length>2});
      var ct=toks(cl), inter=lt.filter(function(t){return ct.indexOf(t)>-1});
      var uniq={};inter=inter.filter(function(t){return uniq[t]?false:(uniq[t]=1)});
      if(uniq && inter.length>=2&&inter.length>=Math.min(3,lt.length)){var s2=3+inter.length;if(s2>score){score=s2;hitTerm=inter.join(" ")}}
      else if(inter.length===1&&inter[0].length>=6&&lt.length<=3){if(4>score){score=4;hitTerm=inter[0]}}
      if(score<4)return;
      var pos=hitPos>-1?hitPos:ncl.indexOf(hitTerm.split(" ")[0]);
      var inherent=/^(not|no|none|never)\b/i.test(x.label||"")||/^!/.test(hitTerm);
      var pol=inherent?{neg:false,ambiguous:false,note:""}:polarityAt(ncl,Math.max(0,pos),Math.max(0,pos)+hitTerm.length);
      var conf=fuzzy?"low":(score>=7?"high":(score>=5?"medium":"low"));
      cand.push({x:x,id:x.id,label:x.label,group:x.group,score:score,term:hitTerm,polarity:pol.neg?2:1,
        clause:cl,phrase:cl.trim(),confidence:conf,ambiguous:!!pol.ambiguous,note:pol.note||"",fuzzy:fuzzy});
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
    if(l.length>2){
      l.sort(function(a,b){return ((a.x._part==="E")-(b.x._part==="E"))||(a.label||"").length-(b.label||"").length||b.score-a.score});
      var keep=l.length>3?1:2;l.forEach(function(c,i){if(i>=keep)c.genericDrop=true;else if(i===1)c.confidence="low"});
    }
  });
  cand.filter(function(c){return !c.genericDrop}).forEach(function(c){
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
  out=out.slice(0,12);
  /* unmatched content words, shown to the user, never swallowed */
  var used={};
  matchedSpans.forEach(function(s){canonAr(s).split(" ").forEach(function(w){used[w]=1})});
  NEGPRE.concat(NEGPOST).forEach(function(n){canonAr(n).split(" ").forEach(function(w){used[w]=1})});
  var dur=parseDuration(text);
  var unmatched=toks(canonAr(text)).filter(function(t){
    return !used[t]&&t.length>1&&!/^\d+$/.test(t)&&!(t in NUMW)&&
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
/* Complaint-name synonyms/abbreviations for complaint search (215 selectable
   complaints): English abbreviations + colloquial, Arabic fusha + dialect,
   common misspellings. Ambiguous abbreviations (CP, PE, MS) are listed
   under every reasonable complaint; ranking puts the likeliest first. */
var CCSYN={
"RTA":"rtc|road traffic accident|car crash|حادث سياره|حادث سير|حادث مروري|حادث",
"FTG (fall to ground)":"ftg|fall to ground|fell|سقط علي الارض|وقع علي الارض|طاح",
"Fall from height":"fall from height|fell from height|سقط من علو|وقع من فوق|سقوط من ارتفاع",
"Direct trauma (DT)":"dt|direct trauma|trauma|اصابه مباشره|خبطه|رضح",
"Head injury":"hi|head trauma|head injury|اصابه راس|خبطه في الراس|ضربه علي الراس",
"Fracture and cannot bear weight":"fracture|broken bone|cannot bear weight|كسر|كسر عظم|ما يقدر يدوس|ما يقدر يمشي عليها",
"Wound: penetrating trauma":"stab|gunshot|gsw|penetrating|طعن|طلق ناري|جرح نافذ|طعنه",
"Alleged assault":"assault|اعتداء|ضرب|تعرض لضرب",
"Burns":"burn|burns|scald|حرق|حروق|انحرق|حرق ماء",
"Chest injury":"chest trauma|اصابه صدر|خبطه في الصدر",
"Abdominal and pelvic injury":"abdominal injury|pelvic injury|اصابه بطن|اصابه حوض",
"Neck injury":"neck trauma|اصابه رقبه|اصابه عنق",
"Multiple injuries":"polytrauma|multiple trauma|اصابات متعدده|اصابات كثيره",
"Heat exposure":"heat stroke|heatstroke|heat exhaustion|ضربه شمس|ضربه حراره|اجهاد حراري",
"Cold exposure":"hypothermia|cold exposure|انخفاض حراره|برد شديد|تجمد",
"Near-drowning":"drowning|near drowning|غرق|كاد يغرق|شبه غرق",
"Electric shock":"electrocution|electric shock|صعقه كهربا|كهربا|صعق كهربائي",
"Wound: soft tissue, bite, crush":"wound|laceration|bite|crush|جرح|عضه|سحق|جرح قطعي",
"Foreign body":"foreign body|fb|جسم غريب|بلع شي|شي عالق",
"Choking":"choking|choked|اختناق|شرق|غص|يختنق",
"Needlestick":"needlestick|needle stick|وخزه ابره|شكه ابره|ابره",
"Body-fluid exposure":"body fluid|blood exposure|تعرض لدم|تعرض لسوائل",
"Chest pain":"cp|pe|chest pain|الم صدر|وجع صدر|الم في الصدر|صدري يوجعني|الم صدري",
"Shortness of breath":"sob|pe|dyspnea|dyspnoea|breathless|shortness of breath|ضيق نفس|ضيق تنفس|كتمه|نهجان|ضيقه صدر|نفسه ضيق",
"Blue lips":"cyanosis|blue lips|ازرقاق شفايف|شفايف زرقا|زرقه",
"Blue fingers":"blue fingers|cyanosis|اصابع زرقا|ازرقاق اصابع",
"Cough":"cough|coughing|كحه|سعال|يكح|كحة",
"Wheezing":"wheeze|wheezing|صفير صدر|ازيز|صدره يصفر",
"Hemoptysis":"haemoptysis|hemoptysis|coughing blood|نفث دم|دم مع الكحه|يكح دم",
"Palpitations":"palpitations|racing heart|خفقان|رفرفه|قلبه يدق بسرعه",
"Syncope":"loc|syncope|fainted|blackout|passed out|اغماء|غمي عليه|فقدان وعي|دوخه ووقع",
"Leg swelling":"leg swelling|swollen leg|تورم رجل|تورم ساق|رجله متورمه",
"High BP":"htn|hypertension|high bp|high blood pressure|ضغط عالي|ارتفاع ضغط|ضغط مرتفع",
"Low BP":"hypotension|low bp|low blood pressure|ضغط واطي|ضغط منخفض|ضغطه نازل",
"Abdominal pain":"abdo pain|tummy ache|stomach ache|الم بطن|وجع بطن|مغص|بطني يوجعني",
"Nausea":"nausea|feeling sick|nv|غثيان|لوعه|نفسه غامه",
"Vomiting":"vomiting|throwing up|being sick|nv|ترجيع|استفراغ|قيء|يرجع",
"Diarrhea":"diarrhoea|diarrhea|loose stools|اسهال|ليونه|براز لين",
"Constipation":"constipation|constipated|امساك|ما يخرج|بطنه ماسكه",
"Hematemesis":"haematemesis|hematemesis|vomiting blood|قيء دم|ترجيع دم|استفرغ دم",
"Melena":"melaena|melena|black stool|براز اسود|براز قطراني",
"Rectal bleeding":"pr bleeding|rectal bleeding|blood in stool|نزيف شرجي|دم في البراز|دم من الشرج",
"Jaundice":"jaundice|yellow eyes|اصفرار|يرقان|عينه صفرا",
"Abnormal liver blood tests":"lft|deranged lfts|liver function|وظائف كبد|انزيمات كبد مرتفعه",
"Abdominal distension":"bloating|distension|انتفاخ بطن|بطنه منفوخه|غازات",
"Abdominal swelling with fluid":"ascites|استسقاء|ماء في البطن|بطنه فيها ماء",
"Dysphagia":"dysphagia|difficulty swallowing|صعوبه بلع|ما يقدر يبلع",
"Hiccups":"hiccups|hiccough|زغطه|فواق|حازوقه",
"Dyspepsia":"indigestion|dyspepsia|heartburn|عسر هضم|حموضه|حرقه معده",
"Groin lump":"hernia|groin lump|فتق|انتفاخ اربي|كتله اربيه",
"Perianal pain":"perianal pain|anal pain|الم شرجي|وجع حول الشرج",
"Perianal lump":"perianal lump|anal lump|كتله شرجيه|بواسير",
"Fecal incontinence":"faecal incontinence|fecal incontinence|سلس براز|ما يمسك البراز",
"Abdominal lump":"abdominal lump|abdominal mass|كتله في البطن|ورم في البطن",
"Change in bowel habit":"bowel habit|تغير اخراج|تغير عادات الاخراج",
"Stoma problem":"stoma|مشكله فغر|كيس اخراج|ستوما",
"Headache":"ha|headache|head ache|صداع|الم راس|وجع راس|راسي يوجعني",
"Altered consciousness":"loc|altered consciousness|reduced consciousness|gcs|تغير وعي|وعيه متغير|مش صاحي|خمول شديد",
"Seizure":"seizure|fit|convulsion|تشنج|نوبه صرع|صرع|اتشنج",
"Weakness":"weakness|weak|ms|ضعف|وهن|ضعف عضلات|ما يقدر يحرك",
"Speech difficulty":"speech difficulty|slurred speech|aphasia|صعوبه كلام|كلامه متلخبط|ما يقدر يتكلم",
"Numbness":"numbness|tingling|pins and needles|ms|تنميل|خدر|وخز",
"Dizziness":"dizziness|dizzy|lightheaded|دوخه|دوار|راسه يلف",
"Vertigo":"vertigo|room spinning|دوار|الدنيا بتلف|احساس دوران",
"Confusion":"confusion|confused|تشوش|ارتباك|تايه|مش مركز",
"Memory loss":"memory loss|forgetful|نسيان|فقدان ذاكره|ذاكرته ضعفت",
"Falls":"falls|falling|سقوط متكرر|يقع كثير|يوقع",
"Unsteady walking":"unsteady|gait|مشيه غير متزنه|ما يتوازن|ترنح",
"Stroke":"stroke|cva|سكتة|جلطه دماغيه|سكته دماغيه|شلل مفاجي",
"TIA":"tia|mini stroke|جلطه عابره|نوبه نقص ترويه عابره",
"Tremor":"tremor|shaking|رعشه|رجفه|ايده ترتعش",
"Involuntary movements":"involuntary movements|jerking|حركات لا اراديه|نفضات",
"Facial pain":"facial pain|trigeminal|الم وجه|وجع وجه",
"Dysuria":"dysuria|burning urine|burning when peeing|حرقان بول|حرقان عند التبول",
"Flank pain":"flank pain|loin pain|الم خاصره|وجع جنب|الم في الجنب",
"Hematuria":"haematuria|hematuria|blood in urine|دم في البول|بوله احمر",
"Frothy urine":"frothy urine|رغوه في البول|بول برغوه",
"Protein in urine":"proteinuria|protein in urine|بروتين في البول|زلال في البول",
"Polyuria":"polyuria|passing lots of urine|بول كثير|يتبول كثير",
"Reduced urine output":"oliguria|reduced urine|passing little urine|قلة بول|ما يتبول كفايه|بوله قل",
"Rising creatinine":"aki|creatinine|ارتفاع كرياتينين|قصور كلي حاد",
"Urinary retention":"retention|cannot pee|احتباس بول|ما يقدر يتبول",
"Urinary leakage":"incontinence|leaking urine|سلس بول|تسرب بول",
"Scrotal swelling":"scrotal swelling|تورم خصيه|كيس الصفن متورم",
"Scrotal pain":"testicular pain|scrotal pain|الم خصيه|وجع خصيه",
"Waterworks problems":"waterworks|urinary symptoms|luts|مشاكل تبول|اعراض بوليه",
"High PSA result":"psa|high psa|ارتفاع psa|بروستاتا تحليل",
"Urinary catheter problem":"catheter|قسطره بوليه|مشكله قسطره|فولي",
"Fever":"fever|febrile|temperature|حمي|سخونيه|حراره مرتفعه|سخن",
"Fever after travel":"travel fever|حمي بعد سفر|سخونيه بعد السفر",
"Fever after an operation":"postop fever|fever after surgery|حمي بعد عمليه|سخونيه بعد العمليه",
"Pain after an operation":"postop pain|pain after surgery|الم بعد عمليه|وجع بعد العمليه",
"Fatigue":"fatigue|tired|exhausted|تعب|ارهاق|خمول|جسمه مهدود",
"Weight loss":"weight loss|losing weight|نقص وزن|خس وزن|نحف",
"Decreased oral intake":"poor appetite|not eating|anorexia|قلة اكل|ما ياكل|شهيته قلت|فقدان شهيه",
"Pallor":"pallor|pale|شحوب|وجهه شاحب|لونه باهت",
"Bleeding and bruising":"bleeding|bruising|نزيف وكدمات|يكدم بسرعه|نزيف",
"Swollen glands (lymph nodes)":"lymphadenopathy|swollen glands|lymph nodes|غدد متورمه|عقد لمفاويه|تورم غدد",
"Epistaxis":"epistaxis|nosebleed|رعاف|نزيف انف|مناخيره بتنزف",
"Polydipsia":"polydipsia|very thirsty|عطش شديد|يعطش كثير|يشرب ماء كثير",
"High sugar":"hyperglycemia|hyperglycaemia|high glucose|سكر عالي|ارتفاع سكر",
"Low sugar":"hypoglycemia|hypoglycaemia|low glucose|هبوط سكر|سكر واطي",
"Rash":"rash|طفح|حبوب جلد|طفح جلدي",
"Electrolyte problem":"electrolyte|sodium|potassium|املاح|اضطراب املاح|صوديوم|بوتاسيوم",
"Cannot sleep":"insomnia|cannot sleep|ارق|ما ينام|صعوبه نوم",
"Itching":"itch|itching|pruritus|حكه|هرش|جلده يحكه",
"Anxiety":"anxiety|panic|قلق|توتر|نوبه هلع",
"Sweating":"sweating|sweat|تعرق|عرق كثير|يعرق",
"Drenching night sweats":"night sweats|تعرق ليلي|يعرق بالليل|يصحي غرقان عرق",
"Shaking and sweating after stopping alcohol":"alcohol withdrawal|dt|انسحاب كحول|رعشه بعد ترك الخمر",
"Acid-base problem":"acidosis|alkalosis|acid base|حموضه دم|اضطراب حموضه",
"Magnesium problem":"magnesium|hypomagnesemia|مغنيسيوم|نقص مغنيسيوم",
"Sexual problems":"erectile|sexual|ضعف جنسي|ضعف انتصاب|مشاكل جنسيه",
"HIV-related problem":"hiv|ايدز فحص|فيروس نقص المناعه",
"AIDS-related problem":"aids|ايدز|متلازمه نقص المناعه",
"Chronic pain":"chronic pain|cp|الم مزمن|وجع مزمن",
"Genital discharge":"genital discharge|افرازات تناسليه|افرازات من العضو",
"Genital ulcers":"genital ulcers|قرح تناسليه|قرح في الاعضاء التناسليه",
"Weight gain":"weight gain|زياده وزن|سمن|وزنه زاد",
"Generalized swelling":"generalized edema|anasarca|تورم عام|انتفاخ الجسم كله|تورم في كل الجسم",
"Snoring":"snoring|شخير|يشخر",
"Witnessed pauses in breathing":"sleep apnea|sleep apnoea|osa|انقطاع نفس بالنوم|يوقف نفسه وهو نايم",
"Daytime sleepiness":"daytime sleepiness|somnolence|نعاس بالنهار|ينام بالنهار|خمول نهاري",
"Unexpected finding on a scan":"incidental finding|scan finding|نتيجه اشعه غير متوقعه|اكتشاف بالصدفه في الاشعه",
"Abnormal lipid result":"cholesterol|lipids|dyslipidemia|كوليسترول عالي|دهون دم|ارتفاع دهون",
"Abnormal thyroid blood test":"tft|thyroid function|تحليل غده درقيه|هرمونات درقيه",
"Assault":"assault|اعتداء|تعرض لضرب|ضرب",
"Abuse":"abuse|اساءه|عنف|تعنيف",
"Back pain":"back pain|backache|الم ظهر|وجع ظهر|ظهري يوجعني",
"Joint pain":"joint pain|arthralgia|الم مفاصل|وجع مفاصل|مفاصله توجعه",
"Joint swelling":"joint swelling|swollen joint|تورم مفصل|مفصله متورم",
"Muscle pain":"muscle pain|myalgia|الم عضلات|وجع عضلات|تكسير جسم",
"Bone pain":"bone pain|الم عظام|وجع عظام",
"Neck pain":"neck pain|الم رقبه|وجع رقبه|رقبته توجعه",
"Shoulder pain":"shoulder pain|الم كتف|وجع كتف",
"Elbow pain":"elbow pain|الم كوع|وجع مرفق",
"Wrist pain":"wrist pain|الم رسغ|وجع معصم",
"Hand pain":"hand pain|الم يد|وجع ايد",
"Knee injury":"knee injury|اصابه ركبه|خبطه في الركبه",
"Ankle injury":"ankle injury|sprained ankle|اصابه كاحل|التواء كاحل",
"Hip pain":"hip pain|الم ورك|وجع حوض|الم مفصل الحوض",
"Hand infection":"hand infection|التهاب يد|خراج ايد|عدوي يد",
"Foot pain":"foot pain|الم قدم|وجع رجل|الم في القدم",
"Knee pain":"knee pain|الم ركبه|وجع ركبه|ركبته توجعه",
"Poisoning and overdose":"overdose|poisoning|od|تسمم|جرعه زائده|اخد جرعه زياده",
"Snake bite":"snake bite|لدغه ثعبان|عضه ثعبان|لدغته حيه",
"Scorpion bite":"scorpion sting|scorpion bite|لدغه عقرب|لسعه عقرب",
"Animal bite":"animal bite|dog bite|عضه كلب|عضه حيوان",
"Allergic reaction":"allergy|allergic reaction|anaphylaxis|حساسيه|رد فعل تحسسي|صدمه تحسسيه",
"Hives":"hives|urticaria|شرى|ارتيكاريا|حبوب تحكه",
"Swelling":"swelling|angioedema|تورم|انتفاخ|ورم",
"Skin lesion":"skin lesion|افه جلديه|بقعه جلد|حبه في الجلد",
"Mole":"mole|naevus|nevus|شامه|خال",
"Skin abscess":"abscess|خراج|دمامل|خراج جلدي",
"Spreading skin redness":"cellulitis|spreading redness|التهاب خلوي|احمرار منتشر|احمرار ينتشر",
"Leg ulcer":"leg ulcer|قرحه ساق|جرح رجل ما يلتيم",
"Varicose veins":"varicose veins|دوالي|عروق بارزه",
"Leg pain on walking":"claudication|leg pain walking|الم رجل عند المشي|عرج متقطع",
"Cold leg":"cold leg|رجله بارده|بروده رجل",
"Cold, colour-changing fingers":"raynaud|cold fingers|اصابع بارده|اصابعه تبيض وتزرق|رينود",
"Diabetic foot problem":"diabetic foot|قدم سكريه|جرح قدم سكري",
"Hair, nail and pigmentation problems":"hair loss|alopecia|nail|تساقط شعر|مشاكل شعر واظافر|تصبغات",
"Red eye":"red eye|احمرار عين|عينه حمرا",
"Visual loss":"vision loss|visual loss|فقدان بصر|ما يشوف|نظره راح",
"Double vision":"double vision|diplopia|ازدواج رويه|يشوف اتنين",
"Floaters":"floaters|ذباب طاير|نقط سودا قدام عينه",
"Flashes":"flashes|ومضات|فلاشات في العين",
"Eye injury":"eye injury|eye trauma|اصابه عين|خبطه في العين",
"Hearing loss":"hearing loss|deaf|ضعف سمع|ما يسمع|سمعه قل",
"Ear pain":"ear pain|earache|الم اذن|وجع ودن|ودنه توجعه",
"Ear discharge":"ear discharge|افرازات اذن|صديد من ودنه",
"Sore throat":"sore throat|الم حلق|وجع زور|حلقه يوجعه",
"Facial weakness":"facial weakness|facial droop|bells palsy|ضعف وجه|وجهه مايل|شلل وجهي",
"Noisy breathing":"stridor|noisy breathing|تنفس صاخب|صوت نفس عالي|صرير",
"Hoarse voice":"hoarse|hoarse voice|بحه صوت|صوته مبحوح",
"Ringing in the ears":"tinnitus|ringing ears|طنين|صفير في ودنه",
"Facial swelling":"facial swelling|تورم وجه|وجهه متورم|انتفاخ وجه",
"Sinus pain":"sinus pain|sinusitis|الم جيوب انفيه|وجع وجه وجيوب",
"Sinus congestion":"sinus congestion|blocked nose|احتقان جيوب|انفه مسدود",
"Loss of smell":"anosmia|loss of smell|فقدان شم|ما يشم",
"Loss of taste":"loss of taste|ageusia|فقدان تذوق|ما يتذوق|طعمه راح",
"Toothache":"toothache|الم اسنان|وجع ضرس|سنانه توجعه",
"Dental problem":"dental|مشكله اسنان|مشاكل اسنان ولثه",
"Mouth ulcers":"mouth ulcers|mouth sores|قرح فم|تقرحات فم",
"Neck lump":"neck lump|كتله في الرقبه|ورم رقبه|غده في الرقبه",
"Missed periods":"missed period|late period|دوره متاخره|ما جتها الدوره",
"Absent periods":"amenorrhea|amenorrhoea|absent periods|انقطاع دوره|ما تجيها الدوره",
"Excess hair growth":"hirsutism|excess hair|شعر زائد|زياده شعر الجسم",
"Abnormal vaginal bleeding":"pv bleeding|vaginal bleeding|نزيف مهبلي|دم من المهبل",
"Bleeding after the menopause":"postmenopausal bleeding|pmb|نزيف بعد انقطاع الدوره|نزيف بعد سن الياس",
"Pelvic pain":"pelvic pain|الم حوض|وجع اسفل البطن|الم في الحوض",
"Period pain":"period pain|dysmenorrhea|الم دوره|وجع الدوره|مغص دوره",
"Breast lump":"breast lump|كتله في الثدي|حبه في الصدر",
"Breast change":"breast change|تغير في الثدي|تغير شكل الثدي",
"Pregnancy emergency":"pregnancy emergency|ectopic|طارئ حمل|حمل خارج الرحم|نزيف حمل",
"Postpartum fever":"postpartum fever|حمي بعد الولاده|سخونيه بعد الولاده",
"Postpartum bleeding":"postpartum bleeding|pph|نزيف بعد الولاده",
"Breastfeeding problems":"breastfeeding|رضاعه|مشاكل رضاعه|الم رضاعه",
"Pregnancy care and supplements":"pregnancy care|antenatal|متابعه حمل|مكملات حمل|فيتامينات حمل",
"Difficulty conceiving":"infertility|difficulty conceiving|تاخر حمل|عقم|ما تحمل",
"Hot flushes":"hot flushes|hot flashes|هبات ساخنه|سخونيه مفاجئه",
"Menopausal symptoms":"menopause|menopausal|اعراض سن الياس|انقطاع الدوره اعراض",
"Vaginal bulge":"prolapse|vaginal bulge|هبوط مهبلي|بروز مهبلي|نزول رحم",
"Something coming down":"something coming down|prolapse|شي نازل من تحت|احساس بنزول شي",
"Deliberate self-harm":"self harm|dsh|overdose|ايذاء نفس|جرح نفسه|محاوله انتحار",
"Violent patient":"violent|aggressive|مريض عنيف|هياج|عدواني",
"Low mood":"low mood|depression|مزاج منخفض|اكتئاب|حزين",
"High mood":"high mood|elevated mood|مزاج مرتفع|نشاط زائد",
"Mania":"mania|manic|هوس|نوبه هوس",
"Psychosis":"psychosis|ذهان|هلاوس|يسمع اصوات",
"Strange beliefs":"delusions|strange beliefs|افكار غريبه|ضلالات|يعتقد اشياء غريبه",
"Alcohol use problem":"alcohol|alcohol use|ادمان كحول|يشرب خمر|مشكله كحول",
"Drug use problem":"drug use|drugs|ادمان مخدرات|يتعاطي مخدرات|مشكله مخدرات",
"Difficulty concentrating":"concentration|adhd|صعوبه تركيز|ما يركز|تشتت",
"Eating problem":"eating disorder|مشكله اكل|اضطراب اكل|ما ياكل خوفا من الوزن"
};
function ccSearch(list,q){
  var nq=canonAr(q||""); if(!nq)return list.map(function(x){return{name:x,score:0,why:""}});
  var out=[];
  list.forEach(function(name,idx){
    var nn=canonAr(name), score=0, why="";
    if(nn===nq){score=100;why=name}
    else if(nq.length>=3&&nn.indexOf(nq)===0){score=85;why=name}
    else if(nq.length>=3&&nn.split(" ").some(function(w){return w.indexOf(nq)===0})){score=75;why=name}
    else if(nq.length>=3&&nn.indexOf(nq)>-1){score=65;why=name}
    var syns=(CCSYN[name]||"").split("|");
    var rawQ=String(q||"").toLowerCase().replace(/[^a-z0-9]/g,"");
    if(rawQ.length>=2&&syns.some(function(syn){return syn.toLowerCase().replace(/[^a-z0-9]/g,"")===rawQ})){if(95>score){score=95;why=rawQ}}
    syns.forEach(function(syn){
      if(!syn)return;
      var ns=canonAr(syn), sc=0;
      if(ns===nq)sc=95;
      else if(ns.indexOf(nq)===0&&nq.length>=2)sc=80;
      else if(nq.length>=3&&ns.split(" ").some(function(w){return w.indexOf(nq)===0}))sc=70;
      else if(nq.length>=3&&ns.indexOf(nq)>-1)sc=60;
      else if(nq.length>=5&&ns.indexOf(" ")<0&&edit1(nq,ns))sc=55;
      else if(nq.indexOf(" ")<0&&nq.length>=4&&ns.split(" ").some(function(w){return w.length>=5&&edit1(nq,w)}))sc=50;
      if(sc>score){score=sc;why=syn}
    });
    /* token overlap for multiword queries in any order */
    if(score<60&&nq.indexOf(" ")>-1){
      var qt=nq.split(" ").filter(function(t){return t.length>1});
      var hay=nn+" "+syns.map(canonAr).join(" ");
      var hw=hay.split(" ");
      var hit=qt.filter(function(t){return hw.indexOf(t)>-1||(t.length>=4&&hw.some(function(w){return w.length>=4&&edit1(t,w)}))}).length;
      if(hit===qt.length&&hit>1){score=62;why=why||name}
    }
    if(score>0)out.push({name:name,score:score,why:why,idx:idx});
  });
  out.sort(function(a,b){return b.score-a.score||a.idx-b.idx});
  return out.slice(0,30);
}
window.QIN={norm:norm,search:search,parseFree:parseFree,parseDuration:parseDuration,order:order,CONCEPTS:CONCEPTS,ccSearch:ccSearch,CCSYN:CCSYN};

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
      '<b>'+escQ(s.label)+'</b> <small class="muted">'+escQ(s.group||"")+' · “'+escQ(s.phrase||s.term)+'” · '+(s.confidence||"")+' confidence'+(s.ambiguous?' · ⚠ '+(s.note||"ambiguous — check"):"")+(s.fuzzy?' · spelling match':"")+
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
  FREE.res.suggestions.forEach(function(s,i){FREE.checked[i]=!s.conflict&&!s.dup&&!s.ambiguous&&s.confidence!=="low"});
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
