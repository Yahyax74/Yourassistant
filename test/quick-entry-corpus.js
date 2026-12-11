#!/usr/bin/env node
/* Free-text corpus (3.7.0): 120+ realistic Arabic dialect/fusha, English
   and mixed sentences. Measures recall, precision and — critically —
   reversed-negation errors (a negated finding suggested as Yes), which
   must be zero in both languages. Also tests complaint search synonyms
   for every selectable complaint. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const main=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).reduce((a,b)=>b.length>a.length?b:a,'');
function braceEnd(src,i){let d=0,s=null,e=false;for(let k=i;k<src.length;k++){const c=src[k];if(s){if(e)e=false;else if(c==='\\')e=true;else if(c===s)s=null;continue}if(c==='"'||c==="'"||c==='`'){s=c;continue}if(c==='{'||c==='['||c==='(')d++;else if(c==='}'||c===']'||c===')'){d--;if(!d)return k+1}}throw new Error('unbalanced')}
function grab(name){const i=html.indexOf('var '+name+'=');return eval('('+html.slice(i+name.length+5,braceEnd(html,i+name.length+5))+')')}
/* 3.13.20: CPX moved from index.html to cpx.js (size split). */
const CPX=(()=>{const s={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx.js'),'utf8'),s);return s.CPX;})();
const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'cpx2.js'),'utf8'),{window:w});
Object.assign(CPX,w.CPX2||{});
Object.values(CPX).forEach(D=>{
  D.H.forEach(x=>{if(x.gi!==undefined)x.group=D.HG[x.gi]});
  D.E.forEach(x=>{if(x.gi!==undefined)x.group=D.ES[x.gi]});
});
const qw={};vm.runInNewContext(fs.readFileSync(path.join(root,'qin.js'),'utf8'),{window:qw,console});
const QIN=qw.QIN;
let fails=0,checks=0;
function ok(c,m){checks++;if(!c){fails++;console.log('FAIL',m)}}

/* [complaint, sentence, {itemId: 1 yes | 2 no}] */
const CASES=[
/* --- Arabic negation, every dialect form (Nasser's examples first) --- */
['Chest pain','ألم صدري ضاغط، مافي ضيق تنفس',{ch_press:1,as_sob:2}],
['Chest pain','ألم صدري ضاغط، بدون ضيق تنفس',{ch_press:1,as_sob:2}],
['Chest pain','ما فيه ضيق نفس ولا تعرق',{as_sob:2,as_sweat:2}],
['Chest pain','مافيه تعرق ولا غثيان',{as_sweat:2,as_nausea:2}],
['Chest pain','لا يوجد ضيق تنفس',{as_sob:2}],
['Chest pain','لايوجد تعرق',{as_sweat:2}],
['Chest pain','مش عنده ضيق نفس',{as_sob:2}],
['Chest pain','مو عنده تعرق',{as_sweat:2}],
['Chest pain','ما عنده غثيان ولا تعرق',{as_nausea:2,as_sweat:2}],
['Chest pain','ينفي ضيق النفس والتعرق',{as_sob:2,as_sweat:2}],
['Chest pain','نفى وجود غثيان',{as_nausea:2}],
['Chest pain','أنكر التعرق وضيق النفس',{as_sweat:2,as_sob:2}],
['Chest pain','ألم ضاغط من غير تعرق',{ch_press:1,as_sweat:2}],
['Chest pain','ألم ضاغط غير مصحوب بضيق نفس',{ch_press:1,as_sob:2}],
['Chest pain','خالٍ من التعرق والغثيان',{as_sweat:2,as_nausea:2}],
['Chest pain','بدون تعرق وغثيان',{as_sweat:2,as_nausea:2}],
['Chest pain','بدون تعرق مع غثيان',{as_sweat:2,as_nausea:1}],
['Chest pain','ما في تعرق بس في غثيان',{as_sweat:2,as_nausea:1}],
['Chest pain','لا تعرق لكن غثيان موجود',{as_sweat:2,as_nausea:1}],
['Chest pain','ضيق تنفس: لا، تعرق: نعم',{as_sob:2,as_sweat:1}],
['Chest pain','تعرق سلبي وضيق نفس سلبي',{as_sweat:2,as_sob:2}],
['Chest pain','الغثيان غير موجود',{as_nausea:2}],
['Chest pain','ما اشتكى من ضيق نفس',{as_sob:2}],
['Chest pain','عمره ما حس بضيق نفس',{as_sob:2}],
['Fever','سخونة من يومين، مافي كحة ولا طفح',{ce_cough:2,sk_rash:2}],
['Fever','حمى وقشعريرة بدون صداع',{on_rigor:1,bn_head:2}],
['Fever','ما عنده كحة بس عنده بلغم',{ce_cough:2,ce_sputum:1}],
['Shortness of breath','مش قادر يتنفس من الصبح',{co_rest:1}],
['Shortness of breath','مو قادر ينام مستلقي، ينام على مخدات',{co_flat:1}],
['Shortness of breath','كتمة عند المجهود بدون تورم رجلين',{co_exert:1,as_legs:2}],
['Shortness of breath','نهجان وكحة ببلغم اصفر، لا حمى',{as_cough:1,as_sput:1,as_fever:2}],
['Headache','صداع شديد مع قيء، مافي حمى ولا تيبس رقبة',{ch_severe:1,as_nausea:1,as_fever:2}],
['Headache','الدنيا مش بتلف، بس صداع خفيف',{}],
['Dizziness','الدنيا بتلف بيه لما يقوم',{wf_spin:1}],
['Dizziness','خفة راس وقرب يغمى عليه، مافي خفقان',{wf_faint:1,ht_palp:2}],
['Abdominal pain','وجع بطن مع ترجيع واسهال، بدون حمى',{as_nausea:1,as_diar:1}],
['Abdominal pain','مغص وغثيان، ما اخرج من يومين',{as_nausea:1}],
['Vomiting','ترجيع من امس مع لوعة، مافي اسهال',{as_diarr:2}],
['Diarrhea','اسهال وليونة من ٣ ايام مع مغص، بدون دم',{}],
['Cough','كحة ناشفة بالليل، مافي بلغم ولا دم',{ty_dry:1,ty_night:1}],
['Cough','سعال ببلغم اخضر وسخونة',{sp_green:1,as_fever:1}],
['Back pain','وجع ظهر يمتد للرجل مع تنميل، مافي ضعف',{sp_sciat:1,as_leg:1}],
['Joint pain','ركبته سخنة ومتورمة مع حمى، بدون طفح',{ch_hot:1,as_fever:1}],
['Joint pain','تيبس صباحي اكثر من نص ساعة ووجع مفاصل اليدين',{tr_stiff:1,si_small:1}],
['Weight loss','خس عشرة كيلو وملابسه وسعت، شهيته مسدودة',{on_clothes:1,as_appbad:1}],
['Palpitations','خفقان ورفرفة مع دوخة، مافي الم صدر',{as_prefaint:1,as_chest:2}],
['Syncope','غمي عليه وهو واقف، قبلها تعرق وغثيان',{bf_stand_long:1,bf_prodrome:1}],
['Rash','طفح وحكة بعد دواء جديد، مافي تورم شفايف',{ft_itch:1,tr_drug:1,as_swell:2}],
['Weakness','ضعف في ايده اليمين وكلامه متلخبط من ساعة',{wh_one:1,br_speech:1}],
['Nausea','لوعة وغثيان الصبح، بدون ترجيع',{ty_morn:1}],
['Chest pain','الم ضاغط يمتد لليد اليسرى مع تعرقق شديد',{ch_press:1,ra_larm:1,as_sweat:1}],
['Chest pain','ضيقتنفس مع الم صدر ضاغط',{as_sob:1,ch_press:1}],
['Fever','سخونيه وقشعريره وكحه من ثلاثه ايام',{on_rigor:1,ce_cough:1}],
['Chest pain','الم صدر حارق بعد الاكل، ما يخف بالراحة',{ch_burn:1}],
['Shortness of breath','يصحى مخنوق بالليل وما يقدر ينام مستلقي',{co_pnd:1,co_flat:1}],
['Headache','اسوأ صداع في حياته، الضوء يوجع عينه',{on_first:1,as_photo:1}],
['Abdominal pain','الم اسفل البطن اليمين مع غثيان وحمى',{si_rif:1,as_nausea:1}],
['Vomiting','ترجيع دم مثل القهوة مع دوخة',{co_blood:1}],
['Diarrhea','براز اسود مع دوخة وتعب',{}],
['Cough','يكح دم من اسبوع مع تعرق ليلي ونقص وزن',{as_haemop:1,as_night:1,as_wtloss:1}],
/* --- English, same depth --- */
['Chest pain','central crushing chest pain, no SOB, no sweating',{si_retro:1,ch_press:1,as_sob:2,as_sweat:2}],
['Chest pain','pressure-like pain radiating to left arm with sweating, denies nausea',{ch_press:1,ra_larm:1,as_sweat:1,as_nausea:2}],
['Chest pain','chest pain without breathlessness or fever',{as_sob:2,as_fever:2}],
['Chest pain','neither sweating nor nausea',{as_sweat:2,as_nausea:2}],
['Chest pain','no sweating or nausea',{as_sweat:2,as_nausea:2}],
['Chest pain','SOB: no. Sweating: yes',{as_sob:2,as_sweat:1}],
['Chest pain','negative for fever, positive for sweating',{as_fever:2,as_sweat:1}],
['Chest pain','free of nausea, but sweating a lot',{as_nausea:2,as_sweat:1}],
['Chest pain','fever absent, nausea nil',{as_fever:2,as_nausea:2}],
['Chest pain','denies any chest tightness or palpitations',{}],
['Chest pain','pain not relieved by rest, still in pain now',{pn_now:1}],
['Chest pain','sharp stabbing pain, worse on breathing in, no cough',{ch_sharp:1}],
['Fever','feverish with rigors and cough, no rash',{on_rigor:1,ce_cough:1,sk_rash:2}],
['Fever','fever x3d with sore throat, denies cough',{ce_throat:1,ce_cough:2}],
['Shortness of breath','breathless on exertion, orthopnea, ankle swelling, no chest pain',{co_exert:1,co_flat:1,as_legs:1,as_pain:2}],
['Shortness of breath','winded walking to the bathroom, wheezy, no fever',{as_wheeze:1,as_fever:2}],
['Shortness of breath','wakes gasping at night, pink frothy sputum',{co_pnd:1,as_frothy:1}],
['Headache','worst headache ever, vomiting, photophobia, no fever',{on_first:1,as_nausea:1,as_photo:1,as_fever:2}],
['Headache','throbbing one-sided headache with nausea, better in dark quiet room',{ch_throb:1,si_one:1,as_nausea:1,tr_light:1}],
['Dizziness','room spinning when turning in bed, no hearing loss',{wf_spin:1,tr_turn:1,ea_deaf:2}],
['Dizziness','lightheaded on standing, palpitations, no vertigo',{wf_faint:1,tr_stand:1,ht_palp:1}],
['Abdominal pain','right lower abdominal pain with nausea and fever, no diarrhea',{si_rif:1,as_nausea:1}],
['Abdominal pain','colicky loin to groin pain, vomiting, restless cannot lie still',{ch_colic:1,ra_groin:1,sv_writhe:1}],
['Vomiting','throwing up since yesterday, loose stools, no blood',{as_diarr:1}],
['Vomiting','vomiting blood, coffee grounds, dizzy',{co_blood:1}],
['Diarrhea','watery loose stools x2d, cramps, no blood in stool',{}],
['Cough','dry cough at night, no sputum, no haemoptysis',{ty_dry:1,ty_night:1,as_haemop:2}],
['Cough','productive cough, green phlegm, feverish',{ty_prod:1,sp_green:1,as_fever:1}],
['Back pain','back pain shooting down back of leg, numbness, no weakness',{sp_sciat:1,as_leg:1}],
['Joint pain','hot swollen knee with fever, cannot move it',{ch_hot:1,as_fever:1,sv_severe:1}],
['Joint pain','morning stiffness over 30 min, small joints of hands',{tr_stiff:1,si_small:1}],
['Weight loss','lost weight, clothes looser, poor appetite, night sweats',{on_clothes:1,as_appbad:1,as_fever:1}],
['Palpitations','racing heart, skipped beats, near faint, no chest pain',{ty_fast:1,ty_skip:1,as_prefaint:1,as_chest:2}],
['Syncope','passed out standing in hot room, sweaty and nauseous before',{bf_stand_long:1,bf_prodrome:1}],
['Rash','itchy rash after new drug, lip swelling, no blisters',{ft_itch:1,tr_drug:1,as_swell:1,ft_blister:2}],
['Weakness','weak right arm, slurred speech, face droop, sudden onset',{wh_one:1,br_speech:1,wh_face:1,on_sudden:1}],
['Nausea','nauseous in the morning, no vomiting',{ty_morn:1}],
['Chest pain','breathles and sweaty with tight chest',{as_sob:1,as_sweat:1,ch_press:1}],
['Chest pain','cp x2h, radiates to jaw, diaphoretic, SOB -ve',{ra_jaw:1,as_sweat:1,as_sob:2}],
['Fever','c/o fever and cough, o/e crackles, no rash',{ce_cough:1,sk_rash:2}],
['Shortness of breath','SOB on exertion, PND, ankle oedema, PMH heart failure',{co_exert:1,co_pnd:1,as_legs:1}],
['Headache','HA severe, neck stiffness, fever, photophobia',{ch_severe:1,as_fever:1}],
['Abdominal pain','tummy ache, bloated, constipated, no vomiting',{as_distend:1,as_const:1}],
['Vomiting','N/V since last night, cannot keep fluids down',{}],
['Cough','coughing up blood, weight loss, night sweats',{as_haemop:1,as_wtloss:1,as_night:1}],
['Dizziness','dizzy and lightheaded, ringing in ears, no double vision',{ea_tinn:1,br_dip:2}],
['Weakness','pins and needles in hands and feet, weak grip',{sp_sens:1,wh_dist:1}],
['Rash','purple spots that do not fade, fever, headache',{ft_purple:1,as_fever:1,as_neuro:1}],
['Joint pain','big toe hot and swollen overnight, severe pain',{si_toe:1,ch_hot:1,on_night:1}],
['Palpitations','heart pounding at rest, anxious, sweating, tremor',{tr_rest:1,as_sweat:1}],
['Syncope','blacked out during exertion, chest pain before',{bf_exert:1,bf_chestpain:1}],
['Fever','shivering chills, burning when peeing, flank pain',{on_rigor:1,gu_dys:1,gu_loin:1}],
['Chest pain','pain worse lying flat, better sitting forward, fever',{as_fever:1}],
['Shortness of breath','cannot lie flat, wakes gasping, frothy sputum, no wheeze',{co_flat:1,co_pnd:1,as_frothy:1,as_wheeze:2}],
['Headache','headache worse in morning, vomiting, blurred vision',{tr_morning:1,as_nausea:1}],
['Abdominal pain','burning epigastric pain after meals, eased by antacid',{si_epi:1,ch_burn:1,tr_meal:1,rl_antacid:1}],
['Vomiting','forceful vomiting, headache worse lying down, no nausea first',{ty_effort:1,as_headbend:1,ty_nonausea:1}],
['Diarrhea','bloody diarrhea, mucus in stool, cramps, fever',{}],
['Cough','barking cough, noisy breathing in, drooling',{}],
['Back pain','low back pain, numb between legs, urinary retention',{si_low:1,as_saddle:1,as_bladder:1}],
['Weakness','weakness spreading up from feet, tingling, recent diarrhea',{wh_ascend:1,sp_sens:1,ge_prod:1}],
['Rash','blisters in a band on one side, painful skin',{ch_vesband:1,ch_derm:1,ft_pain:1}],
/* --- mixed Arabic/English --- */
['Chest pain','chest pain ضاغط مع sweating، no SOB',{ch_press:1,as_sweat:1,as_sob:2}],
['Chest pain','الم صدر مع palpitations ودوخة، denies fever',{as_fever:2}],
['Fever','fever من يومين مع cough وبلغم، no rash',{ce_cough:1,ce_sputum:1,sk_rash:2}],
['Shortness of breath','SOB عند المجهود، orthopnea، مافي تورم رجلين',{co_exert:1,co_flat:1,as_legs:2}],
['Headache','صداع severe مع vomiting، no neck stiffness',{ch_severe:1,as_nausea:1}],
['Abdominal pain','abdominal pain مع ترجيع، no diarrhea',{as_diarr:2}],
['Palpitations','خفقان مع chest pain وSOB',{as_chest:1,as_sob:1}],
['Dizziness','دوخة وvertigo لما يقوم، no palpitations',{tr_stand:1,ht_palp:2}],
['Cough','كحة مع wheeze وسخونة، no haemoptysis',{as_wheeze:1,as_fever:1,as_haemop:2}],
['Vomiting','vomiting من امس مع اسهال، مافي دم',{as_diarr:1}],
/* --- ambiguous / exception: must be flagged, not silently resolved --- */
['Chest pain','ما في ألم إلا عند المشي',{tr_exert:1}],
['Chest pain','لا ينفي وجود تعرق',{as_sweat:1}],
/* --- 3.9.0 expansion: varied sections, patient phrasing --- */
['Knee pain','ركبته سخنة ومتورمة وتقفل احيانا، ما يقدر يدوس عليها',{as_cannot_bear:1,as_hot_red:1}],
['Knee pain','knee swollen, locking and giving way, cannot bear weight',{as_cannot_bear:1,as_locking:1,as_giving_way:1}],
['Headache','صداع نابض في جهة واحدة مع زغللة قبل الصداع وغثيان',{ch_throb:1,si_one:1,as_aura:1,as_nausea:1}],
['Headache','throbbing one sided headache, aura, worse lying down',{ch_throb:1,si_one:1,as_aura:1,tr_morning:1}],
['Fever','سخونة وقشعريرة، عينه صفرا وبوله غامق',{on_rigor:1,gu_jaund:1}],
['Rash','حبوب منتفخة تحكه وتورم شفايف بعد اكل مكسرات',{ex_wheal:1,as_swell:1}],
['Rash','itchy hives, lip swelling, no blisters',{ft_itch:1,as_swell:1,ft_blister:2}],
['Weakness','ضعف عام وتعب، صعب يقوم من الكرسي ويرفع ايديه',{wh_generalised:1,wh_prox:1}],
['Dizziness','الدنيا بتلف لما يقلب في السرير، طنين في ودنه',{wf_spin:1,tr_turn:1,ea_tinn:1}],
['Back pain','وجع ظهر يمتد للرجل مع تنميل بين الرجلين واحتباس بول',{sp_sciat:1,as_saddle:1,as_bladder:1}],
['Joint pain','تيبس صباحي ووجع مفاصل اليدين الصغيرة وتورم مفاصل',{tr_stiff:1,si_small:1}],
['Abdominal pain','بطنه منفوخة وفيها ماء، رجليه متورمة وعينه صفرا',{as_distend:1,as_jaund:1}],
['Vomiting','ترجيع دم وبراز اسود ودوخة، ياخد مميع',{co_blood:1}],
['Diarrhea','اسهال مائي مع مغص وعطش شديد ولسانه ناشف',{as_thirst:1}],
['Cough','كحة ببلغم اخضر وصفير صدر وسخونة',{sp_green:1,ty_prod:1,au_wheeze:1,as_fever:1}],
['Shortness of breath','ينام على مخدات ويصحي مخنوق ورجليه متورمة',{co_flat:1,co_pnd:1,as_legs:1}],
['Chest pain','الم صدر يزيد مع النفس العميق ويمتد للكتف، مافي تعرق',{as_sweat:2}],
['Palpitations','قلبه يدق بسرعة ورفرفة ودوخة، ياخد كافيين كثير',{ty_fast:1,as_prefaint:1}],
['Syncope','غمي عليه وهو واقف طويلا، قبلها غثيان وتعرق',{bf_stand_long:1,bf_prodrome:1}],
['Weight loss','نقص وزن وتعرق ليلي وشهيته مسدودة وغدد متورمة',{as_fever:1,as_appbad:1,ex_nodes:1}],
['Fatigue','تعب وخمول وشحوب، ما ياكل لحم',{ex_pale:1}],
['Jaundice','اصفرار عين وبول غامق وبراز فاتح وحكة',{st_dark:1,st_pale:1,as_itch:1}],
['Hematuria','دم في البول مع حرقان بول وتكرار تبول',{pu_dys:1,pu_freq:1}],
['Dysuria','حرقان عند التبول ويدخل الحمام كثير وبوله عكر',{pc_burn:1,up_freq:1}],
['Flank pain','الم خاصرة يمتد للاربية مع ترجيع ودم في البول',{as_vomit:1,ur_blood:1}],
['Pelvic pain','الم حوض مع افرازات مهبليه وحمى، دورتها متاخرة',{sx_discharge:1,as_fever:1}],
['Abnormal vaginal bleeding','نزيف بين الدورات ونزيف بعد الجماع',{bp_postc:1}],
['Breast lump or change','كتله في الثدي وافرازات من الحلمه',{}],
['Scrotal swelling or pain','الم خصيه مفاجئ وتورم خصيه وغثيان',{}],
['Red eye','عينه حمرا وتوجعه والضوء يضايقه، نظره مشوش',{vs_blur:1}],
['Visual loss','فقد البصر فجاة في عين واحدة بدون الم',{si_one:1,pt_total:1}],
['Ear pain or discharge','وجع ودن وافرازات من ودنه وحمى',{}],
['Sore throat','وجع زور وحمى وغدد متورمة، مافي كحة',{as_fever:1,as_cough:2,nk_tender:1}],
['Neck lump','كتله في الرقبه تكبر وتعرق ليلي ونقص وزن',{as_sweat:1,as_wt:1}],
['Mouth ulcers','قرح فم متكرره مع قرح تناسليه والتهاب عين',{as_genital_ulcers:1,on_recurrent:1}],
['Hair, nail and pigmentation problems','تساقط شعر وفراغات شعر واظافر سميكه صفرا',{hr_loss:1,hr_patch:1}],
['Low mood','مزاج منخفض وما عاد يستمتع وارق وافكار انتحار',{lm_suicide:1,bs_sleep:1}],
['Anxiety','قلق وتوتر وخفقان ورعشه وتعرق',{bs_palp:1,bs_sweat:1,bs_tremor:1}],
['Psychosis or strange beliefs','يسمع اصوات ويعتقد الناس ضده وما ينام',{}],
['Alcohol or drug use problem','يشرب خمر من الصبح ورعشه لما يوقف الشرب',{}],
['Decreased oral intake','ما له نفس للاكل وشهيته مسدودة ونقص وزنه',{ap_no_hunger:1,on_wtloss:1}],
['Generalized swelling','تورم في كل الجسم وبول برغوه وضغط عالي',{ur_frothy:1,pm_hypertension:1}],
['Snoring or witnessed pauses in breathing','شخير عالي ويوقف نفسه وهو نايم ونعاس بالنهار',{}],
['Hot flushes or menopausal symptoms','هبات ساخنه وتعرق ليلي ودورتها انقطعت',{}],
['Foot pain','الم قدم واصبعه اسود ورجله بارده',{}],
['Leg swelling','تورم رجل واحدة وسمانته توجعه، سافر قريب',{sd_one:1,pa_calf:1,cl_travel:1}],
['Leg pain on walking or cold leg','رجله بيضا بارده وما فيه نبض والم شديد',{}],
['Skin abscess or spreading redness','خراج جلدي احمر وحار وصديد وحمى',{}],
['Diabetic foot problem','جرح قدم ما يلتيم مع سكري وتنميل قدمين',{as_numb:1}],
['Chest pain','pressure pain, pain 8/10, ecg done, troponin sent, aspirin given',{ch_press:1}],
['Fever','حرارة 39.5 مع قشعريرة وكحة، عملنا مزرعة دم ومضاد حيوي',{on_rigor:1,ce_cough:1}],
/* --- 3.9.1 context: exam sign vs weather trigger --- */
['Chest pain','بالفحص تعرق وبارد',{in_sweat:1,in_cool:1}],
['Chest pain','فحصه بارد ومتعرق',{in_sweat:1}],
['Chest pain','البرد يثيره',{tr_cold:1}],
['Chest pain','يزيد مع البرد',{tr_cold:1}],
['Chest pain','on exam sweaty and cold',{in_sweat:1,in_cool:1}],
['Chest pain','cold weather triggers it',{tr_cold:1}],
];

let tp=0,fp=0,fn=0,reversedNeg=0,amb=0,checkedTp=0,checkedFp=0;
for(const [cc,text,exp] of CASES){
  const D=CPX[cc];if(!D){ok(false,'missing complaint '+cc);continue}
  D.H.forEach(x=>x._part='H');D.E.forEach(x=>x._part='E');
  const r=QIN.parseFree(text,D.H.concat(D.E),cc);
  const got={};r.suggestions.forEach(s=>{if(!got[s.id])got[s.id]=s});
  for(const id in exp){
    const g=got[id];
    if(g&&g.polarity===exp[id])tp++;
    else{
      fn++;
      if(exp[id]===2&&g&&g.polarity===1){reversedNeg++;console.log('REVERSED NEG',cc,text,id)}
      else if(g&&g.ambiguous){amb++;tp++;fn--}
      else console.log('MISS',cc,'|',text,'|',id,exp[id],'got',g?g.polarity:'-',
        '| sugg:',r.suggestions.map(s=>s.id+':'+s.polarity).join(' '));
    }
  }
  for(const id in got){
    const g=got[id],checked=!g.conflict&&!g.dup&&!g.ambiguous&&g.confidence!=='low';
    if(!(id in exp)&&!g.conflict&&!g.dup)fp++;
    if(checked&&id in exp&&g.polarity===exp[id])checkedTp++;
    if(checked&&!(id in exp))checkedFp++;
  }
}
console.log('\ncorpus:',CASES.length,'sentences  TP',tp,'FP(extra)',fp,'FN',fn,'ambiguous-flagged',amb);
console.log('reversed-negation errors:',reversedNeg);
console.log('checked-by-default precision:',checkedTp+'/'+(checkedTp+checkedFp),
  (100*checkedTp/Math.max(1,checkedTp+checkedFp)).toFixed(1)+'%');
ok(reversedNeg===0,'reversed negation must be zero');
ok(tp/(tp+fn)>=0.9,'recall >=90% got '+(100*tp/(tp+fn)).toFixed(1)+'%');

/* all-negated sentences: nothing may come back Yes */
for(const [cc,text] of [['Chest pain','مافي تعرق ولا غثيان ولا ضيق نفس'],
  ['Chest pain','no sweating, no nausea, no fever, denies palpitations'],
  ['Fever','بدون كحة ولا طفح ولا صداع'],
  ['Shortness of breath','no cough, no wheeze, no fever, no chest pain']]){
  const D=CPX[cc];D.H.forEach(x=>x._part='H');D.E.forEach(x=>x._part='E');
  const r=QIN.parseFree(text,D.H.concat(D.E),cc);
  const yes=r.suggestions.filter(s=>s.polarity===1&&!s.ambiguous);
  ok(yes.length===0,'all-negated '+text+' -> '+yes.map(s=>s.id).join(','));
}

/* context routing must not cross: exam «بارد» is never Cold weather,
   trigger «البرد يثيره» is never the clammy/cold-hands sign */
for(const [text,mustNot] of [['بالفحص تعرق وبارد',['tr_cold']],
  ['فحصه تعرق وبارد',['tr_cold']],['on exam sweaty and cold',['tr_cold']],
  ['البرد يثيره',['in_sweat','in_cool']],['يزيد مع البرد',['in_sweat','in_cool']],
  ['cold weather triggers it',['in_sweat','in_cool']]]){
  const D=CPX['Chest pain'];D.H.forEach(x=>x._part='H');D.E.forEach(x=>x._part='E');
  const ids=QIN.parseFree(text,D.H.concat(D.E),'Chest pain').suggestions.map(x=>x.id);
  mustNot.forEach(id=>ok(!ids.includes(id),'context '+text+' must not suggest '+id+' got '+ids.join(',')));
}
/* plan orders: «اطلب تخطيط» alone is an ECG order; ekg too */
{
  const D=CPX['Chest pain'];
  const p1=QIN.parsePlan('اطلب تخطيط وتروبونين',D.PL);
  ok(p1.some(p=>/ECG/i.test(p.label)),'اطلب تخطيط -> ECG plan, got '+p1.map(p=>p.label).join(' | '));
  ok(p1.some(p=>/troponin/i.test(p.label)),'تروبونين -> troponin plan');
  ok(QIN.parsePlan('order an ekg',D.PL).some(p=>/ECG/i.test(p.label)),'ekg -> ECG plan');
  ok(QIN.parsePlan('ECG please',D.PL).some(p=>/ECG/i.test(p.label)),'ECG -> ECG plan');
}

/* ---- complaint search: every selectable complaint by its main synonym ---- */
const GROUPS=grab('GROUPS'),CCSPLIT=grab('CCSPLIT');
let selectable=[];
GROUPS.forEach(g=>g.i.forEach(x=>{(CCSPLIT[x]?CCSPLIT[x].map(a=>a[0]):[x]).forEach(y=>{
  if(!selectable.includes(y))selectable.push(y)})}));
console.log('selectable complaints:',selectable.length);
let ccMiss=0;
for(const name of selectable){
  const syn=(QIN.CCSYN[name]||'').split('|').filter(Boolean)[0];
  ok(!!syn,'synonym exists for '+name);
  if(!syn)continue;
  const res=QIN.ccSearch(selectable,syn);
  const rank=res.findIndex(r=>r.name===name);
  if(rank<0||rank>2){ccMiss++;console.log('CC SEARCH',name,'via',syn,'rank',rank,res.slice(0,3).map(r=>r.name).join(' | '))}
}
ok(ccMiss===0,'complaint search misses '+ccMiss);
for(const [q,first] of [['SOB','Shortness of breath'],['كتمة','Shortness of breath'],
  ['CP','Chest pain'],['HA','Headache'],['كحة','Cough'],['ترجيع','Vomiting'],
  ['سخونة','Fever'],['دوخة','Dizziness'],['PR bleeding','Rectal bleeding'],
  ['PV bleeding','Abnormal vaginal bleeding'],['صداع','Headache'],['chest pian','Chest pain']]){
  const res=QIN.ccSearch(selectable,q);
  ok(res.length&&res[0].name===first,'ccSearch '+q+' -> '+(res[0]&&res[0].name));
}
for(const q of ['LOC','N/V','MS','PE']){
  const res=QIN.ccSearch(selectable,q);
  ok(res.length>=2,'ambiguous '+q+' shows candidates: '+res.slice(0,3).map(r=>r.name).join(' | '));
  console.log('ambiguous',q,'->',res.slice(0,4).map(r=>r.name).join(' | '));
}
console.log(checks+' checks, '+fails+' failures');
process.exit(fails?1:0);
