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
[["cxr","chest x"],["cxr","chest x ray","x ray","اشعه صدر","اكس راي"]],
[["ecg"],["ecg","ekg","تخطيط قلب","رسم قلب"]],
[["fbc","cbc","full blood"],["fbc","cbc","full blood count","صوره دم"]],
[["lft","liver function"],["lft","lfts","liver function","وظائف كبد"]],
[["tft","thyroid function"],["tft","tfts","thyroid function","وظائف درقيه"]],
[["ultrasound","sonogram"],["ultrasound","sonogram","سونار","التراساوند"]],
[["blood gas","abg","vbg"],["blood gas","abg","vbg","غازات دم"]],
[["urinalysis","dipstick"],["urinalysis","dipstick","تحليل بول","شريط بول"]],
[["oxygen"],["oxygen","o2","اكسجين"]],
[["troponin"],["troponin","تروبونين"]],
[["sweating","sweat","diaphor"],["sweating","sweat","diaphoretic","تعرق","عرق","يعرق","تعرق شديد"]],
[["short of breath","shortness of breath","breathless","dyspnoea","dyspnea"],["sob","shortness of breath","breathless","dyspnea","dyspnoea","ضيق نفس","ضيق تنفس","كتمه","كتمة نفس","نهجان","يتنفس بصعوبه"]],
[["breathless lying","orthopnoea","orthopnea","lying flat"],["orthopnea","orthopnoea","pnd","lying flat","cannot lie flat","gasping","wakes up gasping","gasping at night","ضيق عند الاستلقاء","ينام علي مخدات","مخدات","يصحي من النوم مخنوق"]],
[["nausea"],["nausea","nauseous","غثيان","لوعه","نفسه غامه"]],
[["vomit"],["vomiting","vomit","emesis","قيء","ترجيع","استفراغ","يرجع","تقيؤ"]],
[["appendix","appendicitis"],["appendicitis","appendix","زايده","زايده دوديه","الزايده","الزايده الدوديه"]],
[["fever","febrile","temperature"],["fever","febrile","حمي","سخونيه","حراره","ارتفاع حراره","سخن"]],
[["chills","rigor","shivering"],["chills","rigors","shivering","قشعريره","رعشه برد","برديه"]],
[["cough"],["cough","coughing","كحه","سعال","يكح"]],
[["sputum","phlegm"],["sputum","phlegm","بلغم","نخامه"]],
[["coughing blood","haemoptysis","hemoptysis"],["haemoptysis","hemoptysis","دم مع الكحه","نفث دم","يكح دم"]],
[["pressure","tight","squeezing","crushing","-blood pressure"],["pressure","tight","heavy","crushing","squeezing","ضاغط","ثقل","عاصر","ضغط علي الصدر","كابس","خنقه صدر","ذبحه","ذبحه صدريه","ذبحه الصدر"]],
[["burning","-rash","-skin"],["burning","حارق","حرقه","حرقان","نار"]],
[["sharp","stabbing"],["sharp","stabbing","حاد","طاعن","واخز","سكين"]],
[["tearing","ripping"],["tearing","ripping","ممزق","تمزق","يشق"]],
[["dull","ache"],["dull","ache","الم خفيف مستمر","وجع خفيف"]],
[["central","behind sternum","retrosternal","-central line","-cyanosis"],["central","retrosternal","وسط الصدر","خلف عظمه الصدر","منتصف الصدر"]],
[["left arm"],["left arm","radiation to left arm","radiates to left arm","اليد اليسري","الذراع الايسر","ايده الشمال","كتفه الشمال","يمتد لليد اليسري","يمتد للذراع الايسر"]],
[["right arm"],["right arm","radiation to right arm","radiates to right arm","اليد اليمني","الذراع الايمن","ايده اليمين","يمتد لليد اليمني","يمتد للذراع الايمن"]],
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
[["clammy","cold clammy","sweaty clammy"],["clammy","cold and clammy","بارد","جلده بارد","جسمه بارد","تعرق وبارد","عرق بارد","اطراف بارده"]],
[["cold weather","provoked by cold"],["cold weather","cold wind","provoked by cold","البرد يثيره","يثيره البرد","يزيد مع البرد","يزيد في البرد","جو بارد","طقس بارد","هوا بارد","في البرد","مع البرد"]],
[["pulse","pulseless","no pulse"],["pulse","pulseless","نبض","ما فيه نبض"]],
[["blood pressure low","hypotension"],["hypotension","low bp","ضغط منخفض","ضغطه واطي"]],
[["tachycard","fast pulse"],["tachycardia","fast pulse","نبض سريع","دقات سريعه"]],
[["oxygen","spo2","saturation"],["spo2","oxygen saturation","اكسجين","تشبع"]],
[["st elevation","st depression"],["st elevation","ارتفاع قطعه","تخطيط فيه ارتفاع"]],
[["ecg"],["ecg","تخطيط قلب","رسم قلب"]],
[["troponin raised","troponin positive"],["troponin raised","تروبونين مرتفع","انزيمات قلب مرتفعه"]],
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
[["worst ever"],["worst ever","اسوا الم","اشد الم في حياته"]],
[["throbbing","pounding"],["throbbing","pounding headache","صداع نابض","نبض في الراس","يدق راسه"]],
[["band-like","tight band"],["band like","tight band","رباط حول الراس","ضغط حول الراس","كان حزام علي راسه"]],
[["worse lying","lying down worse"],["worse lying down","يزيد عند الاستلقاء","يزيد اذا نام"]],
[["worse bending","bending over"],["worse bending","يزيد مع الانحناء","يزيد لما يوطي"]],
[["worse coughing","coughing straining"],["worse coughing","يزيد مع الكحه","يزيد مع العطس"]],
[["aura","flashing lights before"],["aura","هاله بصريه","نور قبل الصداع","زغلله قبل الصداع"]],
[["watering eye","tearing"],["watering eye","teary eye","عينه تدمع","دموع من عينه"]],
[["droopy eyelid","ptosis"],["ptosis","droopy eyelid","جفن نازل","جفنه نازل"]],
[["unequal pupils","pupil bigger"],["unequal pupils","حدقه اكبر","بوبو مختلف"]],
[["rigidity","lead pipe"],["rigidity","تيبس عضلي","عضلاته مشدوده"]],
[["slow movement","bradykinesia"],["bradykinesia","slow movements","حركته بطيئه","بطء حركه"]],
[["shuffling","small steps"],["shuffling gait","خطوات صغيره","يمشي بخطوات قصيره"]],
[["resting tremor","tremor at rest"],["resting tremor","رعشه عند الراحه","يرتعش وهو مرتاح"]],
[["intention tremor","tremor reaching"],["intention tremor","رعشه عند الحركه","يرتعش لما يمد ايده"]],
[["ataxia","wobbly"],["ataxia","unsteady gait","ترنح","مشيته مهزوزه","ما يتوازن"]],
[["clumsy","dropping things"],["clumsy","dropping things","يوقع الاشياء","ايده تخبط"]],
[["shooting pain"],["shooting pain","الم نازل","الم يمتد","كهربا نازله"]],
[["saddle numbness","between legs numb"],["saddle numbness","تنميل بين الرجلين","خدر حول الشرج"]],
[["bladder control","wet himself"],["loss of bladder control","فقد التحكم في البول","يبول علي نفسه"]],
[["morning back stiffness","stiff in morning"],["stiff back in morning","ظهره متيبس الصبح","تيبس ظهر صباحي"]],
[["better moving","eases with movement"],["better with movement","يتحسن مع الحركه","يرتاح لما يتحرك"]],
[["locking","knee locks","giving way"],["knee locking","giving way","ركبته تقفل","ركبته تخونه","ركبته تفلت"]],
[["crepitus","grinding"],["crepitus","grinding knee","طقطقه ركبه","صوت طحن في المفصل"]],
[["instability","unstable joint"],["unstable joint","مفصل غير ثابت","ركبته مش ثابته"]],
[["deformity","deformed"],["deformity","deformed","تشوه","شكله متغير","معوج"]],
[["unable to bear weight","cannot bear weight"],["cannot bear weight","cannot walk on it","ما يقدر يدوس عليها","ما يقدر يمشي عليها"]],
[["swollen calf","calf swelling"],["swollen calf","سمانته متورمه","تورم سمانه"]],
[["pitting"],["pitting edema","تورم يترك حفره","يضغط يترك علامه"]],
[["spreading redness","cellulitis"],["spreading redness","احمرار ينتشر","خط احمر يمتد"]],
[["abscess","boil","fluctuant"],["abscess","boil","خراج","دمل","تجمع صديد"]],
[["non-healing","not healing"],["non healing wound","جرح ما يلتيم","جرح ما يطيب"]],
[["gangrene","necrotic","black toes"],["gangrene","black toe","غرغرينا","اصبعه اسود"]],
[["cold pale","pale cold"],["pale cold leg","رجله بيضا بارده","طرف شاحب بارد"]],
[["absent pulse","no pulse"],["absent pulse","no pulse","ما فيه نبض","نبضه مش محسوس"]],
[["bruit"],["bruit","لغط وعائي","صوت في الشريان"]],
[["raised jvp","neck veins"],["raised jvp","distended neck veins","عروق رقبته بارزه","انتفاخ اورده الرقبه"]],
[["displaced apex","apex beat"],["displaced apex","نبضه القلب مزاحه"]],
[["gallop","third heart sound"],["gallop rhythm","صوت قلب ثالث"]],
[["murmur"],["heart murmur","murmur","لغط قلب","نفخه قلبيه"]],
[["pericardial rub"],["pericardial rub","احتكاك تامور"]],
[["reduced air entry","silent chest"],["reduced air entry","silent chest","دخول هواء قليل","صدره ساكت"]],
[["bronchial breathing"],["bronchial breathing","تنفس قصبي"]],
[["dull to percussion","stony dull"],["stony dull","اصميه عند القرع","صوت مكتوم عند القرع"]],
[["hyperresonant"],["hyperresonant","رنين زائد عند القرع"]],
[["trachea deviated","tracheal deviation"],["tracheal deviation","قصبه هوائيه مزاحه","انحراف القصبه"]],
[["accessory muscles"],["accessory muscles","يستخدم عضلات الرقبه للتنفس","يجهد في التنفس"]],
[["tripod"],["tripod position","جالس منحني لقدام يتنفس"]],
[["clubbing"],["clubbing","تعجر اصابع","اظافره مقوسه"]],
[["splinter haemorrhages","splinter hemorrhages"],["splinter hemorrhages","خطوط دم تحت الاظافر"]],
[["janeway","osler"],["janeway lesions","بقع في راحه اليد"]],
[["conjunctival pallor","pale conjunctiva"],["conjunctival pallor","ملتحمه شاحبه","جفن عينه شاحب"]],
[["angular stomatitis"],["angular stomatitis","تشقق زوايا الفم"]],
[["glossitis","smooth tongue","sore tongue"],["glossitis","sore tongue","التهاب لسان","لسانه ناعم ويوجعه"]],
[["koilonychia","spoon nails"],["koilonychia","اظافر ملعقيه"]],
[["goitre","goiter","thyroid swelling"],["goitre","goiter","تضخم غده درقيه","ورم في الرقبه من قدام"]],
[["lid lag","exophthalmos","proptosis"],["exophthalmos","proptosis","جحوظ عين","عيونه بارزه"]],
[["fine tremor"],["fine tremor","رعشه خفيفه في اليدين"]],
[["slow reflexes","delayed relaxation"],["delayed reflexes","منعكسات بطيئه"]],
[["brisk reflexes","hyperreflexia"],["brisk reflexes","منعكسات زائده","منعكساته قويه"]],
[["absent reflexes","areflexia"],["absent reflexes","منعكسات غائبه"]],
[["upgoing plantar","babinski"],["upgoing plantar","babinski","منعكس اخمصي صاعد"]],
[["wasting","muscle wasting","atrophy"],["muscle wasting","ضمور عضلات","عضلاته ضامره"]],
[["fasciculation"],["fasciculations","نفضات عضليه","عضلاته تنفض"]],
[["foot drop"],["foot drop","سقوط قدم","ما يقدر يرفع قدمه"]],
[["wrist drop"],["wrist drop","سقوط رسغ","ايده نازله ما تترفع"]],
[["ascites","shifting dullness"],["ascites","shifting dullness","ماء في البطن","استسقاء بطني"]],
[["hepatomegaly","enlarged liver","liver edge"],["enlarged liver","hepatomegaly","كبد متضخم","حافه الكبد محسوسه"]],
[["splenomegaly","enlarged spleen"],["enlarged spleen","splenomegaly","طحال متضخم"]],
[["spider naevi","spider nevi"],["spider nevi","عناكب وعائيه علي الجلد"]],
[["palmar erythema"],["palmar erythema","احمرار راحه اليد"]],
[["asterixis","flapping tremor"],["asterixis","flapping tremor","رعشه خافقه","ايده تخفق"]],
[["ketone breath","acetone breath"],["acetone breath","ريحه اسيتون","نفسه ريحه تفاح"]],
[["kussmaul","deep breathing"],["kussmaul breathing","تنفس عميق سريع","يتنفس بسرعه وعمق"]],
[["dehydrated","dry tongue","dry mucous"],["dehydrated","dry tongue","جفاف","لسانه ناشف","عطشان وناشف"]],
[["sunken eyes"],["sunken eyes","عيونه غايره"]],
[["skin turgor"],["reduced skin turgor","جلده ما يرجع بسرعه"]],
[["capillary refill"],["capillary refill","رجوع الدم للظفر بطيء"]],
[["mottled"],["mottled skin","جلد مرقط","جلده مبقع"]],
[["petechiae","non-blanching","does not blanch"],["petechiae","non blanching rash","نقط حمرا ما تروح بالضغط","طفح ما يبيض بالضغط"]],
[["urticaria","hives","wheals"],["hives","urticaria","شرى","ارتيكاريا","حبوب منتفخه تحكه"]],
[["angioedema"],["angioedema","تورم شفايف ولسان","تورم وجه مفاجئ"]],
[["vesicles"],["vesicles","حويصلات","فقاعات صغيره"]],
[["pustules"],["pustules","بثور صديديه","حبوب بصديد"]],
[["scaling","scaly"],["scaly skin","قشور جلد","جلده يقشر"]],
[["changing mole","mole changed"],["changing mole","شامه تغيرت","خال كبر","شامه تكبر"]],
[["bleeding lesion","lesion bleeds"],["bleeding mole","شامه تنزف","حبه تنزف"]],
[["patchy hair"],["patchy hair loss","فراغات شعر","بقع صلع"]],
[["excess hair","hirsutism"],["excess hair","hirsutism","شعر زائد","شعر في الوجه"]],
[["acne"],["acne","حب شباب"]],
[["stretch marks","striae"],["stretch marks","striae","علامات تمدد","خطوط علي البطن"]],
[["moon face","central obesity","buffalo hump"],["moon face","وجه قمري","سمنه في البطن والوجه"]],
[["hyperpigmentation","darkening skin"],["hyperpigmentation","اسمرار جلد","تصبغات داكنه"]],
[["vitiligo","white patches"],["vitiligo","white patches","بهاق","بقع بيضا"]],
[["photosensitivity","rash in sun"],["photosensitivity","حساسيه للشمس","طفح مع الشمس"]],
[["raynaud","fingers white"],["raynaud","اصابعه تبيض في البرد","اصابعه يتغير لونها"]],
[["dry eyes","gritty eyes"],["dry eyes","gritty eyes","جفاف عين","عينه ناشفه","رمل في عينه"]],
[["parotid swelling"],["parotid swelling","تورم الغده النكفيه","خده متورم"]],
[["genital ulcers"],["genital ulcers","قرح تناسليه","قرح في الاعضاء"]],
[["urethral discharge"],["urethral discharge","افرازات من العضو","صديد من الاحليل"]],
[["testicular lump"],["testicular lump","كتله في الخصيه","حبه في الخصيه"]],
[["erectile dysfunction"],["erectile dysfunction","ضعف انتصاب","ما يقدر ينتصب"]],
[["loss of libido","low libido"],["low libido","قله رغبه جنسيه"]],
[["galactorrhoea","galactorrhea"],["galactorrhea","حليب من الحلمه","افراز حليبي"]],
[["amenorrhoea"],["amenorrhea","انقطاع الدوره","ما تجيها الدوره"]],
[["oligomenorrhoea","infrequent periods"],["infrequent periods","دوره متباعده","دورتها كل فتره طويله"]],
[["intermenstrual bleeding","bleeding between periods"],["bleeding between periods","نزيف بين الدورات","دم بين الدورتين"]],
[["postcoital bleeding","bleeding after sex"],["bleeding after sex","نزيف بعد الجماع","دم بعد العلاقه"]],
[["pelvic mass"],["pelvic mass","كتله في الحوض"]],
[["prolapse","bulge vagina"],["vaginal prolapse","هبوط مهبلي","شي نازل من تحت","احساس بكره في المهبل"]],
[["vaginal dryness"],["vaginal dryness","جفاف مهبلي"]],
[["infertility","cannot conceive"],["infertility","تاخر حمل","ما تحمل","يحاولون الحمل"]],
[["miscarriage"],["miscarriage","اجهاض","فقدت الحمل"]],
[["reduced fetal movements"],["reduced fetal movements","حركه الجنين قلت","البيبي ما يتحرك"]],
[["waters broken","leaking fluid pregnancy"],["waters broken","نزل ماء الجنين","تسرب ماء الحمل"]],
[["contractions","labour pains"],["contractions","طلق","انقباضات ولاده"]],
[["mastitis","red breast"],["mastitis","التهاب ثدي","ثديها احمر ويوجعها"]],
[["cracked nipples"],["cracked nipples","تشقق حلمات","حلمتها توجعها"]],
[["witnessed apnoea","stops breathing sleep"],["witnessed apneas","يوقف نفسه وهو نايم","شخير عالي"]],
[["daytime sleepiness"],["daytime sleepiness","نعاس بالنهار","ينام بالنهار"]],
[["early waking"],["early waking","يصحي بدري وما ينام"]],
[["nightmares"],["nightmares","كوابيس"]],
[["hallucinations","hearing voices"],["hallucinations","hearing voices","يسمع اصوات","يشوف اشياء مش موجوده","هلاوس"]],
[["paranoid"],["paranoid","يعتقد الناس ضده","شكاك في الناس"]],
[["grandiosity","grandiose"],["grandiose","يعتقد عنده قدرات خاصه","افكار عظمه"]],
[["racing thoughts"],["racing thoughts","افكاره سريعه","افكار متسارعه"]],
[["pressured speech","talking fast"],["pressured speech","يتكلم بسرعه كثير","كلامه سريع ما يوقف"]],
[["anhedonia","lost interest"],["lost interest","ما عاد يستمتع","فقد الاهتمام"]],
[["guilt","worthless"],["feeling worthless","احساس بالذنب","يحس نفسه بلا قيمه"]],
[["cannot concentrate","concentration poor"],["cannot concentrate","ما يركز","تشتت انتباه","صعوبه تركيز"]],
[["disoriented"],["disoriented","مش عارف هو فين","تايه عن المكان والزمان"]],
[["agitated"],["agitated","هياج","مش مستقر","متحرك كثير"]],
[["withdrawn"],["withdrawn","منعزل","انسحب من الناس"]],
[["binge eating"],["binge eating","نوبات اكل كثير","ياكل بشراهه"]],
[["purging","vomiting after eating"],["self induced vomiting","يرجع نفسه بعد الاكل"]],
[["fear of weight gain"],["fear of weight gain","خوف من زياده الوزن","يخاف يسمن"]],
[["body image","feels fat"],["body image","يشوف نفسه سمين"]],
[["needs drink morning","craving alcohol"],["morning drinking","يشرب من الصبح","يحتاج خمر عشان يهدا"]],
[["withdrawal shakes"],["withdrawal shakes","رعشه لما يوقف الشرب"]],
[["injecting drugs","needle sharing"],["injecting drugs","يتعاطي بالحقن","يشارك ابر"]],
[["overdose taken","tablets taken"],["overdose","اخد جرعه زائده","بلع حبوب كثير"]],
[["cut himself","cut herself","self harm cuts"],["cut himself","جرح نفسه","يقطع ايده"]],
[["suicidal thoughts","want to die"],["suicidal thoughts","افكار انتحار","يفكر يموت نفسه","ما يبي يعيش"]],
[["bereavement","grief"],["bereavement","فقد عزيز","مات له قريب","حزن علي وفاه"]],
[["job loss","financial stress"],["job loss","فقد وظيفته","ضغط مادي","مشاكل فلوس"]],
[["domestic abuse","partner hits"],["domestic abuse","زوجها يضربها","عنف اسري","يتعرض للضرب في البيت"]],
[["keeps falling","falls recurrent"],["keeps falling","يقع كثير","سقوط متكرر"]],
[["fear of falling"],["fear of falling","خوف من السقوط"]],
[["walking aid","uses stick"],["walking stick","يستخدم عصا","يمشي بعكاز"]],
[["faecal incontinence","bowel leakage"],["fecal incontinence","سلس براز","ما يمسك البراز"]],
[["cannot chew","dentures"],["cannot chew","ما يقدر يمضغ","مشاكل اسنان وطقم"]],
[["hearing aid"],["hearing aid","سماعه اذن","ضعف سمع"]],
[["lives alone"],["lives alone","عايش لوحده","يسكن وحده"]],
[["carer","caregiver"],["carer","عنده مرافق","مساعده في البيت"]],
[["recent discharge","just discharged"],["recently discharged","طلع من المستشفي قريب","خرج من التنويم"]],
[["frequent admissions"],["frequent admissions","يدخل المستشفي كثير","تنويم متكرر"]],
[["vaccinated","immunisation"],["vaccinated","مطعم","اخد التطعيم"]],
[["unvaccinated"],["unvaccinated","مش مطعم","ما اخد تطعيمات"]],
[["mosquito"],["mosquito bites","لدغات ناموس","قرص بعوض"]],
[["tick bite"],["tick bite","لدغه قراد"]],
[["fresh water swimming"],["freshwater swimming","سبح في بحيره","سباحه في ماء عذب"]],
[["unpasteurised","raw milk"],["raw milk","حليب غير مبستر","لبن خام"]],
[["undercooked meat"],["undercooked meat","لحم مش مستوي","اكل لحم ني"]],
[["recent antibiotics"],["recent antibiotics","اخد مضاد حيوي قريب"]],
[["chemotherapy"],["chemotherapy","علاج كيماوي","ياخد كيماوي"]],
[["immunosuppressed"],["immunosuppressed","مناعته ضعيفه","مثبط مناعه"]],
[["neutropenic"],["neutropenic","نقص عدلات","كريات بيضاء نازله"]],
[["central line","picc line"],["central line","قسطره وريديه مركزيه","لاين مركزي"]],
[["urinary catheter","foley"],["urinary catheter","قسطره بوليه","فولي"]],
[["stoma","colostomy","ileostomy"],["stoma","colostomy","فغر","كيس اخراج","ستوما"]],
[["dialysis"],["dialysis","غسيل كلي","يغسل كلي"]],
[["transplant"],["transplant","زراعه عضو","زارع كلي"]],
[["prosthetic joint","joint replacement"],["joint replacement","مفصل صناعي","غير مفصل"]],
[["pacemaker"],["pacemaker","منظم ضربات قلب","جهاز قلب"]],
[["stent"],["stent","دعامه قلب","ركب دعامه"]],
[["bypass surgery","cabg"],["bypass surgery","عمليه قلب مفتوح","مجازاه قلبيه"]],
[["valve replacement"],["valve replacement","غير صمام قلب","صمام صناعي"]],
[["insulin"],["insulin","انسولين","ياخد انسولين"]],
[["metformin"],["metformin","ميتفورمين","منظم سكر"]],
[["inhaler","puffer"],["inhaler","بخاخ صدر","يستخدم بخاخ"]],
[["nebuliser","nebulizer"],["nebulizer","جلسه بخار","نيبولايزر"]],
[["home oxygen"],["home oxygen","اكسجين في البيت"]],
[["cpap"],["cpap","جهاز ضغط هوائي","سيباب"]],
[["ace inhibitor","ramipril","lisinopril"],["ace inhibitor","راميبريل","دواء ضغط"]],
[["beta blocker","bisoprolol"],["beta blocker","بيسوبرولول","حاصر بيتا"]],
[["statin","atorvastatin"],["statin","اتورفاستاتين","دواء كوليسترول"]],
[["aspirin","-allergy"],["aspirin","اسبرين"]],
[["clopidogrel"],["clopidogrel","كلوبيدوجريل"]],
[["apixaban","rivaroxaban"],["apixaban","rivaroxaban","مميع حديث"]],
[["nsaid","ibuprofen","diclofenac"],["ibuprofen","diclofenac","بروفين","فولتارين","مضاد التهاب"]],
[["opioid","morphine","tramadol"],["morphine","tramadol","مورفين","ترامادول","مسكن قوي"]],
[["paracetamol"],["paracetamol","بنادول","باراسيتامول"]],
[["penicillin allergy"],["penicillin allergy","حساسيه بنسلين"]],
[["contrast allergy"],["contrast allergy","حساسيه صبغه اشعه"]],
[["nut allergy","peanut allergy"],["nut allergy","حساسيه مكسرات","حساسيه فول سوداني"]],
[["st elevation","st depression"],["st elevation","تخطيط فيه ارتفاع","رسم قلب متغير"]],
[["troponin raised","troponin positive"],["troponin raised","تروبونين مرتفع","انزيمات قلب مرتفعه"]],
[["d-dimer"],["d dimer","دي دايمر"]],
[["ct scan","ct head","ct chest"],["ct scan","اشعه مقطعيه","سي تي"]],
[["mri"],["mri","رنين مغناطيسي"]],
[["ultrasound"],["ultrasound","سونار","موجات فوق صوتيه","التراساوند"]],
[["chest x","cxr"],["chest x ray","اشعه صدر","اكس راي"]],
[["blood culture"],["blood culture","مزرعه دم"]],
[["dipstick","nitrites"],["urine dipstick","شريط بول","تحليل بول سريع"]],
[["ketones"],["ketones","كيتونات","اسيتون في البول"]],
[["lactate"],["lactate","لاكتات مرتفع"]],
[["crp raised"],["crp raised","بروتين التهاب مرتفع","سي ار بي عالي"]],
[["white cells high","leucocytosis"],["white cells high","كريات بيضاء مرتفعه"]],
[["platelets low","thrombocytopenia"],["platelets low","صفايح نازله","نقص صفايح"]],
[["low haemoglobin","hb low"],["low hemoglobin","هيموجلوبين نازل","فقر دم"]],
[["sodium low","hyponatraemia"],["sodium low","صوديوم نازل"]],
[["sodium high","hypernatraemia"],["sodium high","صوديوم عالي"]],
[["potassium high","hyperkalaemia"],["potassium high","بوتاسيوم عالي"]],
[["potassium low","hypokalaemia"],["potassium low","بوتاسيوم نازل"]],
[["calcium high","hypercalcaemia"],["calcium high","كالسيوم عالي"]],
[["calcium low","hypocalcaemia"],["calcium low","كالسيوم نازل"]],
[["creatinine raised"],["creatinine raised","كرياتينين مرتفع","وظائف كلي مرتفعه"]],
[["liver enzymes raised","transaminases"],["liver enzymes raised","انزيمات كبد مرتفعه"]],
[["bilirubin raised"],["bilirubin raised","بيليروبين مرتفع","صفراء مرتفعه"]],
[["albumin low"],["albumin low","البومين نازل"]],
[["hba1c"],["hba1c","سكر تراكمي"]],
[["psa raised","psa high"],["psa raised","تحليل بروستاتا مرتفع"]],
[["cholesterol high","ldl high"],["cholesterol high","كوليسترول عالي","دهون مرتفعه"]],
[["proteinuria"],["proteinuria","بروتين في البول","زلال بول"]],

[["hot and red","red, hot","hot joint"],["hot swollen joint","سخنه ومتورمه","حار ومتورم","احمر وسخن","مفصل حار متورم"]],
[["hair coming out","hair loss"],["hair loss","تساقط شعر","شعرها يطيح","شعره يقع","شعر يطيح بكميات"]],
[["bald patch"],["bald patches","فراغات شعر","بقع صلع","صلع موضعي"]],
[["appetite gone","no hunger"],["no appetite","شهيته مسدوده","ما له نفس للاكل","فقدان شهيه","ما يشتهي الاكل"]],
[["weight lost","lost weight"],["lost weight","نقص وزنه","خس وزن","وزنه نزل"]],
[["eating less","less than half"],["eating less","اكله قل","ياكل قليل","قله اكل","ياكل اقل من نص اكله"]],
[["total blackout","lost vision","vision loss"],["lost vision","فقد البصر","راح نظره","عمى مفاجي","ما يشوف خالص"]],
[["no eye pain"],["!بدون الم عين","!ما في الم في العين","!painless eye"]],
[["proximal weakness","hard to rise"],["hard to rise","صعب يقوم من الكرسي","صعوبه رفع اليدين","ضعف قريب"]],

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
  if(post&&post.a===te){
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
  /* idiom ما له نفس (no appetite/desire): negation is spent on نفس,
     findings after it are positive: ما له نفس للاكل ونقص وزنه */
  if(/^(ما|مش|مو)$/.test(cue.phrase)&&between[0]==="له"&&between[1]==="نفس")return res;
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
    if(v.length>=3&&v[0]==="و"&&!WSTART[v]){out.push("و");v=v.slice(1)}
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
      /* short tokens (MI, PE, O2): whole-word match only — a 2-letter
         prefix matches "minimal"/"mild"/"peripheral" and suggests the
         wrong finding. Longer tokens keep prefix/substring matching. */
      var short=t.length<=2;
      if(T.hay.split(" ").some(function(w){return short?w===t:w.indexOf(t)===0}))score+=3;
      else if(!short&&T.hay.indexOf(t)>-1)score+=2;
      else if(T.terms.some(function(term){return term===canonAr(t)||term.split(" ").some(function(w){return short?w===canonAr(t):w.indexOf(canonAr(t))===0})}))score+=3;
      else if(!short&&T.terms.some(function(term){return term.indexOf(t)>-1}))score+=1;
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
var SYNW={ache:["pain"],aches:["pain"],aching:["pain"],hurt:["pain"],hurts:["pain"],hurting:["pain"],sore:["pain"],
swollen:["swell","swelling"],puffy:["swell","swelling"],bloated:["distension","bloat"],winded:["breathless"],
tired:["fatigue"],exhausted:["fatigue"],dizzy:["dizziness"],fainted:["syncope","faint"],
throwing:["vomit"],puking:["vomit"],runny:["diarrhoea","discharge"],loose:["diarrhoea"],
blocked:["obstruction","retention","constipation"],stuck:["retention","obstruction"],leaking:["incontinence","leak"],
shaking:["tremor","rigor"],shivering:["rigor","chills"],sweaty:["sweating"],clammy:["sweating"],
yellow:["jaundice"],pale:["pallor"],red:["erythema","redness"],
weak:["weakness"],numb:["numbness"],tingling:["paraesthesia","numbness"],blurry:["blurred"],
ringing:["tinnitus"],itchy:["itch","itching"],lumpy:["lump"],bump:["lump"],
peeing:["urine","urinary"],pee:["urine"],poo:["stool"],poop:["stool"],belly:["abdominal"],tummy:["abdominal"],
breathing:["breath","respiratory"],coughing:["cough"],wheezy:["wheeze"],
sleepy:["somnolence","sleepiness"],forgetful:["memory"],confused:["confusion"],sad:["depress","mood"],
worried:["anxiety"],scared:["anxiety"],thirsty:["thirst","polydipsia"],
hungry:["appetite"],heavy:["pressure"],tight:["pressure","tightness"],
burning:["burn","dysuria"],stabbing:["sharp"],crushing:["pressure"],squeezing:["pressure"],
radiating:["radiation","radiates"],spreading:["radiation","spread"],shooting:["radiation"]};
function stemW(w){w=String(w||"");
  if(w.length>5&&/ing$/.test(w))w=w.slice(0,-3);
  else if(w.length>4&&/ed$/.test(w))w=w.slice(0,-2);
  else if(w.length>4&&/es$/.test(w))w=w.slice(0,-2);
  else if(w.length>3&&/s$/.test(w)&&!/ss$/.test(w))w=w.slice(0,-1);
  if(w.length>4&&/e$/.test(w))w=w.slice(0,-1);
  return w}
function parseFree(text,items,ccName){
  var cls=clauses(text), best={}, matchedSpans=[];
  var itemDf={};items.forEach(function(x){var seen={};
    toks((x.label||"")+" "+(x.phrase_pos||"")).forEach(function(t){var s=stemW(t);
      if(!seen[s]){seen[s]=1;itemDf[s]=(itemDf[s]||0)+1}})});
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
    /* Context decides ambiguous words: «بالفحص تعرق وبارد» is the
       examination sign cold/clammy, not the trigger Cold weather;
       «البرد يثيره» is the trigger, not a sign. Exam cue words are
       فحص after canon (بالفحص/فحصه) or exam/o/e; trigger cues are
       يثير/يزيد مع/جو بارد or cold weather/trigger in English. */
    var examCue=/(^| )(فحص|exam|examination|o e)( |$|:)/.test(ncl)||/\bo\/e\b/i.test(cl);
    var trigCue=/(يثير|يزيد مع|جو بارد|طقس بارد|هوا بارد|cold weather|cold wind|trigger|provoked)/.test(ncl);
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
      /* label/phrase token overlap, derived from the item itself:
         stemming + patient synonym words (ache/hurt->pain, swollen->
         swelling) so every item of the current complaint is reachable
         in English even without a concept entry; a single distinctive
         token (rare within this complaint) suffices at medium score. */
      var lt=toks((x.label||"")+" "+(x.phrase_pos||"")).filter(function(t){return t.length>2});
      var ct=toks(cl), ctStem=ct.map(stemW), inter=[];
      lt.forEach(function(t){var st=stemW(t);
        if(ctStem.indexOf(st)>-1||ct.some(function(c){return (SYNW[c]||[]).indexOf(st)>-1}))inter.push(t)});
      var uniq={};inter=inter.filter(function(t){return uniq[t]?false:(uniq[t]=1)});
      if(inter.length>=2&&inter.length>=Math.min(3,lt.length)){var s2=3+inter.length;if(s2>score){score=s2;hitTerm=inter.join(" ")}}
      else if(inter.length===1&&inter[0].length>=6&&lt.length<=3){if(4>score){score=4;hitTerm=inter[0]}}
      else if(inter.length===1&&inter[0].length>=4&&(itemDf[stemW(inter[0])]||99)<=2){
        if(4.2>score){score=4.2;hitTerm=inter[0]}}
      if(score<4)return;
      if(examCue&&!trigCue&&x._part==="H"&&/weather|trigger/i.test((x.label||"")+" "+(x.group||"")))return;
      if(trigCue&&!examCue&&x._part==="E"&&/clammy|cold/i.test(x.label||"")&&/بارد|cold/.test(hitTerm))return;
      if(examCue&&x._part==="E")score+=1.5;
      var pos=hitPos>-1?hitPos:ncl.indexOf(hitTerm.split(" ")[0]);
      var inherent=/^(not|no|none|never)\b/i.test(x.label||"")||/^!/.test(hitTerm);
      var pol=inherent?{neg:false,ambiguous:false,note:""}:polarityAt(ncl,Math.max(0,pos),Math.max(0,pos)+hitTerm.length);
      var mixedPol=false;
      if(!inherent&&!pol.ambiguous){
        var _from=0;
        while(true){
          var _k=ncl.indexOf(hitTerm,_from);
          if(_k<0)break;
          if(polarityAt(ncl,_k,_k+hitTerm.length).neg!==pol.neg){mixedPol=true;break;}
          _from=_k+1;
        }
      }
      var conf=fuzzy?"low":(score>=7?"high":(score>=5?"medium":"low"));
      if(hitTerm==="pressure"){
        var _bp=ncl.indexOf("blood pressure");
        if(_bp>-1){
          var _gen=false,_from=0;
          while(true){var _k=ncl.indexOf("pressure",_from);if(_k<0)break;if(_k<_bp||_k>=_bp+14){_gen=true;break}_from=_k+1;}
          if(!_gen)return;
        }
      }
      cand.push({x:x,id:x.id,label:x.label,group:x.group,score:score,term:hitTerm,polarity:pol.neg?2:1,
        clause:cl,phrase:cl.trim(),confidence:conf,ambiguous:!!pol.ambiguous||mixedPol,
        note:(mixedPol?"mentioned both ways — check":"")+(pol.note?(mixedPol?" · ":"")+pol.note:""),
        conflict:mixedPol||undefined,fuzzy:fuzzy});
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
  /* same finding mentioned both ways ("fever and no fever"): keep the
     strongest but flag it — the sheet leaves it unchecked instead of
     silently recording one polarity. */
  var polSeen={};
  cand.filter(function(c){return !c.genericDrop}).forEach(function(c){
    (polSeen[c.id]=polSeen[c.id]||{});
    polSeen[c.id][c.polarity]=1;
  });
  out.forEach(function(o){
    if(polSeen[o.id]&&polSeen[o.id][1]&&polSeen[o.id][2]){
      o.conflict=true;o.ambiguous=true;
      o.note=(o.note?o.note+" · ":"")+"mentioned both ways — check";
    }
  });
  /* a negated qualifier elsewhere ("diarrhoea, no blood") must not leave
     a compound finding ("Bloody diarrhoea: Yes") unchallenged: if a
     distinctive word from the item's own label is negated anywhere in
     the text, flag the suggestion for review. */
  out.forEach(function(o){
    if(o.polarity!==1||o.ambiguous)return;
    var lt=toks((o.x.label||"")+" "+(o.x.phrase_pos||"")).filter(function(t){return t.length>3});
    var hitToks=toks(o.term||"");
    var flagged=false;
    lt.forEach(function(t){
      if(flagged)return;
      var st=stemW(t);
      if((itemDf[st]||99)>3)return;
      if(hitToks.some(function(h){return stemW(h)===st}))return;
      var vars=[st],vy=st.replace(/y$/,"");
      if(vy!==st&&vy.length>=4)vars.push(vy);
      vars.forEach(function(v){
        if(flagged)return;
        cls.forEach(function(cl){
          if(flagged)return;
          var nc=canonAr(cl),offs=tokOffsets(nc);
          offs.forEach(function(tk){
            if(flagged)return;
            if(tk.t!==v&&stemW(tk.t)!==v)return;
            if(polarityAt(nc,tk.i,tk.i+tk.t.length).neg)flagged=true;
          });
        });
      });
    });
    if(flagged){o.ambiguous=true;o.note=(o.note?o.note+" · ":"")+"part of this finding was negated — check";}
  });
  var seenTerm={};
  out.slice().sort(function(a,b){return (a.x._part==="E"?1:0)-(b.x._part==="E"?1:0)||b.score-a.score}).forEach(function(o){
    var k=o.term+"|"+o.polarity;
    if(seenTerm[k]&&seenTerm[k].x._part!==o.x._part)o.dup=true;
    else if(!seenTerm[k])seenTerm[k]=o;
  });
  out.sort(function(a,b){return b.score-a.score||String(a.label).localeCompare(String(b.label))});
  out=out.slice(0,16);
  /* unmatched content words, shown to the user, never swallowed */
  var used={};
  matchedSpans.forEach(function(s){canonAr(s).split(" ").forEach(function(w){used[w]=1})});
  NEGPRE.concat(NEGPOST).forEach(function(n){canonAr(n).split(" ").forEach(function(w){used[w]=1})});
  var dur=parseDuration(text);
  var unmatched=toks(canonAr(text)).filter(function(t){
    return !used[t]&&t.length>1&&!/^\d+$/.test(t)&&!(t in NUMW)&&
      !/^(دقيقه|دقائق|ساعه|ساعات|ساعتين|يوم|ايام|يومين|اسبوع|شهر|سنه|minutes|hours|days|weeks|months|years|منذ|قبل|لها|له|صار|صارلها|صارله|since|for|ago|last|over|under|more|than|very|really|quite|جدا|كثير|قليل|شوي|شويه|فحص|اطلب|طلبنا|طلب|عملنا|سوينا|عمل|exam|examination|ordered|requested|done|sent|given)$/.test(t);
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
"Chest pain":"cp|pe|mi|acs|angina|heart attack|chest pain|الم صدر|وجع صدر|الم في الصدر|صدري يوجعني|الم صدري|ذبحه|ذبحه صدريه",
"Shortness of breath":"sob|pe|dyspnea|dyspnoea|breathless|shortness of breath|pneumonia|ضيق نفس|ضيق تنفس|كتمه|نهجان|ضيقه صدر|نفسه ضيق|التهاب رئوي",
"Blue lips":"cyanosis|blue lips|ازرقاق شفايف|شفايف زرقا|زرقه",
"Blue fingers":"blue fingers|cyanosis|اصابع زرقا|ازرقاق اصابع",
"Cough":"cough|coughing|pneumonia|كحه|سعال|يكح|كحة|التهاب رئوي|ذات الرئه",
"Wheezing":"wheeze|wheezing|صفير صدر|ازيز|صدره يصفر",
"Hemoptysis":"haemoptysis|hemoptysis|coughing blood|نفث دم|دم مع الكحه|يكح دم",
"Palpitations":"palpitations|racing heart|خفقان|رفرفه|قلبه يدق بسرعه",
"Syncope":"loc|syncope|fainted|blackout|passed out|اغماء|غمي عليه|فقدان وعي|دوخه ووقع",
"Leg swelling":"leg swelling|swollen leg|dvt|deep vein thrombosis|تورم رجل|تورم ساق|رجله متورمه|جلطه رجل|جلطه في الرجل",
"High BP":"htn|hypertension|high bp|high blood pressure|ضغط عالي|ارتفاع ضغط|ضغط مرتفع",
"Low BP":"hypotension|low bp|low blood pressure|ضغط واطي|ضغط منخفض|ضغطه نازل",
"Abdominal pain":"abdo pain|tummy ache|stomach ache|appendix|appendicitis|الم بطن|وجع بطن|مغص|بطني يوجعني|زايده|زايده دوديه|الزايده",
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
"Dyspepsia":"indigestion|dyspepsia|heartburn|gerd|gord|reflux|عسر هضم|حموضه|حرقه معده|ارتجاع",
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
"Dysuria":"dysuria|uti|urinary tract infection|burning urine|burning when peeing|حرقان بول|حرقان عند التبول|التهاب بول|التهاب مجري البول",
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
    else if(nq.length>=4&&nn.indexOf(nq)>-1){score=65;why=name}
    var syns=(CCSYN[name]||"").split("|");
    var rawQ=String(q||"").toLowerCase().replace(/[^a-z0-9]/g,"");
    if(rawQ.length>=2&&syns.some(function(syn){return syn.toLowerCase().replace(/[^a-z0-9]/g,"")===rawQ})){if(95>score){score=95;why=rawQ}}
    syns.forEach(function(syn){
      if(!syn)return;
      var ns=canonAr(syn), sc=0;
      if(ns===nq)sc=95;
      else if(ns.indexOf(nq)===0&&nq.length>=3)sc=80;
      else if(nq.length>=3&&ns.split(" ").some(function(w){return w.indexOf(nq)===0}))sc=70;
      else if(nq.length>=4&&ns.indexOf(nq)>-1)sc=60;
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
/* Plan items mentioned in free text: explicit orders/tests only.
   Prohibition rows are never suggested; plan suggestions are shown
   unchecked by default (an order is a decision, not a finding).
   Red flags are not ticked from text: they derive from the findings
   themselves, so confirming a finding raises its flag automatically. */
var PLANKW=[["ecg","ecg|ekg|تخطيط قلب|تخطيط|رسم قلب"],["troponin","troponin|تروبونين"],
["chest x","cxr|chest x ray|x ray|اشعه صدر|اكس راي"],["cxr","cxr|chest x ray|x ray|اشعه صدر|اكس راي"],
["x-ray","x ray|اشعه|اكس راي"],
["ct","ct|ct scan|cat scan|اشعه مقطعيه|مقطعيه"],["mri","mri|رنين مغناطيسي|رنين"],
["ultrasound","ultrasound|sonogram|سونار|التراساوند|موجات فوق صوتيه"],["sonogram","ultrasound|sonogram|سونار"],
["cbc","cbc|fbc|full blood count|صوره دم"],["lft","lft|lfts|liver function|وظائف كبد"],
["tft","tft|tfts|thyroid function|وظائف درقيه"],["u e","u e|urea|electrolytes|وظائف كلي|املاح"],
["abg","abg|blood gas|غازات دم"],["vbg","vbg|blood gas|غازات دم"],
["dipstick","dipstick|urinalysis|تحليل بول|شريط بول"],
["aspirin","aspirin|اسبرين"],["oxygen","oxygen|o2|اكسجين"],["iv access","iv access|كانيولا"],
["bloods","bloods|blood tests|تحاليل دم|فحوصات دم"],["fbc","fbc|cbc|full blood count|صوره دم"],
["glucose","glucose|blood sugar|قياس سكر|سكر الدم"],["antibiotic","antibiotic|مضاد حيوي"],["analgesia","analgesia|مسكن"],
["antiemetic","antiemetic|مضاد قيء"],["fluids","iv fluids|fluids|محاليل وريديه|سوائل وريديه|محاليل"],
["admit","admit|admission|تنويم|ادخال المستشفي|حجز"],["refer","refer|referral|تحويل|احاله"],["senior","senior review|مراجعه استشاري"],
["monitor","monitor|مونيتور"],["catheter","catheter|قسطره"],["urinalysis","urinalysis|dipstick|تحليل بول|شريط بول"],
["culture","culture|blood culture|مزرعه|مزرعه دم"],["echo","echo|echocardiogram|ايكو|موجات قلب|سونار قلب"],["d dimer","d dimer|دي دايمر"],
["blood gas","blood gas|abg|vbg|غازات دم"],["lactate","lactate|لاكتات"],["ketones","ketones|كيتون"],
["steroid","steroid|كورتيزون"],["nebuliser","nebuliser|nebulizer|جلسه بخار"],["insulin","insulin|انسولين"],
["anticoagulant","anticoagulant|مميع"],["thrombolysis","thrombolysis|مذيب جلطه"],["surgery","surgery|عمليه جراحيه"]];
function parsePlan(text,PL,partsFn){
  if(!PL||!PL.length)return[];
  var t=" "+canonAr(text)+" ", out=[];
  PL.forEach(function(p){
    if(p.lt==="proh"||p.hid||p.pt)return;
    var lab=norm(p.l), hit="";
    PLANKW.forEach(function(kw){
      if(lab.indexOf(kw[0])<0)return;
      kw[1].split("|").forEach(function(term){
        var ct=canonAr(term);
        if(ct&&t.indexOf(" "+ct+" ")>-1&&ct.length>hit.length)hit=term;});
    });
    if(!hit){
      var lt=toks(p.l).filter(function(w){return w.length>3});
      var ct2=toks(text), inter=lt.filter(function(w){return ct2.indexOf(w)>-1});
      if(lt.length>=2&&inter.length>=2&&inter.length>=Math.ceil(lt.length*0.6))hit=inter.join(" ");
    }
    if(hit){
      var parts=null;
      try{parts=partsFn?partsFn(p.l):null}catch(e){}
      if(parts&&parts.length>1){
        var matched=parts.filter(function(part){
          var np=norm(part);
          return PLANKW.some(function(kw){return np.indexOf(kw[0])>-1&&kw[1].split("|").some(function(term){var ct=canonAr(term);return ct&&t.indexOf(" "+ct+" ")>-1})})
            ||toks(part).filter(function(w){return w.length>3}).some(function(w){return toks(text).indexOf(w)>-1});
        });
        (matched.length?matched:parts).forEach(function(part){
          out.push({label:part,parent:p.l,group:p.g,term:hit});
        });
      }else out.push({label:p.l,group:p.g,term:hit});
    }
  });
  out=out.filter(function(o){return o.label.length<=90});
  var seen={},dedup=[];
  out.forEach(function(o){var k=(typeof plSynCanon==="function"?plSynCanon(o.label):o.label);if(!seen[k]){seen[k]=1;dedup.push(o)}});
  dedup.sort(function(a,b){return a.label.length-b.label.length});
  return dedup.slice(0,8);
}
/* Explicit numbers for numeric fields that exist in this complaint
   (pain score, temperature, SpO2, glucose, Hb, electrolytes...). */
var NUMKW=[["pain","pain score|pain|الم|وجع"],["temp","temperature|temp|حراره"],["spo2","spo2|sats|oxygen saturation|اكسجين|تشبع"],
["gluc","glucose|sugar|سكر"],["glucose","glucose|sugar|سكر"],["hb","haemoglobin|hemoglobin|hb|هيموجلوبين"],["k","potassium|بوتاسيوم"],
["na","sodium|صوديوم"],["creat","creatinine|كرياتينين"],["crp","crp"],["ca","calcium|كالسيوم"],
["bmi","bmi"],["wt","weight|وزن"],["pef","peak flow"],["iop","eye pressure|ضغط عين"]];
function parseNums(text,NUM){
  if(!NUM||!NUM.length)return[];
  var raw=String(text||""), out=[];
  var pm=raw.match(/(\d+(?:\.\d+)?)\s*\/\s*10\b/);
  NUM.forEach(function(n){
    var key=n.k.replace(/^n_/,"");
    var kw=null;NUMKW.forEach(function(k){if(k[0]===key)kw=k[1]});
    if(key==="pain"&&pm){out.push({k:n.k,label:n.label,value:pm[1]});return}
    if(!kw)return;
    var terms=kw.split("|");
    for(var i=0;i<terms.length;i++){
      var re=new RegExp("(?:^|[^a-z0-9])"+terms[i].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[^0-9]{0,12}(\\d+(?:\\.\\d+)?)","i");
      var m=raw.match(re);
      if(m){out.push({k:n.k,label:n.label,value:m[1]});return}
    }
  });
  return out;
}
window.QIN={norm:norm,search:search,parseFree:parseFree,parseDuration:parseDuration,parsePlan:parsePlan,parseNums:parseNums,order:order,CONCEPTS:CONCEPTS,ccSearch:ccSearch,CCSYN:CCSYN};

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
  var box=document.getElementById("qinsug");
  if(box)box.innerHTML='<p class="hint">Quick entry hit an error — tap the findings below instead.</p>';
}
var FREE={text:"",res:null,checked:{},keep:{},planKeep:{}};
function escQ(s){return typeof A().esc==="function"?A().esc(s):String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function itemsFor(part){return part==="H"?A().CP2.H:A().CP2.E}
/* Free-text entry is ONE button at the top of the case form, beside
   Calcs / Notes / Summary / Full (3.10.6, Nasser:
   not a button inside every box showing only that box). It opens a
   sheet whose search suggests from EVERY section of the current
   complaint together — history, past history, examination, red flags
   (derived, never ticked from text) and plan — live as you type, and
   a full sentence is parsed across all of them too. Nothing is saved
   without confirmation. The button markup lives in coachApply's
   step bar in index.html (data-qinopen="ALL"); there are no
   per-section buttons or per-section search boxes any more. */
function qinSection(x){
  if(x&&x._part==="E")return "Examination";
  var g=(x&&x.group)||"", D=A().CP2||{};
  if((D.PMH||[]).indexOf(g)>-1||g===D.FH||g===D.PSH||
     /past history|past surgical|family history|drugs and allergy/i.test(g))
    return "Past history";
  return "History";
}
var QINSEC={"History":0,"Past history":1,"Examination":2};
function qinRfIds(w,out){
  if(!w)return out;
  if(typeof w==="string"){out.push(w);return out}
  if(Array.isArray(w)){w.forEach(function(v){qinRfIds(v,out)});return out}
  ["any","all","not"].forEach(function(k){qinRfIds(w[k],out)});
  return out;
}
/* Red flags that the currently suggested positive findings would
   raise, plus flags whose own label matches a short search. Display
   only: flags derive from confirmed findings, never ticked here. */
function qinFlags(suggestions,text){
  var D=A().CP2||{}, out=[], short=toks(text).length<=3;
  (D.RF||[]).forEach(function(r){
    if(r.hid)return;
    var ids=qinRfIds(r.when,[]), fed=[];
    suggestions.forEach(function(sg){
      if(sg.polarity===1&&ids.indexOf(sg.id)>-1&&fed.indexOf(sg.label)<0)fed.push(sg.label);
    });
    var labelHit=short&&text.trim().length>=2&&search([{label:r.label}],text).length>0;
    if(fed.length||labelHit)out.push({label:r.label,fedBy:fed});
  });
  return out.slice(0,6);
}
function qinSheet(){
  var sh=document.getElementById("qinsheet");
  if(!sh){
    sh=document.createElement("div");sh.id="qinsheet";sh.className="sheet hide";
    sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");sh.setAttribute("aria-label","Smart entry");
    document.body.appendChild(sh);
  }
  return sh;
}
/* Microphone dictation: removed from the UI in 3.10.7 at Nasser's
   request — recognition quality was poor and it had no need now.
   The handler below is kept intact so it can return later by
   flipping this one flag back to true. */
var QIN_MIC=false;
function qinOpen(part){
  var sh=qinSheet();
  var mic=(QIN_MIC&&(window.SpeechRecognition||window.webkitSpeechRecognition))?'<button type="button" class="btn s mini" data-qinmic="1" aria-label="Dictate">🎙 Dictate</button>':"";
  sh.innerHTML='<div class="qinpanel"><div class="sheethead"><b>Smart entry</b>'+
    '<button type="button" class="btn mini" data-qinclose="1">Close</button></div>'+
    '<div class="sheetbody"><p class="hint">Search, or write one sentence. Nothing is saved until you confirm.</p>'+
    (A().CP2?
    '<textarea id="qintext" rows="3" style="width:100%;box-sizing:border-box" '+
    'placeholder="e.g. ألم صدري ضاغط من ساعتين يمتد لليد اليسرى مع تعرق، مافي ضيق تنفس، بالفحص تعرق وخرخرة، عملنا تخطيط قلب وتروبونين">'+escQ(FREE.text)+'</textarea>'+
    '<div class="qinrow"><button type="button" class="btn s mini" data-qinsuggest="1">Suggest findings</button>'+mic+'</div>'+
    '<div id="qinsug">'+(FREE.res?qinSugHTML():"")+'</div>'
    :'<p class="hint">Pick a complaint first.</p>')+'</div></div>';
  sh.classList.remove("hide");
  if(document.body&&document.body.style)document.body.style.overflow="hidden";
  sh.scrollTop=0;
  var ta=document.getElementById("qintext");if(ta&&ta.focus)try{ta.focus()}catch(e){}
}
function qinClose(){
  var sh=document.getElementById("qinsheet");
  if(sh)sh.classList.add("hide");
  if(document.body&&document.body.style)document.body.style.overflow="";
}
window.qinOpen=qinOpen;window.qinClose=qinClose;
function qinSugHTML(){
  var r=FREE.res;if(!r)return"";
  if(!r.suggestions.length&&!r.duration&&!(r.plan&&r.plan.length)&&!(r.nums&&r.nums.length)&&!(r.flags&&r.flags.length))
    return '<p class="hint">No findings matched. Try other words, or tap the chips below.'+(r.unmatched.length?' Not matched: '+escQ(r.unmatched.join("، ")):"")+'</p>';
  var h='<div class="lbl xl">Review, then confirm — راجع ثم أكّد</div>';
  var lastPart="";
  r.suggestions.forEach(function(s,i){
    var part=qinSection(s.x);
    if(part!==lastPart){lastPart=part;h+='<div class="lbl xl qinsec" data-part="'+part+'" style="margin-top:10px">'+part+'</div>'}
    var cur=(A().draft.qa||{})[A().cpq(s.id)]||0;
    var already=cur===s.polarity;
    h+='<label class="qinsugrow"><input type="checkbox" data-qinpick="'+i+'"'+(FREE.checked[i]&&!already?" checked":"")+(already?" disabled":"")+'>'+
      '<span class="pill '+(s.polarity===1?"":"neg")+'">'+(s.polarity===1?"Yes":"No")+'</span> '+
      '<b>'+escQ(s.label)+'</b> <small class="muted">'+escQ(s.group||"")+' · “'+escQ(s.phrase||s.term)+'” · '+(s.confidence||"")+' confidence'+(s.ambiguous?' · ⚠ '+(s.note||"ambiguous — check"):"")+(s.fuzzy?' · spelling match':"")+
      (s.conflict?' · alternative in same group — check only if this is the one':"")+(s.dup?' · same finding on exam — check if you found it there too':"")+(already?" · already set":"")+'</small></label>';
  });
  if(r.flags&&r.flags.length){
    h+='<div class="lbl xl qinsec" data-part="Red flags" style="margin-top:10px">Red flags — follow confirmed findings</div>';
    r.flags.forEach(function(fl){
      h+='<div class="qinsugrow"><span class="pill red">⚠ Flag</span> <b>'+escQ(fl.label)+'</b> <small class="muted">'+
        (fl.fedBy.length?'raised by: '+escQ(fl.fedBy.join(", ")):'matches your search — raised by its findings, not ticked from text')+'</small></div>';
    });
  }
  if(r.plan&&r.plan.length){
    h+='<div class="lbl xl qinsec" data-part="Plan" style="margin-top:10px">Plan mentioned — check only if ordered</div>';
    r.plan.forEach(function(pl,i){
      var already=(A().draft.plan||[]).indexOf(pl.label)>-1;
      h+='<label class="qinsugrow"><input type="checkbox" data-qinplan="'+i+'"'+(FREE.planKeep[pl.label]&&!already?" checked":"")+(already?" disabled":"")+'>'+
        '<span class="pill">Plan</span> <b>'+escQ(pl.label)+'</b> <small class="muted">'+escQ(pl.group||"")+(pl.parent?' · '+escQ(pl.parent):"")+' · “'+escQ(pl.term)+'”'+(already?" · already in plan":"")+'</small></label>';
    });
  }
  if(r.nums&&r.nums.length){
    h+='<div class="lbl xl" style="margin-top:10px">Numbers</div>';
    r.nums.forEach(function(nm,i){
      h+='<label class="qinsugrow"><input type="checkbox" data-qinnum="'+i+'" checked>'+
        '<span class="pill">Number</span> <b>'+escQ(nm.label)+': '+escQ(nm.value)+'</b></label>';
    });
  }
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
  var box=document.getElementById("qinsug");
  if(!A().CP2){if(box)box.innerHTML='<p class="hint">Pick a complaint first.</p>';return}
  if(!FREE.text.trim()){FREE.res=null;FREE.checked={};if(box)box.innerHTML="";return}
  /* preserve the user's own tick/untick choices across live re-renders */
  if(FREE.res){
    FREE.res.suggestions.forEach(function(sg,i){
      var cb=document.querySelector('[data-qinpick="'+i+'"]');
      if(cb&&!cb.disabled)FREE.keep[sg.id+"|"+sg.polarity]=!!cb.checked;
    });
    (FREE.res.plan||[]).forEach(function(pl,i){
      var cb=document.querySelector('[data-qinplan="'+i+'"]');
      if(cb&&!cb.disabled)FREE.planKeep[pl.label]=!!cb.checked;
    });
  }
  A().CP2.H.forEach(function(x){x._part='H'});A().CP2.E.forEach(function(x){x._part='E'});
  FREE.res=parseFree(FREE.text,A().CP2.H.concat(A().CP2.E),A().draft&&A().draft.cc);
  if(typeof A().cpAgeHid==="function")FREE.res.suggestions=FREE.res.suggestions.filter(function(sg){return !A().cpAgeHid(A().draft,sg.id)});
  /* short search (not a sentence): instant hits from every section —
     history, past history, examination and plan together — for the
     words parseFree cannot know (partial words, label words). Low
     confidence, so unchecked until the user chooses them. */
  var short=toks(FREE.text).length<=3&&FREE.text.trim().length>=2;
  if(short){
    var have={};FREE.res.suggestions.forEach(function(sg){have[sg.id]=1});
    var neg=/^\s*(no|not|لا|مافي|ما فيه|بدون|ينفي)\b/i.test(FREE.text);
    search(A().CP2.H.concat(A().CP2.E),FREE.text)
      .filter(function(x){return !have[x.id]&&!x.dep&&!x.hid&&!x.gn&&!x.normal&&!x.hs&&
        !(typeof A().cpAgeHid==="function"&&A().cpAgeHid(A().draft,x.id))})
      .slice(0,8).forEach(function(x){
        FREE.res.suggestions.push({x:x,id:x.id,label:x.label,group:x.group,score:3,
          term:FREE.text.trim(),phrase:FREE.text.trim(),polarity:neg?2:1,
          confidence:"low",ambiguous:false,note:"search match — check if present",fuzzy:false});
      });
  }
  FREE.res.suggestions.sort(function(a,b){
    return (QINSEC[qinSection(a.x)]-QINSEC[qinSection(b.x)])||b.score-a.score});
  FREE.res.plan=parsePlan(FREE.text,A().CP2.PL||[],A().plParts);
  if(typeof A().plGateOut==="function")FREE.res.plan=FREE.res.plan.filter(function(pl){return !A().plGateOut(A().draft,pl.parent||pl.label)});
  if(short){
    var planHave={};FREE.res.plan.forEach(function(pl){planHave[pl.label]=1});
    search((A().CP2.PL||[]).filter(function(pl){return pl.lt!=="proh"&&!pl.hid&&!pl.pt&&!(typeof A().plGateOut==="function"&&A().plGateOut(A().draft,pl.l))})
        .map(function(pl){return{label:pl.l,group:pl.g}}),FREE.text)
      .filter(function(pl){return !planHave[pl.label]&&pl.label.length<=90})
      .slice(0,4).forEach(function(pl){
        var parts=null;try{parts=A().plParts?A().plParts(pl.label):null}catch(e){}
        if(parts&&parts.length>1){
          parts.forEach(function(part){
            if(!planHave[part])FREE.res.plan.push({label:part,parent:pl.label,group:pl.group,term:FREE.text.trim()});
          });
        }else FREE.res.plan.push({label:pl.label,group:pl.group,term:FREE.text.trim()});
      });
  }
  FREE.res.nums=parseNums(FREE.text,A().CP2.NUM||[]);
  FREE.res.flags=qinFlags(FREE.res.suggestions,FREE.text);
  /* a word matched as a plan order or a number is matched: never
     also list it as not matched (تروبونين suggested yet "unmatched") */
  var covered={};
  FREE.res.plan.forEach(function(pl){canonAr(pl.term).split(" ").forEach(function(w){covered[w]=1})});
  FREE.res.nums.forEach(function(n){canonAr(n.label).split(" ").forEach(function(w){covered[w]=1})});
  FREE.res.unmatched=FREE.res.unmatched.filter(function(w){return !covered[canonAr(w)]});
  FREE.checked={};
  FREE.res.suggestions.forEach(function(sg,i){
    var k=sg.id+"|"+sg.polarity;
    FREE.checked[i]=(k in FREE.keep)?FREE.keep[k]
      :(!sg.conflict&&!sg.dup&&!sg.ambiguous&&sg.confidence!=="low");});
  FREE.checked.dur=!!FREE.res.duration;
  if(box)box.innerHTML=qinSugHTML();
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
  (FREE.res.plan||[]).forEach(function(pl,i){
    var cb=document.querySelector('[data-qinplan="'+i+'"]');
    if(cb&&cb.checked&&!cb.disabled&&(A().draft.plan||[]).indexOf(pl.label)<0&&typeof A().cpPlanTap==="function"){A().cpPlanTap(pl.label,pl.parent||null,pl.group||null);n++}
  });
  (FREE.res.nums||[]).forEach(function(nm,i){
    var cb=document.querySelector('[data-qinnum="'+i+'"]');
    if(cb&&cb.checked){A().draft.v=A().draft.v||{};A().draft.v[nm.k]=nm.value;n++}
  });
  var dc=document.querySelector("[data-qindur]");
  if(dc&&dc.checked&&FREE.res.duration){
    A().draft.dn=String(FREE.res.duration.value);
    A().draft.du=FREE.res.duration.unit.charAt(0).toUpperCase()+FREE.res.duration.unit.slice(1);
    if(typeof A().syncDur==="function")try{A().syncDur()}catch(e){}
    n++;
  }
  if(typeof A().toast==="function")A().toast(n?(n===1?"1 finding added":n+" findings added"):"Nothing selected");
  FREE.res=null;FREE.checked={};FREE.keep={};FREE.planKeep={};
  if(typeof A().cpHist==="function")A().cpHist();
  if(typeof A().cpExam==="function")A().cpExam();
  if(typeof A().renderPlan==="function")try{A().renderPlan()}catch(e){}
  if(typeof A().cpRefresh==="function")A().cpRefresh();
  qinClose();
}
document.addEventListener("input",function(e){try{qinInput(e)}catch(err){qinFail("search",err)}});
function qinInput(e){
  var t=e.target;
  if(t&&t.id==="qintext"){FREE.text=t.value;qinSuggest()}
}
document.addEventListener("click",function(e){try{qinClick(e)}catch(err){qinFail("suggest",err)}});
function qinClick(e){
  if(e.target&&e.target.id==="qinsheet"){qinClose();return}
  var el=e.target.closest&&e.target.closest("button");if(!el||!el.dataset)return;
  var d=el.dataset;
  if(d.qinopen!==undefined){qinOpen(d.qinopen);return}
  if(d.qinclose!==undefined){qinClose();return}
  if(d.qinsuggest!==undefined){qinSuggest();return}
  if(d.qinapply!==undefined){qinApply();return}
  if(d.qinall!==undefined||d.qinnone!==undefined){
    document.querySelectorAll("[data-qinpick]").forEach(function(cb){if(!cb.disabled)cb.checked=d.qinall!==undefined});
    return;
  }
  if(d.qinmic!==undefined){
    if(!QIN_MIC)return; /* dictation disabled 3.10.7; see QIN_MIC */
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
