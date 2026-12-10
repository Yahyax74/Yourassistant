/* YourLog structural UI i18n (Arabic). Loaded before the app script;
   dictionary + uiTr patterns + applyI18n. Medical content is never
   translated: applyI18n skips chips, summary, DDx rows, library body. */
var LANGK="wardlog.lang";
var LANG=(function(){try{return localStorage.getItem(LANGK)||""}catch(e){return ""}})();
function uiLang(){return LANG==="ar"?"ar":"en"}
function tourLang(){return LANG==="en"?"en":"ar"} /* legacy default: tour was Arabic */
var UIAR={
"YourLog":"سجلك",
"Today":"اليوم","New":"جديد","Cases":"الحالات","Log":"السجل","Library":"المكتبة","Settings":"الإعدادات",
"History":"التاريخ المرضي","Examination":"الفحص","Exam":"الفحص","Review":"المراجعة","Notes":"ملاحظات",
"Calculator":"الحاسبة","Calculators":"الحاسبات","Chief complaint":"الشكوى الرئيسية","Patient":"المريض",
"Diagnosis":"التشخيص","Plan":"الخطة","Tasks":"المهام","Tasks & Notes":"ملاحظات",
"Follow-up":"المتابعة","Summary":"الملخص","Management":"الخطة",
"Differential diagnosis":"التشخيص التفريقي","Red flags":"علامات الخطر","Backup":"النسخ الاحتياطي",
"Appearance":"المظهر","Language":"اللغة","Your cases":"حالاتك","Writing":"الكتابة","Security":"الأمان",
"Danger zone":"منطقة الخطر","About":"حول التطبيق","New case":"حالة جديدة","Edit case":"تعديل الحالة",
"Save case":"حفظ الحالة","Save changes":"حفظ التغييرات","Cancel":"إلغاء","Delete this case":"حذف هذه الحالة",
"Export a backup":"تصدير نسخة احتياطية","Share backup":"مشاركة النسخة","Restore from a file":"الاستعادة من ملف",
"Receive a handover":"استلام تسليم","Download backup file (.json)":"تنزيل ملف النسخة (.json)",
"Copy backup as text":"نسخ النسخة كنص","Download as spreadsheet (.csv)":"تنزيل كجدول (.csv)",
"Print logbook / save as PDF":"طباعة السجل / حفظ PDF","Download as text (.md)":"تنزيل كنص (.md)",
"Automatic safety copies":"نسخ الأمان التلقائية","Recently deleted":"المحذوفة مؤخرًا",
"Frequent":"الأكثر استخدامًا","Groups":"المجموعات","Other":"أخرى","Selected":"المختارة",
"Change complaint":"تغيير الشكوى","Search all complaints":"ابحث في كل الشكاوي","Search all topics":"ابحث في كل المواضيع","Search kept topics":"ابحث في المواضيع المحفوظة","Search here":"ابحث هنا",
"Bed / code":"السرير / الرمز","Date":"التاريخ","Tags":"الوسوم","Age":"العمر","Sex":"الجنس",
"Age unit":"وحدة العمر","Hours":"ساعات","Days":"أيام","Weeks":"أسابيع","Months":"أشهر","Years":"سنوات",
"Setting (where you saw the patient)":"المكان (أين رأيت المريض)",
"Working diagnosis (if known yet)":"التشخيص المبدئي (إن عُرف)","Final diagnosis (after closing)":"التشخيص النهائي (بعد الإغلاق)",
"My part":"دوري","Status":"الحالة","Open":"مفتوحة","Closed":"مغلقة",
"Plan and follow-up...":"الخطة والمتابعة...","Add a score from a calculator":"إضافة نتيجة من حاسبة",
"Smart entry":"الإدخال الذكي","Smart":"ذكي","Old":"قديم","For":"لـ",
"Smart starts with a short list for this complaint; a chosen diagnosis marks its items in that list and adds up to 10 more. Items that stop fitting your answers fold away, and More shows the rest. Compound items ask you to tap exactly what you did.":"«ذكي» يبدأ بقائمة قصيرة لهذه الشكوى؛ والتشخيص المختار يميّز بنوده فيها ويضيف حتى 10 بنود أخرى. والبنود التي لم تعد تناسب إجاباتك تُطوى، و«المزيد» يعرض الباقي. والبنود المركّبة تطلب منك تحديد ما فعلته بالضبط.",
"Smart starts with a short list for this complaint. More shows the rest. Compound items ask you to tap exactly what you did.":"«ذكي» يبدأ بقائمة قصيرة لهذه الشكوى. و«المزيد» يعرض الباقي. والبنود المركّبة تطلب منك تحديد ما فعلته بالضبط.",
"Tap exactly what you did:":"حدّد ما فعلته بالضبط:",
"Previously selected — tap to remove":"مختار سابقًا — اضغط للإزالة",
"+ Other":"+ أخرى","More":"المزيد","✎ Smart entry":"✎ الإدخال الذكي","Full":"الكامل",
"history + exam + plan in one sentence":"التاريخ والفحص والخطة في جملة واحدة",
"Past history":"التاريخ السابق",
"Red flags — follow confirmed findings":"علامات الخطر — تتبع البنود المؤكدة",
"Search or write one sentence — suggestions come from every section together: history, past history, examination, red flags and plan. Grouped for review; nothing is saved until you confirm. Red flags follow automatically from confirmed findings.":"ابحث أو اكتب جملة واحدة — الاقتراحات تأتي من كل الأقسام معًا: التاريخ والتاريخ السابق والفحص وعلامات الخطر والخطة، مصنفة للمراجعة، ولا يُحفظ شيء قبل تأكيدك. علامات الخطر تتبع البنود المؤكدة تلقائيًا.",
"Pick a complaint first, then Smart entry can search all of its sections.":"اختر شكوى أولًا، ثم يستطيع «الإدخال الذكي» البحث في كل أقسامها.",
"Plan mentioned — check only if ordered":"خطة مذكورة — حدّد فقط إن طُلبت فعلًا","Numbers":"أرقام","Number":"رقم",
"Review, then confirm — راجع ثم أكّد":"راجع ثم أكّد",
"One sentence can cover history, examination, plan orders and numbers. Suggestions are grouped for review; nothing is saved until you confirm. Red flags follow automatically from confirmed findings.":"جملة واحدة قد تغطي التاريخ والفحص وأوامر الخطة والأرقام. الاقتراحات مصنفة للمراجعة، ولا يُحفظ شيء قبل تأكيدك. علامات الخطر تتبع البنود المؤكدة تلقائيًا.",
"Suggest findings":"اقتراح البنود","Confirm selected":"تأكيد المختار",
"Select all":"تحديد الكل","Select none":"إلغاء التحديد","Clear":"مسح",
"Nothing is saved until you confirm.":"لا يُحفظ شيء قبل التأكيد.",
"Type or dictate the findings — يُترجم لبنود للمراجعة":"اكتب أو املِ النتائج — تُترجم لبنود للمراجعة",
"Appearance and language":"المظهر واللغة","Theme, text size and interface language":"المظهر وحجم النص ولغة الواجهة",
"How a case is entered":"طريقة إدخال الحالة","Your data":"بياناتك","Backup, restore, handover and safety copies":"النسخ الاحتياطي والاستعادة والتسليم ونسخ الأمان",
"App lock on this phone":"قفل التطبيق على هذا الهاتف","Version and updates":"الإصدار والتحديثات","Delete everything on this phone":"حذف كل شيء على هذا الهاتف",
"Interface language":"لغة الواجهة",
"Changes Settings, the tour and headings only. Questions, DDx and medical content stay as they are.":
"تغيّر الإعدادات والجولة والعناوين فقط. الأسئلة والتشخيص التفريقي والمحتوى الطبي تبقى كما هي.",
"Replay the tour":"إعادة الجولة التعليمية","Short tour":"جولة مختصرة","Detailed tour":"جولة مفصّلة",
"Choose a tour":"اختر الجولة","Skip":"تخطي","Back":"رجوع","Next":"التالي","Finish":"إنهاء","Close":"إغلاق",
"Complaint":"الشكوى","Final":"النهائي","Calcs":"الحاسبات",
"Full form":"النموذج الكامل","Switch to Coach":"التبديل إلى الموجّه","Coach":"الموجّه",
"Save now":"احفظ الآن","Draft saved ✓":"مسودة محفوظة ✓","Saving draft…":"جارٍ حفظ المسودة…","Draft not saved":"المسودة غير محفوظة","Draft autosaved — tap to save the case now":"المسودة محفوظة تلقائيًا — انقر لحفظ الحالة الآن","Loading...":"جارٍ التحميل...","This page needs JavaScript enabled.":"هذه الصفحة تحتاج تفعيل JavaScript.",
"Who is the patient? Use a bed number or your own code only.":"من المريض؟ استخدم رقم السرير أو رمزك الخاص فقط.","What brought the patient in? Pick the main complaint and how long.":"ما الذي أحضر المريض؟ اختر الشكوى الرئيسية ومدتها.","Ask what the prompts suggest. Tap present, absent or skip.":"اسأل ما تقترحه الإرشادات. اضغط: موجود، غائب، أو تخطَّ.",
"Vitals and examination. 1 tap present, 2 taps absent.":"العلامات الحيوية والفحص. ضغطة: موجود، ضغطتان: غائب.","Check the red flags, read the summary, and pick your differential.":"راجع علامات الخطر، واقرأ الملخص، واختر تشخيصك التفريقي.","Read the final case summary, then set the diagnosis, plan and follow-up below it. Use Tasks & Notes for reminders and what you learned.":"اقرأ ملخص الحالة النهائي، ثم حدّد التشخيص والخطة والمتابعة أسفله. استخدم المهام والملاحظات للتذكيرات وما تعلمته.",
"Jump to a section":"الانتقال إلى قسم","Jump to":"الانتقال إلى","Back to top":"العودة للأعلى",
"‹ Back":"‹ رجوع","← Back to case":"← رجوع إلى الحالة","Back":"رجوع",
"No patient names or file numbers. Use a bed number or your own code.":"لا أسماء مرضى ولا أرقام ملفات. استخدم رقم سرير أو رمزك الخاص.","Pathways, doses and thresholds here are for adult internal medicine. Use paediatric protocols for assessment and dosing. You can still record the case.":"المسارات والجرعات والحدود هنا لباطنية البالغين. استخدم بروتوكولات الأطفال للتقييم والجرعات. يمكنك تسجيل الحالة على أي حال.","Edit my part":"تعديل دوري",
"Family history":"التاريخ العائلي","Previous labs":"تحاليل سابقة","Previous imaging":"تصوير سابق",
"Mechanism entry — open the injury complaint":"مدخل آلية الإصابة — افتح شكوى الإصابة","Pick a complaint in step 2.":"اختر شكوى في الخطوة 2.","Duration":"المدة",
"Duration of the complaint":"مدة الشكوى","sets the complaint duration":"يحدد مدة الشكوى","in form":"في النموذج",
"Draft":"مسودة","Discard":"تجاهل","Restore":"استعادة",
"Edit":"تعديل","Done":"تم","Save":"حفظ",
"Result":"النتيجة","Task":"مهمة","Add task":"إضافة مهمة",
"Add result":"إضافة نتيجة","Add as":"إضافة كـ","Today":"اليوم",
"Tomorrow":"غدًا","In 3 days":"بعد 3 أيام","In a week":"بعد أسبوع",
"No tasks yet.":"لا مهام بعد.","shown on Today":"يظهر في اليوم","Results":"النتائج",
"Save result":"حفظ النتيجة","Saving marks this result received and shows it in Follow-up.":"الحفظ يعلّم النتيجة كمستلمة ويعرضها في المتابعة.","Waiting on":"بانتظار",
"Waiting on results":"بانتظار النتائج","Results back":"نتائج عادت","Nothing waiting.":"لا شيء بانتظار.",
"Due now":"مستحق الآن","Coming up (7 days)":"قادم (7 أيام)","Open cases":"الحالات المفتوحة",
"open cases":"حالات مفتوحة","due today":"مستحق اليوم","to read":"للقراءة",
"No open cases. Cases you mark Open appear here so nothing is forgotten.":"لا حالات مفتوحة. الحالات التي تعلّمها مفتوحة تظهر هنا حتى لا يُنسى شيء.","Reading list":"قائمة القراءة","Read":"قراءة",
"Back up your cases":"انسخ حالاتك احتياطيًا","Open Backup":"فتح النسخ الاحتياطي","Scan a handover QR":"مسح QR التسليم",
"Add YourLog to your home screen so it works offline.":"أضف سجلك إلى شاشتك الرئيسية ليعمل دون اتصال.","Not now":"ليس الآن","Nothing urgent today":"لا شيء عاجل اليوم",
"Welcome. Log your first case":"مرحبًا. سجّل حالتك الأولى","Your last backup was more than a week ago.":"آخر نسخة احتياطية لك قبل أكثر من أسبوع.","You have not saved a backup file yet.":"لم تحفظ ملف نسخة احتياطية بعد.",
"Cases live only on this phone.":"الحالات موجودة على هذا الهاتف فقط.","No backup yet. Tap to save one.":"لا نسخة بعد. اضغط لحفظ واحدة.","Outcomes (closed cases)":"النتائج (الحالات المغلقة)",
"No cases yet.":"لا حالات بعد.","Start a new case":"بدء حالة جديدة","+ Start a new case":"+ بدء حالة جديدة",
"Sort":"الترتيب","All cases":"كل الحالات","Not counted anywhere":"غير محسوبة في أي مكان",
"Supervision":"مستوى الإشراف","Cases with no role picked count as Not set.":"الحالات دون دور محدد تُحسب «غير محدد».","No cases match this search.":"لا حالات تطابق هذا البحث.",
"No cases yet. Add your first one from New.":"لا حالات بعد. أضف أول حالة من «جديد».","Newest first":"الأحدث أولًا","Oldest first":"الأقدم أولًا",
"Open first":"المفتوحة أولًا","Complaint A to Z":"الشكوى أبجديًا","All":"الكل",
"+ Save this view":"+ حفظ هذا العرض","Your log fills up as you add cases.":"يمتلئ سجلك كلما أضفت حالات.","Total":"المجموع",
"By chief complaint":"حسب الشكوى الرئيسية","My role":"دوري","By setting":"حسب المكان",
"Final = 1st pick":"النهائي = الاختيار الأول","2nd or 3rd pick":"الاختيار الثاني أو الثالث","Not on my list":"ليس في قائمتي",
"Not set":"غير محدد","Not recorded":"غير مسجلة","Nothing left to read.":"لا شيء متبقٍ للقراءة.",
"To read":"للقراءة","To read later":"للقراءة لاحقًا","Nothing yet.":"لا شيء بعد.",
"Your differential. Compare it with the final diagnosis when the case closes.":"تشخيصك التفريقي. قارنه بالتشخيص النهائي عند إغلاق الحالة.","What did I learn from this case?":"ماذا تعلمت من هذه الحالة؟","optional":"اختياري",
"Optional":"اختياري","up to 3":"حتى 3","My list":"قائمتي",
"Add":"إضافة","multi":"متعدد","Tap R beside an order to wait for its result. It moves to Follow-up until the result is in.":"اضغط R بجانب طلب لانتظار نتيجته. ينتقل إلى المتابعة حتى تصل النتيجة.",
"Tap: present. Tap again: absent. Tap again: clear.":"ضغطة: موجود. ضغطة أخرى: غائب. ضغطة أخرى: مسح.","Tap an item you have already done. Untapped items are planned.":"اضغط بندًا أنجزته فعلًا. البنود غير المضغوطة مخطط لها.","Tick only if present.":"علّم فقط إن كان موجودًا.",
"No match. Use Other.":"لا تطابق. استخدم «أخرى».","Nothing here yet.":"لا شيء هنا بعد.","Nothing here.":"لا شيء هنا.",
"Nothing waiting":"لا شيء بانتظار","Case note":"ملاحظة الحالة","Hand over":"تسليم",
"Copy note":"نسخ الملاحظة","Print or save as PDF":"طباعة أو حفظ PDF","Print / save as PDF":"طباعة / حفظ PDF",
"Delete case":"حذف الحالة","View case":"عرض الحالة","Close case":"إغلاق الحالة",
"Reopen case":"إعادة فتح الحالة","Outcome":"النتيجة","Code":"الرمز",
"Code:":"الرمز:","Date:":"التاريخ:","Place":"المكان",
"Type":"النوع","Title":"العنوان","Name, dates, sign-off note":"الاسم والتواريخ وملاحظة الاعتماد",
"Logbook framework":"إطار السجل","Case form":"نموذج الحالة","App lock":"قفل التطبيق",
"Theme and text":"المظهر والنص","Theme":"المظهر","Light":"فاتح",
"Dark":"داكن","Match phone":"حسب الهاتف","Text size":"حجم النص",
"Normal":"عادي","Large":"كبير","Version":"الإصدار",
"What's new":"ما الجديد","Update now":"حدّث الآن","Your cases are kept.":"حالاتك محفوظة.",
"Read all":"قراءة الكل","Got it":"فهمت","on this phone":"على هذا الهاتف",
"No backup file yet":"لا ملف نسخة احتياطية بعد","Never":"أبدًا","never":"أبدًا",
"Backed up today":"نُسخ احتياطيًا اليوم","Backed up yesterday":"نُسخ احتياطيًا أمس","Stale":"قديمة",
"1 day ago":"قبل يوم","A backup file is the only copy that survives a cleared browser or a new phone. Last backup:":"ملف النسخة الاحتياطية هو النسخة الوحيدة التي تنجو من مسح المتصفح أو تغيير الهاتف. آخر نسخة:","A backup holds your cases. To share only the logbook structure, use Logbook framework below.":"النسخة الاحتياطية تحوي حالاتك. لمشاركة بنية السجل فقط، استخدم إطار السجل بالأسفل.",
"What a backup holds":"ما تحويه النسخة الاحتياطية","Your cases and logbooks, the draft in the form, Recently deleted, and your reading list and positions. Clearing browser data or changing phones erases everything on this phone.":"حالاتك وسجلاتك، والمسودة في النموذج، والمحذوفة مؤخرًا، وقائمة قراءتك ومواضعك. مسح بيانات المتصفح أو تغيير الهاتف يمحو كل شيء على هذا الهاتف.","Paste the handover link":"الصق رابط التسليم",
"Preview case":"معاينة الحالة","Scan QR":"مسح QR","Made as you work. Not a backup file.":"تُنشأ أثناء عملك. ليست ملف نسخة احتياطية.",
"How many are kept":"كم يُحتفظ منها","Up to 12 automatic copies, plus 10 you pin. Older ones drop off. Clearing browser data removes them too. Delete all clears every copy on this phone.":"حتى 12 نسخة تلقائية، إضافة إلى 10 تثبّتها. الأقدم تُحذف. مسح بيانات المتصفح يزيلها أيضًا. حذف الكل يمسح كل نسخة على هذا الهاتف.","Ask the browser to keep my data":"اطلب من المتصفح الاحتفاظ ببياناتي",
"Delete all safety copies":"حذف كل نسخ الأمان","Rolling copies kept on this phone":"نسخ متجددة محفوظة على هذا الهاتف","Last 50 cases, kept for 30 days":"آخر 50 حالة، تُحفظ 30 يومًا",
"Empty Recently deleted":"إفراغ المحذوفة مؤخرًا","Drafts":"المسودات","Cases you started and did not save.":"حالات بدأتها ولم تحفظها.",
"Delete all drafts":"حذف كل المسودات","Started and not saved":"بدأت ولم تُحفظ","No drafts. A case you start but do not save is kept here.":"لا مسودات. الحالة التي تبدأها ولا تحفظها تبقى هنا.",
"Nothing deleted in the last 30 days.":"لا شيء محذوف في آخر 30 يومًا.","No copies yet. One is made a few seconds after you save a case.":"لا نسخ بعد. تُنشأ واحدة بعد ثوانٍ من حفظ حالة.","Browser data protection is on.":"حماية بيانات المتصفح مفعّلة.",
"The browser may clear this app's data.":"قد يمسح المتصفح بيانات هذا التطبيق.","Coach: six steps. Full form: everything on one page.":"الموجّه: ست خطوات. النموذج الكامل: كل شيء في صفحة واحدة.","Delete all cases":"حذف كل الحالات",
"Every case on this phone moves to Recently deleted, where it stays for 30 days or until you empty it. The automatic safety copies are deleted now.":"كل حالة على هذا الهاتف تنتقل إلى المحذوفة مؤخرًا، وتبقى 30 يومًا أو حتى تفرغها. نسخ الأمان التلقائية تُحذف الآن.","Tap again to delete all":"اضغط مرة أخرى لحذف الكل","Tap again to delete":"اضغط مرة أخرى للحذف",
"Delete":"حذف","Only the structure of your logbooks: their names and requirements. No cases, dates or places. This is not a backup.":"بنية سجلاتك فقط: أسماؤها ومتطلباتها. لا حالات ولا تواريخ ولا أماكن. هذه ليست نسخة احتياطية.","Export framework":"تصدير الإطار",
"Share framework":"مشاركة الإطار","Share as link":"مشاركة كرابط","Import framework":"استيراد الإطار",
"Copy link":"نسخ الرابط","Share...":"مشاركة...","The link holds logbook names and requirements only, no cases. Anyone with the link can read those names and requirement notes.":"الرابط يحوي أسماء السجلات ومتطلباتها فقط، لا حالات. أي شخص معه الرابط يمكنه قراءة تلك الأسماء وملاحظات المتطلبات.",
"Could not make a link. Use Export framework instead.":"تعذّر إنشاء رابط. استخدم تصدير الإطار بدلًا من ذلك.","YourLog is locked":"سجلك مقفل","Enter PIN.":"أدخل الرقم السري.",
"Unlock":"فتح القفل","Forgot PIN?":"نسيت الرقم السري؟","Hides the screen when you leave the app. It does not encrypt your notes.":"يخفي الشاشة عند مغادرة التطبيق. لا يشفّر ملاحظاتك.",
"PIN":"الرقم السري","4 to 8 digits. You are asked for it when you come back to the app.":"من 4 إلى 8 أرقام. يُطلب منك عند عودتك إلى التطبيق.","4 to 8 digits":"من 4 إلى 8 أرقام",
"If I forget the PIN":"إذا نسيت الرقم السري","The only way back in is wiping the app, which deletes all cases and the safety copies. Keep a backup.":"الطريقة الوحيدة للعودة هي مسح التطبيق، ما يحذف كل الحالات ونسخ الأمان. احتفظ بنسخة احتياطية.",
"Save as spreadsheet (CSV)":"حفظ كجدول (CSV)","Note (optional)":"ملاحظة (اختياري)","Section (optional)":"القسم (اختياري)",
"What counts (optional)":"ما يُحتسب (اختياري)","Cases (date, code, level, supervisor)":"الحالات (التاريخ، الرمز، المستوى، المشرف)",
"Handover note (what to watch, what is pending)":"ملاحظة التسليم (ما يُراقب وما هو معلّق)",
"Tap one option in a dashed group. Tap it again to clear.":"اضغط خيارًا واحدًا في مجموعة متقطعة الحدود. اضغطه مجددًا للمسح.",
"Or pick your own (up to three)":"أو اختر بنفسك (حتى ثلاثة)","None of these apply (score 0)":"لا ينطبق أي منها (النتيجة 0)",
"Management by diagnosis (from the books)":"التدبير حسب التشخيص (من الكتب)","Not found in the books (needs a source)":"غير موجود في الكتب (يحتاج مصدرًا)",
"Turn on lock":"تفعيل القفل","Lock is on. It does not encrypt your notes.":"القفل مفعّل. لا يشفّر ملاحظاتك.","Current PIN":"الرقم السري الحالي",
"New PIN, or leave empty to turn the lock off":"رقم سري جديد، أو اتركه فارغًا لإيقاف القفل","Starred":"المميزة بنجمة","Specialties":"التخصصات",
"Clear recent":"مسح الأخيرة","Jump to letter":"الانتقال إلى حرف","Show all":"عرض الكل",
"Sections":"الأقسام","you are here":"أنت هنا","This topic has one section.":"لهذا الموضوع قسم واحد.",
"CONTINUE READING":"متابعة القراءة","Resume":"استئناف","Favourites":"المفضلة",
"Recent":"الأخيرة","Recent topics":"المواضيع الأخيرة","My topics":"مواضيعي",
"All topics":"كل المواضيع","At a glance":"نظرة سريعة","Also in this index":"أيضًا في هذا الفهرس",
"Class and index lists":"قوائم التصنيف والفهرس","Full text":"النص الكامل","Prescription":"الوصفة",
"Brands by form":"العلامات حسب الشكل","Loading Rxology…":"جارٍ تحميل Rxology…","Rxology needs its data file. It is loaded separately from GPology, UptoNow and your cases.":"يحتاج Rxology ملف بياناته. يُحمَّل منفصلًا عن GPology وUptoNow وحالاتك.",
"Try again":"حاول مجددًا","Search failed. Try again.":"فشل البحث. حاول مجددًا.","Searching...":"جارٍ البحث...",
"Searching topics kept on this phone...":"جارٍ البحث في المواضيع المحفوظة على هذا الهاتف...","Showing and searching only the topics kept on this phone.":"يُعرض ويُبحث فقط في المواضيع المحفوظة على هذا الهاتف.","Download the library":"تنزيل المكتبة",
"Download the library?":"تنزيل المكتبة؟","Downloading the library":"جارٍ تنزيل المكتبة","Start download":"بدء التنزيل",
"Loading the library...":"جارٍ تحميل المكتبة...","Loading the library: reading the index.":"جارٍ تحميل المكتبة: قراءة الفهرس.","The library is empty for now":"المكتبة فارغة حاليًا",
"No topic contains these words.":"لا موضوع يحوي هذه الكلمات.","No topic found":"لم يُوجد موضوع","No topics opened yet. Topics you open appear here.":"لا مواضيع فُتحت بعد. المواضيع التي تفتحها تظهر هنا.",
"Topics you write yourself are kept here, separate from the library data.":"المواضيع التي تكتبها بنفسك تُحفظ هنا، منفصلة عن بيانات المكتبة.","Whole library":"المكتبة كاملة","Related topics in Library":"مواضيع ذات صلة في المكتبة",
"Find":"بحث","Clear search":"مسح البحث","Type a word to search.":"اكتب كلمة للبحث.",
"Importing":"جارٍ الاستيراد","Import data file":"استيراد ملف بيانات","Choose a file":"اختيار ملف",
"Not enough free space":"لا مساحة حرة كافية","Checking free space...":"جارٍ فحص المساحة الحرة...","UptoNow opens without a connection.":"يفتح UptoNow دون اتصال.",
"Offline.":"دون اتصال.","Kept":"محفوظة","New topic":"موضوع جديد",
"Edit topic":"تعديل الموضوع","Sources":"المصادر","How it works":"كيف يعمل",
"Add to Plan":"إضافة إلى الخطة","Add to case notes":"إضافة إلى ملاحظات الحالة","Add to summary":"إضافة إلى الملخص",
"Copy result":"نسخ النتيجة","For this diagnosis":"لهذا التشخيص","Wider list for this complaint":"القائمة الأوسع لهذه الشكوى",
"No prescription for this condition.":"لا وصفة لهذه الحالة.","Safety:":"السلامة:","Adult doses shown - confirm age.":"جرعات البالغين معروضة — تأكد من العمر.",
"From the prescription book, as printed. A suggestion only - it is not added to the order.":"من كتاب الوصفات كما هو مطبوع. اقتراح فقط — لا يُضاف إلى الطلب.","Check dose":"تحقق من الجرعة","Hidden for this patient":"مخفي لهذا المريض",
"Hide":"إخفاء","Logbook":"السجل","Logbooks":"السجلات",
"Timeline":"الخط الزمني","Archived":"تمت الأرشفة","New logbook":"سجل جديد",
"Create a logbook":"إنشاء سجل","A logbook lists the cases required in a rotation. You decide what counts.":"السجل يضم الحالات المطلوبة في دورة تدريبية. أنت تقرر ما يُحسب.","No logbooks yet. A logbook is the list of cases your rotation requires.":"لا سجلات بعد. السجل هو قائمة الحالات التي تتطلبها دورتك.",
"No requirements yet. Add the list your rotation asks for, one at a time or by pasting it.":"لا متطلبات بعد. أضف القائمة التي تطلبها دورتك، واحدًا تلو الآخر أو بلصقها.","No requirements yet.":"لا متطلبات بعد.","No requirements in this logbook yet.":"لا متطلبات في هذا السجل بعد.",
"Add requirement":"إضافة متطلب","Add requirements":"إضافة متطلبات","Add cases you already logged":"إضافة حالات سجلتها مسبقًا",
"Manage this logbook":"إدارة هذا السجل","What counts:":"ما يُحسب:","Edit requirement":"تعديل المتطلب",
"Sub-requirements":"متطلبات فرعية","Add a sub-requirement":"إضافة متطلب فرعي","Optional. A heading can hold its own counters, and a case counted in one rolls up to it.":"اختياري. العنوان يمكن أن يحمل عدّاداته الخاصة، والحالة المحسوبة فيه تصعد إليه.",
"No case counted here yet.":"لا حالة محسوبة هنا بعد.","Add a case":"إضافة حالة","Add another case":"إضافة حالة أخرى",
"Not counted":"غير محسوبة","Linked to this requirement, but below the level it asks for.":"مرتبطة بهذا المتطلب، لكن دون المستوى المطلوب.","Move up":"نقل لأعلى",
"Move down":"نقل لأسفل","Move out to the top level":"النقل إلى المستوى الأعلى","Delete this requirement":"حذف هذا المتطلب",
"How many":"كم العدد","Minimum supervision level":"الحد الأدنى لمستوى الإشراف","Any level":"أي مستوى",
"A case below this level stays linked but is not counted.":"الحالة دون هذا المستوى تبقى مرتبطة لكن لا تُحسب.","Count: N cases of this":"العدّ: N حالة من هذا","Specific: one named item":"محدد: بند واحد مسمى",
"Procedure: N times":"إجراء: N مرة","One per line. End a line with 5x to set how many. Rows copied from a spreadsheet work too.":"واحد في كل سطر. اختم السطر بـ 5x لتحديد العدد. الصفوف المنسوخة من جدول تعمل أيضًا.","Add these lines":"إضافة هذه الأسطر",
"Add selected":"إضافة المختار","Every case counted here without a requirement goes to the one you pick.":"كل حالة محسوبة هنا دون متطلب تذهب إلى ما تختاره.","The installed app cannot open the print dialog on a phone. Save a printable copy and print it, or open YourLog in Safari or Chrome.":"التطبيق المثبّت لا يستطيع فتح حوار الطباعة على الهاتف. احفظ نسخة قابلة للطباعة واطبعها، أو افتح سجلك في Safari أو Chrome.",
"Save a printable copy":"حفظ نسخة قابلة للطباعة","Hand over to a supervisor":"تسليم إلى مشرف","Delete this logbook":"حذف هذا السجل",
"Deleting a logbook never deletes your cases. Archiving hides it and keeps everything.":"حذف سجل لا يحذف حالاتك أبدًا. الأرشفة تخفيه وتبقي كل شيء.","Archive this logbook":"أرشفة هذا السجل","Unarchive this logbook":"إلغاء أرشفة هذا السجل",
"Personal sign-off note":"ملاحظة اعتماد شخصية","Your own record that a supervisor signed this logbook. It is not an official signature.":"سجلك الخاص بأن مشرفًا وقّع هذا السجل. ليست توقيعًا رسميًا.","No cases yet. Write a case first, then count it here.":"لا حالات بعد. اكتب حالة أولًا، ثم احسبها هنا.",
"To tie one of them to a requirement, open the requirement and add it there.":"لربط واحدة منها بمتطلب، افتح المتطلب وأضفها هناك.","Clear search and dates":"مسح البحث والتواريخ","From":"من",
"To":"إلى","Requirement":"المتطلب","Target":"الهدف",
"Includes its sub-requirements":"يشمل متطلباته الفرعية","Personal record made by the trainee. Not an official document.":"سجل شخصي أعده المتدرب. ليس وثيقة رسمية.","Hand over this logbook":"تسليم هذا السجل",
"Choose what to share":"اختر ما تشاركه","A supervisor can read and print it. Untick what you do not want to send.":"يمكن للمشرف قراءته وطباعته. ألغِ تحديد ما لا تريد إرساله.","Untick what you do not want to send.":"ألغِ تحديد ما لا تريد إرساله.",
"Create link":"إنشاء رابط","The logbook is inside the link. Anyone with the link can read it. Share it only with your supervisor.":"السجل داخل الرابط. أي شخص معه الرابط يمكنه قراءته. شاركه مع مشرفك فقط.","Check before sharing":"تحقق قبل المشاركة",
"Fix it in the case, then create the link again.":"أصلحه في الحالة، ثم أنشئ الرابط مجددًا.","Too large for a QR code. Send the link.":"كبير جدًا لرمز QR. أرسل الرابط.","Too large for a QR code. Send the link, or untick sections.":"كبير جدًا لرمز QR. أرسل الرابط، أو ألغِ تحديد أقسام.",
"Logbook from a trainee":"سجل من متدرب","Read-only view. Nothing is saved on this phone.":"عرض للقراءة فقط. لا يُحفظ شيء على هذا الهاتف.","Included":"مضمّن",
"Nothing to import.":"لا شيء للاستيراد.","Counts in a logbook":"تُحسب في سجل","Case logbook":"سجل الحالة",
"Logbook note":"ملاحظة السجل","Supervisor":"المشرف","Supervisor name":"اسم المشرف",
"Supervisor sign":"توقيع المشرف","Rotation or place":"الدورة أو المكان","Clerked: you took the history and examined. Managed: you also planned and followed up.":"أخذت التاريخ وفحصت. أدرت الحالة: خططت وتابعت أيضًا.",
"A case counts only after you save it.":"الحالة تُحسب فقط بعد حفظها.","A logbook requirement counts this case only at its level or above.":"متطلب السجل يحسب هذه الحالة فقط عند مستواه أو أعلى.","Counted directly in this heading":"محسوبة مباشرة في هذا العنوان",
"Counted in this logbook, not yet tied to a requirement.":"محسوبة في هذا السجل، ولم تُربط بمتطلب بعد.","Cases for this requirement":"حالات هذا المتطلب","Add existing cases":"إضافة حالات موجودة",
"Add to my cases":"إضافة إلى حالاتي","Start a new empty list":"بدء قائمة فارغة جديدة","Start a new empty list?":"بدء قائمة فارغة جديدة؟",
"Hand over this case":"تسليم هذه الحالة","Your role, supervision, notes, learning points and logbook details are never included.":"دورك ومستوى إشرافك وملاحظاتك ونقاط تعلمك وتفاصيل سجلك لا تُضمَّن أبدًا.","The link holds the case as it is now. Make a new link after edits.":"الرابط يحوي الحالة كما هي الآن. أنشئ رابطًا جديدًا بعد التعديلات.",
"No patient names, phone numbers or file numbers in the case. The app warns if text looks like one.":"لا أسماء مرضى ولا أرقام هواتف أو ملفات في الحالة. التطبيق ينبّه إن بدا النص كذلك.","The case is inside the link. Anyone with the link can read it. Share it only with the colleague taking over.":"الحالة داخل الرابط. أي شخص معه الرابط يمكنه قراءتها. شاركه فقط مع الزميل المستلم.","Cannot create the link yet":"لا يمكن إنشاء الرابط بعد",
"Remove it, then create the link again.":"أزله، ثم أنشئ الرابط مجددًا.","Case from a colleague":"حالة من زميل","Using the installed app?":"تستخدم التطبيق المثبّت؟",
"Receive a handover, paste it. Or scan the QR code in the app.":"لاستلام تسليم، الصقه. أو امسح رمز QR في التطبيق.","Not stated":"غير مذكور","Preview":"معاينة",
"Handover note":"ملاحظة التسليم","Nothing is saved until you press Add. Check that the text contains no patient name or number.":"لا يُحفظ شيء حتى تضغط إضافة. تأكد أن النص لا يحوي اسم مريض أو رقمًا.","Bed / code for your list":"السرير / الرمز لقائمتك",
"No camera?":"لا كاميرا؟","Choose a photo of the QR":"اختر صورة لرمز QR","Paste the link instead":"الصق الرابط بدلًا من ذلك",
"Starting camera...":"جارٍ تشغيل الكاميرا...","Copy for handover":"نسخ للتسليم","Copy summary only":"نسخ الملخص فقط",
"Full summary":"الملخص الكامل","Case saved":"حُفظت الحالة","Search code or complaint":"ابحث بالرمز أو الشكوى",
"Code, complaint or diagnosis":"الرمز أو الشكوى أو التشخيص","Find in this topic":"ابحث في هذا الموضوع","For your supervisor (optional)":"لمشرفك (اختياري)",
"One thing to remember...":"شيء واحد تتذكره...","Plan and follow-up...":"الخطة والمتابعة...","Search conditions and drugs":"ابحث في الحالات والأدوية",
"Search my topics...":"ابحث في مواضيعي...","Topic or guideline to read":"موضوع أو إرشاد للقراءة","Type it, then Add":"اكتبه، ثم إضافة",
"Type or paste text.":"اكتب أو الصق نصًا.","Type the complaint":"اكتب الشكوى","What it turned out to be":"ما تبيّن أنه",
"Who, what, at what age...":"من، ماذا، في أي عمر...","Add an update (e.g. CXR done, improving)":"أضف تحديثًا (مثل: أُجري CXR، يتحسن)","Case summary":"ملخص الحالة",
"Close the tour":"إغلاق الجولة","Dictate":"إملاء","Duration number":"رقم المدة",
"Enter the result":"أدخل النتيجة","Filter":"تصفية","Find a finding":"ابحث عن نتيجة",
"Full screen table":"جدول بملء الشاشة","Larger text":"نص أكبر","Mark done":"تعليم كمنجز",
"Next match":"التطابق التالي","One fewer":"واحد أقل","One more":"واحد أكثر",
"Previous match":"التطابق السابق","Read so far":"المقروء حتى الآن","Reader":"القارئ",
"Remove saved view":"إزالة العرض المحفوظ","Search UptoNow":"ابحث في UptoNow","Search my topics":"ابحث في مواضيعي",
"Smaller text":"نص أصغر","Stop waiting for this result":"إيقاف انتظار هذه النتيجة","Tour":"الجولة",
"Unit":"الوحدة","Open in Library":"فتح في المكتبة","Re-checked page":"صفحة أُعيد فحصها",
"Waiting for result":"بانتظار النتيجة","🎙 Dictate":"🎙 إملاء","✓ All normal":"✓ الكل طبيعي",
"All normal":"الكل طبيعي","Vitals normal":"العلامات الحيوية طبيعية","Labs":"التحاليل",
"Findings":"النتائج","Learning point":"نقطة التعلم","Current drugs / allergies":"الأدوية الحالية / الحساسية",
"Age / sex":"العمر / الجنس","RBS unit":"وحدة سكر الدم","Choose one":"اختر واحدًا",
"Already done?":"أُنجز مسبقًا؟","Also watch":"انتبه أيضًا","Act now":"تصرّف الآن",
"Cannot miss":"لا يفوّت","Do not":"لا تفعل","Anything else":"شيء آخر",
"Expand all":"توسيع الكل","Collapse all":"طي الكل","Download":"تنزيل",
"Export this case":"تصدير هذه الحالة","Import backup":"استيراد نسخة احتياطية","Export":"تصدير",
"Choose a format.":"اختر صيغة.","Backup file (JSON)":"ملف نسخة احتياطية (JSON)","Share backup file":"مشاركة ملف النسخة",
"Text (.md)":"نص (.md)","Spreadsheet (CSV)":"جدول (CSV)","Logbook table (print / PDF)":"جدول السجل (طباعة / PDF)",
"Portfolio for sign-off (print / PDF)":"ملف الاعتماد (طباعة / PDF)","Copy portfolio as text":"نسخ ملف الاعتماد كنص","Portfolio of cases":"ملف الحالات",
"Undo":"تراجع","Copied":"تم النسخ","Copy failed":"فشل النسخ",
"Copy failed. Use the download button":"فشل النسخ. استخدم زر التنزيل","Saved":"تم الحفظ","Skipped":"تم التخطي",
"Backup downloaded":"تم تنزيل النسخة الاحتياطية","Backup saved":"تم حفظ النسخة الاحتياطية","Backup shared":"تمت مشاركة النسخة الاحتياطية",
"Case restored":"تمت استعادة الحالة","Case text downloaded":"تم تنزيل نص الحالة","Draft discarded":"تم تجاهل المسودة",
"Drafts deleted":"تم حذف المسودات","Follow-up saved":"تم حفظ المتابعة","Framework added.":"تمت إضافة الإطار.",
"Framework file saved":"تم حفظ ملف الإطار","Link copied. Paste it in Settings > Receive a handover":"تم نسخ الرابط. الصقه في الإعدادات > استلام تسليم","Link damaged or incomplete":"الرابط تالف أو ناقص",
"Lock is off":"القفل متوقف","Lock is on":"القفل مفعّل","Logbook deleted":"تم حذف السجل",
"Logbook not found":"السجل غير موجود","Logbooks merged":"تم دمج السجلات","Marked as read":"عُلّم كمقروء",
"Moved to the top level":"نُقل إلى المستوى الأعلى","No cases yet":"لا حالات بعد","No handover link found":"لم يُوجد رابط تسليم",
"No logbooks to export":"لا سجلات للتصدير","No safety copy to restore":"لا نسخة أمان للاستعادة","Not a YourLog handover":"ليس تسليم سجلك",
"Not a YourLog logbook":"ليس سجل سجلك","Not a valid backup file":"ليس ملف نسخة احتياطية صالحًا","Nothing to add":"لا شيء لإضافته",
"Nothing to export":"لا شيء لتصديره","PIN changed":"تم تغيير الرقم السري","Portfolio copied":"تم نسخ ملف الاعتماد",
"Recently deleted emptied":"تم إفراغ المحذوفة مؤخرًا","Requirement deleted":"تم حذف المتطلب","Result saved":"تم حفظ النتيجة",
"Safety copies deleted":"تم حذف نسخ الأمان","Safety copy is damaged":"نسخة الأمان تالفة","That safety copy is damaged too":"نسخة الأمان تلك تالفة أيضًا",
"Select at least one case":"اختر حالة واحدة على الأقل","Sharing failed. Use the download":"فشلت المشاركة. استخدم التنزيل","Spreadsheet saved":"تم حفظ الجدول",
"Started a new empty list":"بدأت قائمة فارغة جديدة","Task deleted.":"تم حذف المهمة.","Text file downloaded":"تم تنزيل الملف النصي",
"The form is still loading":"النموذج ما زال يُحمَّل","The library is not available right now":"المكتبة غير متاحة حاليًا","This browser cannot share files. Download the backup instead.":"هذا المتصفح لا يستطيع مشاركة الملفات. نزّل النسخة الاحتياطية بدلًا من ذلك.",
"Type a title first":"اكتب عنوانًا أولًا","Add a title first":"أضف عنوانًا أولًا","Type it first":"اكتبه أولًا",
"Type the result first":"اكتب النتيجة أولًا","Type the topic first":"اكتب الموضوع أولًا","Type the update first":"اكتب التحديث أولًا",
"Type the task first":"اكتب المهمة أولًا","Type the test first":"اكتب الفحص أولًا","Use 4 to 8 digits":"استخدم من 4 إلى 8 أرقام",
"Wrong PIN":"رقم سري خاطئ","Case not found":"الحالة غير موجودة","Check before saving":"تحقق قبل الحفظ",
"Check the note before saving":"تحقق من الملاحظة قبل الحفظ","Could not build the backup file":"تعذّر بناء ملف النسخة الاحتياطية","Could not keep a copy - the case was not deleted":"تعذّر الاحتفاظ بنسخة — لم تُحذف الحالة",
"Could not save":"تعذّر الحفظ","Delete this case?":"حذف هذه الحالة؟","Discard this draft?":"تجاهل هذه المسودة؟",
"The text in it is deleted. Cases you already saved are not affected.":"النص فيها سيُحذف. الحالات التي حفظتها لا تتأثر.","Already here":"موجودة مسبقًا","This case is already in the app.":"هذه الحالة موجودة في التطبيق مسبقًا.",
"Keep both":"الاحتفاظ بالاثنتين","Replace existing":"استبدال الموجودة","Skip":"تخطي",
"Close this case?":"إغلاق هذه الحالة؟","Reopen this case?":"إعادة فتح هذه الحالة؟","The case moves to Closed and leaves the open list.":"تنتقل الحالة إلى المغلقة وتغادر قائمة المفتوحة.",
"The case returns to the open list.":"تعود الحالة إلى قائمة المفتوحة.","Case closed":"أُغلقت الحالة","Case reopened":"أُعيد فتح الحالة",
"Final summary copied":"تم نسخ الملخص النهائي","Note copied":"تم نسخ الملاحظة","Pick a chief complaint or enter a diagnosis":"اختر شكوى رئيسية أو أدخل تشخيصًا",
"Task saved":"تم حفظ المهمة","Task added":"تمت إضافة المهمة","Framework not applied: could not read the file":"لم يُطبق الإطار: تعذّرت قراءة الملف",
"Framework not applied: file too large":"لم يُطبق الإطار: الملف كبير جدًا","Framework not applied: link damaged, incomplete or not a framework link":"لم يُطبق الإطار: الرابط تالف أو ناقص أو ليس رابط إطار","Framework not applied: made by a newer version of YourLog. Update the app, or ask for the file.":"لم يُطبق الإطار: صُنع بإصدار أحدث من سجلك. حدّث التطبيق، أو اطلب الملف.",
"Framework not applied: not a valid framework file":"لم يُطبق الإطار: ليس ملف إطار صالحًا","Not saved: too large for this phone's storage. Split it into smaller topics.":"لم يُحفظ: كبير جدًا لتخزين هذا الهاتف. قسّمه إلى مواضيع أصغر.","Kept on this phone for 14 days. Star it to keep it for good.":"محفوظ على هذا الهاتف 14 يومًا. ميّزه بنجمة للاحتفاظ به دائمًا.",
"Saving is blocked in this browser (private mode or restricted file access). Cases will be lost when you close the page. Use Backup often, or open the file in your normal browser.":"الحفظ محظور في هذا المتصفح (وضع خاص أو وصول مقيد للملفات). ستُفقد الحالات عند إغلاق الصفحة. استخدم النسخ الاحتياطي كثيرًا، أو افتح الملف في متصفحك العادي.","Your saved cases could not be read":"تعذّرت قراءة حالاتك المحفوظة","The list stored on this phone is damaged, so the app is showing an empty list. Nothing will be saved over it: new saves are refused until you restore a safety copy or start a new list.":"القائمة المخزنة على هذا الهاتف تالفة، لذا يعرض التطبيق قائمة فارغة. لن يُحفظ شيء فوقها: الحفظ الجديد مرفوض حتى تستعيد نسخة أمان أو تبدأ قائمة جديدة.",
"Delete the damaged list":"حذف القائمة التالفة","Restore a safety copy":"استعادة نسخة أمان","Restore safety copy":"استعادة نسخة الأمان",
"Your cases list is empty, but a safety copy exists":"قائمة حالاتك فارغة، لكن توجد نسخة أمان","Type a name first.":"اكتب اسمًا أولًا.","Quick entry hit an error — tap the findings below instead.":"حدث خطأ في الإدخال السريع — اضغط النتائج بالأسفل بدلًا من ذلك.",
"Quick entry unavailable — tap the findings below.":"الإدخال السريع غير متاح — اضغط النتائج بالأسفل.","Review, then confirm — راجع ثم أكّد":"راجع ثم أكّد","Nothing is saved until you confirm the list.":"لا يُحفظ شيء حتى تؤكد القائمة.",
"Type or dictate the findings (optional)":"اكتب أو املِ النتائج (اختياري)","Find a finding... ابحث: sweating / تعرق / SOB":"ابحث عن نتيجة... sweating / تعرق / SOB","Matched:":"طابق:",
"Unmatched:":"غير مطابق:","low confidence":"ثقة منخفضة","ambiguous — check":"ملتبس — تحقق",
"expected":"متوقع","no date":"لا تاريخ","more in Log":"المزيد في السجل",
"left":"متبقٍ","read":"مقروء","topics":"مواضيع",
"tools":"أدوات","case":"حالة","cases":"حالات",
"copies":"نسخ","copy":"نسخة","deleted":"محذوفة",
"draft":"مسودة","drafts":"مسودات","lines":"أسطر",
"brands":"علامات","forms":"أشكال","other source":"مصدر آخر",
"guideline links":"روابط إرشادية","patient education":"تعليم المرضى","read only":"للقراءة فقط",
"not graded":"غير مصنّف","level not set":"المستوى غير محدد","no code":"لا رمز",
"none":"لا شيء","archived":"مؤرشفة","Not saved":"غير محفوظة",
"1 tap present · 2 absent":"ضغطة: موجود · ضغطتان: غائب","Checked against the app questions":"تم التحقق مقابل أسئلة التطبيق","Differentials and how common":"التشخيصات التفريقية ومدى شيوعها",
"Dose details are not available for this page.":"تفاصيل الجرعة غير متاحة لهذه الصفحة.","Dose text":"نص الجرعة","Expected tomorrow":"متوقع غدًا",
"Form in this line":"النموذج في هذا السطر","Go to Exam":"الذهاب إلى الفحص","Go to History":"الذهاب إلى التاريخ المرضي",
"Green common, orange less common, red rare, grey not graded. Grading is from a UK book.":"الأخضر شائع، البرتقالي أقل شيوعًا، الأحمر نادر، الرمادي غير مصنّف. التصنيف من كتاب بريطاني.","Mark all None / Normal":"تعليم الكل: لا شيء / طبيعي","Most used":"الأكثر استخدامًا",
"No plan items selected yet":"لا بنود خطة مختارة بعد","No updates yet.":"لا تحديثات بعد.","None yet. Cases with a matching diagnosis or differential appear here.":"لا شيء بعد. الحالات ذات تشخيص أو تفريقي مطابق تظهر هنا.",
"Note":"ملاحظة","Nothing left to cover.":"لا شيء متبقٍ للتغطية.","Plan unavailable":"الخطة غير متاحة",
"Preparation lists that sit inside their own sections and are listed here in the index.":"قوائم تحضير تقع داخل أقسامها الخاصة ومدرجة هنا في الفهرس.","Role":"الدور","Saved on this phone":"محفوظ على هذا الهاتف",
"Setting":"المكان","Suggestions only. Nothing here is part of the case until you tick it.":"اقتراحات فقط. لا شيء هنا جزء من الحالة حتى تعلّمه.","Tables":"الجداول",
"Text":"النص","The note travels with the logbook handover, not with the case note.":"الملاحظة تسافر مع تسليم السجل، لا مع ملاحظة الحالة.","This name has more than one page. Pick the one you want.":"لهذا الاسم أكثر من صفحة. اختر ما تريد.",
"This topic is not available.":"هذا الموضوع غير متاح.","Ticked earlier. These do not fit the age or sex now entered. Tap one to remove it.":"عُلّمت سابقًا. هذه لا تناسب العمر أو الجنس المدخل الآن. اضغط واحدة لإزالتها.","Try another word.":"جرّب كلمة أخرى.",
"Use only for things you actually asked or examined. The red-flag screen still shows everything.":"استخدمه فقط لما سألته أو فحصته فعلًا. شاشة علامات الخطر ما زالت تعرض كل شيء.","What I did":"ما فعلته","Your own part in this case. Not included in handovers.":"دورك الخاص في هذه الحالة. لا يُضمَّن في التسليمات.",
"Suggested from your entries":"مقترح من مدخلاتك","Do not miss":"لا يفوّت","Diagnoses appear as you tap findings.":"تظهر التشخيصات كلما ضغطت النتائج.",
"Diagnoses appear as you tap findings":"تظهر التشخيصات كلما ضغطت النتائج","Read about your picks":"اقرأ عن اختياراتك","Use this as my list":"استخدم هذا كقائمتي",
"Yes":"نعم","No":"لا","common":"شائع",
"less common":"أقل شيوعًا","rare":"نادر","can't miss":"لا يفوّت",
"All calculators":"كل الحاسبات","Added to Plan":"أُضيف إلى الخطة","Added to case notes":"أُضيف إلى ملاحظات الحالة",
"Added to summary":"أُضيف إلى الملخص","Past history":"التاريخ السابق","Past medical history":"التاريخ الطبي السابق",
"Past surgical history":"التاريخ الجراحي السابق","Drugs and allergies":"الأدوية والحساسية","Vitals":"العلامات الحيوية",
"Examination findings":"نتائج الفحص","Red flag screen":"شاشة علامات الخطر","Plan / orders":"الخطة / الطلبات",
"Orders":"الطلبات","Investigations":"الفحوصات","Show less":"عرض أقل",
"Show more":"عرض المزيد","more":"المزيد","less":"أقل",
"Search complaints":"ابحث في الشكاوي","Search":"بحث","Filter":"تصفية",
"Sort by":"الترتيب حسب","New case":"حالة جديدة","Edit case":"تعديل الحالة",
"Save case":"حفظ الحالة","Delete this case":"حذف هذه الحالة","Export this case":"تصدير هذه الحالة",
"Waiting":"بانتظار","Overdue":"متأخر","Due":"مستحق",
"Expected":"متوقع","Ordered":"طُلب","Received":"استُلم",
"Pending":"قيد الانتظار","Completed":"مكتمل","Install":"تثبيت",
"Installed":"مثبّت","Update":"تحديث","Available":"متاح",
"Share":"مشاركة","Print":"طباعة","Copy":"نسخ",
"Download":"تنزيل","Upload":"رفع","Import":"استيراد",
"Export":"تصدير","Restore":"استعادة","Backup":"النسخ الاحتياطي",
"Settings":"الإعدادات","Appearance":"المظهر","Security":"الأمان",
"About":"حول التطبيق","Writing":"الكتابة","Your cases":"حالاتك",
"Danger zone":"منطقة الخطر","Language":"اللغة",
"General tools":"أدوات عامة","No calculators linked to this complaint.":"لا حاسبات مرتبطة بهذه الشكوى.","Pinned":"مثبّتة",
"suggested":"مقترح","Tap: yes. Tap again: no. Once more: clear.":"ضغطة: نعم. ضغطة أخرى: لا. مرة أخرى: مسح.","Flags come from your entries. Tap to change.":"العلامات تأتي من مدخلاتك. اضغط للتغيير.",
"Also watch for":"انتبه أيضًا إلى","from your entries":"من مدخلاتك","Hmm?":"همم؟","Not asked or examined yet":"ما لم يُسأل أو يُفحص بعد","Most likely":"الأكثر احتمالًا",
"Ordered by matching findings.":"مرتبة حسب النتائج المطابقة.","Three already. Remove one first.":"ثلاثة مسبقًا. أزل واحدًا أولًا.","Add age and sex in step 1 to see the chance of heart artery disease.":"أضف العمر والجنس في الخطوة 1 لرؤية احتمال مرض شرايين القلب.",
"Tests at bedside":"فحوصات بجانب السرير"
};
function uiTr(t){
  if(UIAR[t])return UIAR[t];
  var m;
  if((m=t.match(/^More \((\d+)\)$/)))return "المزيد ("+m[1]+")";
  if((m=t.match(/^Step (\d+) of 6: (.+)$/)))return "الخطوة "+m[1]+" من 6: "+(UIAR[m[2]]||m[2]);
  if((m=t.match(/^(\d+) of 6 · (.+)$/)))return m[1]+" من 6 · "+(UIAR[m[2]]||m[2]);
  if((m=t.match(/^Next: (.+)$/)))return "التالي: "+(UIAR[m[1]]||m[1]);
  if((m=t.match(/^: (.+)$/)))return ": "+(UIAR[m[1]]||m[1]);
  if(t==="changes")return "التغييرات";
  if((m=t.match(/^Go to step (\d+): (.+)$/)))return "الذهاب إلى الخطوة "+m[1]+": "+(UIAR[m[2]]||m[2]);
  if((m=t.match(/^Backed up (\d+) days ago$/)))return "نُسخ احتياطيًا قبل "+m[1]+" يوم";
  if((m=t.match(/^(\d+) days ago$/)))return "قبل "+m[1]+" يوم";
  if((m=t.match(/^What's new in (.+)$/)))return "ما الجديد في "+m[1];
  if((m=t.match(/^Version (.+)$/)))return "الإصدار "+m[1];
  if((m=t.match(/^Differential vs final \((\d+) cases?\)$/)))return "التفريقي مقابل النهائي ("+m[1]+" حالة)";
  if((m=t.match(/^Coming up \((\d+) days\)$/)))return "قادم ("+m[1]+" أيام)";
  if((m=t.match(/^Counts in (.+)$/)))return "تُحسب في "+m[1];
  if((m=t.match(/^Back to (.+)$/))&&UIAR[m[1]])return "رجوع إلى "+UIAR[m[1]];
  if((m=t.match(/^via (.+)$/)))return "عبر "+m[1];
  if((m=t.match(/^deleted (.+)$/)))return "حُذفت "+m[1];
  if((m=t.match(/^Restored (\d+) cases?$/)))return "تمت استعادة "+m[1]+" حالة";
  if((m=t.match(/^Imported (\d+) cases?\.?$/)))return "تم استيراد "+m[1]+" حالة";
  if((m=t.match(/^Added (\d+) cases?\.?$/)))return "تمت إضافة "+m[1]+" حالة";
  if((m=t.match(/^(\d+) finding\(s\) added\.?$/)))return "أُضيفت "+m[1]+" نتيجة";
  if((m=t.match(/^(\d+) MATCHING$/)))return m[1]+" مطابقة";
  if((m=t.match(/^(\d+) title match(?:es)?\.$/)))return m[1]+" تطابق في العناوين.";
  if((m=t.match(/^(\d+)% read$/)))return m[1]+"٪ مقروء";
  if((m=t.match(/^(\d+) left$/)))return m[1]+" متبقٍ";
  if((m=t.match(/^Read \((\d+)\)$/)))return "قراءة ("+m[1]+")";
  if((m=t.match(/^To read \((\d+)\)$/)))return "للقراءة ("+m[1]+")";
  if((m=t.match(/^(\d+) more in Log$/)))return m[1]+" المزيد في السجل";
  if((m=t.match(/^(\d+) of (\d+) sections answered$/)))return m[1]+" من "+m[2]+" أقسام أُجيبت";
  if((m=t.match(/^(\d+) of (\d+) counted$/)))return m[1]+" من "+m[2]+" محسوبة";
  if((m=t.match(/^(\d+) tasks?$/)))return m[1]+" مهمة";
  if((m=t.match(/^(\d+) results?$/)))return m[1]+" نتيجة";
  if((m=t.match(/^(\d+) topics?$/)))return m[1]+" موضوع";
  if((m=t.match(/^(\d+) tools?$/)))return m[1]+" أداة";
  if((m=t.match(/^(\d+) cases?$/)))return m[1]+" حالة";
  if((m=t.match(/^(\d+) copies$/)))return m[1]+" نسخة";
  if((m=t.match(/^(\d+) copy$/)))return m[1]+" نسخة";
  if((m=t.match(/^(\d+) deleted$/)))return m[1]+" محذوفة";
  if((m=t.match(/^(\d+) drafts?$/)))return m[1]+" مسودة";
  if((m=t.match(/^(\d+) lines$/)))return m[1]+" سطر";
  if((m=t.match(/^(\d+) brands · (\d+) forms$/)))return m[1]+" علامة · "+m[2]+" شكل";
  if((m=t.match(/^(.+) needs you today$/)))return m[1]+" يحتاجك اليوم";
  if((m=t.match(/^(.+) need you today$/)))return m[1]+" تحتاجك اليوم";
  if((m=t.match(/^Ordered (.+)$/)))return "طُلب "+m[1];
  if((m=t.match(/^expected (.+)$/)))return "متوقع "+m[1];
  if((m=t.match(/^Due (.+)$/)))return "مستحق "+m[1];
  if((m=t.match(/^Overdue (.+)$/)))return "متأخر "+m[1];
  if((m=t.match(/^Last edited (.+)$/)))return "آخر تعديل "+m[1];
  if((m=t.match(/^Started (.+)$/)))return "بدأ "+m[1];
  if((m=t.match(/^Kept\. Last edited (.+)$/)))return "محفوظة. آخر تعديل "+m[1];
  if((m=t.match(/^Draft saved automatically — case not saved yet\. Started (.+)$/)))return "المسودة محفوظة تلقائيًا — الحالة لم تُحفظ بعد. بدأت "+m[1];
  if((m=t.match(/^Not saved\. Started (.+)$/)))return "غير محفوظة. بدأت "+m[1];
  if((m=t.match(/^Draft — (.+)$/)))return "مسودة — "+m[1];
  if((m=t.match(/^Suggested from your entries \((\d+)\)$/)))return "مقترح من مدخلاتك ("+m[1]+")";
  if((m=t.match(/^More questions \((\d+)\)$/)))return "أسئلة إضافية ("+m[1]+")";
  if((m=t.match(/^Use these (\d+) as my list$/)))return "استخدم هذه "+m[1]+" كقائمتي";
  if((m=t.match(/^(.+) does not fit the sex entered \((male|female)\)\. It is kept until you remove it — tap ✕ on it above to remove\.$/)))return m[1]+" لا يناسب الجنس المُدخل ("+(m[2]==="male"?"ذكر":"أنثى")+"). يبقى محفوظًا حتى تزيله — انقر ✕ عليه أعلاه للإزالة.";
  if((m=t.match(/^Remove (.+)$/)))return "إزالة "+m[1];
  if(t==="Remove")return "إزالة";
  if((m=t.match(/^(.+) cannot be chosen for a (male|female) patient\.$/)))return m[1]+" لا يمكن اختيارها لحالة "+(m[2]==="male"?"ذكر":"أنثى")+".";
  if((m=t.match(/^Sex changed\. (.*)$/)))return "تغيّر الجنس. "+(uiTr(m[1])||m[1]);
  if((m=t.match(/^(.+) no longer fits and is kept until you remove it in Diagnoses\.$/)))return m[1]+" لم يعد يناسب، ويبقى محفوظًا حتى تزيله من التشخيصات.";
  if((m=t.match(/^Most likely \((\d+)\)$/)))return "الأكثر احتمالًا ("+m[1]+")";
  if((m=t.match(/^Supports: (.+)$/)))return "يدعم: "+m[1];
  if((m=t.match(/^Against: (.+)$/)))return "ضد: "+m[1];
  if((m=t.match(/^Differential diagnosis (\d+) \/ top (\d+)$/)))return "التشخيص التفريقي "+m[1]+" / الأعلى "+m[2];
  if((m=t.match(/^Differential diagnosis (\d+)$/)))return "التشخيص التفريقي "+m[1];
  if((m=t.match(/^\+(\d+) more$/)))return "+"+m[1]+" المزيد";
  if((m=t.match(/^(\d+) more$/)))return m[1]+" المزيد";
  if((m=t.match(/^Read \((\d+)\)$/)))return "قراءة ("+m[1]+")";
  if((m=t.match(/^(\d+)% done\.?$/)))return m[1]+"٪ منجز";
  if((m=t.match(/^(\d+) of (\d+) done$/)))return m[1]+" من "+m[2]+" منجز";
  if((m=t.match(/^(\d+) requirement(?:s)? done$/)))return m[1]+" متطلب منجز";
  if((m=t.match(/^(\d+) of (\d+) requirement(?:s)? done$/)))return m[1]+" من "+m[2]+" متطلب منجز";
  if((m=t.match(/^Search (.+)$/)))return "ابحث في "+m[1];
  if((m=t.match(/^(\d+) open cases?$/)))return m[1]+(m[1]==="1"?" حالة مفتوحة":" حالات مفتوحة");
  if((m=t.match(/^Newest first\. This phone has version (.+)\.$/)))return "الأحدث أولًا. إصدار هذا الهاتف "+m[1]+".";
  return null;
}
/* Reversible translation: every text node / placeholder / aria-label /
   title we translate remembers its English original (WeakMap), so
   switching back to English restores it in place. The old version
   returned early in English and relied on five renderers, leaving
   static chrome (bottom nav, header, sheets) stuck in Arabic. */
var _i18nOrig=(typeof WeakMap!=="undefined")?new WeakMap():null;
function i18nStore(obj){
  if(!_i18nOrig)return obj._i18n||(obj._i18n={});
  var v=_i18nOrig.get(obj); if(!v){v={};_i18nOrig.set(obj,v)} return v;
}
function i18nAttr(el,key,ar,get,set){
  var st=i18nStore(el),rec=st[key]||(st[key]={}),v=get();
  if(v==null)return;
  if(ar){
    if(rec.ar&&v===rec.ar)return;
    var tr=uiTr(String(v).trim());
    if(tr&&tr!==String(v).trim()){rec.orig=v;rec.ar=tr;set(tr)}
    else{rec.orig=v;rec.ar=null}
  }else if(rec.ar&&v===rec.ar&&rec.orig!=null)set(rec.orig);
}
var _i18nApplying=false;
function applyI18n(){
  if(_i18nApplying)return;
  _i18nApplying=true;
  try{applyI18nInner()}finally{_i18nApplying=false}
}
function applyI18nInner(){
  var ar=uiLang()==="ar";
  try{
    var de=document.documentElement,dir=ar?"rtl":"ltr",lang=ar?"ar":"en";
    if(de.getAttribute("dir")!==dir)de.setAttribute("dir",dir);
    if(de.getAttribute("lang")!==lang)de.setAttribute("lang",lang);
  }catch(e){}
  /* App name: سجلك in Arabic, YourLog in English (header + tab title).
     Arabic is ONE text node: splitting سجل/ك across a span breaks the
     letter joining (سجل ك) and rewriting it on every applyI18n call fed
     the MutationObserver a childList change every 30ms — the flicker
     Nasser saw. Write only on an actual language change; the colour
     touch is a CSS gradient on the single word (.brand-ar). */
  try{
    var bn=document.getElementById&&document.getElementById("brandname");
    if(bn&&bn.getAttribute("data-brand")!==lang){
      bn.setAttribute("data-brand",lang);
      if(ar){bn.className="brand-ar";bn.textContent="سجلك"}
      else{bn.className="";bn.innerHTML='Your<span class="lg">Log</span>'}
    }
    var ttl=ar?"سجلك":"YourLog";
    if(document.title!==ttl)document.title=ttl;
  }catch(e){}
  if(typeof document==="undefined"||!document.body)return;
  var skip={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,SELECT:1};
  var walker;
  try{walker=document.createTreeWalker(document.body,4)}catch(e){return}
  var nodes=[],n;
  while((n=walker.nextNode()))nodes.push(n);
  nodes.forEach(function(node){
    var p=node.parentElement;
    if(!p||skip[p.tagName])return;
    if(p.closest&&p.closest("#brandname,.sumtext,.tbub,#tour,.ddxrow,.libbody,.unbody,.rxbody"))return;
    /* Medical finding chips are never translated, but structural chips
       (Coach / Full form mode switch) are UI chrome and must switch. */
    if(p.closest&&p.closest(".chip")&&!p.closest('[data-xact="setmode"]')&&!p.closest("[data-oth]"))return;
    var st=i18nStore(node),t=node.nodeValue;
    if(!ar){
      if(st.ar&&t===st.ar&&st.orig!=null&&t!==st.orig)node.nodeValue=st.orig;
      return;
    }
    if(st.ar&&t===st.ar)return;
    var trim=t.trim();
    if(!trim)return;
    var tr=null;
    if(trim==="Open"&&p.tagName==="BUTTON")tr="فتح";
    else tr=uiTr(trim);
    if(tr&&tr!==trim){st.orig=t;st.ar=t.replace(trim,tr);if(node.nodeValue!==st.ar)node.nodeValue=st.ar}
    else{st.orig=t;st.ar=null}
  });
  document.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(function(el){
    if(el.closest&&el.closest(".sumtext,.libbody"))return;
    i18nAttr(el,"ph",ar,function(){return el.placeholder},function(v){if(el.placeholder!==v)el.placeholder=v});
  });
  document.querySelectorAll("[aria-label],[title]").forEach(function(el){
    if(el.closest&&el.closest("#brandname,.sumtext,.ddxrow,.libbody"))return;
    if(el.closest&&el.closest(".chip")&&!el.closest('[data-xact="setmode"]')&&!el.closest("[data-oth]"))return;
    ["aria-label","title"].forEach(function(a){
      i18nAttr(el,a,ar,function(){return el.getAttribute&&el.getAttribute(a)},
        function(v){if(el.getAttribute(a)!==v)el.setAttribute(a,v)});
    });
  });
}
var _i18nBusy=false;
function i18nWatch(){
  if(typeof MutationObserver==="undefined"||!document.body)return;
  var mo=new MutationObserver(function(muts){
    if(_i18nBusy||_i18nApplying)return;
    /* Ignore mutations that are only inside the brand name: applyI18n
       owns it and writes it once per language change. */
    var outside=muts.some(function(m){
      var t=m.target;
      return !(t&&t.closest&&t.closest("#brandname"))&&
             !(t&&t.parentElement&&t.parentElement.closest&&t.parentElement.closest("#brandname"));
    });
    if(!outside)return;
    _i18nBusy=true;
    setTimeout(function(){try{applyI18n()}catch(e){}_i18nBusy=false},30);
  });
  mo.observe(document.body,{childList:true,subtree:true});
}
function setLang(l){
  LANG=l;
  try{localStorage.setItem(LANGK,l)}catch(e){}
  /* App renderers live inside the app IIFE: reach them only through the
     explicit window.I18NAPP bridge (bare names threw ReferenceError,
     silently swallowed, so language switching never re-rendered). */
  var A=window.I18NAPP||{};
  ["renderBk","renderToday","renderCases","renderLog","renderAdd"].forEach(function(k){
    try{if(typeof A[k]==="function")A[k]()}catch(e){if(window.console&&console.error)console.error("setLang "+k,e)}
  });
  applyI18n();
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-lang]");
  if(b)setLang(b.dataset.lang);
});
function langCardHTML(){
  var cur=uiLang();
  /* Self-contained section markup: the section helper is private to the app IIFE,
     and calling it from here threw ReferenceError inside the Settings renderer,
     leaving the whole Settings page blank. */
  return '<div class="card"><h2>Interface language</h2>'+
    '<p class="small muted">Changes Settings, the tour and headings only. Questions, DDx and medical content stay as they are.</p>'+
    '<div class="btnrow"><button type="button" class="btn'+(cur==="ar"?"":" s")+'" data-lang="ar" aria-pressed="'+(cur==="ar")+'">'+(cur==="ar"?"✓ ":"")+'العربية</button>'+
    '<button type="button" class="btn'+(cur==="en"?"":" s")+'" data-lang="en" aria-pressed="'+(cur==="en")+'">'+(cur==="en"?"✓ ":"")+'English</button></div></div>';
}
