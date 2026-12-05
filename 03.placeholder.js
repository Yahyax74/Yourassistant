
(function(){
"use strict";
var GROUPS=[
  {n:"Trauma & injury",i:["RTA","FTG (fall to ground)","Fall from height","Direct trauma (DT)","Head injury","Fracture and cannot bear weight","Wound: penetrating trauma","Alleged assault","Burns","Chest injury","Abdominal and pelvic injury","Neck injury","Multiple injuries","Heat, cold or near-drowning","Electric shock","Wound: soft tissue, bite, crush"]},
  {n:"Chest (heart & lungs)",i:["Chest pain","Shortness of breath","Cough","Hemoptysis","Palpitations","Syncope","Leg swelling","High BP","Low BP"]},
  {n:"Abdomen & GI",i:["Abdominal pain","Nausea","Vomiting","Diarrhea","Constipation","Hematemesis","Melena","Rectal bleeding","Jaundice","Abdominal distension","Dysphagia","Hiccups","Dyspepsia","Groin lump","Perianal pain or lump"]},
  {n:"Neuro",i:["Headache","Altered consciousness","Seizure","Weakness","Numbness","Dizziness","Vertigo","Syncope","Confusion or memory loss","Falls or unsteady walking","Stroke or TIA","Tremor"]},
  {n:"Kidney & urine",i:["Dysuria","Flank pain","Hematuria","Polyuria","Reduced urine output","Urinary retention","Urinary leakage","Scrotal swelling or pain","Waterworks problems"]},
  {n:"General",i:["Fever","Fatigue","Weight loss","Pallor","Bleeding and bruising","Epistaxis","Polydipsia","High sugar","Low sugar","Rash","Electrolyte problem","Cannot sleep","Itching","Anxiety","Sweating","Acid-base or magnesium problem","Sexual problems","HIV or AIDS-related problem","Chronic pain","Genital discharge","Weight gain","Daytime sleepiness"]},
  {n:"Bones & joints",i:["Back pain","Joint pain","Joint swelling","Fracture and cannot bear weight","Muscle pain","Neck or shoulder pain","Knee or ankle injury","Hand infection"]},
  {n:"Toxic & allergy",i:["Poisoning and overdose","Snake bite","Scorpion bite","Animal bite","Allergic reaction","Hives or swelling"]},
  {n:"Skin & limb circulation",i:["Skin lesion or mole","Leg ulcer","Varicose veins","Leg pain on walking or cold leg","Cold, colour-changing fingers","Diabetic foot problem"]},
  {n:"Eye",i:["Red eye","Visual loss","Eye injury"]},
  {n:"ENT",i:["Hearing loss","Ear pain or discharge","Sore throat","Facial weakness","Noisy breathing or hoarse voice","Ringing in the ears","Facial swelling","Toothache or dental problem","Neck lump"]},
  {n:"Women's health",i:["Missed or absent periods","Abnormal vaginal bleeding","Breast lump or change","Pregnancy emergency","Postpartum fever or bleeding"]},
  {n:"Mind & behaviour",i:["Deliberate self-harm","Violent patient","Low mood","High mood or mania","Psychosis or strange beliefs"]}
];
var CCRET={"Burns":"Burn","Joint swelling":"Joint pain","Polyuria":"Polydipsia","Vertigo":"Dizziness"};var CCPREF={"cq63":"cq52","cq34":"cq35","cq40":"cq41","cq26":"cq25"};
function ccBase(x){return CCRET[x]||x}
function ccRetHit(x,s){if(!s||s.length<3)return false;for(var r in CCRET){if(CCRET[r]===x&&r.toLowerCase().indexOf(s)>-1)return true}return false}
GROUPS.forEach(function(g){var seen={};g.i=g.i.map(function(x){return CCRET[x]||x}).filter(function(x){if(seen[x])return false;seen[x]=1;return true})});
GROUPS=GROUPS.filter(function(g){return g.i.length>0});
var COMPLAINTS=[];
GROUPS.forEach(function(g){g.i.forEach(function(x){if(COMPLAINTS.indexOf(x)<0)COMPLAINTS.push(x)})});
var ROLES=["Observed","Clerked","Managed"];
var SETTINGS=["Ward","ER","Clinic","On-call"];
var OPTIONAL={sex:1,role:1,outcome:1,fh:1,sv:1};var LEVELS=["Observation","Practice with direct supervision","Practice with indirect supervision","Independent"];
var ccq="", openGroup="";
var guideOpen=false, secOpen={};
var DURMAX={Hours:24,Days:30,Weeks:12,Months:12,Years:30};
var SECS=[["H","History: ask about"],["E","Exam: look for"],["A","Early actions"],["R","Red flags: tick if present"]];
var GUIDE={
 "Chest pain":{p:"cp",
  H:["Pain: onset, character, radiation, duration, what worsens or relieves it [D 18-19]", "Associated: sweating, nausea, shortness of breath, palpitations, syncope [D 19]", "Cardiac risk factors: diabetes, hypertension, smoking, lipids, family history [D 21, Box 3.4]", "Clot risk: recent surgery or immobility, previous DVT/PE, cancer, calf pain [D 30]", "Past cardiac history and current medications", "Sort it: cardiac (pressure, exertional, radiating) vs pleuritic vs positional vs GI [E 45-46]", "Tearing pain to the back: think aortic dissection. Sharp pain that is better on leaning forward: pericarditis [D 18-19]", "\"Is the pain still going on now?\" [D 29]", "Exertion needed to bring it on (CCS grade 1-4) and \"typical angina\" three-criteria check: retrosternal, brought on by exertion or emotion, relieved by rest or nitrate within minutes. Three = typical, two = atypical, one or none = non-anginal [E 45]", "Pain new, at rest, or increasing in frequency or length (unstable angina) [D 18]", "Ask about \"discomfort\", not only \"pain\"; elderly and diabetic patients may have little or no pain [D 19]", "Pain after vomiting, retching or instrumentation (oesophageal rupture) [D 28]", "Cocaine or amphetamine use (young patient, few risk factors) [D 29]", "Dissection background: hypertension, past aortic surgery, trauma, pregnancy, Marfan or family aortic disease; \"worst ever\" pain [D 30] [E 45]", "Similar to a previous MI; radiation to both arms; sense of doom or restlessness (raise likelihood of MI) [E 45]", "Fever with weight loss and night sweats (endocarditis) [A 5]", "Pain that wakes the patient, constant, not tied to breathing (chest-wall cancer, mediastinal mass) [D 20]", "Radiation to both arms (LR+ 7.1 for MI), nausea/vomiting, sweating, third heart sound, hypotension each raise MI probability; nitroglycerin response is not useful for diagnosis [SD 138] [SD 135]", "Women, diabetics, elderly and minorities often present without chest pain: dyspnoea, weakness, fatigue, indigestion [SD 138-139]"],
  E:["Vitals including SpO₂", "BP in both arms and peripheral pulses [D 19, Box 3.3]", "Heart sounds and JVP: new murmur, pericardial rub, muffled sounds (tamponade) [D 31] [E 62-64]", "Chest: breath sounds, crackles, chest-wall tenderness [E 98-99]", "Calves: swelling or tenderness [D 30]", "Chest-wall tenderness supports musculoskeletal pain but never excludes ACS [D 20-21]", "Marfan features (dissection risk) [D 19, Box 3.3]", "Xanthelasma, corneal arcus (lipids) and Osler/Janeway/splinters (endocarditis) [E 51]", "Surgical emphysema, tracheal position (tension pneumothorax) [E 95-96]"],
  A:["ECG within 10 minutes of arrival (app line). Book: every patient with suspected MI [SD 137]", "Do not rely on a normal ECG or first troponin, absence of pain, or response to nitrate or GI cocktail [SB 54]", "ABCDE, ECG, CXR, FBC, U&E, cardiac biomarkers, then follow the pathway [D 28]", "Troponin from 6-12 h after onset (Oxford); normal troponin 12 h after pain = MI probability under 0.3%. Macleod: one high-sensitivity result excludes NSTEMI only if very low and pain began 3 or more hours ago [O 174] [D 29-32]", "CXR; CT aortogram for dissection; CTPA for PE; echo if unstable [D 30-31]", "Aspirin and call emergency services for central crushing pain; reperfuse if no contraindication [A 5]", "Initial MI treatment ranked by evidence: aspirin and beta-blocker, oxygen, nitroglycerin, opioid for pain, atropine for pathological bradycardia, antiarrhythmics if needed [SD 139]", "Open the culprit vessel: primary PCI preferred (within 90 minutes); thrombolysis if PCI not possible; both best within 12 hours of onset [SD 139] [O 174]", "Oxygen only if hypoxic: target 94-96% (88-92% if COPD) [O 175] [D 43]", "Do not use response to nitroglycerin to decide cardiac vs non-cardiac [SD 135] [SB 54]"],
  R:["Low BP or low SpO₂ [D 28-30]", "Syncope with the pain [D 28-30]", "ST elevation (1 mm in 2 limb leads, 2 mm in 2 chest leads) or new LBBB [D 21, 24, Box 3.2]", "Tearing pain radiating to the back [D 30] [SB 54]", "Big BP difference between the arms (over 20 mmHg) [D 19, Box 3.3]", "Shock, pulmonary oedema, ventricular arrhythmia, complete heart block, or pain not settling: critical care, urgent cardiology [D 29]", "Sudden severe pain with marked breathlessness or low oxygen, plus PE risk, syncope or shock [D 30]", "Severe pain after vomiting or instrumentation (oesophageal perforation) [D 31]", "Central crushing pain is MI until proved otherwise [A 5]"],
/*DATA line 39 len 7406*/
 "Shortness of breath":{p:"sb",
  H:["Onset and course: sudden or gradual, at rest or on exertion, getting worse?",
     "Orthopnea, PND, leg swelling",
     "Cough, sputum, wheeze, fever",
     "Chest pain, hemoptysis, calf pain",
     "Triggers: allergen, infection, exertion, new drugs",
     "Past: asthma, COPD, heart disease, DVT/PE risk, smoking, medications",
     "Baseline exercise tolerance and home oxygen",
     "Asthma: previous ICU admission or intubation = high risk"],
  E:["RR, SpO₂, work of breathing, can speak full sentences?",
     "Chest: air entry, wheeze, crackles, dullness",
     "JVP, heart sounds, leg edema",
     "Calves: swelling or tenderness",
     "Peak flow if wheezy",
     "Trachea position; percussion: dull (effusion / consolidation) vs hyper-resonant (pneumothorax, COPD)"],
  A:["Sit up and give oxygen to target SpO₂",
     "ECG and CXR",
     "ABG or VBG if tiring or SpO₂ low"],
  R:["SpO₂ low despite oxygen, or cyanosis",
     "Cannot complete sentences, silent chest, drowsy or exhausted",
     "Low BP or severe tachycardia",
     "Stridor",
     "Sudden onset with unilateral leg swelling",
     "Absent breath sounds with a deviated trachea (tension pneumothorax)"]},
 "Abdominal pain":{p:"ab",
  H:["Pain: site, onset, character, radiation, severity, what worsens or relieves it",
     "Vomiting, bowel habit, last motion and flatus",
     "GI bleeding: hematemesis, melena, rectal bleeding",
     "Fever, jaundice, urinary symptoms",
     "Females: last menstrual period, possibility of pregnancy",
     "Past: surgeries, ulcer, gallstones, liver disease, NSAIDs, alcohol",
     "Site and radiation point to the organ: epigastric to the back = pancreatitis (or AAA); RUQ after a fatty meal = biliary",
     "Elderly with AF and pain out of proportion to the exam → mesenteric ischemia"],
  E:["Vitals and hydration status",
     "Inspection: distension, scars, hernia orifices",
     "Palpation: tenderness, guarding, rigidity, rebound, masses, organomegaly",
     "Bowel sounds",
     "Rectal exam if bleeding or obstruction suspected",
     "Pulsatile mass (AAA), shifting dullness, hernial orifices, Murphy sign"],
  A:["IV access and fluids if dehydrated or unstable",
     "Analgesia; nothing by mouth if a surgical abdomen is possible",
     "Bloods, pregnancy test, ultrasound as indicated"],
  R:["Rigid abdomen or peritonitis",
     "Low BP, tachycardia, or shock",
     "GI bleeding",
     "Sudden severe pain, or pain out of proportion to the exam",
     "Distension with vomiting and no flatus",
     "Positive pregnancy test (think ectopic)"]},
 "RTA":{p:"rt",
  H:["Mechanism: vehicle or pedestrian, speed, seatbelt, ejection, rollover",
     "Time of injury, loss of consciousness, amnesia, vomiting",
     "Where it hurts now: head, neck, chest, abdomen, back, limbs",
     "AMPLE: allergies, medications (anticoagulants), past history, last meal, events"],
  E:["Airway with cervical spine protection",
     "Breathing: RR, SpO₂, chest expansion, air entry",
     "Circulation: pulse, BP, control bleeding, IV access",
     "Disability: GCS, pupils, glucose",
     "Exposure: log-roll and head-to-toe secondary survey"],
  A:["Oxygen; cervical collar if indicated",
     "Two IV lines; bloods including group and crossmatch",
     "FAST, CXR, pelvis X-ray as indicated",
     "Analgesia and tetanus status"],
  R:["GCS 8 or less, or dropping",
     "Low BP or shock",
     "Respiratory distress or absent breath sounds",
     "Rigid or distended abdomen",
     "Unstable pelvis, open fracture, or limb without a pulse",
     "Head injury while on anticoagulants"]}
};
/* ---- extra guides (history questions and focus tips) ---- */
GUIDE["Fever"]={"p": "fv", "H": ["Find the focus with a full systems review: chest, urine, abdomen, skin, joints, head", "Raw milk or livestock contact → brucellosis (common locally). Travel → malaria", "TB contacts, night sweats, weight loss", "On chemo → neutropenic fever until proven otherwise. More than 3 weeks → think PUO: infection, malignancy, connective tissue disease"], "E": ["Sepsis screen: qSOFA = RR ≥ 22, altered mentation, SBP ≤ 100", "Neck stiffness; rash (petechial?); new murmur with peripheral stigmata of endocarditis", "Lymph nodes, liver and spleen, joints, lines, wounds, chest", "Renal angle tenderness"], "A": ["Blood and urine cultures before antibiotics, but do not delay antibiotics in sepsis", "IV access, fluids, lactate if unwell", "Antibiotics within 1 hour for sepsis or neutropenic fever", "Malaria film if travel or endemic area"], "R": ["Hypotension or confusion", "Neck stiffness with purpuric rash", "Neutropenic fever (antibiotics within 1 hour)", "Prosthetic valve or IV drug use with fever"], "Q": [["Duration", ["< 1 week", "1-3 weeks", "> 3 weeks"]], ["Pattern", ["Continuous", "Intermittent", "Rigors", "Night sweats"], 1], ["Focus", ["Cough / SOB", "Dysuria / flank pain", "Headache / neck stiffness", "Diarrhea", "Rash", "Joint pain", "Skin / wound", "None obvious"], 1], ["Exposure", ["Travel", "Raw milk / livestock", "Sick contacts", "TB contact", "Recent hospital stay", "Sexual risk"], 1], ["Host", ["Diabetic", "Steroids / immunosuppressed", "On chemo", "Lines / catheter", "Prosthetic valve / IVDU"], 1], ["Weight loss", ["Yes", "No"]]]};
GUIDE["Cough"]={"p": "cg", "H": ["Chronic cough (> 8 weeks) top causes: upper airway cough syndrome, asthma, GERD, ACE inhibitor", "TB screen: night sweats, weight loss, contacts", "Smoker with hemoptysis and weight loss → rule out lung cancer", "Quantify hemoptysis: massive is an emergency"], "E": ["Clubbing, cachexia, supraclavicular nodes", "Focal crackles, bronchial breathing, dullness", "Wheeze", "RR and SpO₂"], "A": ["CXR", "Sputum for AFB and culture if TB suspected or cough over 2-3 weeks", "Oxygen if SpO₂ low; secure airway and IV access in massive hemoptysis", "Stop ACE inhibitor if suspected"], "R": ["Massive hemoptysis", "Weight loss in a smoker", "Hypoxia or respiratory distress", "Cough over 3 weeks with night sweats or TB contact"], "Q": [["Duration", ["< 3 weeks", "3-8 weeks", "> 8 weeks"]], ["Type", ["Dry", "Productive"]], ["Sputum", ["Clear", "Yellow / green", "Rusty", "Pink frothy", "Blood-streaked", "Frank blood"], 1], ["Associated", ["Fever", "Night sweats", "Weight loss", "Shortness of breath", "Wheeze", "Chest pain", "Heartburn / postnasal drip"], 1], ["Risk", ["Smoker", "TB contact", "ACE inhibitor", "Occupational exposure", "Recent travel"], 1]]};
GUIDE["Palpitations"]={"p": "pl", "H": ["Ask them to tap the rhythm on the table", "Sudden on / off and regular → SVT. Irregularly irregular → AF", "Thyroid, anemia, caffeine, stimulants", "Family history of sudden death"], "E": ["Pulse rate and rhythm, BP", "Thyroid signs, murmurs, heart failure signs", "Postural BP if dizzy"], "A": ["12-lead ECG now, ideally during symptoms", "Monitor and IV access if unstable", "TSH, CBC, K / Mg, troponin as indicated"], "R": ["Syncope or chest pain with the palpitations", "Hypotension", "Exertional symptoms or family history of sudden death"], "Q": [["Rhythm", ["Regular fast", "Irregular", "Skipped beats"]], ["On / off", ["Sudden on / off", "Gradual"]], ["Duration", ["Seconds", "Minutes", "Hours", "Ongoing"]], ["Associated", ["Chest pain", "Shortness of breath", "Syncope / presyncope", "Anxiety", "Heat intolerance / weight loss"], 1], ["Triggers", ["Caffeine", "Exercise", "Stress", "Drugs / stimulants"], 1], ["Stopped by", ["Vagal maneuvers", "Spontaneously", "Not stopped"]]]};
GUIDE["Syncope"]={"p": "sy", "H": ["Get the witness account", "Vasovagal: trigger + prodrome. Orthostatic: on standing, drugs, volume loss", "Cardiac: exertional, no warning, while supine, palpitations, structural heart disease", "Seizure: prolonged confusion afterwards, lateral tongue bite"], "E": ["Orthostatic BP: SBP drop ≥ 20 or DBP drop ≥ 10 within 3 minutes of standing", "Murmurs: aortic stenosis = ejection systolic radiating to the carotids", "Neuro exam; check for injuries"], "A": ["ECG and rhythm monitor", "Glucose", "CBC and electrolytes as indicated; echo if murmur or heart disease"], "R": ["Exertional or supine syncope", "Abnormal ECG", "Structural heart disease or family history of sudden death", "Chest pain or palpitations with the syncope"], "Q": [["Before", ["Prodrome (sweating, nausea, dim vision)", "No warning", "On standing", "During exertion", "While lying", "Pain / emotion / micturition trigger"], 1], ["During", ["Brief LOC < 1 min", "Jerking", "Tongue biting", "Incontinence", "Looked pale"], 1], ["After", ["Quick recovery", "Confused for minutes", "Chest pain / palpitations"], 1], ["Meds", ["Antihypertensives", "Diuretics", "QT-prolonging drugs", "None"], 1], ["History", ["Known heart disease", "Family history of sudden death", "First episode", "Recurrent"], 1]]};
GUIDE["Leg swelling"]={"p": "ls", "H": ["Unilateral → DVT or cellulitis", "Bilateral → heart (orthopnea), liver (jaundice, ascites), kidney (frothy urine = proteinuria), drugs (CCB)", "Non-pitting → hypothyroidism or lymphedema"], "E": ["JVP, sacral edema, ascites", "Stigmata of chronic liver disease", "Calves (Wells score); urine dip for protein"], "A": ["Wells score; D-dimer and Doppler if DVT suspected", "Urine dip, albumin, creatinine, LFT", "Echo / BNP if a cardiac cause is suspected"], "R": ["Unilateral swelling with SOB or chest pain (PE)", "Anasarca", "Low urine output"], "Q": [["Side", ["Unilateral", "Bilateral"]], ["Onset", ["Acute (days)", "Chronic"]], ["Type", ["Pitting", "Non-pitting"]], ["Associated", ["SOB / orthopnea", "Abdominal distension", "Frothy urine", "Reduced urine", "Jaundice", "Calf pain", "Weight gain"], 1], ["Drugs", ["Amlodipine (CCB)", "NSAIDs", "Steroids", "None"], 1], ["Risk", ["Immobilization / surgery", "Malignancy", "Previous DVT", "OCP / pregnancy"], 1]]};
GUIDE["Altered consciousness"]={"p": "ac", "H": ["Collateral history from family or nurse", "Acute + fluctuating + inattention = delirium: your job is to find the cause", "Check glucose first. Then drugs, infection (UTI, pneumonia), electrolytes (Na, Ca), liver, uremia, hypoxia / CO₂, stroke"], "E": ["GCS, glucose, temperature", "Meningism, focal neuro signs, pupils", "Asterixis (liver, uremia, CO₂), hydration, signs of trauma"], "A": ["Check glucose now; give dextrose if low", "Airway, oxygen, IV access", "Bloods, VBG / ABG, ECG; CT head if focal signs or trauma", "Thiamine if alcohol; naloxone if pinpoint pupils and slow breathing"], "R": ["GCS 8 or less: protect the airway", "Hypoglycemia", "Focal deficit or neck stiffness"], "Q": [["Onset", ["Acute (hours-days)", "Gradual (months)"]], ["Fluctuating", ["Yes", "No"]], ["Associated", ["Fever", "Headache", "Seizure", "Focal weakness", "Fall / head trauma", "Vomiting"], 1], ["Drugs / substances", ["Sedatives / opioids", "Insulin / sulfonylurea", "Anticholinergics", "Alcohol", "New medication"], 1], ["Background", ["Diabetes", "CKD", "Liver disease", "Dementia", "Recent surgery"], 1]]};
GUIDE["Weakness"]={"p": "wk", "H": ["Time last known well decides treatment (thrombolysis within 4.5 h; thrombectomy up to 24 h in selected patients)", "Ask about anticoagulants", "Mimics: hypoglycemia, seizure (Todd paresis), migraine", "Both legs + back pain or bladder / bowel upset → cord compression. Ascending weakness over days with absent reflexes → Guillain-Barré"], "E": ["Glucose immediately", "UMN vs LMN signs; cranial nerves, visual fields, speech, coordination", "Pulse rhythm (AF), carotid bruit, BP", "Power, tone and reflexes in all four limbs; sensory level"], "A": ["Glucose; note the time last known well", "Urgent CT head (stroke code if within the window)", "ECG, IV access; nothing by mouth until swallow screen", "Do not lower BP aggressively unless advised"], "R": ["Within the thrombolysis window", "Reduced GCS or severe headache (bleed?)", "Very high BP", "Both legs weak with sphincter disturbance (cord compression)", "Breathing difficulty or bulbar weakness"], "Q": [["Onset", ["Sudden", "Gradual"]], ["Last known well", ["< 4.5 h", "4.5-24 h", "> 24 h", "Unknown"]], ["Deficits", ["Face droop", "Arm weakness", "Leg weakness", "Speech difficulty", "Vision loss", "Imbalance / vertigo", "Numbness"], 1], ["Side", ["Right", "Left", "Both"]], ["Associated", ["Severe headache", "Seizure", "Vomiting", "Reduced consciousness", "Back pain", "Bladder / bowel upset", "Preceding infection"], 1], ["Risk", ["AF", "HTN", "DM", "Smoker", "Previous stroke / TIA", "On anticoagulant"], 1]]};
GUIDE["Headache"]={"p": "hd", "H": ["Thunderclap → subarachnoid hemorrhage", "Fever + neck stiffness → meningitis", "Worse in the morning or on straining, with vomiting → raised ICP", "Over 50 with temporal pain and jaw claudication → giant cell arteritis"], "E": ["Fundoscopy for papilledema", "Meningism, focal neuro signs", "Temporal artery tenderness, BP"], "A": ["BP, temperature, glucose", "Urgent CT head for thunderclap, focal signs or reduced GCS", "LP (after CT) if meningitis or SAH suspected", "ESR / CRP if giant cell arteritis suspected"], "R": ["Thunderclap onset", "Papilledema or focal deficit", "Fever with neck stiffness", "New headache over age 50"], "Q": [["Onset", ["Thunderclap (seconds)", "Gradual", "Chronic recurrent"]], ["Site", ["Unilateral", "Bilateral", "Occipital", "Around the eye", "Temporal"], 1], ["Character", ["Throbbing", "Tight band", "Stabbing"]], ["Associated", ["Vomiting", "Photophobia", "Fever", "Neck stiffness", "Visual aura", "Focal deficit", "Jaw claudication"], 1], ["Worse with", ["Morning / lying down", "Cough / straining", "Light / noise"], 1], ["New headache age > 50", ["Yes", "No"]]]};
GUIDE["Hematemesis"]={"p": "gb", "H": ["Upper (hematemesis, melena) vs lower (fresh blood)", "Liver disease → suspect varices: changes management", "Retching then bleeding → Mallory-Weiss", "Drug history: NSAIDs, anticoagulants, antiplatelets"], "E": ["Hemodynamics first: HR, BP, postural drop", "Pallor, stigmata of chronic liver disease", "Abdominal tenderness, DRE for melena"], "A": ["Two large IV lines; CBC, coagulation, urea, group & crossmatch", "Fluids / blood if shocked; correct coagulopathy", "IV PPI; urgent endoscopy (terlipressin + antibiotics if varices suspected)", "Nothing by mouth"], "R": ["Tachycardia or hypotension", "Ongoing hematemesis", "Known varices or chronic liver disease", "On anticoagulant"], "Q": [["Type", ["Hematemesis", "Coffee-ground vomit", "Melena", "Fresh blood per rectum"], 1], ["Amount", ["Small", "Large / repeated"]], ["Associated", ["Dizziness / syncope", "Epigastric pain", "Retching before bleed", "Weight loss", "Change in bowel habit"], 1], ["Meds", ["NSAIDs / aspirin", "Anticoagulant / antiplatelet", "Steroids", "SSRIs"], 1], ["Background", ["Liver disease / varices", "Alcohol", "Previous ulcer", "H. pylori", "Hepatitis B / C or bilharziasis"], 1]]};
GUIDE["Jaundice"]={"p": "jd", "H": ["Pre-hepatic (hemolysis, normal urine color) vs hepatic vs post-hepatic (dark urine, pale stool, itching)", "Painless jaundice + weight loss → pancreatic head cancer", "Fever + RUQ pain + jaundice (Charcot triad) → cholangitis", "Hepatitis B / C and bilharziasis are common locally"], "E": ["Stigmata of chronic liver disease, flapping tremor", "Liver size, palpable gallbladder (Courvoisier), spleen, ascites", "Scratch marks"], "A": ["LFT with direct / indirect bilirubin, INR, CBC, hepatitis serology", "Abdominal ultrasound: dilated ducts, stones", "Antibiotics and urgent drainage plan if cholangitis"], "R": ["Cholangitis (Charcot / Reynolds pentad)", "Confusion = encephalopathy", "High INR → acute liver failure"], "Q": [["Onset", ["Acute", "Gradual"]], ["Urine / stool", ["Dark urine", "Pale stool", "Normal"], 1], ["Associated", ["RUQ pain", "Fever", "Itching", "Weight loss", "Abdominal distension", "Confusion"], 1], ["Risk", ["Alcohol", "New drug / herbal", "Transfusion / IVDU", "Travel / food", "Known gallstones", "Hepatitis B / C or bilharziasis"], 1]]};
GUIDE["High sugar"]={"p": "hg", "H": ["Find the precipitant: missed insulin, infection, MI, new diabetes, drugs", "SGLT2 inhibitors → euglycemic DKA (glucose may be near normal)", "HHS: older T2DM, evolves over days, very high glucose and osmolality, little ketosis"], "E": ["Dehydration, Kussmaul breathing, ketotic breath", "GCS", "Look for the infection source"], "A": ["IV fluids first, then insulin infusion", "Check K⁺ before insulin; replace if low", "VBG, ketones, electrolytes, ECG; look for the trigger", "Hourly glucose and fluid chart"], "R": ["K⁺ < 3.3: replace before insulin", "Falling GCS", "pH < 7.0"], "Q": [["Symptoms", ["Polyuria / polydipsia", "Vomiting", "Abdominal pain", "Drowsiness", "Weight loss"], 1], ["Diabetes", ["Type 1", "Type 2", "New diagnosis"]], ["Trigger", ["Missed insulin", "Infection", "New drug (steroid / SGLT2i)", "MI / stroke", "Unknown"], 1], ["Duration", ["< 24 h", "1-3 days", "> 3 days"]]]};
GUIDE["Reduced urine output"]={"p": "ku", "H": ["Classify: pre-renal, intrinsic, post-renal", "Stop nephrotoxins; get the baseline creatinine", "Hematuria + hemoptysis → pulmonary-renal syndrome"], "E": ["Volume status: JVP, mucosa, edema, postural BP", "Palpable bladder", "Rash; uremic signs (asterixis, pericardial rub)"], "A": ["ECG and potassium urgently", "Bladder scan / catheter if retention", "Urinalysis, urea, creatinine, electrolytes, VBG, renal ultrasound", "Fluids if hypovolemic; stop nephrotoxic drugs"], "R": ["Hyperkalemia (do an ECG)", "Pulmonary edema or severe acidosis", "Uremic pericarditis / encephalopathy"], "Q": [["Urine output", ["Reduced", "Anuria", "Normal"]], ["Pre-renal clues", ["Vomiting / diarrhea", "Poor intake", "Bleeding", "Sepsis", "Heart failure"], 1], ["Drugs", ["NSAIDs", "ACEi / ARB", "Diuretics", "Contrast", "Aminoglycoside / vancomycin"], 1], ["Post-renal clues", ["Prostate symptoms", "Blocked catheter", "Flank pain / stones", "Pelvic malignancy"], 1], ["Renal clues", ["Hematuria", "Frothy urine", "Rash / joint pain", "Hemoptysis"], 1]]};
GUIDE["Joint pain"]={"p": "ar", "H": ["Inflammatory (stiffness > 1 h, better with use) vs mechanical", "Acute hot single joint = septic arthritis until proven otherwise → aspirate. Then gout / pseudogout", "Systemic features → SLE, vasculitis, reactive arthritis"], "E": ["Look, feel, move each joint", "Hands: RA (ulnar deviation, swan neck) vs OA (Heberden, Bouchard)", "Tophi, skin, mouth ulcers, nails (psoriasis)"], "A": ["Aspirate a hot joint: cell count, Gram stain, culture, crystals", "CBC, CRP / ESR, uric acid; X-ray", "RF / anti-CCP / ANA if inflammatory polyarthritis", "Analgesia; no steroid injection until infection is excluded"], "R": ["Hot swollen joint with fever", "Multi-system involvement"], "Q": [["Number", ["Mono (1)", "Oligo (2-4)", "Poly (≥ 5)"]], ["Onset", ["Acute (hours)", "Subacute / chronic"]], ["Pattern", ["Small hand joints", "Big toe", "Knee", "Symmetrical", "Back"], 1], ["Morning stiffness", ["< 30 min", "> 1 hour"]], ["Associated", ["Fever", "Rash", "Mouth ulcers", "Eye symptoms", "Diarrhea / urethritis", "Skin tightness / Raynaud"], 1], ["Risk", ["Diuretics", "Alcohol / red meat", "Previous attacks", "Family history of autoimmune disease"], 1]]};
GUIDE["Diarrhea"]={"p": "dv", "H": ["Acute (usually infective) vs chronic (IBD, celiac, malabsorption, thyroid)", "Recent antibiotics → C. difficile", "Bloody + fever → invasive infection or IBD"], "E": ["Hydration status", "Abdominal tenderness, weight, perianal disease", "Postural BP and capillary refill"], "A": ["Oral or IV rehydration; check K⁺ and creatinine", "Stool culture / C. difficile toxin if recent antibiotics, blood, or hospital stay", "Avoid antimotility drugs in bloody diarrhea with fever"], "R": ["Severe dehydration or AKI", "Bloody diarrhea with fever", "Elderly or immunocompromised"], "Q": [["Duration", ["< 2 weeks", "2-4 weeks", "> 4 weeks"]], ["Stool", ["Watery", "Bloody", "Fatty / greasy", "Nocturnal"], 1], ["Associated", ["Fever", "Abdominal pain", "Weight loss", "Dizziness", "Similar cases around"], 1], ["Exposure", ["Recent antibiotics", "Travel", "Restaurant food", "Hospital stay"], 1]]};
GUIDE["Vomiting"]={"p": "vm", "H": ["The content tells you the level: undigested food (gastric outlet), bile, coffee-ground / blood, feculent (obstruction)", "Vomiting without diarrhea or pain: think pregnancy, drugs, raised ICP, metabolic (DKA, uremia)", "Projectile + morning headache → raised ICP", "Last bowel motion and flatus: obstruction?"], "E": ["Hydration: mucosa, skin turgor, postural BP", "Abdomen: distension, tenderness, hernial orifices, bowel sounds", "Neck stiffness and fundi if there is headache"], "A": ["IV fluids and antiemetic", "Glucose, ketones, electrolytes, creatinine, lipase as indicated", "Pregnancy test in women of reproductive age", "Nothing by mouth and NG tube if obstruction suspected"], "R": ["Blood or coffee-ground in the vomit", "Distension with no flatus", "Severe dehydration or AKI", "Headache with neck stiffness or reduced consciousness"], "Q": [["Onset", ["Sudden", "Gradual"]], ["Content", ["Food", "Bile (green)", "Blood / coffee-ground", "Feculent"], 1], ["Frequency", ["Once or twice", "Several times", "Persistent"]], ["Associated", ["Abdominal pain", "Diarrhea", "Headache", "Fever", "Vertigo", "No flatus / constipation", "Jaundice"], 1], ["Triggers", ["Similar illness in contacts", "New drug", "Alcohol", "Possible pregnancy", "Diabetes"], 1]]};
GUIDE["Fatigue"]={"p": "fa", "H": ["Classify by MCV: micro (iron, thalassemia), normo (chronic disease, CKD, acute bleed), macro (B12 / folate, alcohol, liver, hypothyroid)", "Hemoglobinopathies and G6PD are common locally", "B symptoms → lymphoma. Bone pain + anemia + renal impairment → myeloma"], "E": ["Pallor, koilonychia, angular stomatitis, glossitis", "Jaundice, lymph nodes, spleen", "Bruising; vibration sense (B12)"], "A": ["CBC with indices, film, reticulocytes", "Ferritin / iron studies, B12, folate, TSH, creatinine, LFT", "Stool occult blood; look for a GI source", "Transfuse only if symptomatic or very low Hb"], "R": ["Very low or symptomatic Hb", "Active bleeding", "Pancytopenia"], "Q": [["Symptoms", ["Fatigue", "SOB on exertion", "Palpitations", "Dizziness"], 1], ["Bleeding", ["Heavy periods", "Melena / PR bleeding", "Hematuria", "Easy bruising", "None"], 1], ["Diet", ["Poor intake / vegetarian", "Normal"]], ["Associated", ["Weight loss", "Fever / night sweats", "Bone pain", "Lumps", "Jaundice", "Numbness / tingling"], 1], ["Background", ["CKD", "Chronic inflammatory disease", "Family history thalassemia / sickle cell", "PPI or metformin"], 1]]};
GUIDE["Other"]={"p": "ot", "H": ["Use SOCRATES for any pain, then a systems review", "Past history, drugs, allergies, family and social history"], "E": ["Vitals, general look, then the system the complaint points to"], "R": ["Abnormal vitals", "Reduced consciousness"]};
GUIDE["Hemoptysis"]=GUIDE["Cough"];
GUIDE["Melena"]=GUIDE["Hematemesis"];
GUIDE["Rectal bleeding"]=GUIDE["Hematemesis"];
GUIDE["Joint swelling"]=GUIDE["Joint pain"];
GUIDE["Pallor"]=GUIDE["Fatigue"];
/* ---- remaining complaints: history questions and focus tips ---- */
GUIDE["FTG (fall to ground)"]={"p": "fg", "H": ["Why did they fall? Trip or slip vs dizziness, syncope, seizure or weakness: find the cause", "Head strike, loss of consciousness, anticoagulants", "Pain sites: head, neck, hip, wrist, back", "Elderly: think hip fracture, subdural, and rhabdomyolysis if a long lie"], "E": ["GCS, vitals, C-spine", "Head-to-toe: hip (shortened, externally rotated), wrist, ribs, spine", "Postural BP, pulse rhythm, neuro exam"], "A": ["Analgesia; X-ray of painful areas", "CT head (and neck) if head strike on anticoagulants or age over 65 with symptoms", "ECG, glucose, CBC, creatinine, CK if long lie"], "R": ["Head strike on anticoagulants", "Reduced GCS or vomiting after head strike", "Cannot bear weight, or shortened and rotated leg", "Syncope as the cause of the fall", "Long lie (more than 1 hour)"], "Q": [["Cause", ["Trip / slip", "Dizziness / blackout", "Weak leg", "Seizure", "Unknown"]], ["Loss of consciousness", ["Yes", "No", "Unsure"]], ["Time since fall", ["< 1 hour", "1-6 hours", "> 6 hours", "Long lie"]], ["Pain site", ["Head", "Neck", "Chest", "Back", "Hip / pelvis", "Wrist / arm", "Leg"], 1], ["Associated", ["Vomiting", "Headache", "Confusion", "Numbness / weakness", "Palpitations before fall"], 1], ["Background", ["Anticoagulant", "Osteoporosis", "Alcohol / drugs", "Previous falls", "Diabetes"], 1]]};
GUIDE["Fall from height"]={"p": "fh", "H": ["Height, surface, and landing position (feet, back, head)", "Circumstances: accidental or deliberate; if deliberate, assess mental state and safety", "Pain: back, heels, pelvis, chest, head", "AMPLE: allergies, medications, past history, last meal, events"], "E": ["Primary survey with C-spine protection", "Heels, pelvis, spine: axial loading injuries", "Log-roll and head-to-toe survey; GCS and pupils"], "A": ["Oxygen, collar, two IV lines, bloods and crossmatch", "FAST, CXR, pelvis X-ray; CT per findings", "Analgesia and tetanus"], "R": ["GCS 8 or less, or dropping", "Low BP or shock", "Unstable pelvis", "Spinal tenderness or neurological deficit", "Height more than 3 m"], "Q": [["Height", ["< 2 m", "2-5 m", "> 5 m"]], ["Landing", ["Feet", "Back", "Head", "Side"]], ["Surface", ["Hard", "Soft"]], ["Time since injury", ["< 1 hour", "1-6 hours", "> 6 hours"]], ["Pain site", ["Head", "Neck", "Chest", "Abdomen", "Back", "Pelvis", "Limbs"], 1], ["Associated", ["Loss of consciousness", "Amnesia", "Vomiting", "Numbness / weakness", "Shortness of breath", "Bleeding"], 1], ["Circumstances", ["Accidental", "Deliberate", "Unclear"]]]};
GUIDE["Direct trauma (DT)"]={"p": "dt", "H": ["Mechanism and object (blunt vs sharp), force, site", "Time since injury, head strike, loss of consciousness", "Anticoagulants", "Blunt chest or abdominal trauma can hide serious injury"], "E": ["Inspect: bruising, wounds, swelling", "Palpate: tenderness, crepitus", "Underlying organs: chest, abdomen, head", "Distal neurovascular status"], "A": ["Analgesia; X-ray of the site", "FAST / CXR / CT for chest, abdominal or head trauma", "Wound care and tetanus"], "R": ["Low BP or tachycardia", "Chest or abdominal pain with distension", "Pulseless or cold limb", "Tense swollen compartment", "Head strike on anticoagulants"], "Q": [["Site", ["Head", "Neck", "Chest", "Abdomen", "Back", "Pelvis", "Limbs"], 1], ["Mechanism", ["Blunt object", "Fall onto object", "Crush", "Sports", "Assault"]], ["Time since injury", ["< 1 hour", "1-6 hours", "> 6 hours"]], ["Associated", ["Loss of consciousness", "Bleeding", "Swelling", "Deformity", "Numbness / weakness", "Cannot move the part"], 1], ["Background", ["Anticoagulant", "Bleeding disorder", "Diabetes"], 1]]};
GUIDE["Head injury"]={"p": "hi", "H": ["Mechanism, time, loss of consciousness, amnesia, vomiting, seizure", "Anticoagulants or antiplatelets, alcohol", "Worsening headache or drowsiness since the injury", "Children, elderly or intoxicated patients: lower the threshold to scan"], "E": ["GCS, pupils, limb power", "Scalp wounds, skull depression, signs of base-of-skull fracture", "C-spine tenderness", "Other injuries; glucose"], "A": ["C-spine protection; airway and breathing", "CT head by criteria: GCS under 15 at 2 h, repeated vomiting, age 65 or more, anticoagulant, seizure, skull fracture signs", "Neuro observations charted; analgesia; tetanus"], "R": ["GCS 13 or less, or falling", "Seizure or focal deficit", "Repeated vomiting", "Skull fracture signs (CSF leak, Battle sign, raccoon eyes)", "Anticoagulated, or age 65+ with loss of consciousness or amnesia"], "Q": [["Mechanism", ["RTA", "Fall", "Assault", "Sports", "Object struck"]], ["Loss of consciousness", ["None", "Brief (< 5 min)", "Prolonged"]], ["Amnesia", ["None", "Before the event", "After the event"]], ["Time since injury", ["< 1 hour", "1-6 hours", "> 6 hours"]], ["Associated", ["Vomiting", "Headache", "Seizure", "Drowsiness", "Neck pain", "Blood or fluid from ear / nose", "Visual disturbance"], 1], ["Risk", ["Anticoagulant", "Alcohol / drugs", "Age 65 or more", "Bleeding disorder"], 1]]};
GUIDE["Fracture"]={"p": "fx", "H": ["Mechanism and force; time of injury", "Pain, swelling, deformity, ability to move", "Open wound? Numbness or a cold limb?", "Pathological fracture: minor trauma, cancer, osteoporosis, steroids"], "E": ["Look: deformity, swelling, skin integrity (open fracture)", "Feel: point tenderness, crepitus, pulses, capillary refill", "Move: cautiously; distal neurovascular status", "Joint above and below"], "A": ["Analgesia and immobilize", "X-ray, two views including the joints above and below", "Antibiotics and tetanus if open; urgent orthopedic review"], "R": ["Open fracture", "Pulseless, pale or cold limb", "Compartment syndrome (pain out of proportion, tense swelling)", "Hip or pelvic fracture with shock", "Nerve deficit"], "Q": [["Site", ["Upper limb", "Lower limb", "Hip / pelvis", "Spine", "Ribs"], 1], ["Mechanism", ["Fall", "RTA", "Direct blow", "Twisting", "Minor or spontaneous"]], ["Time since injury", ["< 1 hour", "1-6 hours", "> 6 hours"]], ["Associated", ["Deformity", "Swelling", "Open wound", "Numbness", "Cannot bear weight", "Cannot move"], 1], ["Risk", ["Osteoporosis", "Steroids", "Cancer", "Anticoagulant", "Diabetes"], 1]]};
GUIDE["Wound"]={"p": "wd", "H": ["How: sharp, blunt, bite, dirty; time since injury", "Tetanus status, allergies, diabetes", "Foreign body or contamination", "Hand wounds: ask about tendon and nerve function"], "E": ["Size, depth, contamination, bleeding", "Distal pulses, sensation, tendon function", "Explore the wound base for foreign body"], "A": ["Control bleeding; irrigate", "Tetanus prophylaxis", "Close if clean and under 6-12 h; antibiotics for bites or dirty wounds"], "R": ["Uncontrolled bleeding", "Tendon, nerve or vessel injury", "Penetrating wound to chest, abdomen or neck", "Deep wound with foreign body", "Spreading redness, pus or fever"], "Q": [["Mechanism", ["Sharp object", "Blunt", "Bite (human / animal)", "Glass / metal", "Machinery"]], ["Site", ["Head / face", "Hand", "Arm / leg", "Trunk"]], ["Time since injury", ["< 6 hours", "6-24 hours", "> 24 hours"]], ["Associated", ["Bleeding", "Numbness", "Weak movement", "Foreign body", "Dirty / contaminated"], 1], ["Background", ["Diabetes", "Tetanus not up to date", "Anticoagulant", "Immunosuppressed"], 1]]};
GUIDE["Stab wound"]={"p": "pn", "H": ["Weapon, number of wounds, site, time", "Hemodynamic state at the scene and blood loss", "Chest and upper abdominal wounds can reach both cavities", "Gunshot: range, caliber, entry and exit; look at the back and axillae"], "E": ["Primary survey; expose fully including back, axillae and perineum", "Each wound: site, bleeding; do not probe", "Chest: air entry, JVP, heart sounds", "Abdomen: peritonism, evisceration; distal pulses"], "A": ["Two large IV lines, crossmatch, permissive hypotension", "FAST / eFAST and CXR; CT if stable", "Tetanus, analgesia, early call to surgeons"], "R": ["Shock or low BP", "Absent breath sounds or tension signs", "Beck triad (tamponade)", "Peritonitis or evisceration", "Neck wound with expanding hematoma"], "Q": [["Weapon", ["Knife", "Gunshot (handgun)", "Gunshot (rifle / shotgun)", "Other"]], ["Site", ["Head / neck", "Chest", "Abdomen", "Back", "Limbs", "Groin"], 1], ["Wounds", ["Single", "Multiple"]], ["Time since injury", ["< 1 hour", "1-6 hours", "> 6 hours"]], ["Associated", ["Shortness of breath", "Collapse", "Heavy bleeding", "Numbness / weakness", "Abdominal pain"], 1]]};
GUIDE["Burn"]={"p": "bn", "H": ["Cause: flame, scald, chemical, electrical; time; enclosed space (inhalation)", "Tetanus, comorbidity; think of abuse in children and vulnerable adults", "Cooling done (20 minutes under running water)? Analgesia given?", "Estimate size (Rule of Nines or palm = 1%)"], "E": ["Airway: soot, singed hair, hoarseness", "Depth: superficial, partial or full thickness; % TBSA", "Circumferential burns", "Special areas: face, hands, perineum, joints"], "A": ["High-flow oxygen if inhalation; early intubation if airway burn", "Cool, cover with clean film; analgesia", "IV fluids (Parkland) if TBSA over 15-20%; urinary catheter", "Refer to burn unit per criteria"], "R": ["Inhalation injury or facial burns", "TBSA over 15% (adult)", "Circumferential burn", "Electrical or chemical burn", "Burn in a child or an elderly patient"], "Q": [["Cause", ["Flame", "Scald", "Chemical", "Electrical", "Contact"]], ["Time since burn", ["< 1 hour", "1-6 hours", "> 6 hours"]], ["Site", ["Face / neck", "Chest / abdomen", "Back", "Arms / hands", "Legs / feet", "Perineum"], 1], ["Associated", ["Enclosed space / smoke", "Hoarse voice", "Cough / soot", "Loss of consciousness", "Other injuries"], 1], ["First aid", ["Cooled with water", "No cooling"]]]};
GUIDE["Alleged assault"]={"p": "as", "H": ["What happened, when, who, weapon; head strike, loss of consciousness", "Record the patient's own words; stay neutral and factual", "Pain sites; consider sexual assault and involve a specialist", "Intoxication, anticoagulants"], "E": ["Full-body survey; document every injury (site, size, color, pattern)", "Defence injuries on forearms and hands", "Head, neck, chest, abdomen; GCS", "Photograph with consent"], "A": ["Treat injuries by trauma principles", "Medico-legal documentation and report as local rules require", "Safety assessment; social or police referral per local rules"], "R": ["Head injury with reduced GCS", "Strangulation signs (neck bruising, hoarse voice)", "Abdominal tenderness or shock", "Sexual assault", "Not safe to discharge"], "Q": [["Type", ["Punches / kicks", "Blunt object", "Sharp weapon", "Strangulation", "Gunshot"]], ["Time since assault", ["< 1 hour", "1-6 hours", "> 6 hours", "> 24 hours"]], ["Site", ["Head", "Face", "Neck", "Chest", "Abdomen", "Limbs"], 1], ["Associated", ["Loss of consciousness", "Vomiting", "Headache", "Bleeding", "Neck pain", "Numbness / weakness"], 1], ["Context", ["Intoxication", "Anticoagulant", "Domestic setting", "Previous assaults"], 1]]};
GUIDE["High BP"]={"p": "hb", "H": ["Symptoms: headache, chest pain, visual change, SOB, neurological signs", "Known HTN, missed drugs; NSAIDs, steroids, decongestants, cocaine; pregnancy", "Hypertensive emergency = severe BP plus acute organ damage", "Young patient: think secondary causes (renal, endocrine)"], "E": ["BP in both arms, repeated, correct cuff size", "Fundoscopy: papilledema, hemorrhages", "Heart (S3, murmur), lungs (crackles), neuro exam", "Abdominal bruit, renal masses"], "A": ["ECG, urine dip, creatinine and electrolytes; troponin if chest pain", "No organ damage: restart or adjust oral treatment; do not lower BP rapidly", "Emergency: IV agent; lower MAP by no more than 25% in the first hour (exceptions: dissection, stroke)"], "R": ["BP 180/120 or more with symptoms", "Chest pain or tearing back pain", "Neurological deficit or confusion", "Pulmonary edema", "Pregnancy (pre-eclampsia)"], "Q": [["Symptoms", ["Headache", "Chest pain", "Shortness of breath", "Visual change", "Confusion", "Weakness", "None (found incidentally)"], 1], ["Known HTN", ["Yes, on treatment", "Yes, missed drugs", "New"]], ["Triggers", ["Missed medication", "NSAIDs / steroids", "Decongestant / stimulant", "Pain / anxiety", "Pregnancy"], 1], ["Background", ["Diabetes", "CKD", "Heart disease", "Stroke", "Thyroid disease"], 1]]};
GUIDE["Low BP"]={"p": "lb", "H": ["Find the cause: sepsis, bleeding, dehydration, cardiac, drugs, anaphylaxis, adrenal", "Dizziness or syncope; fluid loss; bleeding (melena)", "Drugs: antihypertensives, diuretics, nitrates", "Treat as shock until proven otherwise"], "E": ["Perfusion: capillary refill, cool peripheries, mentation", "JVP (low = hypovolemia; high = pump failure, tamponade, PE)", "Heart, lungs, abdomen; PR for melena", "Temperature, rash, signs of infection"], "A": ["Two IV lines; fluid bolus unless pulmonary edema", "Lactate, CBC, cultures, ECG, glucose, VBG", "Stop antihypertensives", "Escalate early: vasopressors / ICU"], "R": ["SBP under 90 or MAP under 65", "Altered mentation", "Raised lactate", "Ongoing bleeding", "Chest pain or arrhythmia"], "Q": [["Symptoms", ["Dizziness", "Syncope", "Weakness", "Chest pain", "Shortness of breath", "Confusion"], 1], ["Cause clues", ["Vomiting / diarrhea", "Bleeding / melena", "Fever / infection", "Poor intake", "New drug", "Known heart disease"], 1], ["Drugs", ["Antihypertensives", "Diuretics", "Nitrates", "Insulin", "Sedatives"], 1], ["Onset", ["Sudden", "Gradual"]]]};
GUIDE["Constipation"]={"p": "cn", "H": ["Duration, frequency, straining; new change over age 50 → malignancy until excluded", "Obstruction: vomiting, distension, no flatus", "Drugs: opioids, anticholinergics, iron, CCB; thyroid, diabetes, hypercalcemia", "Red flags: blood, weight loss, anemia"], "E": ["Distension, scars, hernias, masses", "Bowel sounds", "PR: fecal loading, mass, anal tone", "Perianal sensation"], "A": ["Exclude obstruction first (abdominal X-ray)", "Fluids, fiber, laxatives; enema if impacted", "Correct the cause: TSH, calcium, K⁺"], "R": ["No flatus with vomiting and distension", "Bleeding or weight loss", "Age over 50 with new change", "Severe abdominal pain"], "Q": [["Duration", ["< 1 week", "1-4 weeks", "> 4 weeks"]], ["Pattern", ["Acute", "Chronic", "New change"]], ["Associated", ["Abdominal pain", "Vomiting", "Distension", "No flatus", "Blood in stool", "Weight loss"], 1], ["Drugs", ["Opioids", "Iron", "Anticholinergics", "Calcium channel blocker", "Antacids (Ca / Al)"], 1], ["Background", ["Hypothyroid", "Diabetes", "Previous surgery", "Low fiber / fluid", "Hypercalcemia"], 1]]};
GUIDE["Abdominal distension"]={"p": "ad", "H": ["Gas vs fluid vs fat vs feces vs fetus vs mass", "Ascites: liver disease, heart failure, nephrotic syndrome, malignancy, TB", "Obstruction: vomiting, no flatus, colicky pain", "Weight change, urinary retention, pregnancy"], "E": ["Percussion: tympanic vs shifting dullness; fluid thrill", "Liver, spleen, masses, bladder", "Stigmata of liver disease, JVP, edema", "Hernias; bowel sounds"], "A": ["Abdominal ultrasound", "Diagnostic ascitic tap (cell count, albumin, culture) if new or febrile", "LFT, albumin, creatinine, INR; urine protein", "Abdominal X-ray if obstruction is suspected"], "R": ["Distension with vomiting and no flatus", "Fever with ascites (SBP)", "Tense, painful abdomen", "Shock or GI bleeding"], "Q": [["Onset", ["Sudden", "Days", "Gradual (weeks to months)"]], ["Associated", ["Abdominal pain", "Vomiting", "No flatus", "Leg swelling", "Jaundice", "Weight loss", "Fever", "Reduced urine"], 1], ["Background", ["Liver disease", "Heart failure", "Kidney disease", "Cancer", "TB", "Alcohol", "Hepatitis B / C or bilharziasis"], 1]]};
GUIDE["Dysphagia"]={"p": "dy", "H": ["Solids only → mechanical (cancer, stricture). Solids and liquids from the start → motility (achalasia)", "Painful swallowing (odynophagia) → infection or ulcer", "Progressive with weight loss → cancer until proven otherwise", "Neurological causes: stroke, myasthenia, bulbar disease; smoking and alcohol"], "E": ["Weight, pallor, cachexia", "Neck lumps, thyroid, supraclavicular node", "Oral candida, dentition", "Cranial nerves and bulbar signs"], "A": ["Urgent endoscopy for progressive dysphagia", "Barium swallow if a motility disorder is suspected", "Hb, ferritin; CXR", "Nutritional support; swallow assessment if neurogenic"], "R": ["Progressive dysphagia with weight loss", "Cannot swallow saliva", "Hematemesis or melena", "Aspiration pneumonia", "Age over 50 with new dysphagia"], "Q": [["Onset", ["Sudden", "Gradual", "Progressive"]], ["Type", ["Solids only", "Solids and liquids", "Liquids first"]], ["Associated", ["Weight loss", "Pain on swallowing", "Regurgitation", "Choking / cough", "Heartburn", "Hoarseness", "Vomiting"], 1], ["Risk", ["Smoking", "Alcohol", "Reflux", "Caustic ingestion", "Neurological disease", "Previous radiotherapy"], 1]]};
GUIDE["Seizure"]={"p": "sz", "H": ["Witness account: onset (focal vs generalized), duration, postictal state", "First seizure vs known epilepsy; missed drugs, sleep deprivation, alcohol or withdrawal", "Look for a cause: glucose, sodium, infection, head injury, stroke, tumor", "Mimics: syncope (brief, quick recovery), psychogenic"], "E": ["GCS, glucose, temperature", "Tongue bite, injuries, incontinence", "Focal deficit (Todd paresis), neck stiffness", "Pulse rhythm and murmurs (to exclude syncope)"], "A": ["Airway, glucose; benzodiazepine if seizing over 5 minutes", "Glucose, Na, Ca, Mg, CBC, urea; ECG", "CT head for first seizure, focal signs or trauma", "Observe; neurology follow-up"], "R": ["Seizure over 5 minutes, or repeated without recovery", "Fever or neck stiffness", "Head injury or focal deficit", "Pregnancy (eclampsia)", "Hypoglycemia or hyponatremia"], "Q": [["Type", ["Generalized", "Focal then generalized", "Focal"]], ["Duration", ["< 2 min", "2-5 min", "> 5 min"]], ["Afterwards", ["Quick recovery", "Confused for over 30 min", "Weakness after"]], ["Epilepsy", ["Known epilepsy", "First seizure"]], ["Triggers", ["Missed antiepileptic", "Sleep deprivation", "Alcohol / withdrawal", "Fever / infection", "Head injury", "Flashing light", "Pregnancy"], 1], ["During", ["Tongue bite", "Incontinence", "Eyes deviated", "Cyanosis", "Injury"], 1]]};
GUIDE["Numbness"]={"p": "nm", "H": ["Distribution: glove-and-stocking (neuropathy), dermatomal (root), one side of the body (stroke), face (trigeminal / stroke)", "Onset: sudden = vascular; slow = neuropathy; with back pain and bladder upset = cord or cauda equina", "Causes: diabetes, B12, alcohol, drugs, thyroid, carpal tunnel", "Weakness, gait, bowel and bladder"], "E": ["Sensory modalities: pinprick, light touch, vibration, proprioception", "Power, reflexes, tone; sensory level", "Tinel and Phalen; gait and Romberg", "Pulses and skin (ischemia)"], "A": ["Glucose, HbA1c, B12, TSH, creatinine", "MRI spine / brain if focal or cord signs", "Urgent CT if stroke is suspected", "Nerve conduction studies if neuropathy"], "R": ["Sudden onset with weakness or speech problem (stroke)", "Saddle numbness or sphincter disturbance", "Sensory level with leg weakness", "Cold, pale limb"], "Q": [["Pattern", ["Both feet / hands", "One limb", "One side of body", "Face", "Dermatomal", "Around the mouth"]], ["Onset", ["Sudden", "Gradual"]], ["Associated", ["Weakness", "Pain / burning", "Back or neck pain", "Bladder / bowel upset", "Headache", "Vision / speech change"], 1], ["Risk", ["Diabetes", "Alcohol", "B12 deficiency / vegetarian", "Thyroid disease", "Chemotherapy / drugs", "Repetitive wrist use"], 1]]};
GUIDE["Dizziness"]={"p": "dz", "H": ["True vertigo (spinning) vs presyncope (faint) vs imbalance", "Duration: seconds and positional → BPPV; minutes to hours with hearing loss → Meniere; days → vestibular neuritis; sudden with neurological signs → stroke", "Hearing loss, tinnitus, ear discharge", "Drugs, postural drop, anemia, arrhythmia, glucose"], "E": ["Orthostatic BP; pulse rhythm", "Nystagmus; HINTS if acute continuous vertigo", "Dix-Hallpike; gait and truncal ataxia", "Cranial nerves, cerebellar signs, hearing"], "A": ["Glucose; ECG", "Dix-Hallpike → Epley maneuver if BPPV", "CT / MRI if central signs", "Vestibular suppressants short-term only"], "R": ["Central signs: double vision, slurred speech, limb ataxia, severe headache", "Cannot walk or sit unsupported", "New hearing loss", "Syncope or chest pain", "Vertigo after neck trauma"], "Q": [["Type", ["Spinning (vertigo)", "Light-headed / faint", "Unsteady / imbalance"]], ["Duration", ["Seconds", "Minutes", "Hours", "Days"]], ["Triggers", ["Head position change", "Standing up", "Exertion", "Ear infection / URI"], 1], ["Associated", ["Nausea / vomiting", "Hearing loss", "Tinnitus", "Headache", "Double vision", "Weakness / numbness", "Palpitations"], 1], ["Background", ["Hypertension", "Diabetes", "Previous stroke", "Head / neck trauma", "New drug"], 1]]};
GUIDE["Dysuria"]={"p": "du", "H": ["Frequency, urgency, hematuria; flank pain and fever → pyelonephritis", "Men: discharge, prostatitis, STI. Women: vaginal discharge, pregnancy", "Recurrent UTI, stones, catheter, diabetes", "Sexual history, drugs"], "E": ["Suprapubic and renal angle tenderness", "Genital exam; PR for prostate (tender?) in men", "Temperature, BP, hydration"], "A": ["Urine dipstick and culture", "Blood tests and cultures if febrile or flank pain", "Ultrasound if recurrent, male, or stone suspected", "Antibiotics per local guidance; STI testing if indicated"], "R": ["Fever with flank pain (pyelonephritis)", "Signs of sepsis", "Urinary retention", "Pregnancy", "Male with fever (prostatitis)"], "Q": [["Duration", ["< 3 days", "3-7 days", "> 1 week"]], ["Associated", ["Frequency", "Urgency", "Hematuria", "Fever / rigors", "Flank pain", "Suprapubic pain", "Discharge", "Foul-smelling urine"], 1], ["Risk", ["Recurrent UTI", "Stones", "Catheter", "Diabetes", "Sexual exposure", "Pregnancy", "Prostate symptoms"], 1]]};
GUIDE["Flank pain"]={"p": "fk", "H": ["Colicky loin-to-groin pain with restlessness → ureteric stone", "Fever, dysuria and flank pain → pyelonephritis", "Constant tearing pain with low BP → AAA or dissection (older patients)", "Trauma, hematuria, previous stones; women: ovarian pathology, ectopic"], "E": ["Renal angle tenderness; abdomen", "Temperature, BP, hydration", "Pulsatile mass; hernias; testes in men", "Spine tenderness; zoster rash"], "A": ["Urine dipstick, creatinine, CBC, CRP", "Analgesia (NSAID or opioid), antiemetic", "Ultrasound or CT KUB; pregnancy test", "Urgent referral if infected obstructed kidney"], "R": ["Fever with obstruction (urological emergency)", "Pulsatile mass or low BP", "Single kidney or AKI", "Anuria", "Pregnancy"], "Q": [["Character", ["Colicky", "Constant", "Sharp", "Dull"]], ["Side", ["Right", "Left", "Both"]], ["Radiation", ["Groin", "Testis / labia", "Back", "Anterior abdomen"], 1], ["Associated", ["Hematuria", "Dysuria", "Fever / rigors", "Nausea / vomiting", "Reduced urine", "Restlessness"], 1], ["Background", ["Previous stones", "Recurrent UTI", "Gout", "Single kidney", "Trauma"], 1]]};
GUIDE["Hematuria"]={"p": "hm", "H": ["Painless gross hematuria → bladder cancer until excluded (smoker, over 40)", "With pain → stone; with dysuria → infection; with edema, HTN or frothy urine → glomerular", "Schistosomiasis is a common local cause (terminal hematuria)", "Anticoagulants, trauma, exercise, menstrual contamination"], "E": ["BP, edema, rash", "Abdomen: loin masses, bladder", "PR for prostate in men", "Pallor, bruising"], "A": ["Urine dipstick, microscopy (RBC casts), culture", "Creatinine, CBC, coagulation", "Ultrasound ± CT; cystoscopy if painless", "Refer to urology for painless hematuria"], "R": ["Clot retention", "Painless gross hematuria in a smoker or over 40", "Low BP or heavy bleeding", "AKI", "Anticoagulated with hematuria"], "Q": [["Timing", ["Throughout", "Beginning", "End (terminal)"]], ["Pain", ["Painless", "Loin pain", "Dysuria"]], ["Associated", ["Clots", "Fever", "Frothy urine", "Edema", "Weight loss", "Frequency / urgency", "Rash / joint pain"], 1], ["Risk", ["Smoker", "Bilharziasis exposure", "Stones", "Anticoagulant", "Prostate disease", "Recent trauma / exercise"], 1]]};
GUIDE["Urinary retention"]={"p": "ur", "H": ["Acute painful vs chronic painless", "Men: prostate (BPH), stricture. Women: prolapse, fibroid, constipation", "Drugs: anticholinergics, opioids, antihistamines; spinal cord or cauda equina features", "Constipation, UTI, recent surgery or anesthesia"], "E": ["Palpable bladder, suprapubic dullness", "PR: prostate size, anal tone", "Perianal sensation, leg power and reflexes", "Abdomen, hernias, temperature"], "A": ["Catheterize and record the volume", "Creatinine, electrolytes, urinalysis and culture", "Ultrasound; watch urine output after catheterization", "Trial without catheter later; urology follow-up"], "R": ["Saddle numbness or leg weakness (cauda equina)", "Fever or sepsis", "AKI or hyperkalemia", "Post-obstructive diuresis", "Hematuria with clots"], "Q": [["Onset", ["Sudden (acute)", "Gradual (chronic)"]], ["Pain", ["Painful", "Painless"]], ["Associated", ["Weak stream", "Hesitancy", "Dribbling", "Hematuria", "Fever", "Constipation", "Back pain", "Leg weakness"], 1], ["Drugs", ["Anticholinergics", "Opioids", "Antihistamines", "Antidepressants", "Recent anesthesia"], 1], ["Background", ["Prostate enlargement", "Stricture", "Stones", "Diabetes", "Spinal disease", "Previous catheter"], 1]]};
GUIDE["Polyuria"]={"p": "pu", "H": ["Polyuria with polydipsia: diabetes mellitus, hypercalcemia, diabetes insipidus, drugs", "Osmotic (glucose) vs water diuresis (dilute urine)", "Weight loss, fatigue, infections, blurred vision: new diabetes", "Drugs: diuretics, lithium; psychogenic polydipsia"], "E": ["Hydration, weight, BMI", "Skin infections, foot ulcers", "Fundoscopy; feet sensation", "Thyroid and mental state"], "A": ["Finger-prick glucose and ketones", "HbA1c, creatinine, electrolytes, calcium", "Urine dip: glucose, specific gravity", "Water deprivation test only by a specialist"], "R": ["Very high glucose with vomiting or drowsiness (DKA / HHS)", "Symptoms of hypercalcemia", "Dehydration with low BP", "Confusion"], "Q": [["Duration", ["< 1 week", "1-4 weeks", "> 1 month"]], ["Symptoms", ["Polyuria", "Polydipsia", "Nocturia", "Weight loss", "Fatigue", "Blurred vision", "Recurrent infections"], 1], ["Urine volume", ["< 3 L / day", "3-5 L / day", "> 5 L / day"]], ["Drugs", ["Diuretics", "Lithium", "Steroids", "SGLT2 inhibitor"], 1], ["Background", ["Diabetes", "Family history of diabetes", "Kidney disease", "Thyroid disease", "Hypercalcemia", "Psychiatric illness"], 1]]};
GUIDE["Weight loss"]={"p": "wl", "H": ["Intentional or not? Quantify (over 5% in 6 months is significant)", "Appetite: reduced (cancer, depression, chronic infection) vs normal or increased (thyrotoxicosis, diabetes, malabsorption)", "B symptoms: fever, night sweats; TB contact", "Cancer clues: bleeding, cough, change in bowel habit, lumps"], "E": ["BMI, cachexia, pallor, jaundice", "Lymph nodes, thyroid, breast, abdomen, PR", "Chest and mouth (candida)", "Thyroid signs, tremor, tachycardia"], "A": ["CBC, ESR / CRP, glucose, TSH, creatinine, LFT", "CXR, abdominal ultrasound", "HIV, TB and hepatitis screening as indicated", "Targeted endoscopy or CT by the findings"], "R": ["Rapid loss over 10% in 3-6 months", "Dysphagia or GI bleeding", "Hemoptysis", "Night sweats or lymphadenopathy", "Cachexia"], "Q": [["Amount", ["< 5%", "5-10%", "> 10%"]], ["Time", ["< 1 month", "1-6 months", "> 6 months"]], ["Appetite", ["Reduced", "Normal", "Increased"]], ["Associated", ["Fever / night sweats", "Cough / hemoptysis", "Diarrhea", "Dysphagia", "Abdominal pain", "Lumps", "Heat intolerance", "Polyuria"], 1], ["Risk", ["Smoker", "TB contact", "Chronic disease", "Depression", "Alcohol", "Diabetes"], 1]]};
GUIDE["Bleeding"]={"p": "bl", "H": ["Site: mucosal (gums, nose, GI) → platelets or vWF; deep (joints, muscle) → clotting factors", "Lifelong vs new; family history; drugs (aspirin, warfarin, DOAC, steroids, NSAIDs)", "Liver disease, vitamin K deficiency, malignancy, ITP, DIC", "Women: menstrual bleeding"], "E": ["Petechiae, purpura, ecchymoses", "Pallor, jaundice, lymph nodes, spleen", "Joints, gums, mucosa", "Hemodynamics: is the patient shocked?"], "A": ["CBC with platelets, PT / INR, aPTT, fibrinogen, LFT, creatinine", "Group & crossmatch; control the source of bleeding", "Reverse anticoagulant if life-threatening bleeding", "Blood film; hematology consult"], "R": ["Platelets under 20, or severe bleeding", "Shock", "Non-blanching rash with fever (meningococcus)", "Head injury on anticoagulants", "Life-threatening bleed on anticoagulant"], "Q": [["Site", ["Skin bruising", "Gums", "Nose", "GI tract", "Urine", "Joints", "Menstrual", "Injection sites"], 1], ["Onset", ["Sudden", "Gradual", "Lifelong"]], ["Cause", ["Spontaneous", "After minor trauma", "After major trauma"]], ["Drugs", ["Aspirin / antiplatelet", "Warfarin", "DOAC", "Heparin", "NSAIDs", "Steroids", "Herbal"], 1], ["Background", ["Liver disease", "Kidney disease", "Cancer / chemotherapy", "Family history of bleeding", "Previous bleeding", "Malnutrition"], 1]]};
GUIDE["Epistaxis"]={"p": "ep", "H": ["Side, duration, amount; anterior (Little area) vs posterior", "Trauma, nose picking, dry weather", "Anticoagulants, antiplatelets, bleeding disorder", "Hypertension, liver disease, alcohol"], "E": ["Hemodynamics: HR, BP", "Nasal exam: source, septal deviation, clot", "Oropharynx: posterior bleeding", "Pallor and bruising"], "A": ["Sit forward, pinch the soft part of the nose for 10-15 minutes", "Topical vasoconstrictor or cautery; anterior packing", "IV access, bloods, crossmatch if heavy or posterior", "ENT if posterior or recurrent"], "R": ["Hemodynamic instability", "Posterior bleeding", "On anticoagulant", "Bleeding over 30 minutes despite pressure", "Facial trauma"], "Q": [["Side", ["Right", "Left", "Both"]], ["Duration", ["< 10 min", "10-30 min", "> 30 min"]], ["Frequency", ["First episode", "Recurrent"]], ["Triggers", ["Nose picking", "Trauma", "Dry weather / URI", "Straining / exertion"], 1], ["Risk", ["Anticoagulant / antiplatelet", "Hypertension", "Liver disease", "Bleeding disorder", "Alcohol"], 1]]};
GUIDE["Low sugar"]={"p": "lg", "H": ["Whipple triad: symptoms + low glucose + relief with glucose", "Diabetes on insulin or sulfonylurea (missed meal, extra dose, renal failure)", "Non-diabetic: alcohol, sepsis, liver failure, adrenal insufficiency, insulinoma, drugs", "Adrenergic (sweating, tremor) vs neuroglycopenic (confusion, seizure)"], "E": ["Glucose, GCS, vital signs", "Sweating, tremor, pallor", "Focal deficits (can mimic stroke)", "Signs of liver disease or adrenal insufficiency"], "A": ["Oral carbohydrate if alert", "Dextrose IV (10-20%) if unable to swallow; recheck glucose at 15 minutes", "Glucagon IM if no IV access", "Prolonged observation for sulfonylurea or long-acting insulin"], "R": ["Reduced GCS or seizure", "Sulfonylurea or long-acting insulin", "Recurrent hypoglycemia", "Unknown cause in a non-diabetic"], "Q": [["Symptoms", ["Sweating", "Tremor", "Palpitations", "Hunger", "Confusion", "Seizure", "Loss of consciousness"], 1], ["Treatment", ["Insulin", "Sulfonylurea", "Metformin only", "Not diabetic"]], ["Trigger", ["Missed meal", "Extra dose", "Excess exercise", "Alcohol", "Vomiting / poor intake", "Renal failure", "Infection"], 1], ["Response", ["Recovered with sugar", "Not yet treated"]]]};
GUIDE["Rash"]={"p": "rs", "H": ["Onset, spread, itch, pain, fever; new drugs, foods or contacts", "Distribution: trunk, extensors, flexures, palms and soles", "Systemic illness: viral, meningococcal, drug reaction, SLE", "Photosensitivity, joint pain, mucosal lesions"], "E": ["Morphology: macule, papule, vesicle, pustule, plaque", "Blanching vs non-blanching; Nikolsky sign", "Mucous membranes, eyes, lymph nodes", "Temperature, BP; airway if swelling"], "A": ["ABC if angioedema; epinephrine IM if anaphylaxis", "Stop the suspected drug; antihistamine or topical steroid by type", "Blood cultures and antibiotics if petechial rash with fever", "CBC, creatinine, LFT; skin biopsy if blistering or vasculitis"], "R": ["Non-blanching rash with fever or unwell", "Mucosal involvement or blistering with skin pain (SJS / TEN)", "Angioedema or stridor", "Low BP", "Rapid spread with systemic upset"], "Q": [["Type", ["Itchy", "Painful", "Non-itchy", "Burning"]], ["Onset", ["Hours", "Days", "Weeks"]], ["Spread", ["Localized", "Spreading", "Generalized"]], ["Distribution", ["Face", "Trunk", "Limbs", "Palms / soles", "Flexures", "Extensors", "Genital / mucosal"], 1], ["Associated", ["Fever", "Joint pain", "Mouth ulcers", "Eye redness", "Facial swelling", "Wheeze / SOB", "Sore throat"], 1], ["Triggers", ["New drug", "Food", "Insect bite", "Infection / sick contact", "Sun exposure", "Chemicals / plants"], 1]]};
GUIDE["Back pain"]={"p": "bk", "H": ["Mechanical (better with rest) vs inflammatory (morning stiffness over 30 min, night pain)", "Red flags: age under 20 or over 50, cancer, fever, trauma, weight loss, steroids, IV drug use", "Cauda equina: saddle numbness, urinary retention, both legs weak", "Radicular: leg pain below the knee, dermatomal numbness. Abdominal causes: AAA, pancreatitis, renal"], "E": ["Gait and posture; palpate spine and paraspinal muscles", "Straight leg raise; leg power, reflexes, sensation", "Perianal sensation and anal tone if cauda equina suspected", "Abdomen for pulsatile mass; renal angles"], "A": ["Analgesia and early mobilization; avoid bed rest", "X-ray or MRI only if red flags", "Urgent MRI for cauda equina or cord compression", "CBC, CRP / ESR if infection or malignancy suspected"], "R": ["Saddle numbness, urinary retention or both legs weak", "Fever with back pain (spinal infection)", "Known cancer with new back pain", "Trauma in an elderly or osteoporotic patient", "Pulsatile abdominal mass"], "Q": [["Onset", ["Sudden", "Gradual"]], ["Site", ["Low back", "Mid back", "Neck / upper back"]], ["Character", ["Dull ache", "Sharp", "Burning / shooting"]], ["Radiation", ["Leg (below the knee)", "Thigh / groin", "Abdomen", "Chest"], 1], ["Worse with", ["Movement", "Lying down / rest", "Coughing / straining", "Sitting", "At night"], 1], ["Associated", ["Leg weakness", "Numbness", "Bladder / bowel upset", "Fever", "Weight loss", "Morning stiffness"], 1], ["Background", ["Cancer", "Osteoporosis / steroids", "TB / IV drug use", "Previous back surgery", "Recent trauma"], 1]]};
GUIDE["Poisoning"]={"p": "pz", "H": ["What, how much, when, route; ask for the container; co-ingestants (paracetamol!)", "Intent: accidental or deliberate; assess risk and safety", "Time decides treatment (charcoal within 1 hour, antidotes)", "Children: weight, household substances"], "E": ["Airway, GCS, glucose, pupils", "Toxidrome: cholinergic (pinpoint, secretions), anticholinergic (dry, dilated), opioid (pinpoint, slow breathing), sympathomimetic", "Odor: garlic (organophosphate), kerosene", "Skin, burns around the mouth, injection marks"], "A": ["Resuscitate; glucose; naloxone, atropine or specific antidote as indicated", "Activated charcoal if under 1 hour and airway safe; no induced vomiting", "Paracetamol and salicylate levels, ECG, VBG; call poison center", "Psychiatric assessment if deliberate"], "R": ["Reduced GCS or RR under 10", "Seizures or arrhythmia", "Corrosive or hydrocarbon ingestion", "Paracetamol or organophosphate", "Deliberate ingestion or suicidal intent"], "Q": [["Substance", ["Medication", "Pesticide / organophosphate", "Household chemical / bleach", "Kerosene / petrol", "Alcohol", "Illicit drug", "Plant / food", "Unknown"]], ["Route", ["Ingested", "Inhaled", "Skin", "Injected"]], ["Time since exposure", ["< 1 hour", "1-6 hours", "> 6 hours", "Unknown"]], ["Intent", ["Accidental", "Deliberate", "Unknown"]], ["Symptoms", ["Vomiting", "Drowsiness", "Seizure", "Breathing difficulty", "Salivation / sweating", "Abdominal pain", "Confusion"], 1], ["Background", ["Psychiatric illness", "Previous attempts", "Alcohol / drugs", "Other substances taken"], 1]]};
GUIDE["Snake bite"]={"p": "sn", "H": ["Time, site, snake appearance (photo), first aid done (tourniquet or incision?)", "Local: pain, swelling, bruising. Systemic: bleeding, drooping eyelids, weakness, dark urine", "Neurotoxic (ptosis, bulbar) vs hemotoxic (bleeding, clotting) vs cytotoxic (local necrosis)", "Tetanus status, comorbidity"], "E": ["Bite marks, extent of swelling (mark the edge and time), blisters, necrosis", "Ptosis, ophthalmoplegia, bulbar weakness, respiratory effort", "Bleeding gums or sites; BP, HR", "Compartment syndrome; peripheral pulses"], "A": ["Immobilize the limb, remove rings; no tourniquet and no incision", "20-minute whole blood clotting test", "Antivenom per protocol or poison center; epinephrine ready", "CBC, coagulation, creatinine, CK; tetanus; observe 12-24 hours"], "R": ["Neurotoxic signs: ptosis, bulbar weakness, breathing difficulty", "Coagulopathy or active bleeding", "Low BP or shock", "Rapidly spreading swelling", "Dark urine (rhabdomyolysis or hemolysis)"], "Q": [["Time since bite", ["< 1 hour", "1-6 hours", "> 6 hours"]], ["Site", ["Hand / arm", "Foot / leg", "Head / trunk"]], ["Snake", ["Seen / identified", "Not seen"]], ["Local", ["Pain", "Swelling", "Bruising", "Blistering", "Bleeding from the bite"], 1], ["Systemic", ["Drooping eyelids", "Difficulty speaking / swallowing", "Breathing difficulty", "Bleeding gums / nose", "Dark urine", "Vomiting / abdominal pain"], 1], ["First aid", ["None", "Tourniquet", "Incision / suction", "Traditional treatment"]]]};
GUIDE["Scorpion bite"]={"p": "sc", "H": ["Time, site, scorpion (if seen); pain is the main local feature", "Systemic: sweating, salivation, tachycardia, hypertension, vomiting, restlessness, priapism", "Children and severe envenomation: pulmonary edema, shock", "Previous stings, antivenom given?"], "E": ["Sting site: pain, swelling, tenderness", "Vitals: BP, HR, RR, SpO₂, perfusion", "Neurological: fasciculations, cranial nerves, hypersalivation", "Chest: crackles (pulmonary edema); cardiac rhythm"], "A": ["Analgesia (local anesthetic or paracetamol); cool compress", "Observe at least 6-12 hours, especially children", "Antivenom if systemic signs, per protocol", "ECG, troponin, glucose; oxygen"], "R": ["Pulmonary edema or hypoxia", "Low BP or shock", "Arrhythmia or chest pain", "Neurotoxic signs (cranial nerves, convulsions)", "Age under 5"], "Q": [["Time since sting", ["< 1 hour", "1-6 hours", "> 6 hours"]], ["Site", ["Hand / arm", "Foot / leg", "Trunk", "Head"]], ["Scorpion", ["Seen", "Not seen"]], ["Local", ["Severe pain", "Numbness / tingling", "Swelling", "Redness"], 1], ["Systemic", ["Sweating", "Salivation", "Vomiting", "Restlessness", "Palpitations", "Shortness of breath", "Muscle spasm", "Convulsions"], 1], ["Patient", ["Child", "Adult", "Pregnant"]]]};
GUIDE["Allergic reaction"]={"p": "al", "H": ["Trigger: food, drug, sting, latex; time to symptoms (minutes to hours)", "Skin: urticaria, itch, swelling. Airway: stridor, hoarseness. Breathing: wheeze. Circulation: dizziness, collapse", "Anaphylaxis = airway, breathing or circulation involvement (with or without skin)", "Previous reactions, atopy, ACE inhibitor or beta-blocker use"], "E": ["Airway: voice, stridor, lip or tongue swelling", "Breathing: RR, SpO₂, wheeze", "Circulation: BP, HR, capillary refill", "Skin: urticaria, angioedema; abdomen"], "A": ["Anaphylaxis: epinephrine 0.5 mg IM (adult) immediately; repeat at 5 minutes", "High-flow oxygen, IV fluids, lie flat", "Antihistamine and steroid are adjuncts only", "Observe at least 6 hours (biphasic reaction); epinephrine auto-injector on discharge"], "R": ["Stridor, hoarse voice or tongue swelling", "Wheeze or low SpO₂", "Low BP or collapse", "Previous anaphylaxis", "Rapid progression"], "Q": [["Trigger", ["Food", "Drug", "Insect sting", "Latex", "Contrast", "Unknown"]], ["Onset after exposure", ["Minutes", "< 1 hour", "Hours"]], ["Skin", ["Itch / urticaria", "Face / lip swelling", "Flushing", "Rash"], 1], ["Systemic", ["Wheeze / SOB", "Throat tightness / hoarseness", "Dizziness / collapse", "Vomiting / abdominal pain", "Diarrhea"], 1], ["Background", ["Previous allergic reaction", "Asthma", "Atopy", "ACE inhibitor / beta-blocker", "Food allergy"], 1]]};
GUIDE["Gunshot wound"]=GUIDE["Stab wound"];
GUIDE["Cannot bear weight"]=GUIDE["Fracture"];
GUIDE["Nausea"]=GUIDE["Vomiting"];
GUIDE["Vertigo"]=GUIDE["Dizziness"];
GUIDE["Polydipsia"]=GUIDE["Polyuria"];
GUIDE["Bruising"]=GUIDE["Bleeding"];
GUIDE["Drug overdose"]=GUIDE["Poisoning"];
var IDTEXT={};
Object.keys(GUIDE).forEach(function(cc){var g=GUIDE[cc];SECS.forEach(function(s){(g[s[0]]||[]).forEach(function(t,i){IDTEXT[g.p+s[0]+i]=t})})});
function gids(cc){
  var g=GUIDE[cc], o=[];
  if(g&&g.R)o=g.R.map(function(t,i){return g.p+"R"+i});
  if(cpIs({cc:cc}))CP2.RF.forEach(function(r,i){o.push(CP2.P+"R"+i);o.push(CP2.P+"N"+i)});
  return o;
}

(function(){try{var t=localStorage.getItem("wardlog.theme")||"light",f=localStorage.getItem("wardlog.fs")||"";document.documentElement.setAttribute("data-theme",t);if(f)document.documentElement.setAttribute("data-fs",f)}catch(e){}})();
var KEY="wardlog.v1", META="wardlog.meta";

var storageOK=true;
function readJSON(k,fallback){
  try{var r=localStorage.getItem(k);if(!r)return fallback;var v=JSON.parse(r);return v}
  catch(e){storageOK=false;return fallback}
}
function writeJSON(k,v){
  try{localStorage.setItem(k,JSON.stringify(v));return true}
  catch(e){storageOK=false;showWarn();return false}
}
var cases=readJSON(KEY,[]); if(!Array.isArray(cases))cases=[];
(function(){var RM={"Wound, stab or gunshot wound":"Wound: penetrating trauma","Wound or soft-tissue injury":"Wound: soft tissue, bite, crush"};var ch=false;cases.forEach(function(c){if(c&&RM[c.cc]){c.cc=RM[c.cc];ch=true}});if(ch)writeJSON(KEY,cases)})();
var meta=readJSON(META,{}); if(!meta||typeof meta!=="object")meta={};

function $(s){return document.querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]})}
function today(){var d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function blank(){return {id:"",tasks:[],date:today(),tag:"",tags:"",age:"",sex:"",setting:"Ward",cc:"",ccOther:"",chk:[],qa:{},hs:{},cu:{},pcs:{},dn:"",du:"Days",pm:{},ps:{},meds:"",fh:"",fht:"",pl:"",pi:"",v:{},vn:false,ru:"mg/dL",plan:[],pdone:[],fu:[],outcome:"",dx:"",role:"",status:"Open",notes:"",sc:[],ddx:["","",""],fdx:"",lp:"",rd:[],alt:{}}}
function ccLabel(c){return c.cc==="Other"?(c.ccOther||"Other"):(c.cc||"")}
function fmtDate(s){var d=new Date(s+"T00:00:00");if(isNaN(d))return s||"";return d.toLocaleDateString("en-GB",{day:"numeric",month:"short"})}

var draft=blank(), tab="add", filter="All", q="";
var SF_KEY="wardlog.savedf", savedF=(function(){try{var a=JSON.parse(localStorage.getItem(SF_KEY)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}})();
function sfSave(){try{localStorage.setItem(SF_KEY,JSON.stringify(savedF))}catch(e){}}
function sfAutoName(){var p=[];if(q)p.push(q);if(filter!=="All")p.push(filter.toLowerCase());if(lbF)p.push("logbook");if(sortBy==="old")p.push("oldest first");if(sortBy==="cc")p.push("A to Z");return p.join(" · ")||"My view"}

function showWarn(){
  var w=$("#warn");
  w.textContent="Saving is blocked in this browser (private mode or restricted file access). Cases will be lost when you close the page. Use Backup often, or open the file in your normal browser.";
  w.classList.remove("hide");
}
var tt;
function toastUndo(m,fn){
  var o=document.getElementById("utoast");if(o)o.remove();
  var d=document.createElement("div");d.id="utoast";d.className="utoast";d.innerHTML='<span>'+esc(m)+'</span><button type="button">Undo</button>';
  document.body.appendChild(d);var done=false;
  d.querySelector("button").onclick=function(){if(done)return;done=true;d.remove();fn()};
  setTimeout(function(){done=true;if(d.parentNode)d.remove()},6000);
}
function toast(m){var t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},1800)}
function persist(){var ok=writeJSON(KEY,cases);if(typeof SAFE!=="undefined")SAFE.touch();return ok}

/* ---------- Phase 1: data safety (safety copies, draft autosave, recently deleted) ---------- */
var SAFE=(function(){
  var dbp=null,timer=null,lastStr="",DK="wardlog.draft",TK="wardlog.trash";
  function open(){
    if(dbp)return dbp;
    dbp=new Promise(function(res){
      try{var r=indexedDB.open("wardlog-safe",1);
        r.onupgradeneeded=function(){r.result.createObjectStore("snaps",{keyPath:"t"})};
        r.onsuccess=function(){res(r.result)};r.onerror=function(){res(null)};r.onblocked=function(){res(null)}}
      catch(e){res(null)}
    });
    return dbp;
  }
  function list(){
    return open().then(function(d){
      if(!d)return [];
      return new Promise(function(res){
        var q=d.transaction("snaps","readonly").objectStore("snaps").getAll();
        q.onsuccess=function(){res((q.result||[]).sort(function(a,b){return b.t-a.t}))};
        q.onerror=function(){res([])};
      });
    });
  }
  function put(rec){
    return open().then(function(d){
      if(!d)return false;
      return new Promise(function(res){
        var tx=d.transaction("snaps","readwrite");tx.objectStore("snaps").put(rec);
        tx.oncomplete=function(){res(true)};tx.onerror=function(){res(false)};tx.onabort=function(){res(false)};
      });
    });
  }
  function prune(){
    return list().then(function(a){
      var keepAuto=12,keepPin=10,del=[];
      a.forEach(function(s){if(s.pin){if(keepPin--<=0)del.push(s.t)}else{if(keepAuto--<=0)del.push(s.t)}});
      if(!del.length)return;
      return open().then(function(d){var st=d.transaction("snaps","readwrite").objectStore("snaps");del.forEach(function(k){st.delete(k)})});
    });
  }
  function snap(why,pin,force){
    var str=JSON.stringify(cases);
    if(cases.length===0||(!force&&str===lastStr))return Promise.resolve(false);
    if(!force)lastStr=str;
    return put({t:Date.now(),n:cases.length,why:why||"auto",pin:!!pin,data:str}).then(function(ok){if(ok)prune();return ok});
  }
  function touch(){
    clearTimeout(timer);
    timer=setTimeout(function(){
      list().then(function(a){
        var last=a.filter(function(s){return !s.pin})[0];
        if(!last||Date.now()-last.t>10*60000||last.n!==cases.length)snap("auto",false);
      });
    },4000);
  }
  /* drafts */
  function meaningful(d){
    var b=blank();b.date=d.date;
    var x=JSON.stringify(d),y=JSON.stringify(b);
    return x!==y;
  }
  var HK="wardlog.draftHist";
  function hist(){try{var a=JSON.parse(localStorage.getItem(HK)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
  function histSet(a){try{localStorage.setItem(HK,JSON.stringify(a.slice(0,4)))}catch(e){}}
  function histPush(rec){
    if(!rec||!rec.draft||!meaningful(rec.draft))return;
    var a=hist(),j=JSON.stringify(rec.draft);
    a=a.filter(function(x){return JSON.stringify((x&&x.draft)||{})!==j});
    a.unshift({t:rec.t||Date.now(),draft:rec.draft});histSet(a);
  }
  function histDrop(i){var a=hist();if(i>=0&&i<a.length){a.splice(i,1);histSet(a)}}
  function saveDraft(){
    try{
      if(tab!=="add")return;
      var prev=getDraft(),nowOk=meaningful(draft);
      if(prev&&prev.draft&&meaningful(prev.draft)&&(!nowOk||(prev.draft.id||null)!==(draft.id||null)))histPush(prev);
      if(!nowOk){return}
      localStorage.setItem(DK,JSON.stringify({t:Date.now(),draft:draft}));
    }catch(e){}
  }
  function getDraft(){try{var r=localStorage.getItem(DK);return r?JSON.parse(r):null}catch(e){return null}}
  function clearDraft(){try{localStorage.removeItem(DK)}catch(e){}}
  /* trash */
  function trash(){try{var a=JSON.parse(localStorage.getItem(TK)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
  function toTrash(c){
    var a=trash().filter(function(x){return Date.now()-x.t<30*86400000});
    a.unshift({t:Date.now(),c:c});a=a.slice(0,50);
    try{localStorage.setItem(TK,JSON.stringify(a));return true}catch(e){return false}
  }
  function untrash(id){
    var a=trash(),i=a.findIndex(function(x){return x.c&&x.c.id===id});
    if(i<0)return false;
    var c=a[i].c;a.splice(i,1);
    try{localStorage.setItem(TK,JSON.stringify(a))}catch(e){}
    if(!cases.some(function(x){return x.id===c.id}))cases.push(c);
    return true;
  }
  return {meaningful:meaningful,touch:touch,snap:snap,list:list,saveDraft:saveDraft,getDraft:getDraft,clearDraft:clearDraft,trash:trash,toTrash:toTrash,untrash:untrash,hist:hist,histDrop:histDrop};
})();
var draftTimer;
function queueDraft(){clearTimeout(draftTimer);draftTimer=setTimeout(SAFE.saveDraft,1200)}
["input","click","change"].forEach(function(ev){document.addEventListener(ev,function(){if(tab==="add")queueDraft()},true)});
window.addEventListener("pagehide",function(){SAFE.saveDraft()});
document.addEventListener("visibilitychange",function(){if(document.hidden)SAFE.saveDraft()});
function fmtWhen(t){return new Date(t).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}
function showNotice(html){
  var el=document.getElementById("notice");
  if(!el){el=document.createElement("div");el.id="notice";el.className="card";el.style.cssText="margin:8px 12px;border:2px solid #0F766E";var w=document.getElementById("warn");w.parentNode.insertBefore(el,w.nextSibling)}
  el.innerHTML=html;el.classList.remove("hide");
}
function hideNotice(){var el=document.getElementById("notice");if(el)el.classList.add("hide")}
function draftEmpty(d){
  if(!d)return true;
  var b=blank(),i,k;
  var keys=["tag","tags","age","sex","cc","ccOther","dn","du","meds","fh","fht","pl","pi","outcome","dx","role","notes","lp","setting"];
  for(i=0;i<keys.length;i++){k=keys[i];if((d[k]||"")!==(b[k]||""))return false}
  var objs=["qa","hs","cu","pcs","pm","ps","v"];
  for(i=0;i<objs.length;i++){var o=d[objs[i]];if(o&&Object.keys(o).length)return false}
  var arrs=["tasks","chk","plan","pdone","fu","rd","sc"];
  for(i=0;i<arrs.length;i++){var a=d[arrs[i]];if(a&&a.length)return false}
  if(d.vn)return false;
  if((d.ddx||[]).join(""))return false;
  return true;
}
function bootSafety(){
  var sd=SAFE.getDraft();
  if(sd&&sd.draft&&!draftEmpty(sd.draft)){
    window._dnb=1;
    showNotice('<b>Unsaved case</b><div class="small muted">Started '+esc(fmtWhen(sd.t))+'</div><div class="row" style="margin-top:8px"><button class="btn mini" data-sact="resume">Resume draft</button><button class="btn s mini" data-sact="discard">Discard</button></div>');
  }else if((function(){var hd=SAFE.hist().filter(function(x){return x&&x.draft&&!draftEmpty(x.draft)})[0];if(!hd)return false;
    window._dnb=1;
    showNotice('<b>Earlier unsaved case</b><div class="small muted">Last edited '+esc(fmtWhen(hd.t))+', then replaced before it was saved.</div><div class="row" style="margin-top:8px"><button class="btn mini" data-sact="resumehist">Recover it</button><button class="btn s mini" data-sact="histdrop">Discard</button></div>');
    return true})()){
  }else if(cases.length===0){
    SAFE.list().then(function(a){
      var s=a.filter(function(x){return x.n>0})[0];
      if(s)showNotice('<b>Your cases list is empty, but a safety copy exists</b><div class="small muted">'+s.n+' case'+(s.n===1?"":"s")+' saved on '+esc(fmtWhen(s.t))+'. Restore it?</div><div class="row" style="margin-top:8px"><button class="btn mini" data-sact="snaprestore" data-t="'+s.t+'">Restore safety copy</button><button class="btn s mini" data-sact="hide">Not now</button></div>');
    });
  }
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-sact]");
  if(!b){var w=e.target.closest&&e.target.closest("[data-act=wipe]");if(w)SAFE.snap("before delete-all",true,true);return}
  var a=b.dataset.sact;
  if(a==="resume"){var sd=SAFE.getDraft();if(sd){draft=Object.assign(blank(),sd.draft);plAlias(draft);ccq="";openGroup="";setTab("add")}hideNotice()}
  else if(a==="resumehist"){var rh=SAFE.hist().filter(function(x){return x&&x.draft&&!draftEmpty(x.draft)})[0];if(rh){draft=Object.assign(blank(),rh.draft);plAlias(draft);ccq="";openGroup="";setTab("add");SAFE.saveDraft()}hideNotice()}
  else if(a==="histdrop"){var HA=SAFE.hist(),hk=-1;for(var hz=0;hz<HA.length;hz++){if(HA[hz]&&HA[hz].draft&&!draftEmpty(HA[hz].draft)){hk=hz;break}}if(hk>=0)SAFE.histDrop(hk);hideNotice()}
  else if(a==="discard"){if(!cfm("disc","Discard this draft?","This cannot be undone.","Discard",function(){b.click()}))return;SAFE.clearDraft();hideNotice()}
  else if(a==="askpersist"){if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().then(function(){renderBk()})}
  else if(a==="hide")hideNotice();
  else if(a==="snaprestore"){
    var t=parseInt(b.dataset.t,10);
    SAFE.list().then(function(l){
      var s=l.find(function(x){return x.t===t});if(!s)return;
      if(cases.length&&!cfm("snap"+t,"Replace your cases?","Replace the "+cases.length+" cases on this phone with the safety copy from "+fmtWhen(s.t)+" ("+s.n+" cases)? The current list is saved first.","Replace",function(){b.click()}))return;
      SAFE.snap("before restore",true,true).then(function(){
        try{cases=JSON.parse(s.data)}catch(x){toast("Safety copy is damaged");return}
        cases.forEach(function(c){try{migrateCase(c);mergeIds(c)}catch(x){}});
        persist();updateCount();hideNotice();renderBk();toast("Restored "+cases.length+" cases");
      });
    });
  }
  else if(a==="untrash"){if(SAFE.untrash(b.dataset.id)){persist();updateCount();renderBk();toast("Case restored")}}
});


/* ---------- v2: Tasks, Today, Coach ---------- */
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
function tasksHTML(){
  return sec("tasks","t-fu",'Tasks &amp; reminders <span class="x small muted">shown on Today</span> <button type="button" class="btn mini" style="float:right;margin:-4px 0" data-xact="taskopen">Add task</button>','<div id="tasklist"></div>'+
   '<div class="row" style="margin-top:8px"><input id="tasknew" placeholder="e.g. Check CBC result, call surgery" autocomplete="off"></div>'+
   '<div class="row" style="margin-top:8px"><input type="date" id="taskdue" value="'+addDays(1)+'"><button type="button" class="btn mini" data-xact="taskadd">Add task</button></div>'+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button type="button" class="chip sm" data-xact="duequick" data-n="0">Today</button><button type="button" class="chip sm" data-xact="duequick" data-n="1">Tomorrow</button><button type="button" class="chip sm" data-xact="duequick" data-n="3">In 3 days</button><button type="button" class="chip sm" data-xact="duequick" data-n="7">In a week</button></div>',draft.tasks&&draft.tasks.length>0);
}
function renderTasks(){
  var el=$("#tasklist");if(!el)return;
  el.innerHTML=(draft.tasks||[]).length?draft.tasks.map(function(t,i){
    return '<div class="fu"><button type="button" class="gi'+(t.done?" on":"")+'" data-xact="tasktog" data-i="'+i+'"><span class="bx"></span><span class="gt">'+esc(t.t)+' <span class="muted">· '+esc(fmtDate(t.due))+'</span></span></button><button type="button" class="xbtn" data-xact="taskdel" data-i="'+i+'" aria-label="Delete">&#10005;</button></div>';
  }).join(""):'<div class="small muted">No tasks yet.</div>';
}
function syncTasks(){
  if(!draft.id)return;
  var c=cases.find(function(x){return x.id===draft.id});if(!c)return;
  c.tasks=JSON.parse(JSON.stringify(draft.tasks||[]));c.updated=Date.now();persist();
}
function caseLabel(c){return (c.tag?c.tag+" · ":"")+(ccLabel(c)||c.dx||"Case")}
function daysBetween(a,b){return Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000)}
function renderToday(){renderToday0();instCard()}
function instCard(){
  var v=document.getElementById("v-today");if(!v||document.getElementById("instcard"))return;
  var sa=false;try{sa=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone}catch(e){}
  var dn="";try{dn=localStorage.getItem("yl.inst")}catch(e){}
  if(sa||dn)return;
  var d=document.createElement("div");d.id="instcard";d.className="card";d.innerHTML='<p class="small" style="margin:0 0 8px">Add YourLog to your home screen so it works offline.</p><button type="button" class="btn s mini" data-xact="instno">Not now</button>';
  v.insertBefore(d,v.firstChild);
}
function renderToday0(){
  var td=today(),over=[],now=[],soon=[],open=[],reads=[];
  cases.forEach(function(c){
    (c.tasks||[]).forEach(function(t,i){
      if(t.done)return;var r={c:c,t:t,i:i},dd=daysBetween(td,t.due||td);
      if(dd<0)over.push(r);else if(dd===0)now.push(r);else if(dd<=7)soon.push(r);
    });
    if(c.status!=="Closed")open.push(c);
    (c.rd||[]).forEach(function(r,i){if(!r.done)reads.push({c:c,r:r,i:i})});
  });
  function trow(x,cls,txt){return '<div class="trow"><button class="bx2" data-xact="ttoday" data-id="'+esc(x.c.id)+'" data-i="'+x.i+'" aria-label="Mark done"></button><div class="tx"><b>'+esc(x.t.t)+'</b><small><span class="due '+cls+'">'+txt+'</span>'+esc(caseLabel(x.c))+'</small></div><button class="open2" data-xact="opencase" data-id="'+esc(x.c.id)+'">Open</button></div>'}
  function list(a,cls,fn){return a.map(function(x){return trow(x,cls,fn(x))}).join("")}
  var h='<div class="card today-hero"><h2>'+esc(new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}))+'</h2>'+
    '<div class="big">'+(over.length+now.length?(over.length+now.length)+" task"+(over.length+now.length===1?" needs":"s need")+" you today":(cases.length?"Nothing urgent today":"Welcome. Log your first case"))+'</div>'+
    '<div class="stats"><div><b>'+open.length+'</b><span>open cases</span></div><div><b>'+(over.length+now.length)+'</b><span>tasks due</span></div><div><b>'+reads.length+'</b><span>to read</span></div></div>'+
    '<button class="btn light" data-xact="newcase">+ Start a new case</button><button class="btn light" data-xact="scan" style="margin-top:8px;background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.7)">Scan a handover QR</button><button class="btn light" data-calc="openlist" style="margin-top:8px;background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.7)">Calculators</button></div>';
  if(cases.length&&backupStale())h+='<div class="card" style="border-color:var(--warn);background:var(--warn-soft)"><h2 style="color:var(--warn)">Back up your cases</h2><div class="small" style="margin-bottom:8px">'+(meta.lastBackup?'Your last backup was more than a week ago.':'You have not saved a backup file yet.')+' Cases live only on this phone.</div><button class="btn mini" data-tab-go="bk">Open Backup</button></div>';
  if(over.length||now.length)h+='<div class="card"><h2>Due now</h2>'+list(over,"over",function(x){return "Overdue "+Math.abs(daysBetween(td,x.t.due))+"d"})+list(now,"now",function(){return "Today"})+'</div>';
  if(soon.length)h+='<div class="card"><h2>Coming up (7 days)</h2>'+list(soon.sort(function(a,b){return a.t.due<b.t.due?-1:1}),"soon",function(x){return fmtDate(x.t.due)})+'</div>';
  h+='<div class="card"><h2>Open cases</h2>'+(open.length?open.sort(function(a,b){return a.date<b.date?-1:1}).map(function(c){
    var age=daysBetween(c.date,td);
    return '<div class="trow"><div class="tx"><b>'+esc(caseLabel(c))+'</b><small>'+(c.dx?esc(c.dx)+" · ":"")+(age>0?"day "+(age+1):"seen today")+'</small></div><button class="open2" data-xact="opencase" data-id="'+esc(c.id)+'">Open</button></div>'}).join(""):'<div class="emptyt">No open cases. Cases you mark Open appear here so nothing is forgotten.</div>')+'</div>';
  if(reads.length)h+='<div class="card"><h2>Reading list</h2>'+reads.slice(0,8).map(function(x){return '<div class="trow"><button class="bx2" data-rdmd="'+esc(x.c.id)+'|'+x.i+'" aria-label="Mark done"></button><div class="tx"><b>'+esc(x.r.t)+'</b><small>'+esc(caseLabel(x.c))+'</small></div><button class="open2" data-rdopen="'+esc(x.r.t)+'">Read</button></div>'}).join("")+(reads.length>8?'<div class="small muted">+'+(reads.length-8)+' more in Log</div>':'')+'</div>';
  $("#v-today").innerHTML=h;
}
/* coach */
var STEPS=["Patient","Complaint","History","Exam","Review","Final"],STEPT=["Patient","Complaint","History","Exam","Review","Final summary"];
var step=1,coach=(function(){try{return localStorage.getItem("wardlog.mode")!=="form"}catch(e){return true}})();
var STEPNOTE=["Who is the patient? Use a bed number or your own code only.","What brought the patient in? Pick the main complaint and how long.","Ask what the prompts suggest. Tap present, absent or skip.","Vitals and examination. 1 tap present, 2 taps absent.","Check the red flags, read the summary, and pick your differential.","Read the final case summary, then set the diagnosis, plan and follow-up below it. Use Tasks & Notes for reminders and what you learned."];
function stepOf(el){
  var id=el.id,s=el.dataset&&el.dataset.sec,c=el.className||"";
  if(/t-pat/.test(c))return 1;
  if(s==="cc"||id==="guide")return 2;
  if(id==="hist"||id==="pmh"||id==="psh"||s==="fh"||s==="lab"||s==="img")return 3;
  if(s==="vit"||id==="findings")return 4;
  if(id==="redf"||s==="sum"||s==="ddx"||s==="gaps")return 5;
  if(s==="tasks"||s==="lp"||s==="nt"||s==="lga")return 0;
  return 6;
}
function coachApply(){
  var v=$("#v-add");v.querySelectorAll(".stepbar,.coachnote").forEach(function(x){x.remove()});
  var kids=[].slice.call(v.children);
  if(!coach){kids.forEach(function(k){k.classList.remove("hide")});
    var b=document.createElement("div");b.className="stepbar";b.innerHTML='<div class="top"><span class="small muted">Full form</span><button data-xact="mode">Switch to Coach</button></div>';v.insertBefore(b,v.firstChild);
    var a0=$("#actions");a0.dataset.coach="";return}
  kids.forEach(function(k){var show=stepOf(k)===step;k.classList.toggle("hide",!show);if(show){if(k.tagName==="DETAILS")k.open=true;k.querySelectorAll("details.card").forEach(function(d){d.open=true})}});
  var bar=document.createElement("div");bar.className="stepbar";
  bar.innerHTML='<div class="top"><b>Step '+step+' of 6: '+STEPT[step-1]+'</b><span class="tb"><button class="calcbtn" data-calc="opencase" aria-label="Calculators"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 11h2M12.2 11h.01M15.5 11h.01M8.5 14.5h2M12.2 14.5h.01M15.5 14.5h.01M8.5 18h2M12.2 18h.01M15.5 18h.01"/></svg><span class="lbl-short">Calcs</span><span class="lbl-long">Calculators</span></button><button data-xact="tn">Tasks &amp; Notes</button><button data-xact="mode">Full form</button></span></div>'+
   '<div class="pills">'+STEPS.map(function(n,i){return '<button data-xact="step" data-n="'+(i+1)+'" aria-label="'+n+'" class="'+(i+1===step?"on":(i+1<step?"done":""))+'"></button>'}).join("")+'</div>'+
   '<div class="pillnames">'+STEPS.map(function(n,i){return '<button type="button" data-xact="step" data-n="'+(i+1)+'" aria-label="Go to step '+(i+1)+': '+n+'" class="'+(i+1===step?"on":"")+'">'+n+'</button>'}).join("")+'</div>';
  v.insertBefore(bar,v.firstChild);
  var note=document.createElement("p");note.className="coachnote";note.textContent=STEPNOTE[step-1];bar.after(note);
  var edit=!!draft.id,a=$("#actions");
  a.innerHTML=(step>1?'<button class="btn s" data-xact="back">Back</button>':'')+
   (step<6?'<button class="btn" data-xact="next">Next: '+STEPS[step]+'</button>':(edit?'<button class="btn s" data-act="cancel">Cancel</button>':'')+'<button class="btn" data-act="save">'+(edit?"Save changes":"Save case")+'</button>');
  if(step<6&&(draft.cc||draft.dx||draft.tag)){var sv=document.createElement("button");sv.className="btn s mini";sv.dataset.act="save";sv.textContent="Save now";a.insertBefore(sv,a.lastChild)}
}

var LVPH={"Observation":"observed","Practice with direct supervision":"under direct supervision","Practice with indirect supervision":"under indirect supervision","Independent":"independently"};
function mypartLine(d){
  var rp={"Observed":"observed the case","Clerked":"clerked the patient","Managed":"managed the patient"};
  if(d.role==="Observed")return "Observed";
  var a=[d.role,d.sv].filter(Boolean);return a.length?a.join(", "):"Not set";
}
function lgaHTML(d){
  var names=[];cases.forEach(function(c){var n=(c.sn||"").trim();if(n&&names.indexOf(n)<0)names.push(n)});
  return sec("lga","t-nt","My part",
   '<p class="hint" style="margin-top:0">Your role and supervision level. Not included in handovers.</p>'+
   '<div class="lbl">I...</div>'+seg("role",ROLES,d.role)+'<p class="hint">Clerked means you took the history and examined. Managed means you followed the case and planned.</p><button type="button" class="chip hide" id="svundo" data-xact="svundo">Undo</button>'+
   '<div id="svwrap" class="'+(d.role==="Observed"?"hide":"")+'"><div class="lbl">Supervision</div>'+seg("sv",LEVELS,d.sv)+'</div>'+
   '<details class="more"><summary>More</summary><label class="lbf">Supervisor name<input data-f="sn" list="sndl" value="'+esc(d.sn||"")+'" autocomplete="off"></label><datalist id="sndl">'+names.map(function(n){return '<option value="'+esc(n)+'">'}).join("")+'</datalist>'+
   '<label class="lbf">Rotation or place<input data-f="rn" value="'+esc(d.rn||"")+'" autocomplete="off"></label>'+
   '<label class="lbf">Logbook note<textarea data-f="ln">'+esc(d.ln||"")+'</textarea></label></details>');
}
var lastRS=null;
function syncLga(){
  document.querySelectorAll("[data-seg=role] [data-v]").forEach(function(b){b.classList.toggle("on",b.dataset.v===draft.role);b.setAttribute("aria-pressed",b.dataset.v===draft.role)});
  document.querySelectorAll("[data-seg=sv] [data-v]").forEach(function(b){b.classList.toggle("on",b.dataset.v===draft.sv);b.setAttribute("aria-pressed",b.dataset.v===draft.sv)});
  var w=document.getElementById("svwrap");if(w)w.classList.toggle("hide",draft.role==="Observed");
  var u=document.getElementById("svundo");if(u)u.classList.toggle("hide",!lastRS);
  document.querySelectorAll(".mypart").forEach(function(e){e.textContent=mypartLine(draft)});
}
function lgaAfter(name,prev){
  if(name==="role"){
    lastRS=null;
    if(draft.role==="Observed"){
      if(draft.sv&&draft.sv!==LEVELS[0]){lastRS={role:prev,sv:draft.sv};toast("Supervision set to Observation")}
      draft.sv=LEVELS[0];
    }else if(prev==="Observed"&&draft.sv===LEVELS[0])draft.sv="";
  }else lastRS=null;
  syncLga();
}
var TN_IDS=["tasks","lp","nt","lga"];
function closeSheet(){
  var sh=document.getElementById("tnsheet");if(!sh||sh.classList.contains("hide"))return;
  var v=$("#v-add");sh.querySelectorAll("details.card").forEach(function(d){v.appendChild(d);d.classList.add("hide")});
  sh.classList.add("hide");document.body.style.overflow="";
}
function openSheet(){
  var sh=document.getElementById("tnsheet");
  if(!sh){sh=document.createElement("div");sh.id="tnsheet";sh.className="sheet hide";sh.innerHTML='<div class="sheethead"><b>Tasks &amp; Notes</b><button class="btn mini" data-xact="tnclose">Done</button></div><div class="sheetbody" id="tnbody"></div>';document.body.appendChild(sh)}
  var body=document.getElementById("tnbody");
  TN_IDS.forEach(function(k){var d=document.querySelector('#v-add details[data-sec="'+k+'"]');if(d){d.classList.remove("hide");d.open=true;body.appendChild(d)}});
  sh.classList.remove("hide");document.body.style.overflow="hidden";sh.scrollTop=0;
}
function renderAdd(){
  var oldsh=document.getElementById("tnsheet");if(oldsh){oldsh.classList.add("hide");var ob=document.getElementById("tnbody");if(ob)ob.innerHTML="";document.body.style.overflow=""}
  var blankDraft=!draft.id&&!SAFE.meaningful(draft);if(blankDraft)step=1;
  renderAdd0();renderTasks();coachApply();renderLbCase();
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-xact]");if(!b)return;
  var a=b.dataset.xact,n=parseInt(b.dataset.n||b.dataset.i,10);
  if(a==="next"){step=Math.min(6,step+1);coachApply();window.scrollTo(0,0)}
  else if(a==="back"){step=Math.max(1,step-1);coachApply();window.scrollTo(0,0)}
  else if(a==="step"){step=n;coachApply();window.scrollTo(0,0)}
  else if(a==="copyfinal"){copyText(finalText(draft)).then(function(ok){toast(ok?"Final summary copied":"Copy failed")})}
  else if(a==="tn"){openSheet()}
  else if(a==="svundo"){if(lastRS){draft.role=lastRS.role||"";draft.sv=lastRS.sv;lastRS=null;syncLga()}}
  else if(a==="tnclose"){closeSheet();renderTasks()}
  else if(a==="mode"){closeSheet();coach=!coach;try{localStorage.setItem("wardlog.mode",coach?"coach":"form")}catch(x){}coachApply();window.scrollTo(0,0)}
  else if(a==="setmode"){coach=b.dataset.v==="coach";try{localStorage.setItem("wardlog.mode",coach?"coach":"form")}catch(x){}renderBk()}
  else if(a==="exportpick"){appChoice("Export","Choose a format.",["Backup file (JSON)","Text (.md)","Spreadsheet (CSV)","Logbook table (print / PDF)","Portfolio for sign-off (print / PDF)","Copy backup as text","Copy portfolio as text","Cancel"],function(i){var m=["exp-json","md","exp-csv","print","printport","copy-json","copyport"][i];if(!m)return;var t=document.createElement("button");t.style.display="none";if(m==="md")t.dataset.xact="exportmd";else if(m==="print")t.dataset.xact="printlog";else if(m==="printport"||m==="copyport")t.dataset.xact=m;else t.dataset.act=m;document.body.appendChild(t);t.click();t.remove()})}
  else if(a==="instno"){try{localStorage.setItem("yl.inst","1")}catch(x){}var ic=document.getElementById("instcard");if(ic)ic.remove()}
  else if(a==="clearsearch"){q="";filter="All";lbF="";renderCases()}
  else if(a==="newcase"){draft=blank();ccq="";openGroup="";step=1;setTab("add")}
  else if(a==="opencase"){caseView(b.dataset.id)}
  else if(a==="cvclose"){hoClose()}
  else if(a==="cvview"){var cvid4=b.dataset.id;hoClose();caseView(cvid4)}
  else if(a==="cvedit"){hoClose();startEdit(b.dataset.id);step=1}
  else if(a==="cvtask"){var cvid=b.dataset.id;hoClose();if(loadCaseQuiet(cvid))openSheet()}
  else if(a==="cvcopy"){var cvc=cases.find(function(x){return x.id===b.dataset.id});if(cvc)copyText(noteText(cvc)).then(function(ok){toast(ok?"Note copied":"Copy failed")})}
  else if(a==="cvprint"){var cvp=cases.find(function(x){return x.id===b.dataset.id});if(cvp){hoClose();printNote(cvp)}}
  else if(a==="cvho"){var cvid2=b.dataset.id;hoClose();if(loadCaseQuiet(cvid2))hoShareUI()}
  else if(a==="cvtoggle"){var cvid3=b.dataset.id;var cvc=cases.find(function(x){return x.id===cvid3});if(cvc){var closing=cvc.status==="Open";appChoice(closing?"Close this case?":"Reopen this case?",closing?"The case moves to Closed and leaves the open list.":"The case returns to the open list.",[closing?"Close case":"Reopen case","Cancel"],function(i){if(i===0){toggleStatus(cvid3);hoClose();toast(closing?"Case closed":"Case reopened")}})}}
  else if(a==="cvdel"){var cvd=cases.find(function(x){return x.id===b.dataset.id});if(cvd)deleteCaseById(cvd.id)}
  else if(a==="taskopen"){e.preventDefault();var _d=b.closest("details");if(_d){_d.open=true;secOpen.tasks=true}var _i=$("#tasknew");if(_i)setTimeout(function(){try{_i.focus()}catch(x){}},50)}
  else if(a==="duequick"){$("#taskdue").value=addDays(n)}
  else if(a==="taskadd"){var t=($("#tasknew").value||"").trim();if(!t){toast("Type the task first");return}
    draft.tasks=draft.tasks||[];draft.tasks.push({t:t.slice(0,120),due:$("#taskdue").value||addDays(1),done:false});$("#tasknew").value="";renderTasks();syncTasks();toast(draft.id?"Task saved":"Task added")}
  else if(a==="tasktog"){draft.tasks[n].done=!draft.tasks[n].done;renderTasks();syncTasks()}
  else if(a==="nnbulk"){nnRun()}
  else if(a==="taskdel"){var _rt=draft.tasks.splice(n,1)[0];renderTasks();syncTasks();toastUndo("Task deleted.",function(){draft.tasks=draft.tasks||[];draft.tasks.splice(Math.min(n,draft.tasks.length),0,_rt);renderTasks();syncTasks()})}
  else if(a==="ttoday"){var c=cases.find(function(x){return x.id===b.dataset.id});if(c&&c.tasks&&c.tasks[n]){c.tasks[n].done=true;c.updated=Date.now();persist();renderToday();toast("Done")}}
});


/* ---------- Handover: share a case by link or QR (data stays in the URL fragment) ---------- */
var HO_GROUPS=[
 ["tag","Bed / code"],["date","Date"],["basics","Age, sex and setting"],["cc","Chief complaint and duration"],
 ["hist","History answers, past history, drugs"],["labs","Previous labs and imaging"],["vit","Vitals"],["exam","Examination"],
 ["red","Red flags"],["dx","Differential and diagnosis"],["plan","Plan / orders"],["fu","Follow-up updates"],
 ["tasks","Tasks and reminders"],["lp","Learning point and reading list"],["notes","My notes"]];
function hoHistKey(k){return /Q\d+_\d+$/.test(k)||!!CPHK[k]}
function hoExamKey(k){return /X(I|P|A|Pe|S)\d+$/.test(k)||!!CPEK[k]}
function hoPick(obj,fn){var o={};Object.keys(obj||{}).forEach(function(k){if(fn(k))o[k]=obj[k]});return o}
function hoBuild(c,sel,note){
  var o={app:"wardlog-handover",v:2,inc:[]},on=function(g){return !!sel[g]};
  function put(k,v){if(v!==undefined&&v!==""&&!(Array.isArray(v)&&!v.length)&&!(typeof v==="object"&&!Array.isArray(v)&&!Object.keys(v).length))o[k]=v}
  put("cid",c.id);
  if(on("tag"))put("tag",c.tag);
  if(on("date"))put("date",c.date);
  if(on("basics")){put("age",c.age);if(c.au&&c.au!=="Years"&&c.ar!==undefined&&c.ar!==""){put("au",c.au);put("ar",c.ar)}put("sex",c.sex);put("setting",c.setting)}
  if(on("cc")){put("cc",c.cc);put("ccOther",c.ccOther);put("dn",c.dn);put("du",c.du)}
  if(on("hist")){
    put("hs",c.hs);put("pm",c.pm);put("ps",c.ps);put("meds",c.meds);put("fh",c.fh);put("fht",c.fht);
    put("qa",hoPick(c.qa,hoHistKey));
    put("cuh",hoPick(c.cu,function(k){return !(k==="R"||/^X/.test(k))}));
  }
  if(on("labs")){put("pl",c.pl);put("pi",c.pi)}
  if(on("vit")){put("v",c.v);if(c.vn)o.vn=true;put("ru",c.ru)}
  if(on("exam")){
    var qe=hoPick(c.qa,hoExamKey);if(o.qa)Object.assign(o.qa,qe);else put("qa",qe);
    put("cux",hoPick(c.cu,function(k){return /^X/.test(k)}));
  }
  if(on("red")){put("chk",c.chk);put("cur",(c.cu||{}).R)}
  if(on("dx")){put("dx",c.dx);put("fdx",c.fdx);put("ddx",(c.ddx||[]).filter(Boolean));put("status",c.status);put("outcome",c.outcome)}
  if(on("plan")){put("plan",c.plan);put("pcs",c.pcs)}
  if(on("fu"))put("fu",(c.fu||[]).map(function(f){return {d:f.d,t:f.t}}));
  if(on("tasks"))put("tasks",(c.tasks||[]).map(function(t){return {t:t.t,due:t.due,done:!!t.done}}));
  if(on("lp")){put("lp",c.lp);put("rd",(c.rd||[]).map(function(r){return {t:r.t,done:!!r.done}}))}
  if(on("notes"))put("notes",c.notes);
  HO_GROUPS.forEach(function(g){if(on(g[0]))o.inc.push(g[1])});
  if(note)o.note=note;
  return o;
}
var PLAUS={hr:[0,250,"Heart rate"],sbp:[30,300,"Systolic BP"],dbp:[20,200,"Diastolic BP"],rr:[0,70,"Respiratory rate"],spo2:[50,100,"Oxygen saturation"],temp:[25,45,"Temperature"],gcs:[3,15,"GCS"]};
function plMsg(t,m){var id="plm_"+(t.dataset.vit||t.dataset.f);var e=document.getElementById(id);if(!m){if(e)e.remove();return}if(!e){e=document.createElement("div");e.id=id;e.className="small";e.style.cssText="color:#a3341f;margin:2px 0;grid-column:1/-1";(t.closest(".vit")||t.parentNode).appendChild(e)}e.textContent=m}
function plVit(k,v){var p=PLAUS[k],n=parseFloat(v);if(k==="rbs"){var mm=(draft.ru==="mmol/L");p=mm?[0.5,60,"Blood sugar"]:[9,1080,"Blood sugar"]}if(!p||v===""||v==null||isNaN(n))return "";
 if(n<p[0]||n>p[1])return "Not saved: "+p[2]+" "+v+" is outside the possible range ("+p[0]+" to "+p[1]+"). Check the number.";
 try{var o=(draft.v||{});if(k==="dbp"&&o.sbp!==""&&o.sbp!=null&&n>=parseFloat(o.sbp))return "Not saved: diastolic "+v+" must be lower than systolic "+o.sbp+".";if(k==="sbp"&&o.dbp!==""&&o.dbp!=null&&parseFloat(o.dbp)>=n)return "Not saved: systolic "+v+" must be higher than diastolic "+o.dbp+"."}catch(e){}
 return ""}
function plWarn(k,v){var n=parseFloat(v);if(k!=="temp"||isNaN(n))return "";if(n<35)return "Low temperature. Recheck the reading.";if(n>41)return "Very high temperature. Recheck the reading.";return ""}
function plAge(raw,u){var n=parseFloat(raw);if(raw===""||raw==null||isNaN(n))return "";if(n<0)return "Not saved: age cannot be negative.";if(u==="Days"&&n>28)return "Not saved: days go up to 28. Use Months for older babies.";if(u==="Months"&&n>23)return "Not saved: months go up to 23. Use Years from 2 years.";if((u==="Years"||!u)&&n>110)return "Not saved: age must be between 0 and 110 years.";return ""}
function plSexCC(sex,cc){try{var _a=parseFloat(draft.age);if(cc==="Pregnancy emergency"&&!isNaN(_a)&&_a<10)return "Pregnancy emergency cannot be chosen for a child under 10."}catch(e){}
  if(sex==="M"&&cc==="Pregnancy emergency")return "Pregnancy emergency cannot be chosen for a male patient.";if(sex==="F"&&cc==="Scrotal swelling or pain")return "Scrotal swelling or pain cannot be chosen for a female patient.";return ""}
function hoRisk(o){
  var b=[],w=[],txt=[];
  ["tag","dx","fdx","meds","pl","pi","fht","notes","note","ccOther","lp"].forEach(function(k){if(o[k])txt.push(String(o[k]))});
  (o.ddx||[]).concat(o.plan||[]).forEach(function(x){txt.push(String(x))});
  (o.fu||[]).forEach(function(f){txt.push(String(f.t))});(o.tasks||[]).forEach(function(t){txt.push(String(t.t))});(o.rd||[]).forEach(function(r){txt.push(String(r.t))});
  var all=txt.join(" \n ");
  if(/\d[\d\s-]{5,}\d/.test(all)&&/\d{5,}/.test(all.replace(/[\s,.-]/g,"")))b.push("A long number was found. It could be a file, ID or phone number.");
  if(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/i.test(all))w.push("An email address was found.");
  if(/\b(mr|mrs|ms|miss|dr|prof)\.?\s+[A-Za-z]/i.test(all))w.push("A title followed by a name was found (for example Mr or Dr).");
  return {block:b,warn:w};
}
function b64u(b){var s="";for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function unb64u(t){t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";var s=atob(t),b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b}
function hoEncode(o){
  var bytes=new TextEncoder().encode(JSON.stringify(o));
  if(window.CompressionStream){
    var st=new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    return new Response(st).arrayBuffer().then(function(buf){return "z"+b64u(new Uint8Array(buf))});
  }
  return Promise.resolve("j"+b64u(bytes));
}
function hoDecode(t){
  var k=t.charAt(0),b=unb64u(t.slice(1));
  if(k==="z"){var st=new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"));return new Response(st).arrayBuffer().then(function(buf){return JSON.parse(new TextDecoder().decode(buf))})}
  if(k==="j")return Promise.resolve(JSON.parse(new TextDecoder().decode(b)));
  return Promise.reject(new Error("format"));
}
function hoClean(o){
  if(!o||o.app!=="wardlog-handover")return null;
  var c={};
  ["age","sex","setting","cc","ccOther","dn","du","fh","ru","dx","fdx","meds","fht","tag","outcome","au","ar"].forEach(function(k){if(typeof o[k]==="string"||typeof o[k]==="number")c[k]=String(o[k]).slice(0,200)});
  if(c.au!==undefined||c.ar!==undefined){var arn=parseFloat(c.ar);if((c.au!=="Days"&&c.au!=="Months")||!(arn>=0)){delete c.au;delete c.ar}else c.age=String(Math.round(arn/(c.au==="Days"?365:12)*10000)/10000)}
  ["pl","pi","notes","note","lp"].forEach(function(k){if(typeof o[k]==="string")c[k]=o[k].slice(0,1500)});
  ["hs","pm","ps","pcs","v","qa"].forEach(function(k){if(o[k]&&typeof o[k]==="object"&&!Array.isArray(o[k]))c[k]=JSON.parse(JSON.stringify(o[k]))});
  var cu={};
  ["cuh","cux"].forEach(function(k){if(o[k]&&typeof o[k]==="object"&&!Array.isArray(o[k]))Object.assign(cu,JSON.parse(JSON.stringify(o[k])))});
  if(o.cur&&typeof o.cur==="object"&&!Array.isArray(o.cur))cu.R=JSON.parse(JSON.stringify(o.cur));
  if(Object.keys(cu).length)c.cu=cu;
  ["chk","plan","ddx","pdone"].forEach(function(k){if(Array.isArray(o[k]))c[k]=o[k].slice(0,60).map(function(x){return String(x).slice(0,120)})});
  if(Array.isArray(o.fu))c.fu=o.fu.slice(0,60).filter(function(f){return f&&typeof f.t==="string"}).map(function(f){return {d:/^\d{4}-\d{2}-\d{2}$/.test(f.d)?f.d:today(),t:f.t.slice(0,300)}});
  if(Array.isArray(o.tasks))c.tasks=o.tasks.slice(0,60).filter(function(t){return t&&typeof t.t==="string"}).map(function(t){return {t:t.t.slice(0,120),due:/^\d{4}-\d{2}-\d{2}$/.test(t.due)?t.due:today(),done:!!t.done}});
  if(Array.isArray(o.rd))c.rd=o.rd.slice(0,60).filter(function(r){return r&&typeof r.t==="string"}).map(function(r){var o2={t:r.t.slice(0,300),done:!!r.done};if((r.lib==="u"||r.lib==="g")&&r.id!==undefined&&r.id!==null&&String(r.id).length<40){o2.lib=r.lib;o2.id=String(r.id).slice(0,40)}return o2});
  if(typeof o.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(o.date))c.date=o.date;
  if(o.status==="Open"||o.status==="Closed")c.status=o.status;
  c.vn=!!o.vn;
  if(typeof o.cid==="string"&&o.cid.length<80)c.cid=o.cid;
  c.inc=Array.isArray(o.inc)?o.inc.slice(0,20).map(function(x){return String(x).slice(0,60)}):[];
  if(c.sex&&c.sex!=="M"&&c.sex!=="F")delete c.sex;
  if(c.setting&&SETTINGS.indexOf(c.setting)<0)delete c.setting;
  if(c.outcome&&OUTCOMES.indexOf(c.outcome)<0)delete c.outcome;
  if(c.cc&&COMPLAINTS.indexOf(c.cc)<0&&c.cc!=="Other"){c.ccOther=c.cc;c.cc="Other"}
  return c;
}
function hoBase(){return location.href.split("#")[0]}
function hoSheet(html){
  var sh=document.getElementById("hosheet");
  if(!sh){sh=document.createElement("div");sh.id="hosheet";sh.className="sheet hide";sh.style.zIndex=40;document.body.appendChild(sh)}
  sh.innerHTML=html;sh.classList.remove("hide");sh.scrollTop=0;document.body.style.overflow="hidden";
  var _fb=document.getElementById("fab");if(_fb)_fb.classList.add("fabsup");
  return sh;
}
function hoClose(){var sh=document.getElementById("hosheet");if(sh)sh.classList.add("hide");document.body.style.overflow="";var _fb=document.getElementById("fab");if(_fb)_fb.classList.remove("fabsup")}
function hoHas(g){
  var c=draft;
  switch(g){
    case "tag":return !!c.tag;case "date":return !!c.date;case "basics":return !!(c.age||c.sex||c.setting);
    case "cc":return !!c.cc;case "hist":return !!(Object.keys(hoPick(c.qa,hoHistKey)).length||Object.keys(c.hs||{}).length||Object.keys(c.pm||{}).length||Object.keys(c.ps||{}).length||c.meds||c.fh);
    case "labs":return !!(c.pl||c.pi);case "vit":return Object.keys(c.v||{}).length>0||!!c.vn;
    case "exam":return Object.keys(hoPick(c.qa,hoExamKey)).length>0||Object.keys(hoPick(c.cu,function(k){return /^X/.test(k)})).length>0;
    case "red":return (c.chk||[]).length>0||Object.keys((c.cu||{}).R||{}).length>0;
    case "dx":return !!(c.dx||c.fdx||(c.ddx||[]).some(Boolean));case "plan":return (c.plan||[]).length>0;
    case "fu":return (c.fu||[]).length>0;case "tasks":return (c.tasks||[]).length>0;case "lp":return !!(c.lp||(c.rd||[]).length);case "notes":return !!c.notes;
  }
  return false;
}
function hoShareUI(){
  hoSheet('<div class="sheethead"><b>Hand over this case</b><button class="btn mini" data-xact="hoclose">Close</button></div><div class="sheetbody">'+
   '<div class="card"><h2>Choose what to share</h2><p class="hint" style="margin:0 0 6px">Untick what you do not want to send.</p>'+
   HO_GROUPS.map(function(g){var has=hoHas(g[0]);return '<label class="small" style="display:flex;gap:8px;align-items:center;margin:8px 0;'+(has?"":"opacity:.55")+'"><input type="checkbox" class="ho-g" data-g="'+g[0]+'" style="width:auto;accent-color:#0F766E"'+(has&&g[0]!=="tasks"?" checked":"")+'> '+esc(g[1])+(has?"":' <span class="muted">(empty)</span>')+'</label>'}).join("")+
   '<label style="margin-top:12px">Handover note (what to watch, what is pending)</label><textarea id="ho-note" maxlength="500" placeholder="Optional"></textarea>'+
   '<p class="hint">Your role, supervision, notes, learning points and logbook details are never included.</p><p class="hint">The link holds the case as it is now. Make a new link after edits.</p><p class="hint">No patient names, phone numbers or file numbers in the case. The app warns if text looks like one.</p></div>'+
   '<div class="card"><button class="btn" data-xact="hocreate" style="width:100%">Create link</button><div id="ho-out" style="margin-top:12px"></div>'+
   '<p class="hint">The case is inside the link. Anyone with the link can read it. Share it only with the colleague taking over.</p></div></div>');
}
function hoCreate(){
  var sel={};document.querySelectorAll(".ho-g").forEach(function(x){sel[x.dataset.g]=x.checked});
  var o=hoBuild(draft,sel,($("#ho-note").value||"").trim()),risk=hoRisk(o),out=$("#ho-out");
  if(risk.block.length){out.innerHTML='<div class="warn" style="margin-bottom:10px"><b>Cannot create the link yet</b><br>'+risk.block.map(esc).join("<br>")+'<br>Remove it, then create the link again.</div>';return}
  var warn=risk.warn;
  hoEncode(o).then(function(code){
    var url=hoBase()+"#h="+code,qrOK=url.length<=1800,svg="";
    if(qrOK){try{var q=qrcode(0,"L");q.addData(url);q.make();svg=q.createSvgTag(4,2)}catch(e){qrOK=false}}
    window._hoUrl=url;
    out.innerHTML=(warn.length?'<div class="warn" style="margin-bottom:10px"><b>Check before sharing</b><br>'+warn.map(esc).join("<br>")+'<br>Remove it, then create the link again.</div>':"")+
     '<label>Link ('+url.length+' characters)</label><textarea readonly id="ho-url" style="min-height:70px;font-size:12px">'+esc(url)+'</textarea>'+
     '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="btn mini" data-xact="hocopy">Copy link</button>'+(navigator.share?'<button class="btn s mini" data-xact="hoshare">Share...</button>':"")+'</div>'+
     (qrOK?'<div style="margin-top:12px;text-align:center"><div id="ho-qr" style="background:#fff;display:inline-block;padding:8px;border-radius:10px;width:min(300px,100%)">'+svg+'</div><p class="hint"></p></div>':'<p class="hint" style="margin-top:12px">Too large for a QR code. Send the link, or untick sections.</p>');
    var sv=out.querySelector("#ho-qr svg");if(sv){sv.removeAttribute("width");sv.removeAttribute("height");sv.style.width="100%";sv.style.height="auto"}
  });
}
function hoPreview(c){
  var tmp=Object.assign(blank(),c);delete tmp.inc;
  var txt=finalText(tmp),extra="";
  if(c.tag||c.date)extra+='<p class="small" style="margin:0 0 8px"><b>Code:</b> '+esc(c.tag||"none")+' &nbsp; <b>Date:</b> '+esc(c.date?fmtDate(c.date):"none")+'</p>';
  if((c.tasks||[]).length)extra+='<h2 style="margin-top:12px">Tasks</h2><div class="sumtext">'+c.tasks.map(function(t){return esc(t.t)+" ("+esc(fmtDate(t.due))+(t.done?", done":"")+")"}).join("<br>")+'</div>';
  if(c.lp)extra+='<h2 style="margin-top:12px">Learning point</h2><div class="sumtext">'+esc(c.lp)+'</div>';
  if((c.rd||[]).length)extra+='<h2 style="margin-top:12px">Reading list</h2><div class="sumtext">'+c.rd.map(function(r){return esc(r.t)}).join("<br>")+'</div>';
  if(c.notes)extra+='<h2 style="margin-top:12px">Notes</h2><div class="sumtext" style="white-space:pre-wrap">'+esc(c.notes)+'</div>';
  hoSheet('<div class="sheethead"><b>Case from a colleague</b><button class="btn mini" data-xact="hocancel">Cancel</button></div><div class="sheetbody">'+
   (isStandalone()?'':'<div class="card" style="background:var(--acc-soft)"><h2>Using the installed app?</h2><p class="small" style="margin:0 0 8px">To add this case: copy the link, open YourLog, Settings > Receive a handover, paste it. Or scan the QR code in the app.</p><button class="btn s mini" data-xact="hocopyraw">Copy link</button></div>')+
   '<div class="card"><h2>Included</h2><div class="chips">'+((c.inc||[]).length?c.inc.map(function(n){return '<span class="chip sm">'+esc(n)+'</span>'}).join(""):'<span class="small muted">Not stated</span>')+'</div></div>'+
   '<div class="card"><h2>Preview</h2>'+extra+'<div class="sumtext" style="white-space:pre-wrap;margin-top:'+(extra?'8':'0')+'px">'+esc(txt)+'</div>'+(c.note?'<h2 style="margin-top:12px">Handover note</h2><div class="sumtext">'+esc(c.note)+'</div>':"")+
   '<p class="hint">Nothing is saved until you press Add. Check that the text contains no patient name or number.</p></div>'+
   '<div class="card"><label>Bed / code for your list</label><input id="ho-tag" value="'+esc(c.tag||"")+'" placeholder="e.g. B12" autocomplete="off"><button class="btn" data-xact="hoadd" style="width:100%;margin-top:10px">Add to my cases</button></div></div>');
  window._hoIn=c;
}
function cfm(key,title,msg,ok,fn){
  if(window._cfok===key){window._cfok=null;return true}
  appChoice(title,msg,[ok,"Cancel"],function(i){if(i===0){window._cfok=key;try{fn()}finally{window._cfok=null}}});
  return false;
}
function appField(o,cb){
  var sh=document.getElementById("fsheet");
  if(!sh){sh=document.createElement("div");sh.id="fsheet";sh.className="sheet hide";sh.style.zIndex=60;document.body.appendChild(sh)}
  sh.innerHTML='<div class="sheethead"><b>'+esc(o.title)+'</b></div><div class="sheetbody"><div class="card">'+(o.body?'<p class="small" style="margin-top:0">'+esc(o.body)+'</p>':'')+(o.label?'<label>'+esc(o.label)+'</label>':'')+'<input type="text" id="fsin" autocomplete="off" autocapitalize="off" placeholder="'+esc(o.ph||"")+'"><p class="small" id="fserr" style="color:var(--bad);margin:6px 0 0"></p><div class="stack" style="margin-top:10px"><button class="btn" id="fsok"'+(o.need?' disabled':'')+'>'+esc(o.ok)+'</button><button class="btn s" id="fscn">Cancel</button></div></div></div>';
  sh.classList.remove("hide");document.body.style.overflow="hidden";
  var inp=sh.querySelector("#fsin"),ok=sh.querySelector("#fsok"),er=sh.querySelector("#fserr");
  function done(){sh.classList.add("hide");document.body.style.overflow=""}
  inp.oninput=function(){er.textContent="";if(o.need)ok.disabled=inp.value.trim()!==o.need};
  sh.querySelector("#fscn").onclick=done;
  ok.onclick=function(){var v=inp.value.trim();if(o.need&&v!==o.need)return;var m=o.check?o.check(v):"";if(m){er.textContent=m;return}if(!o.need&&!v){er.textContent="Type a name first.";return}done();cb(v)};
  setTimeout(function(){try{inp.focus()}catch(e){}},50);
}
function appChoice(title,msg,btns,cb){
  var sh=document.getElementById("chsheet");
  if(!sh){sh=document.createElement("div");sh.id="chsheet";sh.className="sheet hide";sh.style.zIndex=70;document.body.appendChild(sh)}
  sh.innerHTML='<div class="sheethead"><b>'+esc(title)+'</b></div><div class="sheetbody"><div class="card"><p class="small" style="margin-top:0">'+esc(msg)+'</p><div class="stack">'+btns.map(function(x,i){return '<button class="btn'+(/^(Delete|Remove|Clear)/i.test(title)?(i===0?" danger":""):(i===0?"":" s"))+'" data-ch="'+i+'">'+esc(x)+'</button>'}).join("")+'</div></div></div>';
  sh.classList.remove("hide");document.body.style.overflow="hidden";
  sh.onclick=function(e){var x=e.target.closest("[data-ch]");if(!x)return;sh.classList.add("hide");sh.onclick=null;try{document.body.style.overflow=""}catch(err){}cb(parseInt(x.dataset.ch,10))};sh.addEventListener("click",function(e){if(e.target===sh){sh.classList.add("hide");sh.onclick=null;document.body.style.overflow=""}},{once:true});
}
function hoAdd(){
  var c=window._hoIn;if(!c)return;
  var dupe=c.cid?cases.find(function(x){return x.id===c.cid}):null;
  if(dupe){appChoice("Already here","This case is already in the app.",["Keep both","Replace existing","Skip"],function(i){
    if(i===0)hoAddDo(c,"new",null);
    else if(i===1)hoAddDo(c,"replace",dupe);
    else{window._hoIn=null;hoClose();toast("Skipped")}
  });return}
  hoAddDo(c,"new",null);
}
function hoAddDo(c,mode,old){
  var n=Object.assign(blank(),c);delete n.inc;delete n.cid;
  if(c.note){n.notes=("Handover note: "+c.note+(c.notes?"\n"+c.notes:""));delete n.note}
  n.created=Date.now();n.updated=Date.now();n.date=c.date||today();n.tag=($("#ho-tag").value||"").trim().slice(0,40);n.status=c.status||"Open";n.fromHandover=true;
  n.tasks=c.tasks||[];n.fu=c.fu||[];n.rd=c.rd||[];n.ddx=(c.ddx||[]).concat(["","",""]).slice(0,3);
  try{migrateCase(n);mergeIds(n)}catch(e){}
  if(mode==="replace"&&old){
    n.id=old.id;n.created=old.created||n.created;
    ["sv","sn","rn","ln"].forEach(function(k){if(!n[k]&&old[k])n[k]=old[k]});
    if(!n.lbk&&old.lbk)n.lbk=old.lbk;
    var ix=cases.findIndex(function(x){return x.id===old.id});if(ix>-1)cases[ix]=n;else cases.push(n);
  }else{n.id=uid();cases.push(n)}
  persist();updateCount();window._hoIn=null;hoClose();
  try{history.replaceState(null,"",hoBase())}catch(e){}
  toast(mode==="replace"?"Case replaced from handover":"Case added from handover");setTab("today");
}
function hoFromText(t){
  var lm=String(t||"").match(/#l=([A-Za-z0-9_-]+)/);
  if(lm){hoDecode(lm[1]).then(function(o){var r=lbhClean(o);if(!r){toast("Not a YourLog logbook");return}lbhView(r)}).catch(function(){toast("Link damaged or incomplete")});return}
  var m=String(t||"").match(/#h=([A-Za-z0-9_-]+)/);if(!m){toast("No handover link found");return}
  hoDecode(m[1]).then(function(o){var c=hoClean(o);if(!c){toast("Not a YourLog handover");return}hoPreview(c)}).catch(function(){toast("Link damaged or incomplete")});
}
function hoCheckHash(){
  if(location.hash.indexOf("#l=")===0){window._hoRaw=location.href;hoFromText(location.hash);try{history.replaceState(null,"",hoBase())}catch(e){}}
  if(location.hash.indexOf("#h=")===0){window._hoRaw=location.href;hoFromText(location.hash);try{history.replaceState(null,"",hoBase())}catch(e){}}
}
window.addEventListener("hashchange",hoCheckHash);
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-xact]");if(!b)return;var a=b.dataset.xact;
  if(a==="share")hoShareUI();
  else if(a==="hoclose")hoClose();
  else if(a==="hocancel"){window._hoIn=null;hoClose()}
  else if(a==="hocreate")hoCreate();
  else if(a==="hocopy"){copyText(window._hoUrl||"").then(function(ok){toast(ok?"Link copied":"Copy failed")})}
  else if(a==="hoshare"){navigator.share({title:"YourLog case",url:window._hoUrl}).catch(function(){})}
  else if(a==="hoadd")hoAdd();
  else if(a==="lbhcreate")lbhCreate();
  else if(a==="lbhprint")lbhPrint();
  else if(a==="theme"||a==="fs"){var v=b.dataset.v||"";try{localStorage.setItem(a==="theme"?"wardlog.theme":"wardlog.fs",v)}catch(x){}
    if(a==="theme")document.documentElement.setAttribute("data-theme",v);else if(v)document.documentElement.setAttribute("data-fs",v);else document.documentElement.removeAttribute("data-fs");renderBk()}
  else if(a==="hopaste"){hoFromText($("#ho-paste").value)}
});

document.addEventListener("click",function(e){var g=e.target.closest&&e.target.closest("[data-tab-go]");if(g)setTab(g.dataset.tabGo)});
document.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest("[data-sf],[data-sfdel],[data-sfadd]");if(!t)return;
  if(t.dataset.sfadd){var nm=null;try{nm=window.prompt("Name this view",sfAutoName())}catch(x){nm=null}if(nm===null){nm=sfAutoName()}nm=String(nm).trim().slice(0,28)||sfAutoName();savedF.push({id:"sf"+Date.now(),name:nm,q:q,filter:filter,sortBy:sortBy,lbF:lbF});sfSave();renderCases();return}
  if(t.dataset.sfdel){savedF=savedF.filter(function(f){return f.id!==t.dataset.sfdel});sfSave();renderCases();return}
  var f=savedF.filter(function(x){return x.id===t.dataset.sf})[0];
  if(f){q=f.q||"";filter=f.filter||"All";sortBy=f.sortBy||"new";lbF=f.lbF||"";renderCases();window.scrollTo(0,0)}
});
/* ---------- In-app QR scanner (camera frames stay on the device and are never stored or sent) ---------- */
var scan={stream:null,raf:0,det:null,on:false,last:0};
function scanStop(){
  scan.on=false;cancelAnimationFrame(scan.raf);
  if(scan.stream){scan.stream.getTracks().forEach(function(t){t.stop()});scan.stream=null}
  var v=document.getElementById("scvideo");if(v)v.srcObject=null;
}
function scanClose(){scanStop();var sh=document.getElementById("scsheet");if(sh)sh.classList.add("hide");document.body.style.overflow=""}
function scanSay(t,bad){var el=document.getElementById("scmsg");if(el){el.textContent=t;el.style.color=bad?"var(--bad)":"var(--muted)"}}
function scanDecodeCanvas(cv){
  var ctx=cv.getContext("2d",{willReadFrequently:true}),img=ctx.getImageData(0,0,cv.width,cv.height);
  var r=window.jsQR&&window.jsQR(img.data,img.width,img.height,{inversionAttempts:"dontInvert"});
  return Promise.resolve(r?r.data:"");
}
function scanHandle(text){
  if(!text)return false;
  if(text.indexOf("#h=")<0&&text.indexOf("#l=")<0){scanSay("This QR code is not a YourLog handover.",true);return false}
  scanClose();hoFromText(text);return true;
}
function scanLoop(){
  if(!scan.on)return;
  var v=document.getElementById("scvideo"),cv=document.getElementById("sccanvas");
  if(v&&v.readyState>=2&&Date.now()-scan.last>120){
    scan.last=Date.now();
    var w=Math.min(720,v.videoWidth),h=Math.round(w*v.videoHeight/v.videoWidth);
    if(w>0&&h>0){
      cv.width=w;cv.height=h;cv.getContext("2d",{willReadFrequently:true}).drawImage(v,0,0,w,h);
      var p=scan.det?scan.det.detect(cv).then(function(a){return a&&a.length?a[0].rawValue:""}).catch(function(){return scanDecodeCanvas(cv)}):scanDecodeCanvas(cv);
      p.then(function(t){if(scan.on&&t&&scanHandle(t)){}}).catch(function(){});
    }
  }
  scan.raf=requestAnimationFrame(scanLoop);
}
function scanOpen(){
  var sh=document.getElementById("scsheet");
  if(!sh){sh=document.createElement("div");sh.id="scsheet";sh.className="sheet hide";document.body.appendChild(sh)}
  sh.innerHTML='<div class="sheethead"><b>Scan a handover QR</b><button class="btn mini" data-xact="scclose">Close</button></div><div class="sheetbody">'+
   '<div class="card"><div style="position:relative;background:#000;border-radius:12px;overflow:hidden;aspect-ratio:1/1"><video id="scvideo" playsinline muted autoplay style="width:100%;height:100%;object-fit:cover"></video></div><canvas id="sccanvas" class="hide"></canvas>'+
   '<p id="scmsg" class="small muted" style="margin:10px 0 0">Starting camera...</p><p class="hint">Point the camera at the QR code on your colleague\'s screen. The camera image stays on this phone. Nothing is saved or sent.</p></div>'+
   '<div class="card"><h2>No camera?</h2><button class="btn s mini" data-xact="scphoto">Choose a photo of the QR</button> <button class="btn s mini" data-xact="scpaste">Paste the link instead</button><input type="file" id="scfile" accept="image/*" class="hide"></div></div>';
  sh.classList.remove("hide");document.body.style.overflow="hidden";
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.isSecureContext){scanSay("The camera is not available here. Choose a photo of the QR or paste the link.",true);return}
  if(window.BarcodeDetector){try{scan.det=new BarcodeDetector({formats:["qr_code"]})}catch(e){scan.det=null}}
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false}).then(function(st){
    scan.stream=st;scan.on=true;var v=document.getElementById("scvideo");
    if(!v){scanStop();return}
    v.srcObject=st;v.play().catch(function(){});scanSay("Looking for a QR code...");scan.raf=requestAnimationFrame(scanLoop);
  }).catch(function(e){
    var n=e&&e.name;
    scanSay(n==="NotAllowedError"||n==="SecurityError"?"Camera permission was denied. Allow the camera for this app in your phone settings, or choose a photo of the QR or paste the link.":(n==="NotFoundError"?"No camera was found. Choose a photo of the QR or paste the link.":"The camera could not start. Choose a photo of the QR or paste the link."),true);
  });
}
function scanPhoto(file){
  if(!file)return;
  var im=new Image(),u=URL.createObjectURL(file);
  im.onload=function(){
    var cv=document.createElement("canvas"),sc=Math.min(1,1400/Math.max(im.width,im.height));
    cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);cv.getContext("2d",{willReadFrequently:true}).drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);
    scanDecodeCanvas(cv).then(function(t){if(!t)scanSay("No QR code found in that photo. Try a closer, sharper photo.",true);else scanHandle(t)});
  };
  im.onerror=function(){URL.revokeObjectURL(u);scanSay("That file could not be read as an image.",true)};
  im.src=u;
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-xact]");if(!b)return;var a=b.dataset.xact;
  if(a==="scan")scanOpen();
  else if(a==="scclose")scanClose();
  else if(a==="scphoto"){var f=document.getElementById("scfile");if(f)f.click()}
  else if(a==="scpaste"){scanClose();setTab("bk");setTimeout(function(){var t=$("#ho-paste");if(t)t.focus()},100)}
  else if(a==="hocopyraw"){copyText(window._hoRaw||"").then(function(ok){toast(ok?"Link copied. Open the app and paste it in Settings > Receive a handover":"Copy failed")})}
});
document.addEventListener("change",function(e){if(e.target&&e.target.id==="scfile"){scanPhoto(e.target.files&&e.target.files[0]);e.target.value=""}});
function isStandalone(){return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||window.navigator.standalone===true}

/* ---------- Logbook exports: print-ready page and Markdown ---------- */
function logRows(){return cases.slice().sort(function(a,b){return a.date<b.date?-1:(a.date>b.date?1:0)})}
function portfolioText(){
  var rows=logRows(),L=["Portfolio of cases","Printed "+new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})+" - "+rows.length+" case"+(rows.length===1?"":"s"),""];
  rows.forEach(function(c,i){
    L.push((i+1)+". "+fmtDate(c.date)+" "+(c.tag?"["+c.tag+"] ":"")+(ccLabel(c)||"No complaint"));
    var a=[ageShow(c),c.sex,c.setting].filter(Boolean).join(", ");if(a)L.push("   "+a);
    var dg=c.fdx||c.dx;if(dg)L.push("   Diagnosis: "+oneLine(dg));
    var rl=[c.role,c.sv&&c.role!=="Observed"?c.sv:"",c.sn?"Supervisor: "+c.sn:"",c.rn?"Place: "+c.rn:""].filter(Boolean).join(" | ");if(rl)L.push("   "+rl);
    if(c.status==="Closed"&&c.outcome)L.push("   Outcome: "+c.outcome);
    if(c.lp)L.push("   Learning point: "+oneLine(c.lp));
    L.push("");
  });
  return L.join("\n");
}
function printPortfolio(){
  var rows=logRows(),pv=document.getElementById("printview");
  if(!pv){pv=document.createElement("div");pv.id="printview";document.body.appendChild(pv)}
  var by={};rows.forEach(function(c){var k=c.role||"Role not set";by[k]=(by[k]||0)+1});
  var sm=Object.keys(by).map(function(k){return esc(k)+": "+by[k]}).join(" &middot; ");
  pv.className="pnote";
  pv.innerHTML='<h1>Portfolio of cases</h1><p class="pm">Printed '+esc(new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}))+' &middot; '+rows.length+' case'+(rows.length===1?'':'s')+(sm?'<br>'+sm:'')+'</p>'+
   rows.map(function(c,i){
     var a=[ageShow(c),c.sex,c.setting].filter(Boolean).join(", "),dg=c.fdx||c.dx||"",rl=[c.role,c.sv&&c.role!=="Observed"?c.sv:"",c.sn?"Supervisor: "+c.sn:"",c.rn?"Place: "+c.rn:""].filter(Boolean).join(" | ");
     return '<div class="pcase"><b>'+(i+1)+'. '+esc(fmtDate(c.date))+(c.tag?' ['+esc(c.tag)+']':'')+' - '+esc(ccLabel(c)||"No complaint")+'</b>'+
      (a?'<div>'+esc(a)+'</div>':'')+(dg?'<div>Diagnosis: '+esc(oneLine(dg))+'</div>':'')+(rl?'<div>'+esc(rl)+'</div>':'')+
      (c.status==="Closed"&&c.outcome?'<div>Outcome: '+esc(c.outcome)+'</div>':'')+(c.lp?'<div>Learning point: '+esc(oneLine(c.lp))+'</div>':'')+
      '<div class="psg">Supervisor sign: ____________________ &nbsp; Date: ____________</div></div>'}).join("")+
   '<p class="pm" style="margin-top:16px">Trainee signature: ____________________ &nbsp;&nbsp; Date: ____________</p>';
  document.body.classList.add("printing");
  setTimeout(function(){window.print();setTimeout(function(){document.body.classList.remove("printing");pv.className=""},500)},50);
}
function printLogbook(){
  var rows=logRows(),pv=document.getElementById("printview");
  if(!pv){pv=document.createElement("div");pv.id="printview";document.body.appendChild(pv)}
  pv.innerHTML='<h1 style="font-size:18px;margin:0 0 4px">Case logbook</h1><div style="font-size:12px;margin-bottom:10px">Printed '+esc(new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}))+' &middot; '+rows.length+' case'+(rows.length===1?"":"s")+'</div>'+
   '<table><thead><tr><th>#</th><th>Date</th><th>Code</th><th>Age / sex</th><th>Setting</th><th>Complaint</th><th>Diagnosis</th><th>Role</th><th>Supervision</th><th>Supervisor</th><th>Place</th><th>Outcome</th><th>Supervisor sign</th></tr></thead><tbody>'+
   rows.map(function(c,i){return '<tr><td>'+(i+1)+'</td><td>'+esc(c.date||"")+'</td><td>'+esc(c.tag||"")+'</td><td>'+esc((c.age||"")+(c.sex?" / "+c.sex:""))+'</td><td>'+esc(c.setting||"")+'</td><td>'+esc(ccLabel(c))+'</td><td>'+esc(c.fdx||c.dx||"")+'</td><td>'+esc(c.role||"")+'</td><td>'+esc(c.sv||"")+'</td><td>'+esc(c.sn||"")+'</td><td>'+esc(c.rn||"")+'</td><td>'+esc(c.outcome||(c.status==="Open"?"Open":""))+'</td><td class="sg"></td></tr>'}).join("")+'</tbody></table>'+
   '<div style="margin-top:18px;font-size:12px">Trainee signature: ____________________ &nbsp;&nbsp; Supervisor signature: ____________________ &nbsp;&nbsp; Date: ____________</div>';
  document.body.classList.add("printing");
  setTimeout(function(){window.print();setTimeout(function(){document.body.classList.remove("printing")},500)},50);
}
function mdLogbook(){
  var rows=logRows();
  return "# Case logbook\n\nExported "+stamp()+" - "+rows.length+" cases\n\n"+rows.map(function(c,i){
    return "## "+(i+1)+". "+(c.date||"")+" - "+caseLabel(c)+"\n\n"+finalText(c).replace(/\n/g,"\n\n")+"\n";
  }).join("\n");
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-xact]");if(!b)return;var a=b.dataset.xact;
  if(a==="printlog")printLogbook();
  else if(a==="printport")printPortfolio();
  else if(a==="copyport"){copyText(portfolioText()).then(function(ok){toast(ok?"Portfolio copied":"Copy failed")})}
  else if(a==="exportmd"){if(!cases.length){toast("No cases yet");return}download("yourlog-"+stamp()+".md",mdLogbook(),"text/markdown");toast("Text file downloaded")}
});

function updateCount(){var el=$("#ncount");var n=cases.filter(function(c){return c.status!=="Closed"}).length;el.textContent=n===1?"1 open case":(n?n+" open cases":"");el.style.display=n?"":"none"}

/* ---------- builders ---------- */
function sec(key,cls,h2,body,def){
  var o=secOpen[key]; if(o===undefined)o=(key==="tasks"&&!def); /* all sections start folded; only the patient card stays open */
  var bd=(key==="hist"||key==="red"||key==="tips"||key==="sum")?"":'<span class="bdg hide" data-bdg="'+key+'"></span>', ix=h2.indexOf('<span class="x');
  if(ix<0)h2+=bd; else h2=h2.slice(0,ix)+bd+h2.slice(ix);
  return '<details class="card '+cls+'" data-sec="'+key+'"'+(o?" open":"")+'><summary><h2>'+h2+'</h2></summary>'+body+'</details>';
}
function syncDur(){
  var r=$("#dnrange"); if(!r)return;
  var u=DURU.indexOf(draft.du)>-1?draft.du:"Days", mx=DURMAX[u], n=parseFloat(draft.dn);
  r.max=mx; r.value=isNaN(n)?0:Math.min(n,mx);
}
function seg(name,opts,val){
  return '<div class="seg" data-seg="'+name+'">'+opts.map(function(o){
    return '<button type="button" data-v="'+esc(o)+'" aria-pressed="'+(o===val)+'" class="'+(o===val?"on":"")+'">'+esc(o)+'</button>'}).join("")+'</div>';
}

/* ---------- views ---------- */
function renderAdd0(){
  var d=draft, edit=!!d.id;
  $("#v-add").innerHTML=
  '<div class="card t-pat"><h2>'+(edit?"Edit case":"New case")+'</h2>'+
    '<div class="grid2"><div><label>Bed / code</label><input data-f="tag" value="'+esc(d.tag)+'" placeholder="e.g. B12" autocomplete="off"></div>'+
    '<div><label>Date</label><input type="date" data-f="date" value="'+esc(d.date)+'"></div></div>'+
    '<div style="margin-top:10px"><label>Tags</label><input data-f="tags" value="'+esc(d.tags||"")+'" placeholder="teaching, M&amp;M, for presentation" autocomplete="off"></div>'+
    '<p class="hint">No patient names or file numbers. Use a bed number or your own code.</p>'+
    '<div class="grid2" style="margin-top:10px"><div><label>Age</label><input type="number" inputmode="decimal" step="any" min="0" max="110" data-f="agein" value="'+esc(ageField(d))+'" placeholder="'+ageUnitHint(d.au)+'"></div>'+
    '<div><label>Sex</label>'+seg("sex",["M","F"],d.sex)+'</div></div>'+'<div style="margin-top:8px"><div class="lbl" style="margin-top:0">Age unit</div>'+seg("au",["Days","Months","Years"],d.au||"Years")+'</div>'+
    '<label>Setting (where you saw the patient)</label>'+seg("setting",SETTINGS,d.setting)+
  '</div>'+
  sec("cc","t-cc","Chief complaint",
    '<input type="search" id="ccsearch" placeholder="Search all complaints" value="'+esc(ccq)+'" autocomplete="off">'+
    '<div id="ccarea" style="margin-top:8px"></div>'+
    '<div id="ccotherwrap" class="'+(d.cc==="Other"?"":"hide")+'" style="margin-top:8px"><input data-f="ccOther" value="'+esc(d.ccOther)+'" placeholder="Type the complaint" autocomplete="off"></div>'+
    durHTML()+
    '<div id="ccsel"></div>')+
  '<div id="guide"></div>'+
  '<div id="hist"></div>'+
  '<div id="pmh"></div>'+
  '<div id="psh"></div>'+
  fhHTML()+
  labsHTML()+
  imgHTML()+
  vitalsHTML()+
  '<div id="findings"></div>'+
  '<div id="redf"></div>'+
  gapsHTML()+
  sumHTML()+
  ddxHTML()+
  finalHTML()+
  sec("dx","t-dx","Diagnosis",
    '<label for="dxin">Working diagnosis (if known yet)</label><div class="fw"><input id="dxin" data-f="dx" value="'+esc(d.dx)+'" placeholder="e.g. Community-acquired pneumonia" autocomplete="off"><button type="button" class="libgo hide" data-libgo="dxin" title="Open in Library"><i class=bk></i> Read</button></div>'+
    '<div class="lbl">My part</div><p class="small mypart" style="margin:2px 0 4px">'+esc(mypartLine(d))+'</p><button type="button" class="chip" data-xact="tn">Edit in Tasks &amp; Notes</button>'+
    '<label>Status</label>'+seg("status",["Open","Closed"],d.status)+'<div id="fdxwrap" class="'+(d.status==="Closed"?"":"hide")+'"><label for="fdxin">Final diagnosis (after closing)</label><div class="fw"><input id="fdxin" data-f="fdx" value="'+esc(d.fdx)+'" placeholder="What it turned out to be" autocomplete="off"><button type="button" class="libgo hide" data-libgo="fdxin" title="Open in Library"><i class=bk></i> Read</button></div></div>')+
  '<div id="plancard">'+planHTML()+'</div>'+
  fuHTML()+
  tasksHTML()+
  lpHTML()+
  sec("nt","t-nt","Notes",'<button type="button" class="btn mini" data-calc="opencase" style="margin-bottom:8px">Add a score from a calculator</button><textarea data-f="notes" placeholder="Plan and follow-up...">'+esc(d.notes)+'</textarea>')+
  lgaHTML(d)+(edit?'<div class="card t-lga"><button class="btn d" data-act="del" style="width:100%">Delete this case</button></div>':'');
  renderCC();
  renderGuide();
  renderFindings();
  renderFU();
  renderHx("pm");
  renderHx("ps");
  renderRD();
  updSum();
  updBadges();
  var a=$("#actions");
  a.innerHTML=(edit?'<button class="btn s" data-act="cancel">Cancel</button>':'')+
    '<button class="btn" data-act="save">'+(edit?"Save changes":"Save case")+'</button>';
}

var COURSE=["Constant","Intermittent","Progressive","Regressing"];
var SEV=["Mild","Moderate","Severe"];
GUIDE["Chest pain"].Q=[
 ["Onset",["Sudden","Gradual"]],
 ["Course",COURSE],
 ["Character",["Pressure / heaviness","Sharp / pleuritic","Tearing","Burning"]],
 ["Severity",SEV],
 ["Duration",["< 20 min","> 20 min","Hours","Days"]],
 ["Radiation",["Left arm / jaw","Back","Neck","Epigastrium"],1],
 ["Worse with",["Exertion","Breathing in","Lying flat","Movement / pressing","Meals"],1],
 ["Relieved by",["Rest","Nitrates","Sitting forward","Antacids"],1],
 ["Associated",["Sweating","Nausea","Shortness of breath","Palpitations","Syncope","Cough","Fever","Leg swelling"],1],
 ["Risk factors",["Diabetes","Hypertension","Smoking","High lipids","Family history of CAD","Recent surgery / immobility","Previous DVT/PE","Cancer"],1],
 ["Typical angina check",["Retrosternal", "Brought on by exertion or emotion", "Relieved by rest or nitrate within minutes"],1],
 ["Also ask about",["Pain still going on now", "New, at rest, or more frequent", "Discomfort rather than pain (older or diabetic)", "Pain after vomiting or a procedure", "Cocaine or amphetamine use", "Aortic risk (BP, aortic surgery, trauma, pregnancy, Marfan)", "Like a previous MI", "Spreads to both arms", "Sense of doom", "Fever with weight loss and night sweats", "Pain wakes the patient, constant"],1]];
var LEGX={};
var XSECS=[["I","Inspection"],["P","Palpation"],["A","Auscultation"],["Pe","Percussion"],["S","Special tests"]];
GUIDE["Chest pain"].X={"I": ["Diaphoretic", "Pallor", "Cyanosis", "In distress / in pain", "Raised JVP", "Chest wall deformity", "Vesicular rash (zoster)", "Leg edema", "Surgical scars", "Marfan features", "Xanthelasma / corneal arcus", "Osler nodes / Janeway / splinters", "Surgical emphysema / tracheal deviation"], "P": ["Chest-wall tenderness", "Displaced apex beat", "Heave / thrill", "Weak peripheral pulses", "Cold peripheries", "Epigastric tenderness"], "A": ["Normal S1 S2", "New murmur", "Pericardial rub", "Gallop (S3 / S4)", "Muffled heart sounds", "Basal crackles", "Wheeze", "Reduced air entry", "Carotid bruit"], "Pe": ["Resonant (normal)", "Dullness (effusion / consolidation)", "Hyper-resonance (pneumothorax)"], "S": ["BP difference between arms", "Calf swelling / tenderness", "Pain reproduced by pressing / movement", "Pain worse on inspiration (pleuritic)", "Pain relieved by sitting forward", "Pulsus paradoxus", "Radio-femoral delay"]};
LEGX["Chest pain"]=["Diaphoretic","BP difference between arms","Chest-wall tenderness","New murmur","Pericardial rub","Raised JVP","Muffled heart sounds","Basal crackles","Calf swelling / tenderness"];
GUIDE["Shortness of breath"].Q=[
 ["Onset",["Sudden","Gradual"]],
 ["Course",COURSE],
 ["Duration",["Minutes","Hours","Days","Weeks"]],
 ["Occurs",["At rest","On minimal exertion","On exertion","Lying flat","At night"],1],
 ["Associated",["Cough","Sputum","Wheeze","Fever","Chest pain","Hemoptysis","Leg swelling","Calf pain","Palpitations"],1],
 ["Triggers",["Allergen","Infection","Exertion","New drug","Cold air"],1],
 ["Background",["Asthma","COPD","Heart disease","Smoking","Previous DVT/PE","Recent surgery / immobility","Cancer"],1],
 ["Exercise tolerance",["Normal","Reduced","Marked limitation (NYHA III-IV)"]],
 ["Smoking / exposure",["Current smoker","Ex-smoker","Never smoked","Occupational exposure"],1]];
GUIDE["Shortness of breath"].X={"I": ["Accessory muscle use", "Cyanosis", "Pursed-lip breathing", "Tripod position", "Cannot speak full sentences", "Barrel chest", "Clubbing", "Raised JVP", "Leg edema", "Asymmetrical chest movement"], "P": ["Tracheal deviation", "Reduced chest expansion", "Increased vocal fremitus", "Reduced vocal fremitus", "Displaced apex beat", "Subcutaneous emphysema", "Hepatomegaly"], "A": ["Wheeze", "Crackles", "Reduced air entry", "Bronchial breathing", "Stridor", "Silent chest", "Pleural rub", "Murmur / gallop"], "Pe": ["Resonant (normal)", "Dullness to percussion", "Stony dullness (effusion)", "Hyper-resonance"], "S": ["Peak flow reduced", "Calf swelling / tenderness", "Pulsus paradoxus", "Flapping tremor (CO₂ retention)", "Cannot complete sentences"]};
LEGX["Shortness of breath"]=["Accessory muscle use","Cyanosis","Stridor","Wheeze","Crackles","Reduced air entry","Dullness to percussion","Raised JVP","Leg edema","Calf swelling / tenderness"];
GUIDE["Abdominal pain"].Q=[
 ["Onset",["Sudden","Gradual"]],
 ["Course",["Constant","Colicky","Progressive","Regressing"]],
 ["Character",["Sharp","Dull","Burning","Cramping"]],
 ["Severity",SEV],
 ["Site",["Epigastric","RUQ","LUQ","Periumbilical","RLQ","LLQ","Suprapubic","Flank","Diffuse"],1],
 ["Radiation",["Back","Shoulder","Groin"],1],
 ["Worse with",["Eating","Movement","Coughing","Lying flat"],1],
 ["Relieved by",["Eating","Antacids","Vomiting","Bowel motion","Leaning forward"],1],
 ["Associated",["Nausea","Vomiting","Diarrhea","Constipation","No flatus","Fever","Jaundice","Hematemesis","Melena","Rectal bleeding","Dysuria","Weight loss"],1],
 ["Risk / background",["NSAIDs","Alcohol","Known gallstones","Previous abdominal surgery","Possible pregnancy"],1]];
GUIDE["Abdominal pain"].X={"I": ["Dehydrated", "Jaundice", "Pallor", "Distension", "Scars", "Hernia", "Visible peristalsis", "Visible mass", "Reduced movement with breathing", "Stigmata of liver disease"], "P": ["Tenderness", "Guarding", "Rigidity", "Rebound tenderness", "Palpable mass", "Hepatomegaly", "Splenomegaly", "Organomegaly", "Pulsatile mass", "Fluid thrill"], "A": ["Normal bowel sounds", "Hyperactive / tinkling bowel sounds", "Absent bowel sounds", "Abdominal bruit"], "Pe": ["Tympanic (gas)", "Shifting dullness (ascites)", "Percussion tenderness", "Loss of liver dullness", "Dull suprapubic (retention)"], "S": ["Murphy sign (gallbladder)", "Courvoisier sign (gallbladder)", "McBurney point tenderness (appendix)", "Rovsing sign (appendix)", "Psoas sign (appendix)", "Obturator sign (appendix)", "Pain on cough / hopping (peritonitis)", "Renal angle tenderness (kidney)", "Cullen / Grey Turner sign (pancreatitis)", "Carnett sign (abdominal wall)", "PR: blood / melena", "PR: mass", "PR: tenderness", "PR: empty rectum"]};
LEGX["Abdominal pain"]=["Dehydrated","Jaundice","Distension","Tenderness","Guarding","Rigidity","Rebound tenderness","Palpable mass","Organomegaly","Hernia","Absent bowel sounds","Murphy sign"];
GUIDE["RTA"].Q=[
 ["Role",["Driver","Passenger","Pedestrian","Motorcyclist"]],
 ["Mechanism",["Frontal","Side impact","Rear impact","Rollover","Pedestrian hit"]],
 ["Speed",["Low","Moderate","High"]],
 ["Time since injury",["< 1 hour","1-6 hours","> 6 hours"]],
 ["Safety",["Seatbelt worn","Helmet worn","Airbag deployed","Ejected"],1],
 ["Pain site",["Head","Neck","Chest","Abdomen","Back","Pelvis","Limbs"],1],
 ["Associated",["Loss of consciousness","Amnesia","Vomiting","Bleeding","Shortness of breath","Numbness / weakness"],1],
 ["Background",["On anticoagulant","Alcohol / drugs","Diabetes"],1]];
GUIDE["RTA"].X={"I": ["Scalp / facial injury", "Raccoon eyes / Battle sign", "Blood or CSF from nose / ears", "Open wound", "Active bleeding", "Seatbelt sign / abrasions", "Chest wall bruising / flail segment", "Abdominal distension", "Limb deformity", "Pallor"], "P": ["Cervical spine tenderness", "Thoracolumbar spine tenderness", "Chest-wall tenderness", "Surgical emphysema / crepitus", "Abdominal tenderness", "Pelvic instability", "Long bone tenderness / crepitus", "Weak or absent distal pulses"], "A": ["Absent breath sounds", "Reduced air entry", "Crackles", "Muffled heart sounds", "Absent bowel sounds"], "Pe": ["Hyper-resonance (pneumothorax)", "Dullness (hemothorax)", "Abdominal dullness (free fluid)"], "S": ["Neurological deficit", "Pupils unequal / sluggish", "FAST positive", "Pelvic spring test painful", "Log-roll: spinal step / tenderness", "Reduced rectal tone", "GCS reduced"]};
LEGX["RTA"]=["Cervical spine tenderness","Scalp / facial injury","Chest-wall tenderness","Absent breath sounds","Abdominal tenderness","Abdominal distension","Pelvic instability","Limb deformity","Open wound","Active bleeding","Neurological deficit"];
Object.keys(GUIDE).forEach(function(cc){var g=GUIDE[cc];
  XSECS.forEach(function(x){((g.X||{})[x[0]]||[]).forEach(function(t,i){IDTEXT[g.p+"X"+x[0]+i]=t})});
  (g.Q||[]).forEach(function(q,i){if(q[2])q[1].forEach(function(o,j){IDTEXT[g.p+"Q"+i+"_"+j]=o})});
});
var EXAMDEF=[/*DATA line 1084 len 30515*/];
function xg(cc){var g=GUIDE[cc];if(g&&g.X)return g;if(!cc)return null;return EXAMDEF[cc]||EXAMDEF.__generic}
Object.keys(EXAMDEF).forEach(function(k){var g=EXAMDEF[k];XSECS.forEach(function(x){(g.X[x[0]]||[]).forEach(function(t,i){IDTEXT[g.p+"X"+x[0]+i]=t})})});
function fids(cc){var g=xg(cc),o=[];if(cpIs({cc:cc}))CP2.E.forEach(function(x){o.push(cpq(x.id))});if(!g||!g.X)return o;XSECS.forEach(function(x){(g.X[x[0]]||[]).forEach(function(t,i){o.push(g.p+"X"+x[0]+i)})});return o}
/* old saved cases used one flat list (e.g. "abX3"); convert them to the new sections without losing anything */
var PLALIAS=[/*DATA line 1089 len 22660*/];
function plAlias(c){try{var m=PLALIAS[c.cc];if(!m||!Array.isArray(c.plan))return false;var ch=false,seen={},np=[];c.plan.forEach(function(l){var n=m[l]||l;if(n!==l){ch=true;if(c.pcs&&c.pcs[l]!==undefined){c.pcs[n]=c.pcs[l];delete c.pcs[l]}}if(!seen[n]){seen[n]=1;np.push(n)}else ch=true});if(ch)c.plan=np;return ch}catch(e){return false}}
function migrateCase(c){var _pa=plAlias(c);
  var g=GUIDE[c&&c.cc],ch=_pa; if(!c||!g||!g.X)return _pa;
  var leg=LEGX[c.cc]||[], qa=c.qa||{}, re=new RegExp("^"+g.p+"X(\\d+)$");
  function addCu(sec,t,st){c.cu=c.cu||{};var k="X"+sec;c.cu[k]=c.cu[k]||{};if(!c.cu[k][t])c.cu[k][t]=st}
  function place(t,st,hint){
    for(var i=0;i<XSECS.length;i++){var k=XSECS[i][0],a=g.X[k]||[];
      for(var j=0;j<a.length;j++){if(a[j]===t||a[j].indexOf(t)===0){c.qa[g.p+"X"+k+j]=st;return}}}
    addCu(hint||"S",t,st);
  }
  Object.keys(qa).forEach(function(id){
    var m=re.exec(id); if(!m)return;
    var t=leg[parseInt(m[1],10)], st=qa[id]; delete c.qa[id]; ch=true;
    if(t)place(t,st);
  });
  if(c.cu&&c.cu.X){Object.keys(c.cu.X).forEach(function(t){addCu("S",t,c.cu.X[t])});delete c.cu.X;ch=true}
  return ch;
}
var MERGED={"cq9_in_node":"cq9_pa_node","cq7_bl_pink":"cq7_bl_frothy","cq39_vi_low":"cq39_tc_low","cq13_ex_lmp":"cq13_ex_preg","cq12_ex_lmp":"cq12_ex_preg","cq4_sp_glu":"cq4_tc_glu","cq6_sp_glu":"cq6_tc_glu","cq8_pm_anx":"cq8_tr_stress","cq24_sp_brainstem":"cq24_wh_face"};function mergeIds(c){var q=c&&c.qa,ch=false;if(!q)return false;Object.keys(MERGED).forEach(function(o){if(q[o]!==undefined){var n=MERGED[o];if(!q[n])q[n]=q[o];delete q[o];ch=true}});return ch}
(function(){var any=false;cases.forEach(function(c){try{if(migrateCase(c))any=true;if(mergeIds(c))any=true}catch(e){}});if(any)persist()})();
function mids(cc){var g=GUIDE[cc],o=[];if(cpIs({cc:cc}))CP2.H.forEach(function(x){o.push(cpq(x.id))});if(!g||!g.Q)return o;g.Q.forEach(function(q,i){if(q[2])q[1].forEach(function(x,j){o.push(g.p+"Q"+i+"_"+j)})});return o}
var VITS=[["hr","HR","HR"],["sbp","SBP","SBP"],["dbp","DBP","DBP"],["rr","RR","RR"],["spo2","SpO₂ %","SpO₂"],["temp","Temp °C","Temp"],["rbs","RBS","RBS"],["gcs","GCS","GCS"]];
function vitRange(age){
  var a=parseFloat(age);
  if(isNaN(a)||a>=16)return null;
  if(a<1)return {hr:[110,160],rr:[30,a<0.0768?60:40],sl:70,sh:90,dl:47,dh:65};
  if(a<2)return {hr:[100,150],rr:[25,35],sl:80,sh:95,dl:53,dh:70};
  if(a<5)return {hr:[95,140],rr:[25,30],sl:80,sh:100,dl:53,dh:80};
  if(a<12)return {hr:[80,120],rr:[20,25],sl:90,sh:110,dl:60,dh:85};
  return {hr:[60,100],rr:[15,20],sl:100,sh:120,dl:67,dh:90};
}
function vitAbn(k,v,age,unit){
  var n=parseFloat(v); if(isNaN(n))return false;
  var r=vitRange(age);
  switch(k){
    case "hr":return r?(n<r.hr[0]||n>r.hr[1]):(n<60||n>100);
    case "sbp":return r?(n<r.sl||n>r.sh):(n<90||n>180);
    case "dbp":return r?(n<r.dl||n>r.dh):(n<50||n>=110);
    case "rr":return r?(n<r.rr[0]||n>r.rr[1]):(n<10||n>20);
    case "spo2":return n<94;
    case "temp":return n<36||n>=38;
    case "rbs":var a=parseFloat(age);var mg=unit==="mmol/L"?n*18.016:n;if(!isNaN(a)&&a<0.00046)return mg<25;if(!isNaN(a)&&a<0.0055)return mg<50;return (unit==="mmol/L"?n<4:n<72)||(unit==="mmol/L"?n>=13.9:n>=250);
    case "gcs":return n<15;
  }
  return false;
}
var PLAN=[
 ["Labs",["CBC","Kidney function & electrolytes","LFT","Troponin","CRP / ESR","Coagulation","Blood culture","Urinalysis","Glucose / HbA1c","ABG / VBG","D-dimer","Lipase","Group & crossmatch"]],
 ["Imaging & bedside",["ECG","CXR","Abdominal US","FAST","CT","Echo"]],
 ["Treatment",["IV fluids","Oxygen","Analgesia","Antibiotics","Antiemetic","PPI","Anticoagulation","Insulin","Nebulizer","Steroids","Blood transfusion"]],
 ["Disposition",["Admit","ICU","Consult / refer","Discharge"]]
];
var OUTCOMES=["Discharged","Admitted","Referred","Died","Left against advice","Unknown"];
var CPX=[/*DATA line 1143 len 2597158*/];
var CP2=null,CPC="",CPI={},CPH={},CPE={},CPG=[],CPALL={};
Object.keys(CPX).forEach(function(cc){var D=CPX[cc];CPALL[D.P]=D;
  D.H.forEach(function(x){IDTEXT[D.P+"_"+x.id]=x.label});
  D.E.forEach(function(x){IDTEXT[D.P+"_"+x.id]=x.label});
  D.RF.forEach(function(r,i){IDTEXT[D.P+"R"+i]=r.label});
  D.AUTOM={};D.AUTOL={};(D.AUTO||[]).forEach(function(a){D.AUTOM[a.id]=a;(D.AUTOL[a.id]=D.AUTOL[a.id]||[]).push(a)});D.RRSEV=(function(){var b=null,bx=null,n=0;Object.keys(D.AUTOM).forEach(function(k){var a=D.AUTOM[k];if(a.v==="rr"&&!a.any&&(a.op===">"||a.op===">=")&&typeof a.x==="number"){n++;if(bx===null||a.x>bx){bx=a.x;b=k}}});return n>1?b:null})();
});
var CPHK={},CPEK={},CPNK=[];
Object.keys(CPX).forEach(function(cc){var D=CPX[cc];D.H.forEach(function(x){CPHK[D.P+"_"+x.id]=1});D.E.forEach(function(x){CPEK[D.P+"_"+x.id]=1});(D.NUM||[]).forEach(function(n){CPNK.push(n.k)});if(D.PAIR){CPNK.push(D.PAIR.r);CPNK.push(D.PAIR.l)}});
function cpSet(cc){
  if(CPC===cc)return; var D=CPX[cc]; if(!D)return; CPC=cc; CP2=D; CPI={};CPH={};CPE={};CPG=[];
  D.H.forEach(function(x){CPI[x.id]=x;CPH[x.id]=1});
  D.E.forEach(function(x){CPI[x.id]=x;CPE[x.id]=1});
  var m={};D.PL.forEach(function(p){if(!m[p.g]){m[p.g]=[];CPG.push([p.g,m[p.g]])}m[p.g].push(p.l)});
}
function cpKey(k){var m=/^(c[pq]\d*)_(.+)$/.exec(k||"");if(!m||!CPALL[m[1]])return null;return {D:CPALL[m[1]],id:m[2]}}
var cpMore={}, cpSig={};
function cpq(id){return CP2.P+"_"+id}
function cpNum(c,k){var n=parseFloat(k==="age"?c.age:(c.v||{})[k]);return isNaN(n)?null:n}
function cpPair(){return CP2.PAIR||null}
function cpCond(c,a){
  var n;
  if(a.diff){var p=cpNum(c,a.diff[0]),q=cpNum(c,a.diff[1]);if(p===null||q===null)return false;n=p-q}
  else{n=cpNum(c,a.v);if(n===null)return false;if(a.abn)return vitAbn(a.v,n,c.age,c.ru);if(a.v==="rbs"&&c.ru!=="mmol/L")n=n/18.016}
  var _na=parseFloat(c.age);if(a.v==="rbs"&&!a.diff&&(a.op==="<"||a.op==="<=")&&a.x<=4.5&&!isNaN(_na)&&_na<0.0055)return n*18.016<(_na<0.00046?25:50);if(a.v==="rbs"&&!a.diff&&a.op==="<"&&a.x===4&&c.ru!=="mmol/L")return Math.round(n*18.016)<72;
  var kr=vitRange(c.age);
  if(kr&&(a.v==="hr"||a.v==="sbp"||a.v==="dbp"||a.v==="rr")){
    if(a.op===">"||a.op===">=")return n>(a.v==="hr"?kr.hr[1]:a.v==="sbp"?kr.sh:a.v==="dbp"?kr.dh:kr.rr[1]);
    if(a.op==="<"||a.op==="<=")return n<(a.v==="hr"?kr.hr[0]:a.v==="sbp"?kr.sl:a.v==="dbp"?kr.dl:kr.rr[0]);
  }
  if(a.op===">")return n>a.x; if(a.op==="<")return n<a.x; if(a.op===">=")return n>=a.x; if(a.op==="<=")return n<=a.x;
  return false;
}
function cpAuto(c,id){
  var L=CP2.AUTOL&&CP2.AUTOL[id];
  if(L&&L.length>1){
    var _allAge=L.every(function(a){return a.v==="age"&&!a.any&&!a.gap});
    if(_allAge){for(var _i=0;_i<L.length;_i++){if(!cpAuto1(c,id,L[_i]))return false}return true}
    return L.some(function(a){return cpAuto1(c,id,a)});
  }
  return cpAuto1(c,id,CP2.AUTOM[id]);
}
function cpAuto1(c,id,a){
  if(!a)return false;
  if(a.nokids===1&&vitRange(c.age)&&a.v!=="age")return false;
  if(a.gap){var P=cpPair();if(!P)return false;var r=cpNum(c,P.r),l=cpNum(c,P.l);return r!==null&&l!==null&&Math.abs(r-l)>P.gap}
  if(a.any)return a.any.some(function(x){return cpCond(c,x)});
  if(CP2.RRSEV===id&&a.v==="rr"&&!a.any&&(a.op===">"||a.op===">=")){var _ag=parseFloat(c.age);if(_ag>=2){var _rv=cpNum(c,"rr");if(_rv!==null)return _ag<=5?(_rv>=50):(_rv>30)}}
  return cpCond(c,a);
}
function cpArmAbsent(c){var P=cpPair();if(!P)return false;var r=cpNum(c,P.r),l=cpNum(c,P.l);return r!==null&&l!==null&&Math.abs(r-l)<=P.gap}
function cpAgeGate(c,id){try{var ag=parseFloat(c.age);if(isNaN(ag))return null;var it=(typeof CPI!=="undefined"&&CPI[id])||null;var l=String((it&&it.label)||"").trim(),m,u=function(n,w){n=+n;return /^week/i.test(w)?n/52.18:/^month/i.test(w)?n/12:n};
  if(m=/^(?:baby |child |infant )?under (\d+) (weeks?|months?|years?)/i.exec(l))return ag<u(m[1],m[2]);
  if(m=/^age under (\d+)( years)?$/i.exec(l))return ag<+m[1];
  if(m=/^age (\d+) or (more|over)$/i.exec(l))return ag>=+m[1];
  if(m=/^(?:age )?over (\d+)( years)?$/i.exec(l))return ag>=+m[1];
  if(m=/^age (\d+) or under$/i.exec(l))return ag<=+m[1];
  if(m=/^child (\d+) to (\d+) years/i.exec(l))return ag>=+m[1]&&ag<=+m[2];
  return null}catch(e){return null}}
function cpGateX(c,g){try{if(!g)return false;var sx=c.sex==="M"?"m":c.sex==="F"?"f":"";if(g.sex&&sx&&g.sex!==sx)return true;var a=parseFloat(c.age);if(!isNaN(a)){if(g.age_min!==undefined&&a<g.age_min)return true;if(g.age_max!==undefined&&a>=g.age_max)return true}return false}catch(e){return false}}
function cpGateHid(c,id){try{var x=CPI[id],g=x&&x.gate;if(!g)return false;var sx=c.sex==="M"?"m":c.sex==="F"?"f":"";if(g.sex&&sx&&g.sex!==sx)return true;var a=parseFloat(c.age);if(!isNaN(a)){if(g.age_min!==undefined&&a<g.age_min)return true;if(g.age_max!==undefined&&a>g.age_max)return true}return false}catch(e){return false}}
function cpAgeHid(c,id){if(cpGateHid(c,id))return true;try{var g=cpAgeGate(c,id);if(g!==null)return !g;var ag=parseFloat(c.age);if(isNaN(ag))return false;var L=(CP2.AUTOL&&CP2.AUTOL[id])||(CP2.AUTOM&&CP2.AUTOM[id]?[CP2.AUTOM[id]]:[]);if(!L.length)return false;
  if(L.every(function(a){return a.v==="age"&&!a.any&&!a.gap}))return !cpAuto(c,id);
  if(L.every(function(a){return a.nokids===1})&&vitRange(c.age)&&ag<16)return true;return false}catch(e){return false}}
function cpPres(c,id){if(cpAgeHid(c,id))return false;return (c.qa||{})[cpq(id)]===1||cpAuto(c,id)}
function cpAbs(c,id){if(cpGateHid(c,id))return false;return (c.qa||{})[cpq(id)]===2||(CP2.AUTOM[id]&&CP2.AUTOM[id].gap&&cpArmAbsent(c))}
function cpIs(c){if(!c||!CPX[c.cc])return false;cpSet(c.cc);return true}
function cpEval(c,w){
  if(typeof w==="string")return cpPres(c,w);
  if(w.cmp)return cpCond(c,w.cmp);
  if(w.any)return w.any.some(function(x){return cpEval(c,x)});
  if(w.all)return w.all.every(function(x){return cpEval(c,x)});
  if(w.abs)return cpAbs(c,w.abs);
  if(w.not)return !cpEval(c,w.not);
  return false;
}
function cpFlags(c){
  var chk=c.chk||[];
  return CP2.RF.map(function(r,i){
    var auto=!!(r.when&&!r.when.manual&&cpEval(c,r.when)), man=chk.indexOf(CP2.P+"R"+i)>-1, off=chk.indexOf(CP2.P+"N"+i)>-1;
    if(r.gate&&cpGateX(c,r.gate))return {i:i,label:r.label,auto:false,on:false,hid:true,tier:r.tier||'now'};
    var _hid=false;try{var _ids=cpRfIds(r.when,[]);_hid=_ids.length>0&&_ids.every(function(q){return cpGateHid(c,q)})}catch(e){}
    if(_hid)return {i:i,label:r.label,auto:false,on:false,hid:true,tier:r.tier||'now'};
    return {i:i,label:r.label,auto:auto,on:(auto&&!off)||man,tier:r.tier||'now'}; /* tierMerged */
  });
}
function cpSection(g,list){return list.filter(function(x){return x.group===g})}
function cpPeers(x){
  var L=x.group===CP2.TG?CP2.E.filter(function(y){return y.group===x.group&&y.id.slice(0,2)===x.id.slice(0,2)}):CP2.E.filter(function(y){return y.group===x.group});
  return L;
}
function cpNormalOf(x){
  if(CP2.NORMPAIR&&CP2.NORMPAIR[x.id])return CP2.NORMPAIR[x.id];
  var L=cpPeers(x).filter(function(y){return y.normal});return L.length?L[0].id:"";
}
function cpTap(id){
  var x=CPI[id]; if(!x)return;
  var qa=draft.qa, k=cpq(id), cur=qa[k]||0;
  if(cpAuto(draft,id)){toast("Set from your numbers");return}
  var all=CPH[id]?CP2.H:CP2.E;
  if(x.gn){
    var gl=CP2.H.filter(function(y){return y.group===x.group&&y.id!==id&&!y.gn&&!cpAgeHid(draft,y.id)});draft.nz=draft.nz||{};if(draft.nzb)delete draft.nzb[id];
    if(cur){(draft.nz[id]||[]).forEach(function(o){if(qa[cpq(o)]===2)delete qa[cpq(o)]});delete draft.nz[id];delete qa[k]}
    else{
      var bl=gl.filter(function(y){return qa[cpq(y.id)]===1||cpAuto(draft,y.id)})[0];
      if(bl){toast(cpAuto(draft,bl.id)?(bl.label+" is set from your numbers, so None does not apply here."):"Something here is ticked. Clear it first.");return}
      var st=[];gl.forEach(function(y){if(!qa[cpq(y.id)]){qa[cpq(y.id)]=2;st.push(y.id)}});draft.nz[id]=st;qa[k]=1}
    cpRefresh();return;
  }
  if(x.type==="single"){
    if(cur===1)delete qa[k];
    else{all.forEach(function(y){if(y.row&&y.row===x.row)delete qa[cpq(y.id)]});qa[k]=1}
  }else if(x.normal||(CP2.NORMPAIR&&Object.keys(CP2.NORMPAIR).some(function(k){return CP2.NORMPAIR[k]===id}))){
    if(cur)delete qa[k];
    else{qa[k]=1;var pk=CP2.NORMPAIR&&Object.keys(CP2.NORMPAIR).filter(function(k){return CP2.NORMPAIR[k]===id})[0];if(pk)delete qa[cpq(pk)];else cpPeers(x).forEach(function(y){if(y.id!==id)delete qa[cpq(y.id)]})}
  }else{
    var nx=(cur+1)%3;
    if(nx)qa[k]=nx;else delete qa[k];
    if(nx===1){var n=cpNormalOf(x);if(n)delete qa[cpq(n)]}
  }
  if(CPH[id]&&!x.gn){var nn=CP2.H.filter(function(y){return y.gn&&y.group===x.group&&qa[cpq(y.id)]})[0];if(nn){var nzs=(draft.nz&&draft.nz[nn.id])||[];nzs.forEach(function(o){if(o!==id&&qa[cpq(o)]===2)delete qa[cpq(o)]});if(draft.nz)delete draft.nz[nn.id];delete qa[cpq(nn.id)]}}
  if(qa[k]===1&&CP2.ONEOF)CP2.ONEOF.forEach(function(g){if(g.indexOf(id)>-1)g.forEach(function(o){if(o!==id&&qa[cpq(o)]===1)delete qa[cpq(o)]})});
  cpRefresh();
}
function cpChip(x){
  var st=(draft.qa||{})[cpq(x.id)]||0, au=cpAuto(draft,x.id), ab=cpAbs(draft,x.id)&&!au&&!!(CP2.AUTOM[x.id]&&CP2.AUTOM[x.id].gap);
  var on=st===1||au, neg=(st===2||ab)&&!au;
  return '<button type="button" class="chip sm'+((x.normal||x.gn)?" nm":"")+(on?" on":"")+(neg?" neg":"")+(au?" auto":"")+'" data-cp="'+x.id+'">'+esc(x.label)+'</button>';
}
function cpChips(items,gname,fid){
  items=items.filter(function(x){return !cpAgeHid(draft,x.id)});
  items=items.filter(function(x){return x.normal}).concat(items.filter(function(x){return !x.normal}));
  var n=items.length, rr=Math.max(1,Math.min(3,n+(fid?1:0))), c="";
  if(items.some(function(x){return x.cl})){
    var cls=items.filter(function(x){return x.cl}).map(function(x,i){return [x,i]});
    cls.sort(function(a,b){return (a[0].co-b[0].co)||(a[1]-b[1])});
    var srt=cls.map(function(a){return a[0]}),rest=items.filter(function(x){return !x.cl}),rs=rest.filter(function(x){return !(x.gn||x.normal)}).concat(rest.filter(function(x){return x.gn||x.normal}));
    var pos=0,last=null,tail=srt.concat(rs);
    tail.forEach(function(x){var k=x.cl?("c"+x.co):"z",chip=cpChip(x);if(last!==null&&k!==last){if(pos%rr!==0){for(var q=rr-pos%rr;q>0;q--){c+='<span class="sp" aria-hidden="true"></span>';pos++}}chip=chip.replace("<button ",'<button style="margin-left:6px" ')}c+=chip;pos++;last=k});
  }else c=items.map(cpChip).join("");
  if(fid)c+=cuChips(fid)+othBtn(fid),n+=1;
  return '<div class="blk" style="--r:'+Math.max(1,Math.min(3,n))+'">'+c+'</div>'+(fid?orow(fid):'');
}
function cpStrips(){document.querySelectorAll(".blk").forEach(function(s){
  var ov=s.scrollWidth>s.clientWidth+2, l=s.scrollLeft>3, r=s.scrollLeft+s.clientWidth<s.scrollWidth-3;
  s.classList.toggle("ov",ov);s.classList.toggle("fl",ov&&l);s.classList.toggle("fr",ov&&r)})}
function cpLibByName(name){
  var n=lsq(name),out=[];if(!CP2||!CP2.DX)return out;
  CP2.DX.forEach(function(d){if(lsq(d.name)===n)((CP2.LIB||{})[d.id]||[]).forEach(function(id){out.push(id)})});
  return out;
}
var UNL={"Malignant hyperthermia":401,"Achalasia":2268,"Atrial flutter":1067,"Functional dyspepsia":19,"Anaphylaxis":392,"Familial Mediterranean fever":2635,"Insulinoma":2187,"Carbon monoxide poisoning":322,"Myocarditis":4933,"Obesity":1529,"Breastfeeding":4978,"Atrial fibrillation":1025,"Glomerular disease":3041,"Cardiac tamponade":4921,"Creutzfeldt-Jakob disease":5084,"Peptic ulcer disease":25,"Anal fissure":2543,"Heart failure":3510,"Diabetes mellitus":1793,"Cluster headache":3351,"Proctalgia fugax":2590,"Scabies":4038,"Gout":1673,"Diabetic autonomic neuropathy":5285,"Endometriosis":3282,"Stroke":1089,"Basal cell carcinoma":5335,"Measles":3019,"Cyanide poisoning":299,"Rhabdomyolysis":5169,"Normal pressure hydrocephalus":5069,"Toxic megacolon":1381,"Essential tremor":4898,"Orbital cellulitis":3414,"Trigeminal neuralgia":5283,"Eclampsia":1662,"Carpal tunnel syndrome":5287,"Postherpetic neuralgia":5289,"Neuroleptic malignant syndrome":4829,"Optic neuritis":5252,"Seasonal affective disorder":1705};
function cpReadBtn(ids,name,dxid){
  var _k=dxKey(dxid),_m=(_k&&DXM[_k])||null;
  if(_m&&(_m[0].length||_m[1].length))return '<button type="button" class="btn s mini cpread" data-dxread="'+esc(_k)+'" data-dxname="'+esc(name||"")+'"><i class=bk></i> Read'+((_m[0].length+_m[1].length)>1?" ("+(_m[0].length+_m[1].length)+")":"")+'</button>';
  var ok=(ids||[]).filter(function(i){try{return (LIB||[]).some(function(t){return t.id===i&&(((t.s||[]).length)||((t.intro||[]).length))})}catch(e){return false}});
  var unid=(name&&typeof UNL!=="undefined"&&UNL[name])||0;
  if(!ok.length&&!unid)return "";
  var all=unid?ok.concat(["un:"+unid]):ok;
  return '<button type="button" class="btn s mini cpread" data-cpread="'+all.join(",")+'"><i class=bk></i> Read'+(all.length>1?" ("+all.length+")":"")+'</button>';
}
function cpPmhG(g){return (CP2.PMH||[]).indexOf(g)>-1}
function cpNumHTML(w){return (CP2.NUM||[]).filter(function(n){return n.where===w}).map(function(n){return '<div class="cpnum"><label>'+esc(n.label)+'</label><input type="'+(n.date?"date":"number")+'" inputmode="decimal" step="any" min="0" data-cpn="'+n.k+'" value="'+esc((draft.v||{})[n.k]||"")+'" placeholder="'+esc(n.ph||"")+'"></div>'}).join("")}
function cpCalcList(dxid){
  var out=[];((CP2.CALC||{})[dxid]||[]).forEach(function(e){
    if(typeof e==="string")e={id:e};
    var c=typeof calcById==="function"&&calcById(e.id); if(c&&e.id==="qsofa"){var _qa=parseFloat(draft&&draft.age);if(!isNaN(_qa)&&_qa<16)return} if(c&&!c.hold)out.push(e)});
  out.sort(function(a,b){return (b.now?1:0)-(a.now?1:0)||(a.role==="support"?1:0)-(b.role==="support"?1:0)});
  return out.slice(0,3);
}
function cpCalcBtn(dxid,name){var l=cpCalcList(dxid);if(!l.length)return "";return '<button type="button" class="btn s mini cpread" data-cpcalc="'+dxid+'" data-cpname="'+esc(name||"")+'"><i class=ca></i> Calculator'+(l.some(function(e){return e.now})?' <b class="cpnow">!</b>':'')+'</button>'}
function cpCalcPrefill(l){
  var pre={}, meta={};
  l.forEach(function(e){
    var v={},fc={};
    Object.keys(e.map||{}).forEach(function(k){
      var m=e.map[k];
      if(typeof m==="string"||m.any||m.all){ if(cpEval(draft,typeof m==="string"?m:m)){v[k]=true;fc[k]=1} }
      else if(m.num){var n=cpNum(draft,m.num);if(n!==null){v[k]=String(n);fc[k]=1}}
      else if(m.sel){Object.keys(m.sel).forEach(function(cid){if(!fc[k]&&cpPres(draft,cid)){v[k]=String(m.sel[cid]);fc[k]=1}})}
    });
    if(e.agesel){var ag=parseFloat(draft.age);if(!isNaN(ag))Object.keys(e.agesel).forEach(function(k){e.agesel[k].forEach(function(b){if(ag>=b[0]&&ag<=b[1]){v[k]=String(b[2]);fc[k]=1}})})}
    if(e.sexsel&&draft.sex)Object.keys(e.sexsel).forEach(function(k){if(e.sexsel[k][draft.sex]!==undefined){v[k]=String(e.sexsel[k][draft.sex]);fc[k]=1}});
    (e.rules||[]).forEach(function(r){
      var vars=r.need||[],ok=vars.every(function(x){return cpNum(draft,x)!==null});if(!ok)return;
      for(var q=0;q<r.rules.length;q++){if(r.rules[q].if.every(function(cn){return cpCond(draft,cn)})){v[r.k]=String(r.rules[q].val);fc[r.k]=1;return}}
      if(r.else!==undefined){v[r.k]=String(r.else);fc[r.k]=1}});
    if(m_age(e)){var a=parseFloat(draft.age);if(!isNaN(a)&&e.age){v[e.age]=String(a);fc[e.age]=1}}
    pre[e.id]=v; meta[e.id]={fc:fc,now:!!e.now,role:e.role||"first"};
  });
  return {pre:pre,meta:meta};
}
function m_age(e){return !!e.age}
function cpCalcOpen(dxid,name){
  cpIs(draft); var l=cpCalcList(dxid), P=cpCalcPrefill(l);
  calcOpen(true); CS.only=l.map(function(e){return e.id}); CS.onlyName=name||""; CS.pre=P.pre; CS.meta=P.meta; calcRefresh();
}
function cpCalcPre(id){var o=CS.pre&&CS.pre[id]||{},r={};Object.keys(o).forEach(function(k){r[k]=o[k]});return r}
function cpCalcTag(){
  var body=document.getElementById("ccbody"); if(!body||!CS.meta)return;
  if(!CS.id){body.querySelectorAll("button.calcrow").forEach(function(b){var m=CS.meta[b.dataset.id];if(!m)return;var t=[];if(m.now)t.push("Needed now");else if(m.role==="support")t.push("Supporting");else t.push("First line");var n=Object.keys(m.fc).length;if(n)t.push(n+" filled from case");var s=document.createElement("small");s.className="fct";s.textContent=t.join(" \u00b7 ");b.appendChild(s)})}
  else{var m=CS.meta[CS.id];if(!m)return;var n=0;body.querySelectorAll("[data-k]").forEach(function(el){if(m.fc[el.dataset.k]&&!el.dataset.fct&&(el.dataset.calc!=="sel"||String(CS.v[el.dataset.k])===el.dataset.p)){el.dataset.fct=1;n++;var holder=el.closest("label,button,.calsel")||el;var s=document.createElement("small");s.className="fct";s.textContent=" from case";if(holder.tagName==="LABEL"){holder.firstChild&&holder.firstChild.appendChild&&holder.firstChild.appendChild(s)}else holder.appendChild(s)}})}
}
function cpHist(){
  var el=$("#hist"); if(!el)return;
  var h='<p class="hint" style="margin:0 0 6px">Tap: yes. Tap again: no. Once more: clear.</p>';
  var hg=CP2.HG.filter(function(g){return !cpPmhG(g)&&g!==CP2.FH&&g!==CP2.PSH}),keep=hg.filter(function(g){return /^(onset|site|radiation)/i.test(g)});
  if(!keep.length)keep=hg.slice(0,1);
  var more=hg.filter(function(g){return keep.indexOf(g)<0}),qa1=draft.qa||{},ans=false,hm="";
  function hgBlock(g){var b='<div class="lbl xl">'+esc(g)+'</div>';b+=cpNumHTML("H:"+g);b+=cpChips(cpSection(g,CP2.H),g,"cpH"+CP2.HG.indexOf(g));return b}
  hg.forEach(function(g){if(keep.indexOf(g)>-1)h+=hgBlock(g);else{hm+=hgBlock(g);if(cpSection(g,CP2.H).some(function(x){return qa1[cpq(x.id)]}))ans=true}});
  if(more.length)h+='<details class="hmore" id="hmore"'+((ans||window._hmo)?' open':'')+' ontoggle="window._hmo=this.open"><summary style="font-weight:700;min-height:44px;display:flex;align-items:center">More questions ('+more.length+')</summary>'+hm+'</details>';
  el.innerHTML=sec("hist","t-hist",'History <span class="x" id="hcount"></span>',h); updG(); setTimeout(cpStrips,50); cpPmh(); cpFh();
}
function cpExam(){
  var el=$("#findings"); if(!el)return;
  var h='';
  CP2.ES.forEach(function(g){
    var items=cpSection(g,CP2.E), nm=items.filter(function(x){return x.normal&&g!=="Tests at bedside"}), rest=items;
    h+='<div class="lbl xl">'+esc(g)+'</div>';
    if(g==="Vitals"){var PR=cpPair();if(PR)h+='<div class="cpnum two"><div><label>'+esc(PR.rl)+'</label><input type="number" inputmode="decimal" data-cpn="'+PR.r+'" value="'+esc((draft.v||{})[PR.r]||"")+'"></div><div><label>'+esc(PR.ll)+'</label><input type="number" inputmode="decimal" data-cpn="'+PR.l+'" value="'+esc((draft.v||{})[PR.l]||"")+'"></div></div>';h+=cpNumHTML("V");if(CP2.VHINT)h+='<p class="hint" style="margin:0 0 6px">'+esc(CP2.VHINT)+'</p>'}
    if(g===CP2.ES[0]&&CP2.ES.indexOf("Vitals")<0)h+=cpNumHTML("V");
    if(g===CP2.TG)h+=cpNumHTML("T");
    h+=cpChips(rest,g,"XC"+CP2.ES.indexOf(g));
  });
  el.innerHTML=sec("exam","t-exam",'Examination <span class="x small muted">tap = found &middot; again = not found</span>',h);setTimeout(cpStrips,50);
}
function cpRedRender(){
  var el=$("#redf"); if(!el)return;
  var fl=cpFlags(draft), sig=fl.map(function(f){return (f.on?1:0)+""+(f.auto?1:0)}).join("")+JSON.stringify((draft.cu||{}).R||{});
  var r=$("#rcount"); if(r)r.textContent=fl.filter(function(f){return f.on}).length?("Flags "+fl.filter(function(f){return f.on}).length):"";
  if(cpSig.red===sig&&el.firstChild)return; cpSig.red=sig;
  var h='<p class="hint" style="margin:0 0 4px">Flags come from your entries. Tap to change.</p>';
  var _alsoHead=false;fl.filter(function(f){return !f.hid}).sort(function(a,b){return ((a.tier==='also'?1:0)-(b.tier==='also'?1:0))||(b.on?1:0)-(a.on?1:0)||a.i-b.i}).forEach(function(f){
    if(f.tier==='also'&&!_alsoHead){_alsoHead=true;h+='<div class="lbl xl" style="margin-top:8px">Also watch for</div>'}
    h+='<button type="button" class="gi red'+(f.tier==='also'?' also':'')+(f.on?" on":"")+'" data-cprf="'+f.i+'"><span class="bx"></span><span class="gt">'+esc(f.label)+(f.auto&&f.on?' <small class="muted">from your entries</small>':'')+'</span></button>';
  });
  Object.keys((draft.cu||{}).R||{}).forEach(function(t){
    h+='<button type="button" class="gi red on" data-cu="R" data-t="'+esc(t)+'"><span class="bx"></span><span class="gt">'+esc(t)+'</span></button>';
  });
  h+='<div class="chips" style="margin-top:8px">'+othBtn("R")+'</div>'+orow("R");
  el.innerHTML=sec("red","t-red",'Red flags <span class="x" id="rcount"></span>',h);
  var r2=$("#rcount"); var n=fl.filter(function(f){return f.on}).length; if(r2)r2.textContent=n?("Flags "+n):"";
}
function cpRedTap(i){
  var fl=cpFlags(draft)[i]; if(!fl)return;
  var chk=draft.chk=(draft.chk||[]), R=CP2.P+"R"+i, N=CP2.P+"N"+i;
  function rm(a){var j=chk.indexOf(a);if(j>-1)chk.splice(j,1)}
  if(fl.on){rm(R);if(fl.auto&&chk.indexOf(N)<0)chk.push(N)}
  else{rm(N);if(!fl.auto&&chk.indexOf(R)<0)chk.push(R)}
  cpRefresh();
}
function cpScoreAll(c){
  var fl=cpFlags(c);
  return CP2.DX.map(function(d,k){
    var s=0,m=[],a=[];
    var oc={};
    d.for.forEach(function(f){if(cpPres(c,f.id)){if((d.once||[]).indexOf(f.id)>-1){if(!oc.i||f.w>oc.w){oc.i=f.id;oc.w=f.w}}else{s+=f.w;m.push(f.id)}}});
    if(oc.i){s+=oc.w;m.push(oc.i)}
    d.against.forEach(function(f){if(cpPres(c,f.id)){s-=f.w;a.push(f.id)}});
    fl.forEach(function(f){
      if(!f.on)return;
      var man=(c.chk||[]).indexOf(CP2.P+"R"+f.i)>-1&&!f.auto;
      (CP2.RFM[f.i]||[]).forEach(function(r){
        if(r.dx!==d.id)return;
        var w=r.w;
        if(!man){var list=r.dir==="for"?d.for:d.against,cn=0;(r.ch||[]).forEach(function(cid){if(cpPres(c,cid)){var e=list.filter(function(x){return x.id===cid})[0];if(e)cn+=e.w}});w=Math.max(0,w-cn)}
        if(!w)return;
        if(r.dir==="for"){s+=w;m.push("F"+f.i)}else{s-=w;a.push("F"+f.i)}
      });
    });
    return {d:d,k:k,s:s,m:m,a:a};
  }).filter(function(x){return !(x.d.gate&&cpGateX(c,x.d.gate))});
}
function cpDissUnlikely(c){
  if(!CP2.DISS)return false;
  if(cpPres(c,"ch_tear")||cpPres(c,"cx_med")||cpPres(c,"pa_pulse")||cpPres(c,"vi_armdiff"))return false;
  var chOther=["ch_press","ch_burn","ch_sharp","ch_dull"].some(function(i){return cpPres(c,i)});
  return chOther&&cpAbs(c,"cx_med")&&cpAbs(c,"pa_pulse")&&cpAbs(c,"vi_armdiff");
}
function cpStern(c){
  if(!CP2.ST)return null;
  var ids=["si_retro","tr_exert","rl_rest"], n=ids.filter(function(i){return cpPres(c,i)}).length, nab=ids.filter(function(i){return cpAbs(c,i)}).length;
  if(!n&&nab<3)return null;
  var cat=["asymptomatic","non_anginal","atypical","typical"][n], lab={asymptomatic:"no angina symptoms",non_anginal:"non-anginal chest pain",atypical:"atypical angina",typical:"typical angina"}[cat];
  var age=parseFloat(c.age), sx=c.sex, out={n:n,cat:cat,lab:lab,pct:null,why:""};
   var _us=false;try{_us=cpFlags(c).some(function(f){return f.on&&!/ED pill use/i.test(f.label)})}catch(e){}
   var _vs=parseFloat((c.v||{}).sbp);if(!isNaN(_vs)&&_vs<100)_us=true;
   if(_us){out.why="Not shown while red flags or shock are present: this estimate does not apply to an unstable patient.";return out}
  if(isNaN(age)||!sx){out.why="Add age and sex in step 1 to see the chance of heart artery disease.";return out}
  var band=age>=30&&age<40?"30-39":age>=40&&age<50?"40-49":age>=50&&age<60?"50-59":age>=60&&age<70?"60-69":"";
  if(!band){out.why="The book table covers age 30 to 69 only.";return out}
  var t=CP2.ST[band][cat];out.pct=t[sx];out.band=band;return out;
}
function cpDxAgeEx(c,d){if(d.gate&&cpGateX(c,d.gate))return true;try{if(isNaN(parseFloat(c.age)))return false;return d.against.some(function(f){var L=(CP2.AUTOL&&CP2.AUTOL[f.id])||(CP2.AUTOM&&CP2.AUTOM[f.id]?[CP2.AUTOM[f.id]]:[]);var g=cpAgeGate(c,f.id);if(g!==null)return g;return L.length&&L.every(function(a){return a.v==="age"&&!a.any&&!a.gap})&&cpAuto(c,f.id)})}catch(e){return false}}
function cpRank(c){
  var all=cpScoreAll(c), anyFlag=cpFlags(c).some(function(f){return f.on});
  var crit0=all.filter(function(x){return x.d.critical}).every(function(x){return x.s<=0});
  var _sp=function(x){if(x.m.length>=2)return true;return x.m.some(function(i){var e=x.d.for.filter(function(y){return y.id===i})[0];return e&&e.w>=3})};
  var pool=all.filter(function(x){return x.s>0&&_sp(x)&&(!x.d.exclusion||(!anyFlag&&crit0))});
  pool.sort(function(a,b){return b.s-a.s||(b.d.critical?1:0)-(a.d.critical?1:0)||a.k-b.k});
  var top=pool.slice(0,3), cant=all.filter(function(x){return x.d.critical&&x.s>0&&top.indexOf(x)<0}).sort(function(a,b){return b.s-a.s});
  return {top:top,cant:cant,all:all};
}
var CPCOM={common:"common",occasional:"less common",rare:"rare"};
function cpDxRow(x,cant){
  var ml=x.m.slice(0,4).map(function(i){return i.charAt(0)==='F'&&CP2.RF[+i.slice(1)]?'red flag: '+CP2.RF[+i.slice(1)].label:(CPI[i]?CPI[i].label:i)}), more=x.m.length-ml.length;
  return '<div class="dxr'+(cant?" cant":"")+'"><div class="dxn"><b>'+esc(x.d.name)+'</b>'+(x.d.critical?' <span class="pill red">can\'t miss</span>':'')+(x.d.commonness?' <small class="muted">'+esc(CPCOM[x.d.commonness]||x.d.commonness)+'</small>':'')+' '+cpReadBtn((CP2.LIB||{})[x.d.id],x.d.name,x.d.id)+cpCalcBtn(x.d.id,x.d.name)+cpRxBtn(x.d.id,x.d.name,x.d.critical)+'</div><div class="small muted">Matches: '+esc(ml.join(", "))+(more>0?" +"+more+" more":"")+'</div></div>';
}
function cpDdxRender(){
  var el=$("#cpddx"); if(!el)return;
  if(!cpIs(draft)){el.innerHTML="";cpSig.ddx="";return}
  var rk=cpRank(draft), st=cpStern(draft), du=cpDissUnlikely(draft), d3=draft.ddx||["","",""];
  var sig=JSON.stringify([rk.top.map(function(x){return x.k+":"+x.s+":"+x.m.length}),rk.cant.map(function(x){return x.k+":"+x.s}),st&&[st.n,st.pct,st.why],du,d3,draft.age,draft.sex,rk.all.some(function(x){return x.s>0})]);
  if(cpSig.ddx===sig)return; cpSig.ddx=sig;
  var h='<div class="lbl xl" style="margin-top:0">Suggested from your entries</div>';
  if(!rk.top.length)h+='<div class="small muted">Diagnoses appear as you tap findings.</div>';
  else{rk.top.forEach(function(x){h+=cpDxRow(x,false)});
    h+='<div class="row" style="margin-top:8px"><button type="button" class="btn s mini" data-cpuse="1">Use these 3 as my list</button></div>'}
  if(rk.cant.length){h+='<div class="lbl xl redl">Do not miss</div>';rk.cant.forEach(function(x){h+=cpDxRow(x,true)})}
  (CP2.NOTES||[]).forEach(function(nt){if(cpEval(draft,nt.when))h+='<div class="dxnote'+(nt.ok?' ok':'')+'">'+esc(nt.text)+'</div>'});
  if(du)h+='<div class="dxnote ok">Aortic dissection is unlikely: no tearing pain, no wide mediastinum, no unequal pulses or arm BPs.</div>';
  if(st){h+='<div class="dxnote"><b>Pain pattern: '+esc(st.lab)+'</b> ('+st.n+' of 3: behind the breastbone, brought on by effort, eased by rest).'+(st.pct!==null?' About '+st.pct+'% chance of heart artery disease for this age group and sex.':' '+esc(st.why))+'</div>'}
  h+='<p class="hint">Ordered by matching findings.</p>';
  h+='<div class="lbl xl">Or pick your own three</div><div class="chips">'+CP2.DX.filter(function(x){return !cpDxAgeEx(draft,x)}).map(function(x){var i=d3.indexOf(x.name);return '<button type="button" class="chip sm'+(i>-1?" on":"")+'" data-cpdx="'+x.id+'">'+(i>-1?(i+1)+" \u00b7 ":"")+esc(x.name)+'</button>'}).join("")+'</div>';
  var rd=d3.map(function(n){var ids=cpLibByName(n);if(!ids.length)ids=libMatches(n).map(function(e){return e.id});var dxo=CP2.DX.filter(function(q){return q.name===n})[0],cb=dxo?cpCalcBtn(dxo.id,n):'';return (ids.length||cb||(dxo&&dxKey(dxo.id)))?'<span class="cprd"><span class="small">'+esc(n)+'</span> '+cpReadBtn(ids,n,dxo&&dxo.id)+cb+'</span>':''}).join("");
  if(rd)h+='<div class="lbl xl">Read about your picks</div>'+rd;
  el.innerHTML=h;
}
function cpDdxPick(name,use){
  var d=draft.ddx=(draft.ddx||["","",""]).concat(["","",""]).slice(0,3);
  if(use){for(var i=0;i<3;i++)d[i]=use[i]||""}
  else{
    var i=d.indexOf(name);
    if(i>-1)d[i]="";
    else{var e=d.indexOf("");if(e<0){toast("Three already. Remove one first.");return}d[e]=name}
  }
  document.querySelectorAll("[data-ddx]").forEach(function(inp){inp.value=draft.ddx[parseInt(inp.dataset.ddx,10)]||""});
  cpSig.ddx=""; cpRefresh(); libBtns();
}
function plStripSrc(t){return String(t||'').replace(/\[[A-Z]{1,4}(?:-[A-Z]{1,4})*(?:\s?\d[\d\s,\-\u2013]*)?(?:\s*;\s*[A-Z]{1,4}(?:-[A-Z]{1,4})*(?:\s?\d[\d\s,\-\u2013]*)?)*\]/g,' ').replace(/\s{2,}/g,' ').replace(/\s+([.,;:])/g,'$1').trim()}
function plCondNote(p){var c=(p.c||'').trim(),n=plStripSrc(p.n);if(!n)return '';if(!c)return n;var lc=c.toLowerCase(),ln=n.toLowerCase();if(ln===lc)return '';if(ln.indexOf(lc)===0)return n.slice(c.length).replace(/^[.;:,]+/,'').trim();return n}
window.ALTMAP=window.ALTMAP||[];/*ALTMAPLOADED*/window.ALTMAP=window.ALTMAP.concat([{"label":"Local control and first aid","cc":"Epistaxis","groups":[["balloon catheter","Merocel tampon"]]},{"label":"IV antibiotics for sepsis","cc":"Abdominal pain","groups":[["cefepime","piperacillin-tazobactam","a carbapenem"]]},{"label":"Cultures, lactate, then antibiotics","cc":"Fever","groups":[["cefepime","piperacillin-tazobactam","a carbapenem"]]},{"label":"Early antibiotics","cc":"Low BP","groups":[["cefepime","piperacillin-tazobactam","a carbapenem"]]},{"label":"Variceal drugs and antibiotics","cc":"Hematemesis","groups":[["ligation","sclerosis"],["electrocoagulation","laser","injection"]]},{"label":"Variceal drugs and antibiotics","cc":"Melena","groups":[["ligation","sclerosis"],["electrocoagulation","laser","injection"]]},{"label":"Antihistamine, second line","cc":"Allergic reaction","groups":[["diphenhydramine","hydroxyzine"],["50 mg IV","150 mg PO"]]},{"label":"Second antiplatelet + LMWH (NSTEMI)","cc":"Chest pain","groups":[["enoxaparin","heparin"]]},{"label":"Treat C. difficile","cc":"Diarrhea","groups":[["Vancomycin","fidaxomicin"]]}]);window.EXCLMAP=window.EXCLMAP||[];
function plExcl(pid){
  if(!pid)return false;
  if((window.EXCLMAP||[]).indexOf(pid)>-1)return true;
  var pl=null;try{pl=(typeof CP2!=='undefined'&&CP2&&CP2.PL)||null}catch(e){}
  if(!pl)return false;
  var me=pl.filter(function(q){return q.id===pid})[0];
  return !!(me&&me.pt==='choice');
}
function plAltKids(kids){return (kids||[]).filter(function(k){return k&&k.lt!=='proh'})}
function altGroupsFor(label){
  var out=[];(window.ALTMAP||[]).forEach(function(e){if(e&&e.label===label&&(!e.cc||e.cc===draft.cc))out=out.concat(e.groups||[])});
  return out;
}
var FLOW=[/*DATA line 1500 len 9306*/];
function flowHTML(rid){var f=FLOW[rid];if(!f)return "";var n=0;
 function sg(i){return esc(f.t[i])}
 function items(list){var h="";list.forEach(function(x){
  if(x.k==="step"){n++;h+='<div class="fs"><span class="fn">'+n+'</span>'+sg(x.i)+'</div>'}
  else if(x.k==="loop"){h+='<div class="fs loop"><span class="fn">&#8635;</span>'+sg(x.i)+'</div>'}
  else if(x.k==="cond"){h+='<div class="fc">'+sg(x.i)+'</div>'}
  else if(x.k==="note"){h+='<div class="fnb">'+sg(x.i)+'</div>'}
  else if(x.k==="rowref"){h+='<div class="frow">'+esc(x.label)+'</div>'}
  else if(x.k==="warn"){h+='<div class="fw">'+sg(x.i)+'</div>'}
  else if(x.k==="skip"){}
  else if(x.k==="alert"){var its=x.items||[x.i];h+='<div class="fal">'+(f.alert&&f.alert.label?'<b>'+esc(f.alert.label)+'</b>':'')+its.map(function(k){return '<span>'+sg(k)+'</span>'}).join('')+'</div>'}
 });return h}
 var h='<div class="flow">';
 f.l.forEach(function(b){
  if(b.k==="gate"){h+='<div class="fgate"><i>!</i><span>'+esc(b.i!==undefined?f.t[b.i]:f.gate)+'</span></div>'}
  else if(b.k==="lane"){h+='<div class="flane"><h4>'+esc(b.name)+'</h4>'+items(b.items)+'</div>'}
  else {h+=items([b])}
 });
 return h+'</div>'}
function flowNote(p){if(p&&FLOW[p.id])return flowHTML(p.id);return '<small class="pn pn2">'+altNoteHTML(p.l,p.n).html+'</small>'}
function altNoteHTML(label,text){
  var gs=altGroupsFor(label),sel=(draft.alt||{});
  var h=esc(text),any=false;
  gs.forEach(function(g,gi){
    if(!g||g.length<2)return;
    var parts=g.map(function(o){return esc(o)});
    /* every option must appear exactly once, none inside another; otherwise this group is not rendered */
    var ok=parts.every(function(o){return h.split(o).length===2})&&parts.every(function(o,i){return parts.every(function(q,j){return i===j||q.indexOf(o)<0})});
    if(!ok)return;
    var key=label+'||'+gi,cur=sel[key];
    parts.forEach(function(o,i){
      var cls='alt'+(cur===i?' on':(cur!==undefined&&cur!==null?' off':''));
      h=h.replace(o,'<span class="'+cls+'" role="button" tabindex="0" data-alt="'+esc(key)+'" data-ai="'+i+'" aria-pressed="'+(cur===i)+'">'+o+'</span>');
    });
    any=true;
  });
  return {html:h,any:any};
}
function altToggle(el){
  var key=el.getAttribute('data-alt'),i=parseInt(el.getAttribute('data-ai'),10);
  draft.alt=draft.alt||{};
  if(draft.alt[key]===i)delete draft.alt[key];else draft.alt[key]=i;
  document.querySelectorAll('[data-alt]').forEach(function(x){
    if(x.getAttribute('data-alt')!==key)return;
    var xi=parseInt(x.getAttribute('data-ai'),10),cur=draft.alt[key];
    x.classList.toggle('on',cur===xi);x.classList.toggle('off',cur!==undefined&&cur!==xi);
    x.setAttribute('aria-pressed',String(cur===xi));
  });
  try{queueDraft()}catch(e){}
}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('[data-alt]');if(!a)return;
  e.stopImmediatePropagation();e.preventDefault();altToggle(a);
},true);
document.addEventListener('keydown',function(e){
  if(e.key!=='Enter'&&e.key!==' ')return;
  var a=e.target.closest&&e.target.closest('[data-alt]');if(!a)return;
  e.preventDefault();altToggle(a);
});
function plRowHTML(p,hot,_pshk,PSHKX){
  var isHot=(p.dx||[]).some(function(d){return hot[d]})&&!((_pshk&&PSHKX.test(p.l))||(RXPDE()&&RXNITP.test(p.l)));
  var on=draft.plan.indexOf(p.l)>-1;
  var lead='',small='';
  if(p.c){if(p.g==='Disposition'){lead='<span class="pcx">'+esc(p.c)+' \u2192 </span>'}else{small='<small class="pc">'+esc(p.c)+'</small>'}}
  var _nt=plCondNote(p),note='';
  if(_nt&&FLOW[p.id]){note=flowHTML(p.id)}else if(_nt){var _al=altNoteHTML(p.l,_nt);note='<small class="pn">'+_al.html+(_al.any?'<small class="altnote">Tap one option in a dashed group. Tap it again to clear.</small>':'')+'</small>'}
  var cls=(p.lt==='proh'?'gip':'gi cpp')+(on?' on':'')+(isHot&&p.lt!=='proh'?' hot':'');
  var bx=(p.lt==='proh'?'<span class="pbx"></span>':'<span class="bx"></span>');
  return '<button type="button" class="'+cls+'" data-cpl="'+esc(p.l)+'" data-dxs="'+esc((p.dx||[]).join(" "))+'">'+bx+'<span class="gt">'+lead+esc(p.l)+small+(p.lt==='proh'?'':'<span class="hotdot"> \u25CF</span>')+note+'</span></button>';
}
function cpPlanHTML(){
  plAlias(draft);
  var rk=cpRank(draft), hot={};
  rk.top.concat(rk.cant).forEach(function(x){hot[x.d.id]=1});
  var fp=[];CPG.forEach(function(g){fp=fp.concat(g[1])});
  var _psbp=parseFloat((draft.v||{}).sbp),_pshk=(!isNaN(_psbp)&&_psbp<100);
  try{if(!_pshk&&typeof cpFlags==="function")_pshk=cpFlags(draft).some(function(f){return f.on&&/shock/i.test(f.label)})}catch(e){}
  var PSHKX=/GTN|glyceryl|nitrate|isosorbide|systolic BP under|beta.?block/i;
  var h='<p class="hint" style="margin:0 0 4px">Tap what you plan or ordered. A dot marks items that fit the likely diagnoses.</p><div id="nitwarn" class="small" style="color:#a3341f;margin:0 0 6px;display:none"></div><div id="pdenote" class="small" style="color:#a3341f;margin:0 0 6px;'+(RXPDE()&&CP2.PL.some(function(q){return RXNITP.test(q.l)})?'':'display:none')+'">ED pill use is ticked: avoid nitrates. Nitrate items are not marked.</div>';
  var ORDER=['Now','Tests','Treat','Disposition'];
  var groups=CPG.slice().sort(function(a,b){var ia=ORDER.indexOf(a[0]),ib=ORDER.indexOf(b[0]);return (ia<0?90+CPG.indexOf(a):ia)-(ib<0?90+CPG.indexOf(b):ib)});
  groups.forEach(function(g){
    var custom=draft.plan.filter(function(x){return fp.indexOf(x)<0&&(draft.pcs||{})[x]===g[0]});
    var rows=CP2.PL.filter(function(p){return p.g===g[0]&&!(p.gate&&cpGateX(draft,p.gate))}).sort(function(a,b){return a.p-b.p});
    var acts=rows.filter(function(p){return p.lt!=='proh'});
    var prohs=rows.filter(function(p){return p.lt==='proh'});
    h+='<div class="lbl xl">'+esc(g[0])+'</div>';
    acts.forEach(function(p){
      if(p.pt){
        var _kd=rows.filter(function(q){return q.par===p.id});
        var _on=_kd.filter(function(q){return draft.plan.indexOf(q.l)>-1});
        var _st='';
        if(_on.length){
          if(p.pt==='sequence')_st=(_on.length===_kd.length?'all done':_on.length+' of '+_kd.length);
          else _st=(p.pt==='choice'?_on[0].l:'1 of '+_kd.length);
        }
        h+='<div class="ppar" data-pid="'+esc(p.id||'')+'" data-pt="'+esc(p.pt||'')+'"><span class="ppt">'+esc(p.l)+'</span>'+(p.c?'<span class="pst">'+esc(p.c)+'</span>':'')+((p.pt==='choice'||plExcl(p.id))?'<span class="pst pchoose">Choose one</span>':'')+'<span class="pst pdone">'+esc(_st)+'</span>'+(p.n?flowNote(p):'')+'</div>';
        return}
      var cls=(p.par?'psub':'');
      h+=(cls?'<div class="psub">':'')+plRowHTML(p,hot,_pshk,PSHKX)+(cls?'</div>':'');
    });
    if(prohs.length){
      h+='<div class="pband"><div class="pbandh">Do not</div>';
      prohs.forEach(function(p){h+=plRowHTML(p,hot,_pshk,PSHKX)});
      h+='</div>';
    }
    h+='<div class="chips" style="margin-top:6px">'+custom.map(function(x){return '<button type="button" class="chip sm on" data-pl="'+esc(x)+'">'+esc(x)+'</button>'}).join("")+othBtn("plan:"+g[0])+'</div>'+orow("plan:"+g[0]);
  });
  var loose=draft.plan.filter(function(x){return fp.indexOf(x)<0&&CPG.every(function(g){return (draft.pcs||{})[x]!==g[0]})});
  if(loose.length)h+='<div class="lbl xl">Other</div><div class="chips">'+loose.map(function(x){return '<button type="button" class="chip sm on" data-pl="'+esc(x)+'">'+esc(x)+'</button>'}).join("")+'</div>';
  setTimeout(plNitApply,0);setTimeout(plWhenApply,0);setTimeout(cpHidRender,0);setTimeout(function(){try{plRollup()}catch(e){}},0);
  h+='<div id="cphid"></div>';h+='<div id="pdonebox"></div>';setTimeout(plDoneRender,0);return sec("plan","t-plan",'Plan / orders <span class="x small muted">optional</span>',h,draft.plan.length>0);
}
function cpHidRender(){
  var el=document.getElementById('cphid');if(!el||typeof draft==='undefined'||!cpIs(draft)){if(el)el.innerHTML='';return}
  var ch=[],pl=[],seen={};
  try{
    (CP2.E||[]).concat(CP2.H||[]).forEach(function(x){if(!x||seen[x.id])return;seen[x.id]=1;
      if(x.gate&&cpGateHid(draft,x.id)&&(draft.qa||{})[cpq(x.id)]===1)ch.push(x)});
    CP2.PL.forEach(function(p){if(p.gate&&cpGateX(draft,p.gate)&&(draft.plan||[]).indexOf(p.l)>-1)pl.push(p)});
  }catch(e){}
  if(!ch.length&&!pl.length){el.innerHTML='';return}
  var h='<div class="lbl xl">Hidden for this patient</div><small class="pn">Ticked earlier. These do not fit the age or sex now entered. Tap one to remove it.</small><div class="chips" style="margin-top:6px">';
  ch.forEach(function(x){h+='<button type="button" class="chip sm on" data-cp="'+esc(x.id)+'">'+esc(x.label)+'</button>'});
  pl.forEach(function(p){h+='<button type="button" class="chip sm on" data-pl="'+esc(p.l)+'">'+esc(p.l)+'</button>'});
  el.innerHTML=h+'</div>';
}
function plGateOut(c,x){try{if(typeof CP2==='undefined'||!CP2.PL)return false;for(var i=0;i<CP2.PL.length;i++){var p=CP2.PL[i];if(p.l===x&&p.gate&&cpGateX(c,p.gate))return true}}catch(e){}return false}
function plWhenCmp(n,o){if(n===null||isNaN(n))return -1;var r=1;
  Object.keys(o).forEach(function(k){var v=o[k],ok=(k==='gte'?n>=v:k==='gt'?n>v:k==='lte'?n<=v:k==='lt'?n<v:k==='eq'?n===v:true);if(!ok)r=0});return r}
function plTri(c,w,sc){
  if(typeof w==="string"){if(cpPres(c,w))return 1;if(cpAbs(c,w))return 0;return -1}
  if(w.any){var u=false;for(var i=0;i<w.any.length;i++){var r=plTri(c,w.any[i],sc);if(r===1)return 1;if(r===-1)u=true}return u?-1:0}
  if(w.all){var u2=false;for(var j=0;j<w.all.length;j++){var r2=plTri(c,w.all[j],sc);if(r2===0)return 0;if(r2===-1)u2=true}return u2?-1:1}
  if(w.not){var r3=plTri(c,w.not,sc);return r3===-1?-1:(r3===1?0:1)}
  if(w.sex){if(!c.sex)return -1;return String(c.sex).toLowerCase().charAt(0)===String(w.sex).toLowerCase()?1:0}
  if(w.age){return plWhenCmp(parseFloat(c.age),w.age)}
  if(w.tbsa){return plWhenCmp(cpNum(c,'tbsa'),w.tbsa)}
  if(w.score){return -1}
  if(w.red_flag){try{return cpFlags(c).some(function(f){return f.on})?1:-1}catch(e){return -1}}
  if(w.dx){
    var d=null;for(var k=0;k<sc.length;k++)if(sc[k].d.id===w.dx){d=sc[k];break}
    if(!d)return -1;
    if(d.s>0)return 1;
    if(c.fdx&&d.d.name&&c.fdx===d.d.name)return 1;
    var ans=false;(d.d.for||[]).concat(d.d.against||[]).forEach(function(f){if(cpPres(c,f.id)||cpAbs(c,f.id))ans=true});
    return ans?0:-1;
  }
  return -1;
}
function plWhenApply(){
  try{
  if(!draft||!cpIs(draft)||!CP2.PL)return;
  var PL=CP2.PL, F=draft.pforce||[], sc=null, n=0;
  var all=document.querySelectorAll('[data-cpl],.ppar');
  if(!all.length)return;
  all.forEach(function(el){
    var top=el.classList.contains('ppar')?el:(el.closest('.psub')||el);
    if(!top.dataset.pi){n++;top.dataset.pi=String(n)}
  });
  var byLab={},byId={};PL.forEach(function(p,i){if(!(p.l in byLab))byLab[p.l]=p;if(p.id)byId[p.id]=p});
  function units(p){
    if(p.pt){var pe=document.querySelector('.ppar[data-pid="'+p.id+'"]');if(!pe)return [];
      var u=[pe];PL.forEach(function(q){if(q.par===p.id){var b=document.querySelector('[data-cpl="'+q.l.replace(/"/g,'\\"')+'"]');if(b)u.push(b.closest('.psub')||b)}});return u}
    var b2=document.querySelector('[data-cpl="'+p.l.replace(/"/g,'\\"')+'"]');return b2?[b2.closest('.psub')||b2]:[];
  }
  var folded={};
  PL.forEach(function(p){
    if(!p.w||p.par||p.lt==='proh')return;
    var us=units(p);if(!us.length)return;
    var ticked=(draft.plan||[]).indexOf(p.l)>-1||F.indexOf(p.l)>-1;
    if(!sc)sc=cpScoreAll(draft);
    var st=ticked?1:plTri(draft,p.w,sc);
    us.forEach(function(e){e.classList.toggle('pna',st===0)});
    var main=us[0];var btn=main.matches&&main.matches('[data-cpl]')?main:main.querySelector&&main.querySelector('[data-cpl]');
    if(btn)btn.classList.toggle('pforced',F.indexOf(p.l)>-1&&st===1);
    (folded[p.g]=folded[p.g]||[]).push({p:p,us:us,fold:st===0});
  });
  Object.keys(folded).forEach(function(g){
    var hdr=null;var _pc=document.querySelector('.card.t-plan')||document;_pc.querySelectorAll('.lbl.xl').forEach(function(h){if(!hdr&&h.textContent.trim()===g)hdr=h});
    if(!hdr)return;
    var anchor=hdr.nextElementSibling;
    while(anchor&&!(anchor.classList.contains('pband')||anchor.classList.contains('chips')||anchor.classList.contains('lbl')||anchor.classList.contains('pfold')))anchor=anchor.nextElementSibling;
    var fe=(anchor&&anchor.classList.contains('pfold'))?anchor:null;
    var nfold=folded[g].filter(function(r){return r.fold}).length;
    if(nfold&&!fe){
      fe=document.createElement('div');fe.className='pfold'+((window._pfopen||{})[g]?' open':'');fe.dataset.g=g;
      fe.innerHTML='<button type="button" class="pfoldb"></button><div class="pfb"></div>';
      hdr.parentNode.insertBefore(fe,anchor||null);
      fe.querySelector('.pfoldb').addEventListener('click',function(){var o=fe.classList.toggle('open');(window._pfopen=window._pfopen||{})[g]=o});
    }
    var body=fe&&fe.querySelector('.pfb');
    folded[g].forEach(function(r){
      r.us.forEach(function(e){
        var inFold=!!(fe&&e.parentNode===body);
        if(r.fold&&!inFold){body.appendChild(e)}
        else if(!r.fold&&inFold){
          var pi=parseInt(e.dataset.pi,10),nx=hdr.nextElementSibling,tgt=null;
          while(nx&&nx!==fe&&!nx.classList.contains('pband')&&!nx.classList.contains('chips')&&!nx.classList.contains('lbl')){if(nx.dataset&&nx.dataset.pi&&parseInt(nx.dataset.pi,10)>pi){tgt=nx;break}nx=nx.nextElementSibling}
          hdr.parentNode.insertBefore(e,tgt||fe);
        }
      });
    });
    if(fe){
      var kids=[].slice.call(body.children).sort(function(a,b){return parseInt(a.dataset.pi,10)-parseInt(b.dataset.pi,10)});
      kids.forEach(function(k){body.appendChild(k)});
      var cnt=folded[g].filter(function(r){return r.fold}).length;
      if(!cnt)hdr.parentNode.removeChild(fe);
      else fe.querySelector('.pfoldb').textContent=cnt+' not applicable now';
    }
  });
  }catch(e){}
}
function plWhenForce(l){
  try{var p=(CP2.PL||[]).filter(function(q){return q.l===l})[0];if(!p||!p.w)return;
    var b=document.querySelector('[data-cpl="'+l.replace(/"/g,'\\"')+'"]');
    if(b&&b.closest('.pfb')){draft.pforce=draft.pforce||[];if(draft.pforce.indexOf(l)<0)draft.pforce.push(l)}}catch(e){}
}
function plRollup(){
  document.querySelectorAll('.ppar').forEach(function(el){
    var pid=el.getAttribute('data-pid'), typ=el.getAttribute('data-pt');
    var kids=(CP2.PL||[]).filter(function(q){return q.par===pid});
    var on=kids.filter(function(q){return (draft.plan||[]).indexOf(q.l)>-1});
    var st='';
    if(on.length){
      if(typ==='sequence')st=(on.length===kids.length?'all done':on.length+' of '+kids.length);
      else st=(typ==='choice'?on[0].l:'1 of '+kids.length);
    }
    if(typ==='choice'||plExcl(pid)){plAltKids(kids).forEach(function(k){
      var kb=document.querySelector('[data-cpl="'+k.l.replace(/"/g,'\\"')+'"]');if(!kb)return;
      var isOn=(draft.plan||[]).indexOf(k.l)>-1;kb.classList.toggle('on',isOn);
      var sb=kb.closest('.psub');if(sb)sb.classList.toggle('chooff',on.length>0&&!isOn);
    })}
    var sp=el.querySelector('.pdone');
    if(!sp){sp=document.createElement('span');sp.className='pst pdone';el.appendChild(sp)}
    sp.textContent=st;
  });
}
function cpPlanTap(l){
  var i=draft.plan.indexOf(l);
  if(i<0)plWhenForce(l);
  if(i<0&&RXNITP.test(l)){var _nbr=plNitBlocked(draft);if(_nbr){toast("Nitrates not allowed: "+_nbr);plNitApply();return}}
  if(i<0){try{var _me=CP2.PL.filter(function(q){return q.l===l})[0];if(_me&&_me.par&&_me.lt!=='proh'&&(_me.pt==='choice'||plExcl(_me.par))){CP2.PL.forEach(function(q){if(q.par===_me.par&&q.l!==l&&q.lt!=='proh'){var _j=draft.plan.indexOf(q.l);if(_j>-1){draft.plan.splice(_j,1);delete draft.pcs[q.l]}}})}}catch(e){}}
  if(i>-1){draft.plan.splice(i,1);delete draft.pcs[l]}
  else{draft.plan.push(l);var g=CP2.PL.filter(function(p){return p.l===l})[0];if(g)draft.pcs[l]=g.g}
  document.querySelectorAll('[data-cpl]').forEach(function(b){if(b.dataset.cpl===l)b.classList.toggle("on",i<0)});
  try{plRollup()}catch(e){}try{plWhenApply()}catch(e){}
  updBadges();
}
function cpPlanHot(){
  var rk=cpRank(draft), hot={};
  rk.top.concat(rk.cant).forEach(function(x){hot[x.d.id]=1});
  var _hsbp=parseFloat((draft.v||{}).sbp),_hshk=(!isNaN(_hsbp)&&_hsbp<100);
   try{if(!_hshk&&typeof cpFlags==="function")_hshk=cpFlags(draft).some(function(f){return f.on&&/shock/i.test(f.label)})}catch(e){}
   var HX=/GTN|glyceryl|nitrate|isosorbide|systolic BP under|beta.?block/i;
   plNitApply();var _pn=document.getElementById("pdenote");if(_pn)_pn.style.display=(RXPDE()&&CP2.PL.some(function(q){return RXNITP.test(q.l)}))?"":"none";
   document.querySelectorAll("[data-cpl]").forEach(function(b){var ds=(b.dataset.dxs||"").split(" ").filter(Boolean);b.classList.toggle("hot",ds.some(function(d){return hot[d]})&&!((_hshk&&HX.test(b.dataset.cpl||""))||(RXPDE()&&RXNITP.test(b.dataset.cpl||""))))});
}
function cpSyncChips(){
  document.querySelectorAll("[data-cp]").forEach(function(b){
    var id=b.dataset.cp, x=CPI[id]; if(!x)return;
    var st=(draft.qa||{})[cpq(id)]||0, au=cpAuto(draft,id), ab=!au&&!!(CP2.AUTOM[id]&&CP2.AUTOM[id].gap)&&cpArmAbsent(draft);
    b.classList.toggle("on",st===1||au); b.classList.toggle("neg",(st===2||ab)&&!au); b.classList.toggle("auto",au);
  });
}
function cpRefresh(){
  if(!cpIs(draft)){var e=$("#cpddx");if(e&&e.innerHTML)e.innerHTML="";return}
  cpSyncChips(); cpRedRender(); cpDdxRender(); cpPlanHot(); plWhenApply(); cpHidRender(); updG();
  if(typeof updBadges==="function")updBadges();
  if(typeof updSum==="function")updSum();
}
function cpGaps(c,out){
  var qa=c.qa||{};
  CP2.HG.forEach(function(g){if(/^duration/i.test(g)&&String(c.dn||"").trim())return;if(!cpSection(g,CP2.H).some(function(x){return qa[cpq(x.id)]})&&!Object.keys((c.cu||{})["cpH"+CP2.HG.indexOf(g)]||{}).length)out.q.push(g)});
  if(out.q.indexOf("Allergy")>-1&&out.q.indexOf("Drugs and allergy")>-1)out.q.splice(out.q.indexOf("Allergy"),1);
  CP2.ES.forEach(function(g){var _vv=c.v||{},_hv=(g===CP2.TG&&(CP2.NUM||[]).some(function(n){return n.where==="T"&&_vv[n.k]!==undefined&&_vv[n.k]!==""}))||(g===CP2.VG&&VITS.some(function(q){return _vv[q[0]]!==undefined&&_vv[q[0]]!==""}));if(!_hv&&!cpSection(g,CP2.E).some(function(x){return qa[cpq(x.id)]||cpAuto(c,x.id)}))out.x.push(g)});
  return out;
}
function cpPhr(c,x,key){return (key==="n"?x.phrase_neg:x.phrase_pos)||""}
function cpSumLines(c,part){
  var qa=c.qa||{}, L=[], negs=[], flat=[], tst=[];
  var list=part==="H"?CP2.H:CP2.E, groups=part==="H"?CP2.HG:CP2.ES, parts=[];
  groups.forEach(function(g){
    var pos=[];
    if(part==="H")(CP2.NUM||[]).forEach(function(n){if(n.where==="H:"+g&&n.sum){var nv=n.date?((c.v||{})[n.k]||null):cpNum(c,n.k);if(nv!==null&&nv!=="")pos.push(n.sum.replace("{}",nv))}});
    cpSection(g,list).forEach(function(x){
      if(cpPres(c,x.id)&&x.phrase_pos&&!x.hs)pos.push(x.phrase_pos);
    });
    var cuo=(c.cu||{})[(part==="H"?"cpH":"XC")+groups.indexOf(g)]||{};
    Object.keys(cuo).forEach(function(t){pos.push((cuo[t]===2?"no ":"")+lc(t))});
    if(pos.length){if(part==="E"&&/^Tests/.test(g)){tst=tst.concat(pos)}else flat=flat.concat(pos);parts.push((part==="H"?g:g)+": "+pos.join(", ")+".")}
  });
  list.forEach(function(x){if(CP2.KN.indexOf(x.id)>-1&&cpAbs(c,x.id)&&x.phrase_neg)negs.push(x.phrase_neg)});
  if(part==="E"){(CP2.NUM||[]).forEach(function(n){if((n.where==="V"||n.where==="T")&&n.sum){var raw=(c.v||{})[n.k];if(raw!==undefined&&raw!==""&&(n.date||cpNum(c,n.k)!==null))parts.unshift(n.sum.replace("{}",raw)+".")}});var PR=cpPair();if(PR){var r=cpNum(c,PR.r),l=cpNum(c,PR.l);if(r!==null&&l!==null)parts.unshift(PR.sum.replace("{r}",r).replace("{l}",l))}}
  return {parts:parts,negs:negs,flat:flat,tst:tst};
}
function cpNegP(x){var n=String(x.phrase_neg||"").trim();if(n)return n;var p=String(x.phrase_pos||"").trim();if(!p)return "";var w1=p.split(" ")[0], rest=p.slice(w1.length);
  if(/^(on|is|was|has|had|are|were)$/i.test(w1))return "not "+p;
  if(/^(radiates|worsens|spreads|relieves|eases|improves|occurs|starts|comes|triggers|wakes|lasts|settles|varies|increases|gets|changes|follows|causes|affects|responds|moves|travels)$/i.test(w1))return "does not "+(w1==="goes"?"go":w1.toLowerCase().replace(/s$/,""))+rest;
  if(/^goes$/i.test(w1))return "does not go"+rest;
  return "no "+p}
function cpJoinNeg(a){var o=[],run=[];function fl(){if(run.length){var r=run.map(function(x,i){return i?x.slice(3):x});o.push(r.length>1?r.slice(0,-1).join(", ")+" or "+r[r.length-1]:r[0]);run=[]}}
  a.forEach(function(x){if(/^no /.test(x))run.push(x);else{fl();o.push(x)}});fl();return o.join("; ")}
function cpRfIds(w,o){if(!w)return o;if(typeof w==="string"){o.push(w);return o}if(Array.isArray(w)){w.forEach(function(x){cpRfIds(x,o)});return o}["any","all","not"].forEach(function(k){if(w[k])cpRfIds(w[k],o)});return o}
function cpTiers(c){
  var t1=[],t2=[],seen={},byId={};
  CP2.H.concat(CP2.E).forEach(function(x){byId[x.id]=x});
  var names=[oneLine(c.dx||"")].concat((c.ddx||[]).map(oneLine)).filter(Boolean).map(function(s){return s.toLowerCase()});
  var cand=[];
  names.forEach(function(nm,ni){var d=(CP2.DX||[]).filter(function(x){return String(x.name||"").toLowerCase()===nm})[0];if(!d)return;
    (d.for||[]).forEach(function(f){if(f.w>=2)cand.push({id:f.id,w:f.w,r:ni})})});
  cand.sort(function(a,b){return a.r-b.r||b.w-a.w});
  cand.forEach(function(f){var x=byId[f.id];if(!x||x.hs||seen[f.id]||t1.length>=4)return;if(!cpAbs(c,f.id))return;var ph=cpNegP(x);if(!ph||/^not (new|abrupt|worsening|sudden|gradual|severe|constant|progressive|relieved|settling|improving|present|typical)$/.test(ph))return;seen[f.id]=1;t1.push({x:x,ph:ph})});
  var ids=[];(CP2.RF||[]).forEach(function(r){cpRfIds(r.when,ids)});
  ids.forEach(function(id){var x=byId[id];if(!x||x.hs||seen[id]||x.rfneg===false)return;if(!cpAbs(c,id))return;var ph=cpNegP(x);if(!ph||/^not (new|abrupt|worsening|sudden|gradual|severe|constant|progressive|relieved|settling|improving|present|typical)$/.test(ph))return;seen[id]=1;t2.push({x:x,ph:ph})});
  return {t1:t1,t2:t2};
}
function cpSumText(c,part){
  var o=cpSumLines(c,part), out=[], T=cpTiers(c), inE=function(x){return CP2.E.indexOf(x)>-1};
  if(o.parts.length)out.push((part==="H"?"History: ":"Examination and tests: ")+o.parts.join(" "));
  var n1=T.t1.filter(function(e){return (part==="E")===inE(e.x)}).map(function(e){return e.ph});
  if(n1.length)out.push((o.parts.length?"Pertinent negatives: ":"On examination: ")+cpJoinNeg(n1)+".");
  if(part==="E"&&T.t2.length){
    var _nzs={};Object.keys(c.nz||{}).forEach(function(k){(c.nz[k]||[]).forEach(function(i){_nzs[i]=1})});
    var _ind=T.t2.filter(function(e){return !_nzs[e.x.id]});
    if(_ind.length){var s=_ind.slice(0,6).map(function(e){return e.ph});out.push("Red-flag screen negative: "+s.join(", ")+(_ind.length>6?", and others":"")+".")}
    else if(Object.keys(c.nz||{}).some(function(k){return !(c.nzb||{})[k]}))out.push("No red flags reported.")}
  return out;
}

function cpPmh(){
  var el=$("#pmh"); if(!el)return;
  var h='';
  CP2.HG.filter(cpPmhG).forEach(function(g){h+='<div class="lbl xl">'+esc(g)+'</div>'+cpChips(cpSection(g,CP2.H),g,null)});
  var m=draft.pm||{}, cus=Object.keys(m).map(function(t){var st=m[t];return '<button type="button" class="chip sm'+(st===1?" on":(st===2?" neg":""))+'" data-hx="pm" data-t="'+esc(t)+'">'+esc(t)+'</button>'}).join("");
  h+='<div class="chips cpch">'+cus+othBtn("pm")+'</div>'+orow("pm");
  h+='<label style="margin-top:10px">Current drugs / allergies (free text)</label><input type="text" data-f="meds" value="'+esc(draft.meds)+'" placeholder="e.g. aspirin, warfarin; allergy to penicillin" autocomplete="off">';
  el.innerHTML=sec("pmh","t-pmh",'Past medical history, drugs and allergies <span class="x small muted">tap = yes &middot; again = no</span>',h);
  setTimeout(cpStrips,50);
}
function cpFh(){
  var el=$("#cpfh"); if(!el)return;
  if(!cpIs(draft)){el.innerHTML="";return}
  el.innerHTML=(CP2.FH?cpChips(cpSection(CP2.FH,CP2.H),CP2.FH,null):"")+'<div class="lbl xl">Anything else</div>';
}
var SECT={};Object.keys(CPX).forEach(function(cc){SECT[cc]=CPX[cc].SECT||{}});
var _coachApply=coachApply;
coachApply=function(){
  _coachApply();
  var s=SECT[draft.cc]; if(!s)return;
  [].slice.call($("#v-add").children).forEach(function(k){var key=(k.id==="pmh"||k.id==="psh")?k.id:(k.dataset&&k.dataset.sec);if(key&&s[key]===0)k.classList.add("hide")});
};

function updG(){
  var st=gstats(draft); if(!st)return;
  var a=$("#hcount"); if(a)a.textContent=st.done+" of "+st.total+" answered";
  var r=$("#rcount"); if(r)r.textContent=st.flags.length?("Flags "+st.flags.length):"";
}
function renderGuide(){
  var el=$("#guide"); if(!el)return;
  renderPlan(); cpSig.ddx=""; setTimeout(cpRefresh,0); if(!cpIs(draft)){renderHx("pm");cpFh()}
  if(cpIs(draft)){el.innerHTML="";renderHist();renderRed();return}
  var g=GUIDE[draft.cc];
  if(!g){el.innerHTML="";var h0=$("#hist");if(h0)h0.innerHTML="";var r0=$("#redf");if(r0)r0.innerHTML="";return}
  var h="";
  [["H","History: ask about"],["E","Exam: look for"],["A","Early actions"]].forEach(function(s){
    var items=g[s[0]]||[]; if(!items.length)return;
    h+='<div class="lbl">'+esc(s[1])+'</div><ul class="tl">'+items.map(function(t){return '<li>'+esc(t)+'</li>'}).join("")+'</ul>';
  });
  el.innerHTML=sec("tips","guide t-tips",'Focus tips &middot; '+esc(draft.cc)+' <span class="x small muted">read only</span>',h,false)+(g.REF?sec("ref","guide t-tips",'Book reference &middot; '+esc(draft.cc)+' <span class="x small muted">read only</span>',refHTML(g.REF),false):"");
  renderHist(); renderRed();
}

function refHTML(r){
  var h='<p class="hint" style="margin:0 0 6px">Each line has its book and page. Cites: [D] Macleod Diagnosis, [E] Macleod Examination, [S] Sewilam, [SD] Stern, [O] Oxford, [A] 33 Alarm Bells, [SB] Symptom-Based Approach, [CD] Churchill.</p>';
  var KL={common:"common",occasional:"less common",rare:"rare"};
  h+='<details class="rf"><summary>Differentials and how common</summary><div class="rfb">';
  r.dd.forEach(function(d){var k=d.k;h+='<div class="rfr"><span class="kd k-'+(k||"none")+'"></span><div><b>'+esc(d.n)+'</b>'+(k?' <small class="muted">'+esc(KL[k]||k)+'</small>':' <small class="muted">not graded</small>')+'<div class="small">'+esc(d.f)+' <span class="ct">'+esc(d.c)+(d.kc?' '+esc(d.kc):'')+'</span></div></div></div>'});
  h+='<p class="small muted" style="margin:6px 0 0">Green common, orange less common, red rare, grey not graded. Grading is from a UK book.</p></div></details>';
  h+='<details class="rf"><summary>Management by diagnosis (from the books)</summary><div class="rfb"><ul class="tl">'+r.mg.map(function(m){return '<li>'+esc(m[0])+' <span class="ct">'+esc(m[1])+'</span></li>'}).join("")+'</ul></div></details>';
  h+='<details class="rf"><summary>Checked against the app questions</summary><div class="rfb">'+r.qa.map(function(q){return '<div class="rfr"><span class="stt s-'+q[1].replace(/ /g,"")+'">'+esc(q[1])+'</span><div><b>'+esc(q[0])+'</b> <span class="ct">'+esc(q[2])+'</span>'+(q[3]?'<div class="small">'+esc(q[3])+'</div>':'')+'</div></div>'}).join("")+'</div></details>';
  h+='<details class="rf"><summary>Not found in the books (needs a source)</summary><div class="rfb"><ul class="tl">'+r.gap.map(function(t){return '<li>'+esc(t)+'</li>'}).join("")+'</ul></div></details>';
  return h;
}
function orow(fid){return '<div class="othrow hide" data-orow="'+fid+'"><input type="text" maxlength="60" data-othin="'+fid+'" placeholder="Type it, then Add" autocomplete="off"><button type="button" class="btn mini" data-othadd="'+fid+'">Add</button></div>'}
function othBtn(fid){return '<button type="button" class="chip sm oth" data-oth="'+fid+'">+ Other</button>'}
function cuChips(fid){
  var o=(draft.cu||{})[fid]||{};
  return Object.keys(o).map(function(t){var st=o[t];return '<button type="button" class="chip sm'+(st===1?" on":(st===2?" neg":""))+'" data-cu="'+fid+'" data-t="'+esc(t)+'">'+esc(t)+'</button>'}).join("");
}
function qById(fid){var g=GUIDE[draft.cc];if(!g||!g.Q)return null;for(var i=0;i<g.Q.length;i++){if(g.p+"Q"+i===fid)return g.Q[i]}return null}
function flatPlan(){var a=[];PLAN.forEach(function(s){a=a.concat(s[1])});return a}
function flagText(id){return id.indexOf("c:")===0?id.slice(2):IDTEXT[id]}
function cleanCU(cc,cu){
  var g=GUIDE[cc]||{},out={};if(!cc||!cu)return out;
  var valid=["XI","XP","XA","XPe","XS","R"];if(cpIs({cc:cc})){for(var ci=0;ci<20;ci++){valid.push("cpH"+ci);valid.push("XC"+ci)}}(g.Q||[]).forEach(function(q,i){if(q[2])valid.push(g.p+"Q"+i)});
  valid.forEach(function(fid){
    var o=cu[fid];if(!o||typeof o!=="object")return;
    Object.keys(o).forEach(function(t){
      var tt=String(t).replace(/\s+/g," ").trim().slice(0,60), st=o[t];
      if(!tt||(st!==1&&st!==2))return;
      if(fid==="R")st=1;
      (out[fid]=out[fid]||{})[tt]=st;
    });
  });
  return out;
}
function addOther(fid,inp){
  var t=((inp&&inp.value)||"").replace(/\s+/g," ").trim().slice(0,60);
  if(!t){toast("Type it first");return}
  if(fid.indexOf("plan:")===0){
    var psec=fid.slice(5);
    if(flatPlan().indexOf(t)<0)draft.pcs[t]=psec;
    if(draft.plan.indexOf(t)<0)draft.plan.push(t);
    renderPlan();return;
  }
  if(fid==="pm"||fid==="ps"){draft[fid][t]=draft[fid][t]||1;renderHx(fid);return}
  var q=qById(fid);
  if(q&&!q[2]){draft.hs[fid]=t;renderHist();return}
  draft.cu[fid]=draft.cu[fid]||{};
  if(!draft.cu[fid][t])draft.cu[fid][t]=1;
  if(fid==="R")renderRed(); else if(fid.charAt(0)==="X")renderFindings(); else renderHist();
  updG();
}
function renderPlan(){var el=$("#plancard");if(el)el.innerHTML=planHTML()}
function planHTML(){
  if(cpIs(draft))return cpPlanHTML();
  var fp=flatPlan(), secs=PLAN.map(function(x){return x[0]});
  var loose=draft.plan.filter(function(x){return fp.indexOf(x)<0&&secs.indexOf((draft.pcs||{})[x])<0});
  var h='';
  PLAN.forEach(function(sec){
    var custom=draft.plan.filter(function(x){return fp.indexOf(x)<0&&(draft.pcs||{})[x]===sec[0]});
    h+='<div class="lbl">'+esc(sec[0])+'</div><div class="chips">'+sec[1].concat(custom).map(function(x){
      return '<button type="button" class="chip sm'+(draft.plan.indexOf(x)>-1?" on":"")+'" data-pl="'+esc(x)+'">'+esc(x)+'</button>';
    }).join("")+othBtn("plan:"+sec[0])+'</div>'+orow("plan:"+sec[0]);
  });
  if(loose.length)h+='<div class="lbl">Other</div><div class="chips">'+loose.map(function(x){return '<button type="button" class="chip sm on" data-pl="'+esc(x)+'">'+esc(x)+'</button>'}).join("")+'</div>';
  h+='<div id="pdonebox"></div>';setTimeout(plDoneRender,0);return sec("plan","t-plan",'Plan / orders <span class="x small muted">optional</span>',h,draft.plan.length>0);
}
function renderHist(){
  var el=$("#hist"); if(!el)return;
  if(cpIs(draft)){cpHist();return}
  var g=GUIDE[draft.cc];
  if(!g||!g.Q){el.innerHTML="";return}
  var h='<p class="hint" style="margin:0 0 8px">Tap: present. Tap again: absent. Tap again: clear.</p>';
  g.Q.forEach(function(q,i){
    var qid=g.p+"Q"+i;
    h+='<div class="qrow"><div class="ql">'+esc(q[0])+(q[2]?' <small>multi</small>':'')+'</div><div class="chips">';
    q[1].forEach(function(o,j){
      if(q[2]){var id=qid+"_"+j, st=draft.qa[id]; h+='<button type="button" class="chip sm'+(st===1?" on":(st===2?" neg":""))+'" data-fq="'+id+'">'+esc(o)+'</button>'}
      else h+='<button type="button" class="chip sm'+(draft.hs[qid]===o?" on":"")+'" data-hs="'+qid+'" data-o="'+esc(o)+'">'+esc(o)+'</button>';
    });
    if(q[2])h+=cuChips(qid);
    else{var hv=draft.hs[qid]; if(hv&&q[1].indexOf(hv)<0)h+='<button type="button" class="chip sm on" data-hsc="'+qid+'">'+esc(hv)+'</button>'}
    h+=othBtn(qid)+'</div>'+orow(qid)+'</div>';
  });
  el.innerHTML=sec("hist","t-hist",'History <span class="x" id="hcount"></span>',h); updG();
}
function renderRed(){
  var el=$("#redf"); if(!el)return;
  if(cpIs(draft)){cpSig.red="";cpRedRender();return}
  var g=GUIDE[draft.cc];
  if(!g||!g.R){el.innerHTML="";return}
  var chk=draft.chk||[], h='<p class="hint" style="margin:0 0 4px">Tick only if present.</p>';
  g.R.forEach(function(t,i){
    var id=g.p+"R"+i;
    h+='<button type="button" class="gi red'+(chk.indexOf(id)>-1?" on":"")+'" data-gk="'+id+'"><span class="bx"></span><span class="gt">'+esc(t)+'</span></button>';
  });
  Object.keys((draft.cu||{}).R||{}).forEach(function(t){
    h+='<button type="button" class="gi red on" data-cu="R" data-t="'+esc(t)+'"><span class="bx"></span><span class="gt">'+esc(t)+'</span></button>';
  });
  h+='<div class="chips" style="margin-top:8px">'+othBtn("R")+'</div>'+orow("R");
  el.innerHTML=sec("red","t-red",'Red flags <span class="x" id="rcount"></span>',h); updG();
}
function renderFindings(){
  var el=$("#findings"); if(!el)return;
  if(cpIs(draft)){cpExam();return}
  var g=xg(draft.cc);
  if(!g||!g.X){el.innerHTML="";return}
  var h='';
  XSECS.forEach(function(x){
    var k=x[0], fid="X"+k;
    h+='<div class="lbl xl">'+esc(x[1])+'</div><div class="chips">';
    (g.X[k]||[]).forEach(function(t,i){
      var id=g.p+"X"+k+i, st=draft.qa[id];
      h+='<button type="button" class="chip sm'+(st===1?" on":(st===2?" neg":""))+'" data-fq="'+id+'">'+esc(t)+'</button>';
    });
    h+=cuChips(fid)+othBtn(fid)+'</div>'+orow(fid);
  });
  el.innerHTML=sec("exam","t-exam",'Examination <span class="x small muted">1 tap present &middot; 2 absent</span>',h);
}
function qaText(c){
  var pos=[],neg=[], g=GUIDE[c.cc];
  if(g&&g.Q)g.Q.forEach(function(q,i){var v=(c.hs||{})[g.p+"Q"+i];if(v)pos.push(q[0]+": "+v)});
  Object.keys(c.qa||{}).forEach(function(k){var t=IDTEXT[k];if(!t)return;(c.qa[k]===1?pos:neg).push(t)});
  Object.keys(c.cu||{}).forEach(function(fid){if(fid==="R")return;Object.keys(c.cu[fid]).forEach(function(t){(c.cu[fid][t]===1?pos:neg).push(t)})});
  return {pos:pos,neg:neg};
}
function gstats(c){
  if(cpIs(c)){var qa0=c.qa||{},dn=0;CP2.HG.forEach(function(g){if(cpSection(g,CP2.H).some(function(x){return qa0[cpq(x.id)]}))dn++});
    var fl=cpFlags(c).filter(function(f){return f.on}).map(function(f){return CP2.P+"R"+f.i}).concat(Object.keys((c.cu||{}).R||{}).map(function(t){return "c:"+t}));
    return {done:dn,total:CP2.HG.length,flags:fl}}
  var g=GUIDE[c.cc]; if(!g||!g.Q)return null;
  var qa=c.qa||{}, hs=c.hs||{}, chk=c.chk||[], cu=c.cu||{}, done=0;
  g.Q.forEach(function(q,i){
    var qid=g.p+"Q"+i;
    if(q[2]){if(q[1].some(function(o,j){return qa[qid+"_"+j]})||Object.keys(cu[qid]||{}).length)done++}
    else if(hs[qid])done++;
  });
  var flags=gids(c.cc).filter(function(id){return chk.indexOf(id)>-1}).concat(Object.keys(cu.R||{}).map(function(t){return "c:"+t}));
  return {done:done,total:g.Q.length,flags:flags};
}
function cleanHS(cc,hs){
  var g=GUIDE[cc],out={};if(!g||!g.Q||!hs)return out;
  g.Q.forEach(function(q,i){var id=g.p+"Q"+i,v=hs[id];if(!q[2]&&typeof v==="string"&&v.trim()&&v.length<=60)out[id]=v.trim()});
  return out;
}
var PMH=["No significant history","HTN","DM","IHD","Heart failure","AF","Rheumatic heart disease","Stroke / TIA","Asthma","COPD","Tuberculosis","CKD","Liver disease","Hepatitis B / C","Bilharziasis","Thyroid disease","Epilepsy","Anemia","Cancer","Peptic ulcer","Previous DVT/PE","Immunosuppression"];
var PSH=["No previous surgery","Appendectomy","Cholecystectomy","Hernia repair","Cesarean section","Hysterectomy","Thyroidectomy","Prostate surgery","Splenectomy","Cardiac surgery","Orthopedic surgery"];
var DURU=["Hours","Days","Weeks","Months","Years"];
var CCPH={"RTA":"a road traffic accident (RTA)","FTG (fall to ground)":"a fall to ground (FTG)","Fall from height":"a fall from height","Direct trauma (DT)":"direct trauma (DT)","Alleged assault":"alleged assault","Stab wound":"a stab wound","Gunshot wound":"a gunshot wound","Burn":"a burn","Head injury":"a head injury","Wound":"a wound","Fracture":"a fracture","Cannot bear weight":"inability to bear weight","High BP":"high blood pressure","Low BP":"low blood pressure","High sugar":"high blood sugar","Low sugar":"low blood sugar","Allergic reaction":"an allergic reaction","Snake bite":"a snake bite","Scorpion bite":"a scorpion bite"};
var FOLLOW=["RTA","FTG (fall to ground)","Fall from height","Direct trauma (DT)","Alleged assault","Stab wound","Gunshot wound","Burn","Head injury"];
function lc(s){s=String(s);return /^[A-Z]{2,}/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1)}
function durText(c){var n=String(c.dn==null?"":c.dn).trim();if(n==="")return "";var u=String(c.du||"Days").toLowerCase();if(n==="1")u=u.replace(/s$/,"");return n+" "+u}
function yn(pos,neg){var s=pos.join(", ");if(neg.length)s+=(s?"; ":"")+"no "+neg.join(", no ");return s}
function splitMap(m){var p=[],n=[];Object.keys(m||{}).forEach(function(t){(m[t]===1?p:n).push(lc(t))});return {p:p,n:n}}
function oneLine(t){var s=String(t||"").trim().replace(/[.;]?\s*\n\s*/g,". ");if(s.length>200)s=s.slice(0,199).replace(/\s+\S*$/,"")+"\u2026";return s}
function endDot(t){return /[.!?\u2026]$/.test(t)?t:t+"."}
function ageWords(c){
  var u=c.au, a=parseFloat((u==="Days"||u==="Months")?(c.ar!==undefined&&c.ar!==""?c.ar:c.age):c.age); if(isNaN(a))return "";
  var days,mo,yr;
  if(u==="Days"){days=a}else if(u==="Months"){mo=a}else{yr=a}
  if(days===undefined&&mo===undefined){ if(yr<1/12){days=Math.round(yr*365)} else if(yr<2){mo=Math.round(yr*12)} }
  var sx=c.sex==="M"?"M":c.sex==="F"?"F":"", kid=false, w, n;
  if(days!==undefined){ if(days<=0)return "A newborn baby"; if(days>=28&&days<730){mo=Math.round(days/30.44);days=undefined} }
  if(days!==undefined){n=days;w=days+"-day-old";kid=days>=28}
  else if(mo!==undefined){if(mo>=24){yr=Math.floor(mo/12)}else{n=mo;w=mo+"-month-old";kid=true}}
  if(w===undefined){yr=Math.floor(yr);n=yr;w=yr+"-year-old";kid=yr<16}
  var noun=days!==undefined&&days<28?"baby":(kid?(c.sex==="M"?"boy":c.sex==="F"?"girl":"child"):(c.sex==="M"?"man":c.sex==="F"?"woman":"patient"));
  var nn=parseInt(w,10), art=(nn===8||nn===11||nn===18||(nn>=80&&nn<=89))?"An":"A";
  return art+" "+w+" "+noun;
}
function vitDir(k,v,age,ru){
  var n=parseFloat(v); if(isNaN(n)||!vitAbn(k,v,age,ru))return "";
  var r=vitRange(age);
  if(k==="hr")return n<(r?r.hr[0]:60)?"low":"high";
  if(k==="sbp")return n<(r?r.sl:90)?"low":"high";
  if(k==="dbp")return n<(r?r.dl:50)?"low":"high";
  if(k==="rr")return n<(r?r.rr[0]:10)?"low":"high";
  if(k==="spo2")return "low";
  if(k==="temp")return n<36?"low":"fever";
  if(k==="rbs"){return (ru==="mmol/L"?n<3.9:n<70)?"low":"high"}
  if(k==="gcs")return "low";
  return "";
}
function vitSum(c){
  if(c.vn)return "all within normal limits";
  var v=c.v||{}, o=[];
  function has(k){if(v[k]===undefined||v[k]==="")return false;var _p=PLAUS[k],_n=parseFloat(v[k]);if(_p&&!isNaN(_n)&&(_n<_p[0]||_n>_p[1]))return false;return true}
  function mk(k,txt){var d=vitDir(k,v[k],c.age,c.ru);return txt+(d?" ("+d+")":"")}
  if(has("hr"))o.push(mk("hr","HR "+v.hr));
  if(has("sbp")&&has("dbp")){var _s=vitDir("sbp",v.sbp,c.age,c.ru),_d=vitDir("dbp",v.dbp,c.age,c.ru),d1=(_s&&_d&&_s===_d)?_s:[_s?"systolic "+_s:"",_d?"diastolic "+_d:""].filter(Boolean).join(", ");o.push("BP "+v.sbp+"/"+v.dbp+(d1?" ("+d1+")":""))}
  else{if(has("sbp"))o.push(mk("sbp","SBP "+v.sbp));if(has("dbp"))o.push(mk("dbp","DBP "+v.dbp))}
  if(has("rr"))o.push(mk("rr","RR "+v.rr));
  if(has("spo2"))o.push(mk("spo2","SpO\u2082 "+v.spo2+"%"));
  if(has("temp"))o.push(mk("temp","Temp "+v.temp));
  if(has("rbs"))o.push(mk("rbs","RBS "+v.rbs));
  if(has("gcs"))o.push(mk("gcs","GCS "+v.gcs));
  return o.join(", ");
}
function andList(a){return a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:(a[0]||"")}
function capF(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s}
function hpiForm(x){return (x.hp!==undefined&&x.hp!==null)?String(x.hp):String(x.phrase_pos||"")}
var HPI_CL=/^(worse|better|relieved|eased|radiating|after|with|without|present|on|at|in|lasting|soon|triggered|brought|related|of|during|before|when|while|for|from|to|by|aggravated|precipitated|settling|spreading|associated|not|before|every|each|\d)(?![a-z])/i;
var HPI_STOP={"with":1,"after":1,"over":1,"than":1,"from":1,"left":1,"right":1,"both":1,"minutes":1,"hours":1,"days":1,"weeks":1,"relieved":1,"worse":1,"pain":1,"onset":1,"that":1,"into":1,"lasting":1};
function hpiWords(s){return String(s).toLowerCase().split(/[^a-z]+/).filter(function(w){return w.length>=4&&!HPI_STOP[w]})}
function hpiSlot(g){
  if(/each episode|radiation|effort|food|position|relief|relieved|trigger|worse|aggravat/i.test(g))return 9;
  if(/^onset/i.test(g))return 1;
  if(/^(course|duration|timing)/i.test(g))return 2;
  if(/^severity/i.test(g))return 3;
  if(/^site/i.test(g))return 4;
  if(/^(character|type of|what is)/i.test(g))return 5;
  return 8;
}
function hpiBuild(c){
  var o={adj:[],cl:[],assoc:[],risk:[],known:[],drugs:[],fam:[],soc:[],tet:[],allerg:[],noun:""};
  if(!cpIs(c))return o;
  var dur=durText(c), used={};
  function take(f){var w=hpiWords(f),i;for(i=0;i<w.length;i++)if(used[w[i]])return false;w.forEach(function(k){used[k]=1});return true}
  var adjBy=[];
  CP2.HG.forEach(function(g,gi){
    var isPmh=cpPmhG(g), isFam=(g===CP2.FH), isRisk=/risk factor|exposure/i.test(g), isAs=/^associated/i.test(g);
    var chips=cpSection(g,CP2.H).filter(function(x){return !x.hs&&x.phrase_pos&&cpPres(c,x.id)});
    var slot=hpiSlot(g), all=(slot===9&&/trigger|effort|food|position/i.test(g));
    if(g==="Allergy"){chips.forEach(function(x){var f=hpiForm(x);if(f)o.allerg.push(f)});return}
    if(isPmh){chips.forEach(function(x){var f=hpiForm(x).replace(/^known /i,"");if(!f)return;(/drug/i.test(g)?o.drugs:o.known).push(f)});return}
    if(g==="Personal and social history"){chips.forEach(function(x){o.soc.push(x.phrase_pos)});return}
    if(isFam){chips.forEach(function(x){if(x.id==="fs_none"){o.fsnone=1;return}o.fam.push(x.phrase_pos)});return}
    if(/^tetanus vaccine$/i.test(g)){chips.forEach(function(x){var f=hpiForm(x);if(f)o.tet.push(f)});return}
    if(isRisk){chips.forEach(function(x){o.risk.push(x.phrase_pos)});return}
    if(isAs){chips.forEach(function(x){var f=hpiForm(x);if(f&&take(f)){if(HPI_CL.test(f)&&x.hj!=="assoc")o.cl.push({f:f,g:gi});else o.assoc.push(f)}});return}
    var n=0;
    chips.forEach(function(x){
      var f=hpiForm(x); if(!f)return;
      if(n>=1&&!all)return;
      if(!take(f))return;
      n++;
      if(x.hj==="assoc"){o.assoc.push(f.replace(/^with /i,""));return}
      if(HPI_CL.test(f)||slot===9)o.cl.push({f:f,g:gi});else adjBy.push({f:f,s:slot,g:gi});
    });
    (CP2.NUM||[]).forEach(function(nm){if(nm.where==="H:"+g&&nm.sum){var nv=nm.date?((c.v||{})[nm.k]||null):cpNum(c,nm.k);if(nv!==null&&nv!==""){o.cl.push({f:nm.sum.replace("{}",nv),g:gi})}}});
    var cuo=(c.cu||{})["cpH"+gi]||{};
    Object.keys(cuo).forEach(function(t){if(cuo[t]===1)o.assoc.push(lc(t))});
  });
  adjBy.sort(function(a,b){return a.s-b.s||a.g-b.g});
  o.adj=adjBy.map(function(x){return x.f});
  o.cl=o.cl.sort(function(a,b){return a.g-b.g}).map(function(x){return x.f});
  return o;
}
var _D9ADJ=/([^aeiou]y|al|ic|ical|ful|less|ous|ive|ent|ant|nt|ate|able|ible|ed|ing|ish|ary|ory|ile|ine|ose|id|an|ar|er|est|en)$/i;
var _D9ADJW={dry:1,wet:1,sharp:1,dull:1,sudden:1,severe:1,mild:1,moderate:1,chronic:1,acute:1,constant:1,intermittent:1,tender:1,soft:1,hard:1,warm:1,cold:1,red:1,pale:1,swollen:1,hot:1,tight:1,heavy:1,new:1,slow:1,fast:1,deep:1,worse:1,better:1,brief:1,short:1,faint:1,gradual:1,diffuse:1,throbbing:1,aching:1,stabbing:1,cramping:1,pressing:1,localized:1,generalised:1,generalized:1,first:1,worst:1,ever:1,onset:1};
var _D9NOUN={snoring:1,wakening:1,obesity:1,satiety:1,bleeding:1,ulcer:1,fever:1};
var _d9n=function(t){var parts=String(t).toLowerCase().split(",");for(var pi=0;pi<parts.length;pi++){var pt=parts[pi].trim();if(/^[^\s]+-[^\s]+$/.test(pt))continue;var w=pt.replace(/[^a-z\s-]/g,"").split(/[\s-]+/).filter(function(x){return x&&x!=="and"&&x!=="or"});if(w.length>0&&(_D9NOUN[w[w.length-1]]||w.some(function(x){return !_D9ADJ.test(x)&&!_D9ADJW[x]})))return true}return false};
function hpiSentence(c,H,T){
  var aw=ageWords(c)||"A patient";
  var plc={"ER":"presents to the ER","Ward":"presents to the ward","Clinic":"presents to the clinic","On-call":"is seen on call"}[c.setting]||"presents";
  var cc=ccLabel(c), cp=cpIs(c);
  var dur=durText(c); if(dur==="0 days"||dur==="0 hours"||dur==="0 weeks")dur="less than 1 day";
  var sayC=(cp&&CP2.say)?CP2.say:(cc?(CCPH[cc]||({"Shortness of breath":"breathlessness"})[cc]||lc(cc)):""), after=(cp&&CP2.say)?CP2.say_mode==="after":(FOLLOW.indexOf(cc)>-1);
  var s=aw+" "+plc;
  if(!cc||cc==="Other"){if(H.adj.concat(H.cl).length)s+=" with "+andList(H.adj.concat(H.cl));}
  else if(after){
    var _sn=cp&&CP2.say_noun, _aj=H.adj.slice(), _fa=sayC;
    if(_sn&&_aj.length){var _l=_aj[_aj.length-1];_fa="a "+_aj.join(", ")+(new RegExp("\\b"+_sn+"$","i").test(_l.trim())?"":" "+_sn);_aj=[]}
    s+=(dur?", "+dur+" after ":" after ")+_fa;
    var _ad2=[],_nn2=[];_aj.forEach(function(a){var t=String(a).replace(/^with\s+/i,"").trim();if(!_d9n(t)&&!/^with\s/i.test(a)&&!/\s(of|to|in|on|at|by|for|from|with|without|after|before)\s/i.test(t))_ad2.push(t);else _nn2.push(t)});
    var f=_nn2.concat(H.cl.map(function(x){return String(x).replace(/^with\s+/i,"")})),_vl=/^(preceded|followed|triggered|provoked|brought|started|starting|lasting|relieved|eased|after|before|following|since|during|while|when|not|persisting|waking|radiating|related|unable|caused|precipitated|worse|better)\b/i,_fv=f.filter(function(t){return _vl.test(String(t).trim())});f=f.filter(function(t){return !_vl.test(String(t).trim())});if(f.length)s+=", with "+f.join(", ");if(_fv.length)s+=", "+_fv.join(", ");if(_ad2.length)s+=", described as "+andList(_ad2);
  }else{
    var noun=(cp&&CP2.say_noun)||((cp&&CP2.say)?CP2.say.replace(/^(a|an|the) /i,""):sayC.replace(/^(a|an|the) /i,""));
    var _nws=noun.split(/\s+/), _lw=_nws[_nws.length-1].replace(/[^A-Za-z]/g,""), _hw=_nws[0].replace(/[^A-Za-z]/g,""), _ad=H.adj.slice(), _ab=false, _post=[];
    var _end=new RegExp("\\b"+_lw+"$","i"), _endh=(_hw.length>=3&&/\sor\s/i.test(noun))?new RegExp("\\b"+_hw+"$","i"):null;
    var _FN=/\b(the|a|an|of|to|in|on|at|by|for|from|with|without|below|above|behind|after|before|near|under|over|into|onto|through|around|during|while|when)\b/i;
    _ad=_ad.filter(function(a){var t=a.trim();if(_lw.length>3&&(_end.test(t)||(_endh&&_endh.test(t))))return true;if(/\s/.test(t)&&_FN.test(t)){_post.push(a);return false}if(_d9n(t)){_post.push(/^with\s/i.test(t)?t:"with "+t);return false}return true});
    if(_lw.length>3){var _ix=-1;_ad.forEach(function(a,i){if(_end.test(a.trim())||(_endh&&_endh.test(a.trim())))_ix=i});if(_ix>-1){var _t=_ad.splice(_ix,1)[0];_ad.push(_t);_ab=true}}
    s+=" with "+(dur?dur+" of ":"")+(_ad.length?_ad.join(", ")+(_ab?"":" "):"")+(_ab?"":noun);
    var _clp=_post.concat(H.cl);if(_clp.length)s+=", "+_clp.join(", ");
  }
  if(H.assoc.length)s+=", associated with "+andList(H.assoc);
  var ng=T.t1.filter(function(e){return CP2.H.indexOf(e.x)>-1}).map(function(e){return e.ph});
  var no=ng.filter(function(x){return /^no /.test(x)}).map(function(x){return x.slice(3)}), ot=ng.filter(function(x){return !/^no /.test(x)});
  if(no.length)s+=", with no "+(no.length>1?no.slice(0,-1).join(", ")+" or "+no[no.length-1]:no[0]);
  if(ot.length)s+=", "+ot.join(", ");
  return s+".";
}
function pronoun(c){return c.sex==="M"?["He","he","has"]:c.sex==="F"?["She","she","has"]:["They","they","have"]}
function gnOn(c,re){var X=c&&CPX[c.cc];if(!X)return false;var qa=c.qa||{};return X.H.some(function(y){return y.gn&&re.test(y.group)&&qa[X.P+"_"+y.id]===1})}
function sumText(c){
  var L=[], g=GUIDE[c.cc], cp=cpIs(c);
  if(!c.cc&&!c.age&&!c.setting&&!c.dx&&!(c.plan||[]).length&&!(c.ddx||[]).length)return "Nothing entered yet";
  var H=hpiBuild(c), T=cp?cpTiers(c):{t1:[],t2:[]};
  var st2=gstats(c), nFlag=st2?st2.flags.length:0;
  var nPos=cp?CP2.H.concat(CP2.E).filter(function(x){return !x.hs&&x.phrase_pos&&cpPres(c,x.id)}).length:99;
  var tests=(String(c.pl||"").trim()||String(c.pi||"").trim())?1:0;
  if(cp)(CP2.NUM||[]).forEach(function(n){if(n.where==="T"){var r=(c.v||{})[n.k];if(r!==undefined&&r!=="")tests=1}});
  var compact=cp&&!gnOn(c,/./)&&nPos<=3&&!tests&&!nFlag&&!String(c.meds||"").trim()&&!String(c.pl||"").trim()&&!String(c.pi||"").trim()&&!(c.fh==="Present"||c.fh==="Absent")&&!splitMap(c.pm).p.length&&!splitMap(c.ps).p.length&&!H.known.length&&!H.drugs.length&&!H.risk.length&&!H.fam.length&&!H.soc.length&&!H.fsnone&&!(H.allerg&&H.allerg.length);
  var vs=vitSum(c), dd=(c.ddx||[]).map(function(x){return oneLine(x)}).filter(Boolean), dxw=oneLine(c.dx||"");
  var imp=function(){
    if(c.status==="Closed"){if(String(c.fdx||"").trim()){var fd=oneLine(c.fdx);return "Diagnosis: "+fd+(dxw&&dxw.toLowerCase()!==fd.toLowerCase()?" (working: "+dxw+")":"")+"."}return "Final diagnosis: not recorded."}
    var s=[];if(dxw)s.push("Impression: "+endDot(dxw));
    if(dd.length)s.push("DDx: "+dd.join("; ")+".");
    return s.join(" ");
  };
  L.push(hpiSentence(c,H,T));
  if(H.tet&&H.tet.length)L.push("Tetanus vaccination: "+andList(H.tet)+".");
  if(compact){
    L.push(vs?"Observations: "+vs+".":"Observations not entered.");
    var im=imp();if(im)L.push(im);
    return L.join("\n");
  }
  if(!cp&&g&&g.Q){
    var parts=[];
    g.Q.forEach(function(q,i){
      var qid=g.p+"Q"+i;
      if(q[2]){
        var pos=[],ng=[], cu=(c.cu||{})[qid]||{};
        q[1].forEach(function(o,j){var st=(c.qa||{})[qid+"_"+j];if(st===1)pos.push(lc(o));else if(st===2)ng.push(lc(o))});
        Object.keys(cu).forEach(function(t){(cu[t]===1?pos:ng).push(lc(t))});
        if(pos.length||ng.length)parts.push(q[0]+": "+yn(pos,ng)+".");
      }else{var v=(c.hs||{})[qid];if(v)parts.push(q[0]+": "+lc(v)+".")}
    });
    if(parts.length)L.push(parts.join(" "));
  }
  var pm=splitMap(c.pm), pr=pronoun(c), kn=pm.p.concat(H.known), pl=[];
  kn=kn.filter(function(q){return !/^age\s/i.test(String(q).trim())});if(kn.length)pl.push(pr[0]+" "+pr[2]+" known "+andList(kn)+".");
  else if(gnOn(c,/^Past history$/))pl.push("No significant past medical history.");
  var _nDr=gnOn(c,/^Drugs and allergy$/)&&!H.drugs.length&&!String(c.meds||"").trim(),_nAl=gnOn(c,/^(Drugs and allergy|Allergy)$/)&&!(H.allerg||[]).length;
  if(_nDr)pl.push(pr[0]+" takes no regular medicines"+(_nAl?" and has no known drug allergies":"")+".");
  else if(_nAl&&gnOn(c,/^Allergy$/))pl.push("No known drug allergies.");
  if(gnOn(c,/^(Alcohol|Drinks and drugs)$/)&&!H.soc.some(function(x){return /alcohol|drink/i.test(x)}))H.soc.push("does not drink alcohol");
  var mt=String(c.meds||"").trim()?oneLine(c.meds):"";
  if(mt){var mp=mt.split(/;\s*/).filter(function(q){return !/^(none|nil)\.?$/i.test(q.trim())});mt=mp.join("; ")}
  if(H.drugs.length)pl.push(pr[0]+" takes "+andList(H.drugs.map(function(d){d=String(d).replace(/^on /i,"").replace(/\s+use$/i,"");if(/^(a|an|the)\s/i.test(d))return d;var _dw=d.split(/\s+/),_lst=_dw[_dw.length-1];if(!/^(inhibitor|blocker|anticoagulant|antiplatelet|diuretic|anticholinergic|antidepressant|antipsychotic|antihistamine|antiemetic|bronchodilator|statin|sedative|hypnotic|opioid|sulphonylurea|aminoglycoside|glitazone)$/i.test(_lst))return d;return (/^[aeiou]/i.test(_dw[0])?"an ":"a ")+d}))+".");
  var _alg=(H.allerg||[]).map(function(x){return String(x).replace(/^on /i,"")});
  if(mt||_alg.length)pl.push("Drugs and allergies: "+endDot((mt?[mt]:[]).concat(_alg).join("; ")));
  if(H.risk.length)pl.push("Risk factors: "+endDot(H.risk.join(", ")));
  var fam=H.fam.slice();if(c.fh==="Present")fam.unshift("positive"+(String(c.fht||"").trim()?" ("+oneLine(c.fht)+")":""));else if(c.fh==="Absent"&&!fam.length)fam.push("negative");
  if(H.fsnone&&!fam.length&&!H.soc.length)pl.push("Family and social history: non-contributory.");
  if(!H.fsnone||fam.length||H.soc.length){if(H.soc.length)pl.push("Social history: "+endDot(H.soc.join(", ")));if(fam.length)pl.push("Family history: "+endDot(fam.join(", ")))}
  var ps=splitMap(c.ps); if(ps.p.length)pl.push("Past surgical history: "+endDot(ps.p.join(", ")));
  if(pl.length)L.push(pl.join(" "));
  if(String(c.pl||"").trim())L.push("Previous labs: "+endDot(oneLine(c.pl)));
  if(String(c.pi||"").trim())L.push("Previous imaging: "+endDot(oneLine(c.pi)));
  L.push(vs?"Observations: "+vs+".":"Observations not entered.");
  if(cp){
    var E=cpSumLines(c,"E"), ex=E.flat.slice(), en=T.t1.filter(function(e){return CP2.E.indexOf(e.x)>-1}).map(function(e){return e.ph});
    var anyNorm=CP2.E.some(function(x){return x.normal&&cpPres(c,x.id)});
    var tsts=E.parts.filter(function(t){return !/^[^:]+: /.test(t)||/^(Tests|Vitals)/.test(t)===false?false:false});
    var exs="";
    if(ex.length){exs="On examination, "+ex.join(", ");if(en.length)exs+=", with "+cpJoinNeg(en).replace(/^no /,"no ");exs+="."}
    else if(anyNorm||en.length)exs="On examination, "+(en.length?cpJoinNeg(en):"no abnormal findings")+".";
    if(exs)L.push(exs);
    if(E.tst&&E.tst.length){var _tu=E.tst.filter(function(x,i,a){return a.indexOf(x)===i});L.push("Tests: "+endDot(_tu.join(", ")))}
    (CP2.NUM||[]).forEach(function(n){if((n.where==="V"||n.where==="T")&&n.sum){var raw=(c.v||{})[n.k];if(raw!==undefined&&raw!==""&&(n.date||cpNum(c,n.k)!==null))L.push(n.sum.replace("{}",raw)+".")}});
    var PR=cpPair();if(PR){var r=cpNum(c,PR.r),l=cpNum(c,PR.l);if(r!==null&&l!==null)L.push(PR.sum.replace("{r}",r).replace("{l}",l))}
    if(T.t2.length&&!nFlag){var _nz6={};Object.keys(c.nz||{}).forEach(function(k){(c.nz[k]||[]).forEach(function(i){_nz6[i]=1})});var _in6=T.t2.filter(function(e){return !_nz6[e.x.id]});
      if(_in6.length){var s6=_in6.slice(0,6).map(function(e){return e.ph});L.push("Red-flag screen negative: "+s6.join(", ")+(_in6.length>6?", and others":"")+".")}else if(Object.keys(c.nz||{}).some(function(k){return !(c.nzb||{})[k]}))L.push("No red flags reported.")}
  }
  var xgc=xg(c.cc);
  if(xgc&&xgc.X){
    var xparts=[];
    XSECS.forEach(function(x){
      var k=x[0], xp=[], xn=[], xc=(c.cu||{})["X"+k]||{};
      (xgc.X[k]||[]).forEach(function(t,i){var st=(c.qa||{})[xgc.p+"X"+k+i];if(st===1)xp.push(lc(t));else if(st===2)xn.push(lc(t))});
      Object.keys(xc).forEach(function(t){(xc[t]===1?xp:xn).push(lc(t))});
      if(xp.length||xn.length)xparts.push(x[1]+": "+yn(xp,xn)+".");
    });
    if(xparts.length)L.push("Examination: "+xparts.join(" "));
  }
  if(nFlag){
    var rfl=[];
    if(cp){
      var VL={hr:"HR",sbp:"SBP",dbp:"DBP",rr:"RR",spo2:"SpO\u2082",temp:"Temp",rbs:"RBS",gcs:"GCS"}, byId={}, old=parseFloat(c.age)>=16;
      CP2.H.concat(CP2.E).forEach(function(x){byId[x.id]=x});
      var vk=function(a,o){if(!a)return o;if(a.v&&a.v!=="age"&&VL[a.v]){var rv=(c.v||{})[a.v];if(rv!==undefined&&rv!=="")o.push(VL[a.v]+" "+rv)}if(a.any)a.any.forEach(function(q){if(q&&typeof q==="object")vk(q,o)});return o};
      cpFlags(c).filter(function(f){return f.on}).forEach(function(f){
        var ids=cpRfIds(CP2.RF[f.i].when,[]),vals=[],seen={};
        ids.forEach(function(id){
          if(!cpPres(c,id))return;
          var L2=(CP2.AUTOL&&CP2.AUTOL[id])||(CP2.AUTOM&&CP2.AUTOM[id]?[CP2.AUTOM[id]]:[]),got=[];
          L2.forEach(function(a){vk(a,got)});
          if(!got.length){var x=byId[id];if(x&&!x.hs&&x.phrase_pos)got=[x.phrase_pos]}
          got.forEach(function(s){if(old)s=s.replace(/ for age$/,"");if(!seen[s]){seen[s]=1;vals.push(s)}});
        });
        var _fl=f.label.replace(/\s*\(manual\)\s*$/i,"");
        vals=vals.filter(function(s){var lw=_fl.toLowerCase();if(lw.indexOf(s.toLowerCase())>=0)return false;var ws=s.toLowerCase().split(/[^a-z0-9]+/).filter(function(w){return w.length>2});return !(ws.length&&ws.every(function(w){return lw.indexOf(w)>=0}))});
        rfl.push(_fl+(vals.length?" ("+vals.slice(0,3).join(", ")+")":""));
      });
    }
    if(!rfl.length)rfl=st2.flags.map(flagText);rfl=rfl.map(function(t){return String(t).replace(/\s*\(manual\)\s*$/i,"")});
    L.push("Red flags: "+rfl.join("; ")+".");
  }
  var im2=imp();if(im2)L.push(im2);
  if((c.sc||[]).length)L.push("Scores: "+c.sc.join("; ")+".");
  return L.join("\n");
}
function plNitBlocked(c){try{if(!cpIs(c))return "";var fl=cpFlags(c);if(fl.some(function(f){return f.on&&/ED pill use/i.test(f.label)}))return "ED pill (sildenafil-type) use is ticked";var b=parseFloat((c.v||{}).sbp);if(!isNaN(b)&&b<100)return "systolic BP is under 100 mmHg";if(fl.some(function(f){return f.on&&/shock/i.test(f.label)}))return "shock is present"}catch(e){}return ""}
function plCond(c,l){try{if(!cpIs(c))return "";var e=CP2.PL.filter(function(p){return p.l===l&&p.c})[0];return e?String(e.c):""}catch(x){return ""}}
function plNitApply(){try{var rs=plNitBlocked(draft),sel=(draft.plan||[]).filter(function(x){return RXNITP.test(x)});document.querySelectorAll("[data-cpl]").forEach(function(b){if(RXNITP.test(b.dataset.cpl||"")){var off=!!rs&&draft.plan.indexOf(b.dataset.cpl)<0;b.disabled=off;b.style.opacity=off?".5":"";b.title=off?("Not allowed: "+rs):""}});var w=document.getElementById("nitwarn");if(w){if(rs&&sel.length&&CP2&&CP2.PL.some(function(q){return RXNITP.test(q.l)})){w.style.display="";w.textContent="Nitrates are blocked: "+rs+"."+(sel.length?" A nitrate order is selected but will not appear in the summary.":"")}else w.style.display="none"}}catch(e){}}
function finalText(c){
  var L=[sumText(c)];
  var dx=oneLine(c.dx||"");
  var pl=c.plan||[], dn=c.pdone||[], _nr=plNitBlocked(c), _dropped=false, used={}, gOut=[], loose=[];
  (cpIs(c)?CPG:PLAN).forEach(function(g){
    var items=pl.filter(function(x){return !used[x]&&(g[1].indexOf(x)>-1||(c.pcs||{})[x]===g[0])});
    items.forEach(function(x){used[x]=1});
    if(items.length)gOut.push([g[0],items]);
  });
  loose=pl.filter(function(x){return !used[x]});
  if(loose.length)gOut.push(["Other",loose]);
  function planState(isDone){
    var gs=[];
    gOut.forEach(function(g){
      var it=g[1].filter(function(x){if(_nr&&RXNITP.test(x)){_dropped=true;return false}return (dn.indexOf(x)>-1)===isDone}).map(function(x){var cd=plCond(c,x);var _go=plGateOut(c,x)?" (outside this patient's age or sex)":"";return (cd?x+" ("+cd+")":x)+_go});
      if(it.length)gs.push([g[0],it]);
    });
    var CA="Cultures, lactate, then antibiotics", CB="Two blood culture sets", hasA=false, hasB=false;
    gs.forEach(function(g){if(g[1].indexOf(CA)>-1)hasA=true;if(g[1].indexOf(CB)>-1)hasB=true});
    if(hasA&&hasB){gs.forEach(function(g){g[1]=g[1].filter(function(x){return x!==CB}).map(function(x){return x===CA?"Cultures (two sets), lactate, then antibiotics":x})});gs=gs.filter(function(g){return g[1].length})}
    if(!gs.length)return "";
    return gs.length===1?gs[0][1].join(", ")+".":gs.map(function(g){return g[0]+": "+g[1].join(", ")+"."}).join(" ");
  }
  var pD=planState(true), pP=planState(false), pparts=[];
  if(pD&&pP)pparts.push("Plan: Done: "+pD+" Planned: "+pP);else if(pD)pparts.push("Done: "+pD);else if(pP)pparts.push("Planned: "+pP);
  if(_dropped)pparts.push("Warning: a nitrate order was left out because "+_nr+".");
  if(pparts.length)L.push(pparts.join(" "));
  var fu=(c.fu||[]).map(function(f){return fmtDate(f.d)+": "+oneLine(f.t)});
  if(fu.length)L.push("Follow-up: "+fu.join("; ")+".");
  if(c.status==="Closed"&&c.outcome)L.push("Outcome: "+({"Discharged":"discharged","Admitted":"admitted to the ward","Referred":"referred","Died":"died","Left against advice":"left against medical advice","Unknown":"unknown (lost to follow-up)"}[c.outcome]||lc(c.outcome))+".");
  return L.join("\n");
}
function finalHTML(){return ""}
function gapsOf(c){
  var out={q:[],x:[],has:false},g=GUIDE[c.cc];
  if(!c.cc)return out;
  out.has=true;
  if(cpIs(c))return cpGaps(c,out);
  if(g&&g.Q){
    var qa=c.qa||{},hs=c.hs||{},cu=c.cu||{};
    g.Q.forEach(function(q,i){var qid=g.p+"Q"+i,ok;
      if(q[2])ok=q[1].some(function(o,j){return qa[qid+"_"+j]})||Object.keys(cu[qid]||{}).length;else ok=hs[qid];
      if(!ok)out.q.push(q[0])});
  }
  var xgc=xg(c.cc);
  if(xgc&&xgc.X){
    XSECS.forEach(function(x){var k=x[0],items=xgc.X[k]||[];if(!items.length)return;
      var any=items.some(function(t,i){return (c.qa||{})[xgc.p+"X"+k+i]})||Object.keys((c.cu||{})["X"+k]||{}).length;
      if(!any)out.x.push(x[1])});
  }
  return out;
}
function gapsHTML(){return sec("gaps","t-tips",'Not asked or examined yet','<div id="gapstext"></div>')}
function nnPlan(c){
  var o={h:[],e:[]};if(!cpIs(c))return o;
  var g=cpGaps(c,{q:[],x:[],has:true});
  g.q.forEach(function(n){if(/^(Drugs and allergy|Allergy)$/.test(n))return;var nz=cpSection(n,CP2.H).filter(function(y){return y.gn})[0];if(nz)o.h.push({g:n,id:nz.id})});
  g.x.forEach(function(n){if(n===CP2.VG||/^Tests/.test(n))return;var nm=cpSection(n,CP2.E).filter(function(y){return y.normal})[0];if(nm)o.e.push({g:n,id:nm.id})});
  return o;
}
function nnRun(){
  var pl=nnPlan(draft),n=pl.h.length+pl.e.length;if(!n)return;
  var msg=(pl.h.length?"History: "+pl.h.map(function(x){return x.g}).join(", ")+". ":"")+(pl.e.length?"Exam: "+pl.e.map(function(x){return x.g}).join(", ")+". ":"")+"Confirm you actually asked or examined these. Allergy and vitals are not included.";
  appChoice("Mark "+n+" group"+(n===1?"":"s")+" as None / Normal?",msg,["Yes, I asked or examined these","Cancel"],function(i){
    if(i!==0)return;
    var q0=JSON.stringify(draft.qa||{}),z0=JSON.stringify(draft.nz||{});
    var _nb0=JSON.stringify(draft.nzb||{});
    pl.h.concat(pl.e).forEach(function(x){if(!((draft.qa||{})[cpq(x.id)])){cpTap(x.id);if((draft.qa||{})[cpq(x.id)]===1){draft.nzb=draft.nzb||{};draft.nzb[x.id]=1}}});
    toastUndo("Marked "+n+" group"+(n===1?"":"s")+".",function(){draft.qa=JSON.parse(q0);draft.nz=JSON.parse(z0);draft.nzb=JSON.parse(_nb0);cpRefresh();updSum()});
  });
}
function updGaps(){
  var el=$("#gapstext");if(!el)return;
  var g=gapsOf(draft),h="";
  if(!g.has){el.innerHTML='<div class="small muted">Pick a complaint in step 2.</div>';return}
  if(g.q.length)h+='<div class="lbl">History not asked ('+g.q.length+')</div><div class="chips">'+g.q.map(function(n){return '<span class="chip sm">'+esc(n)+'</span>'}).join("")+'</div><div style="margin-top:8px"><button type="button" class="btn s mini" data-xact="step" data-n="3">Go to History</button></div>';
  if(g.x.length)h+='<div class="lbl" style="margin-top:12px">Exam parts with nothing recorded ('+g.x.length+')</div><div class="chips">'+g.x.map(function(n){return '<span class="chip sm">'+esc(n)+'</span>'}).join("")+'</div><div style="margin-top:8px"><button type="button" class="btn s mini" data-xact="step" data-n="4">Go to Exam</button></div>';
  if(!h)h='<div class="small">Nothing left to cover.</div>';
  else h+='<p class="hint">Optional</p>';
  try{var _np=nnPlan(draft);if(_np.h.length+_np.e.length)h+='<div style="margin-top:10px"><button type="button" class="btn s mini" data-xact="nnbulk" style="min-height:44px">Mark all None / Normal</button><p class="hint" style="margin:6px 0 0">Use only for things you actually asked or examined. The red-flag screen still shows everything.</p></div>'}catch(e){}
  el.innerHTML=h;
}
function plDoneRender(){var b=document.getElementById("pdonebox");if(!b)return;var pl=draft.plan||[];draft.pdone=(draft.pdone||[]).filter(function(x){return pl.indexOf(x)>-1});if(!pl.length){b.innerHTML="";return}b.innerHTML='<div class="lbl xl">Already done?</div><p class="hint" style="margin:0 0 4px">Tap an item you have already done. Untapped items are planned.</p><div class="chips">'+pl.map(function(x){var d=draft.pdone.indexOf(x)>-1;return '<button type="button" class="chip sm'+(d?" on":"")+'" data-pdone="'+esc(x)+'">'+esc(x)+(d?" \u2713 Done":"")+'</button>'}).join("")+"</div>"}
function updSum(){try{fabMount();fabUpdate()}catch(e){}
try{plDoneRender()}catch(e){}updGaps();var el=$("#sumtext");if(el)el.textContent=sumText(draft);var f=$("#fsumtext");if(f)f.textContent=finalText(draft)}
/* ---------- age, vitals helpers ---------- */
function ageUnitHint(u){return u==="Days"?"days (0 to 28)":u==="Months"?"months (1 to 23)":"e.g. 58"}
function ageField(d){return (d.au&&d.au!=="Years"&&d.ar!==undefined&&d.ar!=="")?d.ar:(d.age==null?"":d.age)}
function ageSet(raw){
  var n=parseFloat(raw), u=draft.au||"Years";
  draft.ar=String(raw==null?"":raw);
  if(isNaN(n)||n<0||plAge(String(raw),u)){draft.age="";return}
  draft.age=u==="Days"?String(Math.round(n/365*10000)/10000):u==="Months"?String(Math.round(n/12*10000)/10000):String(raw);
}
function ageShow(c){var u=c.au;if(c.ar!==undefined&&c.ar!==""&&c.age){if(u==="Days")return c.ar+" d";if(u==="Months")return c.ar+" mo"}if(!c.age)return "";var _an=parseFloat(c.age);if(!isNaN(_an)&&_an<2){if(_an<0.0833)return Math.round(_an*365)+" d";var _m=Math.round(_an*12);return _m+" mo"}return c.age+"y"}
function ageLabel(a){var n=parseFloat(a);if(isNaN(n))return "";if(n<0.0833)return Math.round(n*365)+" days";if(n<1){var m=Math.round(n*12);return m+(m===1?" month":" months")}return (n%1?n.toFixed(1):String(n))+" y"}
function ageSum(a){var n=parseFloat(a);if(isNaN(n))return "";if(n<0.0833)return Math.round(n*365)+"-day-old";if(n<1)return Math.round(n*12)+"-month-old";return (n%1?n.toFixed(1):String(n))+"-year-old"}
function vitHint(a){
  var n=parseFloat(a), r=vitRange(a);
  var who=r?("a child ("+ageLabel(a)+")"):(isNaN(n)?"an adult (add the age to switch to child ranges)":"an adult");
  return "Enter only what you have. Red = outside the usual range for "+who+". Ranges are approximate.";
}
function refreshVits(){
  document.querySelectorAll("[data-vit]").forEach(function(i){i.classList.toggle("abn",vitAbn(i.dataset.vit,i.value,draft.age,draft.ru))});
  var h=$("#vhint"); if(h)h.textContent=vitHint(draft.age);
}
function switchRU(prev){
  var inp=document.querySelector('[data-vit="rbs"]'), lb=inp&&inp.previousElementSibling;
  if(lb)lb.textContent="RBS "+draft.ru;
  if(inp&&inp.value!==""){
    var n=parseFloat(inp.value);
    if(!isNaN(n)){
      var out=(prev==="mg/dL"&&draft.ru==="mmol/L")?String(Math.round(n/18.016*10)/10):String(Math.round(n*18.016));
      inp.value=out; draft.v.rbs=out;
    }
  }
  refreshVits();
}
/* ---------- differential, learning, reading list ---------- */
function ddxHTML(){
  var d=draft.ddx||["","",""];
  return sec("ddx","t-ddx",'Differential diagnosis <span class="x small muted">top 3</span>',
    '<div id="cpddx"></div><div class="lbl xl cpmy">My list</div>'+[0,1,2].map(function(i){
      return '<label for="ddx'+i+'">'+(i+1)+(i===0?' &middot; most likely':'')+'</label><div class="fw"><input id="ddx'+i+'" type="text" maxlength="80" data-ddx="'+i+'" value="'+esc(d[i])+'" placeholder="'+(i===0?"Your first thought":"Next possibility")+'" autocomplete="off"><button type="button" class="libgo hide" data-libgo="ddx'+i+'" title="Open in Library"><i class=bk></i> Read</button></div>';
    }).join("")+
    '<p class="hint">Your differential. Compare it with the final diagnosis when the case closes.</p>');
}
function lpHTML(){
  return sec("lp","t-lp",'Learning point <span class="x small muted">optional</span>',
    '<label for="lptxt">What did I learn from this case?</label><textarea id="lptxt" data-f="lp" placeholder="One thing to remember...">'+esc(draft.lp)+'</textarea>'+
    '<div class="lbl xl">To read later</div><div id="rdlist"></div>'+
    '<div class="row" style="margin-top:8px"><input id="rdnew" type="text" maxlength="120" placeholder="Topic or guideline to read" autocomplete="off"><button type="button" class="btn mini" data-act="rdadd">Add</button></div>'+
    '<p class="hint"></p>');
}
function renderRD(){
  var el=$("#rdlist"); if(!el)return;
  el.innerHTML=draft.rd.length?draft.rd.map(function(r,i){
    return '<div class="fu"><button type="button" class="gi'+(r.done?" on":"")+'" data-rdt="'+i+'"><span class="bx"></span><span class="gt">'+esc(r.t)+'</span></button><button type="button" class="btn mini librd" data-rdopen="'+esc(r.t)+'"'+(r.lib?' data-rdlib="'+esc(r.lib)+'" data-rdid="'+esc(String(r.id))+'"':"")+'><i class=bk></i> Read</button><button type="button" class="xbtn" data-rddel="'+i+'" aria-label="Delete">&#10005;</button></div>';
  }).join(""):'<div class="small muted">Nothing yet.</div>';
}
function syncRD(){
  if(!draft.id)return;
  var c=cases.find(function(x){return x.id===draft.id}); if(!c)return;
  c.rd=draft.rd.map(function(r){var o={t:r.t,done:!!r.done};if((r.lib==="u"||r.lib==="g")&&r.id!==undefined&&r.id!==null){o.lib=r.lib;o.id=r.id}return o}); c.updated=Date.now();
  persist(); toast("Saved");
}
function addRD(){
  var inp=$("#rdnew"), t=((inp&&inp.value)||"").replace(/\s+/g," ").trim().slice(0,120);
  if(!t){toast("Type the topic first");return}
  draft.rd.push({t:t,done:false}); inp.value=""; renderRD(); syncRD();
}
function syncDraftRD(){
  if(!draft.id)return;
  var c=cases.find(function(x){return x.id===draft.id});
  if(c)draft.rd=JSON.parse(JSON.stringify(c.rd||[]));draft.tasks=JSON.parse(JSON.stringify(c.tasks||[]));
}
function toggleRead(key){
  var p=key.split("|"), c=cases.find(function(x){return x.id===p[0]});
  var r=c&&c.rd&&c.rd[parseInt(p[1],10)];
  if(r){r.done=!r.done;c.updated=Date.now();persist();renderLog()}
}
function readCard(){
  var un=[],dn=[];
  cases.forEach(function(c){(c.rd||[]).forEach(function(r,i){(r.done?dn:un).push({c:c,i:i,r:r})})});
  if(!un.length&&!dn.length)return "";
  un.sort(function(a,b){return a.c.date<b.c.date?1:-1});
  function row(o){
    var c=o.c, lab=[c.tag,fmtDate(c.date),ccLabel(c)||c.dx].filter(Boolean).join(" · ");
    return '<div class="fu"><button type="button" class="gi'+(o.r.done?" on":"")+'" data-rdg="'+esc(c.id)+'|'+o.i+'"><span class="bx"></span><span class="gt">'+esc(o.r.t)+'<small>'+esc(lab)+'</small></span></button><button type="button" class="btn mini librd" data-rdopen="'+esc(o.r.t)+'"><i class=bk></i> Read</button></div>';
  }
  var h='<div class="card t-lp"><h2>To read <span class="x">'+un.length+' left</span></h2>';
  h+=un.length?un.map(row).join(""):'<div class="small muted">Nothing left to read.</div>';
  if(dn.length)h+='<div class="lbl xl">Read ('+dn.length+')</div>'+dn.map(row).join("");
  return h+'</div>';
}
function nrm(s){return String(s||"").toLowerCase().replace(/[^a-z0-9؀-ۿ]+/g," ").trim()}
function dxMatch(a,b){a=nrm(a);b=nrm(b);return !!a&&!!b&&(a===b||a.indexOf(b)>-1||b.indexOf(a)>-1)}
function ddxCard(){
  var r=[0,0,0],n=0;
  cases.forEach(function(c){
    if(c.status!=="Closed"||!c.fdx)return;
    var dd=c.ddx||[];
    if(!dd.some(function(x){return String(x||"").trim()}))return;
    var k=-1; for(var i=0;i<dd.length;i++){if(dxMatch(dd[i],c.fdx)){k=i;break}}
    n++; if(k===0)r[0]++; else if(k>0)r[1]++; else r[2]++;
  });
  if(!n)return "";
  return '<div class="card"><h2>Differential vs final ('+n+(n===1?" case":" cases")+')</h2>'+bars([["Final = 1st pick",r[0]],["2nd or 3rd pick",r[1]],["Not on my list",r[2]]])+'<p class="hint"></p></div>';
}
function dxLine(c){
  var p=[]; if(c.dx&&ccLabel(c))p.push("Dx: "+c.dx); if(c.fdx)p.push("Final: "+c.fdx);
  if(!p.length)return "";
  var b=libReadBtn(c.fdx||c.dx);
  return '<div class="small muted" style="margin-bottom:4px">'+esc(p.join(" · "))+(b?" "+b:"")+'</div>';
}
/* ---------- badges on collapsed sections ---------- */
function secBadge(k,d){
  function cnt(o){return Object.keys(o||{}).length}
  function has(x){return String(x==null?"":x).trim()!==""}
  var n=0;
  switch(k){
    case "cc":{var l=ccLabel(d);return l?(l.length>16?l.slice(0,15)+"…":l):""}
    case "pmh":return cnt(d.pm)||"";
    case "psh":return cnt(d.ps)||"";
    case "fh":return d.fh?"✓":"";
    case "lab":return has(d.pl)?"✓":"";
    case "img":return has(d.pi)?"✓":"";
    case "vit":{if(d.vn)return "✓";VITS.forEach(function(x){if(has((d.v||{})[x[0]]))n++});return n||""}
    case "exam":{fids(d.cc).forEach(function(id){if((d.qa||{})[id])n++});Object.keys(d.cu||{}).forEach(function(f){if(f.charAt(0)==="X")n+=cnt(d.cu[f])});return n||""}
    case "ddx":{(d.ddx||[]).forEach(function(x){if(has(x))n++});return n||""}
    case "dx":{[d.dx,d.role,d.fdx].forEach(function(x){if(has(x))n++});return n||""}
    case "plan":return (d.plan||[]).length||"";
    case "fu":return (d.fu||[]).length||"";
    case "lp":return ((has(d.lp)?1:0)+(d.rd||[]).length)||"";
    case "nt":return has(d.notes)?"✓":"";
    case "lga":return [d.sv,d.sn,d.rn,d.ln].filter(has).length||"";
  }
  return "";
}
function updBadges(){
  document.querySelectorAll("[data-bdg]").forEach(function(el){
    var v=secBadge(el.dataset.bdg,draft);
    el.textContent=(v===""||v===0)?"":v; el.classList.toggle("hide",!v);
  });
}
function refreshAdd(){updSum();updBadges();libBtns()}
/* ---------- Arabic and mixed text: let each field pick its own direction ---------- */
function unLang(root){
  root.querySelectorAll("p,li,td,th,h1,h2,h3,h4,h5,h6,div,span,summary,b,small,button").forEach(function(e){
    if(e.hasAttribute("lang"))return;
    var t="",c=e.childNodes;for(var i=0;i<c.length;i++)if(c[i].nodeType===3)t+=c[i].nodeValue;
    var ar=(t.match(/[\u0600-\u06FF]/g)||[]).length;
    if(ar>=2&&ar>=(t.match(/[A-Za-z]/g)||[]).length)e.setAttribute("lang","ar");
  });
}
function applyDir(root){unLang(root);
  root.querySelectorAll('input[type="text"],input[type="search"],input:not([type]),textarea').forEach(function(e){if(!e.hasAttribute("dir"))e.setAttribute("dir","auto")});
  root.querySelectorAll("p,ul,ol,li,td,th,blockquote,dd,dt,h1,h2,h3,h4,h5,h6").forEach(function(e){if(!e.hasAttribute("dir"))e.setAttribute("dir","auto")});
  root.querySelectorAll("[data-un]").forEach(function(e){
    if(e.tagName==="BUTTON"||e.tagName==="A"||e.tagName==="INPUT")return;
    if(e.hasAttribute("role"))return;
    e.setAttribute("role","button");e.setAttribute("tabindex","0");
  });
  root.querySelectorAll("div,section,span").forEach(function(e){
    if(e.hasAttribute("dir"))return;
    var t="",c=e.childNodes;
    for(var i=0;i<c.length;i++)if(c[i].nodeType===3)t+=c[i].nodeValue;
    if(t.replace(/\s+/g,"").length>=3)e.setAttribute("dir","auto");
  });
  root.querySelectorAll("button,a,label,small,b,strong,span,i,em").forEach(function(e){
    if(e.hasAttribute("dir"))return;
    if(/[؀-ۿ]/.test(e.textContent||""))e.setAttribute("dir","auto");
  });
}

/* ---- floating summary control (spec 8) ---- */
var FABSIDE=(function(){try{return localStorage.getItem('fabSide')==='left'?'left':'right'}catch(e){return 'right'}})();
function fabBadge(){
  var n=0;
  try{
    if(typeof cpFlags==="function"){var f=cpFlags(draft)||[];n+=f.filter(function(x){return x.on&&(x.tier==='now'||/act now/i.test(x.tier||''))}).length}
    if(typeof cpRank==="function"){var r=cpRank(draft);n+=((r&&r.cant)||[]).length}
  }catch(e){}
  return n;
}
function fabNoCover(){
  /* single helper: the control must never sit over an interactive element.
     Order of preference: above the action bar, then above the element it would
     cover, then the left edge, then hidden. */
  var f=document.getElementById('fab');if(!f)return;
  if(f.classList.contains('sheetopen')){f.classList.remove('away');return}
  var navH=0,barH=0;
  try{
    var nv=document.querySelector('nav');
    if(nv){var ns=getComputedStyle(nv);if(ns.position==='fixed'||ns.position==='sticky')navH=Math.round(nv.getBoundingClientRect().height)}
    var bs=document.querySelectorAll('.actionbar,.bar');
    for(var i=0;i<bs.length;i++){var b=bs[i];var st=getComputedStyle(b);
      if(st.position!=='fixed'&&st.position!=='sticky')continue;
      var bh=Math.round(b.getBoundingClientRect().height);if(bh>20)barH=Math.max(barH,bh)}
  }catch(e){}
  window.__fabNavH=navH;window.__fabBarH=barH;
  var base=navH+barH+16;
  try{var _sp=JSON.parse(localStorage.getItem('fabPos')||'null');if(_sp&&_sp.y)base=Math.max(96,_sp.y)}catch(e){} /* fabPos honoured */
  var bottom=base, left=(FABSIDE==='left');
  f.classList.remove('away');
  f.style.bottom='calc(env(safe-area-inset-bottom) + '+bottom+'px)';
  f.style.right=left?'auto':'16px';f.style.left=left?'16px':'auto';
  function covers(){
    var r=f.getBoundingClientRect(),pad=6;
    var els=document.querySelectorAll('button,a,input,select,textarea,[role=button],[data-cp],[data-cpl],summary');
    for(var i=0;i<els.length;i++){
      var e=els[i];if(e===f||f.contains(e))continue;
      if(e.closest('#sheet')||e.closest('nav'))continue;
      var q=e.getBoundingClientRect();
      if(e.tagName==='SUMMARY'){q={left:q.right-64,right:q.right,top:q.top,bottom:q.bottom,width:64,height:q.height}} /* chevronEnd */
      if(q.width<6||q.height<6)continue;
      if(q.bottom<0||q.top>window.innerHeight)continue;
      if(q.left<r.right+pad&&q.right>r.left-pad&&q.top<r.bottom+pad&&q.bottom>r.top-pad)return e;
    }
    return null;
  }
  var _pk=null;try{_pk=JSON.parse(localStorage.getItem('fabPos')||'null')}catch(e){}
  if(_pk&&_pk.y){ /* parkedWins: the spot the user chose is kept as-is */
    var _py=Math.max(96,Math.round(_pk.y));
    f.classList.remove('away');
    f.style.bottom='calc(env(safe-area-inset-bottom) + '+_py+'px)';
    document.body.style.paddingBottom=Math.max(base,_py+72)+'px';
    return;
  }
  var hit=covers();
  if(hit){
    var hr=hit.getBoundingClientRect();
    var up=Math.round(window.innerHeight-hr.top)+16;
    if(up>bottom&&window.innerHeight-up>140){bottom=up;
      f.style.bottom='calc(env(safe-area-inset-bottom) + '+bottom+'px)';hit=covers()}
  }
  if(hit&&FABSIDE!=='left'){f.style.right='auto';f.style.left='16px';hit=covers()}
  if(hit){ /* fabScan: look for a clear spot, rects read once */
    var _R=[];document.querySelectorAll('button,a,input,select,textarea,[role=button],[data-cp],[data-cpl],summary').forEach(function(e){
      if(e===f||f.contains(e)||e.closest('#sheet')||e.closest('nav'))return;
      var q=e.getBoundingClientRect();if(q.width<6||q.height<6||q.bottom<0||q.top>window.innerHeight)return;
      if(e.tagName==='SUMMARY'){_R.push({left:q.left,right:q.right,top:q.top,bottom:q.bottom});q={left:q.right-64,right:q.right,top:q.top,bottom:q.bottom,_s:1}}
      _R.push(q)});
    var _W=window.innerWidth,_H=window.innerHeight,_fw=56,_ok=null;
    var _xs=[_W-16-_fw,16,_W-4-_fw,Math.round((_W-_fw)/2)];
    for(var _b=base;_b<_H-140&&!_ok;_b+=24){
      for(var _i=0;_i<_xs.length&&!_ok;_i++){
        var L=_xs[_i],T=_H-_b-_fw,Rr=L+_fw,B=T+_fw;
        if(!_R.some(function(q){return q.left<Rr+6&&q.right>L-6&&q.top<B+6&&q.bottom>T-6}))_ok={b:_b,l:L}}}
    if(!_ok){ /* tier 2: keep clear of card header chevrons only */
      var _S=_R.filter(function(q){return q._s}),_L2=(_S.length?Math.min.apply(null,_S.map(function(q){return q.left})):_W-90)-_fw-14;
      for(var _b2=base;_b2<_H-140&&!_ok;_b2+=24){var T2=_H-_b2-_fw,B2=T2+_fw;
        if(!_S.some(function(q){return q.left<_L2+_fw+6&&q.right>_L2-6&&q.top<B2+6&&q.bottom>T2-6}))_ok={b:_b2,l:_L2,t2:1}}}
    if(_ok){f.style.bottom='calc(env(safe-area-inset-bottom) + '+_ok.b+'px)';f.style.right='auto';f.style.left=_ok.l+'px';hit=_ok.t2?null:covers()}
  }
  if(hit){f.classList.remove('away');f.classList.add('gutter');f.style.left='auto';f.style.right='4px'}else{f.classList.remove('gutter')} /* neverHide */
  var pad=Math.max(base, bottom+56+16);
  document.body.style.paddingBottom=pad+'px';
}
function fabAvoid(){fabNoCover()}
function fabUpdate(){
  var b=document.getElementById('fab');if(!b)return;
  var n=fabBadge(),bd=b.querySelector('.fbadge');
  if(bd){bd.textContent=n>9?'9+':String(n);bd.className='fbadge'+(n?' on':'')}
  b.classList.remove('dim'); /* one steady appearance */
}
function fabPlace(){
  var nb=document.querySelector('nav'),nh=0;
  try{if(nb&&getComputedStyle(nb).position==='fixed')nh=Math.round(nb.getBoundingClientRect().height)}catch(e){}
  window.__fabNavH=nh;
  var b=document.getElementById('fab');if(!b)return;
  b.classList.toggle('left',FABSIDE==='left');
  b.style.right=FABSIDE==='left'?'auto':'16px';
  b.style.left=FABSIDE==='left'?'16px':'auto';
  b.style.bottom='calc(16px + env(safe-area-inset-bottom) + '+((window.__fabNavH||0)+(window.__fabBarH||0))+'px)'; /* fabPlace barH */
  var pad=(window.__fabNavH||0)+88;
  document.body.style.paddingBottom=pad+'px';
}

function wlAriaSync(){try{
  [].forEach.call(document.querySelectorAll("[data-hx],[data-pl],[data-cprf],[data-gk]"),function(b){
    if(b.tagName!=="BUTTON")return;
    b.setAttribute("aria-pressed",b.classList.contains("on")?"true":"false");
  });
}catch(e){}}
(function(){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(wlAriaSync,120)}).observe(document.body,{childList:true,subtree:true});setTimeout(wlAriaSync,300)})();
(function(){var st=setTab;setTab=function(t){var r=st.apply(this,arguments);
  try{var f=document.getElementById("fab");if(f)f.classList.toggle("wlhide",t==="add");}catch(e){}
  return r;};})();
(function(){try{var h=(location.hash||"").replace(/^#/,"");if(!h)return;
  var ok={today:1,cases:1,log:1,bk:1};if(!ok[h])return;
  setTimeout(function(){try{setTab(h)}catch(e){}},80);}catch(e){}})();

(function(){var rc=renderCC;renderCC=function(){var x=rc.apply(this,arguments);
  try{var h=!!(draft.cc&&draft.cc!=="Other"&&!window._ccch);
    ["#ccsearch","#ccarea"].forEach(function(q){var e=document.querySelector(q);if(e)e.style.display=h?"none":""});
  }catch(e){}
  return x;};})();


function dxKey(dxid){
  var c=DXK[dxid];if(!c||!c.length)return "";
  var cc=(typeof draft!=="undefined"&&draft&&draft.cc)||"";
  for(var i=0;i<c.length;i++)if(c[i][1]===cc)return c[i][0];
  return c.length===1?c[0][0]:"";
}
var _ldg={el:null,t:0,close:0,iv:0};
function ldgStart(el,closeSheet){if(!el||el.dataset.ldg==="1")return null;var r=el.getBoundingClientRect();el.dataset.ldg="1";el.dataset.ldgsave=el.innerHTML;el.dataset.ldgw=String(Math.round(r.width));el.dataset.ldgh=String(Math.round(r.height));el.style.minWidth=Math.round(r.width)+"px";el.style.minHeight=Math.round(r.height)+"px";el.classList.add("ldg");el.setAttribute("aria-busy","true");el.setAttribute("aria-label","Loading");el.innerHTML='<span class="ldgspin" aria-hidden="true"></span>';_ldg.el=el;_ldg.close=closeSheet?1:0;clearTimeout(_ldg.t);clearInterval(_ldg.iv);_ldg.iv=setInterval(function(){if(ldgReady())ldgStop()},120);_ldg.t=setTimeout(function(){ldgStop()},9000);return el}
function ldgReady(){try{var v=document.getElementById("v-lib");if(!v||v.classList.contains("hide"))return false;if(v.querySelector("[data-libback]"))return true;if(v.querySelector(".uncrumb")&&!v.querySelector(".unload"))return true;if(!v.querySelector(".unload")&&/not available|not on your phone/i.test(v.innerText))return true;return false}catch(e){return false}}
function ldgStop(){var el=_ldg.el,close=_ldg.close;clearTimeout(_ldg.t);clearInterval(_ldg.iv);_ldg.iv=0;_ldg.t=0;_ldg.el=null;_ldg.close=0;if(el){if(el.dataset.ldgsave!==undefined){el.innerHTML=el.dataset.ldgsave;delete el.dataset.ldgsave}el.style.minWidth="";el.style.minHeight="";el.classList.remove("ldg");el.removeAttribute("aria-busy");el.removeAttribute("aria-label");delete el.dataset.ldg}if(close){try{hoClose()}catch(x){}try{if(typeof closeSheet==="function")closeSheet()}catch(x){}}}
function dxRlCase(){try{return (typeof draft!=="undefined"&&draft&&draft.rd&&draft.rd.push)?draft:null}catch(e){return null}}
function dxRlNorm(t){return String(t||"").replace(/\s+/g," ").trim().toLowerCase()}
function dxRlHas(t){var d=dxRlCase();if(!d)return false;var n=dxRlNorm(t);return d.rd.some(function(r){return dxRlNorm(r.t)===n})}
function dxRlLbl(on){return on?"\u2713 Read later":"+ Read later"}
function dxRlBtn(k,t){if(!dxRlCase())return "";var on=dxRlHas(t);return '<button type="button" class="btn mini dxrl'+(on?" on":"")+'" data-dxrl="'+esc(k)+'" data-dxrlt="'+esc(t)+'" aria-pressed="'+(on?"true":"false")+'">'+dxRlLbl(on)+'</button>'}
function dxRlSync(t){var on=dxRlHas(t),n=dxRlNorm(t);Array.prototype.forEach.call(document.querySelectorAll("[data-dxrl]"),function(b){if(dxRlNorm(b.dataset.dxrlt)!==n)return;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");b.textContent=dxRlLbl(on)})}
function dxRlToggle(k,t){var d=dxRlCase();if(!d)return;var n=dxRlNorm(t),i=-1;d.rd.forEach(function(r,j){if(dxRlNorm(r.t)===n)i=j});
  if(i>=0){d.rd.splice(i,1)}else{var _e={t:String(t||"").replace(/\s+/g," ").trim(),done:false};var _kk=String(k||"");if(_kk.indexOf("u:")===0||_kk.indexOf("g:")===0){_e.lib=_kk.slice(0,1);_e.id=_kk.slice(2)}d.rd.push(_e)}
  try{renderRD()}catch(x){} try{syncRD()}catch(x){} dxRlSync(t);}
function dxReadSheet(dxid,name){
  var m=DXM[dxid];if(!m)return;
  var h='<div class="sheethead"><b>Read about '+esc(name||"")+'</b><button class="btn mini" data-dxclose="1">Close</button></div><div class="sheetbody">';
  if(m[0].length){h+='<div class="lbl xl dxgrp">GPology</div><div class="stack">'+m[0].map(function(e){return '<div class="dxrw"><button type="button" class="btn s dxrow" style="justify-content:flex-start;text-align:left;white-space:normal" data-dxpick="g:'+esc(e[0])+'">'+esc(GPT[e[0]]||e[0])+(e[1]==="R"?' <span class="small muted">related</span>':'')+'</button>'+dxRlBtn("g:"+e[0],GPT[e[0]]||e[0])+'</div>'}).join("")+'</div>';}
  if(m[1].length){h+='<div class="lbl xl dxgrp" style="margin-top:12px">UptoNow</div><div class="stack">'+m[1].map(function(e){return '<div class="dxrw"><button type="button" class="btn s dxrow" style="justify-content:flex-start;text-align:left;white-space:normal" data-dxpick="u:'+esc(e[0])+'">'+esc(UNT[e[0]]||("Topic "+e[0]))+(e[1]==="R"?' <span class="small muted">related</span>':'')+'</button>'+dxRlBtn("u:"+e[0],UNT[e[0]]||("Topic "+e[0]))+'</div>'}).join("")+'</div>';}
  h+='</div>';
  hoSheet(h);
}
document.addEventListener("click",function(e){
  var c=e.target.closest&&e.target.closest("[data-dxclose]");if(c){hoClose();return}
  var r=e.target.closest&&e.target.closest("[data-dxread]");
  if(r){e.preventDefault();e.stopPropagation();dxReadSheet(r.dataset.dxread,r.dataset.dxname||"");return}
  var rl=e.target.closest&&e.target.closest("[data-dxrl]");
  if(rl){e.preventDefault();e.stopPropagation();dxRlToggle(rl.dataset.dxrl,rl.dataset.dxrlt);return}
  var p=e.target.closest&&e.target.closest("[data-dxpick]");
  if(!p)return;e.preventDefault();e.stopPropagation();
  var v=p.dataset.dxpick||"";if(!ldgStart(p,1))return;
  if(v.indexOf("g:")===0){try{openLib(v.slice(2),"add")}catch(x){}return}
  if(v.indexOf("u:")===0){try{localStorage.setItem("wardlog.lib.active","un")}catch(x){}
    var _tid=parseInt(v.slice(2),10);
    var _go=function(){try{setTab("lib");un.view="topic";un.from="add";un.id=_tid;un.path=[];unRender();if(!un.data)unLoad()}catch(x){}};
    if(un.data){_go()}
    else{try{unLoad()}catch(x){}
      var _t0=Date.now(),_iv=setInterval(function(){if(un.data||Date.now()-_t0>9000){clearInterval(_iv);_go()}},200)}}
});
var DXK=[/*DATA line 2694 len 55554*/];
var DXM=[/*DATA line 2695 len 92541*/];
var GPT={"ch1-01":"Gastro-enteritis","ch1-02":"Dyspepsia","ch1-03":"Gastro-esophageal reflux disease (GERD)","ch1-04":"Recent-onset chest pain of suspected cardiac origin","ch1-05":"Headache","ch1-06":"Hematemesis","ch1-07":"Acute severe asthma (Status asthmaticus)","ch1-08":"Hypertensive crisis","ch1-09":"Hypotension","ch1-10":"Diabetic Ketoacidosis (DKA)","ch1-11":"Hyperosmolar Hyperglycemic state (HHS) (Previously known as HONK)","ch1-12":"Hypoglycemia","ch1-13":"Syncope","ch1-14":"Convulsions/seizures/fits","ch1-15":"Using a defibrillator (AED) in unresponsive patient","ch1-16":"Anaphylactic shock","ch1-17":"Fabricated Coma & Syncope","ch1-18":"Patient with Unclear Presentation","ch1-19":"Diagnosis of Death","ch2-01":"Steps of wound management","ch2-02":"Management of animal bite","ch2-03":"Burns","ch2-04":"First aid management of stab injuries","ch2-05":"Prescription for contusions","ch2-06":"Epistaxis (Nosebleed)","ch2-07":"Differential Diagnosis of Acute Abdomen","ch2-08":"Acute Cholecystitis","ch2-09":"Acute intestinal obstruction","ch2-10":"Acute appendicitis","ch2-11":"Acute Pancreatitis","ch2-12":"Ureteric & Renal colic (Renal stones)","ch2-13":"Acute urine retention"};
var UNT=[/*DATA line 2697 len 132911*/];

(function(){var st=setTab;setTab=function(t){var r=st.apply(this,arguments);
  try{var f=document.getElementById("fab");if(f){f.classList.toggle("wlhide",t==="add");f.classList.toggle("wlread",t==="lib"&&un.view==="topic");}}catch(e){}
  return r;};})();
(function(){var ur=unRender;unRender=function(){var r=ur.apply(this,arguments);
  try{var f=document.getElementById("fab");if(f)f.classList.toggle("wlread",un.view==="topic");}catch(e){}
  return r;};})();
function fabHTML(){return '<button type="button" id="fab" aria-label="Case summary" aria-haspopup="dialog"><span class="fic s-mark">S</span><span class="fbadge"></span></button><div id="sheetc"></div><div id="sheet" role="dialog" aria-modal="true" aria-label="Case summary"><div class="grab"><i></i></div><div class="shbody" id="shbody"></div></div>'}
function shHeadline(){
  var age=(draft.age||draft.agein||''), sex=(draft.sex||'');
  var who=(age?age+'-year-old ':'')+(sex==='F'?'woman':sex==='M'?'man':'patient');
  var nm='';
  try{nm=(CP2&&(CP2.N||CP2.nm||CP2.name))||(CPC||'')}catch(e){}
  return who+(nm?' with '+(nm+'').toLowerCase():'');
}
function shHTML(){
  var h='<div class="sumtext" id="shhead"></div>';
  var flags=[];try{if(typeof cpFlags==="function")flags=(cpFlags(draft)||[]).filter(function(x){return x.on})}catch(e){}
  var nowf=flags.filter(function(x){return x.tier==='now'||/act now/i.test(x.tier||'')});
  var restf=flags.filter(function(x){return nowf.indexOf(x)<0});
  if(nowf.length){h+='<h2 class="sh">Act now</h2>';nowf.slice(0,3).forEach(function(f){h+='<div class="shline shflag shj" data-shf="'+f.i+'">'+esc(f.label)+'</div>'});if(nowf.length>3)h+='<div class="shline small muted">+'+(nowf.length-3)+' more</div>'}
  var cant=[];try{cant=(cpRank(draft).cant||[]).slice(0,3)}catch(e){}
  if(cant.length){h+='<h2 class="sh">Cannot miss</h2>';cant.forEach(function(x){h+='<div class="shline shj" data-shd="'+esc((x.d&&x.d.id)||'')+'">'+esc((x.d&&x.d.name)||x.name||'')+'</div>'})}
  try{var FD=shFindings();if(FD.pos.length||FD.neg.length){
    h+='<h2 class="sh">Findings</h2>';
    [['pos','Positive',FD.pos],['neg','Negative',FD.neg]].forEach(function(g){
      if(!g[2].length)return;
      h+='<span class="shk shfind">'+g[1]+'</span>';
      g[2].slice(0,12).forEach(function(f){h+='<div class="shfind shj" data-shc="'+esc(f.id)+'">'+esc(f.t)+'</div>'});
      if(g[2].length>12)h+='<div class="shfind small muted">+'+(g[2].length-12)+' more</div>';
    });
  }}catch(e){}
  if(draft.plan&&draft.plan.length){
    h+='<h2 class="sh">Plan</h2><div class="shplan">';
    var ORDER=['Now','Tests','Treat','Disposition'];
    try{
      ORDER.forEach(function(g){
        var rows=(CP2.PL||[]).filter(function(p){return p.g===g}).sort(function(a,b){return a.p-b.p});
        var ticked=rows.filter(function(p){return draft.plan.indexOf(p.l)>-1});
        if(!ticked.length)return;
        var acts=ticked.filter(function(p){return p.lt!=='proh'}),proh=ticked.filter(function(p){return p.lt==='proh'});
        h+='<div class="lbl xl">'+esc(g)+'</div>';
        acts.forEach(function(p){h+='<div class="shline" data-shl="'+esc(p.l)+'">'+esc(p.l)+(p.c?' <small class="muted">('+esc(p.c)+')</small>':'')+'</div>'});
        if(proh.length){h+='<div class="pband"><div class="pbandh">Do not</div>'+proh.map(function(p){return '<div class="shline">'+esc(p.l)+'</div>'}).join('')+'</div>'}
      });
    }catch(e){h+='<div class="shline small muted">Plan unavailable</div>'}
    h+='</div>';
  }else{
    h+='<h2 class="sh">Plan</h2><div class="shplan">';
    h+='<div class="shline small muted">No plan items selected yet</div>';
    try{
      var SUG=(CP2.PL||[]);
      if(SUG.length){
        h+='<details class="sugplan"><summary class="sugsum">Suggested plan ('+SUG.length+' line'+(SUG.length===1?'':'s')+')</summary>';
        h+='<div class="sugbody"><div class="sugnote">Suggestions only. Nothing here is part of the case until you tick it.</div>';
        ['Now','Tests','Treat','Disposition'].forEach(function(g){
          var rows=SUG.filter(function(p){return p.g===g}).sort(function(a,b){return a.p-b.p});
          if(!rows.length)return;
          h+='<div class="lbl xl">'+esc(g)+'</div>';
          rows.forEach(function(p){h+='<div class="shline muted">'+esc(p.l)+(p.c?' <small>('+esc(p.c)+')</small>':'')+'</div>'});
        });
        h+='</div></details>';
      }
    }catch(e){}
    h+='</div>';
  }
  if(restf.length){h+='<h2 class="sh">Also watch</h2>';restf.forEach(function(f){h+='<div class="shline shj" data-shf="'+f.i+'">'+esc(f.label)+'</div>'})}
  h+='<h2 class="sh">Full summary</h2><div class="sumtext" id="shfull" style="white-space:pre-wrap"></div>';
  h+='<div style="margin-top:12px"><button type="button" class="chip sm" id="shcopy">Copy for handover</button> <button type="button" class="chip sm" id="shcopy2">Copy summary only</button> <button type="button" class="chip sm" id="shprint">Print or save as PDF</button></div>';
  h+='<div style="margin-top:10px"><button type="button" class="chip sm" id="shclose">Close</button></div>';
  return h;
}
function shRefresh(){
  var b=document.getElementById('shbody');if(!b)return;
  b.innerHTML=shHTML();
  var hd=document.getElementById('shhead');if(hd)hd.textContent=shHeadline();
  var fu=document.getElementById('shfull');try{if(fu)fu.textContent=sumText(draft)}catch(e){}
  var cp=document.getElementById('shcopy');if(cp)cp.onclick=function(){copyText(shHandover()).then(function(ok){toast(ok?'Handover copied':'Copy failed')})};
  var pr=document.getElementById('shprint');if(pr)pr.onclick=function(){shClose();setTimeout(function(){printNote(draft)},300)};
  var cp2=document.getElementById('shcopy2');if(cp2)cp2.onclick=function(){copyText(sumText(draft)).then(function(ok){toast(ok?'Summary copied':'Copy failed')})};
  var cl=document.getElementById('shclose');if(cl)cl.onclick=function(){shClose()};
  var sb=document.getElementById('shbody');
  if(sb&&!sb.__shwired){sb.__shwired=1;sb.addEventListener('click',function(e){var t=e.target.closest('[data-shl]');if(t){shJump(t.getAttribute('data-shl'));return}
    t=e.target.closest('[data-shf]');if(t){shJump2('[data-cprf="'+t.getAttribute('data-shf')+'"]');return}
    t=e.target.closest('[data-shd]');if(t){var di=t.getAttribute('data-shd');shJump2('[data-cpdx="'+di+'"]','[data-sec="ddx"]');return}
    t=e.target.closest('[data-shc]');if(t){shJump2('[data-cp="'+t.getAttribute('data-shc')+'"]')}})}
}
function shFindings(){
  var out={pos:[],neg:[]};
  if(typeof cpIs!=="function"||!cpIs(draft))return out;
  CP2.H.concat(CP2.E).forEach(function(x){
    if(x.hs)return;
    if(/^Tests/.test(x.group||''))return;
    if(cpPres(draft,x.id)){var p=String(x.phrase_pos||'').trim();if(p)out.pos.push({id:x.id,t:p.charAt(0).toUpperCase()+p.slice(1)})}
    else if(cpAbs(draft,x.id)){var n=String(cpNegP(x)||'').trim();if(n)out.neg.push({id:x.id,t:n.charAt(0).toUpperCase()+n.slice(1)})}
  });
  return out;
}
function shJump2(sel,fallback){
  shClose();
  setTimeout(function(){
    var b=null;try{b=document.querySelector(sel)}catch(e){}
    if(!b&&fallback){try{b=document.querySelector(fallback)}catch(e){}}
    if(!b)return;
    try{
      var card=b.closest('details.card')||b.closest('.card');
      if(card){if(typeof coach!=="undefined"&&coach&&typeof stepOf==="function"){var st=stepOf(card);if(st>0&&st!==step){step=st;coachApply()}}
        if(card.tagName==='DETAILS')card.open=true}
    }catch(e){}
    try{b.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){b.scrollIntoView()}
    b.classList.add('flash');setTimeout(function(){b.classList.remove('flash')},1400);
  },240);
}
function shHandover(){
  var L=[],h=shHeadline();if(h)L.push(h.charAt(0).toUpperCase()+h.slice(1)+'.');
  try{
    var fl=(cpFlags(draft)||[]).filter(function(x){return x.on});
    var nw=fl.filter(function(x){return x.tier==='now'||/act now/i.test(x.tier||'')}),rs=fl.filter(function(x){return nw.indexOf(x)<0});
    if(nw.length)L.push('Act now: '+nw.map(function(f){return f.label}).join('; ')+'.');
    var cant=(cpRank(draft).cant||[]).map(function(x){return (x.d&&x.d.name)||x.name||''}).filter(Boolean);
    if(cant.length)L.push('Cannot miss: '+cant.join('; ')+'.');
    if(rs.length)L.push('Also watch: '+rs.map(function(f){return f.label}).join('; ')+'.');
  }catch(e){}
  L.push('');L.push(sumText(draft));
  try{
    if(draft.plan&&draft.plan.length){
      var pl=[];
      ['Now','Tests','Treat','Disposition'].forEach(function(g){
        var rows=(CP2.PL||[]).filter(function(p){return p.g===g&&draft.plan.indexOf(p.l)>-1}).sort(function(a,b){return a.p-b.p});
        if(rows.length)pl.push(g+': '+rows.map(function(p){return (p.lt==='proh'?'do not ':'')+p.l}).join('; ')+'.');
      });
      if(pl.length){L.push('');L.push('Plan');pl.forEach(function(x){L.push(x)})}
    }
  }catch(e){}
  return L.join('\n');
}
function shJump(l){
  shClose();
  setTimeout(function(){
    var b=null;
    try{b=document.querySelector('[data-cpl="'+String(l).replace(/"/g,'\\"')+'"]')}catch(e){}
    if(!b){try{b=document.querySelector('[data-cpl]')}catch(e){}}
    if(!b)return;
    try{b.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){b.scrollIntoView()}
    b.classList.add('flash');
    setTimeout(function(){b.classList.remove('flash')},1400);
  },240);
}
function shStops(){var h=window.innerHeight;return [Math.round(h*0.35),Math.round(h*0.62),Math.round(h*0.92)]}
function shStopGet(){try{var v=parseInt(localStorage.getItem('sheetStop')||'',10);return (v>=0&&v<=2)?v:1}catch(e){return 1}}
function shStopSet(i){try{localStorage.setItem('sheetStop',String(i))}catch(e){}}
function shApplyStop(i,animate){
  var sh=document.getElementById('sheet');if(!sh)return;
  var st=shStops(),h=st[Math.max(0,Math.min(2,i))];
  sh.style.transition=animate?'height .26s cubic-bezier(.22,.9,.3,1)':'none';
  sh.style.height=h+'px';
  window.__shStop=i;
}
function shWireDrag(){
  var sh=document.getElementById('sheet');if(!sh||sh.__drag)return;sh.__drag=1;
  var startY=0,startH=0,lastY=0,lastT=0,vel=0,moved=false;
  var shDragFromHandle=false;
  sh.addEventListener('touchstart',function(e){
    shDragFromHandle=false;startY=0;
    if(e.touches.length!==1)return;
    if(!(e.target.closest&&e.target.closest('.grab')))return;
    shDragFromHandle=true;sh.__dragging=true;
    var t=e.touches[0];startY=lastY=t.clientY;startH=sh.getBoundingClientRect().height;
    lastT=Date.now();vel=0;moved=false;sh.style.transition='none';
  },{passive:true});
  sh.addEventListener('touchmove',function(e){
    if(!startY||!shDragFromHandle)return;
    if(e.cancelable)e.preventDefault();
    var t=e.touches[0],dy=startY-t.clientY;
    var st=shStops(),minH=st[0]*0.55,maxH=st[2];
    var h=startH+dy;
    if(h>maxH)h=maxH+(h-maxH)*0.35;
    if(h<minH)h=minH-(minH-h)*0.35;
    if(Math.abs(dy)>4)moved=true;
    sh.style.height=Math.max(40,h)+'px';
    var now=Date.now();if(now>lastT){vel=(lastY-t.clientY)/Math.max(1,now-lastT);lastY=t.clientY;lastT=now}
  },{passive:false});
  sh.addEventListener('touchcancel',function(){
    if(!startY&&!shDragFromHandle)return;
    startY=0;shDragFromHandle=false;moved=false;vel=0;
    if(sh.__dragging){sh.__dragging=false;try{shApplyStop(shStopGet(),true)}catch(e){}}
  });
  sh.addEventListener('touchend',function(){
    if(!startY||!shDragFromHandle)return;
    startY=0;shDragFromHandle=false;sh.__dragging=false;
    if(moved)window.__shDraggedAt=Date.now();
    var st=shStops(),h=sh.getBoundingClientRect().height;
    if(h<st[0]*0.85){shClose();return}
    var v=Math.max(-2,Math.min(2,vel||0));
    var target=h+v*140;
    var best=0,bd=1e9;
    st.forEach(function(x,i){var d=Math.abs(x-target);if(d<bd){bd=d;best=i}});
    if(!moved&&typeof window.__shStop==='number')best=window.__shStop;
    shApplyStop(best,true);shStopSet(best);
  });
}
function shOpen(){
  var f=document.getElementById('fab');if(f)f.classList.add('sheetopen');
  try{shWireDrag();shApplyStop(shStopGet(),false)}catch(e){}
  var _ic=document.querySelector('#fab .fic');if(_ic){_ic.textContent='\u00D7';_ic.classList.add('close-mark')}
  var sh=document.getElementById('sheet'),c=document.getElementById('sheetc'),f=document.getElementById('fab');
  if(!sh)return;shRefresh();sh.classList.add('on');c.classList.add('on');if(f)f.classList.add('open');
}
function shClose(){
  var sh=document.getElementById('sheet'),c=document.getElementById('sheetc'),f=document.getElementById('fab');
  if(!sh)return;sh.classList.remove('on');c.classList.remove('on');
  if(f){f.classList.remove('open');f.classList.remove('sheetopen');var _ic=document.querySelector('#fab .fic');if(_ic){_ic.textContent='S';_ic.classList.remove('close-mark')}}
  try{fabNoCover()}catch(e){}
}
window.addEventListener("scroll",function(){try{fabAvoid()}catch(e){}},{passive:true}); /* fabAvoid-scroll */try{if(!window.__fabTick){window.__fabTick=setInterval(function(){try{fabAvoid()}catch(e){}},500)}}catch(e){} /* fabAvoid-tick */
function fabMount(){
  if(!document.getElementById('fab')){
    var d=document.createElement('div');d.innerHTML=fabHTML();document.body.appendChild(d);
    var f=document.getElementById('fab');
    f.addEventListener('click',function(){if(window.__fabMoved){window.__fabMoved=false;return} /* fabMovedGuard */if(window.__shDraggedAt&&Date.now()-window.__shDraggedAt<350)return; /* shDragGuard */var sh=document.getElementById('sheet');if(sh&&sh.classList.contains('on'))shClose();else shOpen()});
    document.getElementById('sheetc').addEventListener('click',shClose);
    /* fabDragXY: draggable on both axes, remembers the spot */
    var sx=0,sy=0,ox=0,oy=0,moved=false,dragging=false;
    f.addEventListener('pointerdown',function(e){
      if(f.classList.contains('sheetopen'))return;
      var r=f.getBoundingClientRect();
      sx=e.clientX;sy=e.clientY;ox=r.left;oy=r.top;moved=false;dragging=true;
      try{f.setPointerCapture(e.pointerId)}catch(err){}
      f.style.transition='none';
    });
    f.addEventListener('pointermove',function(e){
      if(!dragging)return;
      var dx=e.clientX-sx,dy=e.clientY-sy;
      if(!moved&&(Math.abs(dx)>6||Math.abs(dy)>6))moved=true;
      if(!moved)return;
      var r=f.getBoundingClientRect(),w=r.width,h=r.height;
      var nl=Math.max(6,Math.min(window.innerWidth-w-6,ox+dx));
      var nt=Math.max(6,Math.min(window.innerHeight-h-6,oy+dy));
      f.style.left=nl+'px';f.style.right='auto';f.style.top=nt+'px';f.style.bottom='auto';
    });
    function fabDragEnd(e){
      if(!dragging)return;dragging=false;f.style.transition='';
      if(!moved)return;
      window.__fabMoved=true;setTimeout(function(){window.__fabMoved=false},350);
      var r=f.getBoundingClientRect();
      var toLeft=(r.left+r.width/2)<window.innerWidth/2;
      var y=Math.max(96,Math.round(window.innerHeight-r.bottom));
      try{localStorage.setItem('fabPos',JSON.stringify({side:toLeft?'left':'right',y:y}))}catch(err){}
      FABSIDE=toLeft?'left':'right';
      f.style.top='auto';
      f.style.bottom='calc(env(safe-area-inset-bottom) + '+y+'px)';
      f.style.left=toLeft?'16px':'auto';f.style.right=toLeft?'auto':'16px';
      try{fabNoCover()}catch(err){}
    }
    f.addEventListener('pointerup',fabDragEnd);
    f.addEventListener('pointercancel',fabDragEnd);
    function fabRestorePos(){
      try{
        var p=JSON.parse(localStorage.getItem('fabPos')||'null');
        if(!p)return;
        FABSIDE=p.side==='left'?'left':'right';
        f.style.top='auto';
        f.style.bottom='calc(env(safe-area-inset-bottom) + '+(p.y||96)+'px)';
        f.style.left=FABSIDE==='left'?'16px':'auto';
        f.style.right=FABSIDE==='left'?'auto':'16px';
      }catch(err){}
    }
    window.__fabRestorePos=fabRestorePos;
    /* the sheet body scrolls; only the handle drag or the close mark dismisses the sheet */
    /* hide while a field has focus */
    document.addEventListener('focusin',function(e){var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT')){var ff=document.getElementById('fab');if(ff)ff.classList.add('kb')}});
    document.addEventListener('focusout',function(){var ff=document.getElementById('fab');if(ff)ff.classList.remove('kb')});
    /* recede during scroll */
    var to=null;
    window.addEventListener('scroll',function(){var ff=document.getElementById('fab');if(!ff)return;ff.classList.add('scrolling');clearTimeout(to);to=setTimeout(function(){ff.classList.remove('scrolling');try{fabNoCover()}catch(e){}},700)},{passive:true});
  }
  var f2=document.getElementById('fab');
  if(f2){f2.classList.add('show');fabPlace()}
  try{if(window.__fabRestorePos)window.__fabRestorePos()}catch(e){}
  fabUpdate();fabAvoid();
}

function sumHTML(){return ""}
function durHTML(){
  var u=DURU.indexOf(draft.du)>-1?draft.du:"Days", mx=DURMAX[u], n=parseFloat(draft.dn), sv=isNaN(n)?0:Math.min(n,mx);
  return '<div class="dur"><label for="dnnum">Duration of the complaint</label>'+
    '<div class="durbar durrow"><input type="number" id="dnnum" inputmode="decimal" min="0" step="any" data-f="dn" value="'+esc(draft.dn)+'" placeholder="0" aria-label="Duration number">'+
    seg("du",DURU,draft.du)+'</div></div>';
}
function fhHTML(){
  return sec("fh","t-fh","Family history",'<div id="cpfh"></div>'+seg("fh",["Present","Absent"],draft.fh)+
   '<div id="fhwrap" class="'+(draft.fh==="Present"?"":"hide")+'" style="margin-top:8px"><textarea data-f="fht" placeholder="Who, what, at what age...">'+esc(draft.fht)+'</textarea></div>');
}
function labsHTML(){return sec("lab","t-lab","Previous labs",'<textarea data-f="pl" placeholder="Date, test, result (e.g. Hb 9.1 in 3/2026)">'+esc(draft.pl)+'</textarea>')}
function imgHTML(){return sec("img","t-img","Previous imaging",'<textarea data-f="pi" placeholder="Date, study, finding (e.g. Echo 2025: EF 40%)">'+esc(draft.pi)+'</textarea>')}
function renderHx(k){
  var el=$(k==="pm"?"#pmh":"#psh"); if(!el)return;
  if(k==="pm"&&cpIs(draft)){cpPmh();return}
  var list=k==="pm"?PMH:PSH, m=draft[k]||{};
  var h='<div class="chips">';
  var custom=Object.keys(m).filter(function(t){return list.indexOf(t)<0});
  list.concat(custom).forEach(function(t){var st=m[t];h+='<button type="button" class="chip sm'+(st===1?" on":(st===2?" neg":""))+'" data-hx="'+k+'" data-t="'+esc(t)+'">'+esc(t)+'</button>'});
  h+=othBtn(k)+'</div>'+orow(k);
  if(k==="pm")h+='<label style="margin-top:10px">Current drugs / allergies</label><input type="text" data-f="meds" value="'+esc(draft.meds)+'" placeholder="e.g. aspirin, warfarin; allergy to penicillin" autocomplete="off">';
  el.innerHTML=sec(k==="pm"?"pmh":"psh",k==="pm"?"t-pmh":"t-psh",(k==="pm"?"Past medical history":"Past surgical history")+' <span class="x small muted">1 tap present &middot; 2 absent</span>',h);
}
function cleanMap(m){
  var out={};if(!m||typeof m!=="object")return out;
  Object.keys(m).forEach(function(t){var tt=String(t).replace(/\s+/g," ").trim().slice(0,60),st=m[t];if(tt&&(st===1||st===2))out[tt]=st});
  return out;
}
function vitalsHTML(){
  return sec("vit","t-vit",'Vitals <span class="x"><button type="button" class="chip sm'+(draft.vn?" on":"")+'" id="vnbtn" data-act="vnormal">&#10003; All normal</button></span>',
   '<div class="vit">'+VITS.map(function(v){
      var val=(draft.v||{})[v[0]]; val=(val===undefined?"":val);
      return '<div><label>'+esc(v[0]==="rbs"?"RBS "+(draft.ru==="mmol/L"?"mmol/L":"mg/dL"):v[1])+'</label><input type="number" inputmode="decimal" step="any" data-vit="'+v[0]+'" value="'+esc(val)+'" class="'+(vitAbn(v[0],val,draft.age,draft.ru)?"abn":"")+'"></div>';
    }).join("")+'</div><div style="margin-top:10px"><div class="lbl" style="margin-top:0">RBS unit</div>'+seg("ru",["mg/dL","mmol/L"],draft.ru||"mg/dL")+'</div><p class="hint" id="vhint">'+esc(vitHint(draft.age))+'</p>');
}
function fuHTML(){
  return sec("fu","t-fu","Follow-up",'<div id="fulist"></div>'+
   '<div class="row" style="margin-top:8px"><input id="funew" placeholder="Add an update (e.g. CXR done, improving)" autocomplete="off"><button type="button" class="btn mini" data-act="fuadd">Add</button></div>'+
   '<p class="hint">'+(draft.id?"Updates are saved to this case immediately.":"Saved when you press Save case.")+'</p>'+
   '<div id="outwrap" class="'+(draft.status==="Closed"?"":"hide")+'" style="margin-top:10px"><label>Outcome</label>'+seg("outcome",OUTCOMES,draft.outcome)+'</div>');
}
function renderFU(){
  var el=$("#fulist"); if(!el)return;
  el.innerHTML=draft.fu.length?draft.fu.map(function(f,i){
    return '<div class="fu"><span class="fd">'+esc(fmtDate(f.d))+'</span><span class="ft">'+esc(f.t)+'</span><button type="button" class="xbtn" data-fudel="'+i+'" aria-label="Delete">&#10005;</button></div>';
  }).join(""):'<div class="small muted">No updates yet.</div>';
}
function syncFU(){
  if(!draft.id)return;
  var c=cases.find(function(x){return x.id===draft.id}); if(!c)return;
  c.fu=draft.fu.map(function(f){return {d:f.d,t:f.t}}); c.updated=Date.now();
  persist(); toast("Follow-up saved");
}
function addFU(){
  var inp=$("#funew"), t=(inp.value||"").trim();
  if(!t){toast("Type the update first");return}
  draft.fu.push({d:today(),t:t}); inp.value=""; renderFU(); syncFU();
}
function lastTouch(c){var l=c.date||"";(c.fu||[]).forEach(function(f){if(f.d>l)l=f.d});return l}
function daysSince(s){var a=new Date(s+"T00:00:00"),b=new Date(today()+"T00:00:00");if(isNaN(a))return 0;return Math.round((b-a)/86400000)}
function vitPills(c){
  var h="";
  if(c.vn&&(vitAny(c)||c.vnk))h+='<span class="pill">Vitals normal</span>';
  VITS.forEach(function(x){var v=(c.v||{})[x[0]];if(v!==undefined&&v!==""&&vitAbn(x[0],v,c.age,c.ru))h+='<span class="pill red">'+esc(x[2]+" "+v+(x[0]==="rbs"?" "+(c.ru==="mmol/L"?"mmol/L":"mg/dL"):""))+'</span>'});
  return h;
}
function vitAny(c){var v=(c&&c.v)||{};for(var i=0;i<VITS.length;i++){var x=v[VITS[i][0]];if(x!==undefined&&x!==null&&String(x).trim()!=="")return true}return false}
function csvVit(c){
  if(c.vn&&(vitAny(c)||c.vnk))return "All normal";
  var o=[];VITS.forEach(function(x){var v=(c.v||{})[x[0]];if(v!==undefined&&v!=="")o.push(x[2]+" "+v+(x[0]==="rbs"?" "+(c.ru==="mmol/L"?"mmol/L":"mg/dL"):""))});
  return o.join(", ");
}
function renderList(){
  var list=filtered(), el=$("#clist");if(!el)return;
  if(!list.length){el.innerHTML='<div class="empty">'+(cases.length?"No cases match this search.":"No cases yet. Add your first one from New.")+'</div>'+(cases.length?'<button class="btn s" data-xact="clearsearch" style="width:100%;margin-top:8px">Clear search</button>':"");return}
  var cnt=(q.trim()||filter!=="All"||lbF)?'<div class="small muted" style="margin:0 0 6px">'+list.length+' of '+cases.length+' case'+(cases.length===1?'':'s')+'</div>':'';
  el.innerHTML=cnt+list.map(function(c){
    var meta2=[ageShow(c),c.sex,c.setting].filter(Boolean).join(" · "), st=gstats(c), q=qaText(c), pills="";
    String(c.tags||"").split(",").map(function(t){return t.trim()}).filter(Boolean).slice(0,4).forEach(function(t){pills+='<span class="pill">#'+esc(t)+'</span>'});
    if(c.role)pills+='<span class="pill acc">'+esc(c.role)+'</span>';if(c.sv&&c.role!=="Observed")pills+='<span class="pill">'+esc(c.sv)+'</span>';
    pills+='<span class="pill">'+esc(meta2)+'</span>';
    if(durText(c))pills+='<span class="pill">'+esc(durText(c))+'</span>';
    if(c.status==="Closed"&&c.outcome)pills+='<span class="pill acc">'+esc(c.outcome)+'</span>';
    if(st){pills+='<span class="pill">✓ '+st.done+'/'+st.total+'</span>';if(st.flags.length)pills+='<span class="pill red">Flags '+st.flags.length+'</span>'}
    pills+=vitPills(c);
    lbNames(c).forEach(function(n){pills+='<span class="pill acc">📒 '+esc(n)+'</span>'});
    if(c.fu&&c.fu.length)pills+='<span class="pill">📝 '+c.fu.length+'</span>';
    var ur=(c.rd||[]).filter(function(r){return !r.done}).length; if(ur)pills+='<span class="pill">📖 '+ur+'</span>';
    if(c.status==="Open"){var ds=daysSince(lastTouch(c));if(ds>=2)pills+='<span class="pill red">No update '+ds+'d</span>'}
    var qline=(q.pos.length||q.neg.length)?'<div class="note">'+(q.pos.length?'+ '+esc(q.pos.join(", ")):'')+(q.pos.length&&q.neg.length?' · ':'')+(q.neg.length?'− '+esc(q.neg.join(", ")):'')+'</div>':'';
    return '<div class="item" data-edit="'+esc(c.id)+'">'+
      '<div class="top"><span>'+esc(fmtDate(c.date))+'</span><span>'+esc(c.tag||"no code")+'</span><span class="sp"></span>'+
      '<span class="st '+(c.status==="Open"?"open":"closed")+'" role="img" aria-label="Status: '+esc(c.status)+'">'+esc(c.status)+'</span></div>'+
      '<div class="dx">'+esc(ccLabel(c)||c.dx||"(no complaint)")+'</div>'+
      dxLine(c)+
      '<div>'+pills+'</div>'+qline+
      (c.notes&&!/(\d[\s-]?){7,}/.test(c.notes)?'<div class="note">'+esc(c.notes.length>140?c.notes.slice(0,140)+"…":c.notes)+'</div>':'')+
    '</div>';
  }).join("");
}
function outcomeCard(){
  var closed=cases.filter(function(c){return c.status==="Closed"});
  if(!closed.length)return "";
  var m={};closed.forEach(function(c){var k=c.outcome||"Not recorded";m[k]=(m[k]||0)+1});
  var rows=OUTCOMES.concat(["Not recorded"]).filter(function(k){return m[k]}).map(function(k){return [k,m[k]]});
  return '<div class="card"><h2>Outcomes (closed cases)</h2>'+bars(rows)+'</div>';
}
function usage(){var u={};cases.forEach(function(c){if(c.cc&&c.cc!=="Other")u[c.cc]=(u[c.cc]||0)+1});return u}
function byUse(list,u){return list.map(function(x,i){return {x:x,i:i,n:u[x]||0}}).sort(function(a,b){return b.n-a.n||a.i-b.i})}
function ccChip(x){if(CCRET[x])return "";return '<button type="button" class="chip'+(draft.cc===x?" on":"")+'" data-cc="'+esc(x)+'">'+esc(x)+'</button>'}
function renderCC(){
  var u=usage(), s=ccq.trim().toLowerCase(), html="";
  $("#ccsel").innerHTML=draft.cc?'<div class="ccsel"><span class="small">Selected</span><b>'+esc(draft.cc)+'</b><button type="button" class="xbtn" data-act="ccclear" aria-label="Clear">&#10005;</button></div>':"";
  if(s){
    var m=byUse(COMPLAINTS,u).filter(function(o){return o.x.toLowerCase().indexOf(s)>-1||ccRetHit(o.x,s)||ccRenHit(o.x,s)});
    html=m.length?'<div class="chips">'+m.map(function(o){return ccChip(o.x)}).join("")+'</div>':'<div class="small muted">No match. Use Other.</div>';
  }else if(draft.cc&&draft.cc!=="Other"&&!window._ccch){
    html='<div class="chips"><button type="button" class="chip grp" data-act="ccchange">Change complaint</button></div>';
  }else{
    var fr=byUse(COMPLAINTS,u).filter(function(o){return o.n>0}).slice(0,6);
    if(fr.length)html+='<div class="lbl">Frequent</div><div class="chips">'+fr.map(function(o){return ccChip(o.x)}).join("")+'</div>';
    var gs=GROUPS.map(function(g,i){var n=0;g.i.forEach(function(x){n+=u[x]||0});return {g:g,i:i,n:n}}).sort(function(a,b){return b.n-a.n||a.i-b.i});
    html+='<div class="lbl">Groups</div><div class="strip">'+gs.map(function(o){
      return '<button type="button" class="chip grp'+(openGroup===o.g.n?" on":"")+'" data-grp="'+esc(o.g.n)+'">'+esc(o.g.n)+' <small>'+o.g.i.length+'</small></button>'}).join("")+'</div>';
    if(openGroup){
      var g=GROUPS.filter(function(x){return x.n===openGroup})[0];
      if(g)html+='<div class="lbl">'+esc(g.n)+'</div><div class="chips">'+byUse(g.i,u).map(function(o){return ccChip(o.x)}).join("")+'</div>';
    }
  }
  html+='<div class="chips" style="margin-top:10px">'+ccChip("Other")+'</div>';
  $("#ccarea").innerHTML=html;
}
var CCREN={"Wound, stab or gunshot wound":"Wound: penetrating trauma","Wound or soft-tissue injury":"Wound: soft tissue, bite, crush"};
function ccRenHit(x,s){if(!s||s.length<3)return false;for(var r in CCREN){if(CCREN[r]===x&&r.toLowerCase().indexOf(s)>-1)return true}return false}
function selectCC(v){
  v=ccBase(v);v=CCREN[v]||v;
  var _sm=draft.cc===v?"":plSexCC(draft.sex,v);if(_sm){toast(_sm);return}
  var prev=draft.cc;
  draft.cc=(draft.cc===v)?"":v;
  if(draft.cc!==prev){draft.chk=[];draft.qa={};draft.hs={};draft.cu={}}
  openGroup="";window._ccch=0;
  $("#ccotherwrap").classList.toggle("hide",draft.cc!=="Other");
  renderCC();
  renderGuide();
  renderFindings();
  coachApply();
  if(draft.cc==="Other"){var oi=$("#ccotherwrap input");if(oi)oi.focus()}
  else if(draft.cc&&draft.cc!==prev){try{var _du=document.querySelector(".dur");if(_du)_du.scrollIntoView({behavior:"smooth",block:"center"})}catch(e){}}
}
var lbF="",sortBy="new";
var CSC={};
function csNote(c){var k=c.id+"|"+(c.updated||0);if(CSC[k]!==undefined)return CSC[k];var t="";try{t=sumText(c)}catch(e){}if(Object.keys(CSC).length>800)CSC={};CSC[k]=t;return t}
function csHay(){}
function filtered(){
  var s=q.trim().toLowerCase();
  return cases.filter(function(c){
    if(filter!=="All"&&c.status!==filter)return false;
    if(lbF==="none"){if((c.lbk||[]).some(function(k){return lbById(k.l)}))return false}else if(lbF&&!(c.lbk||[]).some(function(k){return k.l===lbF}))return false;
    if(!s)return true;
    var hay=[c.tag,(c.tags||""),c.dx,ccLabel(c),c.notes,c.setting,c.role,c.outcome,(c.plan||[]).join(" "),(c.fu||[]).map(function(f){return f.t}).join(" "),qaText(c).pos.join(" "),qaText(c).neg.join(" "),(c.cu&&c.cu.R?Object.keys(c.cu.R).join(" "):""),c.meds,c.pl,c.pi,c.fht,(c.ddx||[]).join(" "),c.fdx,c.lp,(c.rd||[]).map(function(r){return r.t}).join(" "),Object.keys(c.pm||{}).join(" "),Object.keys(c.ps||{}).join(" "),csNote(c)].join(" ").toLowerCase().replace(/\s+/g," ");
    return s.split(/\s+/).every(function(w){return hay.indexOf(w)>-1});
  }).sort(function(a,b){
    if(sortBy==="old"&&a.date!==b.date)return a.date<b.date?-1:1;
    if(sortBy==="open"&&a.status!==b.status)return a.status==="Open"?-1:1;
    if(sortBy==="cc"){var x=(ccLabel(a)||"").toLowerCase(),y=(ccLabel(b)||"").toLowerCase();if(x!==y)return x<y?-1:1}
    if(a.date!==b.date)return a.date<b.date?1:-1;
    return (b.created||0)-(a.created||0);
  });
}
function backupStale(){
  if(!cases.length)return false;
  if(!meta.lastBackup)return true;
  return Date.now()-meta.lastBackup>7*86400000;
}
function renderCases(){
  if(!cases.length){$("#v-cases").innerHTML='<div class="card"><div class="empty">No cases yet.</div><button class="btn" data-xact="newcase" style="width:100%">Start a new case</button></div>';return}
  $("#v-cases").innerHTML=
   (backupStale()?'<div class="warn" style="margin:0 0 10px;cursor:pointer" data-tab-go="bk">No backup yet. Tap to save one.</div>':'')+
   '<div class="card"><h2>Cases</h2>'+
   '<input type="search" id="csearch" placeholder="Search code, complaint, diagnosis, findings" value="'+esc(q)+'">'+
   '<div style="margin-top:8px">'+seg("filter",["All","Open","Closed"],filter)+'</div>'+
   '<label class="lbf">Sort<select id="sortsel">'+[["new","Newest first"],["old","Oldest first"],["open","Open first"],["cc","Complaint A to Z"]].map(function(o){return '<option value="'+o[0]+'"'+(sortBy===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select></label>'+
   (savedF.length||q||filter!=="All"||lbF||sortBy!=="new"?'<div class="sfrow">'+savedF.map(function(f){return '<span class="sfchip"><button type="button" data-sf="'+esc(f.id)+'">'+esc(f.name)+'</button><button type="button" class="sfx" data-sfdel="'+esc(f.id)+'" aria-label="Remove saved view">×</button></span>'}).join('')+'<button type="button" class="sfadd" data-sfadd="1">+ Save this view</button></div>':'')+
   (LB.logbooks.length?'<label class="lbf">Logbook<select id="lbfsel"><option value="">All cases</option><option value="none"'+(lbF==="none"?" selected":"")+'>Not counted anywhere</option>'+LB.logbooks.map(function(l){return '<option value="'+l.id+'"'+(lbF===l.id?" selected":"")+'>Counts in '+esc(l.name)+'</option>'}).join("")+'</select></label>':'')+'</div>'+
   '<div id="clist"></div>';
  renderList();
}
function count(key,order){
  var m={};cases.forEach(function(c){var k=(key==="cc"?ccLabel(c):c[key])||"Not set";m[k]=(m[k]||0)+1});
  var rows=order.filter(function(k){return m[k]}).map(function(k){return [k,m[k]]});
  Object.keys(m).forEach(function(k){if(order.indexOf(k)<0)rows.push([k,m[k]])});
  if(key==="cc")rows.sort(function(a,b){return b[1]-a[1]});
  return rows;
}
function bars(rows){
  var mx=Math.max.apply(null,rows.map(function(r){return r[1]}).concat([1]));
  return rows.map(function(r){return '<div class="bar"><div class="n">'+esc(r[0])+'</div><div class="tr"><i style="width:'+Math.round(r[1]/mx*100)+'%"></i></div><div class="v">'+r[1]+'</div></div>'}).join("");
}
function svCard(){
  var pr=LEVELS.map(function(l){return [l,cases.filter(function(c){return c.sv===l}).length]});pr.push(["Not set",cases.filter(function(c){return !c.sv}).length]);
  return '<div class="card"><h2>Supervision</h2>'+bars(pr)+'<p class="hint">Cases with no role picked count as Not set.</p></div>';
}
function renderLog(){
  var open=cases.filter(function(c){return c.status!=="Closed"}).length;
  var el=$("#v-log");
  if(!cases.length){el.innerHTML=lbListHTML()+'<div class="card"><div class="empty">Your log fills up as you add cases.</div></div>';return}
  el.innerHTML=lbListHTML()+
   '<div class="stat"><div><b>'+cases.length+'</b><span>Total</span></div><div><b>'+open+'</b><span>Open</span></div><div><b>'+(cases.length-open)+'</b><span>Closed</span></div></div>'+
   readCard()+'<div class="card"><h2>By chief complaint</h2>'+bars(count("cc",COMPLAINTS))+'</div>'+
   '<div class="card"><h2>My role</h2>'+bars(count("role",ROLES))+'</div>'+svCard()+
   '<div class="card"><h2>By setting</h2>'+bars(count("setting",SETTINGS))+'</div>'+outcomeCard()+ddxCard();
}
function appearHTML(){
  var t=document.documentElement.getAttribute("data-theme")||"light",f=document.documentElement.getAttribute("data-fs")||"";
  function g(a,o,cur){return '<div class="seg">'+o.map(function(x){return '<button type="button" data-xact="'+a+'" data-v="'+x[0]+'" class="'+(cur===x[0]?"on":"")+'">'+x[1]+'</button>'}).join("")+'</div>'}
  return lockHTML()+'<div class="card"><h2>Appearance</h2><div class="lbl" style="margin-top:0">Theme</div>'+g("theme",[["light","Light"],["dark","Dark"],["auto","Match phone"]],t)+'<div class="lbl">Text size</div>'+g("fs",[["","Normal"],["large","Large"]],f)+'</div>';
}
function renderBk(){
  var lb=meta.lastBackup?new Date(meta.lastBackup).toLocaleString("en-GB"):"never";
  $("#v-bk").innerHTML=appearHTML()+
   '<div class="card"><h2>Case form</h2><div class="chips"><button type="button" class="chip'+(coach?" on":"")+'" data-xact="setmode" data-v="coach">Coach</button><button type="button" class="chip'+(coach?"":" on")+'" data-xact="setmode" data-v="form">Full form</button></div><p class="small muted" style="margin:6px 0 0">Coach walks you through six steps. Full form shows everything on one page.</p></div>'+
   '<div class="card"><h2>App version</h2><p class="small" style="margin:0 0 8px">Version <b>'+esc(window.APPV||"?")+'</b></p><button class="btn" id="updnow" onclick="wlUpdateNow()">Update now</button><p class="small muted" style="margin:6px 0 0">Updates the app. Your cases are kept.</p></div>'+
   '<div class="card"><h2>Backup</h2>'+
   '<p class="small muted" style="margin-top:0">Cases are stored only in this browser on this phone. Clearing browser data or changing phones erases them. Export a backup regularly.</p>'+
   '<p class="small">Last backup: <b>'+esc(lb)+'</b></p>'+
   '<div class="stack">'+
     '<button class="btn" data-xact="exportpick">Export</button>'+'</div><div class="stack hide">'+
     '<button class="btn" data-act="exp-json">Download backup file (.json)</button>'+
     '<button class="btn s" data-act="copy-json">Copy backup as text</button>'+
     '<button class="btn s" data-act="exp-csv">Download as spreadsheet (.csv)</button>'+
     '<button class="btn s" data-xact="printlog">Print logbook / save as PDF</button>'+
     '<button class="btn s" data-xact="exportmd">Download as text (.md)</button>'+
   '</div></div>'+
   '<div class="card"><h2>Restore from a file</h2>'+
   '<p class="small muted" style="margin-top:0">Pick a backup file. Existing cases are kept; new ones are added.</p>'+
   '<input type="file" id="impfile" accept=".json,application/json"></div>'+
   '<div class="card"><h2>Receive a handover</h2><p class="small muted" style="margin-top:0">Paste a handover link to preview and add the case.</p><textarea id="ho-paste" placeholder="Paste the handover link" style="min-height:60px"></textarea><div class="row" style="margin-top:8px"><button class="btn s mini" data-xact="hopaste">Preview case</button><button class="btn mini" data-xact="scan">Scan QR with camera</button></div></div>'+
   '<div class="card"><h2>Automatic safety copies</h2><p class="small muted" style="margin-top:0">Safety copies are kept in the browser as you work. They are not a backup file: clearing browser data removes them too.</p><div id="snaplist" class="small muted">Loading...</div><p class="small muted" id="persistline"></p><button class="btn s mini hide" id="persistask" data-sact="askpersist">Ask the browser to keep my data</button></div>'+
   '<div class="card"><h2>Recently deleted</h2><p class="hint" style="margin-top:0">Deleted cases stay here for 30 days and can be restored.</p><div id="triplist" class="small muted"></div></div>'+
   '<div class="card"><h2>Danger zone</h2><button class="btn d mini" data-act="wipe">Delete all cases</button></div>';
  fillSafety();
}
function fillSafety(){
  var tl=$("#triplist");
  if(tl){var tr=SAFE.trash().filter(function(x){return Date.now()-x.t<30*86400000});
    tl.innerHTML=tr.length?tr.map(function(x){return '<div class="row" style="justify-content:space-between;align-items:center;margin:6px 0"><span>'+esc(ccLabel(x.c)||x.c.dx||"Case")+' '+esc(x.c.tag||"")+' <span class="muted">deleted '+esc(fmtWhen(x.t))+'</span></span><button class="btn s mini" data-sact="untrash" data-id="'+esc(x.c.id)+'">Restore</button></div>'}).join(""):"Nothing deleted in the last 30 days."}
  SAFE.list().then(function(a){
    var el=$("#snaplist");if(!el)return;
    el.innerHTML=a.length?a.map(function(s){return '<div class="row" style="justify-content:space-between;align-items:center;margin:6px 0"><span>'+esc(fmtWhen(s.t))+' · '+s.n+' case'+(s.n===1?"":"s")+' <span class="muted">'+esc(s.why)+'</span></span><button class="btn s mini" data-sact="snaprestore" data-t="'+s.t+'">Restore</button></div>'}).join(""):"No copies yet. One is made a few seconds after you save a case.";
  });
  var pl=$("#persistline");
  if(pl&&navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(function(p){pl.textContent=p?"Browser data protection is on.":"The browser may clear this app's data.";var pa=$("#persistask");if(pa)pa.classList.toggle("hide",!!p)});
}

function setTab(t){var _prevTab=tab;
  if(window._dnb&&t!=="today"&&t!=="add"){hideNotice();window._dnb=0}
  tab=t;
  if(t!=="lib"){try{var _lv=document.getElementById("unlive");if(_lv)_lv.textContent=""}catch(x){}}
  ["today","add","cases","log","lib","bk"].forEach(function(n){$("#v-"+n).classList.toggle("hide",n!==t)});
  document.querySelectorAll("nav button").forEach(function(b){var on=b.dataset.tab===t;b.classList.toggle("on",on);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
  $("#actionbar").classList.toggle("hide",t!=="add");
  if(t==="today")renderToday();
  if(t==="add"){syncDraftRD();renderAdd()}
  if(t==="cases")renderCases();
  if(t==="log")renderLog();
  if(t==="lib"){if(true){lib.id=null;if(un.view==="topic"||un.view==="mine"||un.view==="mineEdit"){un.view="home";un.id=null}un.q="";un.more=60}renderLib();}
  if(t==="bk")renderBk();
  window.scrollTo(0,0);
}

/* ---------- actions ---------- */
function saveCase(){
  var d=draft, wasEdit=!!d.id;
  d.tag=(d.tag||"").trim(); d.dx=(d.dx||"").trim(); d.ccOther=(d.ccOther||"").trim();
  if(d.cc!=="Other")d.ccOther="";
  d.chk=(d.chk||[]).filter(function(id){return gids(d.cc).indexOf(id)>-1});
  var okq=fids(d.cc).concat(mids(d.cc)), nq={}; d.hs=cleanHS(d.cc,d.hs); d.cu=cleanCU(d.cc,d.cu); var npc={};(d.plan||[]).forEach(function(x){var sc=(d.pcs||{})[x];if(sc&&(PLAN.some(function(sx){return sx[0]===sc})||(cpIs(d)&&CPG.some(function(sx){return sx[0]===sc}))))npc[x]=sc});d.pcs=npc;
  d.dn=String(d.dn==null?"":d.dn).trim(); if(d.dn!==""&&!(parseFloat(d.dn)>=0))d.dn=""; if(DURU.indexOf(d.du)<0)d.du="Days";
  d.pm=cleanMap(d.pm); d.ps=cleanMap(d.ps);
  d.ddx=(d.ddx||[]).concat(["","",""]).slice(0,3).map(function(x){return String(x||"").replace(/\s+/g," ").trim().slice(0,80)});
  d.fdx=String(d.fdx||"").replace(/\s+/g," ").trim().slice(0,120); d.lp=String(d.lp||"").trim().slice(0,1000);
  d.rd=(d.rd||[]).filter(function(r){return r&&String(r.t||"").trim()}).map(function(r){var o={t:String(r.t).trim().slice(0,300),done:!!r.done};if((r.lib==="u"||r.lib==="g")&&r.id!==undefined&&r.id!==null&&String(r.id).length<40){o.lib=r.lib;o.id=String(r.id).slice(0,40)}return o});
  if(d.ru!=="mmol/L")d.ru="mg/dL";
  if(d.role==="Observed")d.sv=LEVELS[0]; d.sv=LEVELS.indexOf(d.sv)>=0?d.sv:""; d.sn=String(d.sn||"").trim().slice(0,80); d.rn=String(d.rn||"").trim().slice(0,120); d.ln=String(d.ln||"").trim().slice(0,500);
  d.meds=String(d.meds||"").trim().slice(0,200); d.fh=(d.fh==="Present"||d.fh==="Absent")?d.fh:""; d.fht=d.fh==="Present"?String(d.fht||"").trim().slice(0,400):""; d.pl=String(d.pl||"").trim().slice(0,1500); d.pi=String(d.pi||"").trim().slice(0,1500); Object.keys(d.qa||{}).forEach(function(k){if(okq.indexOf(k)>-1)nq[k]=d.qa[k]}); d.qa=nq;
  var vv={}, anyv=false, cpx={}; CPNK.forEach(function(k){var t=String((d.v||{})[k]==null?"":d.v[k]).trim();if(t!=="")cpx[k]=t.slice(0,8)}); VITS.forEach(function(x){var val=String((d.v||{})[x[0]]==null?"":d.v[x[0]]).trim();if(val!==""){vv[x[0]]=val;anyv=true}}); Object.assign(vv,cpx); d.v=vv; if(anyv)d.vn=false;
  if(d.status!=="Closed")d.outcome="";
  if(!d.cc&&!d.dx){toast("Pick a chief complaint or enter a diagnosis");return}
  if(d.cc==="Other"&&!d.ccOther&&!d.dx){toast("Type the complaint");return}
  var rk=hoRisk(d);if(rk.length&&!cfm("save","Check before saving",rk.join(". ")+".","Save anyway",saveCase))return;
  if(wasEdit){
    var i=cases.findIndex(function(c){return c.id===d.id});
    if(i>-1){var old=cases[i];cases[i]=Object.assign({},d,{created:old.created,updated:Date.now(),rd:(old.rd||[])})}
    else{toast("That case is no longer in the list - saving it again");cases.push(Object.assign({},d,{id:d.id||uid(),created:Date.now()}));wasEdit=false}
  }else{
    var _newId=uid(); cases.push(Object.assign({},d,{id:_newId,created:Date.now()}));
  }
  var _ok=persist(); updateCount();
  if(!_ok){
    try{if(wasEdit){var _j=cases.findIndex(function(c){return c.id===d.id});if(_j>-1)cases[_j]=Object.assign({},draft,{id:d.id,created:(cases[_j]||{}).created,updated:(cases[_j]||{}).updated});}else{var _k=cases.findIndex(function(c){return c.id===_newId});if(_k>-1)cases.splice(_k,1)}}catch(x){}
    try{SAFE.saveDraft()}catch(x){}
    toast("Could not save - this device is out of storage");
    showNotice('<b>Save failed</b><div class="small muted">This device could not store the case because its storage is full. Your case is still in the open form. Keep this page open, free some space, then press Save again.</div>');
    return;
  }
  SAFE.clearDraft();
  draft=blank(); ccq=""; openGroup="";
  toast(wasEdit?"Updated":"Saved");
  if(wasEdit)setTab("cases"); else {setTab("cases");savedCard(_newId)}
}
function savedCard(id){
  var c=cases.find(function(x){return x.id===id}); if(!c)return;
  var h='<div class="sheethead"><b>Case saved</b><button class="btn mini" data-xact="cvclose">Close</button></div><div class="sheetbody">';
  h+='<div class="card"><h2 style="margin-top:0">Case saved</h2><p class="small" style="margin:0 0 10px">'+esc(c.tag||"no code")+(ccLabel(c)||c.dx?" · "+esc(ccLabel(c)||c.dx):"")+'</p>';
  h+='<div class="stack"><button class="btn" data-xact="cvview" data-id="'+esc(id)+'">View case</button>';
  h+='<button class="btn s" data-xact="cvclose">Add another case</button></div></div></div>';
  hoSheet(h);
}
function startEdit(id){
  var c=cases.find(function(x){return x.id===id}); if(!c)return;
  draft=Object.assign(blank(),c); draft.chk=(c.chk||[]).slice(); draft.qa=Object.assign({},c.qa); draft.hs=Object.assign({},c.hs); draft.cu=JSON.parse(JSON.stringify(c.cu||{})); draft.pcs=Object.assign({},c.pcs); draft.pforce=(c.pforce||[]).slice(); draft.pm=Object.assign({},c.pm); draft.ps=Object.assign({},c.ps); draft.v=Object.assign({},c.v); draft.plan=(c.plan||[]).slice(); draft.fu=(c.fu||[]).map(function(f){return {d:f.d,t:f.t}}); draft.ddx=(c.ddx||[]).concat(["","",""]).slice(0,3); draft.rd=JSON.parse(JSON.stringify(c.rd||[])); draft.ru=c.ru==="mmol/L"?"mmol/L":"mg/dL"; ccq=""; openGroup=""; setTab("add");
}
function loadCaseQuiet(id){
  var c=cases.find(function(x){return x.id===id}); if(!c)return false;
  draft=Object.assign(blank(),c); draft.chk=(c.chk||[]).slice(); draft.qa=Object.assign({},c.qa); draft.hs=Object.assign({},c.hs); draft.cu=JSON.parse(JSON.stringify(c.cu||{})); draft.pcs=Object.assign({},c.pcs); draft.pforce=(c.pforce||[]).slice(); draft.pm=Object.assign({},c.pm); draft.ps=Object.assign({},c.ps); draft.v=Object.assign({},c.v); draft.plan=(c.plan||[]).slice(); draft.fu=(c.fu||[]).map(function(f){return {d:f.d,t:f.t}}); draft.ddx=(c.ddx||[]).concat(["","",""]).slice(0,3); draft.rd=JSON.parse(JSON.stringify(c.rd||[])); draft.ru=c.ru==="mmol/L"?"mmol/L":"mg/dL"; ccq=""; openGroup=""; return true;
}
function caseView(id){
  var c=cases.find(function(x){return x.id===id}); if(!c)return;
  var st=gstats(c);
  var pend=(c.tasks||[]).filter(function(t){return !t.done}).length;
  var meta=[esc(c.tag||"no code"),esc(ccLabel(c)||c.dx||"(no complaint)")];
  var _asv=ageShow(c);if(_asv)meta.push(esc(_asv));
  if(c.sex)meta.push(esc(c.sex));
  meta.push(esc(fmtDate(c.date)));
  var h='<div class="sheethead"><b>'+esc(c.tag||"Case")+'</b><button class="btn mini" data-xact="cvclose">Close</button></div><div class="sheetbody">';
  h+='<div class="card"><div class="small muted" style="margin-bottom:6px">'+meta.join(" · ")+'</div>'+dxLine(c);
  if(st)h+='<div class="small muted" style="margin-bottom:6px">'+st.done+'/'+st.total+' history sections'+(st.flags.length?' · '+st.flags.length+(st.flags.length===1?' flag':' flags'):'')+'</div>';
  h+='<div class="small muted" style="margin-bottom:6px">'+pend+' open task'+(pend===1?'':'s')+'</div>';
  h+='<pre class="small" style="white-space:pre-wrap;font-family:inherit;margin:0 0 10px">'+esc(sumText(c))+'</pre>';
  h+='<div class="stack"><button class="btn" data-xact="cvedit" data-id="'+esc(id)+'">Edit</button>';
  h+='<button class="btn s" data-xact="cvtask" data-id="'+esc(id)+'">Add task</button>';
  h+='<button class="btn s" data-xact="cvho" data-id="'+esc(id)+'">Hand over</button>';
  h+='<button class="btn s" data-xact="cvcopy" data-id="'+esc(id)+'">Copy note</button>';
  h+='<button class="btn s" data-xact="cvprint" data-id="'+esc(id)+'">Print or save as PDF</button>';
  h+='<button class="btn s" data-xact="cvtoggle" data-id="'+esc(id)+'">'+(c.status==="Open"?"Close case":"Reopen case")+'</button></div>'+'<div style="margin-top:18px;padding-top:14px;border-top:1px solid #e3e3e3"><button class="btn s" data-xact="cvdel" data-id="'+esc(id)+'" style="color:#b3261e;border-color:#b3261e;width:100%">Delete case</button></div>'+'</div></div>';
  hoSheet(h);
}
function noteText(c){var t='';try{t=finalText(c)}catch(e){t=sumText(c)}return t}
function printNote(c){
  var pv=document.getElementById("printview");if(!pv){pv=document.createElement("div");pv.id="printview";document.body.appendChild(pv)}
  var meta=[];if(c.date)meta.push('Date: '+fmtDate(c.date));if(c.tag)meta.push('Code: '+c.tag);
  pv.className="pnote";
  pv.innerHTML='<h1>Case note</h1><p class="pm">'+esc(meta.join('  \u00b7  '))+'</p><pre>'+esc(noteText(c))+'</pre>';
  document.body.classList.add("printing");
  setTimeout(function(){window.print();setTimeout(function(){document.body.classList.remove("printing");pv.className=""},500)},50);
}
function deleteCase(){
  if(!draft.id)return;
  var wh=lbNames(draft).join(", ");
  var _nm=caseLabel(draft),_b=[];if(draft.age)_b.push(String(draft.age)+"y");if(draft.sex)_b.push(draft.sex);if(_b.length)_nm+=" \u00b7 "+_b.join(" ");
   if(!cfm("delcase","Delete "+_nm+"?",(wh?"This case counts in: "+wh+". ":"")+"You can bring it back from Settings > Recently deleted for 30 days.","Delete",deleteCase))return;
  var gone=cases.find(function(c){return c.id===draft.id});
  if(gone&&SAFE.toTrash(gone)===false){toast("Could not keep a copy - the case was not deleted");return}
  cases=cases.filter(function(c){return c.id!==draft.id});
  persist(); updateCount(); SAFE.clearDraft(); draft=blank(); setTab("cases"); if(gone)undoBar(gone);
}
function caseDateLabel(c){try{var d=new Date(((c&&c.date)||"")+"T00:00:00");if(isNaN(d.getTime()))return (c&&c.date)||"";return d.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}catch(e){return (c&&c.date)||""}}
function undoBar(c){
  var old=document.getElementById("undobar");if(old&&old.parentNode)old.parentNode.removeChild(old);
  var d=document.createElement("div");d.id="undobar";
  d.style.cssText="position:fixed;left:12px;right:12px;bottom:78px;z-index:70;background:#1f2937;color:#fff;border-radius:12px;padding:10px 12px;display:flex;gap:10px;align-items:center;font-size:14px;box-shadow:0 6px 20px rgba(0,0,0,.28)";
  var sp=document.createElement("span");sp.style.flex="1";sp.textContent="Case deleted";d.appendChild(sp);
  var b=document.createElement("button");b.type="button";b.textContent="Undo";
  b.style.cssText="background:transparent;border:1px solid #fff;color:#fff;border-radius:9px;padding:5px 14px;font-weight:700;font-size:14px";
  b.onclick=function(){restoreCase(c);if(d.parentNode)d.parentNode.removeChild(d)};
  d.appendChild(b);document.body.appendChild(d);
  setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},8000);
}
function restoreCase(c){
  if(!c)return;
  if(cases.some(function(x){return x.id===c.id}))return;
  try{SAFE.untrash(c.id)}catch(e){}
  if(!cases.some(function(x){return x.id===c.id}))cases.push(c); /* untrash already pushes it back */
  persist();updateCount();try{renderList()}catch(e){};toast("Case restored");
}
function deleteCaseById(id){
  var c=cases.find(function(x){return x.id===id});if(!c)return;
  var nm=ccLabel(c)||"Case";
  appChoice("Delete this case?",nm+" on "+caseDateLabel(c)+". It moves to Recently deleted for 30 days, and you can undo it for a few seconds.",["Delete","Cancel"],function(i){
    if(i!==0)return;
    var gone=cases.find(function(x){return x.id===id});if(!gone)return;
    SAFE.toTrash(gone);
    cases=cases.filter(function(x){return x.id!==id});
    persist();updateCount();
    try{hoClose()}catch(e){}
    try{setTab("cases")}catch(e){}
    try{renderList()}catch(e){}
    undoBar(gone);
  });
  var _db=document.querySelector('#chsheet [data-ch="0"]');
  if(_db){_db.className="btn s";_db.style.cssText="color:#b3261e;border-color:#b3261e"}
}
function toggleStatus(id){
  var c=cases.find(function(x){return x.id===id}); if(!c)return;
  c.status=c.status==="Open"?"Closed":"Open"; c.updated=Date.now();
  persist(); updateCount(); renderList();
}
function stamp(){return new Date().toISOString().slice(0,10)}
function payload(){return JSON.stringify({app:"ward-log",version:2,exported:new Date().toISOString(),cases:cases,logbooks:LB.logbooks,lbreqs:LB.reqs},null,1)}
function markBackup(){meta.lastBackup=Date.now();writeJSON(META,meta)}
function download(name,text,type){
  var b=new Blob([text],{type:type}), a=document.createElement("a");
  a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},1500);
}
function copyText(text){
  function fallback(){
    var t=document.createElement("textarea");t.value=text;t.style.position="fixed";t.style.opacity="0";
    document.body.appendChild(t);t.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}
    t.remove();return ok;
  }
  if(navigator.clipboard&&window.isSecureContext){
    return navigator.clipboard.writeText(text).then(function(){return true},function(){return fallback()});
  }
  return Promise.resolve(fallback());
}
function csvCell(v){v=String(v==null?"":v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function exportCSV(){
  var head=["date","bed_code","age","sex","setting","chief_complaint","diagnosis","role","status","outcome","history_answered","red_flags_present","findings_present","findings_absent","vitals","plan","followup","notes","duration","past_medical","past_surgical","drugs_allergies","family_history","previous_labs","previous_imaging","differential","final_diagnosis","learning_point","reading_list","summary","supervision_level","supervisor","rotation","logbook_note"];
  var rows=cases.slice().sort(function(a,b){return a.date<b.date?-1:1}).map(function(c){
    var st=gstats(c), q=qaText(c);
    return [c.date,c.tag,c.age,c.sex,c.setting,ccLabel(c),c.dx,c.role,c.status,c.outcome||"",(st?st.done+"/"+st.total:""),(st?st.flags.map(flagText).join("; "):""),q.pos.join("; "),q.neg.join("; "),csvVit(c),(c.plan||[]).join("; "),(c.fu||[]).map(function(f){return f.d+": "+f.t}).join(" | "),c.notes,durText(c),Object.keys(c.pm||{}).filter(function(t){return c.pm[t]===1}).join("; "),Object.keys(c.ps||{}).filter(function(t){return c.ps[t]===1}).join("; "),c.meds||"",c.fh?(c.fh+(c.fht?": "+c.fht:"")):"",c.pl||"",c.pi||"",(c.ddx||[]).filter(Boolean).join("; "),c.fdx||"",c.lp||"",(c.rd||[]).map(function(r){return (r.done?"[x] ":"[ ] ")+r.t}).join("; "),sumText(c),c.sv||"",c.sn||"",c.rn||"",c.ln||""].map(csvCell).join(",")});
  download("yourlog-"+stamp()+".csv","﻿"+head.join(",")+"\r\n"+rows.join("\r\n"),"text/csv;charset=utf-8");
}
function importFile(file){
  var r=new FileReader();
  r.onload=function(){
    var data,arr;
    try{data=JSON.parse(r.result);arr=Array.isArray(data)?data:data.cases;if(!Array.isArray(arr))throw new Error("bad")}
    catch(e){toast("Not a valid backup file");return}
    var lbn=Array.isArray(data)?0:lbMerge(data);
    var idx={};cases.forEach(function(c,i){idx[c.id]=i});
    var plan=[],nNew=0,nUpd=0,nSame=0,nBad=0;
    arr.forEach(function(c){
      if(!c||typeof c!=="object"||!c.dx&&!c.tag&&!c.cc){nBad++;return}
      if(c.id&&idx[c.id]!==undefined){
        if((c.updated||0)>(cases[idx[c.id]].updated||0)){plan.push({c:c,u:idx[c.id]});nUpd++}else nSame++;
      }else{plan.push({c:c});nNew++}
    });
    if(!nNew&&!nUpd){if(lbn){toast("Logbooks merged");renderBk();renderLog();return}toast(nBad&&!nSame?"No usable cases in that file":"Nothing new to add");return}
    var msg="Backup file: "+arr.length+" cases.\n"+nNew+" new, "+nUpd+" newer than yours, "+nSame+" already here"+(nBad?", "+nBad+" unreadable":"")+".\nAdd the new ones and replace the newer ones? Your current list is saved first.";
    appChoice("Import backup",msg.replace(/\n/g," "),["Import","Cancel"],function(i){if(i===0)impGo()});return;
    function impGo(){SAFE.snap("before import",true,true).then(function(){
      plan.forEach(function(p){
        var n=Object.assign(blank(),p.c);
        if(!n.id)n.id=uid();
        try{migrateCase(n);mergeIds(n)}catch(e){}
        n.created=n.created||Date.now();
        if(p.u!==undefined){var ol=cases[p.u];["sv","sn","rn","ln"].forEach(function(k){if(!n[k]&&ol[k])n[k]=ol[k]});cases[p.u]=n}else cases.push(n);
      });
      persist(); updateCount(); renderBk();
      toast("Imported "+nNew+" new, "+nUpd+" updated"+(lbn?", logbooks merged":""));renderLog();
    })}
  };
  r.readAsText(file);
}

/* ---------- Custom logbooks (user-typed requirements; links live on each case as c.lbk) ---------- */
var LBK="wardlog.lb";
var LB=readJSON(LBK,{logbooks:[],reqs:[]});
if(!LB||typeof LB!=="object")LB={};if(!Array.isArray(LB.logbooks))LB.logbooks=[];if(!Array.isArray(LB.reqs))LB.reqs=[];
function lbSave(){writeJSON(LBK,LB);if(typeof SAFE!=="undefined")SAFE.touch()}
var lbS={id:"",edit:"",open:"",filter:"all"}, lbCaseOpen=false;
function lbById(id){return LB.logbooks.find(function(l){return l.id===id})}
function lbReqs(id){return LB.reqs.filter(function(r){return r.lb===id}).sort(function(a,b){return (a.order||0)-(b.order||0)})}
function lvRank(v){return LEVELS.indexOf(v)}
function lbOk(r,c){return !r||!r.min||lvRank(c.sv)>=lvRank(r.min)}
function lbLinkedAll(lb,rq){return cases.filter(function(c){return (c.lbk||[]).some(function(k){return k.l===lb&&k.r===rq})})}
function lbLinked(lb,rq){var r=LB.reqs.find(function(x){return x.id===rq});return lbLinkedAll(lb,rq).filter(function(c){return lbOk(r,c)})}
function lbCaseLine(c){return esc(fmtDate(c.date))+' · '+esc(c.tag||"no code")+' · '+esc(ccLabel(c)||c.dx||"")+(c.sv?' · '+esc(c.sv):'')+(c.sn?' · '+esc(c.sn):'')}
function lbReqStat(r){var n=lbLinked(r.lb,r.id).length,t=Math.max(1,r.target||1);return {n:n,t:t,shown:Math.min(n,t),done:n>=t}}
function lbStat(id){var rs=lbReqs(id),d=0,sum=0,tot=0;rs.forEach(function(r){var s=lbReqStat(r);if(s.done)d++;sum+=s.shown;tot+=s.t});return {done:d,total:rs.length,sum:sum,tot:tot}}
function lbBar(n,t){var p=t?Math.round(100*Math.min(n,t)/t):0;return '<span class="lbbar"><i style="width:'+p+'%"></i></span>'}
function lbNames(c){var o=[];(c.lbk||[]).forEach(function(k){var l=lbById(k.l);if(l&&o.indexOf(l.name)<0)o.push(l.name)});return o}
function lbActive(){return LB.logbooks.filter(function(l){return !l.archived})}
function lbTouch(o){o.updated=Date.now()}
/* case screen */
function tlHTML(c){
  var ev=[];if(c.date)ev.push([c.date,"Seen"+(c.setting?" ("+c.setting+")":"")]);
  (c.fu||[]).forEach(function(f){ev.push([f.d||"",f.t])});
  (c.tasks||[]).forEach(function(t){ev.push([t.due||"","Task: "+t.t+(t.done?" (done)":"")])});
  if(c.status==="Closed")ev.push([c.closedOn||"","Closed"+(c.outcome?": "+c.outcome:"")]);
  ev=ev.filter(function(e){return e[1]}).sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:0});
  if(ev.length<2)return "";
  return '<h2>Timeline</h2><p class="hint" style="margin-top:0"></p>'+ev.map(function(e){return '<div class="small" style="margin:6px 0;padding-left:8px;border-left:3px solid var(--acc)"><b>'+esc(e[0]?fmtDate(e[0]):"")+'</b> '+esc(e[1])+'</div>'}).join("");
}
function renderLbCase(){
  var el=document.getElementById("lbcase");if(!el)return;
  var act=lbActive(),ks=draft.lbk||[],n=0;
  act.forEach(function(l){if(ks.some(function(k){return k.l===l.id}))n++});
  var sum=!act.length?'No logbooks yet &middot; <span style="text-decoration:underline;cursor:pointer" data-lb="new">New logbook</span>':(n?"Counts in: "+n+(n===1?" logbook":" logbooks"):"Not counted");
  var h='<details id="lbdet"'+(lbCaseOpen?" open":"")+'><summary><b>Logbooks</b> <span class="pill'+(n?" acc":"")+'">'+esc(sum)+'</span></summary>';
  if(!act.length)h+='<p class="hint">A case counts in a logbook only when switched on here.</p>';
  act.forEach(function(l){
    var on=ks.some(function(k){return k.l===l.id});
    h+='<div class="lbrow"><button type="button" class="btn '+(on?"":"s")+'" data-lb="ctog" data-l="'+l.id+'" aria-pressed="'+on+'">'+(on?"✓ Counts in ":"Count this case in ")+esc(l.name)+'</button>';
    if(on){
      var rs=lbReqs(l.id);
      if(!rs.length)h+='<p class="hint">No requirements in this logbook yet. Add them in Log > Logbooks.</p>';
      rs.forEach(function(r){
        var sel=ks.some(function(k){return k.l===l.id&&k.r===r.id}),s=lbReqStat(r);
        h+='<button type="button" class="lbreq'+(sel?" on":"")+'" data-lb="creq" data-l="'+l.id+'" data-r="'+r.id+'" aria-pressed="'+sel+'"><span class="ck">'+(sel?"✓":"")+'</span><span class="tx">'+esc(r.title)+(r.notes?'<small>'+esc(r.notes)+'</small>':'')+'</span><span class="ct">'+s.shown+'/'+s.t+'</span></button>'+(sel&&!lbOk(r,draft)?'<p class="hint">Needs "'+esc(r.min)+'" or above (set it in Tasks &amp; Notes > My part). Not counted until then.</p>':'');
      });
      if(!ks.some(function(k){return k.l===l.id&&k.r}))h+='<p class="hint">Counted in this logbook, not yet tied to a requirement.</p>';
    }
    h+='</div>';
  });
  h+='<p class="hint">A case is counted only after you save it.</p></details>';
  el.innerHTML=h+tlHTML(draft);
}
function lbCaseAct(a,l,r){
  var ks=(draft.lbk=draft.lbk||[]),lg=lbById(l);
  if(a==="ctog"){
    if(ks.some(function(k){return k.l===l})){draft.lbk=ks.filter(function(k){return k.l!==l})}
    else{ks.push({l:l,r:"",t:Date.now()});
      if(lg&&draft.date&&((lg.start&&draft.date<lg.start)||(lg.end&&draft.date>lg.end)))toast("Case date is outside the logbook dates")}
  }else{
    var i=ks.findIndex(function(k){return k.l===l&&k.r===r});
    if(i>=0)ks.splice(i,1);
    else{
      var had=ks.some(function(k){return k.l===l&&k.r});
      ks=draft.lbk=ks.filter(function(k){return !(k.l===l&&!k.r)});
      ks.push({l:l,r:r,t:Date.now()});
      if(had)toast("Case now counts for 2 or more requirements here");
    }
    if(!draft.lbk.some(function(k){return k.l===l}))draft.lbk.push({l:l,r:"",t:Date.now()});
  }
  lbCaseOpen=true;renderLbCase();try{SAFE.saveDraft&&SAFE.saveDraft(draft)}catch(e){}
}
/* logbook list (Log tab) */
function lbListHTML(){
  var h='<div class="card"><h2>Logbooks</h2>';
  var act=lbActive(),arc=LB.logbooks.filter(function(l){return l.archived});
  if(!LB.logbooks.length)h+='<p class="hint" style="margin-top:0">A logbook lists the cases required in a rotation. You decide what counts.</p>';
  function card(l){var s=lbStat(l.id);var d=[l.place,(l.start||l.end)?((l.start||"")+" to "+(l.end||"")):""].filter(Boolean).join(" · ");
    return '<div class="lbwrap"><button type="button" class="lbcard" data-lb="open" data-l="'+l.id+'" style="margin-bottom:8px"><b>'+esc(l.name)+'</b>'+(d?'<small>'+esc(d)+'</small>':'')+lbBar(s.done,s.total)+'<span class="small">'+s.done+' / '+s.total+' requirements done'+(l.archived?' · archived':'')+'</span></button></div>'}
  h+=act.map(card).join("")+(arc.length?'<p class="small muted">Archived</p>'+arc.map(card).join(""):"");
  return h+'<button type="button" class="btn s" data-lb="new" style="width:100%;margin-top:8px">New logbook</button></div>';
}
/* detail sheet */
function lbDelete(id){var lg=lbById(id);if(!lg)return false;if(!cfm("dellb"+id,"Delete this logbook?","The cases stay; only this list is removed.","Delete",function(){if(lbDelete(id)){lbClose();renderLog()}}))return false;LB.reqs=LB.reqs.filter(function(x){return x.lb!==id});LB.logbooks=LB.logbooks.filter(function(x){return x.id!==id});lbSave();toast("Logbook deleted");return true}
function lbSheet(){var sh=document.getElementById("lbsheet");if(!sh){sh=document.createElement("div");sh.id="lbsheet";sh.className="sheet hide";document.body.appendChild(sh)}return sh}
function lbClose(){var sh=document.getElementById("lbsheet");if(sh)sh.classList.add("hide");document.body.style.overflow="";lbS.id="";renderLog()}
function lbField(id,label,val,type,ph){return '<label class="lbf">'+label+'<input id="'+id+'" type="'+(type||"text")+'" value="'+esc(val==null?"":val)+'"'+(ph?' placeholder="'+esc(ph)+'"':"")+'></label>'}
function lbRender(){
  var l=lbById(lbS.id),sh=lbSheet();if(!l){lbClose();return}
  var s=lbStat(l.id),h='<div class="sheethead"><b>'+esc(l.name)+'</b><button class="btn mini" data-lb="close">Done</button></div><div class="sheetbody">';
  if(lbS.msg){h+='<div class="card" style="background:var(--ok-soft)"><b class="small">'+esc(lbS.msg)+'</b></div>';lbS.msg=""}
  if(lbS.edit==="pick"){
    var cand=cases.filter(function(c){return !(c.lbk||[]).some(function(k){return k.l===l.id})&&(!lbS.pf||c.date>=lbS.pf)&&(!lbS.pt||c.date<=lbS.pt)}).sort(function(a,b){return a.date<b.date?1:-1});
    h+='<div class="card"><h2>Add existing cases</h2><p class="hint" style="margin-top:0">Pick cases to count. You can link them to requirements later.</p><div class="row"><label class="lbf" style="flex:1">From<input id="pfrom" type="date" value="'+esc(lbS.pf||"")+'"></label><label class="lbf" style="flex:1">To<input id="pto" type="date" value="'+esc(lbS.pt||"")+'"></label></div><button class="btn s mini" data-lb="pfilt">Filter</button>'+
     (cand.length?cand.map(function(c){return '<label class="small" style="display:flex;gap:8px;align-items:center;margin:10px 0;min-height:44px"><input type="checkbox" class="pk" value="'+esc(c.id)+'" style="width:auto"> '+lbCaseLine(c)+'</label>'}).join(""):'<p class="hint">No cases to add.</p>')+
     '<div class="stack"><button class="btn" data-lb="pickadd">Add selected</button><button class="btn s" data-lb="cancel">Cancel</button></div></div></div>';
    sh.innerHTML=h;return;
  }
  if(lbS.edit==="lb"){
    h+='<div class="card"><h2>Edit logbook</h2>'+lbField("lbn","Name",l.name)+lbField("lbp","Rotation / place",l.place)+lbField("lbs","Start",l.start,"date")+lbField("lbe","End",l.end,"date")+'<h2 style="margin-top:12px">Personal sign-off note</h2><p class="hint" style="margin-top:0">Your own record that a supervisor signed this logbook. It is not an official signature.</p>'+lbField("lbso","Supervisor name",l.so)+lbField("lbsd","Date signed",l.sd,"date")+
     '<div class="stack"><button class="btn" data-lb="savelb">Save</button><button class="btn s" data-lb="arch">'+(l.archived?"Unarchive":"Archive")+'</button><button class="btn d" data-lb="dellb">Delete logbook</button><button class="btn s" data-lb="cancel">Cancel</button></div><p class="hint">Deleting a logbook never deletes your cases. Archiving hides it but keeps everything.</p></div></div>';
    sh.innerHTML=h;return;
  }
  h+='<div class="card"><div class="lbhead">'+lbBar(s.done,s.total)+'<b>'+s.done+' / '+s.total+' requirements done</b><br><span class="small muted">Counted cases: '+s.sum+' of '+s.tot+' needed</span></div>'+
   ((l.so||l.sd)?'<p class="small"><b>Signed off</b> '+esc([l.so,l.sd?fmtDate(l.sd):""].filter(Boolean).join(" · "))+' <span class="muted">(personal note)</span></p>':'')+(l.place||l.start||l.end?'<p class="small muted">'+esc([l.place,(l.start||l.end)?(l.start||"…")+" to "+(l.end||"…"):""].filter(Boolean).join(" · "))+'</p>':'')+
   '<div class="chips">'+["all","remaining","done"].map(function(f){return '<button class="chip'+(lbS.filter===f?" on":"")+'" data-lb="filt" data-f="'+f+'">'+f[0].toUpperCase()+f.slice(1)+'</button>'}).join("")+'<button class="chip" data-lb="editlb">Edit logbook</button><button class="chip" data-lb="print">Print / PDF</button><button class="chip" data-lb="hand">Hand over</button><button class="chip" data-lb="dellb" style="color:#b3261e;border-color:#b3261e">Delete logbook</button></div></div>';
  var rs=lbReqs(l.id);
  if(!rs.length)h+='<div class="card"><div class="empty">No requirements yet. Add one below, or paste a list.</div></div>';
  rs.forEach(function(r,i){
    var st=lbReqStat(r);if(lbS.filter==="remaining"&&st.done)return;if(lbS.filter==="done"&&!st.done)return;
    if(lbS.edit===r.id){
      h+='<div class="card"><h2>Edit requirement</h2>'+lbField("rqt","Title",r.title)+lbField("rqn","How many (target)",r.target||1,"number")+lbField("rqo","What counts (note)",r.notes)+
       '<label class="lbf">Type<select id="rqy"><option value="count"'+(r.type!=="specific"?" selected":"")+'>Count: N cases of X</option><option value="specific"'+(r.type==="specific"?" selected":"")+'>Specific: one named item</option><option value="procedure"'+(r.type==="procedure"?" selected":"")+'>Procedure: N times</option></select></label>'+
       '<label class="lbf">Minimum supervision level (optional)<select id="rqm"><option value="">Any level</option>'+LEVELS.map(function(v){return '<option'+(r.min===v?' selected':'')+'>'+v+'</option>'}).join('')+'</select></label><p class="hint">Cases below this level stay linked but are not counted.</p>'+'<div class="stack"><button class="btn" data-lb="saverq" data-r="'+r.id+'">Save</button><button class="btn s" data-lb="cancel">Cancel</button><button class="btn d" data-lb="delrq" data-r="'+r.id+'">Delete requirement</button></div></div>';return}
    h+='<div class="card lbq"><button type="button" class="lbreq'+(st.done?" on":"")+'" data-lb="rqopen" data-r="'+r.id+'"><span class="ck">'+(st.done?"✓":"")+'</span><span class="tx">'+esc(r.title)+(r.notes?'<small>'+esc(r.notes)+'</small>':'')+'</span><span class="ct">'+st.shown+'/'+st.t+'</span></button>'+lbBar(st.n,st.t);
    if(st.n>st.t)h+='<p class="hint">'+(st.n-st.t)+' extra counted beyond the target.</p>';
    if(lbS.open===r.id){var ls=lbLinked(l.id,r.id);var bl=lbLinkedAll(l.id,r.id).filter(function(c){return !lbOk(r,c)});h+='<div class="lbcases">'+(bl.length?'<div class="hint">Not counted (level too low or not set):'+bl.map(function(c){return '<div>'+esc(c.tag||fmtDate(c.date))+(c.sv?' ('+esc(c.sv)+')':' (level not set)')+(c.sv?'':'<div class="chips">'+LEVELS.map(function(v){return '<button class="chip" data-lb="setlv" data-c="'+esc(c.id)+'" data-v="'+v+'">'+v+'</button>'}).join('')+'</div>')+'</div>'}).join('')+'</div>':'')+(ls.length?ls.map(function(c){return '<div class="small">'+lbCaseLine(c)+'</div>'}).join(""):'<p class="hint">No cases counted here yet. Switch it on inside a case, under Logbooks.</p>')+'</div>'}
    h+='<div class="chips"><button class="chip" data-lb="editrq" data-r="'+r.id+'">Edit</button><button class="chip" aria-label="Move up" data-lb="up" data-r="'+r.id+'"'+(i?'':' disabled')+'>↑</button><button class="chip" aria-label="Move down" data-lb="dn" data-r="'+r.id+'"'+(i<rs.length-1?'':' disabled')+'>↓</button></div></div>';
  });
  h+='<div class="card"><button class="btn s" data-lb="pick" style="width:100%">Add existing cases</button></div>';
  h+='<div class="card"><h2>Add requirement</h2>'+lbField("nrt","Title (for example: Chest pain)","")+lbField("nrn","How many","","number","1")+lbField("nro","What counts (optional)","")+'<button class="btn" data-lb="addrq" style="width:100%;margin-top:6px">Add</button></div>'+
   '<details class="card" id="lbimp"><summary style="font-weight:700;min-height:44px;display:flex;align-items:center">Import</summary><h2>Import CSV</h2><p class="hint" style="margin-top:0">Columns: title, target, type (count, specific or procedure), notes. A first row with "title" is skipped.</p><label class="btn s" style="display:block;text-align:center;box-sizing:border-box">Choose CSV file<input id="csvfile" type="file" accept=".csv,text/csv,text/plain" class="hide"></label><textarea id="csvtxt" rows="3" placeholder="title,target,type,notes" style="margin-top:6px"></textarea><div id="csvprev"></div><button class="btn s" data-lb="csvprev" style="width:100%;margin-top:6px">Preview</button></div>'+
   '<div class="card"><h2>Paste a list</h2><textarea id="lbpaste" rows="4" placeholder="One per line. Add x5 or 5x at the end for the target."></textarea><button class="btn s" data-lb="paste" style="width:100%;margin-top:6px">Add these lines</button></details>';
  h+='<p class="hint">Requirements are what you type. They are not an official list.</p></div>';
  sh.innerHTML=h;
}
function lbPrint(){
  var l=lbById(lbS.id);if(!l)return;
  var rs=lbReqs(l.id),pv=document.getElementById("printview");if(!pv){pv=document.createElement("div");pv.id="printview";document.body.appendChild(pv)}
  var st=lbStat(l.id);
  pv.innerHTML='<h1 style="font-size:18px;margin:0 0 4px">'+esc(l.name)+'</h1><div style="font-size:12px;margin-bottom:10px">'+esc([l.place,(l.start||l.end)?(l.start||"")+" to "+(l.end||""):""].filter(Boolean).join(" · "))+' &middot; Printed '+esc(new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}))+' &middot; '+st.done+' of '+st.total+' requirements done</div>'((l.so||l.sd)?'<div style="font-size:12px;margin-bottom:8px">Personal sign-off note: '+esc([l.so,l.sd].filter(Boolean).join(", "))+' (not an official signature)</div>':'')+
   '<table><thead><tr><th>Requirement</th><th>Target</th><th>Done</th><th>Cases (date, code, level, supervisor)</th></tr></thead><tbody>'+
   rs.map(function(r){var x=lbReqStat(r);return '<tr><td>'+esc(r.title)+(r.min?'<br><small>Min level: '+esc(r.min)+'</small>':'')+'</td><td>'+x.t+'</td><td>'+x.shown+(x.done?' ✓':'')+'</td><td>'+lbLinked(l.id,r.id).map(function(c){return esc(c.date||"")+' '+esc(c.tag||"")+(c.sv?' · '+esc(c.sv):'')+(c.sn?' · '+esc(c.sn):'')}).join('<br>')+'</td></tr>'}).join("")+'</tbody></table>'+
   '<div style="margin-top:18px;font-size:12px">Trainee signature: ____________________ &nbsp;&nbsp; Supervisor name: ____________________ &nbsp;&nbsp; Supervisor signature: ____________________ &nbsp;&nbsp; Date: ____________</div><div style="font-size:10px;margin-top:6px">Personal record made by the trainee. Not an official document.</div>';
  document.body.classList.add("printing");
  setTimeout(function(){window.print();setTimeout(function(){document.body.classList.remove("printing")},500)},50);
}
/* ---------- Logbook handover (read-only view for a supervisor) ---------- */
var LBH_G=[["req","Requirements and progress"],["cases","Cases: de-identified summary"],["date","Case date"],["tag","Case code"],["role","Role"],["sv","Supervision"],["sn","Supervisor name"],["rn","Rotation or place"],["ln","Logbook note"]];
function lbhSummary(c){return [(c.au==="Days"&&c.ar&&c.age)?c.ar+"-day-old":c.age?ageSum(c.age):"",c.sex==="M"?"male":c.sex==="F"?"female":"",c.setting?"("+c.setting+")":"",ccLabel(c)?"with "+ccLabel(c):"",c.fdx||c.dx?"Diagnosis: "+(c.fdx||c.dx):""].filter(Boolean).join(" ")}
function lbhBuild(l,sel){
  var o={app:"wardlog-logbook",v:1,name:l.name,inc:[]},idx={},cs=[];
  if(l.place)o.place=l.place;if(l.start)o.start=l.start;if(l.end)o.end=l.end;
  o.reqs=lbReqs(l.id).map(function(r){
    var x=lbReqStat(r),q={t:r.title,n:x.t,d:x.n};if(r.min)q.m=r.min;
    if(sel.cases){q.c=lbLinked(l.id,r.id).map(function(c){
      if(idx[c.id]===undefined){idx[c.id]=cs.length;var e={s:lbhSummary(c)};
        if(sel.date)e.d=c.date;if(sel.tag&&c.tag)e.g=c.tag;if(sel.role&&c.role)e.r=c.role;if(sel.sv&&c.sv)e.v=c.sv;
        if(sel.sn&&c.sn)e.p=c.sn;if(sel.rn&&c.rn)e.w=c.rn;if(sel.ln&&c.ln)e.k=c.ln;cs.push(e)}
      return idx[c.id]})}
    return q});
  if(sel.cases)o.cases=cs;
  LBH_G.forEach(function(g){if(sel[g[0]])o.inc.push(g[1])});
  return o;
}
function lbhRisk(o){
  var t=[];(o.cases||[]).forEach(function(e){[e.s,e.g,e.w,e.k].forEach(function(x){if(x)t.push(String(x))})});
  var all=t.join(" \n "),w=[];
  if(/\d[\d\s-]{5,}\d/.test(all)&&/\d{5,}/.test(all.replace(/[\s,.-]/g,"")))w.push("A long number was found. It could be a file, ID or phone number.");
  if(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/i.test(all))w.push("An email address was found.");
  if(/\b(mr|mrs|ms|miss|dr|prof)\.?\s+[A-Za-z]/i.test(all))w.push("A title followed by a name was found in a case summary, code, place or note.");
  return w;
}
function lbhShareUI(){
  var l=lbById(lbS.id);if(!l)return;
  hoSheet('<div class="sheethead"><b>Hand over this logbook</b><button class="btn mini" data-xact="hoclose">Close</button></div><div class="sheetbody">'+
   '<div class="card"><h2>Choose what to share</h2><p class="hint" style="margin:0 0 6px">A supervisor can read and print it. Untick what you do not want to send.</p>'+
   LBH_G.map(function(g){return '<label class="small" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" class="lbh-g" data-g="'+g[0]+'" style="width:auto" checked> '+esc(g[1])+'</label>'}).join("")+
   '<p class="hint">Do not put patient names, phone numbers or file numbers in the case code, place or note. The app warns if the text looks like one.</p></div>'+
   '<div class="card"><button class="btn" data-xact="lbhcreate" style="width:100%">Create link</button><div id="ho-out" style="margin-top:12px"></div>'+
   '<p class="hint">The logbook is inside the link. Anyone with the link can read it. Share it only with your supervisor.</p></div></div>');
}
function lbhCreate(){
  var l=lbById(lbS.id);if(!l)return;
  var sel={};document.querySelectorAll(".lbh-g").forEach(function(x){sel[x.dataset.g]=x.checked});
  var o=lbhBuild(l,sel),warn=lbhRisk(o),out=$("#ho-out");
  hoEncode(o).then(function(code){
    var url=hoBase()+"#l="+code,qrOK=url.length<=1800,svg="";
    if(qrOK){try{var q=qrcode(0,"L");q.addData(url);q.make();svg=q.createSvgTag(4,2)}catch(e){qrOK=false}}
    window._hoUrl=url;
    out.innerHTML=(warn.length?'<div class="warn" style="margin-bottom:10px"><b>Check before sharing</b><br>'+warn.map(esc).join("<br>")+'<br>Fix it in the case, then create the link again.</div>':"")+
     '<label>Link ('+url.length+' characters)</label><textarea readonly id="ho-url" style="min-height:70px;font-size:12px">'+esc(url)+'</textarea>'+
     '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="btn mini" data-xact="hocopy">Copy link</button>'+(navigator.share?'<button class="btn s mini" data-xact="hoshare">Share...</button>':"")+'</div>'+
     (qrOK?'<div style="margin-top:12px;text-align:center"><div id="ho-qr" style="background:#fff;display:inline-block;padding:8px;border-radius:10px;width:min(300px,100%)">'+svg+'</div></div>':'<p class="hint" style="margin-top:12px">Too large for a QR code. Send the link.</p>');
    var sv=out.querySelector("#ho-qr svg");if(sv){sv.removeAttribute("width");sv.removeAttribute("height");sv.style.width="100%";sv.style.height="auto"}
  });
}
function lbhClean(o){
  if(!o||o.app!=="wardlog-logbook"||!Array.isArray(o.reqs))return null;
  function S(x,n){return typeof x==="string"?x.slice(0,n):""}
  var r={name:S(o.name,80)||"Logbook",place:S(o.place,120),start:/^\d{4}-\d{2}-\d{2}$/.test(o.start)?o.start:"",end:/^\d{4}-\d{2}-\d{2}$/.test(o.end)?o.end:"",inc:(Array.isArray(o.inc)?o.inc:[]).slice(0,20).map(function(x){return S(x,60)})};
  r.cases=(Array.isArray(o.cases)?o.cases:[]).slice(0,500).map(function(e){e=e||{};return {s:S(e.s,300),d:/^\d{4}-\d{2}-\d{2}$/.test(e.d)?e.d:"",g:S(e.g,40),r:ROLES.indexOf(e.r)>=0?e.r:"",v:LEVELS.indexOf(e.v)>=0?e.v:"",p:S(e.p,80),w:S(e.w,120),k:S(e.k,500)}});
  r.reqs=o.reqs.slice(0,200).map(function(q){q=q||{};return {t:S(q.t,120),n:Math.max(1,Math.min(999,parseInt(q.n,10)||1)),d:Math.max(0,Math.min(9999,parseInt(q.d,10)||0)),m:LEVELS.indexOf(q.m)>=0?q.m:"",c:(Array.isArray(q.c)?q.c:[]).filter(function(i){return Number.isInteger(i)&&i>=0&&i<r.cases.length}).slice(0,500)}});
  return r;
}
function lbhCaseHTML(e,hasMeta){
  var m=[e.d?fmtDate(e.d):"",e.g].filter(Boolean).join(" · "),x=[e.r?"Role: "+e.r:"",e.v?"Supervision: "+e.v:"",e.p?"Supervisor: "+e.p:"",e.w?"Place: "+e.w:""].filter(Boolean).join(" · ");
  return '<div class="small" style="margin:6px 0;padding-left:8px;border-left:3px solid var(--line,#dde)">'+(m?'<b>'+esc(m)+'</b><br>':'')+esc(e.s)+(x?'<br><span class="muted">'+esc(x)+'</span>':'')+(e.k?'<br><i>'+esc(e.k)+'</i>':'')+'</div>';
}
function lbhView(o){
  var done=0;o.reqs.forEach(function(q){if(q.d>=q.n)done++});
  var h='<div class="sheethead"><b>Logbook from a trainee</b><button class="btn mini" data-xact="hocancel">Close</button></div><div class="sheetbody">'+
   '<div class="card"><h2>'+esc(o.name)+'</h2>'+(o.place||o.start||o.end?'<p class="small muted" style="margin:0">'+esc([o.place,(o.start||o.end)?(o.start||"…")+" to "+(o.end||"…"):""].filter(Boolean).join(" · "))+'</p>':'')+
   lbBar(done,o.reqs.length)+'<b>'+done+' / '+o.reqs.length+' requirements done</b><p class="hint">Read-only view. Nothing is saved on this phone.</p>'+
   ((o.inc||[]).length?'<p class="small muted" style="margin:8px 0 2px">Included</p><div class="chips">'+o.inc.map(function(n){return '<span class="chip sm">'+esc(n)+'</span>'}).join("")+'</div>':'')+
   '<button class="btn s" data-xact="lbhprint" style="width:100%;margin-top:8px">Print / save as PDF</button></div>';
  o.reqs.forEach(function(q){
    h+='<div class="card"><div class="lbreq'+(q.d>=q.n?' on':'')+'" style="margin:0"><span class="ck">'+(q.d>=q.n?"✓":"")+'</span><span class="tx">'+esc(q.t)+(q.m?'<small>Minimum level: '+esc(q.m)+'</small>':'')+'</span><span class="ct">'+Math.min(q.d,q.n)+'/'+q.n+'</span></div>'+lbBar(q.d,q.n)+q.c.map(function(i){return lbhCaseHTML(o.cases[i])}).join("")+'</div>';
  });
  hoSheet(h+'</div>');window._lbhIn=o;
}
function lbhPrint(){
  var o=window._lbhIn;if(!o)return;
  var pv=document.getElementById("printview");if(!pv){pv=document.createElement("div");pv.id="printview";document.body.appendChild(pv)}
  var done=0;o.reqs.forEach(function(q){if(q.d>=q.n)done++});
  pv.innerHTML='<h1 style="font-size:18px;margin:0 0 4px">'+esc(o.name)+'</h1><div style="font-size:12px;margin-bottom:10px">'+esc([o.place,(o.start||o.end)?(o.start||"")+" to "+(o.end||""):""].filter(Boolean).join(" · "))+' &middot; '+done+' of '+o.reqs.length+' requirements done</div>'+
   '<table><thead><tr><th>Requirement</th><th>Target</th><th>Done</th><th>Cases</th></tr></thead><tbody>'+
   o.reqs.map(function(q){return '<tr><td>'+esc(q.t)+(q.m?'<br><small>Min level: '+esc(q.m)+'</small>':'')+'</td><td>'+q.n+'</td><td>'+Math.min(q.d,q.n)+(q.d>=q.n?' ✓':'')+'</td><td>'+q.c.map(function(i){var e=o.cases[i];return esc([e.d,e.g,e.s,e.r,e.v,e.p,e.w,e.k].filter(Boolean).join(" · "))}).join('<br>')+'</td></tr>'}).join("")+'</tbody></table>'+
   '<div style="margin-top:18px;font-size:12px">Supervisor name: ____________________ &nbsp;&nbsp; Signature: ____________________ &nbsp;&nbsp; Date: ____________</div><div style="font-size:10px;margin-top:6px">Personal record made by the trainee. Not an official document.</div>';
  document.body.classList.add("printing");
  setTimeout(function(){window.print();setTimeout(function(){document.body.classList.remove("printing")},500)},50);
}

function lbOpenSheet(id){lbS={id:id,edit:"",open:"",filter:"all"};var sh=lbSheet();lbRender();sh.classList.remove("hide");document.body.style.overflow="hidden";sh.scrollTop=0}
function lbVal(id){var e=document.getElementById(id);return e?e.value.trim():""}
function csvRows(t){var rows=[],row=[],cur="",q=false;t=String(t||"").replace(/^\uFEFF/,"");
  for(var i=0;i<t.length;i++){var ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
    else if(ch==='"')q=true;else if(ch===","){row.push(cur);cur=""}else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&t[i+1]==="\n")i++;row.push(cur);cur="";if(row.some(function(x){return x.trim()}))rows.push(row);row=[]}else cur+=ch}
  row.push(cur);if(row.some(function(x){return x.trim()}))rows.push(row);return rows}
function lbCsvParse(t){
  var rows=csvRows(t),ok=[],bad=0;
  rows.forEach(function(r,i){var ti=(r[0]||"").trim();if(i===0&&ti.toLowerCase()==="title")return;
    var n=r[1]==null||String(r[1]).trim()===""?1:parseInt(r[1],10),ty=(r[2]||"count").trim().toLowerCase();
    if(!ti||!(n>=1&&n<=999)||["count","specific","procedure"].indexOf(ty)<0){bad++;return}
    ok.push({title:ti.slice(0,120),target:ty==="specific"?1:n,type:ty,notes:(r[3]||"").trim().slice(0,200)})});
  return {ok:ok,bad:bad};
}
var lbCsvOk=[];
function lbParse(line){var pm=line.match(/^\s*(\d{1,3})\s*[x×]\s+(.+)$/i);if(pm)return {title:pm[2].trim(),target:parseInt(pm[1],10)};var m=line.match(/^(.*?)\s*(?:[x×]\s*(\d{1,3})|(\d{1,3})\s*[x×])\s*$/i);if(m&&(m[1]||"").trim())return {title:m[1].trim(),target:parseInt(m[2]||m[3],10)};return {title:line.trim(),target:1}}
function lbAddReq(title,target,notes,type){if(!title)return false;var rs=lbReqs(lbS.id);LB.reqs.push({id:uid(),lb:lbS.id,title:title,type:type||"count",target:Math.max(1,Math.min(999,target||1)),notes:notes||"",order:rs.length?rs[rs.length-1].order+1:0,updated:Date.now()});return true}
document.addEventListener("change",function(e){if(e.target.id==="csvfile"&&e.target.files[0]){var f=new FileReader();f.onload=function(){document.getElementById("csvtxt").value=String(f.result||"").slice(0,200000)};f.readAsText(e.target.files[0])}});
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-lb]");if(!b)return;
  var a=b.dataset.lb,l=b.dataset.l,r=b.dataset.r,lg=lbById(lbS.id),rq=r&&LB.reqs.find(function(x){return x.id===r});
  if(a==="ctog"||a==="creq"){lbCaseAct(a,l,r);return}
  if(a==="new"){appField({title:"New logbook",ph:"Name, e.g. Cardiology rotation",ok:"Create",check:function(v){return LB.logbooks.some(function(x){return (x.name||"").trim().toLowerCase()===v.toLowerCase()})?"You already have a logbook with this name.":""}},function(nm){var o={id:uid(),name:nm.slice(0,80),place:"",start:"",end:"",archived:false,created:Date.now(),updated:Date.now()};LB.logbooks.push(o);lbSave();lbOpenSheet(o.id)});return}
  if(a==="open"){lbOpenSheet(l);return}
  if(a==="dellist"){if(lbDelete(l))renderLog();return}
  if(a==="close"){lbClose();return}
  if(a==="print"){lbPrint();return}
  if(a==="hand"){lbhShareUI();return}
  if(!lg)return;
  if(a==="filt"){lbS.filter=b.dataset.f}
  else if(a==="cancel"){lbS.edit=""}
  else if(a==="pick"){lbS.edit="pick";lbS.pf="";lbS.pt=""}
  else if(a==="pfilt"){lbS.pf=lbVal("pfrom");lbS.pt=lbVal("pto")}
  else if(a==="pickadd"){var n=0;document.querySelectorAll(".pk:checked").forEach(function(x){var c=cases.find(function(y){return y.id===x.value});if(c){(c.lbk=c.lbk||[]).push({l:lg.id,r:"",t:Date.now()});c.updated=Date.now();n++}});if(!n){toast("Select at least one case");return}persist();lbS.edit="";lbS.msg="Added "+n+" case"+(n===1?"":"s")+"."}
  else if(a==="editlb"){lbS.edit="lb"}
  else if(a==="savelb"){lg.name=lbVal("lbn")||lg.name;lg.place=lbVal("lbp");lg.start=lbVal("lbs");lg.end=lbVal("lbe");lg.so=lbVal("lbso");lg.sd=lbVal("lbsd");lbTouch(lg);lbSave();lbS.edit=""}
  else if(a==="arch"){lg.archived=!lg.archived;lbTouch(lg);lbSave();lbS.edit="";if(lg.archived){lbClose();toast("Archived");return}}
  else if(a==="dellb"){if(!lbDelete(lg.id))return;lbClose();return}
  else if(a==="setlv"){var cc=cases.find(function(x){return x.id===b.dataset.c});if(cc){cc.sv=b.dataset.v;cc.updated=Date.now();persist()}}
  else if(a==="rqopen"){lbS.open=lbS.open===r?"":r}
  else if(a==="editrq"){lbS.edit=r}
  else if(a==="saverq"&&rq){var t=lbVal("rqt");if(!t){toast("Type a title first");return}rq.title=t;var ty=lbVal("rqy");rq.type=ty==="specific"||ty==="procedure"?ty:"count";rq.target=rq.type==="specific"?1:Math.max(1,Math.min(999,parseInt(lbVal("rqn"),10)||1));rq.notes=lbVal("rqo");rq.min=lbVal("rqm");lbTouch(rq);lbSave();lbS.edit=""}
  else if(a==="delrq"&&rq){var n=lbLinked(rq.lb,rq.id).length;if(!cfm("delrq"+rq.id,"Delete this requirement?",rq.title+(n?". "+n+" counted case"+(n===1?"":"s")+" will stay in your log but stop counting here.":"."),"Delete",function(){b.click()}))return;LB.reqs=LB.reqs.filter(function(x){return x.id!==rq.id});cases.forEach(function(c){if((c.lbk||[]).some(function(k){return k.r===rq.id})){c.lbk=c.lbk.filter(function(k){return k.r!==rq.id});if(!c.lbk.some(function(k){return k.l===rq.lb}))c.lbk.push({l:rq.lb,r:"",t:Date.now()});c.updated=Date.now()}});persist();lbSave();lbS.edit=""}
  else if(a==="addrq"){var t2=lbVal("nrt");if(!t2){toast("Type a title first");return}lbAddReq(t2,parseInt(lbVal("nrn"),10)||1,lbVal("nro"));lbSave()}
  else if(a==="csvprev"){var tx=document.getElementById("csvtxt").value,pr=lbCsvParse(tx);lbCsvOk=pr.ok;var pv=document.getElementById("csvprev");pv.innerHTML=(pr.ok.length||pr.bad?'<p class="small">'+pr.ok.length+' ready'+(pr.bad?', '+pr.bad+' row'+(pr.bad===1?"":"s")+' skipped (empty title, bad number or unknown type)':'')+'.</p>'+pr.ok.slice(0,8).map(function(x){return '<div class="small">'+esc(x.title)+' · '+x.target+' · '+x.type+'</div>'}).join("")+(pr.ok.length?'<button class="btn" data-lb="csvadd" style="width:100%;margin-top:6px">Import '+pr.ok.length+'</button>':''):'<p class="hint">Nothing to import.</p>');return}
  else if(a==="csvadd"){lbCsvOk.forEach(function(x){lbAddReq(x.title,x.target,x.notes,x.type)});var n2=lbCsvOk.length;lbCsvOk=[];lbSave();toast("Imported "+n2)}
  else if(a==="paste"){var lines=(document.getElementById("lbpaste").value||"").split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean),c=0;lines.forEach(function(x){var p=lbParse(x);if(lbAddReq(p.title,p.target))c++});if(!c){toast("Nothing to add");return}lbSave();toast("Added "+c)}
  else if((a==="up"||a==="dn")&&rq){var rs=lbReqs(lg.id),i=rs.indexOf(rq),j=a==="up"?i-1:i+1;if(rs[j]){var t3=rs[i].order;rs[i].order=rs[j].order;rs[j].order=t3;if(rs[i].order===rs[j].order)rs[j].order+=a==="up"?1:-1;lbTouch(rs[i]);lbTouch(rs[j]);lbSave()}}
  lbRender();
});
function lbMerge(data){
  var n=0;if(!data||typeof data!=="object")return 0;
  function mg(arr,inc){(Array.isArray(inc)?inc:[]).forEach(function(o){if(!o||typeof o!=="object"||!o.id)return;var i=arr.findIndex(function(x){return x.id===o.id});
    if(i<0){arr.push(o);n++}else if((o.updated||0)>(arr[i].updated||0)){arr[i]=o;n++}})}
  mg(LB.logbooks,data.logbooks);mg(LB.reqs,data.lbreqs);
  LB.reqs=LB.reqs.filter(function(r){return r&&r.lb&&r.title});
  if(n)lbSave();return n;
}

/* ---------- events ---------- */
document.addEventListener("input",function(e){
  var t=e.target;
  if(t.dataset&&t.dataset.f==="agein"){ageSet(t.value);var _am=plAge(t.value,draft.au);if(_am){draft.age="";draft.ar=""}plMsg(t,_am);refreshVits();if(typeof cpRefresh==="function")cpRefresh();return}
   if(t.dataset&&t.dataset.f){draft[t.dataset.f]=t.value;if(t.id==="dnnum")syncDur();if(t.dataset.f==="age")refreshVits();return}
  if(t.dataset&&t.dataset.ddx!==undefined){draft.ddx[parseInt(t.dataset.ddx,10)]=t.value;return}
  if(t.id==="dnrange"){var rv=parseInt(t.value,10);draft.dn=rv>0?String(rv):"";var nn=$("#dnnum");if(nn)nn.value=draft.dn;return}
  if(t.dataset&&t.dataset.vit){
    var vk=t.dataset.vit; draft.v[vk]=t.value;var _pm=plVit(vk,t.value)||plWarn(vk,t.value);plMsg(t,_pm);draft._vp=draft._vp||{};if(_pm&&_pm.indexOf("Not saved")===0){draft.v[vk]="";if(/must be (higher|lower) than/.test(_pm))draft._vp[vk]=t.value;else delete draft._vp[vk]}else delete draft._vp[vk];
    (function(){var ok=vk==="sbp"?"dbp":vk==="dbp"?"sbp":"";if(!ok)return;var pv=draft._vp[ok];var oi=document.querySelector('[data-vit="'+ok+'"]');
      if(pv!==undefined&&(draft.v[ok]===""||draft.v[ok]===undefined)){var m2=plVit(ok,pv);if(!m2){draft.v[ok]=pv;delete draft._vp[ok];if(oi){oi.value=pv;plMsg(oi,"");oi.classList.toggle("abn",vitAbn(ok,pv,draft.age,draft.ru))}}else if(oi)plMsg(oi,m2)}
      else if(oi&&draft.v[ok]!==""&&draft.v[ok]!==undefined&&!plVit(ok,draft.v[ok]))plMsg(oi,"")})(); t.classList.toggle("abn",vitAbn(vk,t.value,draft.age,draft.ru));
    if(draft.vn){draft.vn=false;var vb=$("#vnbtn");if(vb)vb.classList.remove("on")}
    return;
  }
  if(t.id==="csearch"){q=t.value;renderList()}
  if(t.id==="ccsearch"){ccq=t.value;renderCC()}
});
document.addEventListener("change",function(e){
  if(e.target.id==="sortsel"){sortBy=e.target.value;renderList();return}
  if(e.target.id==="lbfsel"){lbF=e.target.value;renderList();return}
  if(e.target.id==="impfile"&&e.target.files[0]){importFile(e.target.files[0]);e.target.value=""}
});
document.addEventListener("click",function(e){
  var el=e.target.closest("button,[data-edit]"); if(!el)return;
  if(el.tagName==="BUTTON"&&el.closest("summary"))e.preventDefault();

  if(el.dataset.tab){ if(el.dataset.tab==="add"){
    var _mean=false;try{_mean=(typeof SAFE!=="undefined"&&SAFE.meaningful(draft))}catch(x){_mean=false}
    if(_mean){
      var _d=draft;
      if(!cfm("newcase","Start a new case?","Your current case is not saved. A copy stays in the recent-draft history.","Start new",function(){try{SAFE.histPush({t:Date.now(),draft:_d})}catch(x){}draft=blank();ccq="";openGroup="";step=1;setTab("add")}))return;
      return}
    draft=blank();ccq="";openGroup="";step=1} setTab(el.dataset.tab); return }
  if(el.dataset.toggle){e.stopPropagation();var _tg=el.dataset.toggle,_tcs=cases.find(function(x){return x.id===_tg}),_tcl=_tcs&&_tcs.status!=="Closed";if(!cfm("tg"+_tg,_tcl?"Close this case?":"Reopen this case?",_tcl?"The case moves to Closed and leaves the open list.":"The case returns to the open list.",_tcl?"Close case":"Reopen case",function(){el.click()}))return;toggleStatus(_tg);return}
  if(el.dataset.edit){caseView(el.dataset.edit);return}
  if(el.dataset.cc!==undefined){selectCC(el.dataset.cc);return}
  if(el.dataset.hx){
    var hk=el.dataset.hx, ht=el.dataset.t, hm=draft[hk], hc=hm[ht]||0, hn=(hc+1)%3;
    if(hn)hm[ht]=hn; else delete hm[ht];
    if(!hn&&(hk==="pm"?PMH:PSH).indexOf(ht)<0)renderHx(hk);
    else{el.classList.toggle("on",hn===1);el.classList.toggle("neg",hn===2)}
    return;
  }
  if(el.dataset.oth){
    var orw=el.closest(".card").querySelector('[data-orow="'+el.dataset.oth+'"]');
    if(orw){orw.classList.toggle("hide");var oin=orw.querySelector("input");if(oin&&!orw.classList.contains("hide"))oin.focus()}
    return;
  }
  if(el.dataset.othadd){addOther(el.dataset.othadd,el.parentNode.querySelector("input"));return}
  if(el.dataset.hsc){delete draft.hs[el.dataset.hsc];renderHist();return}
  if(el.dataset.cu){
    var cf=el.dataset.cu, ct=el.dataset.t, co=(draft.cu[cf]=draft.cu[cf]||{}), cs=co[ct]||0, cn=(cf==="R")?0:(cs+1)%3;
    if(cn)co[ct]=cn; else delete co[ct];
    if(!Object.keys(co).length)delete draft.cu[cf];
    if(cf==="R")renderRed(); else if(cf.charAt(0)==="X")renderFindings(); else renderHist();
    updG(); return;
  }
  if(el.dataset.hs){
    var hq=el.dataset.hs, ho=el.dataset.o;
    if(draft.hs[hq]===ho)delete draft.hs[hq]; else draft.hs[hq]=ho;
    el.parentNode.querySelectorAll("[data-hs]").forEach(function(b){b.classList.toggle("on",b.dataset.o===draft.hs[hq])});
    var oldc=el.parentNode.querySelector("[data-hsc]"); if(oldc)oldc.remove();
    updG(); return;
  }
  if(el.dataset.fq){
    var fid=el.dataset.fq, cur=draft.qa[fid]||0, nx=(cur+1)%3;
    if(nx)draft.qa[fid]=nx; else delete draft.qa[fid];
    el.classList.toggle("on",nx===1); el.classList.toggle("neg",nx===2); updG(); return;
  }
  if(el.dataset.pdone!==undefined){var pdx=el.dataset.pdone;draft.pdone=draft.pdone||[];var pdi=draft.pdone.indexOf(pdx);if(pdi>-1)draft.pdone.splice(pdi,1);else draft.pdone.push(pdx);plDoneRender();updSum();return}
  if(el.dataset.pl!==undefined){
    var px=el.dataset.pl, pi=draft.plan.indexOf(px);
    if(pi>-1)draft.plan.splice(pi,1); else draft.plan.push(px);
    el.classList.toggle("on",pi<0);
    if(pi>-1&&flatPlan().indexOf(px)<0){delete draft.pcs[px];renderPlan()}
    return;
  }
  if(el.dataset.fudel!==undefined){draft.fu.splice(+el.dataset.fudel,1);renderFU();syncFU();return}
  if(el.dataset.rdt!==undefined){var rr=draft.rd[parseInt(el.dataset.rdt,10)];if(rr){rr.done=!rr.done;renderRD();syncRD()}return}
  if(el.dataset.rddel!==undefined){draft.rd.splice(parseInt(el.dataset.rddel,10),1);renderRD();syncRD();return}
  if(el.dataset.rdg){toggleRead(el.dataset.rdg);return}
  if(el.dataset.gk){
    var gid=el.dataset.gk, gi=draft.chk.indexOf(gid);
    if(gi>-1)draft.chk.splice(gi,1); else draft.chk.push(gid);
    el.classList.toggle("on",gi<0); updG(); return;
  }
  if(el.dataset.grp!==undefined){openGroup=(openGroup===el.dataset.grp)?"":el.dataset.grp;renderCC();return}

  var sg=el.closest("[data-seg]");
  if(sg&&el.dataset.v!==undefined){
    var name=sg.dataset.seg, v=el.dataset.v;
    if(name==="filter"){filter=v;renderCases();return}
    var prevv=draft[name];
    if(name==="sex"){var _sm2=plSexCC(v,draft.cc);if(_sm2){toast(_sm2);return}}
    if(OPTIONAL[name]&&draft[name]===v)draft[name]=""; else draft[name]=v;
    if(name==="role"||name==="sv")lgaAfter(name,prevv);
    sg.querySelectorAll("[data-v]").forEach(function(b){b.classList.toggle("on",b.dataset.v===draft[name]);b.setAttribute("aria-pressed",b.dataset.v===draft[name])});
    if(name==="status"){var ow2=$("#outwrap");if(ow2)ow2.classList.toggle("hide",draft.status!=="Closed");var fx2=$("#fdxwrap");if(fx2)fx2.classList.toggle("hide",draft.status!=="Closed")}
    if(name==="fh"){var fw=$("#fhwrap");if(fw)fw.classList.toggle("hide",draft.fh!=="Present")}
    if(name==="du")syncDur();
    if(name==="au"){var ai=document.querySelector("[data-f=agein]");if(ai){ageSet(ai.value);var _am3=plAge(ai.value,draft.au);if(_am3){draft.age="";draft.ar=""}plMsg(ai,_am3);ai.placeholder=ageUnitHint(draft.au);refreshVits()}}
    if(name==="ru"&&prevv!==draft.ru)switchRU(prevv);
    return;
  }
  var act=el.dataset.act; if(!act)return;
  if(act==="save")saveCase();
  else if(act==="vnormal"){
    draft.vn=!draft.vn;
    draft.vnk=draft.vn?1:0;
    if(draft.vn){draft.v={};document.querySelectorAll("[data-vit]").forEach(function(i){i.value="";i.classList.remove("abn")})}
    $("#vnbtn").classList.toggle("on",draft.vn);
  }
  else if(act==="copysum"){copyText(sumText(draft)).then(function(ok){toast(ok?"Summary copied":"Copy failed")})}
  else if(act==="fuadd")addFU();
  else if(act==="rdadd")addRD();
  else if(act==="ccchange"){window._ccch=1;renderCC()}
  else if(act==="ccclear"){window._ccch=0;draft.cc="";draft.ccOther="";var ow=$("#ccotherwrap");ow.classList.add("hide");var oi2=ow.querySelector("input");if(oi2)oi2.value="";draft.chk=[];draft.qa={};draft.hs={};draft.cu={};renderCC();renderGuide();renderFindings()}
  else if(act==="cancel"){SAFE.clearDraft();draft=blank();ccq="";openGroup="";setTab("cases")}
  else if(act==="del")deleteCase();
  else if(act==="exp-json"){download("yourlog-backup-"+stamp()+".json",payload(),"application/json");markBackup();renderBk();toast("Backup downloaded")}
  else if(act==="copy-json"){copyText(payload()).then(function(ok){if(ok){markBackup();renderBk();toast("Copied")}else toast("Copy failed. Use the download button")})}
  else if(act==="exp-csv")exportCSV();
  else if(act==="wipe"){
    appField({title:"Delete all cases?",body:"This deletes every case on this phone. You can bring cases back from Recently deleted for 30 days.",label:"Type DELETE to confirm",ok:"Delete all",need:"DELETE"},function(){cases.slice().forEach(function(c){try{SAFE.toTrash(c)}catch(e){}});cases=[];persist();updateCount();renderBk();toast("All cases deleted. See Settings > Recently deleted")})
  }
});

document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&e.target.id==="funew"){e.preventDefault();addFU()}});
document.addEventListener("keydown",function(e){var t=e.target;if(e.key==="Enter"&&t&&t.dataset&&t.dataset.othin){e.preventDefault();addOther(t.dataset.othin,t)}});

document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("button"); if(!el)return;
  var d=el.dataset; if(!d)return; cpIs(draft);
  setTimeout(cpStrips,80);
  if(d.cp!==undefined){cpTap(d.cp);return}
  if(d.cpmore!==undefined){cpMore[d.cpmore]=!cpMore[d.cpmore];if(el.closest("#findings"))cpExam();else cpHist();cpRefresh();return}
  if(d.cprf!==undefined){cpRedTap(parseInt(d.cprf,10));return}
  if(d.cpdx!==undefined){var x=CP2.DX.filter(function(y){return y.id===d.cpdx})[0];if(x)cpDdxPick(x.name);return}
  if(d.cpuse!==undefined){var rk=cpRank(draft);cpDdxPick("",rk.top.map(function(x){return x.d.name}));return}
  if(d.cpl!==undefined){cpPlanTap(d.cpl);return}
  if(d.cpcalc!==undefined){cpCalcOpen(d.cpcalc,d.cpname||"");return}
  if(d.cpread!==undefined){if(d.cpread.indexOf("un:")===0){try{localStorage.setItem("wardlog.lib.active","un")}catch(x){}un.view="topic";un.id=parseInt(d.cpread.slice(3),10);un.path=[];setTab("lib");if(!un.data)unLoad();return}var ids=d.cpread.split(",");if(ids.length===1)openLib(ids[0],"add");else{var fb={dataset:{lib:d.cpread},getBoundingClientRect:function(){return el.getBoundingClientRect()}};libPick(fb)}return}
});
document.addEventListener("scroll",function(e){var t=e.target;if(t&&t.classList&&t.classList.contains("blk"))cpStrips()},true);
document.addEventListener("input",function(e){
  var t=e.target; if(!t||!t.dataset)return;
  if(t.dataset.cpn){draft.v=draft.v||{};draft.v[t.dataset.cpn]=t.value;cpRefresh();return}
  if(t.dataset.vit&&cpIs(draft))setTimeout(cpRefresh,0);
});
document.addEventListener("click",function(){if(tab==="add")setTimeout(refreshAdd,0)});
document.addEventListener("input",function(){if(tab==="add")setTimeout(refreshAdd,0)});
document.addEventListener("keydown",function(e){
  if(e.key!=="Enter")return;
  if(e.target&&e.target.id==="rdnew"){e.preventDefault();addRD()}
  if(tab==="add")setTimeout(refreshAdd,0);
});
document.addEventListener("toggle",function(e){var t=e.target;if(t&&t.dataset&&t.dataset.sec)secOpen[t.dataset.sec]=t.open},true);
var dirT=0;
new MutationObserver(function(){if(!dirT)dirT=setTimeout(function(){dirT=0;applyDir(document)},0)}).observe(document.body,{childList:true,subtree:true});
if(!storageOK)showWarn();
updateCount();
setTab("today");
setTimeout(bootSafety,300);
setTimeout(hoCheckHash,500);

/* ---------- Diagnosis autocomplete (offline reference list) ---------- */
var DXRAW=[/*DATA line 3898 len 46414*/];
var DXL=DXRAW.split("\n").map(function(l){var p=l.split("|"),n=p[0],a=p[1]?p[1].split(";"):[];var all=[n].concat(a).map(function(x){return x.toLowerCase()});return{n:n,all:all}});
var dxBox=null,dxIn=null,dxSel=-1,dxItems=[];
function dxCustom(){var s={},o=[];(cases||[]).forEach(function(c){[c.dx,c.fdx].concat(c.ddx||[]).forEach(function(x){x=(x||"").trim();if(x&&!s[x.toLowerCase()]){s[x.toLowerCase()]=1;o.push(x)}})});return o}
function dxSearch(q){
  q=q.trim().toLowerCase(); if(q.length<2)return[];
  var toks=q.split(/\s+/),res=[],seen={};
  function sc(e){
    var best=9;
    for(var i=0;i<e.all.length;i++){
      var s=e.all[i];
      if(s===q){best=Math.min(best,i?-1:-2);continue}
      if(s.indexOf(q)===0){best=Math.min(best,i?0:1);continue}
      var ok=toks.every(function(t){return s.split(/[\s\-\/(),]+/).some(function(w){return w.indexOf(t)===0})});
      if(ok){best=Math.min(best,2);continue}
      if(s.indexOf(q)>-1)best=Math.min(best,3);
    }
    return best;
  }
  DXL.forEach(function(e){var s=sc(e);if(s<9){res.push({n:e.n,s:s});seen[e.n.toLowerCase()]=1}});
  dxCustom().forEach(function(x){if(seen[x.toLowerCase()])return;var s=sc({all:[x.toLowerCase()]});if(s<9)res.push({n:x,s:s-0.5,c:1})});
  res.forEach(function(x,i){x.i=i});
  res.sort(function(a,b){return a.s-b.s||a.i-b.i});
  var good=res.filter(function(x){return x.s<3});
  return (good.length>=5?good:res).slice(0,10);
}
function dxIsField(t){return t&&t.tagName==="INPUT"&&(t.id==="dxin"||t.id==="fdxin"||(t.dataset&&t.dataset.ddx!==undefined))}
function dxHide(){if(dxBox)dxBox.classList.add("hide");dxItems=[];dxSel=-1}
function dxPos(){
  if(!dxBox||!dxIn||dxBox.classList.contains("hide"))return;
  var r=dxIn.getBoundingClientRect(),vh=window.innerHeight,navH=60,below=vh-navH-r.bottom,h=Math.min(dxBox.scrollHeight,240);
  dxBox.style.left=r.left+"px";dxBox.style.width=r.width+"px";
  if(below<h&&r.top>below){dxBox.style.top="auto";dxBox.style.bottom=(vh-r.top+2)+"px";dxBox.style.maxHeight=Math.min(240,r.top-70)+"px"}
  else{dxBox.style.bottom="auto";dxBox.style.top=(r.bottom+2)+"px";dxBox.style.maxHeight=Math.max(120,Math.min(240,below-6))+"px"}
}
function dxShow(inp){
  dxIn=inp;dxItems=dxSearch(inp.value);dxSel=-1;
  if(!dxBox){dxBox=document.createElement("div");dxBox.id="dxbox";dxBox.setAttribute("role","listbox");document.body.appendChild(dxBox)}
  if(!dxItems.length){dxHide();return}
  dxBox.innerHTML=dxItems.map(function(x,i){return '<div class="dxo" role="option" dir="auto" data-i="'+i+'">'+esc(x.n)+(x.c?' <small>your list</small>':'')+'</div>'}).join("");
  dxBox.classList.remove("hide");dxPos();
}
function dxPick(i){
  var x=dxItems[i];if(!x||!dxIn)return;
  dxIn.value=x.n;dxIn.dispatchEvent(new Event("input",{bubbles:true}));
  dxHide();
}
function dxMark(){
  if(!dxBox)return;
  Array.prototype.forEach.call(dxBox.children,function(c,i){c.classList.toggle("on",i===dxSel);if(i===dxSel)c.scrollIntoView({block:"nearest"})});
}
document.addEventListener("input",function(e){if(dxIsField(e.target))dxShow(e.target)});
document.addEventListener("focusin",function(e){if(dxIsField(e.target)&&e.target.value.trim().length>=2)dxShow(e.target);else if(!dxIsField(e.target))dxHide()});
document.addEventListener("keydown",function(e){
  if(!dxBox||dxBox.classList.contains("hide")||!dxIsField(e.target))return;
  if(e.key==="ArrowDown"){e.preventDefault();dxSel=(dxSel+1)%dxItems.length;dxMark()}
  else if(e.key==="ArrowUp"){e.preventDefault();dxSel=(dxSel<=0?dxItems.length:dxSel)-1;dxMark()}
  else if(e.key==="Enter"&&dxSel>-1){e.preventDefault();dxPick(dxSel)}
  else if(e.key==="Escape"||e.key==="Tab")dxHide();
},true);
var dxY=null;
document.addEventListener("pointerdown",function(e){
  var o=e.target.closest&&e.target.closest(".dxo");
  if(o){dxY=e.clientY;if(e.pointerType==="mouse")e.preventDefault()}
  else if(!dxIsField(e.target))dxHide();
},true);
document.addEventListener("click",function(e){
  var o=e.target.closest&&e.target.closest(".dxo");
  if(o)dxPick(parseInt(o.dataset.i,10));
},true);
window.addEventListener("scroll",function(e){if(dxBox&&e.target===dxBox)return;dxPos()},true);window.addEventListener("resize",dxPos);


/* ---------- Library ---------- */
/*DATA line 3972 len 266462*/
var lib={id:null,q:"",cat:"",from:""};
function lnorm(s){return String(s||"").toLowerCase().replace(/\s+/g," ").trim()}
function lstrip(s){return lnorm(String(s||"").replace(/\s*\([^)]*\)\s*/g," "))}
function libKeys(e){return [e.t].concat(e.al||[]).map(function(x){return[lnorm(x),lstrip(x)]})}
function lsq(s){return lstrip(s).replace(/[^a-z0-9\u0600-\u06ff]/g,"")}
function libMatches(name){
  var n=lsq(name),out=[]; if(n.length<2)return out;
  var cl=cpLibByName(name); if(cl.length){LIB.forEach(function(e){if(cl.indexOf(e.id)>-1)out.push(e)});return out}
  LIB.forEach(function(e){
    var ks=[e.t].concat(e.al||[],e.dx||[]);
    for(var j=0;j<ks.length;j++){if(lsq(ks[j])===n){out.push(e);return}}
  });
  return out;
}
function libBtns(){
  document.querySelectorAll("[data-libgo]").forEach(function(b){
    var i=document.getElementById(b.dataset.libgo),m=i?libMatches(i.value):[];
    b.classList.toggle("hide",!m.length);b.dataset.lib=m.map(function(e){return e.id}).join(",");
    b.innerHTML="<i class=bk></i> Read"+(m.length>1?" ("+m.length+")":"");
  });
}

function rdOpen(txt,lib,tid){
  txt=String(txt||"").replace(/\s+/g," ").trim();
  if((lib==="g"||lib==="u")&&tid!==undefined&&tid!==null&&String(tid)!==""){
    if(lib==="g"){try{localStorage.setItem("wardlog.lib.active","gp")}catch(x){}openLib(String(tid),"");return}
    var _uid=parseInt(tid,10);
    if(!isNaN(_uid)){
      try{localStorage.setItem("wardlog.lib.active","un")}catch(x){}
      var _go2=function(){try{var bb=un.data&&un.data.byId?un.data.byId[_uid]:null;setTab("lib");un.view="topic";un.from=null;un.id=_uid;un.path=bb&&bb._p?bb._p.slice():[];unRender();window.scrollTo(0,0);if(!un.data)unLoad()}catch(x){}};
      if(un.data){_go2()}else{try{unLoad()}catch(x){}var _t1=Date.now(),_iv2=setInterval(function(){if(un.data||Date.now()-_t1>9000){clearInterval(_iv2);_go2()}},200)}
      return;
    }
  }
  if(!txt)return;
  var m=libMatches(txt);
  if(m.length){try{localStorage.setItem("wardlog.lib.active","gp")}catch(x){}openLib(m[0].id,"");return}
  try{localStorage.setItem("wardlog.lib.active","un")}catch(x){}
  un.view="home";un.id=null;un.path=[];un.q="";un.scope=0;un.more=60;
  if(!un.data)unLoad();
  var tries=0,_t0=Date.now();
  (function w(){
    if(un.data){
      setTab("lib");
      var n=unNorm(txt),rs=unSearch(txt,null),b=rs[0];
      if(b&&(b._h===n||b._h.indexOf(n)===0||n.indexOf(b._h)===0)){
        un.id=b.id;un.view="topic";un.path=b._p.slice();
        var rec=unLS("wardlog.un.recent",[]).filter(function(x){return x!==b.id});rec.unshift(b.id);unSet("wardlog.un.recent",rec.slice(0,30));
        unRender();window.scrollTo(0,0);
      }else{un.q=txt;un.view="home";unRender();unRunSearch();window.scrollTo(0,0)}
      return;
    }
    if(++tries<80&&!un.err&&Date.now()-_t0<9000)setTimeout(w,300);
    else{setTab("lib");toast("The library is not available right now")}
  })();
}
document.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest("[data-rdopen],[data-rdmd]");if(!t)return;
  e.preventDefault();e.stopPropagation();
  if(t.dataset.rdopen!==undefined){if(!ldgStart(t,1))return;rdOpen(t.dataset.rdopen,t.dataset.rdlib,t.dataset.rdid);return}
  var p=t.dataset.rdmd.split("|"),c=cases.find(function(x){return x.id===p[0]}),r=c&&c.rd&&c.rd[parseInt(p[1],10)];
  if(r){r.done=true;c.updated=Date.now();persist();renderToday();toast("Marked as read")}
},true);

var _hp=0,_hrd=0;
(function(){
  if(!window.history||!history.pushState)return;
  try{history.replaceState({wl:1,t:tab,rd:0},"")}catch(x){return}
  var os=setTab;
  setTab=function(t){var pt=tab;os(t);if(!_hp&&t!==pt){_hrd=0;try{history.pushState({wl:1,t:t,rd:0},"","#"+t)}catch(x){}}};
  function inReader(){return tab==="lib"&&((un.view==="topic"&&un.id!==null)||!!lib.id||(unActive()==="rx"&&(rxl.view==="cr"||rxl.view==="dr")))}
  function sync(){
    var r=inReader();
    if(r&&!_hrd&&!_hp){_hrd=1;try{history.pushState({wl:1,t:"lib",rd:1},"","#lib")}catch(x){}}
    else if(!r&&_hrd&&!_hp&&tab==="lib"){_hp=1;_hrd=0;history.back();setTimeout(function(){_hp=0},200)}
  }
  setInterval(sync,350);
  window.addEventListener("popstate",function(e){
    var st=e.state;if(!st||!st.wl)return;
    _hp=1;
    if(inReader()&&!st.rd){
      var b=document.querySelector("#v-lib [data-un=back]")||document.querySelector("#v-lib [data-libback]")||document.querySelector("#v-lib [data-rx=back]");
      if(b)b.click();_hrd=0;
    }else if(st.t!==tab){setTab(st.t);_hrd=st.rd?1:0}
    else _hrd=st.rd?1:0;
    setTimeout(function(){_hp=0},250);
  });
})();
function libReadBtn(txt){
  var m=libMatches(txt||"");if(!m.length)return "";
  return '<button type="button" class="btn mini librd" data-libread="'+esc(m[0].id)+'" title="Open in Library"><i class=bk></i> Read'+(m.length>1?" ("+m.length+")":"")+'</button>';
}
function libPick(b){
  var ids=b.dataset.lib.split(","),box=$("#lbpick");
  if(!box){box=document.createElement("div");box.id="lbpick";document.body.appendChild(box)}
  box.innerHTML='<div class="lbph">Related topics in Library</div>'+ids.map(function(id){var e=LIB.filter(function(x){return x.id===id})[0];return e?'<button type="button" class="lbpi" data-libpick="'+esc(id)+'"><b dir="auto">'+esc(e.t)+'</b><small>'+esc(e.cat||"")+"</small></button>":""}).join("");
  var r=b.getBoundingClientRect(),w=Math.min(300,window.innerWidth-24);
  box.style.width=w+"px";box.style.left=Math.max(12,Math.min(r.right-w,window.innerWidth-w-12))+"px";
  var below=window.innerHeight-70-r.bottom;
  if(below<180&&r.top>below){box.style.top="auto";box.style.bottom=(window.innerHeight-r.top+4)+"px"}else{box.style.bottom="auto";box.style.top=(r.bottom+4)+"px"}
  box.classList.remove("hide");
}
var _ra=renderAdd;renderAdd=function(){_ra.apply(this,arguments);libBtns()};
function lfmt(s){return esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\{\{(.+?)\}\}/g,"<i>$1</i>").replace(/\n/g,"<br>")}
function libHay(e){
  if(e._h)return e._h;
  var p=[e.t,e.ar||"",e.cat||""].concat(e.al||[]);
  (e.s||[]).forEach(function(s){p.push(s.h);(s.b||[]).forEach(function(b){p.push(typeof b.x==="string"?b.x:JSON.stringify(b.x))})});(e.intro||[]).forEach(function(b){p.push(typeof b.x==="string"?b.x:JSON.stringify(b.x))});
  return e._h=lnorm(p.join(" "));
}
function libBlock0(b){
  var x=b.x;
  if(b.t==="h")return '<h4 class="lbh" dir="'+(b.d||"auto")+'">'+lfmt(x)+"</h4>";
  if(b.t==="list")return '<div class="lbls">'+x.map(function(i){var rtl=i.d==="rtl";return '<div class="lbli" dir="'+(i.d||"auto")+'" style="margin-'+(rtl?"right":"left")+':'+(i.lv*18)+'px"><span class="lbm">'+(i.n?esc(i.n):"&bull;")+'</span><span class="lbt">'+lfmt(i.x)+"</span></div>"}).join("")+"</div>";
  if(b.t==="quote")return '<blockquote class="lbq">'+x.map(function(i){return '<p dir="'+(i.d||"auto")+'">'+lfmt(i.x)+"</p>"}).join("")+"</blockquote>";
  if(b.t==="tbl"){var n=Math.max.apply(null,x.map(function(r){return r.length})),ws=[],tot=0;for(var ci=0;ci<n;ci++){var mw=0,ml=0;x.forEach(function(r){var c=r[ci];if(!c)return;var tx=c.x.replace(/\*\*|\{\{|\}\}/g,"");tx.split("\n").forEach(function(ln){ml=Math.max(ml,ln.length);ln.split(/\s+/).forEach(function(w){mw=Math.max(mw,w.length)})})});var w=Math.round(Math.min(230,Math.max(92,mw*7.8+24,Math.min(ml,22)*7+24)));ws.push(w);tot+=w}return '<div class="lbtw"><table class="lbtb" style="min-width:'+tot+'px"><colgroup>'+ws.map(function(w){return '<col style="width:'+w+'px">'}).join("")+'</colgroup>'+x.map(function(r){return "<tr>"+r.map(function(c){var tg=c.hd?"th":"td";return "<"+tg+' dir="'+(c.d||"auto")+'">'+lfmt(c.x)+"</"+tg+">"}).join("")+"</tr>"}).join("")+"</table></div>"}
  if(b.t==="ul"||b.t==="ol")return "<"+b.t+">"+x.map(function(i){return '<li dir="auto">'+lfmt(i)+"</li>"}).join("")+"</"+b.t+">";
  if(b.t==="kv")return '<div class="kv">'+x.map(function(r){return '<div dir="auto">'+lfmt(r[0])+'</div><div dir="auto">'+lfmt(r[1])+"</div>"}).join("")+"</div>";
  if(b.t==="flag"||b.t==="pearl"||b.t==="tip"){var L={flag:"Red flag",pearl:"Clinical pearl",tip:"Tip"};return '<div class="lbcall '+b.t+'"><b class="t">'+(b.l||L[b.t])+'</b><span dir="auto">'+lfmt(x)+"</span></div>"}
  if(b.t==="src")return '<div class="lbsrc">'+x.map(function(r){return '<div dir="auto">'+lfmt(r)+"</div>"}).join("")+"</div>";
  return '<p dir="'+(b.d||"auto")+'">'+lfmt(x)+"</p>";
}
function myCasesFor(e){
  return cases.filter(function(c){
    var names=[c.dx,c.fdx].concat(c.ddx||[]).filter(Boolean);
    return names.some(function(n){return libMatches(n).some(function(m){return m.id===e.id})});
  }).sort(function(a,b){return a.date<b.date?1:-1});
}
function myCasesHTML(e){
  var m=myCasesFor(e);
  return '<div class="card" style="margin-top:12px"><h2>My cases with this topic ('+m.length+')</h2>'+(m.length?m.map(function(c){
    return '<div class="trow"><div class="tx"><b>'+esc(caseLabel(c))+'</b><small>'+esc(fmtDate(c.date))+(c.dx?" · "+esc(c.dx):"")+(c.status==="Open"?" · open":"")+'</small></div><button class="open2" data-xact="opencase" data-id="'+esc(c.id)+'">Open</button></div>'}).join(""):'<div class="small muted">None yet. Cases with a matching diagnosis or differential appear here.</div>')+'</div>';
}
var ATAGLANCE_IDS={"ch1-01":1,"ch1-12":1,"ch2-01":1,"ch2-03":1};
function libPlain(x){return String(x).replace(/\*\*|\{\{|\}\}/g,"").replace(/\s+/g," ").trim()}
function libVisibleWords(e){
  var n=0;
  function walk(o){
    if(typeof o==="string"){n+=o.split(/\s+/).filter(Boolean).length;return}
    if(Array.isArray(o)){o.forEach(walk);return}
    if(o&&typeof o==="object"){["x","h","l"].forEach(function(k){if(o[k]!==undefined)walk(o[k])})}
  }
  (e.s||[]).forEach(function(sec){walk(sec.b||[])});
  return n;
}
function libUsable(t){
  var raw=String(t).replace(/\s+/g," ").trim(),p=libPlain(t);
  if(!p)return false;
  if(/^\*\*[^*]+\*\*$/.test(raw))return false;
  if(/^\{\{.*\}\}$/.test(raw))return false;
  if(/^\(.*\)$/.test(p))return false;
  if(/^\[[^\]]*\]$/.test(p))return false;
  if(/[:\uff1a]\s*$/.test(p)&&p.length<90)return false;
  return true;
}
function libSecItems(sec,max){
  var out=[];
  ((sec&&sec.b)||[]).forEach(function(b){
    if(out.length>=max)return;
    var t=b.t;
    if(t==="list"||t==="ul"||t==="ol")(b.x||[]).forEach(function(i){if(out.length<max&&i&&typeof i.x==="string"&&libUsable(i.x))out.push(i.x)});
    else if(t==="p"&&typeof b.x==="string"&&libUsable(b.x))out.push(b.x);
  });
  return out;
}
function libGroups(e){
  var secs=e.s||[],g={},order=["Red flags","First steps","Management","Key points","Investigations"];
  function first(rx,max){
    for(var i=0;i<secs.length;i++){
      var h=secs[i].h||"";
      if(/head ct|head computed/i.test(h))continue;
      if(rx.test(h)){var it=libSecItems(secs[i],max);if(it.length)return {sec:i,items:it}}
    }
    return null;
  }
  var r=first(/red flag|never miss|indications of (referral|admission|immediate)/i,3);if(r)g["Red flags"]=r;
  var f=first(/first aid|initial assessment|emergency treatment|first step/i,3);if(f)g["First steps"]=f;
  if(!f){var m=first(/er management|management|home treatment/i,3);if(m)g["Management"]=m}
  var k=first(/diagnosis|definition|presentation/i,2);if(k)g["Key points"]=k;
  var iv=first(/investigations/i,3);if(iv)g["Investigations"]=iv;
  var TR={"ch1-15":{s:0,skip:1},"ch2-01":{s:3},"ch2-02":{s:1},"ch2-04":{s:-1,intro:1}};
  var tr=TR[e.id];
  if(tr&&!g["First steps"]&&!g["Management"]){
    var tit=[];
    if(tr.intro)(e.intro||[]).forEach(function(b){if(b.t==="list")(b.x||[]).forEach(function(i){if(tit.length<3&&i&&typeof i.x==="string")tit.push(i.x)})});
    else tit=libSecItems(secs[tr.s],3+(tr.skip||0)).slice(tr.skip||0,3+(tr.skip||0));
    if(tit.length)g["Treatment"]={sec:tr.s,items:tit};
  }
  var out=["Red flags","First steps","Management","Treatment","Key points","Investigations"].filter(function(n){return !!g[n]}).map(function(n){return {t:n,sec:g[n].sec,items:g[n].items}});
  while(out.length>3){
    var dropped=false;
    ["Key points","Investigations"].forEach(function(n){
      if(!dropped&&out.some(function(o){return o.t===n})){out=out.filter(function(o){return o.t!==n});dropped=true}
    });
    if(!dropped)break;
  }
  if(!out.length)return [];
  if(out.length===1&&["Management","First steps","Treatment"].indexOf(out[0].t)<0)return [];
  return out;
}
function libTidy(t){
  var p=libPlain(t);
  if(p.indexOf("&")<0)return p;
  var segs=p.split("&").map(function(x){return x.trim()}).filter(Boolean),out=[];
  segs.forEach(function(seg,i){
    var k=seg.toLowerCase(),dup=false;
    for(var j=0;j<segs.length;j++){
      if(j===i)continue;
      var o=segs[j].toLowerCase();
      if(o===k){if(j<i)dup=true;continue;}
      if(o.indexOf(k)===0&&o.length>k.length)dup=true;
    }
    if(!dup)out.push(seg);
  });
  return out.join(" & ");
}
function libCut(t){
  var p=libTidy(t);
  if(p.length<=150)return {cut:p,trunc:false};
  var s=p.slice(0,150),i=-1;
  [["\u2192",70],[";",70],["\u00b7",70]].forEach(function(m){
    if(i>0)return;
    var k=s.lastIndexOf(m[0]);
    if(k>m[1])i=k;
  });
  if(i<0)i=s.lastIndexOf(" ");
  if(i>60)s=s.slice(0,i);
  return {cut:s.replace(/[ ,;.:]+$/,"")+"\u2026",trunc:true};
}
function libGlance(e){
  var gs=libGroups(e);if(!gs.length)return "";
  var closed=false;try{closed=localStorage.getItem("wardlog.glcard")==="0"}catch(x){}
  var body=gs.map(function(g){
    return '<div class="glgrp"><button type="button" class="glt" data-libsec="'+g.sec+'">'+esc(g.t)+'</button><ul>'+g.items.map(function(raw){
      var c=libCut(raw);
      return '<li><span class="gltx" dir="auto"><span class="glcut">'+lfmt(c.cut)+'</span><span class="glfull" hidden>'+lfmt(raw)+'</span>'+(c.trunc?' <button type="button" class="glmore" data-glm="1">more</button>':"")+"</span></li>";
    }).join("")+"</ul></div>";
  }).join("");
  return '<div class="card lbglance'+(closed?" closed":"")+'" id="lbglance"><button type="button" class="glhead" data-gltog="1"><h2>At a glance</h2><span class="glchev" aria-hidden="true">&#9662;</span></button><div class="glbody">'+body+'<p class="hint" style="margin:6px 0 0"></p></div></div>';
}
function libJump(e){
  var secs=e.s||[];if(secs.length<3)return "";
  return '<div class="gljump"><span class="gljl">Jump to</span><div class="gljr">'+secs.map(function(s,i){return '<button type="button" class="chip sm" data-libsec="'+i+'">'+esc(s.h)+"</button>"}).join("")+"</div></div>";
}
function libOpenSet(e){
  var secs=e.s||[],out={};
  if(libVisibleWords(e)<=600){secs.forEach(function(_,i){out[i]=1});return out}
  libGroups(e).forEach(function(g){out[g.sec]=1});
  return out;
}
function libEntry(e){
  var back=lib.from==="add"?'<button type="button" class="btn" data-libback="add">&larr; Back to case</button>':"";
  var secs=(e.s||[]);
  return '<div class="lbtop">'+back+'<button type="button" class="btn s" data-libback="list">All topics</button>'+(secs.length>1?'<button type="button" class="btn s" data-libexp="1">Expand all</button><button type="button" class="btn s" data-libexp="0">Collapse all</button>':"")+'</div>'+
  '<article class="lbent"><span class="lbcat">'+(e.num?String(e.num).padStart(2,"0")+" &middot; ":"")+esc(e.cat||"Topic")+'</span><h2 dir="auto">'+esc(e.t)+"</h2>"+
  (e.ar?'<p class="lbar" dir="rtl">'+esc(e.ar)+"</p>":"")+
  (e.al&&e.al.length?'<p class="lbal" dir="auto">Also: '+e.al.map(esc).join(" &middot; ")+"</p>":"")+
  libGlance(e)+(secs.length>=3?libJump(e):"")+
  ((e.intro&&e.intro.length)?'<div class="lbintro">'+e.intro.map(libBlock).join("")+"</div>":"")+
  (secs.length===2?'<div class="lbtoc">'+secs.map(function(s,i){return '<button type="button" class="chip sm" data-libsec="'+i+'">'+esc(s.h)+"</button>"}).join("")+"</div>":"")+
  secs.map(function(s,i){return '<details class="card lbsec" id="lbs'+i+'"'+(libOpenSet(e)[i]?" open":"")+'><summary dir="auto">'+esc(s.h)+'</summary><div class="lbbody">'+(s.b||[]).map(libBlock).join("")+"</div></details>"}).join("")+"</article>"+myCasesHTML(e);
}
function libList(){
  var q=lnorm(lib.q),cats=[],seen={};
  LIB.forEach(function(e){var c=e.cat||"Other";if(!seen[c]){seen[c]=1;cats.push(c)}});
  var list=LIB.filter(function(e){return(!lib.cat||(e.cat||"Other")===lib.cat)&&(!q||q.split(" ").every(function(t){return libHay(e).indexOf(t)>-1}))});
  list.sort(libCmp);
  var hero='<div class="lbhero"><h2>Library</h2><p>'+LIB.length+' topic'+(LIB.length===1?"":"s")+' &middot; quick reference at the bedside</p></div>';
  if(!LIB.length)return hero+'<div class="lbempty"><div class="big">&#128214;</div><b>The library is empty for now</b>Topics will appear here. Once a topic is added, a Library button shows next to its name in the Differential and Diagnosis fields.</div>';
  return hero+'<div class="lbsearch"><input id="libq" type="search" dir="auto" placeholder="'+(window.innerWidth<=420?"Search topics":"Search topics, symptoms, drugs...")+'" value="'+esc(lib.q)+'" autocomplete="off"><button type="button" class="unhist" data-lbrecent="open" aria-label="Recent topics"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></button></div>'+
   (cats.length>1?'<div class="lbcats"><button type="button" class="chip'+(lib.cat?"":" on")+'" data-libcat="">All</button>'+cats.map(function(c){return '<button type="button" class="chip'+(lib.cat===c?" on":"")+'" data-libcat="'+esc(c)+'">'+esc(c)+"</button>"}).join("")+"</div>":"")+
   '<div id="liblist">'+libRows(list)+"</div>";
}
function libCmp(a,b){return (a.cat||"").localeCompare(b.cat||"")||((a.num||999)-(b.num||999))||a.t.localeCompare(b.t)}
function libRows(list){
  if(!list.length)return '<div class="lbempty"><b>No topic found</b>Try another word.</div>';
  return list.map(function(e){return '<button type="button" class="lbitem" data-lib="'+esc(e.id)+'"><b dir="auto">'+(e.num?'<span class="lbn">'+String(e.num).padStart(2,"0")+"</span> ":"")+esc(e.t)+'</b>'+(e.ar?'<small class="ar" dir="rtl">'+esc(e.ar)+"</small>":"")+'<small>'+esc(e.cat||"")+(e.al&&e.al.length?" &middot; "+esc(e.al.slice(0,3).join(", ")):"")+"</small></button>"}).join("");
}
function renderLibGP(){
  var v=$("#v-lib"),e=lib.id?LIB.filter(function(x){return x.id===lib.id})[0]:null;
  v.innerHTML=unSwitch("gp")+(e?libEntry(e):libList());applyDir(v);
  if(e&&typeof ldgStop==="function")ldgStop();
}
/* ===== UptoNow library (separate module, un* names, wardlog.un.* storage) ===== */
var un={view:"home",path:[],id:null,q:"",scope:null,more:60,data:null,loading:false,err:"",bodies:{},tabs:null,pos:0,flt:"all",panel:"",_kk:{}};
function unLS(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(x){return d}}
function unSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(x){}}
function unActive(){try{var a=localStorage.getItem("wardlog.lib.active");return a==="un"||a==="mine"||a==="gp"||a==="rx"?a:"un"}catch(x){return "gp"}}
function unBase(){var b="un/";try{b=localStorage.getItem("wardlog.un.base")||b}catch(x){}return /\/$/.test(b)?b:b+"/"}
function unNorm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\u0600-\u06ff]+/g," ").trim()}
function unGet(f){return fetch(unBase()+f).then(function(r){if(!r.ok)throw new Error(f);return r.text()})}
function unGz(f){return fetch(unBase()+f).then(function(r){if(!r.ok)throw new Error(f);if(!("DecompressionStream"in window))return r.text();return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text()})}
function unJsonl(t){var o=[];t.split("\n").forEach(function(l){l=l.trim();if(!l)return;try{o.push(JSON.parse(l))}catch(x){}});return o}
function unDB(){
  if(un._db)return un._db;
  un._db=new Promise(function(ok,no){
    if(!window.indexedDB){no(new Error("idb"));return}
    var q=indexedDB.open("uptonow",3);
    q.onupgradeneeded=function(){var d=q.result;["meta","topics","tables"].forEach(function(n){if(d.objectStoreNames.contains(n))d.deleteObjectStore(n)});["meta","topics_a","topics_b","tables_a","tables_b","sx"].forEach(function(n){if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};
    q.onsuccess=function(){ok(q.result)};q.onerror=function(){no(q.error)};
  });
  return un._db;
}
function unTx(store,mode,fn){
  return unDB().then(function(d){return new Promise(function(ok,no){
    var t=d.transaction(store,mode),st=t.objectStore(store),out=fn(st);
    t.oncomplete=function(){ok(out&&typeof out==="object"&&"result" in out?out.result:out)};t.onerror=function(){no(t.error)};t.onabort=function(){no(t.error)};
  })});
}
function unGetKey(store,k){return unTx(store,"readonly",function(st){return st.get(k)})}
function unSc(x){
  if(typeof x==="string")return x.replace(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)*uptodate\.com[^\s"'<>)\]]*/gi,"UptoNow").replace(/uptodate(?:,?\s*inc\b\.?)?[\u00ae\u2122]?/gi,"UptoNow");
  if(Array.isArray(x)){for(var i=0;i<x.length;i++)x[i]=unSc(x[i]);return x}
  if(x&&typeof x==="object"){for(var k in x)if(Object.prototype.hasOwnProperty.call(x,k))x[k]=unSc(x[k]);return x}
  return x;
}
function unBuild(rows,man,src){
  rows=rows.filter(function(r){return !/^SPCT\d+(\s|$)/.test(String(r.title||""))});
  rows.forEach(function(r){unSc(r)});
  var root={n:"",kids:{},ord:[],topics:[],cnt:0},byId={};
  rows.forEach(function(row){
    var segs=(row._p||String(row.toc||row.title).split(" > "));if(!row._p)segs.pop();
    var nd=root;nd.cnt++;
    segs.forEach(function(s){if(!nd.kids[s]){nd.kids[s]={n:s,kids:{},ord:[],topics:[],cnt:0};nd.ord.push(s)}nd=nd.kids[s];nd.cnt++});
    nd.topics.push(row);row._p=segs;row._h=unNorm(row.title);row._ph=unNorm(segs.join(" "));if(!byId[row.id])byId[row.id]=row;
  });
  return {man:man,rows:rows,root:root,byId:byId,src:src};
}
function unNeedBytes(){var t=(un.data&&un.data.man&&un.data.man.topics)||22454;return Math.round(t*68000)}

var KEEP_DAYS=14;
function unKDB(){
  if(un._kdb)return un._kdb;
  un._kdb=new Promise(function(ok,no){
    if(!window.indexedDB){no(new Error("idb"));return}
    var q=indexedDB.open("uptonow_kept",1);
    q.onupgradeneeded=function(){var d=q.result;if(!d.objectStoreNames.contains("k"))d.createObjectStore("k")};
    q.onsuccess=function(){ok(q.result)};q.onerror=function(){no(q.error)};
  });
  return un._kdb;
}
function unKTx(mode,fn){
  return unKDB().then(function(d){return new Promise(function(ok,no){
    var t=d.transaction("k",mode),st=t.objectStore("k"),out=fn(st);
    t.oncomplete=function(){ok(out&&typeof out==="object"&&"result" in out?out.result:out)};t.onerror=function(){no(t.error)};t.onabort=function(){no(t.error)};
  })});
}
function unKGet(id){return unKTx("readonly",function(st){return st.get(id)})}
function unKPut(r){r.size=(r.text||"").length+(r.tabs?JSON.stringify(r.tabs).length:0);return unKTx("readwrite",function(st){st.put(r,r.id)})}
function unKDel(ids){return unKTx("readwrite",function(st){ids.forEach(function(i){st.delete(i)})})}
function unKAll(){return unKTx("readonly",function(st){var out=[],q=st.openCursor();q.onsuccess=function(){var c=q.result;if(c){out.push(c.value);c.continue()}};return {get result(){return out}}})}
function unFavSet(){var m={};unLS("wardlog.un.fav",[]).forEach(function(f){m[f.id]=1});return m}
function unKCleanup(){
  var lim=Date.now()-KEEP_DAYS*86400000,fav=unFavSet();
  return unKAll().then(function(all){
    var del=all.filter(function(k){return (k.ts||0)<lim&&!fav[k.id]}).map(function(k){return k.id});
    return del.length?unKDel(del):0;
  });
}
function unKClear(){
  var fav=unFavSet();
  return unKAll().then(function(all){var del=all.filter(function(k){return !fav[k.id]}).map(function(k){return k.id});return del.length?unKDel(del):0});
}
function unKStore(id,b){
  var r=(un.data&&un.data.byId&&un.data.byId[id])||{};
  un._kw=un._kw||{};
  un._kw[id]=unKPut({id:id,title:b.title||r.title||"",toc:b.toc||r.toc||"",type:b.type,subtype:b.subtype,part:r.part,ch:r.ch,text:b.text||"",ts:Date.now()}).catch(function(){});
  return un._kw[id];
}
function unBodyFor(id){
  return unKGet(id).catch(function(){return null}).then(function(k){
    if(k&&typeof k.text==="string"){k.ts=Date.now();unKTx("readwrite",function(st){st.put(k,k.id)}).catch(function(){});return unSc({id:k.id,title:k.title,toc:k.toc,type:k.type,subtype:k.subtype,text:k.text})}
    if(un.data&&un.data.src==="kept")return null;
    return unBodyForNet(id).then(function(b){if(b)unKStore(id,b);return b});
  });
}
function unTabsFor(id){
  return (un._kw&&un._kw[id]||Promise.resolve()).then(function(){return unKGet(id)}).catch(function(){return null}).then(function(k){
    if(k&&Array.isArray(k.tabs))return unSc(k.tabs);
    if(un.data&&un.data.src==="kept")return [];
    return unTabsForNet(id).then(function(tb){
      if(k)return unKPut(Object.assign({},k,{tabs:tb||[]})).catch(function(){}).then(function(){return tb});
      return tb;
    });
  });
}

var UN_CI=6;
function unCi(n){var h=0;n=String(n||"");for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;return h%UN_CI}
function unPlain(t){return String(t||"").replace(/<\/?[a-zA-Z]+>/g,"")}
function unTag(r){var sp=(r._p&&r._p[0])||"";return sp?'<span class="untag" data-ci="'+unCi(sp)+'">'+esc(sp)+'</span>':""}
function unKKeysRead(){return unKTx("readonly",function(st){var q=st.getAllKeys();return {get result(){return q.result}}})}
function unKRefresh(){
  if(un._kkT&&Date.now()-un._kkT<3000)return;un._kkT=Date.now();
  unKKeysRead().then(function(ks){
    var o={};ks.forEach(function(k){o[k]=1});
    var ch=Object.keys(o).length!==Object.keys(un._kk||{}).length;un._kk=o;
    if(ks.length&&!unLS("wardlog.un.kseen",0)){unSet("wardlog.un.kseen",1);try{toast("Kept on this phone for 14 days. Star it to keep it for good.")}catch(x){}}
    if(ch&&un.view==="home"&&unActive()==="un"&&!un.q&&!un.panel&&tab==="lib")unRender();
  }).catch(function(){});
}
function unTopNote(){
  var m=(un.data&&un.data.man)||{},n=(m.parts||[]).length,t=m.parts_total||16,h="";
  if(un.data&&un.data.src==="kept")h+='<p class="hint unoffn" role="status"><b>Offline.</b> Showing and searching only the topics kept on this phone.</p>';
  if(un.data&&n&&n<t)h+='<p class="hint unparts" role="status">Loading the library: '+n+' of '+t+' parts ready.</p>';
  return h;
}
function unReadMap(){return unLS("wardlog.un.read",{})}
function unAllTopics(nd,out){out=out||[];nd.topics.forEach(function(r){out.push(r)});nd.ord.forEach(function(k){unAllTopics(nd.kids[k],out)});return out}
function unRowH(r,idAttr){
  var fav=unFavSet(),rd=unReadMap()[r.id],ctx=[];
  if(un._kk[r.id])ctx.push('<span class="unkp"><span class="unkdot"></span>Kept</span>');
  if(rd&&rd.pct>=3&&rd.pct<98)ctx.push('<span>'+Math.round(rd.pct)+'% read</span>');
  var rest=(r._p||[]).slice(un.path.length).join(" > ");if(rest)ctx.push('<span>'+esc(rest)+'</span>');
  return '<div class="item unrow unr"'+(idAttr?' id="'+idAttr+'"':"")+' role="button" tabindex="0" data-un="topic" data-v="'+esc(String(r.id))+'"><div class="unrb"><div class="dx">'+esc(unPlain(r.title))+'</div>'+(ctx.length?'<div class="unrc">'+ctx.join("")+'</div>':"")+'</div>'+(fav[r.id]?'<span class="ustar" aria-label="Saved">&#9733;</span>':"")+'</div>';
}
function unFilterOk(r){
  var f=un.flt||"all";if(f==="all")return true;
  if(f==="starred")return !!unFavSet()[r.id];
  if(f==="kept")return !!un._kk[r.id];
  var rd=unReadMap()[r.id],rec=unLS("wardlog.un.recent",[]);
  return !(rd||un._kk[r.id]||rec.indexOf(r.id)>-1);
}
function unChips(){
  var L=[["all","All"],["starred","Starred"],["kept","Kept offline"],["unread","Unread"]];
  return '<div class="unchips" role="group" aria-label="Filter">'+L.map(function(x){var on=(un.flt||"all")===x[0];return '<button type="button" class="chip unchip'+(on?" on":"")+'" aria-pressed="'+on+'" data-un="flt" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>';
}
function unSecRows(nd){
  var keys=nd.ord.slice(),mode=unSortMode(),cnt=unUseCounts();
  if(mode==="use")keys.sort(function(a,b){var d=(cnt[b]||0)-(cnt[a]||0);return d||a.localeCompare(b)});else keys.sort(function(a,b){return a.localeCompare(b)});
  return keys.map(function(k){var c=nd.kids[k];return '<div class="item unrow unr" role="button" tabindex="0" data-un="open" data-v="'+esc(k)+'"><div class="unrb"><div class="dx">'+esc(k)+'</div><div class="unrc"><span>'+c.cnt+' topic'+(c.cnt===1?"":"s")+'</span></div></div><span class="unchev" aria-hidden="true">&rsaquo;</span></div>'}).join("");
}
function unTopicList(nd){
  var f=un.flt||"all",h="",hasKids=nd.ord.length>0;
  h+=unChips();
  if(hasKids&&f==="all"){
    var mode=unSortMode();
    h+='<div class="unsortl"><button type="button" class="unlk" data-un="lsort" data-v="'+(mode==="az"?"use":"az")+'">Sort: '+(mode==="az"?"A-Z":"Most used")+'</button></div>';
    h+='<div class="unrows'+(nd.ord.length>12?"":" sep")+'">'+unSecRows(nd)+'</div>';
  }
  var tp=f==="all"?nd.topics.slice():unAllTopics(nd).filter(unFilterOk);
  if(f!=="all"&&!tp.length){
    h+='<p class="hint">'+(f==="kept"&&un.data.src!=="kept"&&!Object.keys(un._kk).length?"Nothing kept here yet. Open topics online and they stay for 14 days.":"No topics match this filter.")+'</p>';
    return h;
  }
  if(f!=="all"||tp.length>40)tp.sort(function(a,b){return a.title.localeCompare(b.title)});
  var total=tp.length,lim=Math.max(60,un.more),show=tp.slice(0,lim),seen={},letters={};
  tp.forEach(function(r){var L=(r.title.charAt(0)||"#").toUpperCase();if(!/[A-Z]/.test(L))L="#";letters[L]=1});
  if(show.length){
    h+='<div class="unrows'+(total>12?"":" sep")+'">'+show.map(function(r){var L=(r.title.charAt(0)||"#").toUpperCase();if(!/[A-Z]/.test(L))L="#";var id=null;if(!seen[L]){seen[L]=1;id="unl-"+(L==="#"?"0":L)}return unRowH(r,id)}).join("")+'</div>';
  }
  if(total>lim)h+='<button type="button" class="ghost unmore" data-un="more">Show 200 more ('+(total-lim)+' left)</button><button type="button" class="ghost unmore" data-un="moreall">Show all</button>';
  un._letters=Object.keys(letters).sort();
  if(total>40)h+='<button type="button" class="unaz" data-un="azopen" aria-haspopup="dialog">A-Z <span aria-hidden="true">&rsaquo;</span></button>';
  return h;
}
function unHomeHtml(){
  var nd=un.data.root,keys=nd.ord.slice(),pin=["Drug Information","Calculators"];
  keys.sort(function(a,b){var pa=pin.indexOf(a),pb=pin.indexOf(b);if(pa>-1||pb>-1){if(pa<0)return 1;if(pb<0)return -1;return pa-pb}return a.localeCompare(b)});
  var fav=unLS("wardlog.un.fav",[]).filter(function(f){return un.data.byId[f.id]}),h=unContinue();
  if(fav.length){
    h+='<div class="unsech"><h2>Starred</h2>'+(fav.length>3?'<button type="button" class="unlk" data-un="panel" data-v="starred">All '+fav.length+'</button>':"")+'</div><div class="unstrip">'+fav.slice(0,10).map(function(f){var r=un.data.byId[f.id];return '<div class="unsc" role="button" tabindex="0" data-un="topic" data-v="'+esc(String(r.id))+'"><b>'+esc(unPlain(r.title))+'</b><span>'+esc((r._p&&r._p[0])||"")+'</span></div>'}).join("")+'</div>';
  }
  h+='<div class="unsech"><h2>Specialties</h2><span class="unct">'+keys.length+'</span></div><div class="untiles">'+keys.map(function(k){var c=nd.kids[k];return '<div class="untile" role="button" tabindex="0" data-un="open" data-v="'+esc(k)+'" data-ci="'+unCi(k)+'" aria-label="'+esc(k)+', '+c.cnt+(k==="Calculators"?" tools":" topics")+'"><b>'+esc(k)+'</b><span>'+c.cnt+(k==="Calculators"?" tools":" topics")+'</span></div>'}).join("")+'</div>';
  h+=unKeptLine();
  return h;
}
function unPanelHtml(){
  var kind=un.panel,list=[],title="Recent";
  if(kind==="starred"){title="Starred";list=unLS("wardlog.un.fav",[]).map(function(f){return un.data.byId[f.id]}).filter(Boolean)}
  else list=unLS("wardlog.un.recent",[]).map(function(id){return un.data.byId[id]}).filter(Boolean);
  var h='<div class="unsech"><button type="button" class="unlk" data-un="panel" data-v="">&lsaquo; Back</button><h2>'+title+'</h2>'+(kind!=="starred"&&list.length?'<button type="button" class="unlk" data-un="clrrec">Clear recent</button>':"<span></span>")+'</div>';
  if(!list.length)return h+'<p class="hint">Nothing here yet.</p>';
  var sv=un.path;un.path=[];h+='<div class="unrows'+(list.length>12?"":" sep")+'">'+list.map(function(r){return unRowH(r)}).join("")+'</div>';un.path=sv;
  return h;
}
function unListHtml(nd){
  if(un.q&&unNorm(un.q))return unListHtmlOld(nd);
  if(un.panel)return unPanelHtml();
  if(!un.path.length)return unHomeHtml();
  return unTopicList(nd);
}
function unAzSheet(open){
  var o=document.getElementById("unazs");if(o){o.parentNode.removeChild(o)}
  if(!open){if(un._azf&&un._azf.focus)try{un._azf.focus()}catch(x){}return}
  var all="ABCDEFGHIJKLMNOPQRSTUVWXYZ#".split(""),have={};(un._letters||[]).forEach(function(L){have[L]=1});
  var d=document.createElement("div");d.id="unazs";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Jump to letter");
  d.innerHTML='<div class="unazscrim" data-un="azclose"></div><div class="unazbox"><div class="unazh">Jump to letter</div><div class="unazg">'+all.map(function(L){return '<button type="button" '+(have[L]?'data-un="azgo" data-v="'+(L==="#"?"0":L)+'"':"disabled")+'>'+L+'</button>'}).join("")+'</div></div>';
  document.body.appendChild(d);
  var f=d.querySelector("button:not([disabled])");if(f)f.focus();
}
document.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest("[data-un]");if(!t)return;
  var a=t.dataset.un,v=t.dataset.v;
  if(a==="panel"){un.panel=v;un.view="home";unRender();window.scrollTo(0,0)}
  else if(a==="flt"){un.flt=v;un.more=60;unRender()}
  else if(a==="azopen"){un._azf=t;unAzSheet(true)}
  else if(a==="azclose"){unAzSheet(false)}
  else if(a==="azgo"){
    unAzSheet(false);
    function go(){var el=document.getElementById("unl-"+v);if(!el)return false;var hd=document.querySelector("header");var off=hd?hd.getBoundingClientRect().height:0;window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-off-14});return true}
    if(!go()){un.more=1e9;unRender();setTimeout(go,60)}
  }
});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&document.getElementById("unazs"))unAzSheet(false)});

function unRdChrome(title,fav){
  var t=unPlain(title);
  function bt(a,l,ic,x){return '<button type="button" data-un="'+a+'" '+(x||"")+'><span class="unbi" aria-hidden="true">'+ic+'</span><span>'+l+'</span></button>'}
  return '<div id="unts"><span class="untt" dir="auto">'+esc(t)+'</span><span id="unpct" aria-hidden="true">0%</span></div>'+
    '<div id="unbar" role="toolbar" aria-label="Reader">'+bt("back","Back","&lsaquo;")+bt("secopen","Sections","&#9776;")+bt("find","Find","&#8981;")+bt("txtopen","Text","Aa")+bt("fav",fav?"Saved":"Save",fav?"&#9733;":"&#9734;",'aria-pressed="'+fav+'"'+(fav?' class="on"':""))+'</div>';
}
function unRdBody(){
  var on=tab==="lib"&&un.view==="topic"&&un.id!==null&&!!un.data&&unActive()==="un";
  document.body.classList.toggle("unrd",!!on);
  if(!on){unRdPop()}
}
function unRdPop(){["untxt","unsecs"].forEach(function(i){var e=document.getElementById(i);if(e&&e.parentNode)e.parentNode.removeChild(e)})}
(function(){
  var ur=unRender;unRender=function(){ur.apply(this,arguments);unRdBody()};
  var st=setTab;setTab=function(t){st(t);unRdBody()};
})();
function unSecSheet(){
  unRdPop();
  var hs=[].slice.call(document.querySelectorAll("#v-lib .unread .unh[id]")),cur=-1;
  hs.forEach(function(h,i){if(h.getBoundingClientRect().top<=90)cur=i});
  if(cur<0&&hs.length)cur=0;
  var d=document.createElement("div");d.id="unsecs";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Sections");
  d.innerHTML='<div class="unazscrim" data-un="secclose"></div><div class="unazbox unsecbox"><div class="unsech2">Sections</div>'+
    (hs.length?hs.map(function(h,i){return '<button type="button" class="unsecrow'+(i===cur?" on":"")+'" data-un="jump" data-v="'+h.id+'"><span dir="auto">'+esc(h.textContent)+'</span>'+(i===cur?'<small>you are here</small>':"")+'</button>'}).join(""):'<p class="hint">This topic has one section.</p>')+
    '<div class="unsecf" id="unsecf"></div></div>';
  document.body.appendChild(d);
  var f=d.querySelector(".unsecrow.on")||d.querySelector("button");if(f){f.focus();try{f.scrollIntoView({block:"center"})}catch(x){}}
  var fav=unFavSet()[un.id],el=document.getElementById("unsecf");
  if(fav){el.textContent="Saved, kept for good"}
  else unKGet(un.id).then(function(r){if(!r||!r.ts)return;var dt=new Date(r.ts+KEEP_DAYS*86400000);el.textContent="Kept until "+dt.toLocaleDateString("en-GB",{day:"numeric",month:"short"})}).catch(function(){});
}
function unTxtPop(){
  if(document.getElementById("untxt")){unRdPop();return}
  var d=document.createElement("div");d.id="untxt";d.setAttribute("role","group");d.setAttribute("aria-label","Text size");
  d.innerHTML='<button type="button" data-un="fsm" aria-label="Smaller text">A-</button><span>Text size</span><button type="button" data-un="fsp" aria-label="Larger text">A+</button>';
  document.body.appendChild(d);
}
document.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest("[data-un]"),a=t&&t.dataset.un;
  if(a==="secopen"){unSecSheet();return}
  if(a==="secclose"){unRdPop();return}
  if(a==="txtopen"){unTxtPop();return}
  if(a==="jump"&&document.getElementById("unsecs")){setTimeout(unRdPop,0);return}
  if(a==="fsm"||a==="fsp")return;
  var tp=document.getElementById("untxt");if(tp&&!(e.target.closest&&e.target.closest("#untxt")))unRdPop();
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")unRdPop()});

function unReadTick(){
  if(un.view!=="topic"||un.id===null||un._rt)return;
  un._rt=setTimeout(function(){un._rt=0;unReadSave()},1500);
}
function unReadSave(){
  if(un.view!=="topic"||un.id===null||!document.querySelector("#v-lib .unread"))return;
  var h=document.documentElement.scrollHeight-window.innerHeight;
  var pct=h>0?Math.min(100,Math.max(0,window.scrollY/h*100)):0;
  var hs=[].slice.call(document.querySelectorAll("#v-lib .unread .unh[id]")),cur=null;
  hs.forEach(function(e){if(e.getBoundingClientRect().top<=90)cur=e});
  if(!cur&&hs.length)cur=hs[0];
  var m=unLS("wardlog.un.read",{});
  m[un.id]={pct:Math.round(pct*10)/10,sec:cur?cur.id:"",sn:cur?cur.textContent:"",y:Math.round(window.scrollY),t:Date.now()};
  unSet("wardlog.un.read",m);unReadPrune();
}
(function(){var sp=unSavePos;unSavePos=function(){try{unReadSave()}catch(x){}return sp.apply(this,arguments)}})();
function unReadPrune(){
  var m=unLS("wardlog.un.read",{}),ks=Object.keys(m);
  if(ks.length<=200)return;
  ks.sort(function(a,b){return (m[b].t||0)-(m[a].t||0)});
  ks.slice(200).forEach(function(k){delete m[k]});
  unSet("wardlog.un.read",m);
}
function unContinue(){
  var m=unLS("wardlog.un.read",{}),best=null;
  Object.keys(m).forEach(function(id){
    var e=m[id],r=un.data.byId[id]||un.data.byId[Number(id)];
    if(!r||!(e.pct>=3&&e.pct<=97))return;
    if(!best||e.t>best.e.t)best={id:r.id,r:r,e:e};
  });
  if(!best)return "";
  var pc=Math.round(best.e.pct);
  return '<div class="uncont" role="button" tabindex="0" data-un="resume" data-v="'+esc(String(best.id))+'"><div class="uncl">CONTINUE READING</div><div class="unct2" dir="auto">'+esc(unPlain(best.r.title))+'</div><div class="uncbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pc+'" aria-label="Read so far"><i style="width:'+pc+'%"></i></div><div class="uncrow"><span>'+(best.e.sn?esc(best.e.sn.charAt(0)+best.e.sn.slice(1).toLowerCase())+' &middot; ':"")+pc+'% read</span><button type="button" class="uncbtn" data-un="resume" data-v="'+esc(String(best.id))+'">Resume</button></div></div>';
}
document.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest("[data-un=resume]");if(!t||!un.data)return;
  e.stopPropagation();
  var id=isNaN(Number(t.dataset.v))?t.dataset.v:Number(t.dataset.v),r=un.data.byId[id];if(!r)return;
  unSavePos();un.id=id;un.view="topic";un.path=(r._p||[]).slice();un.q="";un.panel="";
  var rec=unLS("wardlog.un.recent",[]).filter(function(x){return x!==id});rec.unshift(id);unSet("wardlog.un.recent",rec.slice(0,30));
  unRender();
  var rd=unLS("wardlog.un.read",{}),tv=(rd[id]&&rd[id].y)||0;
  if(tv>0){var n=0,tm=setInterval(function(){n++;var h=document.documentElement.scrollHeight-window.innerHeight;
    if(h>=tv-40){window.scrollTo(0,tv);clearInterval(tm)}else if(n>24){clearInterval(tm)}},250)}
});
function unKeptLine(){setTimeout(unKeptFill,0);return '<div class="hint unkept" id="unkept" role="status"></div>'}
function unKeptFill(){
  var el=document.getElementById("unkept");if(!el)return;
  unKAll().then(function(all){
    var n=all.length,sz=0;all.forEach(function(k){sz+=(k.size||0)});
    var off=un.data&&un.data.src==="kept";
    el.innerHTML=n+' topic'+(n===1?"":"s")+' kept offline ('+unSizeTxt(sz)+')'+(n?' &middot; <button type="button" class="unlk" data-un="kclear">Clear</button>':'')+(off&&navigator.onLine?' <button type="button" class="unlink" data-un="kretry">Try again</button>':'');
  }).catch(function(){});
}
function unOffCard(){return unKeptLine()}
function unOffHtml(){return ""}
function unMigrate(){
  if(unLS("wardlog.un.mig2",0))return Promise.resolve();
  return unGetKey("meta","active").catch(function(){return null}).then(function(a){
    if(!a||!a.set){unSet("wardlog.un.mig2",1);return}
    var set=a.set,seen={},ids=[],fav=unFavSet();
    unLS("wardlog.un.fav",[]).map(function(f){return f.id}).concat(unLS("wardlog.un.recent",[])).forEach(function(i){if(!seen[i]){seen[i]=1;ids.push(i)}});
    var parts=(a.info&&a.info.loaded)||[];
    return Promise.all(parts.map(function(n){return unGetKey("meta","ix_"+set+"_"+n).catch(function(){return null})})).then(function(l){
      var rb={};[].concat.apply([],l.filter(Boolean)).forEach(function(r){rb[r.id]=r});
      return Promise.all(ids.map(function(id){
        return Promise.all([unGetKey("topics_"+set,id),unGetKey("tables_"+set,id)]).then(function(x){
          var b=x[0];if(!b)return;var r=rb[id]||{};
          return unKPut({id:id,title:b.title||r.title||"",toc:b.toc||r.toc||"",type:b.type,subtype:b.subtype,part:r.part,ch:r.ch,text:b.text||"",tabs:x[1]||[],ts:Date.now()});
        });
      }));
    }).then(function(){
      return ["topics_a","topics_b","tables_a","tables_b","sx","meta"].reduce(function(p,n){return p.then(function(){return unTx(n,"readwrite",function(st){st.clear()})})},Promise.resolve());
    }).then(function(){unSet("wardlog.un.mig2",1)});
  });
}
function unLoad(){
  if(un.data||un.loading)return;
  un.loading=true;un.err="";un.prog={done:0,total:0};
  unMigrate().catch(function(){}).then(function(){return unKCleanup().catch(function(){})}).catch(function(){});
  unLoadFiles();
  setTimeout(function(){try{var e=document.getElementById("unloadp");
    if(e&&un.loading&&!un.data){var d=un.prog&&un.prog.total?("Loading the library: "+(un.prog.done||0)+" of "+un.prog.total+" parts read."):"Loading the library...";
      e.textContent=d+" This can take a minute on a slow connection."}}catch(x){}},9000);
}
function unLoadSaved(){
  return unKAll().then(function(all){
    if(!all.length){un.loading=false;un.err="offnone";if(!un.gen0||un.gen0===un.gen)unRender();return}
    var rows=all.map(function(k){return {id:k.id,title:k.title,toc:k.toc,type:k.type,subtype:k.subtype,part:k.part,ch:k.ch}});
    un.data=unBuild(rows,{parts:[],topics:rows.length,mode:"kept"},"kept");un.loading=false;if(!un.gen0||un.gen0===un.gen)unRender();
  }).catch(function(){un.loading=false;un.err="empty";if(!un.gen0||un.gen0===un.gen)unRender()});
}
function unKeptSearch(l){
  var tk=(un._sk=(un._sk||0)+1);
  l.innerHTML='<p class="hint">Searching topics kept on this phone...</p>';
  unKAll().then(function(all){
    if(tk!==un._sk)return;
    var terms=unTokens(un.q),scp=(un.scope&&un.path.length)?un.path[0]:null,out=[],txt={};
    if(!terms.length){l.innerHTML='<p class="hint">Type a word to search.</p>';return}
    all.forEach(function(k){
      var r=un.data.byId[k.id];if(!r)return;
      if(scp&&r._p[0]!==scp)return;
      var h=unNorm((k.title||"")+" "+(k.text||"")),ok=terms.every(function(w){return h.indexOf(w)>-1});
      if(!ok)return;
      var th=unNorm(k.title||""),sc=0;terms.forEach(function(w){if(th.indexOf(w)>-1)sc+=10});
      out.push([sc,r]);txt[k.id]=k.text||"";
    });
    out.sort(function(a,b){return b[0]-a[0]});
    var rows=out.map(function(x){return x[1]});
    un.sxTerms=terms;
    l.innerHTML='<p class="hint">'+rows.length+' result'+(rows.length===1?"":"s")+' in topics kept on this phone. You are offline, so the rest of the library is not searched.</p>'+(rows.length?unRows(rows,Math.max(50,un.more)):"");
    rows.slice(0,30).forEach(function(r){
      var el=document.querySelector('.unrow[data-v="'+r.id+'"] .note');if(!el||el.parentNode.querySelector(".unsnip"))return;
      var d=document.createElement("div");d.className="note unsnip";d.innerHTML=unSnipMake(txt[r.id],terms);el.parentNode.insertBefore(d,el.nextSibling);
    });
    unAnnounce(rows.length+" result"+(rows.length===1?"":"s")+", offline");
  }).catch(function(){if(tk===un._sk)l.innerHTML='<p class="hint">Search failed. Try again.</p>'});
}
window.addEventListener("online",function(){
  if(un.data&&un.data.src==="kept"&&un.view==="home"){un.data=null;un.loading=false;un.err="";un.sx=null;un.sxmap=null;un.sxmapP=null;try{unRender()}catch(x){}}
});
function unSizeTxt(b){return b>=1e9?(Math.round(b/1e8)/10)+" GB":b>=1e6?(Math.round(b/1e5)/10)+" MB":Math.round(b/1e3)+" KB"}
function unOffAsk(){
  var need=unNeedBytes(),cell=false;
  try{var c=navigator.connection;cell=!!(c&&(c.type==="cellular"||c.saveData))}catch(x){}
  un.off={ask:{need:need,free:null,cell:cell,wait:true},err:""};unRender();
  var p=(navigator.storage&&navigator.storage.estimate)?navigator.storage.estimate():Promise.resolve(null);
  p.then(function(e){return e&&e.quota?Math.max(0,e.quota-(e.usage||0)):null}).catch(function(){return null}).then(function(free){
    if(!un.off||!un.off.ask)return;
    un.off.ask.free=free;un.off.ask.wait=false;unRender();
  });
}
function unAnnounce(t){var e=document.getElementById("unlive");if(!e){e=document.createElement("div");e.id="unlive";e.className="unsr";e.setAttribute("role","status");e.setAttribute("aria-live","polite");document.body.appendChild(e)}e.textContent="";setTimeout(function(){e.textContent=t},60)}
function unOffTick(){
  var o=un.off;if(!o||!o.busy)return;
  var dec=Math.floor((o.pct||0)/10);if(o._dec!==dec){o._dec=dec;unAnnounce("Downloading, "+(dec*10)+" percent")}
  var b=document.getElementById("undlbar"),t=document.getElementById("undltxt");
  if(b)b.style.width=o.pct+"%";
  if(t)t.textContent=o.pct+"% done, about "+unSizeTxt(o.need*o.pct/100)+" of "+unSizeTxt(o.need)+". "+o.text;
}
function unOffCardOld(){
  var o=un.off;
  if(o&&o.busy)return '<div class="card undl"><b>Downloading the library</b><div class="unbar"><span id="undlbar" style="width:'+(o.pct||0)+'%"></span></div><p class="small muted" id="undltxt" style="margin:4px 0 0">'+(o.pct||0)+'% done. '+esc(o.text||"")+'</p></div>';
  if(o&&o.ask&&!(un.data&&un.data.src==="idb")){
    var a=o.ask;
    if(a.wait)return '<div class="card undl"><b>Download the library</b><p class="small muted" style="margin:6px 0 0">Checking free space...</p></div>';
    var low=a.free!==null&&a.free<a.need*1.15;
    var fr=a.free===null?"Free space on this phone could not be checked.":"Free space on this phone: "+unSizeTxt(a.free)+".";
    if(low)return '<div class="card undl"><b>Not enough free space</b><p class="small" style="margin:6px 0 8px">The library needs about '+unSizeTxt(a.need)+'. '+fr+' Free some space, then try again.</p><button type="button" class="btn" data-un="offno" style="width:100%;min-height:44px">OK</button></div>';
    return '<div class="card undl"><b>Download the library?</b><p class="small" style="margin:6px 0 8px">It stores about '+unSizeTxt(a.need)+' on this phone and takes a few minutes. '+fr+(a.cell?' You seem to be on mobile data, so use Wi-Fi if you can.':' Best on Wi-Fi.')+'</p><button type="button" class="btn" data-un="offgo" style="width:100%;min-height:44px">Start download</button><button type="button" class="ghost" data-un="offno" style="width:100%;min-height:44px;margin-top:6px">Cancel</button></div>';
  }
  if(un.data&&un.data.src==="idb")
    return '<div class="card undl on"><b>Saved on this phone</b><p class="small muted" style="margin:4px 0 0">UptoNow opens without a connection.</p></div>';
  var last="";try{last=localStorage.getItem("wardlog.un.offnote")||""}catch(x){}
  var msg=(o&&o.err)||last;
  var note=msg?'<p class="small muted" style="margin:6px 0 0">'+esc(msg)+'</p>':"";
  return '<div class="card undl"><b>Download the library</b><p class="small" style="margin:6px 0 8px">Stores UptoNow on this phone so it works without a connection. About '+unSizeTxt(unNeedBytes())+', best on Wi-Fi.</p><button type="button" class="btn" data-un="offdl" style="width:100%;min-height:44px">Download</button>'+note+'</div>';
}
function unOffHtmlOld(){
  var o=un.off;
  if(o&&o.busy)return "";
  if(o&&o.err)return '<p class="hint unoff">'+esc(o.err)+'</p>';
  return "";
}
function unOffline(){
  if(un.off&&un.off.busy)return;
  un.off={busy:true,pct:0,text:"Starting.",err:"",need:unNeedBytes()};unRender();
  var set="a",man=null,ps=[],nch=0,topicN=0,saved=[],note="";
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(x){}
  function finish(){
    var info={ok:true,mode:"parts",parts:ps.length,loaded:saved.slice().sort(function(a,b){return a-b}),topics:topicN,dataset:(man&&man.dataset)||"",updated:Date.now()};
    return unTx("meta","readwrite",function(st){st.put({set:set,info:info},"active")}).then(function(){
      un.off.busy=false;un.off.pct=100;un.off.text="";un.off.err=note;unAnnounce(note||"Library saved on this phone.");
      try{if(note)localStorage.setItem("wardlog.un.offnote",note);else localStorage.removeItem("wardlog.un.offnote")}catch(x){}
      un.data=null;un.loading=false;un.tabp=null;un.bodies={};unRender();
    });
  }
  function fail(e){
    var nm=(e&&(e.name||e.message))||"";
    if(/quota/i.test(nm)&&saved.length){note="Not enough space on this phone. Saved "+saved.length+" of "+ps.length+" parts; the rest loads when you are online. The full library needs about "+unSizeTxt(unNeedBytes())+".";return finish()}
    un.off.busy=false;un.off.err=(e&&(e.message||e.name))||String(e)||"download failed";unRender();
  }
  function chunk(pi,p,i){
    if(i>=nch)return Promise.resolve();
    var dir=p.dir||("p"+p.n);
    un.off.pct=Math.round(100*(pi+(i/Math.max(1,nch)))/ps.length);
    un.off.text="Part "+(pi+1)+" of "+ps.length+".";
    unOffTick();
    return unGz(dir+"/bodies/"+("000"+i).slice(-3)+".jsonl.gz").catch(function(){return ""}).then(function(t){
      var rows=unJsonl(t);if(!rows.length)return chunk(pi,p,i+1);
      return unTx("topics_"+set,"readwrite",function(st){rows.forEach(function(o){st.put(o,o.id)})}).then(function(){
        topicN+=rows.length;return chunk(pi,p,i+1);
      });
    });
  }
  function part(pi){
    if(pi>=ps.length)return finish();
    var p=ps[pi],dir=p.dir||("p"+p.n);
    nch=p.chunks||0;
    un.off.pct=Math.round(100*pi/ps.length);un.off.text="Part "+(pi+1)+" of "+ps.length+".";unOffTick();
    return fetch(unBase()+dir+"/index.jsonl").then(function(r){if(!r.ok)throw new Error("part "+p.n+" index is missing");return r.text()}).then(function(t){
      var rows=unJsonl(t);rows.forEach(function(r){r.part=p.n});
      return unTx("meta","readwrite",function(st){st.put(rows,"ix_"+set+"_"+p.n)}).then(function(){
        return unGz(dir+"/tables.jsonl.gz").catch(function(){return ""}).then(function(tt){
          var m={};unJsonl(tt).forEach(function(o){(o.topics||[]).forEach(function(x){(m[x.topic_id]=m[x.topic_id]||[]).push({label:x.label,t:o})})});
          var ks=Object.keys(m);if(!ks.length)return;
          return unTx("tables_"+set,"readwrite",function(st){ks.forEach(function(k){st.put(m[k],isNaN(Number(k))?k:Number(k))})});
        });
      }).then(function(){return unGz(dir+"/sx.jsonl.gz").catch(function(){return ""})}).then(function(){return chunk(pi,p,0)}).then(function(){saved.push(p.n);return part(pi+1)});
    }).catch(fail);
  }
  fetch(unBase()+"manifest.json").then(function(r){return r.json()}).then(function(m){
    man=m;ps=(m.parts||[]);if(!ps.length)throw new Error("no parts in the manifest");
    return unGetKey("meta","active").catch(function(){return null}).then(function(a){
      set=(a&&a.set)||"a";
      return unTx("topics_"+set,"readwrite",function(st){st.clear()}).then(function(){
        return unTx("tables_"+set,"readwrite",function(st){st.clear()});
      }).then(function(){return part(0)});
    });
  }).catch(fail);
}
function unLoadOld(){
  if(un.data||un.loading)return;
  un.loading=true;un.err="";
  unGetKey("meta","active").then(function(a){
    if(!a||!a.set||!a.info||!a.info.ok)throw new Error("noidb");
    if(a.info.mode==="parts"&&(a.info.loaded||[]).length<(a.info.parts||0))throw new Error("partial");
    var ps=a.info.mode==="parts"?(a.info.loaded||[]).slice().sort(function(x,y){return x-y}):null;
    var getRows=ps?Promise.all(ps.map(function(n){return unGetKey("meta","ix_"+a.set+"_"+n)})).then(function(l){return [].concat.apply([],l.filter(Boolean))}):unGetKey("meta","index_"+a.set);
    return getRows.then(function(rows){if(!rows||!rows.length)throw new Error("noidb");un.data=unBuild(rows,a.info,"idb");un.data.set=a.set;un.loading=false;unRender()});
  }).catch(function(){unLoadFiles()});
}
function unProgUpd(){
  var e=document.getElementById("unloadp");if(!e||!un.prog)return;
  var t=un.prog.total||0,d=Math.min(un.prog.done||0,t);
  e.textContent=t?("Loading the library: "+d+" of "+t+" parts read."):"Loading the library...";
}
function unLoadFiles(){
  un.loading=true;un.err="";
  unGet("manifest.json").then(function(t){
    var man=JSON.parse(t),ps=man.parts||[];
    if(!ps.length)throw new Error("noparts");
    un.prog={done:0,total:ps.length};unProgUpd();
    return Promise.all(ps.map(function(p){return unGet(p.index||((p.dir||("p"+p.n))+"/index.jsonl")).then(function(x){un.prog.done++;unProgUpd();return [p.n,unJsonl(x)]})})).then(function(all){
      var rows=[];all.forEach(function(x){x[1].forEach(function(r){r.part=x[0];rows.push(r)})});
      un.data=unBuild(rows,man,"files");un.data.src="files";un.loading=false;if(!un.gen0||un.gen0===un.gen)unRender();
    });
  }).catch(function(){return unLoadSaved()});
}
function unLoadSavedOld(){
  return unGetKey("meta","active").then(function(a){
    if(!a||!a.set||!a.info||!a.info.ok)throw new Error("noidb");
    var ps=a.info.mode==="parts"?(a.info.loaded||[]).slice().sort(function(x,y){return x-y}):null;
    if(!ps||!ps.length)throw new Error("noidb");
    return Promise.all(ps.map(function(n){return unGetKey("meta","ix_"+a.set+"_"+n)})).then(function(l){
      var rows=[].concat.apply([],l.filter(Boolean));
      if(!rows.length)throw new Error("noidb");
      un.data=unBuild(rows,a.info,"idb");un.data.set=a.set;un.loading=false;if(!un.gen0||un.gen0===un.gen)unRender();
    });
  }).catch(function(){un.loading=false;un.err="empty";if(!un.gen0||un.gen0===un.gen)unRender()});
}
function unBodyForNet(id){
  if(un.data&&un.data.src==="idb")return unGetKey("topics_"+un.data.set,id).then(unSc);
  var row=un.data&&un.data.byId[id];
  var pd=(row&&(row.dir||("p"+(row.part||1))))||"p1";
  var f=pd+"/bodies/"+("000"+((row&&row.ch)||0)).slice(-3)+".jsonl.gz";
  if(un.bodies["f:"+f])return Promise.resolve(un.bodies["f:"+f][id]);
  return unGz(f).then(function(t){var m={};unJsonl(t).forEach(function(o){m[o.id]=o});un.bodies["f:"+f]=m;return unSc(m[id])});
}
function unTablesFor(part){
  un.tabp=un.tabp||{};
  if(un.tabp[part])return Promise.resolve(un.tabp[part]);
  var man=(un.data&&un.data.man)||{},ps=man.parts||[{n:1,dir:"p1"}];
  var p=ps.filter(function(x){return x.n===part})[0]||ps[0];
  return unGz((p.dir||("p"+p.n))+"/tables.jsonl.gz").catch(function(){return ""}).then(function(t){
    var m={};unJsonl(t).forEach(function(o){(o.topics||[]).forEach(function(x){(m[x.topic_id]=m[x.topic_id]||[]).push({label:x.label,t:o})})});
    un.tabp[part]=m;return m;
  });
}
function unTabsForNet(id){
  if(un.data&&un.data.src==="idb")return unGetKey("tables_"+un.data.set,id).then(function(a){return unSc(a||[])});
  var r=un.data&&un.data.byId[id];
  if(r&&r.part!==undefined&&r.part!==null)return unTablesFor(r.part).then(function(m){return unSc(m[id]||[])});
  return unTables().then(function(m){return unSc(m[id]||[])});
}
function unTables(){
  if(un.tabs)return Promise.resolve(un.tabs);
  var man=(un.data&&un.data.man)||{},ps=man.parts||[{n:1,dir:"p1"}];
  return Promise.all(ps.map(function(p){return unGz((p.dir||("p"+p.n))+"/tables.jsonl.gz").catch(function(){return ""})})).then(function(ts){
    var m={};ts.forEach(function(t){unJsonl(t).forEach(function(o){(o.topics||[]).forEach(function(p){(m[p.topic_id]=m[p.topic_id]||[]).push({label:p.label,t:o})})})});
    un.tabs=m;return m}).catch(function(){un.tabs={};return un.tabs});
}

function unMine(){var a=unLS("wardlog.un.mine",[]);return Array.isArray(a)?a:[]}
function unMineSave(a){try{localStorage.setItem("wardlog.un.mine",JSON.stringify(a));return true}catch(x){return false}}
function unMineGet(id){return unMine().filter(function(m){return m.id===id})[0]}
function unMineRows(list){return list.map(function(m){return '<div class="item unrow" role="button" tabindex="0" data-un="mtopic" data-v="'+esc(m.id)+'"><div class="dx" dir="auto">'+esc(m.title)+'</div>'+(m.path?'<div class="note" dir="auto">'+esc(m.path)+'</div>':'')+'</div>'}).join("")}
function unMineCardOld(){
  var l=unMine();
  return '<div class="card unmine"><h2>My topics</h2>'+(l.length?unMineRows(l):'<p class="hint">Topics you write yourself are kept here, separate from the library data.</p>')+'<button type="button" class="ghost" data-un="mnew">New topic</button></div>';
}
function unMineEditor(m){
  m=m||{};
  return '<div class="card unmine"><h2>'+(m.id?"Edit topic":"New topic")+'</h2>'+
  '<label class="hint" for="mtitle">Title</label><input id="mtitle" type="text" dir="auto" maxlength="200" value="'+esc(m.title||"")+'" autocomplete="off">'+
  '<label class="hint" for="mpath">Section (optional)</label><input id="mpath" type="text" dir="auto" maxlength="120" placeholder="e.g. Cardiology > Notes" value="'+esc(m.path||"")+'" autocomplete="off">'+
  '<label class="hint" for="mbody">Text</label><textarea id="mbody" dir="auto" rows="14" placeholder="Type or paste text.">'+esc(m.text||"")+'</textarea>'+
  '<div class="unhead"><button type="button" class="ghost" data-un="mcancel">Cancel</button><button type="button" class="btn" data-un="msave" data-v="'+esc(m.id||"")+'">Save</button></div></div>';
}
function unMineList(q){
  var n=unNorm(q||""),l=unMine().filter(function(m){return !n||unNorm(m.title+" "+m.path+" "+m.text).indexOf(n)>-1});
  return l.length?unMineRows(l):'<p class="hint">'+(n?"No topics match.":"No topics yet. Tap New topic to write one. They stay on this phone, separate from the other libraries.")+'</p>';
}
function unMineHome(v){
  v.innerHTML=unSwitch("mine")+'<div class="lbsearch"><input id="mq" type="search" aria-label="Search my topics" dir="auto" placeholder="Search my topics..." value="'+esc(un.mq||"")+'" autocomplete="off"></div><div class="unhead" style="align-items:center"><span class="hint">'+unMine().length+' topic'+(unMine().length===1?"":"s")+'</span><button type="button" class="btn" data-un="mnew" style="width:auto;flex:none;padding:10px 18px">New topic</button></div><div id="mlist">'+unMineList(un.mq)+'</div>';
  applyDir(v);
}
function unMineView(v){
  if(un.view==="mineEdit"){v.innerHTML=unSwitch("mine")+unMineEditor(un.mid?unMineGet(un.mid):null);return}
  var m=unMineGet(un.mid);
  if(!m){un.view="home";un.mid=null;unRender();return}
  un._nl=true;var blocks=unParse(m.text);un._nl=false;var h="";
  blocks.forEach(function(k){
    if(k.k==="h")h+='<h'+(k.l+1)+' class="unh" dir="auto">'+esc(k.x)+'</h'+(k.l+1)+'>';
    else if(k.k==="p")h+='<p class="unp" dir="auto" style="white-space:pre-wrap">'+unInline(k.x,null)+'</p>';
    else h+='<'+k.k+' class="unl" dir="auto">'+k.items.map(function(x){return "<li>"+unInline(x,null)+"</li>"}).join("")+'</'+k.k+'>';
  });
  v.innerHTML=unSwitch("mine")+'<div class="uncrumb"><button type="button" class="unc" data-un="mback">My topics</button>'+(m.path?' &rsaquo; '+esc(m.path):'')+'</div><div class="unhead"><button type="button" class="ghost" data-un="mback">Back</button><button type="button" class="ghost" data-un="find">Find</button><button type="button" class="ghost" data-un="medit" data-v="'+esc(m.id)+'">Edit</button><button type="button" class="ghost" data-un="mdel" data-v="'+esc(m.id)+'">Delete</button></div><div class="unfind hide" id="unfind"><input id="unfq" type="search" aria-label="Find in this topic" dir="auto" placeholder="Find in this topic" autocomplete="off"><span id="unfc" class="hint"></span><button type="button" class="ghost" data-un="fprev" aria-label="Previous match">&lsaquo;</button><button type="button" class="ghost" data-un="fnext" aria-label="Next match">&rsaquo;</button></div><div class="card unread"><h2 dir="auto">'+esc(m.title)+'</h2>'+h+'</div>';
  applyDir(v);window.scrollTo(0,0);
}
function unMineAct(a,v,t){
  if(a==="mnew"){un.view="mineEdit";un.mid=null;unRender();window.scrollTo(0,0);return true}
  if(a==="medit"){un.view="mineEdit";un.mid=v;unRender();window.scrollTo(0,0);return true}
  if(a==="mtopic"){un.view="mine";un.mid=v;unRender();return true}
  if(a==="mback"||a==="mcancel"){un.view="home";un.mid=null;unRender();window.scrollTo(0,0);return true}
  if(a==="msave"){
    var ti=($("#mtitle").value||"").trim(),pa=($("#mpath").value||"").trim(),tx=$("#mbody").value||"";
    if(!ti){toast("Add a title first");return true}
    if(tx.length>1000000&&!cfm("mbig","Very large topic","This text is over 1 million characters. A phone can only keep a few million characters of personal topics in total, so saving may fail. Consider splitting it into smaller topics.","Save anyway",function(){t.click()}))return true;
    var l=unMine(),m=v?l.filter(function(x){return x.id===v})[0]:null;
    if(m){m.title=ti;m.path=pa;m.text=tx;m.ts=Date.now()}
    else{m={id:"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),title:ti,path:pa,text:tx,ts:Date.now()};l.unshift(m)}
    if(!unMineSave(l)){toast("Not saved: too large for this phone's storage. Split it into smaller topics.");return true}
    un.view="mine";un.mid=m.id;unRender();return true}
  if(a==="mdel"){
    if(!cfm("undel","Delete this topic?","This removes the topic from this phone. It cannot be undone.","Delete",function(){t.click()}))return true;
    unMineSave(unMine().filter(function(x){return x.id!==v}));un.view="home";un.mid=null;unRender();return true}
  return false;
}
function unSwitch(a){function b(v,l){var on=a===v;return '<button type="button" role="tab" aria-selected="'+(on?"true":"false")+'" tabindex="'+(on?"0":"-1")+'" class="'+(on?"on":"")+'" data-un="lib" data-v="'+v+'">'+l+'</button>'}return '<div class="seg unsw" role="tablist">'+b("gp","GPology")+b("un","UptoNow")+b("rx","Rxology")+b("mine","My topics")+'</div>'}
function renderLib(){
  var v=$("#v-lib");
  if(unActive()==="rx"){rxlRender();return}
  if(unActive()!=="gp"){unRender();return}
  renderLibGP();
}
function unCrumb(){
  var h='<button type="button" class="unc" data-un="go" data-v="">UptoNow</button>';
  un.path.forEach(function(s,i){h+=' &rsaquo; <button type="button" class="unc" data-un="go" data-v="'+i+'">'+esc(s)+'</button>'});return h;
}
function unNode(){var nd=un.data.root;un.path.forEach(function(s){nd=nd.kids[s]||nd});return nd}
function unRows(list,more){
  return list.slice(0,more).map(function(r){return '<div class="item unrow" role="button" tabindex="0" data-un="topic" data-v="'+esc(String(r.id))+'"><div class="dx">'+esc(unPlain(r.title))+'</div>'+unTag(r)+'</div>'}).join("")+(list.length>more?'<button type="button" class="ghost unmore" data-un="more">Show 200 more ('+(list.length-more)+' left)</button><button type="button" class="ghost unmore" data-un="moreall">Show all</button>':"");
}
function unSearch(q,scope){
  var n=unNorm(q),ws=n.split(" ").filter(Boolean),out=[];if(!ws.length)return out;
  un.data.rows.forEach(function(r){
    if(scope&&r._p[0]!==scope)return;
    var s=0;
    if(r._h===n)s=5;else if(r._h.indexOf(n)===0)s=4;
    else{var tw=r._h.split(" ");if(ws.every(function(w){return tw.some(function(t){return t.indexOf(w)===0})}))s=3;else if(ws.every(function(w){return (r._h+" "+r._ph).indexOf(w)>-1}))s=1}
    if(s)out.push([s,r]);
  });
  out.sort(function(a,b){return b[0]-a[0]});return out.map(function(x){return x[1]});
}
function unRender(){
  var v=$("#v-lib");if(!v)return;
  if(unActive()==="gp")return;
  if(unActive()==="rx")return;
  if(unActive()==="mine"){if(un.view==="mine"||un.view==="mineEdit")unMineView(v);else unMineHome(v);return}
  if(un.view==="mine"||un.view==="mineEdit"){un.view="home";un.mid=null}
  if(un.view==="topic"&&un.id!==null&&un.data){unReader(v);return}
  function unPartsLine(){var m=(un.data&&un.data.man)||{},n=(m.parts||[]).length,t=m.parts_total||16;return n+" of "+t+" parts loaded"+(m.topics?", "+m.topics+" topics":"")}
var h=unSwitch("un")+unTopNote();
  if(!un.data){
    if(un.imp){h+=unImpHtml()}
    else if(un.err==="offnone"){h+='<div class="card unempty"><h2>UptoNow</h2><p>You are offline, and no topics are kept on this phone yet. Topics you open while online stay here for 14 days, and starred topics stay for good.</p><button type="button" class="btn" data-un="kretry">Try again</button></div>'}
    else if(un.err){h+='<div class="card unempty"><h2>UptoNow</h2><p>This library needs its data file before it can show anything. Pick the file once and it stays on this phone for offline use.</p>'+(un.msg?'<p class="hint">'+esc(un.msg)+'</p>':"")+'<button type="button" class="btn" data-un="imp">Import data file</button></div>'}
    else{h+='<div class="unload" role="status" aria-live="polite"><p class="hint" id="unloadp">Loading the library: reading the index.</p><div class="untiles"><div class="untile skel"></div><div class="untile skel"></div><div class="untile skel"></div><div class="untile skel"></div></div></div>';unLoad()}
    v.innerHTML=h+unFileIn();return}
  var sxk=un.data.set+"|"+((un.data.man&&un.data.man.updated)||"");if(un.data.src==="idb"&&un.sxFor!==sxk){un.sxFor=sxk;unSxInfo(un.data.set).then(function(i){var ok=i&&i.ok?i:null;if(JSON.stringify(ok)!==JSON.stringify(un.sx)){un.sx=ok;if(un.view==="home"&&unActive()==="un"&&!un.sxBusy)unRender()}})}
  var nd=unNode(),inSp=un.path.length>0;
  unKRefresh();
  if(inSp)h+='<div class="uncrumb" id="uncr">'+unCrumbQ()+'</div>';
  if(inSp)h+='<h1 class="unhx">'+esc(un.path[un.path.length-1])+'</h1><div class="unsub">'+nd.cnt+' topic'+(nd.cnt===1?"":"s")+'</div>';
  h+='<div class="lbsearch unsrow"><input id="unq" type="search" aria-label="Search UptoNow" dir="auto" placeholder="'+esc(un.data.src==="kept"?"Search kept topics":(inSp?(window.innerWidth<=420?"Search here":"Search "+un.path[un.path.length-1]):"Search all topics"))+'" value="'+esc(un.q)+'" autocomplete="off"><button type="button" class="unhist" data-un="panel" data-v="recent" aria-label="Recent topics"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></button></div>';
  if(inSp&&un.q&&unNorm(un.q))h+='<div class="unscope"><button type="button" class="chip sm '+(un.scope?"on":"")+'" data-un="scope" data-v="1">'+esc(un.path[0])+'</button><button type="button" class="chip sm '+(un.scope?"":"on")+'" data-un="scope" data-v="0">Whole library</button></div>';
  h+='<div id="unlist">'+unListHtml(nd)+'</div>';
  if(un.notice){h+='<div class="card"><p>'+esc(un.notice)+'</p></div>';un.notice=""}
  h+=unFileIn();
  if(un.imp)h+=unImpHtml();
  v.innerHTML=h;
}
function unReset(){
  var names=["topics_a","topics_b","tables_a","tables_b","sx","meta"];
  names.reduce(function(p,n){return p.then(function(){return unTx(n,"readwrite",function(st){st.clear()})})},Promise.resolve()).then(function(){
    un.data=null;un.sx=null;un.sxFor="";un.loading=false;un.err="empty";un.bodies={};un.tabs=null;un.view="home";un.id=null;un.path=[];un.q="";
    unSet("wardlog.un.recent",[]);unSet("wardlog.un.pos",{});
    un.msg="UptoNow data removed from this phone.";unRender();
  }).catch(function(e){un.notice="Could not remove the data: "+String(e&&e.message||"");unRender()});
}
function unMissing(info){var m=[];for(var i=1;i<=info.parts;i++)if((info.loaded||[]).indexOf(i)<0)m.push(i);return m}
function unMissTxt(m){return m.length>12?m.slice(0,12).join(", ")+" and "+(m.length-12)+" more":m.join(", ")}
function unStateLine(info){
  if(!info)return "";
  var d=info.updated?", last updated "+new Date(info.updated).toLocaleDateString():"";
  if(info.mode==="parts"){var m=unMissing(info);return m.length?(info.loaded.length+" of "+info.parts+" parts loaded. Still missing: "+unMissTxt(m)+"."):"All "+info.parts+" parts loaded"+d+"."}
  return "Data loaded"+d+".";
}
function unFileIn(){return '<input id="unfile" type="file" multiple accept=".gz,.jsonl,.json,.jsonl.gz" style="display:none">'}
function unImpHtml(){var i=un.imp||{};return '<div class="card unimp"><h2>Importing</h2><div class="unbar"><span style="width:'+(i.pct||0)+'%"></span></div><p class="hint">'+esc(i.text||"")+'</p></div>'}
function unListHtmlOld(nd){
  if(un.q&&unNorm(un.q)&&((un.sx&&un.sx.tags)||unPartsList().length||(un.data&&un.data.src==="kept"))){setTimeout(unRunSearch,0);return '<p class="hint">Searching...</p>'}
  if(un.q&&unNorm(un.q)){var res=unSearch(un.q,un.scope?un.path[0]:null);return '<p class="hint">'+res.length+' result'+(res.length===1?"":"s")+(res.length>50&&un.more<=60?", showing 50":"")+'. '+(un.data&&un.data.src==="idb"?'Titles only. Use "Build search index" at the bottom to search inside topics.':'Searching titles only.')+'</p>'+unRows(res,Math.max(50,un.more))}
  var h="";
  if(!un.path.length){
    var fav=unLS("wardlog.un.fav",[]),rec=unLS("wardlog.un.recent",[]);
    if(fav.length)h+='<div class="card"><h2>Favourites</h2>'+fav.map(function(f){var r=un.data.byId[f.id];return '<div class="item unrow'+(r?"":" off")+'" '+(r?'data-un="topic" data-v="'+esc(String(f.id))+'"':"")+'><div class="dx">'+esc(r?r.title:f.t)+'</div></div>'}).join("")+'</div>';
    if(rec.length)h+='<div class="card"><h2>Recent</h2>'+rec.map(function(id){var r=un.data.byId[id];return r?'<div class="item unrow" data-un="topic" data-v="'+esc(String(id))+'"><div class="dx">'+esc(r.title)+'</div></div>':""}).join("")+'<button type="button" class="ghost" data-un="clrrec">Clear recent</button></div>';
  }
  h+=unListSecs(nd);
  h+=unRows(nd.topics,un.more);
  return h||'<p class="hint">Nothing here.</p>';
}
function unParse(t){
  var L=String(t||"").split("\n"),B=[],para=[],list=null,inRefs=false;
  function fp(){if(para.length){B.push({k:"p",x:para.join(un._nl?"\n":" ")});para=[]}}
  function fl(){if(list){B.push({k:list.k,items:list.items});list=null}}
  L.forEach(function(l){
    var s=l.replace(/\s+$/,"");
    if(/^\|+\s*$/.test(s))s="";
    else if(/^\|\s+/.test(s))s=s.replace(/^\|\s+/,"");
    if(!s.trim()){fp();fl();return}
    var m;
    if((m=/^#\s+(.+)$/.exec(s))){fp();fl();inRefs=/^references?$/i.test(m[1].trim());B.push({k:"h",l:1,x:m[1]});return}
    if(/^[A-Z0-9][^a-z]{1,90} \u2014$/.test(s)&&/[A-Z]/.test(s)){fp();fl();B.push({k:"h",l:2,x:s.replace(/ \u2014$/,"")});return}
    if(/^[^\u25CF\u2022\-].{1,150} \u2014$/.test(s)){fp();fl();B.push({k:"h",l:3,x:s.replace(/ \u2014$/,"")});return}
    if(/^(Notes|References)$/.test(s)){fp();fl();inRefs=s==="References";B.push({k:"h",l:2,x:s});return}
    if((m=/^[\u25CF\u2022]\s*(.*)$/.exec(s))){fp();if(!list||list.k!=="ul"){fl();list={k:"ul",items:[]}}list.items.push(m[1]);return}
    if((m=/^-\s+(.*)$/.exec(s))){fp();if(!list||list.k!==(inRefs?"ol":"ul")){fl();list={k:inRefs?"ol":"ul",items:[]}}list.items.push(m[1]);return}
    fl();para.push(s.trim());
  });
  fp();fl();return B;
}
function unInline(x,tabs){
  var e=esc(x);
  return e.replace(/\((table|figure) (\d+)\)/gi,function(m,k,n){return k.toLowerCase()==="table"&&tabs&&tabs[n]?'<button type="button" class="unlink" data-un="tab" data-v="'+n+'">'+m+'</button>':m});
}
function unTab(t){
  var rows=t.rows||[],ncol=rows.reduce(function(m,r){return Math.max(m,(r||[]).length)},0);
  var gid=esc(String(t.graphic_id));
  var h='<div class="card untab'+(ncol===2?" wl2":"")+'" id="untab-'+gid+'"><h3>'+esc(t.title||"")+' <button type="button" class="unexp" data-un="expand" data-v="'+gid+'" aria-label="Full screen table">&#x26F6;</button></h3><div class="unw"><div class="untw"><table>';
  var hd0=(rows.length>2&&(rows[0]||[]).filter(Boolean).length>1)?(rows[0]||[]):null;
  rows.forEach(function(r,i){var hd=(i===0&&hd0);h+="<tr"+(hd?' class="hdr"':"")+">"+r.map(function(c,j){var tg=hd?"th":"td",at=(j===0?' class="c0"':"");
    if(!hd&&hd0&&j>0&&String(hd0[j]||"").trim())at=' data-h="'+esc(String(hd0[j]).trim())+'"';
    return "<"+tg+at+">"+esc(c)+"</"+tg+">"}).join("")+"</tr>"});
  h+='</table></div><div class="unfade" aria-hidden="true">&rsaquo;</div></div><button type="button" class="ghost unexpbar" data-un="expand" data-v="'+gid+'">Full screen table</button>';
  if(t.notes)h+='<p class="hint unnotes">'+esc(t.notes).replace(/\n/g,"<br>")+"</p>";return h+"</div>";
}
function unReader(v){
  var r=un.data.byId[un.id],fav=unLS("wardlog.un.fav",[]).some(function(f){return f.id===un.id});
  v.innerHTML=unSwitch("un")+(un.from==="add"?'<button type="button" class="btn dxback" data-un="backcase">&larr; Back to case</button>':"")+'<div class="uncrumb">'+unCrumb()+'</div><div class="card unload" role="status" aria-live="polite"><p class="hint">Loading the library...</p><div class="skl"></div><div class="skl s2"></div></div>';
  Promise.all([unBodyFor(un.id),unTabsFor(un.id)]).then(function(res){
    var b=res[0],tb=res[1]||[];if(un.view!=="topic"||!b){if(!b)v.innerHTML=unSwitch("un")+'<div class="card"><p>This topic is not available.</p><button type="button" class="ghost" data-un="back">Back</button></div>';return}
    var tmap={};tb.forEach(function(x){var m=/(\d+)\s*$/.exec(x.label||"");if(m)tmap[m[1]]=String(x.t.graphic_id)});
    var blocks=unParse(b.text),heads=[],h="";
    blocks.forEach(function(k,i){
      if(k.k==="h"){heads.push([i,k.x]);h+='<h'+(k.l+1)+' class="unh" id="unh'+i+'" dir="auto">'+esc(k.x)+'</h'+(k.l+1)+'>'}
      else if(k.k==="p")h+='<p class="unp" dir="auto">'+unInline(k.x,tmap)+'</p>';
      else h+='<'+k.k+' class="unl" dir="auto">'+k.items.map(function(x){return "<li>"+unInline(x,tmap)+"</li>"}).join("")+'</'+k.k+'>';
    });
    var tabs=tb.slice().sort(function(a,b2){return (parseInt((/(\d+)\s*$/.exec(a.label||"")||[0,9999])[1],10))-(parseInt((/(\d+)\s*$/.exec(b2.label||"")||[0,9999])[1],10))});
    var th=tabs.length?'<h2 class="unh">Tables</h2>'+tabs.map(function(x){return unTab(x.t)}).join(""):"";
    var toc=heads.length>1?'<div class="untoc" id="untoc">'+heads.map(function(x,i){return '<button type="button" class="untc'+(i?"":" on")+'" data-un="jump" data-v="unh'+x[0]+'">'+esc(x[1])+'</button>'}).join("")+'</div>':"";
    v.innerHTML=unSwitch("un")+(un.from==="add"?'<button type="button" class="btn dxback" data-un="backcase">&larr; Back to case</button>':"")+'<div class="uncrumb">'+unCrumb()+'</div><div class="unhead"><button type="button" class="ghost" data-un="back">Back</button><button type="button" class="ghost" data-un="find">Find</button><button type="button" class="ghost" data-un="fav" aria-pressed="'+fav+'">'+(fav?"\u2605 Saved":"\u2606 Save")+'</button><button type="button" class="ghost unfz" data-un="fsm" aria-label="Smaller text">A-</button><button type="button" class="ghost unfz" data-un="fsp" aria-label="Larger text">A+</button></div><div class="unprog" id="unprog"><i></i></div>'+unRdChrome(b.title||r.title,fav)+'<div class="unfind hide" id="unfind"><input id="unfq" type="search" aria-label="Find in this topic" dir="auto" placeholder="Find in this topic" autocomplete="off"><span id="unfc" class="hint"></span><button type="button" class="ghost" data-un="fprev" aria-label="Previous match">&lsaquo;</button><button type="button" class="ghost" data-un="fnext" aria-label="Next match">&rsaquo;</button></div>'+toc+'<div class="card unread"><h2 dir="auto">'+esc(b.title||r.title)+'</h2><div class="unbc">'+esc((r._p||[]).join(" \u203a "))+'</div>'+h+'</div>'+unSibHtml()+th;
    applyDir(v);var h2f=v.querySelector(".unread h2");if(h2f){h2f.setAttribute("tabindex","-1");try{h2f.focus({preventScroll:true})}catch(x){}}var ps=unLS("wardlog.un.pos",{})[un.id];window.scrollTo(0,ps||0);setTimeout(unTocSync,60);setTimeout(unTabScan,80);setTimeout(unFsApply,50);setTimeout(unProgBar,60);
    if(un.hlq&&un.hlq.length){var hq=un.hlq;un.hlq=null;var fb=document.getElementById("unfind"),fi=document.getElementById("unfq");if(fb)fb.classList.remove("hide");if(fi)fi.value=hq.join(" ");unFindRun(hq)}
  });
}
function unListKey(){var q=un.q?unNorm(un.q):"";return q?("q:"+q):("p:"+(un.path||[]).join("/"))}
function unListRestore(){
  if(un.view!=="home")return;
  var l=unLS("wardlog.un.lpos",{})[unListKey()];
  if(l)setTimeout(function(){window.scrollTo(0,l)},0);
}
function unSavePos(){
  if(un.view==="topic"&&un.id!==null){
    var p=unLS("wardlog.un.pos",{}),k=Object.keys(p);p[un.id]=Math.round(window.scrollY);k=Object.keys(p);
    while(k.length>200){delete p[k.shift()]}unSet("wardlog.un.pos",p);return;
  }
  if(un.view==="home"){
    var l=unLS("wardlog.un.lpos",{}),lk=unListKey();
    if(window.scrollY>0)l[lk]=Math.round(window.scrollY);else delete l[lk];
    unSet("wardlog.un.lpos",l);
  }
}
document.addEventListener("keydown",function(e){
  if(e.key!=="Enter"&&e.key!==" "&&e.key!=="Spacebar")return;
  var t=e.target.closest&&e.target.closest('[data-un][role="button"]');if(!t)return;
  e.preventDefault();t.click();
});
document.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest("[data-un]");if(!t)return;
  var a=t.dataset.un,v=t.dataset.v;
  if(a==="lib"){un.gen=(un.gen||0)+1;unSavePos();if(un.view==="mine"||un.view==="mineEdit"){un.view="home";un.mid=null}if(v==="mine")un.mq="";try{localStorage.setItem("wardlog.lib.active",v)}catch(x){}if(v==="gp"){lib.id=null}renderLib();window.scrollTo(0,0);return}
  if(a==="kclear"){if(!cfm("unkclr","Clear kept topics?","This removes the topics kept for offline reading, except the ones you starred. You can open them again while online.","Clear",function(){t.click()}))return;unKClear().then(function(){unKeptFill()});return}
  if(a==="kretry"){un.data=null;un.loading=false;un.err="";unRender();return}
  if(a==="offdl"){unOffAsk();return}
  if(a==="offgo"){unOffline();return}
  if(a==="offno"){un.off=null;unRender();return}
  if(unMineAct(a,v,t))return;
  if(a==="lsort"){unSet("wardlog.un.sort",v==="use"?"use":"az");unRender();return}
  if(a==="lgo"){var le=document.getElementById(v);if(le){var off=(document.querySelector("header")||{getBoundingClientRect:function(){return{height:0}}}).getBoundingClientRect().height;window.scrollTo({top:le.getBoundingClientRect().top+window.scrollY-off-14,behavior:"smooth"})}return}
  if(a==="fsm"){unFsSet(-0.08);return}
  if(a==="fsp"){unFsSet(0.08);return}
  if(a==="expand"){unFullOpen(v);return}
  if(a==="fullclose"){unFullClose();return}
  if(a==="sxbuild"){unSxBuild();return}
  if(!un.data)return;
  if(a==="open"){un.path.push(v);un.q="";un.more=60;un.scope=un.path[0];un.flt="all";un.panel="";unRender();window.scrollTo(0,0)}
  else if(a==="go"){un.view="home";un.id=null;un.path=v===""?[]:un.path.slice(0,parseInt(v,10)+1);un.q="";un.more=60;unRender();unListRestore()}
  else if(a==="topic"){unSavePos();un.hlq=t.dataset.hl&&un.sxTerms?un.sxTerms.slice():null;var id=isNaN(Number(v))?v:Number(v),r=un.data.byId[id];if(!r)return;un.id=id;un.view="topic";un.from=null;if(!un.path.length||un.q)un.path=r._p.slice();
    var rec=unLS("wardlog.un.recent",[]).filter(function(x){return x!==id});rec.unshift(id);unSet("wardlog.un.recent",rec.slice(0,30));unRender()}
  else if(a==="backcase"){un.from=null;un.path=[];setTab("add");return}
  else if(a==="back"){unSavePos();un.view="home";un.id=null;unRender();unListRestore()}
  else if(a==="sxmore"||a==="sxall"){if(un._sx){un._sx.more=(a==="sxall")?1e9:(un._sx.more||50)+200;var lsx=document.getElementById("unlist");if(lsx){lsx.innerHTML=un._sx.head+unSxRowsHtml();unSnip(un._sx.rows);unAnnounce("Showing "+Math.min(un._sx.more,un._sx.rows.length)+" of "+un._sx.rows.length+" results")}}}
  else if(a==="sxcancel"){un._sk=(un._sk||0)+1;var ib=document.getElementById("unq");if(ib)ib.value="";un.q="";un._sx=null;unRender()}
  else if(a==="moreall"){un.more=1e9;var l3=$("#unl"+"ist");if(l3)l3.innerHTML=unListHtml(unNode())}
  else if(a==="more"){un.more+=200;var l=$("#unl"+"ist");if(l)l.innerHTML=unListHtml(unNode())}
  else if(a==="scope"){un.scope=v==="1"?un.path[0]:null;var l2=$("#unlist");if(l2)l2.innerHTML=unListHtml(unNode());unRender()}
  else if(a==="clrrec"){unSet("wardlog.un.recent",[]);unRender()}
  else if(a==="fav"){var f=unLS("wardlog.un.fav",[]),i=f.findIndex(function(x){return x.id===un.id});if(i>-1)f.splice(i,1);else f.unshift({id:un.id,t:un.data.byId[un.id].title,ts:Date.now()});unSet("wardlog.un.fav",f);unSavePos();un.view="topic";unRender()}
  else if(a==="reset"){
    if(!cfm("unreset","Remove UptoNow data?","This deletes the UptoNow data stored on this phone and frees about "+unSizeTxt(unNeedBytes())+". GPology and your cases are not touched. To get it back you need a connection and a few minutes to download it again.","Remove",function(){t.click()}))return;
    unReset();
  }
  else if(a==="find"){var fb=document.getElementById("unfind");if(fb){fb.classList.toggle("hide");if(!fb.classList.contains("hide")){var fi=document.getElementById("unfq");if(fi)fi.focus()}else unFindClear()}}
  else if(a==="fnext")unFindGo(1);
  else if(a==="fprev")unFindGo(-1);
  else if(a==="jump"){var el=document.getElementById(v),ts=document.getElementById("untoc"),off=(ts?ts.getBoundingClientRect().height:0)+((document.querySelector("header")||{getBoundingClientRect:function(){return{height:0}}}).getBoundingClientRect().height)+(document.body.classList.contains("unrd")?56:12);if(el)window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-off,behavior:"smooth"})}
  else if(a==="tab"){var el2=document.getElementById("untab-"+(un.tabs&&(un.tabs[un.id]||[]).filter(function(x){return new RegExp("(^|\\D)"+v+"\\s*$").test(x.label||"")}).map(function(x){return x.t.graphic_id})[0]));if(el2)window.scrollTo({top:el2.getBoundingClientRect().top+window.scrollY-80,behavior:"smooth"})}
});
document.addEventListener("input",function(e){
  if(e.target.id==="mq"){var val0=e.target.value;un.mq=val0;var ml=document.getElementById("mlist");if(ml)ml.innerHTML=unMineList(val0);return}
  if(e.target.id!=="unq"||!un.data)return;
  var val=e.target.value;clearTimeout(un._t);un._t=setTimeout(function(){un.q=val;un.more=60;unRunSearch()},250);
});
(function(){
  var prev=null;
  function openS(sh){
    if(sh._op)return;sh._op=true;prev=document.activeElement;
    sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
    var b=sh.querySelector(".sheethead b");
    if(b){if(!b.id)b.id="shl"+Math.random().toString(36).slice(2,7);sh.setAttribute("aria-labelledby",b.id)}
    sh.setAttribute("tabindex","-1");
    var f=sh.querySelector("input:not([type=hidden]),textarea,select");
    try{(f||sh).focus({preventScroll:true})}catch(x){}
  }
  function closeS(sh){
    if(!sh._op)return;sh._op=false;var p=prev;prev=null;
    if(p&&document.contains(p)&&p!==document.body){try{p.focus({preventScroll:true})}catch(x){}}
  }
  new MutationObserver(function(ms){ms.forEach(function(m){
    var t=m.target;
    if(t.nodeType===1&&t.classList&&t.classList.contains("sheet")){if(t.classList.contains("hide"))closeS(t);else openS(t)}
  })}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"]});
  document.addEventListener("keydown",function(e){
    if(e.key!=="Escape")return;
    if(document.getElementById("unfull")){unFullClose();e.preventDefault();return}
    var sheets=Array.prototype.slice.call(document.querySelectorAll(".sheet:not(.hide)"));
    if(sheets.length){
      sheets.sort(function(a,b){return (parseInt(getComputedStyle(b).zIndex,10)||0)-(parseInt(getComputedStyle(a).zIndex,10)||0)});
      var sh=sheets[0];
      if(sh.id==="chsheet"){sh.classList.add("hide");sh.onclick=null;document.body.style.overflow=""}
      else{var cb=sh.querySelector("#fscn,[data-xact$=close],[data-xact=hocancel],[data-lb=close],.sheethead button");if(cb)cb.click();else{sh.classList.add("hide");document.body.style.overflow=""}}
      e.preventDefault();return;
    }
    var fb=document.getElementById("unfind");
    if(fb&&!fb.classList.contains("hide")){fb.classList.add("hide");unFindClear();var fbtn=document.querySelector('[data-un="find"]');if(fbtn)fbtn.focus();e.preventDefault();return}
    if(un.off&&un.off.ask){un.off=null;unRender();e.preventDefault()}
  });
  function railSync(){
    var r=document.querySelector(".unrail");if(!r)return;var cur=null;
    document.querySelectorAll(".unletter").forEach(function(el){if(el.getBoundingClientRect().top<=110)cur=el.id});
    r.querySelectorAll("button").forEach(function(b){var on=b.dataset.v===cur;b.classList.toggle("cur",on);if(on)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});
  }
  var vl=document.getElementById("v-lib");
  if(vl)new MutationObserver(function(){if(vl._ad)return;vl._ad=setTimeout(function(){vl._ad=0;try{applyDir(vl)}catch(x){}},60)}).observe(vl,{childList:true,subtree:true});
  var rq=0;
  window.addEventListener("scroll",function(){if(rq)return;rq=requestAnimationFrame(function(){rq=0;railSync()})},{passive:true});
})();
function unFindClear(){
  document.querySelectorAll("#v-lib mark.unmk").forEach(function(m){var p=m.parentNode;p.replaceChild(document.createTextNode(m.textContent),m);p.normalize()});
  un.fm=[];un.fi=-1;var c=document.getElementById("unfc");if(c)c.textContent="";
}
function unFindRun(q){
  unFindClear();var tarr=Array.isArray(q)?q:null;q=tarr?tarr.join(" "):String(q||"").trim();if(q.length<2)return;
  var root=document.querySelector("#v-lib .unread");if(!root)return;
  var rx=new RegExp(tarr?tarr.map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}).join("|"):q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi"),nodes=[],w=document.createTreeWalker(document.querySelector("#v-lib"),NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode;if(!p||p.closest&&(p.closest(".unsw,.unhead,.unfind,.uncrumb,#unts,#unbar,#unsecs,#untxt,button,script,style")))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}}),n;
  while((n=w.nextNode()))nodes.push(n);
  var marks=[];
  nodes.forEach(function(t){
    if(marks.length>=500)return;
    var txt=t.nodeValue,m,last=0,frag=null;rx.lastIndex=0;
    while((m=rx.exec(txt))&&marks.length<500){
      if(!m[0].length){rx.lastIndex++;continue}
      frag=frag||document.createDocumentFragment();
      frag.appendChild(document.createTextNode(txt.slice(last,m.index)));
      var mk=document.createElement("mark");mk.className="unmk";mk.textContent=m[0];frag.appendChild(mk);marks.push(mk);last=m.index+m[0].length;
    }
    if(frag){frag.appendChild(document.createTextNode(txt.slice(last)));t.parentNode.replaceChild(frag,t)}
  });
  un.fm=marks;un.fi=-1;unFindGo(1);
}
function unFindGo(d){
  var a=un.fm||[],c=document.getElementById("unfc");
  if(!a.length){if(c)c.textContent=(document.getElementById("unfq")&&document.getElementById("unfq").value.trim().length>1)?"No matches":"";return}
  if(un.fi>=0&&a[un.fi])a[un.fi].classList.remove("cur");
  un.fi=(un.fi+d+a.length)%a.length;var m=a[un.fi];m.classList.add("cur");
  window.scrollTo({top:m.getBoundingClientRect().top+window.scrollY-160});
  if(c)c.textContent=(un.fi+1)+" of "+a.length+(a.length>=500?"+":"");
}
document.addEventListener("input",function(e){if(e.target.id!=="unfq")return;var v=e.target.value;clearTimeout(un._ft);un._ft=setTimeout(function(){unFindRun(v)},200)});
document.addEventListener("keydown",function(e){if(e.target.id==="unfq"&&e.key==="Enter"){e.preventDefault();unFindGo(e.shiftKey?-1:1)}});
/* ===== end UptoNow ===== */
/* ===== UptoNow full-text search ===== */
var UN_STOP={the:1,and:1,for:1,with:1,that:1,this:1,are:1,was:1,were:1,from:1,not:1,but:1,can:1,has:1,have:1,may:1,its:1,their:1,been:1,will:1,who:1,all:1,any:1,per:1,than:1,such:1,also:1,more:1,most:1,other:1,which:1,when:1,these:1,those:1,into:1,over:1,use:1,used:1,using:1,should:1,could:1,would:1,about:1,between:1,during:1,after:1,before:1};
function unStem(w){return (w.length>4&&w.charAt(w.length-1)==="s"&&!/(ss|us|is)$/.test(w))?w.slice(0,-1):w}
function unHash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function unTokens(text){
  var m=String(text||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").match(/[a-z0-9]+/g)||[],o=[];
  for(var i=0;i<m.length;i++){var w=m[i];if(w.length<2||w.length>30||UN_STOP[w])continue;o.push(unStem(w))}
  return o;
}
function unSxAdd(ix,o){
  var id=Number(o.id);if(!(id>=0&&id<65536&&id%1===0)){ix.bad++;return}
  var tk=unTokens(o.title).concat(unTokens(unSc(String(o.text||"")))),m=Object.create(null),i;
  for(i=0;i<tk.length;i++)m[tk[i]]=(m[tk[i]]||0)+1;
  for(var w in m){var h=unHash(w),b=h&255,f=m[w]>15?15:m[w];(ix.b[b]||(ix.b[b]=[])).push((((h>>>8)&4095)*1048576)+(f*65536)+id)}
  ix.n++;
}
function unSxFlush(set,tag,ix){
  var recs=[],b;for(b=0;b<256;b++)if(ix.b[b]&&ix.b[b].length)recs.push([b,new Uint32Array(ix.b[b])]);
  ix.b=[];ix.n=0;
  if(!recs.length)return Promise.resolve();
  return unTx("sx","readwrite",function(st){recs.forEach(function(r){st.put(r[1],"x_"+set+"_"+tag+"_"+r[0])})});
}
function unSxClear(set){return unTx("sx","readwrite",function(st){st.delete(IDBKeyRange.bound("x_"+set+"_","x_"+set+"_\uffff"));st.delete("info_"+set)}).catch(function(){})}
function unSxInfo(set){return unGetKey("sx","info_"+set).catch(function(){return null})}
function unSxFinish(set,tags,bad){
  return unSxInfo(set).then(function(cur){
    var i={tags:(cur&&cur.tags||[]).slice(),ok:true,bad:(cur&&cur.bad||0)+bad,ts:Date.now()};
    tags.forEach(function(t){if(i.tags.indexOf(t)<0)i.tags.push(t)});
    return unTx("sx","readwrite",function(st){st.put(i,"info_"+set)}).then(function(){return i});
  });
}
function unSxBuild(){
  if(!un.data||un.data.src!=="idb"||un.sxBusy)return;
  var set=un.data.set,t0=Date.now(),ix={b:[],n:0,bad:0},tags=[],k=0;
  un.sxBusy=true;un.imp={text:"Building search index...",pct:0};un.view="home";unRender();
  unSxClear(set).then(function(){return unTx("topics_"+set,"readonly",function(st){return st.getAllKeys()})}).then(function(keys){
    var i=0;
    function step(){
      if(i>=keys.length)return Promise.resolve();
      var part=keys.slice(i,i+150);i+=150;
      return unTx("topics_"+set,"readonly",function(st){return part.map(function(key){return st.get(key)})}).then(function(rs){
        rs.forEach(function(r){if(r.result)unSxAdd(ix,r.result)});
        unProg("Building search index... "+Math.min(100,Math.round(i/keys.length*100))+"%",Math.min(100,i/keys.length*100));
        if(ix.n>=1500){var tg="r"+(k++);tags.push(tg);return unSxFlush(set,tg,ix)}
      }).then(function(){return new Promise(function(r){setTimeout(r,0)})}).then(step);
    }
    return step();
  }).then(function(){var tg="r"+(k++);tags.push(tg);return unSxFlush(set,tg,ix)}).then(function(){return unSxFinish(set,tags,ix.bad)}).then(function(info){
    un.sx=info;un.sxMs=Date.now()-t0;un.sxBusy=false;un.imp=null;un.notice="Search index ready ("+Math.round(un.sxMs/100)/10+" s).";unRender();
  }).catch(function(e){
    un.sxBusy=false;un.imp=null;un.sx=null;unSxClear(set);un.notice="Could not build the search index: "+String(e&&e.message||"");unRender();
  });
}
function unSxQuery(q){
  var t0=performance.now(),set=un.data.set,info=un.sx,terms=[];
  unTokens(q).forEach(function(w){if(terms.indexOf(w)<0)terms.push(w)});
  if(!terms.length)return Promise.resolve({terms:[],res:[]});
  var per=terms.map(function(){return {}}),jobs=[];
  terms.forEach(function(w,ti){
    var h=unHash(w),b=h&255,chk=(h>>>8)&4095;
    info.tags.forEach(function(tag){
      jobs.push(unGetKey("sx","x_"+set+"_"+tag+"_"+b).then(function(arr){
        if(!arr)return;var m=per[ti];
        for(var i=0;i<arr.length;i++){var v=arr[i];if((v>>>20)===chk){var id=v&65535,f=(v>>>16)&15;m[id]=(m[id]||0)+f}}
      }));
    });
  });
  return Promise.all(jobs).then(function(){
    var N=Math.max(1,un.data.rows.length),idf=per.map(function(m){return Math.log(1+N/Math.max(1,Object.keys(m).length))}),cand={};
    per.forEach(function(m,ti){for(var k in m){var c=cand[k]||(cand[k]=[0,0]),tf=m[k];c[0]+=idf[ti]*(tf*2.2/(tf+1.2));c[1]++}});
    var list=[],maxm=0;
    for(var id in cand){
      var r=un.data.byId[Number(id)];if(!r)continue;
      if(un.scope&&r._p[0]!==un.scope)continue;
      var c2=cand[id],tn=" "+r._h+" ",tm=0;
      terms.forEach(function(w,ti){if(tn.indexOf(" "+w)>-1){c2[0]+=3*idf[ti];tm++}});
      if(tm===terms.length)c2[0]+=5;
      if(c2[1]>maxm)maxm=c2[1];
      list.push([c2[0],c2[1],r]);
    }
    var need=maxm===terms.length?terms.length:maxm;
    list=list.filter(function(x){return x[1]>=need}).sort(function(a,b){return b[0]-a[0]}).slice(0,120);
    return Promise.all(list.map(function(x){return unBodyFor(x[2].id).then(function(b){return b&&b.text?String(b.text):""})})).then(function(texts){
      var out=[];
      list.forEach(function(x,i){
        if(out.length>=50)return;
        var low=texts[i].toLowerCase();
        if(low&&!terms.every(function(w){return low.indexOf(w)>-1})&&x[1]===terms.length){var inTitle=terms.every(function(w){return (" "+x[2]._h).indexOf(" "+w)>-1});if(!inTitle)return}
        out.push({r:x[2],sn:unSnip(texts[i],terms)});
      });
      return {terms:terms,res:out,ms:Math.round(performance.now()-t0),partial:need<terms.length};
    });
  });
}
function unSnip(text,terms){
  var t=String(text||"").replace(/\s+/g," "),low=t.toLowerCase(),best=-1,bl=0;
  terms.forEach(function(w){var p=low.indexOf(w);if(p>-1&&w.length>bl){best=p;bl=w.length}});
  if(best<0)return "";
  var s=Math.max(0,best-70),e=Math.min(t.length,best+140);
  if(s>0){var sp=t.indexOf(" ",s);if(sp>-1&&sp<best)s=sp+1}
  var seg=t.slice(s,e),rx=new RegExp("("+terms.join("|")+")","gi"),h="",last=0,m;
  while((m=rx.exec(seg))){h+=esc(seg.slice(last,m.index))+"<mark>"+esc(m[0])+"</mark>";last=m.index+m[0].length;if(!m[0].length)rx.lastIndex++}
  h+=esc(seg.slice(last));
  return (s>0?"\u2026":"")+h+(e<t.length?"\u2026":"");
}
function unSxHtml(r){
  if(!r.res.length)return '<p class="hint">No topic contains these words.</p>';
  return '<p class="hint">'+r.res.length+' result'+(r.res.length===1?"":"s")+(r.partial?" (not every word appears in each)":"")+', best first.</p>'+r.res.map(function(x){return '<div class="item unrow" data-un="topic" data-hl="1" data-v="'+esc(String(x.r.id))+'"><div class="dx">'+esc(unPlain(x.r.title))+'</div>'+unTag(x.r)+(x.sn?'<div class="unsn">'+x.sn+'</div>':"")+'</div>'}).join("");
}
function unRunSearch(){
  var l=document.getElementById("unlist");if(!l||!un.data)return;
  if(un._sxq!==un.q){un._sxq=un.q;un.more=50;un._sx=null}
  var cr=document.getElementById("uncr");if(cr)cr.innerHTML=unCrumbQ();
  if(!un.q||!unNorm(un.q)){l.innerHTML=unListHtml(unNode());return}
  if(un.data.src==="kept"){unKeptSearch(l);return}
  if(!(un.sx&&un.sx.tags)){if(unPartsList().length){unSxPartsSearch(l);return}var rs=unSearch(un.q,un.scope?un.path[0]:null);l.innerHTML='<p class="hint">'+rs.length+' title match'+(rs.length===1?"":"es")+'.</p>'+unRows(rs,Math.max(50,un.more));return}
  var tk=(un._sk=(un._sk||0)+1);
  unSxQuery(un.q).then(function(r){
    if(tk!==un._sk)return;
    if(!r.terms.length){var res=unSearch(un.q,un.scope?un.path[0]:null);l.innerHTML='<p class="hint">'+res.length+' title match'+(res.length===1?"":"es")+'.</p>'+unRows(res,Math.max(50,un.more));return}
    un.sxTerms=r.terms;un.sxLast=r.ms;l.innerHTML=unSxHtml(r);
  }).catch(function(){if(tk===un._sk)l.innerHTML='<p class="hint">Search failed. Try again.</p>'});
}

function unPartsList(){
  var m=(un.data&&un.data.man)||{};
  if(Array.isArray(m.parts))return m.parts.filter(function(p){return p&&p.dir});
  return (m.loaded||[]).map(function(n){return {n:n,dir:"p"+n}});
}
function unCrumbQ(){
  if(un.q&&unNorm(un.q))return 'Results for &ldquo;'+esc(un.q)+'&rdquo; '+(un.scope&&un.path.length?'within '+esc(un.path[0])+' only':'across the whole library')+(un.path.length?' <button type="button" class="unlk" data-un="scope" data-v="'+(un.scope?"0":"1")+'">'+(un.scope?"Search whole library":"Search "+esc(un.path[0])+" only")+'</button>':"");
  return unCrumb();
}
function unSxPartsLoad(){
  if(un.sxmap)return Promise.resolve(un.sxmap);
  if(un.sxmapP)return un.sxmapP;
  var ps=unPartsList();
  un.sxmapP=Promise.all(ps.map(function(p){return unGz(p.dir+"/sx.jsonl.gz").catch(function(){return ""})})).then(function(txts){
    var m=new Map();
    txts.forEach(function(t){
      t.split("\n").forEach(function(l){
        if(!l)return;
        var o;try{o=JSON.parse(l)}catch(e){return}
        var e=m.get(o.w);if(!e){e={p:new Set(),t:new Set()};m.set(o.w,e)}
        (o.p||[]).forEach(function(i){e.p.add(i)});
        (o.t||[]).forEach(function(i){e.t.add(i)});
      });
    });
    un.sxmap=m;return m;
  });
  return un.sxmapP;
}
function unSxPartsQuery(q){
  return unSxPartsLoad().then(function(m){
    var ws=unTokens(q),uniq=[];
    ws.forEach(function(w){if(uniq.indexOf(w)<0)uniq.push(w)});
    if(!uniq.length)return {rows:[],partial:false,terms:[]};
    var sets=uniq.map(function(w){var e=m.get(w);return e?e.p:new Set()});
    var and=new Set(sets[0]);
    sets.slice(1).forEach(function(st){and=new Set(Array.from(and).filter(function(x){return st.has(x)}))});
    var partial=false,ids=and;
    if(!ids.size){partial=true;ids=new Set();sets.forEach(function(st){st.forEach(function(x){ids.add(x)})})}
    var nq=unNorm(q),out=[];
    ids.forEach(function(id){
      var r=un.data.byId[id];if(!r)return;
      var h=unNorm(r._h||""),score=0;
      if(h===nq)score=100;else if(h.indexOf(nq)===0)score=80;
      uniq.forEach(function(w){
        var e=m.get(w);
        if(e&&e.t.has(id))score+=20;
        if(h.indexOf(w)>-1)score+=6;
      });
      out.push([score,id]);
    });
    out.sort(function(a,b){return b[0]-a[0]});
    return {rows:out.map(function(x){return un.data.byId[x[1]]}),partial:partial,terms:uniq};
  });
}
function unSxRowsHtml(){
  var S=un._sx;if(!S)return "";
  var lim=Math.max(50,S.more||50);
  return unRows(S.rows.slice(0,lim),lim)+(S.rows.length>lim?'<button type="button" class="ghost unmore" data-un="sxmore">Show 200 more ('+(S.rows.length-lim)+' left)</button><button type="button" class="ghost unmore" data-un="sxall">Show all '+S.rows.length+'</button>':"");
}
function unSxPartsSearch(l){
  var tk=(un._sk=(un._sk||0)+1);
  var ntx=((un.data&&un.data.man&&un.data.man.topics)||0);
    l.innerHTML='<p class="hint unbusy" role="status">Searching '+(ntx?ntx.toLocaleString()+" topics":"the library")+' for &ldquo;'+esc(un.q)+'&rdquo;&hellip;</p><button type="button" class="ghost unmore" data-un="sxcancel">Cancel</button>';
  unSxPartsQuery(un.q).then(function(r){
    if(tk!==un._sk)return;
    var scp=(un.scope&&un.path.length)?un.path[0]:null;
    if(scp)r.rows=r.rows.filter(function(x){return x._p[0]===scp});
    if(!r.rows.length){l.innerHTML='<p class="hint">'+(scp?'No topic in '+esc(scp)+' has these words. Try Whole library.':'No topic has these words.')+'</p>';unAnnounce("No results");return}
    un.sxTerms=r.terms;
    var head='<p class="hint">'+r.rows.length+' result'+(r.rows.length===1?"":"s")+(scp?' in '+esc(scp):' across the whole library')+(r.partial?' &middot; no topic has all of these; showing partial matches':'')+'</p>';
    un._sx={rows:r.rows,head:head,more:Math.max(50,un.more||50)};l.innerHTML=head+unSxRowsHtml();unSnip(r.rows);unAnnounce(r.rows.length+" result"+(r.rows.length===1?"":"s"));
  }).catch(function(){if(tk===un._sk)l.innerHTML='<p class="hint">Search failed. Try again.</p>'});
}

function unSnipMake(text,terms){
  if(!text)return "";
  var low=unNorm(text),pos=-1;
  terms.forEach(function(t){var i=low.indexOf(t);if(i>-1&&(pos<0||i<pos))pos=i});
  if(pos<0)pos=0;
  var st=Math.max(0,pos-70),en=Math.min(text.length,pos+120);
  var frag=esc(text.slice(st,en).replace(/\s+/g," ").trim());
  if(st>0)frag="&hellip; "+frag;
  if(en<text.length)frag=frag+" &hellip;";
  terms.forEach(function(t){
    if(t.length<3)return;
    var safe=t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    frag=frag.replace(new RegExp("("+safe+"[a-z]*)","gi"),"<b>$1</b>");
  });
  return frag;
}
function unSnip(rows){
  var terms=un.sxTerms||[];
  if(!terms.length||!un.data||!un.data.man)return;
  var byChunk={};
  rows.slice(0,30).forEach(function(r){
    if(r.part===undefined||r.ch===undefined)return;
    var k=r.part+":"+r.ch;(byChunk[k]||(byChunk[k]=[])).push(r);
  });
  Object.keys(byChunk).forEach(function(k){
    var a=k.split(":"),p=parseInt(a[0],10),ch=parseInt(a[1],10);
    var dir=(unPartsList().filter(function(x){return x.n===p})[0]||{}).dir;
    if(!dir)return;
    unGz(dir+"/bodies/"+("00"+ch).slice(-3)+".jsonl.gz").then(function(t){
      var m={};
      t.split("\n").forEach(function(l){if(!l)return;try{var o=JSON.parse(l);m[o.id]=o.text||""}catch(e){}});
      byChunk[k].forEach(function(r){
        var txt=m[r.id];if(!txt)return;
        var el=document.querySelector('.unrow[data-v="'+r.id+'"] .note');
        if(!el||el.parentNode.querySelector('.unsnip'))return;
        var d=document.createElement("div");d.className="note unsnip";d.innerHTML=unSnipMake(txt,terms);
        el.parentNode.insertBefore(d,el.nextSibling);
      });
    }).catch(function(){});
  });
}

function unTocSync(){
  var st=document.getElementById("untoc");if(!st)return;
  var hd=document.querySelector("header");
  if(hd){var hh=Math.round(hd.getBoundingClientRect().height);if(hh>0&&st.style.top!==hh+"px")st.style.top=hh+"px"}
  var hs=[].slice.call(document.querySelectorAll("#v-lib .unh[id]"));
  if(!hs.length)return;
  var top=st.getBoundingClientRect().bottom+64,cur=hs[0];
  hs.forEach(function(h){if(h.getBoundingClientRect().top<=top)cur=h});
  var bs=st.querySelectorAll(".untc"),act=null;
  for(var i=0;i<bs.length;i++){
    var on=bs[i].dataset.v===cur.id;
    if(on!==bs[i].classList.contains("on"))bs[i].classList.toggle("on",on);
    if(on)act=bs[i];
  }
  if(act){
    var r=act.getBoundingClientRect(),sr=st.getBoundingClientRect();
    if(r.left<sr.left)st.scrollLeft-=(sr.left-r.left+10);
    else if(r.right>sr.right)st.scrollLeft+=(r.right-sr.right+10);
  }
}
window.addEventListener("scroll",function(){unTocSync();unProgBar()},{passive:true});

function unTabScan(){
  [].slice.call(document.querySelectorAll(".untab")).forEach(function(b){
    var w=b.querySelector(".untw");if(!w)return;
    var wide=w.scrollWidth>w.clientWidth+1;
    b.classList.toggle("iswide",wide);
    b.classList.toggle("atend",wide&&w.scrollLeft+w.clientWidth>=w.scrollWidth-2);
    if(wide&&!w.__unscan){w.__unscan=1;w.addEventListener("scroll",function(){
      b.classList.toggle("atend",w.scrollLeft+w.clientWidth>=w.scrollWidth-2);
    },{passive:true})}
  });
}
function unFullOpen(gid){
  var src=document.getElementById("untab-"+gid);if(!src)return;
  var tb=src.querySelector("table");if(!tb)return;
  un.fullY=window.scrollY;
  var w=document.createElement("div");w.id="unfull";w.className="unfull";
  var ht=(src.querySelector("h3")||{childNodes:[]}).childNodes[0];var htxt=ht?(ht.textContent||""):"";
  w.innerHTML='<div class="unfbar"><span>'+esc(htxt)+'</span><button type="button" class="ghost" data-un="fullclose">Close</button></div><div class="unfwrap">'+tb.outerHTML+'</div>';
  document.body.appendChild(w);
  document.body.style.overflow="hidden";
  var tr=w.querySelector("tr");if(tr)tr.classList.add("head");
}
function unFullClose(){
  var w=document.getElementById("unfull");
  if(w&&w.parentNode)w.parentNode.removeChild(w);
  document.body.style.overflow="";
  window.scrollTo(0,un.fullY||0);
}

function unFsGet(){var v=parseFloat(unLS("wardlog.un.fs",1));return (isFinite(v)&&v>=0.85&&v<=1.45)?v:1}
function unFsApply(){
  var r=document.querySelector("#v-lib .unread");if(!r)return;
  r.style.zoom=String(unFsGet());
}
function unFsSet(d){
  var v=Math.round((unFsGet()+d)*100)/100;
  v=Math.max(0.85,Math.min(1.45,v));
  unSet("wardlog.un.fs",v);unFsApply();
}
function unProgBar(){
  var b=document.querySelector("#unprog i");if(!b)return;
  var pb=document.getElementById("unprog"),hd=document.querySelector("header");
  if(pb&&hd){var hh=Math.round(hd.getBoundingClientRect().height);if(hh>0)pb.style.top=hh+"px"}
  var h=document.documentElement.scrollHeight-window.innerHeight;
  var p=h>0?Math.min(100,Math.max(0,window.scrollY/h*100)):0;
  b.style.width=p.toFixed(1)+"%";unReadTick();var pc=document.getElementById("unpct");if(pc)pc.textContent=Math.round(p)+"%";
}
function unSibHtml(){
  var nd=unNode(),list=(nd&&nd.topics)||[],i=-1,k;
  for(k=0;k<list.length;k++){if(Number(list[k].id)===Number(un.id)){i=k;break}}
  if(i<0||list.length<2)return "";
  var pv=i>0?list[i-1]:null,nx=i<list.length-1?list[i+1]:null;
  if(!pv&&!nx)return "";
  return '<div class="unsib">'+(pv?'<button type="button" class="ghost" data-un="topic" data-v="'+pv.id+'">&lsaquo; '+esc(pv.title)+'</button>':'')+(nx?'<button type="button" class="ghost" data-un="topic" data-v="'+nx.id+'">'+esc(nx.title)+' &rsaquo;</button>':'')+'</div>';
}

function unUseCounts(){
  var m={},rec=unLS("wardlog.un.recent",[]),fav=unLS("wardlog.un.fav",[]);
  rec.forEach(function(id){var r=un.data&&un.data.byId[id];if(r&&r._p&&r._p[0])m[r._p[0]]=(m[r._p[0]]||0)+1});
  fav.forEach(function(f){var r=un.data&&un.data.byId[f.id];if(r&&r._p&&r._p[0])m[r._p[0]]=(m[r._p[0]]||0)+1});
  return m;
}
function unSortMode(){var v=unLS("wardlog.un.sort","az");return v==="use"?"use":"az"}
function unListSecs(nd){
  var keys=nd.ord.slice(),mode=unSortMode(),cnt=unUseCounts();
  if(mode==="use"){
    keys.sort(function(a,b){var d=(cnt[b]||0)-(cnt[a]||0);return d||a.localeCompare(b)});
  }else{
    keys.sort(function(a,b){return a.localeCompare(b)});
  }
  var h='<div class="unsort"><button type="button" class="ghost'+(mode==="az"?" on":"")+'" data-un="lsort" data-v="az">A-Z</button><button type="button" class="ghost'+(mode==="use"?" on":"")+'" data-un="lsort" data-v="use">Most used</button></div>';
  var letters=[],cur="";
  h+=keys.map(function(k){
    var c=nd.kids[k],L=(k.charAt(0)||"#").toUpperCase(),out="";
    if(L!==cur){cur=L;letters.push(L);out='<div class="unletter" id="unl-'+esc(L)+'">'+esc(L)+'</div>'}
    return out+'<div class="item unrow" data-un="open" data-v="'+esc(k)+'"><div class="dx">'+esc(k)+'</div><div class="note">'+c.cnt+' topic'+(c.cnt===1?"":"s")+'</div></div>';
  }).join("");
  if(letters.length>4){
    h+='<div class="unrail">'+letters.map(function(L){return '<button type="button" data-un="lgo" data-v="unl-'+esc(L)+'">'+esc(L)+'</button>'}).join("")+'</div>';
  }
  return h;
}

function libBlock(b){
  var h=libBlock0(b);
  return String(h).replace(/<(p|li)(\s|>)/g,'<$1 dir="auto"$2');
}
/* ===== end search ===== */
/* ===== UptoNow importer ===== */
function unProg(text,pct){un.imp=un.imp||{};un.imp.text=text;if(pct!==undefined)un.imp.pct=Math.min(100,Math.round(pct));var b=document.querySelector(".unimp");if(b){var sp=b.querySelector(".unbar span"),p=b.querySelector(".hint");if(sp)sp.style.width=(un.imp.pct||0)+"%";if(p)p.textContent=text}}
function unLines(file,onLine,onBytes){
  var stream=file.stream(),done=0;
  var counter=new TransformStream({transform:function(c,ctl){done+=c.byteLength;onBytes(done,file.size);ctl.enqueue(c)}});
  stream=stream.pipeThrough(counter);
  if(/\.gz$/i.test(file.name)){
    if(typeof DecompressionStream==="undefined")return Promise.reject(new Error("This browser cannot open .gz files. Use a newer browser."));
    stream=stream.pipeThrough(new DecompressionStream("gzip"));
  }
  var rd=stream.pipeThrough(new TextDecoderStream()).getReader(),buf="";
  function pump(){
    return rd.read().then(function(r){
      if(r.done){if(buf.trim())return onLine(buf);return}
      buf+=r.value;var parts=buf.split("\n");buf=parts.pop();
      var p=Promise.resolve();
      parts.forEach(function(l){if(l.trim())p=p.then(function(){return onLine(l)})});
      return p.then(pump);
    });
  }
  return pump();
}
function unErrMsg(e){
  var m=String(e&&e.message||""),q=e&&(e.name==="QuotaExceededError"||/quota/i.test(m));
  return q?"There is not enough free space on this phone. The library needs about "+unSizeTxt(unNeedBytes())+" free. Free some space, use Wi-Fi, and try again. Anything already loaded is unchanged."
    :m.indexOf("incomplete:")===0?"The file is incomplete:"+m.slice(11)+" Anything already loaded is unchanged. Pick the full file again."
    :m.indexOf("refused:")===0?m.slice(8)
    :"The file could not be read. "+m+" Anything already loaded is unchanged.";
}
function unImport(files){
  files=[].slice.call(files||[]);if(!files.length)return;
  var split=files.some(function(f){return !/\.gz$/i.test(f.name)&&/manifest|index|topics?|tables?/i.test(f.name)});
  var groups=split?[files]:files.map(function(f){return [f]});
  un.imp={pct:0,text:"Starting..."};un.err="";un.msg="";un.bodies={};un.tabs=null;un.data=un.data;unRender();
  un._multi=groups.length>1;var notes=[],p=Promise.resolve();
  groups.forEach(function(g,gi){p=p.then(function(){return unImportCore(g,gi,groups.length)}).then(function(r){notes.push(r)},function(e){notes.push(unErrMsg(e))})});
  p.then(function(){
    un.imp=null;un.data=null;un.loading=false;un.err="";un.bodies={};un.tabs=null;
    un.msg=notes.join(" ");un.notice=un.msg;unRender();
  });
}
function unImportCore(files,gi,gn){
  var man=null,rows=[],tabs={},ids={},newTop=0,batch=[],total=files.reduce(function(a,f){return a+f.size},0),before=0,T,TB,set,append=false,act=null,known={},n0=0,began=null,stage=null,ix={b:[],n:0,bad:0},ixOn=false,ixK=0,ixTags=[],ixBase="f";
  function flush(){
    if(!batch.length)return Promise.resolve();
    var b=batch;batch=[];
    return unTx(T,"readwrite",function(st){b.forEach(function(t){st.put(t,t.id)})});
  }
  function begin(){
    return unGetKey("meta","active").catch(function(){return null}).then(function(a){
      act=a;var info=a&&a.info,isPart=man&&man.part&&man.parts;
      if(isPart&&info&&info.mode==="parts"&&info.dataset===man.dataset&&info.parts===man.parts){set=a.set;append=true}
      else{
        if(isPart&&!info&&Number(man.part)!==1&&!un._multi)throw new Error("refused:This is part "+man.part+" of "+man.parts+". Import part 1 first, then the rest in any order.");
        if(isPart&&info&&Number(man.part)!==1)throw new Error("refused:Part "+man.part+" does not belong to the library on this phone, so nothing was changed. Import part 1 of this set first to start a new library.");
        set=a&&a.set==="a"?"b":"a";append=false;stage=set;
      }
      T="topics_"+set;TB="tables_"+set;ixBase=(isPart?"p"+man.part:"f");
      if(!append){ixOn=true;return unSxClear(set).then(function(){return unTx(T,"readwrite",function(st){st.clear()})}).then(function(){return unTx(TB,"readwrite",function(st){st.clear()})})}
      return unSxInfo(set).then(function(i){ixOn=!!(i&&i.ok)}).then(function(){return unTx(T,"readonly",function(st){return st.getAllKeys()})}).then(function(ks){ks.forEach(function(k){known[k]=1});n0=ks.length});
    });
  }
  function ensure(){return began||(began=begin())}
  function rec2(o,kind){
    if(kind==="index"){rows.push(o);return}
    if(kind==="table"){(o.topics||[]).forEach(function(p){(tabs[p.topic_id]=tabs[p.topic_id]||[]).push({label:p.label,t:o})});return}
    if(kind==="topic"){if(ids[o.id]===undefined){ids[o.id]=1;if(!known[o.id])newTop++}batch.push(o);var p1=batch.length>=40?flush():undefined;if(ixOn){unSxAdd(ix,o);if(ix.n>=1500){var tg=ixBase+"_"+(ixK++);ixTags.push(tg);var pr=unSxFlush(set,tg,ix);return p1?p1.then(function(){return pr}):pr}}return p1}
  }
  function rec(o,kind){
    kind=o._t||kind;
    if(kind==="manifest"){man=o;return ensure()}
    if(!began)return ensure().then(function(){return rec2(o,kind)});
    return rec2(o,kind);
  }
  var pre=Promise.resolve();
  var p=pre.then(function(){
    var q=Promise.resolve();
    files.forEach(function(f){
      var nm=f.name.toLowerCase(),kind=/manifest/.test(nm)?"manifest":/index/.test(nm)?"index":/table/.test(nm)?"table":/topic/.test(nm)?"topic":"";
      q=q.then(function(){
        if(/\.json$/i.test(f.name)&&kind==="manifest")return f.text().then(function(t){var o;try{o=JSON.parse(t)}catch(x){return}return rec(o,"manifest")});
        return unLines(f,function(l){var o;try{o=JSON.parse(l)}catch(x){return}return rec(o,kind)},function(d,t){unProg((gn>1?"File "+(gi+1)+" of "+gn+": ":"")+"Reading "+f.name+" ... "+Math.round(d/1048576)+" MB",(gi/gn+(before+d)/total/gn)*90)}).then(function(){before+=f.size});
      });
    });
    return q;
  }).then(function(){return ensure()}).then(flush).then(function(){
    var isPart=man&&man.part&&man.parts,miss=[];
    if(!man)miss.push("manifest");
    if(!rows.length)miss.push("index");
    if(!Object.keys(ids).length)miss.push("topics");
    var lost=0;if(!isPart)rows.forEach(function(r){if(!ids[r.id])lost++});
    if(isPart?(!rows.length&&!Object.keys(ids).length):(miss.length||lost))throw new Error("incomplete:"+(miss.length?" missing "+miss.join(", ")+".":"")+(lost?" "+lost+" index rows have no topic text.":""));
    unProg("Checking what was saved...",92);
    return unTx(T,"readonly",function(st){return st.count()}).then(function(n){if(n!==n0+newTop)throw new Error("incomplete: only "+(n-n0)+" of "+newTop+" topics were saved.")});
  }).then(function(){
    unProg("Saving tables...",95);
    var tk=Object.keys(tabs);
    return unTx(TB,"readwrite",function(st){tk.forEach(function(k){
      var key=isNaN(Number(k))?k:Number(k),add=tabs[k];
      if(!append){st.put(add,key);return}
      st.get(key).onsuccess=function(e){var cur=e.target.result||[],have={};cur.forEach(function(x){have[x.t.graphic_id+"|"+x.label]=1});add.forEach(function(x){if(!have[x.t.graphic_id+"|"+x.label])cur.push(x)});st.put(cur,key)};
    })});
  }).then(function(){
    if(!ixOn)return;
    unProg("Building search index...",96);
    var tg=ixBase+"_"+(ixK++);ixTags.push(tg);
    return unSxFlush(set,tg,ix).then(function(){return unSxFinish(set,ixTags,ix.bad)});
  }).then(function(){
    unProg("Finishing...",98);
    var isPart=man&&man.part&&man.parts,dup=false;
    return unTx(T,"readonly",function(st){return st.count()}).then(function(cnt){
      var info={updated:Date.now(),topics:cnt,placements:rows.length};
      for(var k in man)if(!(k in info)&&k!=="part"&&k!=="_t")info[k]=man[k];
      info.ok=true;
      if(isPart){
        var prev=append?(act.info.loaded||[]):[];dup=prev.indexOf(Number(man.part))>-1;
        info.mode="parts";info.parts=Number(man.parts);info.loaded=prev.filter(function(x){return x!==Number(man.part)}).concat([Number(man.part)]).sort(function(a,b){return a-b});
        return unTx("meta","readwrite",function(st){st.put(rows,"ix_"+set+"_"+man.part);st.put({set:set,info:info},"active")}).then(function(){return {info:info,dup:dup}});
      }
      return unTx("meta","readwrite",function(st){st.put(rows,"index_"+set);st.put({set:set,info:info},"active")}).then(function(){return {info:info,dup:false}});
    });
  }).then(function(r){
    if(stage){
      var old=stage==="a"?"b":"a";unSxClear(old);
      unTx("topics_"+old,"readwrite",function(st){st.clear()}).then(function(){return unTx("tables_"+old,"readwrite",function(st){st.clear()})}).then(function(){return unTx("meta","readwrite",function(st){st.getAllKeys().onsuccess=function(e){e.target.result.forEach(function(k){if(typeof k==="string"&&(k==="index_"+old||k.indexOf("ix_"+old+"_")===0))st.delete(k)})}})}).catch(function(){});
    }
    var i=r.info;
    if(i.mode==="parts"){var m=unMissing(i);return (r.dup?"Part "+man.part+" of "+i.parts+" was already loaded; its records were not doubled. ":"Part "+man.part+" of "+i.parts+" loaded. ")+(m.length?"Still missing: "+unMissTxt(m)+".":"All "+i.parts+" parts loaded.")}
    return "Data loaded.";
  });
  return p.catch(function(e){
    if(stage){var st2=stage;unSxClear(st2);unTx("topics_"+st2,"readwrite",function(s){s.clear()}).then(function(){return unTx("tables_"+st2,"readwrite",function(s){s.clear()})}).catch(function(){})}
    throw e;
  });
}
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-un=imp]");if(!t)return;var f=document.getElementById("unfile");if(f)f.click()});
document.addEventListener("change",function(e){if(e.target.id==="unfile"){var fl=e.target.files;unImport(fl)}});
/* ===== end importer ===== */
function lbRecentPush(id){
  try{var ra=JSON.parse(localStorage.getItem("wardlog.lb.recent")||"[]");if(!Array.isArray(ra))ra=[];
    ra=ra.filter(function(x){return x!==id});ra.unshift(id);localStorage.setItem("wardlog.lb.recent",JSON.stringify(ra.slice(0,20)))}catch(e){}
}

/* ===== Rxology library (rxl* names, wardlog.rx.* storage, data from rx/rx.json) ===== */
var rxl={view:"cond",id:null,q:"",data:null,err:null,sec:null,sub:null,secmap:null,links:null,back:null,fctx:null,dxByPost:{},dxPosts:null,sheetDx:null};
function rxlLS(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(x){return d}}
function rxlSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(x){}}
function rxlStars(){var a=rxlLS("wardlog.rx.star",[]);return Array.isArray(a)?a:[]}
function rxlStarred(k){return rxlStars().indexOf(k)>-1}
function rxlStarToggle(k){var a=rxlStars(),i=a.indexOf(k);if(i>-1)a.splice(i,1);else a.unshift(k);rxlSet("wardlog.rx.star",a.slice(0,200));return i<0}
function rxlBase(){try{var b=localStorage.getItem("wardlog.rx.base");if(b)return /\/$/.test(b)?b:b+"/"}catch(x){}return "rx/"}
/* --- adapter: the channel payload -> render model. Lines are the unit. --- */
function rxlAdapt(d){
  if(!d||!d.conditions)return d;
  if(d.conditions[0]&&d.conditions[0].lines)return d;
  var out={meta:d.meta||{},sample:!!(d.meta&&d.meta.sample),conditions:[],drugs:[],index:[],allIdx:[],protocols:[],entries:[]};
  var DX8={"cluster headache":1,"stroke":1,"pulmonary embolism":1,"hypertensive urgency":1,"hypertensive emergency":1,"tension pneumothorax":1,"acute pancreatitis":1,"hyperemesis gravidarum":1};
  var byTitle={},order=[];
  (d.conditions||[]).forEach(function(c){
    var order2=[],by={};
    (c.prescriptions||[]).forEach(function(p){
      var key=(p.line_no!==undefined&&p.line_no!==null)?("L"+(p.post_id||"")+":"+p.line_no):(p.source_line||p.drug_as_written||"line");
      if(!by[key]){by[key]={src:(p.source_line||p.drug_as_written||""),ar:[],st:"ok",forms:[],inferred:"",why:"",n:0,recs:[],lead:(p.drug_as_written||""),names:[]};order2.push(key)}
      var g=by[key];g.n++;if(p.id)g.recs.push(p.id);
      if(p.drug_as_written&&g.names.indexOf(p.drug_as_written)<0)g.names.push(p.drug_as_written);
      if(p.direction_ar&&g.ar.indexOf(p.direction_ar)<0)g.ar.push(p.direction_ar);
      if(p.form&&g.forms.indexOf(p.form)<0)g.forms.push(p.form);
      if(p.status==="queued"){g.st="queued";if(p.status_reason)g.why=p.status_reason}
      else if(p.status==="inferred-form"&&g.st!=="queued"){g.st="inferred";g.inferred=p.form||""}
    });
    var e={id:String(c.post_id),name:c.title||"",link:(c.app_mapping==="mapped")?"dx":"",dx:(c.app_diagnoses||[]).map(function(a){return {k:a.key,n:a.app_name||"",m:a.match||""}}),clinical:true,
      instr:(c.post_instructions||[]).slice(0),notes:c.post_notes||"",verb:c.post_text_verbatim||"",
      unparsed:!!c.post_notes_have_drugs_or_doses_unparsed,proto:null,
      lines:order2.map(function(k){return by[k]}),blocks:[]};
    e.blocks.push({kind:"cond",id:String(c.post_id)});
    byTitle[rxlNorm(e.name)]=e;order.push(e);
  });
  ((d.unstructured_posts||{}).protocol_posts||[]).forEach(function(x){
    var nm=x.title||"",k=rxlNorm(nm),p={id:String(x.post_id),title:nm,verb:x.post_text_verbatim||""};
    out.protocols.push(p);
    var hit=byTitle[k];
    if(hit){hit.blocks.push({kind:"proto",id:p.id,title:nm,verb:p.verb});hit.blocks.sort(function(a,b){return Number(a.id)-Number(b.id)})}
    else{
      var e={id:String(x.post_id),name:nm,link:DX8[k]?"dx":"",dx:[],clinical:false,instr:[],notes:"",verb:"",unparsed:false,proto:null,
        lines:[],blocks:[{kind:"proto",id:p.id,title:nm,verb:p.verb}]};
      byTitle[k]=e;order.push(e);
    }
  });
  out.conditions=order;
  out.entries=order;
  ((d.drugs)||[]).forEach(function(g){
    out.drugs.push({id:String(g.post_id),g:g.drug_as_written||"",
      brands:(g.forms||[]).map(function(f){return {f:f.form||"",n:(f.brands||[]).map(function(b){return b.as_written||""})}}),
      dose:g.post_text_verbatim||"",note:g.note||"",st:g.status==="queued"?"queued":"ok"});
  });
  var u=d.unstructured_posts||{};
  out.index=(u.class_and_index_lists||[]).map(function(x){return {id:String(x.post_id),title:x.title||"",verb:x.post_text_verbatim||""}});
  out.allIdx=(u.class_and_index_lists||[]).map(function(x){return {id:String(x.post_id),title:x.title||"",verb:x.post_text_verbatim||""}});
  out.protocols=(u.protocol_posts||[]).map(function(x){return {id:String(x.post_id),title:x.title||"",verb:x.post_text_verbatim||""}});
  return out;
}
function rxlSecMap(sc){
  var m={secs:[],posts:{}};
  if(!sc)return m;
  (sc.sections||[]).forEach(function(s){
    var lab=String(s.label_in_header_post||s.section||"").replace(/:+$/,"").trim();
    m.secs.push({label:lab,count:s.count,subs:(s.sub_sections||[]).slice(0)});
  });
  (sc.posts||[]).forEach(function(p){m.posts[p.post_id]={sec:p.section,sub:p.sub_section||"",also:(p.also_listed_in_index_of||[]),type:p.post_type,title:p.title}});
  return m;
}
function rxlSecOf(id){
  var p=rxl.secmap&&rxl.secmap.posts[id];
  if(!p)return "";
  var hit=(rxl.secmap.secs||[]).filter(function(s){return s.label===String(p.sec||"").replace(/:+$/,"").trim()})[0];
  return hit?hit.label:String(p.sec||"");
}
function rxlSubOf(id){var p=rxl.secmap&&rxl.secmap.posts[id];return p?(p.sub||""):""}
function rxlPrepLinks(){
  var out=[];((rxl.secmap&&rxl.secmap.posts)||{});
  Object.keys((rxl.secmap&&rxl.secmap.posts)||{}).forEach(function(k){
    var p=rxl.secmap.posts[k];
    if(p.type==="index_or_class_list"&&p.also&&p.also.indexOf("DRUGS")>-1)out.push({id:k,title:p.title,sec:p.sec});
  });
  return out;
}
function rxlLinkMap(lk){
  var m={};if(!lk)return m;
  var rows=lk.links||(lk.rows||[]);
  (rows||[]).forEach(function(r){if(r&&r.record_id)m[r.record_id]=r});
  return m;
}
function rxlDxRes(k){
  try{
    if(typeof DXM!=="undefined"&&DXM[k]&&((DXM[k][0]||[]).length||(DXM[k][1]||[]).length))return k;
    var slug=String(k||"").replace(/^cq\d+_/,"");
    if(typeof DXM!=="undefined"&&DXM[slug]&&((DXM[slug][0]||[]).length||(DXM[slug][1]||[]).length))return slug;
    if(typeof DXK!=="undefined"&&DXK[slug]){
      var c=DXK[slug]||[];
      for(var i=0;i<c.length;i++){var kk=c[i][0];if(DXM[kk]&&((DXM[kk][0]||[]).length||(DXM[kk][1]||[]).length))return kk}
    }
  }catch(x){}
  return "";
}
function rxlApplyDx(pd){
  rxl.dxByPost={};
  if(!pd||!rxl.data)return;
  function rows(x){
    var o=[];((x&&x.app_keys)||[]).forEach(function(k,i){
      var m=(x.match_level==="same_as_post_402")?"exact":(x.match_level||"");
      o.push({k:k,n:(x.app_names||[])[i]||"",m:m});
    });
    return o;
  }
  ((pd.protocol_posts)||[]).forEach(function(x){
    rxl.dxByPost[String(x.post_id)]={rows:rows(x),clinical:!!x.clinical_topic};
  });
  ((pd.part_a_unmatched_review)||[]).forEach(function(x){
    if(!((x.app_keys||[]).length))return;
    var cur=rxl.dxByPost[String(x.post_id)]||{rows:[],clinical:true};
    cur.rows=cur.rows.concat(rows(x));rxl.dxByPost[String(x.post_id)]=cur;
  });
  (rxl.data.conditions||[]).forEach(function(e){
    var hit=rxl.dxByPost[e.id],own=(e.dx||[]).slice(0);
    if(hit){
      if(hit.clinical)e.clinical=true;
      hit.rows.forEach(function(d){if(!own.some(function(o){return o.k===d.k}))own.push(d)});
    }
    e.dx=own;
    if(own.length)e.link="dx";
  });
}
function rxlDxRow(e){
  var own=(e&&e.dx)||[];
  if(!own.length)return "";
  var h='<div class="rxldx"><span class="rxldxl">Diagnosis</span>';
  own.forEach(function(d){
    var lab=d.n||d.k,t=rxlDxRes(d.k),tag=(d.m&&d.m!=="exact")?'<span class="rxldxm">'+esc(d.m)+"</span>":"";
    h+=t?('<button type="button" class="rxldxb" data-rxl="dx" data-v="'+esc(t)+'" data-n="'+esc(lab)+'">'+esc(lab)+tag+"</button>"):('<span class="rxldxn">'+esc(lab)+tag+"</span>");
  });
  return h+"</div>";
}
function rxlFormTop(pid){
  var f=rxl.fctx;if(!f||String(f.pid)!==String(pid))return "";
  return '<div class="card rxlftop"><span class="rxlfl">Form in this line</span><span class="rxlfb">'+esc(f.form||"not stated")+"</span></div>";
}
function rxlPostKind(pid){
  var k=String(pid);
  if(((rxl.data&&rxl.data.allIdx)||[]).some(function(x){return x.id===k}))return "ir";
  if(((rxl.data&&rxl.data.protocols)||[]).some(function(x){return x.id===k}))return "pr";
  return "";
}
function rxlDxId(k){return String(k||"").replace(/^cq\d+_/,"")}
function rxlDxPosts(dxid){
  if(!rxl.data)return [];
  if(!rxl.dxPosts){
    rxl.dxPosts={};
    (rxl.data.conditions||[]).forEach(function(e){
      var seen={};
      ((e.dx)||[]).forEach(function(d){
        var k=rxlDxId(d.k);if(!k||seen[k])return;seen[k]=1;
        (rxl.dxPosts[k]=rxl.dxPosts[k]||[]).push(e);
      });
    });
  }
  return rxl.dxPosts[dxid]||[];
}
function rxlSheetAdd(dxid,name){
  var sh=document.getElementById("rxsheet");if(!sh)return;
  rxl.sheetDx={dxid:dxid,name:name};
  if(!rxl.data){rxlLoad(function(){rxlSheetAdd(dxid,name)});return}
  var list=rxlDxPosts(dxid);
  if(!list.length)return;
  var h='<div class="lbl" style="margin-top:12px">Rxology</div>';
  list.forEach(function(e){
    h+='<div class="rxent rxlsrc"><b>'+esc(e.name)+"</b>";
    if((e.lines||[]).length)h+=e.lines.map(rxlLine).join("");
    ((e.blocks)||[]).forEach(function(b){
      if(b.kind!=="proto"||!b.verb)return;
      h+=rxlBlockHtml(b.verb,b.id,null,"rxlverb rxlsrcp");
    });
    h+="</div>";
  });
  var d=document.createElement("div");d.className="rxlwrap";d.innerHTML=h;sh.appendChild(d);
}
function rxlWrapRx(){
  if(typeof rxOpen!=="function"||rxOpen.__rxl)return;
  var orig=rxOpen;
  rxOpen=function(dxid,name,crit){
    orig(dxid,name,crit);
    try{rxlSheetAdd(dxid,name)}catch(x){}
  };
  rxOpen.__rxl=1;
}
function rxlSegs(line){
  var spans=[];
  ((line&&line.recs)||[]).forEach(function(rid){
    var L=rxl.links&&rxl.links[rid];
    if(!L||!L.span||L.span.source_field!=="source_line")return;
    var tg=rxlTgOf(L);if(!tg)return;
    spans.push({s:L.span.start,e:L.span.end,tg:tg});
  });
  spans.sort(function(a,b){return a.s-b.s||((a.tg.length===1?0:1)-(b.tg.length===1?0:1))||(b.e-b.s)-(a.e-a.s)});
  var src=line.src,out=[],pos=0;
  spans.forEach(function(sp){
    if(sp.s<pos||sp.e<=sp.s||sp.e>src.length)return;
    if(sp.s>pos)out.push({t:src.slice(pos,sp.s)});
    if(sp.tg.length>1)out.push({t:src.slice(sp.s,sp.e),pick:1,tg:sp.tg});
    else{
      var t0=sp.tg[0],pid=String(t0.target_post_id||t0.drug_post_id||"");
      if(!pid){out.push({t:src.slice(sp.s,sp.e)})}
      else out.push({t:src.slice(sp.s,sp.e),pid:pid,tt:t0.target_type||"monograph",rc:t0.route_check||""});
    }
    pos=sp.e;
  });
  if(pos<src.length)out.push({t:src.slice(pos)});
  return out.length?out:[{t:src}];
}
function rxlWrapRxBtn(){
  if(typeof cpRxBtn!=="function"||cpRxBtn.__rxl)return;
  var orig=cpRxBtn;
  cpRxBtn=function(dxid,name,crit){
    var h=orig(dxid,name,crit);
    if(h)return h;
    var has=false;
    try{
      if(!rxl.data){rxlLoad(function(){try{cpSig.ddx=""}catch(x){};try{if(typeof cpDdxRender==="function")cpDdxRender()}catch(x){};try{if(typeof cpRender==="function")cpRender()}catch(x){};try{if(typeof renderCase==="function")renderCase()}catch(x){}});return ""}
      has=rxlDxPosts(rxlDxId(dxid)).length>0;
    }catch(x){}
    if(!has)return h;
    return '<button type="button" class="btn s mini cpread" data-rx="'+esc(dxid)+'" data-rxname="'+esc(name||"")+'"'+(crit?' data-rxcrit="1"':'')+'><i class=ca></i> Rx</button>';
  };
  cpRxBtn.__rxl=1;
}
rxlWrapRx();
rxlWrapRxBtn();
function rxlLoad(cb){
  if(rxl.data){if(cb)cb();return}
  if(rxl.busy){if(cb)(rxl.wq=rxl.wq||[]).push(cb);return}
  rxl.busy=1;
  var cached=rxlLS("wardlog.rx.cache",null);
  if(cached&&cached.conditions){rxl.data=rxlAdapt(cached);rxl.busy=0;if(cb)cb();rxlFetch(false);return}
  rxlFetch(true,cb);
}
function rxlSettle(){
  rxl.busy=0;var q=rxl.wq||[];rxl.wq=[];
  q.forEach(function(f){try{f()}catch(e){}});
}
function rxlFetch(first,cb){
  rxl.err=null;
  var lp=fetch(rxlBase()+"drug_links.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).catch(function(){return null});
  var sp=fetch(rxlBase()+"sections.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).catch(function(){return null});
  var pp=fetch(rxlBase()+"protocol_dx.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).catch(function(){return null});
  Promise.all([fetch(rxlBase()+"rx.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json()}),lp,sp,pp]).then(function(res){
    var d=res[0],lk=res[1],sc=res[2];
    rxl.secmap=rxlSecMap(sc);
    if(!d||!d.conditions)throw new Error("shape");
    rxl.links=rxlLinkMap(lk);
    d=rxlAdapt(d);rxl.data=d;rxlApplyDx(res[3]);
    rxlSettle();
    if(!first&&unActive()==="rx"&&rxl.view!=="cr"&&rxl.view!=="dr")rxlRender();
    if(first&&cb)cb();
  }).catch(function(){rxl.err="load";rxlSettle();if(first&&cb)cb();else if(unActive()==="rx")rxlRender()});
}
function rxlAll(){return (rxl.data&&rxl.data.conditions)||[]}
function rxlDrugs(){return ((rxl.data&&rxl.data.drugs)||[]).filter(function(d){return d.st!=="queued"})}
function rxlUnv(c){return ((c&&c.lines)||[]).filter(function(l){return l.st==="queued"}).length}
function rxlBrands(d){var n=0;((d&&d.brands)||[]).forEach(function(b){n+=(b.n||[]).length});return n}
function rxlNorm(t){return String(t||"").replace(/\s+/g," ").trim().toLowerCase()}
function rxlCond(id){return rxlAll().filter(function(c){return c.id===id})[0]||null}
function rxlDrug(id){return ((rxl.data&&rxl.data.drugs)||[]).filter(function(d){return d.id===id})[0]||null}
function rxlUnvTotal(){var n=0;rxlAll().forEach(function(c){n+=rxlUnv(c)});return n}
function rxlHasQ(){return !!String(rxl.q==null?"":rxl.q).trim()}
function rxlSearch(q){
  var n=rxlNorm(q),out=[];if(!n||!rxl.data)return out;
  rxlAll().forEach(function(c){
    var nm=rxlNorm(c.name),hay=nm+" "+c.lines.map(function(l){return rxlNorm(l.src)}).join(" ");
    if(hay.indexOf(n)<0)return;
    out.push({k:"c:"+c.id,score:nm.indexOf(n)===0?4:(nm.indexOf(n)>0?3:1),title:c.name,sub:"Condition &middot; "+c.lines.length+" lines &middot; "+esc(rxlSecOf(c.id))});
  });
  ((rxl.data.drugs)||[]).forEach(function(d){
    if(d.st==="queued")return;
    var br="";((d.brands)||[]).forEach(function(b){br+=" "+(b.n||[]).join(" ")});
    var nm=rxlNorm(d.g),hay=nm+" "+rxlNorm(br);
    if(hay.indexOf(n)<0)return;
    out.push({k:"d:"+d.id,score:nm.indexOf(n)===0?4:(nm.indexOf(n)>0?3:2),title:d.g,sub:"Drug &middot; "+rxlBrands(d)+" brands &middot; "+esc(rxlSecOf(d.id))});
  });
  out.sort(function(a,b){return b.score-a.score});
  return out;
}
function rxlBackBtn(){
  return '<button type="button" class="rxlback" data-rxl="back" aria-label="Back">&lsaquo; Back</button>';
}
function rxlCrumb(trail){
  var h='<div class="uncrumb"><button type="button" class="unc" data-rxl="home">Rxology</button>';
  trail.forEach(function(t){h+=' &rsaquo; '+(t.v?'<button type="button" class="unc" data-rxl="back">'+esc(t.t)+'</button>':esc(t.t))});
  return h+"</div>";
}
function rxlStarBtn(k){
  var on=rxlStarred(k);
  return '<button type="button" class="rxlstar'+(on?" on":"")+'" data-rxl="star" data-v="'+esc(k)+'" aria-pressed="'+(on?"true":"false")+'" aria-label="'+(on?"Unstar":"Star")+'">'+(on?"\u2605":"\u2606")+'</button>';
}
function rxlLine(l){
  var chip="";
  if(l.st==="queued")chip='';
  else if(l.st==="inferred")chip='<span class="rxlchip rxlchipn">dose form'+(l.inferred?": "+esc(l.inferred):"")+"</span>";
  var srcHtml=rxlSegs(l).map(function(sg){
    if(sg.pick)return '<button type="button" class="rxldrug" data-rxl="pick" data-v="'+esc(rxlTgAttr(sg.tg))+'" data-ttl="'+esc(rxlTgTitles(sg.tg))+'" data-f="'+esc(((l.forms||[])[0])||"")+'">'+esc(sg.t)+"</button>";
    return sg.pid?'<button type="button" class="rxldrug" data-rxl="drug" data-v="'+esc(sg.pid)+'" data-tt="'+esc(sg.tt)+'" data-rc="'+esc(sg.rc)+'" data-f="'+esc(((l.forms||[])[0])||"")+'">'+esc(sg.t)+"</button>":esc(sg.t);
  }).join("");
  var h='<div class="card rxlline"><div class="rxlsrc" dir="auto">'+srcHtml+"</div>";
  l.ar.forEach(function(a){h+='<div class="rxlar" dir="rtl" lang="ar">'+esc(a)+"</div>"});
  if(chip)h+='<div class="rxlm">'+chip+"</div>";
  return h+"</div>";
}
function rxlTgOf(L){
  if(!L)return null;
  var st=L.link_status;
  if(st!=="linked"&&st!=="ambiguous")return null;
  var tg=L.targets||[];
  return tg.length?tg:null;
}
function rxlSweepSpans(pid){
  if(!rxl.swp){
    rxl.swp={};
    Object.keys(rxl.links||{}).forEach(function(k){
      var L=rxl.links[k],sp=L&&L.span;
      if(!sp||sp.source_field!=="post_text")return;
      var tg=rxlTgOf(L);if(!tg)return;
      var s=sp.offset_in_post,e=s+String(sp.text||"").length;
      var a=rxl.swp[String(L.post_id)]=rxl.swp[String(L.post_id)]||[];
      a.push({s:s,e:e,tg:tg});
    });
    Object.keys(rxl.swp).forEach(function(k){rxl.swp[k].sort(function(a,b){return a.s-b.s||(b.e-b.s)-(a.e-a.s)})});
  }
  return rxl.swp[String(pid)]||[];
}
function rxlLineSpans(e,txt){
  var cur=0,out=[];
  ((e&&e.lines)||[]).forEach(function(l){
    if(!l.src)return;
    var at=txt.indexOf(l.src,cur);if(at<0)return;cur=at+1;
    (l.recs||[]).forEach(function(rid){
      var L=rxl.links&&rxl.links[rid],sp=L&&L.span;
      if(!sp||sp.source_field!=="source_line")return;
      var tg=rxlTgOf(L);if(!tg)return;
      out.push({s:at+sp.start,e:at+sp.end,tg:tg});
    });
  });
  return out;
}
function rxlSpansFor(txt,pid,e){
  var all=rxlLineSpans(e,txt).concat(rxlSweepSpans(pid));
  all.sort(function(a,b){return a.s-b.s||((a.tg.length===1?0:1)-(b.tg.length===1?0:1))||(b.e-b.s)-(a.e-a.s)});
  var out=[],end=-1;
  all.forEach(function(x){
    if(x.s<0||x.e<=x.s||x.e>txt.length)return;
    if(!txt.slice(x.s,x.e).trim())return;
    if(x.s<end)return;
    out.push(x);end=x.e;
  });
  return out;
}
function rxlTgAttr(tg){return tg.map(function(t){return String(t.target_post_id||t.drug_post_id||"")+":"+(t.target_type||"monograph")+":"+(t.route_check||"")}).join("|")}
function rxlTgTitles(tg){return tg.map(function(t){return encodeURIComponent(String(t.target_title||""))}).join("|")}
function rxlSpanBtn(txt,x,form){
  var t=txt.slice(x.s,x.e);
  if(x.tg.length>1)
    return '<button type="button" class="rxldrug" data-rxl="pick" data-v="'+esc(rxlTgAttr(x.tg))+'" data-ttl="'+esc(rxlTgTitles(x.tg))+'" data-f="'+esc(form||"")+'">'+esc(t)+"</button>";
  var t0=x.tg[0],pid=String(t0.target_post_id||t0.drug_post_id||"");
  if(!pid)return esc(t);
  return '<button type="button" class="rxldrug" data-rxl="drug" data-v="'+esc(pid)+'" data-tt="'+esc(t0.target_type||"monograph")+'" data-rc="'+esc(t0.route_check||"")+'" data-f="'+esc(form||"")+'">'+esc(t)+"</button>";
}
function rxlBlockHtml(txt,pid,e,cls){
  txt=txt||"";
  var t0=txt,dropped=0;
  if(e&&e.name){
    var lines=txt.split("\n"),k=-1;
    for(var q=0;q<lines.length;q++){if(lines[q].trim()){k=q;break}}
    if(k>=0&&rxlNorm(lines[k])===rxlNorm(e.name)){
      var keep=lines.slice(k+1);
      if(keep.length&&!keep[0].trim())keep=keep.slice(1);
      var nt=keep.join("\n");
      dropped=t0.length-nt.length;txt=nt;
    }
  }
  var form="";
  if(e&&(e.lines||[]).length&&((e.lines[0].forms||[])[0]))form=e.lines[0].forms[0];
  var sp=rxlSpansFor(t0,pid,e).map(function(x){return {s:x.s-dropped,e:x.e-dropped,tg:x.tg}}).filter(function(x){return x.s>=0&&x.e>x.s&&x.e<=txt.length});
  var out=[],pos=0;
  sp.forEach(function(x){
    if(x.s<pos)return;
    if(x.s>pos)out.push(esc(txt.slice(pos,x.s)));
    out.push(rxlSpanBtn(txt,x,form));
    pos=x.e;
  });
  if(pos<txt.length)out.push(esc(txt.slice(pos)));
  return '<div class="'+(cls||"rxlverb rxlpost")+'">'+out.join("")+"</div>";
}
function rxlPostBody(e){return rxlBlockHtml((e&&e.verb)||"",e&&e.id,e,"rxlverb rxlpost")}
function rxlPickSub(pid,tt){
  var bits=[],sec=rxlSecOf(pid),sub=rxlSubOf(pid);
  if(sub)bits.push(sub);else if(sec)bits.push(sec);
  if(tt==="list"){bits.push("List post");return bits.join(" \u00b7 ")}
  var d=rxlDrug(pid);
  if(d){
    var names=[];
    ((d.brands)||[]).forEach(function(b){((b.n)||[]).forEach(function(n){if(names.length<3&&names.indexOf(n)<0)names.push(n)})});
    if(names.length)bits.push(names.join(", "));
    bits.push(rxlBrands(d)+" brands");
  }
  return bits.join(" \u00b7 ");
}
function rxlPickClose(){var el=document.getElementById("rxlpick");if(el&&el.parentNode)el.parentNode.removeChild(el)}
function rxlPickOpen(v,ttl,form){
  rxlPickClose();
  var parts=String(v||"").split("|"),titles=String(ttl||"").split("|");
  var head=decodeURIComponent(titles[0]||"")||"Which page";
  var h='<div class="rxlpk" id="rxlpick"><div class="rxlpkbox" role="dialog" aria-modal="true" aria-label="'+esc(head)+'"><div class="rxlpkrow"><b>'+esc(head)+'</b><span class="sp"></span><button type="button" class="rxlpkx" data-rxl="pickx" aria-label="Close">&times;</button></div><p class="hint">This name has more than one page. Pick the one you want.</p>';
  parts.forEach(function(p,i){
    var f=String(p).split(":"),pid=f[0],tt=f[1]||"monograph",rc=f[2]||"";
    var t=decodeURIComponent(titles[i]||"");
    var sub=rxlPickSub(pid,tt);
    h+='<button type="button" class="item rxlrow rxlpkbtn" data-rxl="drug" data-v="'+esc(pid)+'" data-tt="'+esc(tt)+'" data-rc="'+esc(rc)+'" data-f="'+esc(form||"")+'"><div class="dx">'+esc(t)+'</div>'+(sub?'<div class="note">'+esc(sub)+"</div>":"")+"</button>";
  });
  h+="</div></div>";
  var d=document.createElement("div");d.innerHTML=h;document.body.appendChild(d.firstChild);
}
function rxlCondHtml(c){
  var h=rxlBackBtn()+rxlCrumb([{t:"Conditions",v:"cond"},{t:c.name}]);
  h+='<div class="card rxlchead"><div class="row"><h1 class="rxlh1">'+esc(c.name)+"</h1><span class=\"sp\"></span>"+rxlStarBtn("c:"+c.id)+"</div>"+rxlDxRow(c)+"</div>";
  var body=(c.verb?rxlPostBody(c):"");
  ((c.blocks)||[]).forEach(function(b){
    if(b.kind!=="proto"||!b.verb)return;
    body+=rxlBlockHtml(b.verb,b.id,null,"rxlverb rxlpost rxlp2");
  });
  h+='<div class="card">'+body+"</div>";
  return h+rxlNote();
}
function rxlDrugHtml(d){
  var trail=[];
  if(rxl.back&&rxl.back.view==="cr"){var bc=rxlCond(rxl.back.id);trail.push({t:bc?bc.name:"Condition",v:"line"})}
  else trail.push({t:"Drugs",v:"drug"});
  trail.push({t:d.g});
  var h=rxlBackBtn()+rxlCrumb(trail)+'<div class="card rxlchead"><div class="row"><h1 class="rxlh1">'+esc(d.g)+"</h1><span class=\"sp\"></span>"+rxlStarBtn("d:"+d.id)+"</div>";
  h+='<p class="hint">'+rxlBrands(d)+" brands &middot; "+(d.brands||[]).length+" forms</p></div>"+rxlFormTop(d.id);
  h+='<div class="card"><h2>Brands by form</h2>'+(d.brands||[]).map(function(b){
    return '<div class="rxlform">'+esc(b.f||"")+'</div><div class="rxlbrands">'+esc((b.n||[]).join(" · "))+"</div>";
  }).join("")+"</div>";
  if(d.dose)h+='<details class="card rxldet" open><summary>Dose text</summary>'+rxlBlockHtml(d.dose,d.id,null,"rxlverb")+"</details>";
  if(d.note)h+='<div class="card"><h2>Note</h2><div class="rxlverb">'+esc(d.note)+"</div></div>";
  return h+rxlNote();
}
function rxlNote(){
  if(!rxl.data||!rxl.data.sample)return "";
  return '<p class="rxlxsample">Dose details are not available for this page.</p>';
}
function rxlRow(it){
  return '<button type="button" class="item rxlrow" data-rxl="open" data-v="'+esc(it.k)+'"><div class="dx">'+esc(it.title)+'</div><div class="note">'+it.sub+"</div></button>";
}
function rxlMatchSecs(){
  var out={},tot=0;
  rxlSearch(String(rxl.q||"")).forEach(function(it){
    var s=rxlSecOf(it.k.split(":")[1]);if(!s)return;
    out[s]=(out[s]||0)+1;tot++;
  });
  out.__all=tot;return out;
}
function rxlResults(){
  if(!rxlHasQ())return "";
  var r=rxlSearch(String(rxl.q)).filter(function(it){
    var id=it.k.split(":")[1];
    if(rxl.sec&&rxlSecOf(id)!==rxl.sec)return false;
    if(rxl.sub&&it.k.charAt(0)==="d"&&rxlSubOf(id)!==rxl.sub)return false;
    return true;
  });
  if(!r.length)return '<div class="card"><p class="hint">Nothing in Rxology matches "'+esc(rxl.q)+'"'+(rxl.sec?" in "+esc(rxl.sec):"")+".</p></div>";
  return '<div class="card rxlres"><h2>Results <span class="rxlcount">'+r.length+"</span></h2>"+r.slice(0,40).map(rxlRow).join("")+"</div>";
}
function rxlViewCounts(){
  var out={},tot=0;
  if(rxl.view==="drug"){rxlDrugs().forEach(function(d){var s=rxlSecOf(d.id);if(s){out[s]=(out[s]||0)+1;tot++}})}
  else if(rxl.view==="proto"){((rxl.data&&rxl.data.protocols)||[]).forEach(function(p){var s=rxlSecOf(p.id);if(s){out[s]=(out[s]||0)+1;tot++}})}
  else{rxlAll().forEach(function(c){var s=rxlSecOf(c.id);if(s){out[s]=(out[s]||0)+1;tot++}})}
  out.__all=tot;return out;
}
function rxlChips(){
  var n=rxlHasQ()?rxlMatchSecs():rxlViewCounts();
  if(rxl.sec&&!n[rxl.sec])rxl.sec=null;
  var h='<div class="rxlchips" role="tablist">';
  function c(v,l,k){var on=(rxl.sec||"")===v;return '<button type="button" role="tab" aria-selected="'+(on?"true":"false")+'" class="rxlchip2'+(on?" on":"")+'" data-rxl="sec" data-v="'+esc(v)+'">'+esc(l)+' <span class="rxlnum">'+k+"</span></button>"}
  h+=c("","All",n.__all||0);
  ((rxl.secmap&&rxl.secmap.secs)||[]).forEach(function(s){var k=n[s.label]||0;if(!k)return;h+=c(s.label,s.label,k)});
  return h+"</div>";
}
function rxlSubChips(){
  var want=rxl.sec||"DRUGS";
  var sec=(rxl.secmap&&rxl.secmap.secs||[]).filter(function(s){return s.label===want})[0];
  if(!sec||!sec.subs||!sec.subs.length)return "";
  var h='<div class="rxlchips rxlsubs" role="tablist">';
  function c(v,l){var on=(rxl.sub||"")===v;return '<button type="button" role="tab" aria-selected="'+(on?"true":"false")+'" class="rxlchip2'+(on?" on":"")+'" data-rxl="sub" data-v="'+esc(v)+'">'+esc(l)+"</button>"}
  h+=c("","All classes");
  sec.subs.forEach(function(x){h+=c(x,x)});
  return h+"</div>";
}
function rxlSeg(){
  function b(v,l){var on=(rxl.view===v)||(v==="cond"&&rxl.view!=="drug"&&rxl.view!=="proto");return '<button type="button" role="tab" aria-selected="'+(on?"true":"false")+'" tabindex="'+(on?"0":"-1")+'" class="'+(on?"on":"")+'" data-rxl="go" data-v="'+v+'">'+l+'</button>'}
  return '<div class="seg rxlseg" role="tablist">'+b("cond","By condition")+b("drug","By drug")+"</div>";
}
function rxlSearchBox(){
  var lines=0;rxlAll().forEach(function(c){lines+=c.lines.length});
  return '<div class="card rxlsearch"><input id="rxlq" type="search" dir="auto" autocomplete="off" placeholder="Search conditions and drugs" value="'+esc(rxl.q)+'"><p class="hint">'+rxlAll().length+" topics &middot; "+lines+" lines &middot; "+rxlDrugs().length+" monographs</p></div>";
}
function rxlCondNames(c){
  var names=[];
  (c.lines||[]).forEach(function(l){(l.names&&l.names.length?l.names:[l.lead]).forEach(function(n){if(n&&names.indexOf(n)<0)names.push(n)})});
  if(!names.length)return "";
  var show=names.slice(0,3),rest=names.length-show.length;
  return '<div class="rxlnames">'+show.map(function(n){return '<span class="rxlname">'+esc(n)+"</span>"}).join("")+(rest>0?'<span class="rxlmore">+'+rest+" more</span>":"")+"</div>";
}
function rxlCondRows(){
  return (rxl.data.conditions||[]).filter(function(c){return !rxl.sec||rxlSecOf(c.id)===rxl.sec}).map(function(c){
    var tail=(c.lines.length?c.lines.length+" lines":"Protocol")+((c.link!=="dx"&&c.clinical!==false)?" &middot; no diagnosis link":"")+(rxl.sec?"":" &middot; "+esc(rxlSecOf(c.id)));
    return '<button type="button" class="item rxlrow" data-rxl="open" data-v="c:'+esc(c.id)+'"><div class="dx">'+esc(c.name)+'</div>'+rxlCondNames(c)+'<div class="note rxlmeta">'+tail+"</div></button>";
  }).join("");
}
function rxlDrugRows(){
  var list=rxlDrugs().filter(function(d){return !rxl.sec||rxlSecOf(d.id)===rxl.sec}).filter(function(d){return !rxl.sub||rxlSubOf(d.id)===rxl.sub});
  if(rxl.sec&&rxl.sub)return list.map(rxlDrugRow).join("");
  var seen={},h="";
  list.forEach(function(d){
    var sub=rxlSubOf(d.id)||"";
    if(sub&&!seen[sub]){seen[sub]=1;h+='<div class="rxlclass">'+esc(sub)+"</div>"}
    h+=rxlDrugRow(d);
  });
  return h;
}
function rxlDrugRow(d){
    return '<button type="button" class="item rxlrow" data-rxl="open" data-v="d:'+esc(d.id)+'"><div class="dx">'+esc(d.g)+'</div><div class="note">'+rxlBrands(d)+" brands &middot; "+(d.brands||[]).length+" forms</div></button>";
}
function rxlProtos(){return (rxl.data&&rxl.data.protocols)||[]}
function rxlProtoRows(){
  return rxlProtos().filter(function(p){return !rxl.sec||rxlSecOf(p.id)===rxl.sec}).map(function(p){
    return '<button type="button" class="item rxlrow" data-rxl="openp" data-v="'+esc(p.id)+'"><div class="dx">'+esc(p.title)+'</div><div class="note">'+esc(rxlSecOf(p.id))+"</div></button>";
  }).join("");
}
function rxlProtoHtml(p){
  return rxlBackBtn()+rxlCrumb([{t:"Protocols",v:"proto"},{t:p.title}])+'<div class="card rxlchead"><h1 class="rxlh1">'+esc(p.title)+"</h1></div>"+rxlFormTop(p.id)+
    '<div class="card"><h2>Full text</h2>'+rxlBlockHtml(p.verb,p.id,null,"rxlverb")+"</div>"+rxlNote();
}
function rxlStarRows(){
  var list=rxlStars().map(function(k){
    var p=k.split(":"),it=p[0]==="c"?rxlCond(p[1]):rxlDrug(p[1]);
    if(!it)return null;
    return {k:k,title:p[0]==="c"?it.name:it.g,sub:(p[0]==="c"?"Condition &middot; "+it.lines.length+" lines":"Drug &middot; "+rxlBrands(it)+" brands")};
  }).filter(Boolean);
  return list.length?'<div class="card"><h2>Starred</h2>'+list.map(rxlRow).join("")+"</div>":"";
}
function rxlHome(){
  var kind=rxl.view==="drug"?"drug":(rxl.view==="proto"?"proto":"cond");
  var h='<div id="rxlchips">'+rxlChips()+'</div>'+rxlSeg()+(rxl.view==="drug"&&(!rxl.sec||rxl.sec==="DRUGS")?rxlSubChips():"")+rxlSearchBox();
  h+='<div id="rxlres">'+(rxlHasQ()?rxlResults():"")+"</div>";
  if(!rxlHasQ()){
    h+=rxlStarRows();
    h+='<div class="card" id="rxlbrw"><h2>'+(kind==="drug"?"Monographs":(kind==="proto"?"Protocols":"Conditions"))+"</h2>"+(kind==="drug"?rxlDrugRows():(kind==="proto"?rxlProtoRows():rxlCondRows()))+"</div>";
    if(rxl.sec==="DRUGS"){
      var prep=rxlPrepLinks();
      if(prep.length)h+='<div class="card"><h2>Also in this index</h2><p class="hint">Preparation lists that sit inside their own sections and are listed here in the index.</p>'+prep.map(function(p){
        return '<button type="button" class="item rxlrow" data-rxl="openidx" data-v="'+esc(p.id)+'"><div class="dx">'+esc(p.title)+'</div><div class="note">'+esc(String(p.sec||""))+"</div></button>";
      }).join("")+"</div>";
    }
    var un=rxlUnvTotal();
    if(un)h+='<p class="hint rxlnote">'+un+" lines are transcribed as written and marked that way, never merged or split.</p>";
    if((rxl.data.index||[]).length)h+='<button type="button" class="ghost rxlidx" data-rxl="idx">Channel index ('+rxl.data.index.length+")</button>";
  }
  return h+rxlNote();
}
function rxlIndexHome(){
  var rows=(rxl.data.index||[]).map(function(x){
    return '<button type="button" class="item rxlrow" data-rxl="openidx" data-v="'+esc(x.id)+'"><div class="dx">'+esc(x.title)+'</div></button>';
  }).join("");
  return rxlCrumb([{t:"Channel index"}])+'<div class="card"><h2>Class and index lists</h2>'+rows+"</div>"+rxlNote();
}
function rxlIndexPost(id){
  var p=(rxl.data.allIdx||rxl.data.index||[]).filter(function(x){return x.id===id})[0];
  if(!p)return rxlIndexHome();
  return rxlBackBtn()+rxlCrumb([{t:"Channel index"}])+'<div class="card rxlchead"><h1 class="rxlh1">'+esc(p.title)+"</h1></div>"+rxlFormTop(p.id)+
    '<div class="card"><h2>Full text</h2>'+rxlBlockHtml(p.verb,p.id,null,"rxlverb")+"</div>"+rxlNote();
}
function rxlRender(){
  if(typeof rxl.q!=="string")rxl.q="";
  var v=$("#v-lib");if(!v)return;
  if(unActive()!=="rx")return;
  if(!rxl.data&&rxl.err!=="load"){v.innerHTML=unSwitch("rx")+'<div class="card"><p class="hint">Loading Rxology&hellip;</p></div>';rxlLoad(function(){if(unActive()==="rx")rxlRender()});return}
  if(!rxl.data){v.innerHTML=unSwitch("rx")+'<div class="card unempty"><h2>Rxology</h2><p>Rxology needs its data file. It is loaded separately from GPology, UptoNow and your cases.</p><button type="button" class="btn" data-rxl="retry">Try again</button></div>';return}
  var h=unSwitch("rx");
  if(rxl.view==="idx"){h+=rxlIndexHome()}
  else if(rxl.view==="ir"){h+=rxlIndexPost(rxl.id)}
  else if(rxl.view==="pr"){var p=rxlProtos().filter(function(x){return x.id===rxl.id})[0];h+=p?rxlProtoHtml(p):rxlHome()}
  else if(rxl.view==="cr"){var c=rxlCond(rxl.id);h+=c?rxlCondHtml(c):rxlHome()}
  else if(rxl.view==="dr"){var d=rxlDrug(rxl.id);h+=d?rxlDrugHtml(d):rxlHome()}
  else h+=rxlHome();
  v.innerHTML=h;
}
function rxlQInput(el){
  if(!el)return;
  rxl.q=String(el.value==null?"":el.value);
  if(!rxlHasQ()){rxlRender();return}
  var ch=document.getElementById("rxlchips");
  if(ch)ch.innerHTML=rxlChips();
  var box=document.getElementById("rxlres");
  if(box)box.innerHTML=rxlResults();
  var bw=document.getElementById("rxlbrw");
  if(bw)bw.style.display=rxlHasQ()?"none":"";
}
document.addEventListener("input",function(e){
  if(!e.target||e.target.id!=="rxlq")return;
  rxlQInput(e.target);
},true);
document.addEventListener("search",function(e){
  if(!e.target||e.target.id!=="rxlq")return;
  rxlQInput(e.target);
},true);
document.addEventListener("click",function(e){
  var pk=document.getElementById("rxlpick");
  if(pk&&!(e.target.closest&&e.target.closest("#rxlpick")))rxlPickClose();
  var t=e.target.closest&&e.target.closest("[data-rxl]");if(!t)return;
  var a=t.dataset.rxl,v=t.dataset.v;
  if(a!=="drug")rxl.fctx=null;
  if(a==="pick"){rxlPickOpen(v,t.dataset.ttl||"",t.dataset.f||"");return}
  if(a==="pickx"){rxlPickClose();return}
  if(a==="home"){rxl.view="cond";rxl.q="";rxlRender();window.scrollTo(0,0);return}
  if(a==="go"){rxl.view=v;rxl.sub=null;rxlRender();window.scrollTo(0,0);return}
  if(a==="sec"){rxl.sec=v||null;rxl.sub=null;rxlRender();return}
  if(a==="sub"){rxl.sub=v||null;rxlRender();return}
  if(a==="open"){var p=String(v).split(":");rxl.view=p[0]==="c"?"cr":"dr";rxl.id=p[1];rxlRender();window.scrollTo(0,0);return}
  if(a==="back"){
    var bk=rxl.back;rxl.fctx=null;
    if(bk&&bk.gp){
      rxl.back=null;
      try{localStorage.setItem("wardlog.lib.active",JSON.stringify("gp"))}catch(x){}
      try{var gb=document.querySelector('#v-lib button[data-un="lib"][data-v="gp"]');if(gb)gb.click()}catch(x){}
      setTimeout(function(){
        try{if(typeof lib!=="undefined"&&lib&&bk.gp.topic){lib.id=bk.gp.topic;if(typeof renderLibGP==="function")renderLibGP()}}catch(x){}
        setTimeout(function(){try{window.scrollTo(0,bk.gp.y||0)}catch(x){}},80);
      },90);
      return}
    if(bk&&bk.view){
      rxl.view=bk.view;rxl.id=bk.id;rxl.q=bk.q||"";rxl.sec=bk.sec||null;rxl.sub=bk.sub||null;rxl.back=null;rxlRender();
      setTimeout(function(){
        try{window.scrollTo(0,bk.y||0)}catch(x){}
        if(bk.sheet){
          try{
            var _bt=bk.tab||"lib";
            if(_bt==="add"){
              try{var _sd=SAFE.getDraft();if(_sd&&_sd.draft&&typeof draft!=="undefined"){draft=Object.assign(blank(),_sd.draft);try{plAlias(draft)}catch(x){}}}catch(x){}
              try{if(typeof setTab==="function")setTab("add")}catch(x){}
            }else{
              var nt=document.querySelector('nav [data-tab="'+_bt+'"]');if(nt)nt.click();
            }
          }catch(x){}
          setTimeout(function(){
            try{rxOpen(bk.sheet.dxid,bk.sheet.name,false);var s2=document.getElementById("rxsheet");if(s2)s2.scrollTop=bk.sheet.scroll||0}catch(x){}
          },90);
        }
      },40);
      return}
    rxl.view=rxl.view==="cr"?"cond":(rxl.view==="pr"?"proto":(rxl.view==="ir"?"idx":"drug"));rxl.id=null;rxlRender();window.scrollTo(0,0);return}
  if(a==="star"){if(rxlStarToggle(v))toast("Starred in Rxology");rxlRender();return}
  if(a==="dx"){
    var dn=t.dataset.n||"";
    try{if(typeof dxReadSheet==="function")dxReadSheet(v,dn)}catch(x){}
    return}
  if(a==="drug"){
    rxlPickClose();
    var el=t;try{el.setAttribute("aria-busy","true");el.classList.add("on")}catch(x){}
    var pid=v,tt=t.dataset.tt||"monograph",rc=t.dataset.rc||"",fm=t.dataset.f||"";
    var isList=(tt==="list"),kind=isList?rxlPostKind(pid):"dr",tgt=isList?kind:rxlDrug(pid);
    var inSheet=!!(t.closest&&t.closest("#rxsheet"));
    rxl.fctx=(rc&&rc!=="ok"&&rc!=="n/a")?{pid:pid,form:fm,rc:rc}:null;
    var _sh=inSheet?document.getElementById("rxsheet"):null;
    var _gpFrom=false,_gpTopic=null,_gpY=(window.pageYOffset||0);
    try{_gpFrom=(typeof unActive==="function"&&unActive()!=="rx");_gpTopic=(typeof lib!=="undefined"&&lib)?lib.id:null;}catch(x){}
    rxl.back={view:rxl.view,id:rxl.id,q:rxl.q,sec:rxl.sec,sub:rxl.sub,y:(window.pageYOffset||0),tab:(typeof tab!=="undefined"?tab:"lib"),gp:_gpFrom?{topic:_gpTopic,y:_gpY}:null,sheet:inSheet?{dxid:(rxl.sheetDx||{}).dxid,name:(rxl.sheetDx||{}).name,scroll:_sh?_sh.scrollTop:0}:null};
    if(inSheet){try{document.getElementById("rxsheet").remove()}catch(x){};try{localStorage.setItem("wardlog.lib.active",JSON.stringify("rx"));var nb=document.querySelector('nav [data-tab=lib]');if(nb)nb.click()}catch(x){}}
    setTimeout(function(){
      var wasGp=false;
      try{wasGp=(typeof unActive==="function"&&unActive()!=="rx")}catch(x){}
      if(wasGp){
        try{localStorage.setItem("wardlog.lib.active",JSON.stringify("rx"))}catch(x){}
        try{var sb=document.querySelector('#v-lib button[data-un="lib"][data-v="rx"]');if(sb)sb.click()}catch(x){}
      }
      setTimeout(function(){
        rxl.view=kind||"dr";rxl.id=pid;rxlRender();window.scrollTo(0,0);
        if(!tgt)toast(isList?"That post is not in Rxology":"That monograph is not in Rxology");
      },wasGp?80:0);
    },0);
    return}
  if(a==="openp"){rxl.view="pr";rxl.id=v;rxlRender();window.scrollTo(0,0);return}
  if(a==="idx"){rxl.view="idx";rxlRender();window.scrollTo(0,0);return}
  if(a==="openidx"){rxl.view="ir";rxl.id=v;rxlRender();window.scrollTo(0,0);return}
  if(a==="retry"){rxl.err=null;rxl.data=null;rxlRender();return}
},true);

/* ===== GPology library: drug names open their Rxology monograph ===== */
var RXLBAD=/(?:^|\s)(?:adults?|children|child|infants?|once|twice|thrice|times|daily|dose|doses|maximum|max|tablets?|capsules?|caps|syrup|drops?|injection|inj|sachets?|supp|suppositor(?:y|ies)|per|kg|mg|mcg|ml|grams?|gm|hours?|days?|weeks?|months?|years?|above|below|less|more|than|or|and|with|before|after|meals?|every|each|up|to|of|the|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half|single|double|divided|total|drops)(?=\s|$)/gi;
function rxlNameCore(s){
  return String(s||"").replace(/[\u00ae\u2122]/g," ").replace(/[\u0600-\u06FF]/g," ")
    .replace(/[0-9.,;:\/\-–—()\[\]]+/g," ").replace(RXLBAD," ").replace(/\s+/g," ").trim();
}
function rxlNameOK(s){
  var raw=String(s||"").trim();
  if(!raw)return false;
  if(/[:()\[\]\u0600-\u06FF]/.test(raw))return false;
  if(!/^[A-Za-z]/.test(raw))return false;
  var c=rxlNameCore(raw);
  return /^[A-Za-z]/.test(c)&&(c.match(/[A-Za-z]/g)||[]).length>=4;
}
function rxlBaseName(n){
  var s=String(n||"").replace(/[\u00ae\u2122]/g," ").replace(/\s+/g," ").trim();
  s=s.replace(/\s+[0-9][0-9.,\/\s]*(?:mg|mcg|g|ml|l|iu|unit|units|%|tab|tabs|caps|capsule|capsules|amp|amps|vial|vials|sachet|sachets|drop|drops|syrup|cream|ointment|supp|suppository)?\.?\s*$/i,"");
  s=s.replace(/[.\s]+$/,"").trim();
  var prev="";
  while(prev!==s){prev=s;s=s.replace(/\s+(?:adults?|children|child|infants?|once|twice|thrice|times|daily|dose|doses|maximum|max|tablets?|capsules?|caps|syrup|drops?|injection|inj|sachets?|supp|per|kg|hours?|days?|weeks?|months?|years?|above|below|less|more|than|or|and|with|before|after|meals?|every|each)\s*$/i,"").replace(/[.\s]+$/,"").trim()}
  return s;
}
function rxlBrandNames(){
  if(rxl.bnm)return rxl.bnm;
  var m={};
  function add(name,pid,title){
    var n=String(name||"").replace(/\s+/g," ").trim();
    if(n.length<4)return;
    if(!rxlNameOK(n))return;
    var k=n.toLowerCase();
    (m[k]=m[k]||[]).push({pid:String(pid),title:title||""});
  }
  function addBase(name,pid,title){
    var raw=String(name||"").replace(/\s+/g," ").trim();
    var b=rxlBaseName(raw);
    if(b&&b!==raw&&rxlNameOK(b))add(b,pid,title);
  }
  ((rxl.data&&rxl.data.drugs)||[]).forEach(function(d){
    add(d.g,d.id,d.g); addBase(d.g,d.id,d.g);
    ((d.brands)||[]).forEach(function(b){((b.n)||[]).forEach(function(n){add(n,d.id,d.g);addBase(n,d.id,d.g)})});
  });
  Object.keys(m).forEach(function(k){
    var seen={},out=[];
    m[k].forEach(function(t){var key=t.pid;if(seen[key])return;seen[key]=1;out.push(t)});
    m[k]=out;
  });
  rxl.bnm=m;
  return m;
}
function rxlBrandRe(){
  if(rxl.bre)return rxl.bre;
  var names=Object.keys(rxlBrandNames()).sort(function(a,b){return b.length-a.length});
  if(!names.length)return null;
  var esc2=names.map(function(n){return n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")});
  rxl.bre=new RegExp("(?<![A-Za-z])(" + esc2.join("|") + ")(?![A-Za-z])","gi");
  return rxl.bre;
}
function rxlPlainMap(html){
  var h=String(html||""),plain="",map=[],i=0;
  while(i<h.length){
    var ch=h.charAt(i);
    if(ch==="<"){
      var gt=h.indexOf(">",i);
      if(gt<0){for(var q=i;q<h.length;q++){plain+=h.charAt(q);map.push(q)}break}
      var tag=h.slice(i,gt+1);
      if(/^<\/?(?:p|div|br|td|th|tr|li|ul|ol|h[1-6]|blockquote|table|tbody)\b/i.test(tag)){plain+=" ";map.push(i)}
      i=gt+1;continue;
    }
    plain+=ch;map.push(i);i++;
  }
  return {plain:plain,map:map};
}
function rxlSpanAt(html,a,b,tg){
  var inner=String(html).slice(a,b);
  if(tg.length>1){
    var attr=tg.map(function(t){return t.pid+":monograph:"}).join("|");
    var ttl=tg.map(function(t){return encodeURIComponent(t.title)}).join("|");
    return '<button type="button" class="rxldrug" data-rxl="pick" data-v="'+esc(attr)+'" data-ttl="'+esc(ttl)+'">'+inner+'</button>';
  }
  return '<button type="button" class="rxldrug" data-rxl="drug" data-v="'+esc(tg[0].pid)+'" data-tt="monograph" data-rc="">'+inner+'</button>';
}
function rxlBrandSpan(txt){
  var re=rxlBrandRe();if(!re)return null;
  var m=rxlBrandNames(),out=[],pos=0,hit;
  re.lastIndex=0;
  while((hit=re.exec(txt))){
    var raw=hit[0],k=raw.toLowerCase(),tg=m[k];
    if(!tg||!tg.length)continue;
    if(hit.index>pos)out.push(txt.slice(pos,hit.index));
    out.push(rxlSpanAt(txt,hit.index,hit.index+raw.length,tg));
    pos=hit.index+raw.length;
  }
  if(!out.length)return null;
  if(pos<txt.length)out.push(txt.slice(pos));
  return out.join("");
}
function rxlGpHtml(html){
  var h=String(html||"");
  if(!h)return h;
  var re=rxlBrandRe();if(!re)return h;
  var names=rxlBrandNames(),pm=rxlPlainMap(h),plain=pm.plain,map=pm.map;
  re.lastIndex=0;
  var out="",pos=0,hit;
  while((hit=re.exec(plain))){
    var raw=hit[0],k=raw.toLowerCase(),tg=names[k];
    if(!tg||!tg.length)continue;
    var a=hit.index,b=a+raw.length;
    var pv=a>0?plain.charAt(a-1):"",nx=b<plain.length?plain.charAt(b):"";
    if(/[A-Za-z]/.test(pv)||/[A-Za-z]/.test(nx))continue;
    var hs=map[a],he=map[b-1]+1;
    if(hs<pos||he<=hs)continue;
    out+=h.slice(pos,hs);
    out+=rxlSpanAt(h,hs,he,tg);
    pos=he;
  }
  if(!out)return h;
  out+=h.slice(pos);
  return out;
}
function rxlWrapLfmt(){
  if(typeof lfmt!=="function"||lfmt.__rxl)return;
  var orig=lfmt;
  lfmt=function(x){
    var h=orig(x);
    try{
      if(!rxl.data){
        rxlLoad(function(){try{if(typeof renderLib==="function")renderLib()}catch(e){}});
        return h;
      }
      return rxlGpHtml(h);
    }catch(e){return h}
  };
  lfmt.__rxl=1;
}
rxlWrapLfmt();
function openLib(id,from){
  lbRecentPush(id);
  lib.id=id;lib.from=from||"";setTab("lib");lib.id=id;renderLibGP()}
function libRecentSheet(){
  var ids=[];try{ids=JSON.parse(localStorage.getItem("wardlog.lb.recent")||"[]")}catch(e){}
  var rows=(Array.isArray(ids)?ids:[]).map(function(id){return LIB.filter(function(x){return x.id===id})[0]}).filter(Boolean);
  var h='<div class="sheethead"><b>Recent topics</b><button class="btn mini" data-lbrecent="close">Close</button></div><div class="sheetbody">';
  h+=rows.length?rows.map(function(e){return '<button type="button" class="btn s dxrow" style="justify-content:flex-start;text-align:left;white-space:normal" data-lbropen="'+esc(e.id)+'">'+esc(e.t)+'</button>'}).join(""):'<p class="hint">No topics opened yet. Topics you open appear here.</p>';
  h+='</div>';hoSheet(h);
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-lbrecent]");
  if(b){e.preventDefault();e.stopPropagation();if(b.dataset.lbrecent==="close"){hoClose();return}libRecentSheet();return}
  var o=e.target.closest&&e.target.closest("[data-lbropen]");
  if(o){e.preventDefault();e.stopPropagation();hoClose();openLib(o.dataset.lbropen,"");return}
});
document.addEventListener("click",function(e){
  var rd=e.target.closest&&e.target.closest("[data-libread]");
  if(rd){e.preventDefault();e.stopPropagation();try{localStorage.setItem("wardlog.lib.active","gp")}catch(x){}openLib(rd.dataset.libread,"");return}
  var t=e.target.closest&&e.target.closest("[data-libgo],[data-libpick],[data-lib],[data-libback],[data-libcat],[data-libsec],[data-libexp]");if(!t)return;
  if(t.dataset.libgo!==undefined){var ids=(t.dataset.lib||"").split(",").filter(Boolean);if(ids.length===1){if(!ldgStart(t,0))return;openLib(ids[0],"add")}else if(ids.length>1)libPick(t);return}
  if(t.dataset.libpick){var bx=$("#lbpick");if(bx)bx.classList.add("hide");openLib(t.dataset.libpick,"add");return}
  if(t.dataset.lib){lib.id=t.dataset.lib;lbRecentPush(lib.id);renderLib();window.scrollTo(0,0);return}
  if(t.dataset.libback!==undefined){var f=t.dataset.libback;lib.id=null;lib.from="";if(f==="add")setTab("add");else renderLib();window.scrollTo(0,0);return}
  if(t.dataset.libexp!==undefined){document.querySelectorAll(".lbsec").forEach(function(s){s.open=t.dataset.libexp==="1"});return}
  if(t.dataset.libcat!==undefined){lib.cat=t.dataset.libcat;renderLib();return}
  if(t.dataset.libsec!==undefined){var s=document.getElementById("lbs"+t.dataset.libsec);if(s){s.open=true;var y=s.getBoundingClientRect().top+window.scrollY-100;window.scrollTo({top:y,behavior:"smooth"})}}
});
document.addEventListener("click",function(e){
  var m=e.target.closest&&e.target.closest("[data-glm]");
  if(m){var li=m.closest("li");if(li){var on=!li.classList.contains("open");li.classList.toggle("open",on);var c=li.querySelector(".glcut"),f=li.querySelector(".glfull");if(c)c.hidden=on;if(f)f.hidden=!on;m.textContent=on?"less":"more"}e.preventDefault();return}
  var t=e.target.closest&&e.target.closest("[data-gltog]");
  if(t){var card=document.getElementById("lbglance");if(card){card.classList.toggle("closed");try{localStorage.setItem("wardlog.glcard",card.classList.contains("closed")?"0":"1")}catch(x){}}e.preventDefault();return}
});
document.addEventListener("pointerdown",function(e){var bx=$("#lbpick");if(bx&&!bx.classList.contains("hide")&&!e.target.closest("#lbpick,[data-libgo]"))bx.classList.add("hide")},true);
document.addEventListener("input",function(e){
  if(e.target.id==="libq"){lib.q=e.target.value;var l=$("#liblist");if(l){var q=lnorm(lib.q);l.innerHTML=libRows(LIB.filter(function(x){return(!lib.cat||(x.cat||"Other")===lib.cat)&&(!q||q.split(" ").every(function(t){return libHay(x).indexOf(t)>-1}))}).sort(libCmp))}}
});

/* calculators */
var CK="30 Nov 2026";
var U_BIL=[["mg/dL",1],["µmol/L",1/17.1]],U_CR=[["mg/dL",1],["µmol/L",1/88.4]],U_ALB=[["g/dL",1],["g/L",0.1]];
function cnum(k){var v=CS.v,x=parseFloat(v[k]);if(!(x>=0)||v[k]===""||v[k]===undefined)return NaN;var c=calcById(CS.id),f=null;(c.n||[]).forEach(function(n){if(n.k===k)f=n});var u=f&&f.u?f.u[parseInt(v[k+"_u"]||0,10)||0][1]:1;return x*u}
function cb(k){return !!CS.v[k]}
function lg(x,lo,hi){x=Math.max(lo,x);if(hi!==undefined)x=Math.min(hi,x);return Math.log(x)}
function meldI(){var b=cnum("b"),i=cnum("i"),c=cnum("c");if(!(b>0)||!(i>0)||!(c>0))return null;var cr=cb("dl")?4:Math.min(4,Math.max(1,c));return 9.57*Math.log(cr)+3.78*Math.log(Math.max(1,b))+11.2*Math.log(Math.max(1,i))+6.43}
var MELD_N=[{k:"b",t:"Bilirubin",u:U_BIL},{k:"i",t:"INR"},{k:"c",t:"Creatinine",u:U_CR}];
var MELD_CB={k:"dl",t:"Dialysis 2 or more times in the last week"};
var UCF=[
 ["Glucose",1/18.02,"mg/dL","mmol/L"],
 ["Creatinine",88.4,"mg/dL","µmol/L"],
 ["Total cholesterol",1/38.67,"mg/dL","mmol/L"],
 ["LDL cholesterol",1/38.67,"mg/dL","mmol/L"],
 ["HDL cholesterol",1/38.67,"mg/dL","mmol/L"],
 ["Triglycerides",1/88.5,"mg/dL","mmol/L"],
 ["Calcium",0.2495,"mg/dL","mmol/L"]
];

var CALCS=[
{id:"curb",name:"CURB-65",use:"Pneumonia severity: 30-day death risk band.",f:[
 {k:"c",t:"Confusion (new disorientation in person, place or time; or abbreviated mental test 8 or less)",p:1},
 {k:"u",t:"Urea over 7 mmol/L",p:1},
 {k:"r",t:"Respiratory rate 30 or more per minute",p:1},
 {k:"b",t:"Systolic BP under 90 or diastolic 60 or less (mmHg)",p:1},
 {k:"a",t:"Age 65 or more",p:1}],
 band:function(s){var m=["0.7%","3.2%","13%","17%","41.5%","57%"][s];return "30-day mortality about "+m+". "+(s>=3?"Severe: admit urgently.":s===2?"Consider hospital care.":"Usually suitable for community care.")},max:5,
 src:[["ATS, Annals of ATS (CURB-65 criteria)","https://www.atsjournals.org/doi/full/10.1513/AnnalsATS.201906-459OC"],["NICE quality standard QS110","https://www.nice.org.uk/guidance/qs110/chapter/Quality-statement-1-Mortality-risk-assessment"],["RCEMLearning, risk stratification","https://www.rcemlearning.co.uk/modules/community-acquired-pneumonia-in-adults/lessons/clinical-assessment-31/topic/risk-stratification/"]],
 note:"Age: 65 scores 1 (NICE, RCEM; the ATS/IDSA text writes over 65). The ATS/IDSA guideline prefers a different score and gives no CURB-65 bands; the bands are from NICE."},
{id:"qsofa",name:"qSOFA",use:"Bedside prompt in suspected infection: higher risk of a poor outcome.",f:[
 {k:"m",t:"Altered mentation (new change in mental status)",p:1},
 {k:"r",t:"Respiratory rate 22 or more per minute",p:1},
 {k:"s",t:"Systolic BP 100 mmHg or less",p:1}],
 band:function(s){return s>=2?"2 or more: higher risk of death or prolonged ICU stay":"Under 2: lower risk by this prompt (does not rule out sepsis)"},max:3,
 note:"Altered mentation here means GCS under 15 (Sepsis-3 box). The derivation model used GCS 13 or less.",
 src:[["ACEP, Sepsis-3 slides","https://www.acep.org/siteassets/uploads/uploaded-files/acep/quality/sepsis-webinars/may.sepsis-3-acep.pdf"],["JAMA, Sepsis-3 consensus (Singer 2016)","https://jamanetwork.com/journals/jama/fullarticle/2492881"],["qsofa.org, what is qSOFA","https://qsofa.org/what.php"]]},
{id:"sofa",name:"SOFA score",use:"Organ dysfunction in suspected infection. Pick the band for each organ.",s:[
 {k:"r",t:"Respiration (PaO2/FiO2, mmHg)",o:[["400 or more",0],["under 400",1],["under 300",2],["under 200 with respiratory support",3],["under 100 with respiratory support",4]]},
 {k:"p",t:"Platelets (x10³/µL)",o:[["150 or more",0],["under 150",1],["under 100",2],["under 50",3],["under 20",4]]},
 {k:"l",t:"Bilirubin (mg/dL)",o:[["under 1.2",0],["1.2 to 1.9",1],["2.0 to 5.9",2],["6.0 to 11.9",3],["over 12.0",4]]},
 {k:"v",t:"Cardiovascular",o:[["MAP 70 mmHg or more",0],["MAP under 70",1],["Dopamine under 5, or any dobutamine",2],["Dopamine 5.1 to 15, or epinephrine or norepinephrine 0.1 or less",3],["Dopamine over 15, or epinephrine or norepinephrine over 0.1",4]]},
 {k:"g",t:"Glasgow Coma Scale",o:[["15",0],["13 to 14",1],["10 to 12",2],["6 to 9",3],["under 6",4]]},
 {k:"k",t:"Renal: creatinine (mg/dL) or urine output",o:[["under 1.2",0],["1.2 to 1.9",1],["2.0 to 3.4",2],["3.5 to 4.9, or urine under 500 mL/day",3],["over 5.0, or urine under 200 mL/day",4]]}],
 band:function(s){return "Total "+s+" of 24. An acute rise of 2 or more from the patient's baseline points to organ dysfunction due to infection (Sepsis-3)."},max:24,
 note:"Vasopressor doses are in mcg/kg/min. Baseline is taken as 0 unless known organ dysfunction before the infection. Second source is the Merck Manual table, which adapts the same JAMA table.",
 src:[["JAMA, Sepsis-3 consensus, SOFA table","https://jamanetwork.com/journals/jama/fullarticle/2492881"],["Merck Manual, SOFA table","https://www.merckmanuals.com/professional/multimedia/table/sequential-organ-failure-assessment-sofa-score"]]},
{id:"wpe",name:"Wells score for pulmonary embolism",use:"Pre-test probability of PE.",f:[
 {k:"d",t:"Clinical signs of DVT",p:3},
 {k:"a",t:"PE is the most likely diagnosis (alternative less likely)",p:3},
 {k:"h",t:"Heart rate over 100",p:1.5},
 {k:"i",t:"Immobilised 3 or more days, or surgery in the last 4 weeks",p:1.5},
 {k:"p",t:"Previous DVT or PE",p:1.5},
 {k:"o",t:"Haemoptysis",p:1},
 {k:"m",t:"Cancer (on treatment, treated in the last 6 months, or palliative)",p:1}],
 band:function(s){return s<=4?"PE unlikely (4 or less)":"PE likely (over 4)"},max:12.5,
 src:[["NICE, Wells score for PE (appendix)","https://ncbi.nlm.nih.gov/books/NBK132817/"],["Wells 2000, original paper (PubMed)","https://pubmed.ncbi.nlm.nih.gov/10744147/"]],
 note:"Points come in halves. Two-level rule: PE likely over 4, unlikely 4 or less."},
{id:"perc",name:"PERC rule",use:"Only meaningful when the clinical chance of PE is already low. Tick every criterion that is positive.",f:[
 {k:"a",t:"Age 50 or more",p:1},{k:"h",t:"Heart rate 100 or more",p:1},{k:"s",t:"Oxygen saturation under 95%",p:1},
 {k:"v",t:"Previous DVT or PE",p:1},{k:"t",t:"Surgery or trauma needing hospital care in the last 4 weeks",p:1},
 {k:"o",t:"Haemoptysis",p:1},{k:"e",t:"Taking oestrogen",p:1},{k:"u",t:"Unilateral leg swelling",p:1}],
 band:function(s){return s===0?"PERC negative: no criterion positive (valid only if the pre-test probability is low)":"PERC positive: PE is not ruled out by this rule"},max:8,
 src:[["RCEM Learning, PERC","https://www.rcemlearning.org/modules/pulmonary-embolism/lessons/risk-stratification-and-further-investigations/topic/pulmonary-embolus-ruleout-criteria-perc/"]],
 note:"NICE says PERC may be considered when the chance of PE is under 15%; the evidence is limited."},
{id:"wdvt",name:"Wells score for DVT",use:"Pre-test probability of deep vein thrombosis (10-item version).",f:[
 {k:"c",t:"Active cancer (treatment ongoing, within 6 months, or palliative)",p:1},
 {k:"p",t:"Paralysis, paresis or recent plaster cast of a leg",p:1},
 {k:"b",t:"Bedridden 3 or more days, or major surgery in the last 12 weeks",p:1},
 {k:"t",t:"Tenderness along the deep veins",p:1},
 {k:"e",t:"Entire leg swollen",p:1},
 {k:"w",t:"Calf swelling 3 cm or more larger than the other leg (10 cm below the tibial tuberosity)",p:1},
 {k:"o",t:"Pitting oedema in the symptomatic leg only",p:1},
 {k:"v",t:"Collateral superficial veins (not varicose)",p:1},
 {k:"d",t:"Previously documented DVT",p:1},
 {k:"a",t:"Another diagnosis at least as likely as DVT",p:-2}],
 band:function(s){return s<2?"DVT unlikely (1 or less)":"DVT likely (2 or more)"},max:9,
 src:[["Thrombosis Canada, DVT diagnosis guide","https://thrombosiscanada.ca/clinical_guides/pdfs/DEEPVEINTHROMBOSISDIAGNOSIS_54.pdf"],["NICE NG158, Wells table","https://www.nice.org.uk/guidance/ng158/chapter/Recommendations"],["AAFP/ACP guideline table (older 9-item version)","https://www.annfammed.org/content/5/1/57/T1"]],
 note:"The AAFP/ACP table is the older 9-item version without previous DVT. The Merck Manual calculator writes the surgery window as 4 weeks; Thrombosis Canada, NICE and AAFP/ACP write 12 weeks, which is used here."},
{id:"heart",name:"HEART score",use:"Chest pain: short-term risk of a major cardiac event.",s:[
 {k:"h",t:"History",o:[["Slightly suspicious for ACS",0],["Moderately suspicious",1],["Highly suspicious",2]]},
 {k:"e",t:"ECG",o:[["Normal",0],["Repolarisation changes without significant ST deviation",1],["Significant ST deviation",2]]},
 {k:"a",t:"Age",o:[["Under 45",0],["45 to 64",1],["65 or more",2]]},
 {k:"r",t:"Risk factors",o:[["None",0],["1 or 2",1],["3 or more, or known atherosclerotic disease",2]]},
 {k:"t",t:"Troponin (against your lab's limit)",o:[["At or under the normal limit",0],["1 to 3 times the limit",1],["Over 3 times the limit",2]]}],
 band:function(s){return s<=3?"Low risk group (0 to 3)":s<=6?"Moderate risk group (4 to 6)":"High risk group (7 to 10)"},max:10,
 src:[["ACC, risk stratification of chest pain","https://www.acc.org/latest-in-cardiology/articles/2021/04/30/13/47/latest-in-ed-risk-stratification-of-chest-pain"],["Six 2008, original HEART paper (PMC)","https://pmc.ncbi.nlm.nih.gov/articles/PMC2442661/"],["Review of the HEART score (PMC)","https://pmc.ncbi.nlm.nih.gov/articles/PMC6005932/"]],
 note:"Age 65 scores 2, as in the original paper (the ACC page writes it as over 65)."},
{id:"timi",name:"TIMI risk score (UA/NSTEMI)",use:"14-day risk of death, new heart attack or urgent revascularisation in unstable angina / NSTEMI.",f:[
 {k:"a",t:"Age 65 or more",p:1},
 {k:"r",t:"3 or more coronary risk factors",p:1},
 {k:"s",t:"Known coronary stenosis of 50% or more",p:1},
 {k:"e",t:"ST-segment deviation on the presenting ECG",p:1},
 {k:"n",t:"2 or more angina episodes in the last 24 hours",p:1},
 {k:"x",t:"Aspirin use in the last 7 days",p:1},
 {k:"m",t:"Raised cardiac biomarkers",p:1}],
 band:function(s){var r=s<=1?"4.7%":s===2?"8.3%":s===3?"13.2%":s===4?"19.9%":s===5?"26.2%":"40.9%";return "14-day event rate in the derivation trials: "+r},max:7,
 src:[["ACC/AHA pocket guideline (AHA site), TIMI table","https://www.heart.org/-/media/PHD-Files-2/Science-News/a/ACC-AHA-Pocket-Guideline-Based-on-2007-Guideline-Revision-Mgmt-of-Patients-Unstable-Angina-NSTEMI.pdf"],["Antman, JAMA 2000, original TIMI paper","https://jamanetwork.com/journals/jama/fullarticle/192996"]],
 note:"Rates are from the original trial populations and may differ today."},
{id:"cha",name:"CHA2DS2-VASc",use:"Stroke risk points in atrial fibrillation. Total only, no treatment advice.",f:[
 {k:"c",t:"Heart failure or low LV function",p:1},
 {k:"h",t:"Hypertension",p:1},
 {k:"d",t:"Diabetes",p:1},
 {k:"s",t:"Previous stroke, TIA or systemic embolism",p:2},
 {k:"v",t:"Vascular disease (for example previous MI, PAD, aortic plaque)",p:1},
 {k:"x",t:"Female",p:1}],
 s:[{k:"g",t:"Age",o:[["Under 65",0],["65 to 74",1],["75 or more",2]]}],
 band:function(s){return "Total "+s+" of 9"},max:9,
 src:[["AHA, Stroke journal, Table 1 (CHA2DS2-VASc)","https://www.ahajournals.org/doi/10.1161/strokeaha.113.002585"],["UW Medicine Anticoagulation Services","https://sites.uw.edu/anticoag/conditions/peri-procedural-anticoagulation/stroke-risk-assessment-in-patients-with-atrial-fibrillation/"],["bpac nz, atrial fibrillation","https://bpac.org.nz/b-quick/af.aspx"]]},
{id:"gcs",name:"Glasgow Coma Scale",use:"Level of consciousness.",s:[
 {k:"e",t:"Eye opening",o:[["Spontaneous",4],["To sound",3],["To pressure",2],["None",1]]},
 {k:"v",t:"Verbal",o:[["Orientated",5],["Confused",4],["Words only",3],["Sounds only",2],["None",1]]},
 {k:"m",t:"Motor",o:[["Obeys commands",6],["Localises",5],["Normal flexion (withdraws)",4],["Abnormal flexion",3],["Extension",2],["None",1]]}],
 band:function(s){return s>=13?"Mild range (13 to 15)":s>=9?"Moderate range (9 to 12)":"Severe range (3 to 8)"},max:15,
 src:[["CDC, mental status assessment","https://www.cdc.gov/dengue/training/cme/ccm/page57206.html"],["NIH Bookshelf, Clinical Methods GCS table","https://ncbi.nlm.nih.gov/books/NBK380/table/A1734/?report=objectonly"],["StatPearls, Glasgow Coma Scale","https://www.ncbi.nlm.nih.gov/books/NBK513298/"],["Merck Manual, GCS table","https://www.merckmanuals.com/professional/multimedia/table/glasgow-coma-scale"]],
 note:"Ranges follow StatPearls. In children, severe is 5 or less. The Merck table writes coma as under 8."},
{id:"cp",name:"Child-Pugh score",use:"Cirrhosis severity, class A, B or C.",n:[
 {k:"b",t:"Bilirubin",u:U_BIL},{k:"a",t:"Albumin",u:U_ALB},{k:"i",t:"INR"}],
 s:[{k:"x",t:"Ascites",o:[["None",1],["Mild, or controlled with medicine",2],["Moderate to severe, or refractory",3]]},
    {k:"h",t:"Encephalopathy",o:[["None",1],["Grade 1 to 2, or controlled",2],["Grade 3 to 4, or refractory",3]]}],
 fn:function(){var b=cnum("b"),a=cnum("a"),i=cnum("i");if(!(b>=0)||!(a>0)||!(i>0))return null;if(CS.v.x===undefined||CS.v.x===""||CS.v.h===undefined||CS.v.h==="")return null;
  var pb=b<2?1:b<=3?2:3,pa=a>3.5?1:a>=2.8?2:3,pi=i<1.7?1:i<=2.3?2:3;return pb+pa+pi+parseInt(CS.v.x,10)+parseInt(CS.v.h,10)},
 band:function(s){return "Class "+(s<=6?"A (5 to 6)":s<=9?"B (7 to 9)":"C (10 to 15)")},max:15,
 src:[["VA, Child-Turcotte-Pugh calculator","https://www.hepatitis.va.gov/cirrhosis/background/child-pugh-calculator.asp"],["Merck Manual, Child-Pugh calculator","https://www.merckmanuals.com/professional/multimedia/clinical-calculator/child-pugh-classification-for-severity-of-liver-disease"],["UK SPS, Child-Pugh","https://sps.nhs.uk/articles/calculating-and-using-the-child-pugh-score/"],["AASLD, evolution of MELD scores (variables, classes)","https://www.aasld.org/liver-fellow-network/core-series/back-basics/evolution-meld-scores"]],
 note:"Sources word ascites and encephalopathy differently. Used: ascites mild or controlled = 2, moderate to severe or refractory = 3 (VA wording); the Merck Manual and UK SPS give moderate = 3 and slight = 2, which can differ for moderate ascites controlled with medicine. Bilirubin 2 to 3 mg/dL = 2 points, albumin 2.8 to 3.5 g/dL = 2, INR 1.7 to 2.3 = 2."},
{id:"meld",hold:1,name:"MELD (original)",use:"Liver disease severity (original MELD).",n:MELD_N,cb:MELD_CB,
 fn:function(){var m=meldI();return m===null?null:Math.min(40,Math.max(6,Math.round(m)))},band:function(s){return "MELD "+s+" (range 6 to 40)"},nomax:1,
 src:[["AASLD, evolution of MELD scores (variables, range)","https://www.aasld.org/liver-fellow-network/core-series/back-basics/evolution-meld-scores"],["Kim 2021, Gastroenterology (PMC)","https://pmc.ncbi.nlm.nih.gov/articles/PMC8608337/"],["Klinikfuchs MELD calculator","https://www.klinikfuchs.de/en/calculators/meld-score"]],
 note:"Values under 1 are set to 1. Creatinine is capped at 4 (and set to 4 with dialysis twice or more in the last week). Result rounded and limited to 6 to 40."},
{id:"meldna",hold:1,name:"MELD-Na",use:"MELD with serum sodium.",n:MELD_N.concat([{k:"n",t:"Sodium (mmol/L)"}]),cb:MELD_CB,
 fn:function(){var m=meldI(),na=cnum("n");if(m===null||!(na>0))return null;m=Math.round(m*10)/10;na=Math.min(137,Math.max(125,na));var r=m>11?m+1.32*(137-na)-0.033*m*(137-na):m;return Math.min(40,Math.max(6,Math.round(r)))},band:function(s){return "MELD-Na "+s+" (range 6 to 40)"},nomax:1,
 src:[["Kim 2021, Gastroenterology (PMC), MELD-Na formula","https://pmc.ncbi.nlm.nih.gov/articles/PMC8608337/"],["OPTN MELD calculator page","https://optn.transplant.hrsa.gov/data/allocation-calculators/meld-calculator"]],
 note:"Sodium is limited to 125 to 137. As in US allocation, the sodium term is applied only when MELD is above 11 (some calculators, for example Medscape, apply it always). Superseded in US allocation by MELD 3.0."},
{id:"meld3",name:"MELD 3.0",use:"Current US liver allocation score (age 12 and over).",n:[{k:"b",t:"Bilirubin",u:U_BIL},{k:"i",t:"INR"},{k:"c",t:"Creatinine",u:U_CR},{k:"n",t:"Sodium (mmol/L)"},{k:"a",t:"Albumin",u:U_ALB}],cb:MELD_CB,
 s:[{k:"f",t:"Sex",o:[["Male",0],["Female",1]]}],
 fn:function(){var b=cnum("b"),i=cnum("i"),c=cnum("c"),na=cnum("n"),al=cnum("a");if(!(b>0)||!(i>0)||!(c>0)||!(na>0)||!(al>0))return null;if(CS.v.f===undefined||CS.v.f==="")return null;
  var f=parseInt(CS.v.f,10),B=Math.max(1,b),I=Math.max(1,i),C=cb("dl")?3:Math.min(3,Math.max(1,c)),N=Math.min(137,Math.max(125,na)),A=Math.min(3.5,Math.max(1.5,al));
  var m=1.33*f+4.56*Math.log(B)+0.82*(137-N)-0.24*(137-N)*Math.log(B)+9.09*Math.log(I)+11.14*Math.log(C)+1.85*(3.5-A)-1.83*(3.5-A)*Math.log(C)+6;return Math.min(40,Math.max(6,Math.round(m)))},
 band:function(s){return "MELD 3.0 "+s+" (range 6 to 40)"},nomax:1,
 src:[["Kim 2021, Gastroenterology (PMC), MELD 3.0 formula","https://pmc.ncbi.nlm.nih.gov/articles/PMC8608337/"],["UW Hepatitis B, MELD 3.0 and bounds","https://www.hepatitisb.uw.edu/page/clinical-calculators/meld"],["OPTN MELD calculator page","https://optn.transplant.hrsa.gov/data/allocation-calculators/meld-calculator"]],
 note:"Bounds: bilirubin and INR at least 1, creatinine 1 to 3 (3 with dialysis twice or more in the last week), sodium 125 to 137, albumin 1.5 to 3.5 g/dL."},
{id:"egfr",name:"eGFR, CKD-EPI 2021 (creatinine)",use:"Estimated kidney filtration from creatinine, age and sex (race-free equation).",n:[{k:"c",t:"Creatinine",u:U_CR,soft:[0,30]},{k:"g",t:"Age (years)",lo:18}],
 s:[{k:"f",t:"Sex",o:[["Male",0],["Female",1]]}],
 fn:function(){var c=cnum("c"),a=cnum("g");if(!(c>0)||!(a>=18)||CS.v.f===undefined||CS.v.f==="")return null;var fe=parseInt(CS.v.f,10)===1,k=fe?0.7:0.9,al=fe?-0.241:-0.302,r=c/k;
  return Math.round(142*Math.pow(Math.min(r,1),al)*Math.pow(Math.max(r,1),-1.2)*Math.pow(0.9938,a)*(fe?1.012:1))},
 band:function(s){return "eGFR "+s+" mL/min/1.73 m² (adults 18 and over; not for acute kidney injury)"},nomax:1,
 src:[["NIDDK, GFR equations for adults","https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults"],["National Kidney Foundation, CKD-EPI 2021","https://www.kidney.org/professionals/ckd-epi-creatinine-equation-2021"]]},
{id:"pesi",name:"PESI",use:"30-day risk class in confirmed pulmonary embolism.",n:[{k:"g",t:"Age (years)"}],
 f:[{k:"m",t:"Male sex",p:10},{k:"c",t:"Cancer",p:30},{k:"hf",t:"Heart failure",p:10},{k:"l",t:"Chronic lung disease",p:10},
 {k:"p",t:"Pulse 110 or more",p:20},{k:"s",t:"Systolic BP under 100 mmHg",p:30},{k:"r",t:"Respiratory rate 30 or more",p:20},{k:"t",t:"Temperature under 36 °C",p:20},
 {k:"a",t:"Altered mental status (disorientation, lethargy, stupor or coma)",p:60},{k:"o",t:"Oxygen saturation under 90%",p:20}],
 fn:function(){var a=cnum("g");if(!(a>=0))return null;var s=Math.round(a);CALCS.forEach(function(c){if(c.id==="pesi")c.f.forEach(function(x){if(CS.v[x.k])s+=x.p})});return s},
 band:function(s){return "Class "+(s<=65?"I, very low risk":s<=85?"II, low risk":s<=105?"III, intermediate risk":s<=125?"IV, high risk":"V, very high risk")},nomax:1,
 src:[["University of Michigan VTE guideline (NIH Bookshelf), PESI table","https://www.ncbi.nlm.nih.gov/books/NBK611959/table/fm.s1.t10/"],["British Thoracic Society, PE appendix","https://www.brit-thoracic.org.uk/document-library/quality-standards/pulmonary-embolism/appendices-1-3"],["Radiopaedia, PESI","https://radiopaedia.org/articles/pulmonary-embolism-severity-index-pesi"]],
 note:"Age counts 1 point per year. Cancer: any cancer other than basal or squamous skin cancer in the last 6 months or on treatment. Mortality percentages differ by source, so none are shown. No US society source was read for PESI itself; the University of Michigan guideline is the US source."},
{id:"ranson",name:"Ranson criteria (non-gallstone)",use:"Acute pancreatitis severity. For non-gallstone causes only. 1 point per criterion.",f:[
 {h:"On admission"},
 {k:"a",t:"Age over 55",p:1},{k:"w",t:"White cells over 16,000 per µL",p:1},{k:"g",t:"Glucose over 200 mg/dL (11 mmol/L)",p:1},{k:"l",t:"LDH over 350 U/L",p:1},{k:"s",t:"AST over 250 U/L",p:1},
 {h:"At 48 hours"},
 {k:"h",t:"Haematocrit fall over 10%",p:1},{k:"u",t:"BUN rise 5 mg/dL or more despite fluids",p:1},{k:"c",t:"Calcium under 8 mg/dL (2.0 mmol/L)",p:1},{k:"o",t:"PaO2 under 60 mmHg",p:1},{k:"d",t:"Base deficit over 4 mEq/L",p:1},{k:"q",t:"Fluid sequestration over 6 L",p:1}],
 band:function(s){return "Mortality in the original data: "+(s<=2?"0 to 3%":s<=4?"about 15%":s<=6?"about 40%":"nearly 100%")},max:11,
 src:[["UCSF Hospital Handbook, acute pancreatitis","https://hospitalhandbook.ucsf.edu/08-acute-pancreatitis/08-acute-pancreatitis"],["StatPearls (NIH), Ranson criteria","https://www.ncbi.nlm.nih.gov/books/NBK482345/"]],
 note:"Non-gallstone cut-offs only. For gallstone pancreatitis use Ranson (gallstone). Mortality figures are old and the score can only be completed at 48 hours."},
{id:"cage",name:"CAGE questions (alcohol)",use:"Four questions about drinking. Two or more is a positive screen.",f:[
 {k:"c",t:"Have you ever felt you should cut down on your drinking?",p:1},
 {k:"a",t:"Have people annoyed you by criticizing your drinking?",p:1},
 {k:"g",t:"Have you ever felt bad or guilty about your drinking?",p:1},
 {k:"e",t:"Have you ever had a drink as an eye-opener first thing in the morning to steady your nerves or help get rid of a hangover?",p:1}],
 band:function(s){return s>=2?"Probable alcohol abuse or dependence.":"Screen negative."},max:4,
 src:[["StatPearls (NIH), CAGE questionnaire","https://www.ncbi.nlm.nih.gov/books/NBK549783/"],["AAFP, screening for alcohol and drug use (CAGE)","https://www.aafp.org/afp/2003/0401/p1529.pdf"]],
 note:"2 or more yes answers: probable chronic alcohol abuse or dependence. Confirm by asking about the maximum taken. A negative screen does not exclude a problem."},
{id:"tbsa",name:"Burn surface area (rule of nines, adult)",use:"Adds up the burned areas as a percentage of body surface, for an adult.",f:[
 {k:"h",t:"Head and neck (9%)",p:9},
 {k:"ra",t:"Right arm (9%)",p:9},
 {k:"la",t:"Left arm (9%)",p:9},
 {k:"at",t:"Front of trunk, chest and abdomen (18%)",p:18},
 {k:"pt",t:"Back of trunk and buttocks (18%)",p:18},
 {k:"rl",t:"Right leg (18%)",p:18},
 {k:"ll",t:"Left leg (18%)",p:18},
 {k:"pe",t:"Perineum (1%)",p:1}],
 band:function(s){return s+"% of body surface burned, by the adult rule of nines. Count partial and full thickness burns only; redness alone is not counted."},max:100,
 src:[["StatPearls (NIH), rule of nines","https://www.ncbi.nlm.nih.gov/books/NBK513287/"],["StatPearls (NIH), burn evaluation and the rule of nines","https://www.ncbi.nlm.nih.gov/books/NBK430741/"]],
 note:"Adult proportions. Children have a proportionally larger head and smaller legs, so this does not apply to them. The number is a surface estimate only; fluid and burn-unit decisions are not made here."},
{id:"ott",name:"Ottawa ankle and foot rules",use:"For an adult with ankle or midfoot pain after an injury: does the rule call for an x-ray?",f:[
 {h:"Pain zone"},
 {k:"zm",t:"Pain in the malleolar (ankle) zone",p:0},
 {k:"zf",t:"Pain in the midfoot zone",p:0},
 {h:"Findings"},
 {k:"ml",t:"Tenderness at the back edge or tip of the lateral malleolus (lowest 6 cm)",p:1},
 {k:"mm",t:"Tenderness at the back edge or tip of the medial malleolus (lowest 6 cm)",p:1},
 {k:"mt",t:"Tenderness at the base of the fifth metatarsal",p:1},
 {k:"nv",t:"Tenderness at the navicular",p:1},
 {k:"wb",t:"Cannot take 4 steps, immediately and in the department",p:1}],
 band:function(s){var v=CS.v,zm=!!v.zm,zf=!!v.zf;if(!zm&&!zf)return "Tick the pain zone: the rule only applies with pain in the malleolar or midfoot zone.";var out=[];if(zm)out.push(v.ml||v.mm||v.wb?"Ankle x-ray indicated":"No ankle x-ray by the rule");if(zf)out.push(v.mt||v.nv||v.wb?"Foot x-ray indicated":"No foot x-ray by the rule");return out.join(". ")+"."},max:5,
  note:"Ankle x-ray if malleolar zone pain and (lateral or medial malleolus tenderness, or cannot take 4 steps). Foot x-ray if midfoot zone pain and (fifth metatarsal or navicular tenderness, or cannot take 4 steps). Only for adults; not for under 18, pregnancy, intoxication or another distracting injury.",src:[["StatPearls (NIH), ankle sprain and the Ottawa ankle rules","https://www.ncbi.nlm.nih.gov/books/NBK459212/"],["PEM Database, Ottawa ankle rules (PDF)","http://www.pemdatabase.org/files/Ottawa_ankle_rules.pdf"]]},
{id:"alv",name:"Alvarado score (appendicitis)",use:"Eight items from the history, examination and blood count. Higher scores mean a higher chance of appendicitis.",f:[
 {k:"m",t:"Pain moved to the right lower abdomen",p:1},
 {k:"n",t:"Nausea or vomiting",p:1},
 {k:"a",t:"Loss of appetite",p:1},
 {k:"t",t:"Tenderness in the right lower abdomen",p:2},
 {k:"r",t:"Rebound tenderness in the right lower abdomen",p:1},
 {k:"tp",t:"Temperature 37.3 C or more",p:1},
 {k:"l",t:"White cells above 10,000 per µL",p:2},
 {k:"s",t:"Left shift of the neutrophils",p:1}],
 band:function(s){return "Score "+s+" of 10. The source groups are 1 to 4, 5 to 6 and 7 to 10, and the higher groups carry a higher likelihood of appendicitis. What to do with that is the surgical team's decision."},max:10,
 src:[["Medscape, Alvarado score for acute appendicitis","https://reference.medscape.com/calculator/269/alvarado-score-for-acute-appendicitis"],["PMC, acute appendicitis scoring systems (Alvarado table)","https://pmc.ncbi.nlm.nih.gov/articles/PMC7358958/"]],
 note:"Tenderness and white cell count score 2 each, the other six items score 1. Management advice is not reproduced."},
{id:"apgar",name:"Apgar score",use:"Five signs in a newborn, scored 0 to 2 each, at 1 and 5 minutes.",s:[
 {k:"c",t:"Colour",o:[["Pale or blue all over",0],["Pink body, blue hands and feet",1],["Entirely pink",2]]},
 {k:"h",t:"Heart rate",o:[["No heartbeat",0],["Under 100 per minute",1],["Over 100 per minute",2]]},
 {k:"r",t:"Reflex response to stimulation",o:[["No response",0],["Grimace",1],["Cry, cough or sneeze",2]]},
 {k:"m",t:"Muscle tone",o:[["Floppy",0],["Some tone and flexion",1],["Active movement, resists extension",2]]},
 {k:"b",t:"Breathing",o:[["Not breathing",0],["Slow, irregular or gasping",1],["Good cry",2]]}],
 band:function(s){return (s>=7?"7 to 10: normal":(s>=4?"4 to 6: intermediate":"0 to 3: low"))+" (bands are for the 5-minute score)"},max:10,
 src:[["StatPearls (NIH), Apgar score","https://www.ncbi.nlm.nih.gov/books/NBK470569/"],["MedlinePlus (NIH), Apgar score","https://medlineplus.gov/ency/article/003402.htm"]],
 note:"A heart rate of exactly 100 is not covered by the source. A score of 10 is uncommon, because most newborns lose a point for blue hands and feet. A low score at 1 minute is often near normal by 5 minutes. The score is not a measure of oxygen levels or of future development."},
{id:"sirs",name:"SIRS criteria",use:"The four SIRS criteria. Two or more meets the definition.",f:[
 {k:"t",t:"Temperature over 38 C or under 36 C",p:1},
 {k:"h",t:"Heart rate over 90 per minute",p:1},
 {k:"r",t:"Respiratory rate over 20 per minute, or PaCO2 under 32 mmHg",p:1},
 {k:"w",t:"White cells over 12,000 or under 4,000 per µL, or over 10% bands",p:1}],
 band:function(s){return s>=2?"2 or more: meets the SIRS definition":"Fewer than 2: does not meet the SIRS definition"},max:4,
 src:[["StatPearls (NIH), systemic inflammatory response syndrome","https://www.ncbi.nlm.nih.gov/books/NBK547669/"],["Cleveland Clinic, SIRS","https://my.clevelandclinic.org/health/diseases/25132-sirs-systemic-inflammatory-response-syndrome"]],
 note:"SIRS is a definition, not a diagnosis. It does not say the cause is infection, and it is not a sepsis score; qSOFA and SOFA are separate tools in this app."},
{id:"uc",grp:"Calculations and conversions",name:"Unit converter (common labs)",use:"Change a lab value between the units you are given and the units you think in.",s:[
 {k:"a",t:"Test",o:[["Glucose",0],["Creatinine",1],["Total cholesterol",2],["LDL cholesterol",3],["HDL cholesterol",4],["Triglycerides",5],["Calcium",6]]},
 {k:"d",t:"Direction",o:[["mg/dL to SI",0],["SI to mg/dL",1]]}],
 n:[{k:"v",t:"Value",lo:0.0001,hi:100000,soft:[0.1,5000]}],
 fn:function(){var a=parseInt(CS.v.a,10),d=parseInt(CS.v.d,10);if(isNaN(a)||isNaN(d))return null;var x=cnum("v");if(!isFinite(x)||x<=0)return null;var f=UCF[a][1];return d===0?x*f:x/f},
 dec:function(s){var a=parseInt(CS.v.a,10),d=parseInt(CS.v.d,10);var to=(isNaN(a)||isNaN(d))?"":(d===0?UCF[a][3]:UCF[a][2]);if(to==="mmol/L")return 2;if(to==="\u00b5mol/L")return 0;return s<1?3:(s<10?2:1)},
 runit:function(){var a=parseInt(CS.v.a,10),d=parseInt(CS.v.d,10);if(isNaN(a)||isNaN(d))return "";return d===0?UCF[a][3]:UCF[a][2]},
 band:function(s){var a=parseInt(CS.v.a,10),d=parseInt(CS.v.d,10);var x=parseFloat(CS.v.v);if(isNaN(a)||isNaN(d)||!isFinite(x))return "";var from=d===0?UCF[a][2]:UCF[a][3],to=d===0?UCF[a][3]:UCF[a][2];var dg=to==="mmol/L"?2:(to==="\u00b5mol/L"?0:(s<1?3:(s<10?2:1)));return x+" "+from+" = "+s.toFixed(dg)+" "+to+" ("+UCF[a][0]+")"},
 info:["Every factor here is printed in the Oxford Handbook of Clinical Medicine Reference values table (SI and conventional units with conversion factors).","Only tests with a confirmed factor are listed. Others are added when a second table is checked.","Conversion only. No result here is a normal range or a decision."],
 src:[["Oxford Handbook of Clinical Medicine, Reference values table (SI and conventional units with conversion factors).",""]],
 note:"Factors: glucose x0.0555, creatinine x88.40, cholesterol, LDL and HDL x0.02586, triglycerides x0.0113, calcium x0.2495. BUN, bilirubin, albumin, haemoglobin and uric acid are left out until the table confirms their factors. Lab ranges differ slightly between laboratories."},
{id:"ccca",grp:"Calculations and conversions",name:"Corrected calcium (low albumin)",use:"Adjusts a measured calcium when the albumin is low.",n:[
 {k:"ca",t:"Serum calcium",u:[["mg/dL",1],["mmol/L",4]],lo:1,hi:30,soft:[5,15]},
 {k:"al",t:"Serum albumin",u:[["g/dL",1],["g/L",0.1]],lo:0.3,hi:7,soft:[1,5.5]}],
 s:[{k:"nm",t:"Normal albumin used",o:[["4.0 g/dL",4],["4.4 g/dL",4.4]]}],
 fn:function(){var ca=cnum("ca"),al=cnum("al"),nm=parseFloat(CS.v.nm);if(!isFinite(ca)||!isFinite(al)||!isFinite(nm))return null;return ca+0.8*(nm-al)},
 dec:1,runit:"mg/dL",
 band:function(s){return "Corrected calcium "+s.toFixed(1)+" mg/dL. A common reference range is 8.8 to 10.4 mg/dL. Ionised calcium is the better test when it is available."},
 work:function(){var ca=cnum("ca"),al=cnum("al"),nm=parseFloat(CS.v.nm);return "= "+ca.toFixed(1)+" + 0.8 x ("+nm+" - "+al.toFixed(1)+") = "+(ca+0.8*(nm-al)).toFixed(1)+" mg/dL"},
 info:["Formula: corrected calcium = measured calcium + 0.8 x (normal albumin - measured albumin), in mg/dL.","Inputs: any calcium result, the albumin from the same sample, and the normal albumin your laboratory uses (4.0 g/dL is the MSD default; 4.4 g/dL is used by some).","It is an estimate. It is least reliable in kidney disease and in very low albumin."],
 src:[["MSD Manual, calcium correction in hypoalbuminemia","https://www.msdmanuals.com/professional/multimedia/clinical-calculator/calcium-correction-in-hypoalbuminemia"],["StatPearls (NIH), hypocalcemia","https://www.ncbi.nlm.nih.gov/books/NBK557683/"]],
 note:"The 0.8 factor is the one MSD and StatPearls print. Some units use 0.8 x (4.0 - albumin) in mmol/L terms with a 0.25 factor; this tool converts mmol/L input to mg/dL first."},
{id:"ccna",grp:"Calculations and conversions",name:"Sodium corrected for high glucose",use:"Estimates the sodium before the glucose rose.",n:[
 {k:"na",t:"Sodium (mmol/L)",lo:80,hi:200,soft:[110,160]},
 {k:"gl",t:"Glucose",u:[["mg/dL",1],["mmol/L",18.02]],lo:20,hi:2000,soft:[60,600]}],
 s:[{k:"fc",t:"Correction factor",o:[["1.6 per 100 mg/dL (classic, Katz)",1.6],["2.4 per 100 mg/dL (Hillier 1999, higher when glucose is over 400)",2.4]]}],
 fn:function(){var na=cnum("na"),gl=cnum("gl"),fc=parseFloat(CS.v.fc);if(!isFinite(na)||!isFinite(gl)||!isFinite(fc))return null;return na+fc*(gl-100)/100},
 dec:1,runit:"mmol/L",
 band:function(s){var fc=parseFloat(CS.v.fc);return "Corrected sodium "+s.toFixed(1)+" mmol/L using "+(fc===2.4?"2.4":"1.6")+" per 100 mg/dL of glucose. Only meaningful when the glucose is raised."},
 work:function(){var na=cnum("na"),gl=cnum("gl"),fc=parseFloat(CS.v.fc);return "= "+na+" + "+fc+" x ("+gl.toFixed(0)+" - 100) / 100 = "+(na+fc*(gl-100)/100).toFixed(1)+" mmol/L"},
 info:["Formula: corrected sodium = measured sodium + factor x (glucose - 100) / 100, with glucose in mg/dL.","Two factors are offered. 1.6 is the classic figure. Hillier found a mean fall of 2.4 mmol/L per 100 mg/dL of glucose, and that fits better when the glucose is over 400 mg/dL.","This is an estimate of the sodium before the glucose rose, not a target and not a guide to fluids."],
 src:[["Hillier, hyponatremia: correction factor for hyperglycemia (PubMed)","https://pubmed.ncbi.nlm.nih.gov/10225241/"],["MDCalc Scholastica, sodium correction for hyperglycemia","https://mdcalc.scholasticahq.com/article/168418-sodium-correction-for-hyperglycemia"]],
 note:"The two sources give different factors, so both are shown and neither is hidden. Hillier is a single study."},
{id:"ag",grp:"Calculations and conversions",name:"Anion gap",use:"Anion gap (sodium minus chloride minus bicarbonate), with the albumin correction.",n:[
 {k:"na",t:"Sodium (mmol/L)",lo:80,hi:200,soft:[110,160]},
 {k:"cl",t:"Chloride (mmol/L)",lo:40,hi:160,soft:[80,125]},
 {k:"hc",t:"Bicarbonate (mmol/L)",lo:1,hi:60,soft:[10,35]},
 {k:"al",t:"Albumin, optional",u:[["g/L",0.1],["g/dL",1]],lo:0.3,hi:7,soft:[1,5.5]}],
 fn:function(){var na=cnum("na"),cl=cnum("cl"),hc=cnum("hc");if(!isFinite(na)||!isFinite(cl)||!isFinite(hc))return null;return na-cl-hc},
 dec:0,runit:"mmol/L",
 band:function(s){var al=cnum("al");var t="Anion gap "+s.toFixed(0)+" mmol/L. Use your laboratory range.";if(isFinite(al))t+=" Corrected for albumin: "+(s+0.25*(40-al*10)).toFixed(0)+" mmol/L.";return t},
 work:function(s){var na=cnum("na"),cl=cnum("cl"),hc=cnum("hc"),al=cnum("al");var w="= "+na+" - "+cl+" - "+hc+" = "+s.toFixed(0);if(isFinite(al))w+="; corrected = "+s.toFixed(0)+" + 0.25 x (40 - "+(al*10).toFixed(0)+") = "+(s+0.25*(40-al*10)).toFixed(0);return w},
 info:["Formula: anion gap = sodium - chloride - bicarbonate (no potassium).","Albumin correction: add 0.25 x (40 - albumin in g/L). Without it a high anion gap can be missed when the albumin is low.","Inputs are in mmol/L. The reference range is analyser specific, so use your own laboratory range where you have it."],
 src:[["StatPearls (NIH), anion gap","https://www.ncbi.nlm.nih.gov/books/NBK539757/"],["NEJM review, physiological approach to acid-base disorders (Berend 2014)","https://icu.smhs.gwu.edu/sites/g/files/zaskib1161/files/2025-01/physiological_approach_to_assessment_of-acid-base-distrubances.pdf"]],
 note:"Calculated without potassium. Normal ranges quoted in the sources differ, so none is applied here."},
{id:"dg",ns:1,grp:"Calculations and conversions",name:"Delta gap and delta ratio",use:"In a high anion gap acidosis: is there a second acid-base problem?",n:[
 {k:"na",t:"Sodium (mmol/L)",lo:80,hi:200,soft:[110,160]},
 {k:"cl",t:"Chloride (mmol/L)",lo:40,hi:160,soft:[80,125]},
 {k:"hc",t:"Bicarbonate (mmol/L)",lo:1,hi:23.9,soft:[5,20],bmsg:"The delta ratio needs a bicarbonate under 24 mmol/L. Above that there is no high anion gap acidosis to compare."},
 {k:"al",t:"Albumin, optional",u:[["g/L",0.1],["g/dL",1]],lo:0.3,hi:7,soft:[1,5.5]}],
 fn:function(){var na=cnum("na"),cl=cnum("cl"),hc=cnum("hc");if(!isFinite(na)||!isFinite(cl)||!isFinite(hc)||hc>=24)return null;var ag=na-cl-hc;var al=cnum("al");if(isFinite(al))ag=ag+0.25*(40-al*10);return (ag-12)/(24-hc)},
 dec:2,
 band:function(s){var na=cnum("na"),cl=cnum("cl"),hc=cnum("hc");var ag=na-cl-hc;var al=cnum("al");if(isFinite(al))ag=ag+0.25*(40-al*10);var dg=(ag-12)-(24-hc);var t="Delta ratio "+s.toFixed(2)+": "+(s<1?"a second, non anion gap acidosis":(s<=2?"a pure high anion gap acidosis":"a metabolic alkalosis as well, or a high bicarbonate before the illness"));t+=". Delta gap "+dg.toFixed(0)+" mmol/L: "+(dg>5?"a metabolic alkalosis as well":(dg<-5?"a non anion gap acidosis as well":"within the usual -5 to 5, so no second disorder is suggested"));return t},
 work:function(s){var na=cnum("na"),cl=cnum("cl"),hc=cnum("hc");var ag=na-cl-hc;var al=cnum("al");if(isFinite(al))ag=ag+0.25*(40-al*10);return "Anion gap "+ag.toFixed(0)+", so ("+ag.toFixed(0)+" - 12) / (24 - "+hc+") = "+s.toFixed(2)+"; delta gap = "+(ag-12)+" - (24 - "+hc+") = "+((ag-12)-(24-hc)).toFixed(0)},
 info:["Delta gap = anion gap - 12. Delta ratio = (anion gap - 12) / (24 - bicarbonate).","Ratio under 1: a non anion gap acidosis is also present. 1 to 2: a pure high anion gap acidosis. Over 2: a metabolic alkalosis is also present, or the bicarbonate was already high.","Delta gap over 5 mmol/L points the same way as a ratio over 2; under -5 mmol/L the same way as a ratio under 1.","The baseline gap of 12 is tied to a potassium-included gap in the source, If your laboratory range is different, the ratio shifts."],
 src:[["StatPearls (NIH), anion gap and delta ratio","https://www.ncbi.nlm.nih.gov/books/NBK448090/"],["NEJM review, physiological approach to acid-base disorders (Berend 2014)","https://icu.smhs.gwu.edu/sites/g/files/zaskib1161/files/2025-01/physiological_approach_to_assessment_of-acid-base-distrubances.pdf"]],
 note:"The ratio and the delta gap are read together. Neither is a diagnosis."},
{id:"osm",grp:"Calculations and conversions",name:"Serum osmolality and osmolar gap",use:"Calculated osmolality, and the gap against a measured osmolality.",n:[
 {k:"na",t:"Sodium (mmol/L)",lo:80,hi:200,soft:[110,160]},
 {k:"gl",t:"Glucose",u:[["mg/dL",1],["mmol/L",18.02]],lo:10,hi:3000,soft:[50,600]},
 {k:"bu",t:"BUN",u:[["mg/dL",1],["mmol/L",2.8]],lo:1,hi:300,soft:[5,100]},
 {k:"mo",t:"Measured osmolality (mOsm/kg), optional",lo:100,hi:500,soft:[250,350]}],
 fn:function(){var na=cnum("na"),gl=cnum("gl"),bu=cnum("bu");if(!isFinite(na)||!isFinite(gl)||!isFinite(bu))return null;return 2*na+gl/18+bu/2.8},
 dec:0,runit:"mOsm/kg",
 band:function(s){var t="Calculated osmolality "+s.toFixed(0)+" mOsm/kg. Plasma is usually 275 to 295 mOsm/kg.";var mo=cnum("mo");if(isFinite(mo)){var g=mo-s;t+=" Osmolar gap "+(g>0?"+":"")+g.toFixed(0)+" mOsm/kg. A gap over 10 is usually treated as raised; most gaps fall between -10 and +10."}return t},
 work:function(s){var na=cnum("na"),gl=cnum("gl"),bu=cnum("bu");var w="= 2 x "+na+" + "+gl.toFixed(0)+"/18 + "+bu.toFixed(0)+"/2.8 = "+s.toFixed(0);var mo=cnum("mo");if(isFinite(mo))w+="; gap = "+mo.toFixed(0)+" - "+s.toFixed(0)+" = "+(mo-s).toFixed(0);return w},
 info:["Formula: calculated osmolality = 2 x sodium + glucose/18 + BUN/2.8, all in mg/dL.","Osmolar gap = measured osmolality - calculated osmolality. A gap over 10 is usually treated as raised; about 97% of gaps fall between -10 and +10.","Some laboratories add a 1.15 multiplier to the glucose term. That version is not used here; the plain formula is the one both sources print first."],
 src:[["Medscape, osmolal gap calculator","https://reference.medscape.com/calculator/171/osmolal-gap"],["University of Iowa, pathology handbook, osmolality gap","https://www.healthcare.uiowa.edu/path_handbook/Appendix/Chem/OSMO_GAP.html"]],
 note:"The measured osmolality has to come from your laboratory, on the same sample. The gap is a screen, not a diagnosis."},
{id:"bmi",grp:"Calculations and conversions",name:"Body mass index",use:"Weight for height, with the WHO adult bands. Adults only.",n:[
 {k:"w",t:"Weight",u:[["kg",1],["lb",0.45359237]],lo:2,hi:500,soft:[25,300]},
 {k:"h",t:"Height",u:[["cm",1],["in",2.54]],lo:50,hi:250,soft:[120,220]}],
 fn:function(){var w=cnum("w"),h=cnum("h");if(!isFinite(w)||!isFinite(h)||h<=0)return null;return w/Math.pow(h/100,2)},
 dec:1,runit:"kg/m²",
 band:function(s){return "Adult band: "+(s<18.5?"underweight":(s<25?"normal":(s<30?"overweight":"obesity")))},
 work:function(s){var w=cnum("w"),h=cnum("h");return "= "+w.toFixed(1)+" / ("+ (h/100).toFixed(2)+" x "+(h/100).toFixed(2)+") = "+s.toFixed(1)},
 info:["Formula: BMI = weight in kg / (height in metres squared).","Adult bands: under 18.5 underweight, 18.5 to under 25 healthy weight, 25 to under 30 overweight, 30 or more obesity.","BMI is a population measure. It says nothing about body composition, oedema or ascites."],
 src:[["CDC, adult BMI categories","https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html"],["NIH, National Heart, Lung, and Blood Institute, BMI categories","https://www.nhlbi.nih.gov/health/educational/lose_wt/BMI/bmi_dis.htm"]],
 note:"The CDC and the NIH/NHLBI give the same adult bands. No BMI tool is used for children here."},
{id:"bsa",grp:"Calculations and conversions",name:"Body surface area (Mosteller)",use:"Surface area from height and weight.",n:[
 {k:"w",t:"Weight",u:[["kg",1],["lb",0.45359237]],lo:0.5,hi:500,soft:[3,250]},
 {k:"h",t:"Height",u:[["cm",1],["in",2.54]],lo:30,hi:250,soft:[45,215]}],
 fn:function(){var w=cnum("w"),h=cnum("h");if(!isFinite(w)||!isFinite(h))return null;return Math.sqrt(h*w/3600)},
 dec:2,runit:"m²",
 band:function(s){return "Mosteller estimate of body surface area "+s.toFixed(2)+" m²."},
 work:function(s){var w=cnum("w"),h=cnum("h");return "= square root of ("+h.toFixed(0)+" x "+w.toFixed(1)+" / 3600) = "+s.toFixed(2)+" m². Du Bois: "+(0.007184*Math.pow(h,0.725)*Math.pow(w,0.425)).toFixed(2)+" m²"},
 info:["Formula (Mosteller): body surface area = square root of (height in cm x weight in kg / 3600).","The Du Bois formula is also widely used: 0.007184 x height^0.725 x weight^0.425. The result shows Mosteller; Du Bois is given in the working line.","This is a number for charts and dosing tables that are written per m². It is not a dose."],
 src:[["cancercalc, body surface area (Mosteller)","https://www.cancercalc.com/BSA.php"],["StatPearls (NIH), body surface area (Mosteller and Du Bois)","https://www.ncbi.nlm.nih.gov/books/NBK559005/"]],
 note:"Mosteller RD, simplified calculation of body-surface area, N Engl J Med 1987."},
{id:"ibw",grp:"Calculations and conversions",name:"Ideal body weight (Devine)",use:"Ideal weight from height, for dosing that is written per kg.",n:[
 {k:"h",t:"Height",u:[["cm",1],["in",2.54]],lo:152.4,hi:250,soft:[155,215],bmsg:"The Devine formula is only defined for a height of 60 inches (152.4 cm) or more."}],
 s:[{k:"sx",t:"Sex",o:[["Male",0],["Female",1]]}],
 fn:function(){var h=cnum("h"),sx=parseInt(CS.v.sx,10);if(!isFinite(h)||isNaN(sx))return null;var inch=h/2.54;if(inch<60)return null;return (sx?45.5:50)+2.3*(inch-60)},
 dec:1,runit:"kg",
 band:function(s){return "Ideal body weight "+s.toFixed(1)+" kg by the Devine formula."},
 work:function(s){var h=cnum("h"),sx=parseInt(CS.v.sx,10);var inch=h/2.54;return "= "+(sx?45.5:50)+" + 2.3 x ("+inch.toFixed(1)+" - 60) = "+s.toFixed(1)+" kg"},
 info:["Formula (Devine): men 50 kg + 2.3 kg for each inch over 60 inches; women 45.5 kg + 2.3 kg for each inch over 60 inches.","It needs a height of at least 60 inches (152.4 cm). Below that the formula does not apply, and this tool does not give a result.","It is used for dosing that is written per kg in people who are above their ideal weight. It is not a target weight."],
 src:[["StatPearls (NIH), ideal body weight","https://www.ncbi.nlm.nih.gov/books/NBK557608/"],["AAP, ideal body weight calculation","https://publications.aap.org/pediatriccare/drug-monograph/18/6347/Ideal-Body-Weight-Calculation"]],
 note:"The formula overestimates at tall heights and underestimates at short heights, as StatPearls notes."},
{id:"cg",grp:"Calculations and conversions",name:"Cockcroft-Gault creatinine clearance",use:"Estimated creatinine clearance from age, weight and creatinine.",n:[
 {k:"age",t:"Age (years)",lo:18,hi:120,soft:[18,100]},
 {k:"w",t:"Weight",u:[["kg",1],["lb",0.45359237]],lo:20,hi:400,soft:[35,200]},
 {k:"cr",t:"Serum creatinine",u:[["mg/dL",1],["µmol/L",1/88.4]],lo:0.2,hi:20,soft:[0.4,8]}],
 s:[{k:"sx",t:"Sex",o:[["Male",0],["Female",1]]}],
 fn:function(){var a=cnum("age"),w=cnum("w"),cr=cnum("cr"),sx=parseInt(CS.v.sx,10);if(!isFinite(a)||!isFinite(w)||!isFinite(cr)||cr<=0||isNaN(sx))return null;return ((140-a)*w)/(72*cr)*(sx?0.85:1)},
 dec:1,runit:"mL/min",
 band:function(s){return "Estimated creatinine clearance "+s.toFixed(1)+" mL/min. The equation is from 1976 and uses total body weight; it is not for patients on dialysis."},
 work:function(s){var a=cnum("age"),w=cnum("w"),cr=cnum("cr"),sx=parseInt(CS.v.sx,10);return "= (140 - "+a+") x "+w.toFixed(1)+" / (72 x "+cr.toFixed(2)+")"+(sx?" x 0.85":"")+" = "+s.toFixed(1)+" mL/min"},
 info:["Formula: creatinine clearance = (140 - age) x weight in kg / (72 x serum creatinine), multiplied by 0.85 for women. Creatinine in mg/dL.","This is creatinine clearance, not eGFR. Dosing tables written as CrCl use this equation.","Weight choice changes the result. Total body weight is used here; some protocols use ideal or adjusted weight.","Not for dialysis patients, and least reliable at extremes of weight and in unstable kidney function."],
 src:[["StatPearls (NIH), renal failure drug dose adjustments","https://www.ncbi.nlm.nih.gov/books/NBK560512/"],["MDCalc Scholastica, updated review of the Cockcroft-Gault equation","https://mdcalc.scholasticahq.com/article/154678-updated-review-of-creatinine-clearance-cockcroft-gault-equation"],["University of Colorado, renal dose adjustment protocol","https://medschool.cuanschutz.edu/docs/librariesprovider74/trauma-and-acute-care-surgery-pdfs/sticu-protocols/renal-dose-adjustment-per-pharmacy.pdf"]],
 note:"The National Kidney Foundation now recommends race-agnostic eGFR rather than Cockcroft-Gault for medication decisions, while many dosing tables are still written for CrCl. Both are shown in the app; the choice is the prescriber's."},
{id:"win",grp:"Calculations and conversions",name:"Winters formula (expected PaCO2)",use:"In a metabolic acidosis: the PaCO2 you would expect if it is the only problem.",n:[
 {k:"hc",t:"Bicarbonate (mmol/L)",lo:2,hi:50,soft:[5,30]},
 {k:"pc",t:"Measured PaCO2 (mmHg), optional",lo:5,hi:150,soft:[15,80]}],
 fn:function(){var hc=cnum("hc");if(!isFinite(hc))return null;return 1.5*hc+8},
 dec:0,runit:"mmHg",
 band:function(s){var lo=s-2,hi=s+2;var t="Expected PaCO2 "+s.toFixed(0)+" mmHg, range "+lo.toFixed(0)+" to "+hi.toFixed(0)+". ";var pc=cnum("pc");if(isFinite(pc)){t+=pc>=lo&&pc<=hi?"The measured PaCO2 is inside the expected range, so a single metabolic acidosis fits.":"The measured PaCO2 is outside the expected range, so a second, respiratory disorder is likely."}return t},
 work:function(s){var hc=cnum("hc");return "= 1.5 x "+hc+" + 8 = "+s.toFixed(0)+" mmHg, so "+ (s-2).toFixed(0)+" to "+(s+2).toFixed(0)},
 info:["Formula (Winters): expected PaCO2 = 1.5 x bicarbonate + 8, with a range of plus or minus 2 mmHg.","Enter the measured PaCO2 to see whether the breathing response fits. A value outside the range suggests a mixed disorder.","It applies to a metabolic acidosis that is maximally compensated (12 to 24 hours). It does not say why the acidosis is there."],
 src:[["Merck Manual, Winters formula calculator","https://www.merckmanuals.com/professional/multimedia/clinical-calculator/winters-formula-for-expected-pco2"],["NEJM review, physiological approach to acid-base disorders (Berend 2014)","https://icu.smhs.gwu.edu/sites/g/files/zaskib1161/files/2025-01/physiological_approach_to_assessment_of-acid-base-distrubances.pdf"]],
 note:"Both sources print the same formula and the same plus or minus 2 mmHg."}
,
{id:"fwd",grp:"Calculations and conversions",name:"Free water deficit (high sodium)",use:"How much water is missing when the sodium is high. Volume only, no rate.",n:[
 {k:"w",t:"Weight",u:[["kg",1],["lb",0.45359237]],lo:2,hi:400,soft:[30,200]},
 {k:"na",t:"Sodium (mmol/L)",lo:140.5,hi:200,soft:[145,180],bmsg:"The free water deficit only applies when the sodium is above the goal."},{k:"gn",t:"Goal sodium (mmol/L), 140 if empty",lo:120,hi:150}],
 s:[{k:"tb",t:"Total body water",o:[["Adult male 0.6",0.6],["Adult female 0.5",0.5],["Elderly male 0.5",0.5],["Elderly female 0.45",0.45],["Child 0.6",0.6]]}],
 fn:function(){var w=cnum("w"),na=cnum("na"),tb=parseFloat(CS.v.tb),gn=cnum("gn");if(!isFinite(gn))gn=140;if(!isFinite(w)||!isFinite(na)||!isFinite(tb)||na<=gn)return null;return tb*w*(na/gn-1)},
 dec:1,runit:"L",
 band:function(s){var tb=parseFloat(CS.v.tb);return "Free water deficit "+s.toFixed(1)+" L, with total body water taken as "+tb+" of body weight and "+(isFinite(cnum("gn"))?cnum("gn"):140)+" mmol/L as the goal sodium."},
 work:function(s){var w=cnum("w"),na=cnum("na"),tb=parseFloat(CS.v.tb);return "= "+tb+" x "+w.toFixed(1)+" x ("+na+" / "+(isFinite(cnum("gn"))?cnum("gn"):140)+" - 1) = "+s.toFixed(1)+" L"},
 info:["Formula: free water deficit = fraction of body water x weight in kg x (current sodium / goal sodium - 1), goal 140 unless you enter another.","The body water fraction is a choice: adult male 0.6, adult female 0.5, elderly male 0.5, elderly female 0.45, child 0.6.","This is a volume only. Rapid correction can cause cerebral oedema. The rate, the fluid and the monitoring are decisions for the treating team, and no rate or time plan is shown here.","The equation is known to underestimate body water and free water loss in dehydrated patients."],
 src:[["StatPearls (NIH), hypernatremia (free water deficit)","https://www.ncbi.nlm.nih.gov/books/NBK441960/"],["MDCalc Scholastica, updated free water deficit in hypernatremia","https://mdcalc.scholasticahq.com/article/169695-updated-free-water-deficit-in-hypernatremia"]],
 note:"The two sources give the same formula and differ only in the fractions offered for older patients, which is why the fraction is a choice."},
{id:"aa",grp:"Calculations and conversions",name:"A-a oxygen gradient",use:"Alveolar to arterial oxygen difference, from an arterial blood gas.",n:[
 {k:"f",t:"FiO2 (0.21 to 1.0)",lo:0.21,hi:1,soft:[0.21,1]},
 {k:"pc",t:"PaCO2 (mmHg)",lo:5,hi:150,soft:[15,90]},
 {k:"po",t:"PaO2 (mmHg)",lo:10,hi:600,soft:[40,500]}],
 fn:function(){var f=cnum("f"),pc=cnum("pc"),po=cnum("po");if(!isFinite(f)||!isFinite(pc)||!isFinite(po))return null;return f*(760-47)-pc/0.8-po},
 dec:0,runit:"mmHg",
 band:function(s){return "A-a gradient "+s.toFixed(0)+" mmHg at sea level. The expected gradient rises with age, and the sources do not give one agreed cut-off, so none is printed here."},
 work:function(s){var f=cnum("f"),pc=cnum("pc"),po=cnum("po");return "= "+f+" x (760 - 47) - "+pc+"/0.8 - "+po+" = "+s.toFixed(0)+" mmHg"},
 info:["Formula: alveolar oxygen = FiO2 x (760 - 47) - PaCO2 / 0.8, then A-a gradient = alveolar oxygen - measured PaO2.","760 is the atmospheric pressure at sea level in mmHg and 47 is water vapour pressure at body temperature. The calculation assumes sea level; at altitude the alveolar oxygen is lower and the number will be wrong.","A normal gradient does not rule out hypoxaemia from hypoventilation, and the gradient rises with age and with a higher FiO2."],
 src:[["StatPearls (NIH), alveolar gas equation and A-a gradient","https://www.ncbi.nlm.nih.gov/books/NBK482316/"],["LITFL, A-a gradient","https://litfl.com/a-a-gradient/"]],
 note:"Both sources give the same short form of the alveolar gas equation. The age rule for the expected gradient was not printed in a form that could be quoted, so no expected value is shown."}
,
{id:"qtc",grp:"Calculations and conversions",name:"QTc (Bazett, Fridericia, Framingham)",use:"Corrects the QT interval for the heart rate with three formulas, with sex-specific ranges.",n:[
 {k:"qt",t:"QT interval (ms)",lo:150,hi:800,soft:[300,520]},
 {k:"hr",t:"Heart rate (beats per minute)",lo:20,hi:250,soft:[40,150]}],
 s:[{k:"sx",t:"Sex",o:[["Female",0],["Male",1]]}],
 fn:function(){var qt=cnum("qt"),hr=cnum("hr");if(!isFinite(qt)||!isFinite(hr)||hr<=0)return null;var rr=60/hr;return qt/Math.sqrt(rr)},
 dec:0,runit:"ms",
 band:function(s){var qt=cnum("qt"),hr=cnum("hr");var rr=60/hr;var fr=qt/Math.cbrt(rr),fm=qt+154*(1-rr);var sx=CS.v.sx;var has=sx!==undefined&&sx!=="";var male=String(sx)==="1";
  function lab(v){if(!has)return "";var t=male?(v>=470?"prolonged":v>=450?"borderline":"normal"):(v>=480?"prolonged":v>=460?"borderline":"normal");if(v>=500)t+=", 500 or more: raised risk of ventricular arrhythmia";return " ("+t+")"}
  return "Bazett "+s.toFixed(0)+" ms"+lab(s)+"; Fridericia "+fr.toFixed(0)+" ms"+lab(fr)+"; Framingham "+fm.toFixed(0)+" ms"+lab(fm)+"."+(has?"":" Pick the sex to see the range.")+" Bazett over-corrects at high heart rates."},
 work:function(s){var qt=cnum("qt"),hr=cnum("hr");var rr=60/hr;return "RR = 60 / "+hr+" = "+rr.toFixed(3)+" s; Bazett = "+qt+" / square root of RR; Fridericia = "+qt+" / cube root of RR; Framingham = "+qt+" + 154 x (1 - "+rr.toFixed(3)+") = "+(qt+154*(1-rr)).toFixed(0)+" ms"},
 info:["Bazett: QTc = QT / square root of RR. Fridericia: QTc = QT / cube root of RR. Framingham: QTc = QT + 154 x (1 - RR). RR in seconds = 60 / heart rate.","Ranges: female under 460 normal, 460 to 479 borderline, 480 or more prolonged. Male under 450 normal, 450 to 469 borderline, 470 or more prolonged. 500 or more carries a raised arrhythmia risk. The ranges are for post-puberty to 65 years.","Fridericia and Framingham correct best; Bazett over-corrects at high heart rates.","ESC 2022 long QT diagnosis: 480 or more, or 460 or more with unexplained arrhythmic syncope."],
 src:[["Canadian Journal of Cardiology 2023, QT interval","https://onlinecjc.ca/article/S0828-282X(23)00520-2/fulltext"],["Vandenberk, JAHA 2016, QT correction formulas","https://www.ahajournals.org/doi/full/10.1161/jaha.116.003264"]],
 note:"Measure QT in the same lead and the same way each time."},
{id:"fena",grp:"Calculations and conversions",name:"Fractional excretion of sodium (FENa)",use:"The share of filtered sodium that is excreted, in an oliguric picture.",n:[
 {k:"un",t:"Urine sodium (mmol/L)",lo:1,hi:300,soft:[5,150]},
 {k:"sn",t:"Serum sodium (mmol/L)",lo:80,hi:200,soft:[110,160]},
 {k:"uc",t:"Urine creatinine (same unit as serum)",lo:1,hi:40000,soft:[10,3000]},
 {k:"sc",t:"Serum creatinine (same unit as urine)",lo:0.1,hi:4000,soft:[0.4,15]}],
 fn:function(){var un=cnum("un"),sn=cnum("sn"),uc=cnum("uc"),sc=cnum("sc");if(!isFinite(un)||!isFinite(sn)||!isFinite(uc)||!isFinite(sc)||sn<=0||uc<=0)return null;return (un*sc)/(sn*uc)*100},
 dec:2,runit:"%",
 band:function(s){return "FENa "+s.toFixed(2)+"%. No single cut-off separates the causes, and it is unreliable on diuretics, in chronic kidney disease and when the urine output is not low."},
 work:function(s){var un=cnum("un"),sn=cnum("sn"),uc=cnum("uc"),sc=cnum("sc");return "= ("+un+" x "+sc+") / ("+sn+" x "+uc+") x 100 = "+s.toFixed(2)+" %"},
 info:["Formula: FENa = (urine sodium x serum creatinine) / (serum sodium x urine creatinine) x 100.","The two creatinine values must be in the same unit; they then cancel. Sodium must be in mmol/L on both sides.","It is best used in oliguric acute kidney injury without diuretics. It is unreliable on diuretics, in chronic kidney disease, in obstruction and in glomerular disease, and no single value proves a cause."],
 src:[["Merck Manual, fractional excretion of sodium calculator","https://www.merckmanuals.com/professional/multimedia/clinical-calculator/fractional-excretion-of-sodium"],["MDCalc Scholastica, fractional excretion of sodium, updated review","https://mdcalc.scholasticahq.com/article/143123-fractional-excretion-of-sodium-fena-updated"],["PMC, FENa: an imperfect tool for a flawed question","https://pmc.ncbi.nlm.nih.gov/articles/PMC9269665/"]],
 note:"The third source is a review of the test's limits and is why no cut-off is printed."},
{id:"maint",grp:"Calculations and conversions",name:"Maintenance fluids (4-2-1 rule)",use:"Hourly and daily maintenance volume from weight.",n:[
 {k:"w",t:"Weight",u:[["kg",1],["lb",0.45359237]],lo:1,hi:300,soft:[3,120]}],
 fn:function(){var w=cnum("w");if(!isFinite(w)||w<=0)return null;return w<=10?4*w:(w<=20?40+2*(w-10):60+(w-20))},
 dec:0,runit:"mL/h",
 band:function(s){var w=cnum("w");var day=w<=10?100*w:(w<=20?1000+50*(w-10):1500+20*(w-20));return s.toFixed(0)+" mL per hour, "+day.toFixed(0)+" mL per day, by the 4-2-1 rule (Holliday-Segar). Reference volume only: the fluid type, the rate and any adjustment are the treating team's decision. For children, the AAP advises isotonic maintenance fluid."},
 work:function(s){var w=cnum("w");return w<=10?("= 4 x "+w.toFixed(1)+" = "+s.toFixed(0)+" mL/h"):(w<=20?("= 40 + 2 x ("+w.toFixed(1)+" - 10) = "+s.toFixed(0)+" mL/h"):("= 60 + 1 x ("+w.toFixed(1)+" - 20) = "+s.toFixed(0)+" mL/h"))},
 info:["Per hour: 4 mL/kg for the first 10 kg, 2 mL/kg for the next 10 kg, 1 mL/kg above 20 kg. Per day: 100 mL/kg, then 50 mL/kg, then 20 mL/kg.","This is a reference volume for a patient who needs maintenance fluid. It is not right for resuscitation, for ongoing losses, or for heart, kidney or liver failure without adjustment.","No fluid type is shown here. The AAP advises isotonic maintenance fluid in children; the choice and the rate are the treating team's."],
 src:[["Medscape, maintenance fluid calculations","https://reference.medscape.com/calculator/526/maintenance-fluid-calculations"],["University of Texas Medical Branch, Holliday-Segar and the 4-2-1 rule","https://www.utmb.edu/Pedi_Ed/CoreV2/Fluids/Fluids4.html"]],
 note:"Both sources print the same 4-2-1 and per-day numbers. The rule was derived in 1957 for children and is widely used in adults as well."}

,
{id:"ldl",grp:"Calculations and conversions",name:"LDL cholesterol (Friedewald) and non-HDL",use:"Estimated LDL cholesterol and non-HDL cholesterol from a lipid panel.",n:[
 {k:"tc",t:"Total cholesterol",u:[["mg/dL",1],["mmol/L",38.67]],lo:40,hi:700,soft:[90,400]},
 {k:"hdl",t:"HDL cholesterol",u:[["mg/dL",1],["mmol/L",38.67]],lo:5,hi:150,soft:[15,100]},
 {k:"tg",t:"Triglycerides",u:[["mg/dL",1],["mmol/L",88.57]],lo:10,hi:2500,soft:[40,400]}],
 fn:function(){var tc=cnum("tc"),hdl=cnum("hdl"),tg=cnum("tg");if(!isFinite(tc)||!isFinite(hdl)||!isFinite(tg))return null;var l=tc-hdl-tg/5;return l>0?l:null},
 dec:0,runit:"mg/dL",
 band:function(s){var tc=cnum("tc"),hdl=cnum("hdl"),tg=cnum("tg");var t="LDL cholesterol "+s.toFixed(0)+" mg/dL. Non-HDL cholesterol "+(tc-hdl).toFixed(0)+" mg/dL.";if(tg>400)t+=" Triglycerides are over 400 mg/dL, so this estimate is not reliable; a direct or Martin-Hopkins LDL is preferred.";return t},
 work:function(s){var tc=cnum("tc"),hdl=cnum("hdl"),tg=cnum("tg");return "= "+tc+" - "+hdl+" - ("+tg+" / 5) = "+s.toFixed(0)+" mg/dL. Non-HDL = "+tc+" - "+hdl+" = "+(tc-hdl).toFixed(0)+" mg/dL"},
 info:["Friedewald: LDL cholesterol = total cholesterol - HDL cholesterol - triglycerides / 5, all in mg/dL.","Non-HDL cholesterol = total cholesterol - HDL cholesterol, and it needs no triglyceride limit.","The estimate assumes a fasting sample and is unreliable when triglycerides are above 400 mg/dL. Quest and UR Medicine both moved to newer equations for that reason.","Numbers only. Targets and treatment are decisions for the treating team and are not shown here."],
 src:[["UR Medicine Labs, LDL cholesterol calculation (Friedewald and NIH equations)","https://www.urmc.rochester.edu/MediaLibraries/URMCMedia/urmc-labs/clinical/about-us/documents/lipid-panel-ldl-cholesterol-calculation.pdf"],["Quest Diagnostics, LDL cholesterol calculation FAQ","https://www.questdiagnostics.com/healthcare-professionals/clinical-education-center/faq/faq164"],["StatPearls (NIH), Friedewald equation","https://www.ncbi.nlm.nih.gov/books/NBK500010/"]],
 note:"Both lab sources print the same equation and the same 400 mg/dL triglyceride limit. Unit conversions are the ones in this app's converter (Labcorp and Quest SI tables)."},
{id:"feurea",grp:"Calculations and conversions",name:"Fractional excretion of urea (FEUrea)",use:"An adjunct in acute kidney injury, including patients on diuretics.",n:[
 {k:"scr",t:"Serum creatinine",u:[["mg/dL",1],["micromol/L",1/88.4]],lo:0.2,hi:25,soft:[0.4,8]},
 {k:"ucr",t:"Urine creatinine",u:[["mg/dL",1],["micromol/L",1/88.4]],lo:1,hi:600,soft:[20,300]},
 {k:"sur",t:"Serum urea",u:[["mg/dL as nitrogen",1],["mg/dL as urea",1/2.14],["mmol/L",2.8]],lo:2,hi:400,soft:[7,80]},
 {k:"uur",t:"Urine urea",u:[["mg/dL as nitrogen",1],["mg/dL as urea",1/2.14],["mmol/L",2.8]],lo:10,hi:8000,soft:[200,2500]}],
 fn:function(){var scr=cnum("scr"),ucr=cnum("ucr"),sur=cnum("sur"),uur=cnum("uur");if(!isFinite(scr)||!isFinite(ucr)||!isFinite(sur)||!isFinite(uur)||sur<=0||ucr<=0)return null;return scr*uur/(sur*ucr)*100},
 dec:0,runit:"%",
 band:function(s){return s<35?"Under 35%: the pattern is described as pre-renal.":s>50?"Over 50%: the pattern is described as intrinsic kidney disease.":"35% to 50%: the value falls in neither band."},
 work:function(s){var scr=cnum("scr"),ucr=cnum("ucr"),sur=cnum("sur"),uur=cnum("uur");return "= ("+scr.toFixed(2)+" x "+uur.toFixed(0)+") / ("+sur.toFixed(0)+" x "+ucr.toFixed(0)+") x 100 = "+s.toFixed(0)+" %"},
 info:["Formula: FEUrea = serum creatinine x urine urea / (serum urea x urine creatinine), as a percentage.","Urea comes from labs in two forms, as nitrogen (BUN) and as urea. 1 mg of urea nitrogen is 2.14 mg of urea, and 1 mmol/L of urea is 2.8 mg/dL of urea nitrogen, so pick the form the lab printed.","The 35% and 50% limits are the commonly printed ones. Studies disagree: a cirrhosis cohort found different cut-offs, and larger studies found FEUrea only modestly accurate, not better than FENa overall.","An adjunct only. It does not separate pre-renal states caused by heart or liver disease from true volume depletion, and it says nothing about treatment."],
 src:[["MDCalc Scholastica, fractional excretion of urea review","https://mdcalc.scholasticahq.com/article/168414-fractional-excretion-of-urea-feurea"],["PMC, fractional excretion of urea in cirrhosis with acute kidney injury","https://pmc.ncbi.nlm.nih.gov/articles/PMC6033653/"]],
 note:"The two sources agree on the formula. MDCalc prints the 35% and 50% limits and says accuracy is modest; the cirrhosis study reports its own cut-offs, which is why the bands here are described and not given as a diagnosis."},
{id:"ckd",grp:"Calculations and conversions",name:"CKD GFR category (G1 to G5)",use:"Puts an eGFR value into the KDIGO GFR category.",n:[
 {k:"g",t:"eGFR (mL/min/1.73 m2)",lo:1,hi:200,soft:[5,150]},
 {k:"acr",t:"Albuminuria (ACR, mg/g), optional",lo:0,hi:20000,soft:[0,5000]}],
 fn:function(){var g=cnum("g");return isFinite(g)?g:null},
 dec:0,runit:"mL/min/1.73 m2",
 band:function(s){var t=s>=90?"G1: normal or high (90 or more)":s>=60?"G2: mildly decreased (60 to 89)":s>=45?"G3a: mildly to moderately decreased (45 to 59)":s>=30?"G3b: moderately to severely decreased (30 to 44)":s>=15?"G4: severely decreased (15 to 29)":"G5: kidney failure (under 15)";var ac=cnum("acr");var a=isFinite(ac)?(ac>300?"A3: severely increased (over 300 mg/g)":ac>=30?"A2: moderately increased (30 to 300 mg/g)":"A1: normal to mildly increased (under 30 mg/g)"):"";return t+(a?". Albuminuria "+a:". Add the albuminuria (ACR) for the second axis")+". The category alone is not a diagnosis: CKD needs the finding to last 3 months or more."},
 info:["The GFR categories are G1 90 or more, G2 60 to 89, G3a 45 to 59, G3b 30 to 44, G4 15 to 29 and G5 under 15, all in mL/min/1.73 m2.","This tool does not calculate eGFR. Enter the number your lab reported.","CKD is the GFR category plus the albuminuria category, present for 3 months or more. G1 and G2 only count as CKD when there is other evidence of kidney damage.","No treatment advice and no dosing guidance is shown here."],
 src:[["NIDDK (NIH), identify and evaluate patients with CKD","https://www.niddk.nih.gov/health-information/professionals/clinical-tools-patient-management/kidney-disease/identify-manage-patients/evaluate-ckd"],["KDIGO 2012 clinical practice guideline for CKD (GFR categories)","https://kdigo.org/wp-content/uploads/2017/02/KDIGO_2012_CKD_GL.pdf"]],
 note:"NIDDK and KDIGO print the same GFR bands. Both add the 3-month qualifier and treat albuminuria as a separate category."}

,
{id:"rcri",name:"Revised Cardiac Risk Index (RCRI)",use:"Cardiac risk before non-urgent major non-cardiac surgery. One point per factor.",f:[
 {k:"s",t:"High-risk surgery: intraperitoneal, intrathoracic, or suprainguinal vascular",p:1},
 {k:"i",t:"History of ischaemic heart disease (previous infarction, positive exercise test, chest pain from ischaemia, nitrates, or pathological Q waves)",p:1},
 {k:"h",t:"History of heart failure (pulmonary oedema, bilateral crackles or third heart sound, paroxysmal nocturnal dyspnoea, or pulmonary vascular redistribution on x-ray)",p:1},
 {k:"c",t:"History of cerebrovascular disease (previous transient ischaemic attack or stroke)",p:1},
 {k:"n",t:"On insulin before surgery",p:1},
 {k:"r",t:"Creatinine over 2 mg/dL (176.8 micromol/L) before surgery",p:1}],
 band:function(s){return "Score "+s+" of 6: "+(s===0?"0.4%":s===1?"0.9%":s===2?"6.6%":"11%")+" major cardiac complications."},max:6,
 src:[["MDCalc Scholastica, updated review of the revised cardiac risk index","https://mdcalc.scholasticahq.com/article/154409-updated-review-of-revised-cardiac-risk-index"],["PMC, revised cardiac risk index review (table of the six factors)","https://pmc.ncbi.nlm.nih.gov/articles/PMC11130950/"]],
 note:"Both sources print the same six factors, each worth one point. The original study also excluded urgent surgery, so it is for planned operations."},
{id:"bishop",name:"Bishop score (cervix before induction)",use:"Cervical favourability from five examination findings.",s:[
 {k:"d",t:"Dilatation",o:[["Closed",0],["1 to 2 cm",1],["3 to 4 cm",2],["5 to 6 cm",3]]},
 {k:"e",t:"Effacement",o:[["0 to 30%",0],["40 to 50%",1],["60 to 70%",2],["80% or more",3]]},
 {k:"st",t:"Station",o:[["-3",0],["-2",1],["-1 or 0",2],["+1 or +2",3]]},
 {k:"c",t:"Consistency",o:[["Firm",0],["Medium",1],["Soft",2]]},
 {k:"p",t:"Position",o:[["Posterior",0],["Mid position",1],["Anterior",2]]}],
 band:function(s){return "Total "+s+" of 13. "+(s>8?"Over 8: favourable cervix; induction success is similar to spontaneous labour.":s<=5?"5 or less: unfavourable cervix.":"6 to 8: between the two bands; the source gives no label.")},max:13,
 src:[["NCBI Bookshelf, Nursing Health Promotion, Bishop score table","https://www.ncbi.nlm.nih.gov/books/NBK615337/table/ch10.tab8/?report=objectonly"],["StatPearls (NIH), Bishop score","https://www.ncbi.nlm.nih.gov/books/NBK470368/"]],
 note:"Both sources give the same five parameters and the same 0 to 13 total. Consistency and position have no 3-point option, which is why the maximum is 13."}

,
{id:"pecarn",name:"PECARN head injury rule (children, GCS 14 to 15)",use:"Which children with a minor head injury have a very low risk of a serious brain injury. Choose the age group first; some items apply to one group only.",s:[
 {k:"age",t:"Age group",o:[["Under 2 years",0],["2 years or older",1]]}],
 f:[
 {k:"ms",t:"Altered mental status (GCS 14, agitation, somnolence, repetitive questioning, slow response)",p:0},
 {k:"sk",t:"Palpable skull fracture (under 2) or signs of basilar skull fracture (2 or older)",p:0},
 {k:"loc",t:"Loss of consciousness (under 2: 5 seconds or more; 2 or older: any)",p:0},
 {k:"hem",t:"Under 2 only: scalp haematoma that is not frontal (occipital, parietal or temporal)",p:0},
 {k:"np",t:"Under 2 only: not acting normally according to the parent",p:0},
 {k:"vo",t:"2 or older only: vomiting",p:0},
 {k:"ha",t:"2 or older only: severe headache",p:0},
 {k:"sm",t:"Severe mechanism: vehicle crash with ejection, death of another passenger or rollover; pedestrian or cyclist without a helmet struck by a motor vehicle; fall over 0.9 m (3 ft) if under 2, over 1.5 m (5 ft) if 2 or older; head struck by a high-impact object",p:0}],
 fn:function(){var v=CS.v;if(v.age===undefined||v.age==="")return null;var u=parseInt(v.age,10)===0;var hi=(v.ms||v.sk)?1:0;var n=0;(u?["loc","hem","np","sm"]:["loc","vo","ha","sm"]).forEach(function(k){if(v[k])n++});return hi?100+n:n},
 band:function(s){var u=parseInt(CS.v.age,10)===0;if(s>=100)return "High-risk finding (altered mental status or skull fracture signs): ciTBI risk about "+(u?"4.4%":"4.3%")+". CT or observation is the treating team's decision.";if(s===0)return "Very low risk by this rule: no CT needed by the rule (negative predictive value "+(u?"100%":"99.95%")+").";return "Intermediate risk (about 0.9%): observation or CT by clinical judgement."},
 nomax:true,
 src:[["SAEM, paediatric emergency medicine curriculum, head injury (PECARN criteria both age groups)","https://www.saem.org/about-saem/academies-interest-groups-affiliates2/cdem/for-students/online-education/peds-em-curriculum/head-injury"],["Queensland Paediatric Clinical Guidelines, head injury (PECARN algorithm and definitions)","https://www.childrens.health.qld.gov.au/for-health-professionals/queensland-paediatric-emergency-care-qpec/queensland-paediatric-clinical-guidelines/head-injury"]],
 note:"The rule applies only to GCS 14 to 15. Very low risk needs every age-specific item absent. Items marked for one age group are ignored for the other. The intermediate-risk figure is about 0.9%; the source paper's own table was not extracted, so the app gives no more detail there."}
,

{id:"nexus",name:"NEXUS low-risk criteria (cervical spine)",use:"Blunt trauma: whether the neck can be cleared without imaging by this rule. Tick every criterion that is PRESENT.",f:[
 {k:"m",t:"Posterior midline cervical tenderness",p:1},
 {k:"a",t:"Abnormal alertness (GCS under 15, disorientation, cannot remember three objects at five minutes, or a delayed or inappropriate response)",p:1},
 {k:"i",t:"Evidence of intoxication",p:1},
 {k:"n",t:"Focal neurological deficit",p:1},
 {k:"d",t:"Painful distracting injury",p:1}],
 band:function(s){return s===0?"All five criteria met: low risk by NEXUS. The rule is an aid; clearance is the treating team's decision.":"At least one criterion present: not low risk by NEXUS. The rule says nothing about which images or how soon."},max:5,
 src:[["WakeMed, NEXUS low-risk criteria (with the original study figures)","https://www.wakemed.org/sites/default/files/hg_features/mercury_standard_layout/3037a2eaa594258b78ce165fe7a2110c.pdf"],["2 Minute Medicine, Canadian C-Spine Rule versus NEXUS (NEXUS table)","https://www.2minutemedicine.com/canadian-c-spine-rules-superior-to-nexus-low-risk-criteria-for-detecting-cervical-spine-injuries-classics-series/"],["Radiopaedia, NEXUS criteria","https://radiopaedia.org/articles/nexus-criteria"]],
 note:"Both sources print the same five criteria. The original study reported 99.6% sensitivity. Radiopaedia and the comparison study both note the Canadian C-Spine Rule performed better in head-to-head studies, and that NEXUS may be less reliable over age 65."},
{id:"pedwt",grp:"Calculations and conversions",name:"Paediatric weight estimate (age based)",use:"Estimated weight when a child cannot be weighed. An estimate only.",n:[
 {k:"age",t:"Age (years; use a decimal under 1 year, for example 0.5)",lo:0.08,hi:12,soft:[0.08,12],bmsg:"This estimate is for children from 1 month to 12 years old."}],
 s:[{k:"f",t:"Formula",o:[["UK Resus Council, 1 to 10 years",0],["APLS",1]]}],
 fn:function(){var a=cnum("age");if(!isFinite(a))return null;var f=parseInt(CS.v.f,10)||0;if(!f)return (a>=1&&a<=10)?2*(a+4):null;return a<1?0.5*(a*12)+4:a<=5.99?2*a+8:3*a+7},
 dec:1,runit:"kg",
 band:function(s){var f=parseInt(CS.v.f,10)||0,a=cnum("age");return "Estimated weight "+s.toFixed(1)+" kg by "+(f?"the APLS formula for this age.":"the UK Resus Council formula.")+" This is an estimate, not a measured weight."},
 work:function(s){var a=cnum("age"),f=parseInt(CS.v.f,10)||0;return f?(a<1?"= 0.5 x "+(a*12).toFixed(0)+" months + 4 = ":a<=5.99?"= 2 x "+a+" + 8 = ":"= 3 x "+a+" + 7 = ")+s.toFixed(1)+" kg":"= 2 x ("+a+" + 4) = "+s.toFixed(1)+" kg"},
 info:["UK Resus Council: weight in kg = 2 x (age + 4), for ages 1 to 10 years. Outside that range pick APLS.","APLS: 1 to 12 months = 0.5 x age in months + 4; 1 to 5 years = 2 x age + 8; 6 to 12 years = 3 x age + 7.","The (age + 2) x 3 formula is reported as inaccurate (within 10% only 37% of the time) and is not used.","This is an estimate. No dose or fluid volume is calculated here."],
  note:"Formulas as published by the UK Resus Council and APLS.",src:[["PMC, is the APLS formula applicable (formulas and their accuracy)","https://pmc.ncbi.nlm.nih.gov/articles/PMC3506443/"],["PMC, age-based weight estimation formulas compared","https://pmc.ncbi.nlm.nih.gov/articles/PMC4834587/"]]}
,

{id:"gbs",name:"Glasgow-Blatchford score",use:"Upper GI bleeding: higher score means more risk and a need to admit.",
 n:[{k:"u",t:"Blood urea (mmol/L)",lo:0,hi:100},{k:"h",t:"Haemoglobin (g/dL)",lo:0,hi:25},{k:"s",t:"Systolic BP (mmHg)",lo:0,hi:300},{k:"p",t:"Pulse (beats/min)",lo:0,hi:300}],
 f:[{k:"m",t:"Melaena (black tarry stool)",p:1},{k:"y",t:"Syncope",p:2},{k:"l",t:"Hepatic disease",p:2},{k:"c",t:"Cardiac failure",p:2}],
 s:[{k:"x",t:"Sex (the haemoglobin bands differ)",o:[["Man",1],["Woman",2]]}],
 fn:function(){var u=cnum("u"),h=cnum("h"),sb=cnum("s"),p=cnum("p");if(isNaN(u)||isNaN(h)||isNaN(sb)||isNaN(p)||CS.v.x===undefined||CS.v.x==="")return null;
  var man=String(CS.v.x)==="1",t=0;
  t+=u>25?6:u>=10?4:u>=8?3:u>=6.5?2:0;
  if(h<10)t+=6;else if(man){t+=h<12?3:h<13?1:0}else{t+=h<12?1:0}
  t+=sb<90?3:sb<100?2:sb<110?1:0;
  if(p>=100)t+=1;
  ["m","y","l","c"].forEach(function(k){if(CS.v[k]){t+=k==="m"?1:2}});
  return t},
 band:function(s){return s<=1?"Minimal risk (0 to 1): outpatient care can be considered":s>=6?"Higher risk, admit (6 or more: over 50% risk of needing intervention)":"Higher risk, admit (above 1)"},max:23,
 src:[["Book tables as printed: Davidson's p100 Table 8.1 and Essentials p114 Box 6.6. Not yet checked against a guideline.",""]],
 note:"Urea is in mmol/L only. Bands are used as printed: urea 6.5 to 7.9 = 2, 8 to 9.9 = 3, 10 to 25 = 4, over 25 = 6; Hb men 12 to 12.9 = 1, 10 to 11.9 = 3, under 10 = 6; Hb women 10 to 11.9 = 1, under 10 = 6; systolic 100 to 109 = 1, 90 to 99 = 2, under 90 = 3. The book does not say which band exact values at a boundary fall in; the lower edge of each band is used."},
{id:"rock",name:"Rockall score",use:"Upper GI bleeding: risk of death. Pre-endoscopy part, or full score after endoscopy.",
 s:[{k:"a",t:"Age",o:[["Under 60",0],["60 to 79",1],["80 or more",2]]},
    {k:"sh",t:"Shock",o:[["Pulse under 100 and systolic 100 or more",0],["Pulse 100 or more and systolic 100 or more",1],["Systolic under 100",2]]},
    {k:"co",t:"Comorbidity",o:[["None",0],["Heart failure, ischaemic heart disease or other major illness",2],["Renal failure, liver failure or disseminated malignancy",3]]},
    {k:"d",t:"Endoscopy diagnosis (leave empty before endoscopy)",o:[["Mallory-Weiss tear or no lesion",0],["All other diagnoses",1],["Upper GI malignancy",2]]},
    {k:"st",t:"Major stigmata of recent bleeding (leave empty before endoscopy)",o:[["None or dark spot only",0],["Visible bleeding vessel or adherent clot",2]]}],
 fn:function(){var v=CS.v,g=function(k){return v[k]!==undefined&&v[k]!==""};if(!g("a")||!g("sh")||!g("co"))return null;
  var pre=parseInt(v.a,10)+parseInt(v.sh,10)+parseInt(v.co,10);
  if(!g("d")&&!g("st"))return pre;if(g("d")&&g("st"))return pre+parseInt(v.d,10)+parseInt(v.st,10);return null},
 band:function(s){var v=CS.v,full=v.d!==undefined&&v.d!==""&&v.st!==undefined&&v.st!=="";
  if(!full)return "Pre-endoscopy score "+s+" of 7."+(s===0?" A score of 0 is very low risk.":"")+" Add the endoscopy findings for the full score (maximum 11).";
  var mo=["0.2%","2.4%","5.6%","11%","24.6%","39.6%","48.9%"];return "Full score "+s+" of 11: mortality about "+(s>=7?"50%":mo[s])+". Older grouping: 2 or less low risk, 3 to 5 moderate, 6 or more high."},nomax:1,
 src:[["Rockall score, two secondary sources (batch H record; original Gut 1996 not opened)",""]],
 note:"Pre-endoscopy maximum 7, post-endoscopy maximum 11. The cell points come from two secondary sources that agree; the original 1996 paper was not opened."},
{id:"parkland",grp:"Calculations and conversions",name:"Parkland formula (burn fluids, first 24 hours)",use:"Burns: total fluid for the first 24 hours, from weight and the percentage of body surface burned.",n:[
 {k:"wt",t:"Weight (kg)",lo:1,hi:300,soft:[3,150]},
 {k:"bsa",t:"Burned body surface (%)",lo:1,hi:100,soft:[1,100]},
 {k:"hs",t:"Hours since the burn, optional",lo:0,hi:72,soft:[0,24]}],
 fn:function(){var w=cnum("wt"),b=cnum("bsa");if(!isFinite(w)||!isFinite(b))return null;return 4*w*b},
 dec:0,runit:"mL in 24 h",
 band:function(s){var w=cnum("wt"),h=cnum("hs");var t="Give half in the first 8 hours ("+Math.round(s/2)+" mL) and half in the next 16 hours ("+Math.round(s/2)+" mL). Maintenance fluid is given in addition: normal saline 1.0 to 1.5 mL/kg per hour ("+Math.round(w*1.0)+" to "+Math.round(w*1.5)+" mL per hour for this weight). Formulae are a guide only; aim for urine output of at least 1 mL/kg per hour.";if(isFinite(h)&&h>0)t+=" Hours since the burn: "+h+". More rapid replacement may be needed if the patient arrived late; the book gives no number for this.";return t},
 work:function(s){var w=cnum("wt"),b=cnum("bsa");return "4 mL x "+w+" kg x "+b+"% = "+Math.round(s)+" mL"},
 info:["Formula: 4 mL x weight (kg) x burned body surface (%) = total fluid for 24 hours. Half in the first 8 hours, half in the next 16 hours.","Count only burns deeper than simple redness. In adults use the Rule of Nines; in a child the patient's palm is about 1% of body surface.","Start fluids for a burn over 15% of body surface in an adult, or over 10% in a child, or when other injuries cause low blood volume.","Hartmann's solution (compound sodium lactate) is preferred. Albumin can be considered in extensive deep burns or when resuscitation is delayed.","It is a guide only. Adjust to urine output and the patient's response."],
 src:[["Emergency Medicine textbook, burns chapter. Formula as printed; not yet checked against a guideline.",""]],
 note:"Weight is typed in. Burned area comes from the case if entered."}


];
var CS={id:"",v:{},fromCase:false};
function calcById(id){for(var i=0;i<CALCS.length;i++)if(CALCS[i].id===id)return CALCS[i]}
function calcScore(c){
  if(c.fn)return c.fn();
  var v=CS.v,s=c.base||0;
  (c.f||[]).forEach(function(x){if(x.k&&v[x.k])s+=x.p});
  var miss=false;
  (c.s||[]).forEach(function(x){if(v[x.k]===undefined||v[x.k]===""){miss=true}else s+=parseFloat(v[x.k])});
  if(miss)return null;   (c.n||[]).forEach(function(x){if(x.p&&x.k){if(v[x.k]===undefined||v[x.k]===""){miss=true}else s+=parseFloat(v[x.k])}});   if(miss)return null;   var _any=false;   (c.f||[]).forEach(function(x){if(x.k&&v[x.k])_any=true});   (c.s||[]).forEach(function(x){if(v[x.k]!==undefined&&v[x.k]!=="")_any=true});   (c.n||[]).forEach(function(x){if(x.p&&x.k&&v[x.k]!==undefined&&v[x.k]!=="")_any=true});   if(c.f&&c.f.length&&!_any)return null;
  return s;
}
function calcText(c){
  var s=calcScore(c);if(s===null)return "";
  var _f=calcFmt(c,s);var line=c.name+": "+_f.t+(_f.u?" "+_f.u:"")+(!c.nomax&&c.max?" of "+c.max:"");
  if(c.band&&c.id!=="cha"&&c.id!=="sofa")line+=" ("+c.band(s)+")";
  var bits=[];
  (c.f||[]).forEach(function(x){if(x.k&&CS.v[x.k])bits.push(x.t.split(" (")[0])});
  (c.s||[]).forEach(function(x){var j=-1;x.o.forEach(function(q,qi){if(String(q[1])===String(CS.v[x.k])&&j<0)j=qi});if(j>=0)bits.push(x.t+": "+x.o[j][0])});
  (c.n||[]).forEach(function(n){if(CS.v[n.k]!==undefined&&CS.v[n.k]!=="")bits.push(n.t.replace(/ \(.*/,"")+" "+CS.v[n.k]+(n.u?" "+n.u[parseInt(CS.v[n.k+"_u"]||0,10)||0][0]:""))});
  if(c.cb&&CS.v[c.cb.k])bits.push("dialysis");
  return line+(bits.length?". Inputs: "+bits.join("; "):"")+".";
}
function calcHTML(){
  var h="";
  if(!CS.id){
    return cxlListFull();
  }
  var c=calcById(CS.id);
  (c.n||[]).forEach(function(x){if(x.u&&CS.v[x.k+"_u"]===undefined){var st=null;try{st=localStorage.getItem("wl_u_"+c.id+"_"+x.k)}catch(e){}if(st!==null&&st!=="")CS.v[x.k+"_u"]=st}});
  h+='<button type="button" class="btn mini" data-calc="list">&larr; '+(CS.only?"Back to list":"All calculators")+'</button>';
  h+='<div class="card" style="margin-top:10px"><h2>'+esc(c.name)+' <button type="button" class="btn mini" data-calc="pin">'+(cxlPins().indexOf(c.id)>-1?'Unpin':'Pin')+'</button></h2><div class="small muted">'+esc(c.use)+'</div>';
  (c.n||[]).forEach(function(x){h+='<label class="ccnum"><span>'+esc(x.t)+'</span><span class="ccin"><input type="number" inputmode="decimal" step="any" min="0" data-calc="num" data-k="'+x.k+'" value="'+esc(CS.v[x.k]===undefined?"":CS.v[x.k])+'" aria-label="'+esc(x.t)+'">'+(x.u?'<select data-calc="unit" data-k="'+x.k+'" aria-label="Unit">'+x.u.map(function(u,i){return '<option value="'+i+'"'+((parseInt(CS.v[x.k+"_u"]||0,10)||0)===i?" selected":"")+'>'+esc(u[0])+'</option>'}).join("")+'</select>':"")+'</span></label>'});
  (c.f||[]).forEach(function(x){if(x.h){h+='<div class="small" style="margin:10px 0 4px"><b>'+esc(x.h)+'</b></div>';return}h+='<button type="button" class="lbreq'+(CS.v[x.k]?" on":"")+'" data-calc="tog" data-k="'+x.k+'" aria-pressed="'+(CS.v[x.k]?"true":"false")+'"><span class="ck">'+(CS.v[x.k]?"✓":"")+'</span><span class="tx">'+esc(x.t)+(x.p?' <small>'+(x.p>0?"+":"")+x.p+'</small>':'')+'</span></button>'});
  (c.s||[]).forEach(function(x){if(x.fu!==undefined&&String(CS.v.tu||"0")!==String(x.fu))return;h+='<div class="calsel"><div class="small"><b>'+esc(x.t)+'</b></div><div class="seg">'+x.o.map(function(o,i){var on=String(CS.v[x.k])===String(o[1])&&CS.v[x.k]!==undefined&&CS.v[x.k]!=="";return '<button type="button" class="'+(on?"on":"")+'" data-calc="sel" data-k="'+x.k+'" data-p="'+o[1]+'" aria-pressed="'+on+'">'+esc(o[0])+((c.grp||x.np||c.id==="cp"||c.id==="meld3"||c.id==="egfr")?"":' <small>'+o[1]+'</small>')+'</button>'}).join("")+'</div></div>'});
  if(c.cb)h+='<button type="button" class="lbreq'+(CS.v[c.cb.k]?" on":"")+'" data-calc="tog" data-k="'+c.cb.k+'" aria-pressed="'+(CS.v[c.cb.k]?"true":"false")+'"><span class="ck">'+(CS.v[c.cb.k]?"✓":"")+'</span><span class="tx">'+esc(c.cb.t)+'</span></button>';
  h+='<div class="ccres" id="ccres">'+calcResHTML(c,calcScore(c))+'</div></div>';
  if(c.info)h+='<div class="card"><h2>How it works</h2>'+c.info.map(function(t){return '<div class="small" style="margin-bottom:6px">'+esc(t)+'</div>'}).join("")+'</div>';
  h+='<div class="card"><h2>Sources</h2>'+c.src.map(function(x){return x[1]?'<div class="small"><a href="'+x[1]+'" target="_blank" rel="noopener">'+esc(x[0])+'</a><br><span class="muted" style="word-break:break-all">'+esc(x[1])+'</span></div>':'<div class="small">'+esc(x[0])+'</div>'}).join('<div style="height:6px"></div>')+'<div class="small muted" style="margin-top:8px">'+(CS.pf&&CS.pf.length?'Filled from the case: '+CS.pf.join(', ')+'. Check them.<br>':'')+'Check against your own reference before relying on it.'+(c.note?"<br>"+esc(c.note):"")+'</div></div>';
  return h;
}
function calcCheck(c){
  var v=CS.v,block="",soft="";
  (c.n||[]).forEach(function(n){
    var raw=v[n.k];if(raw===undefined||raw==="")return;
    var x0=parseFloat(raw);if(!isFinite(x0))return;
    var nm=n.t.replace(/ \(.*/,"");
    var un=n.u?n.u[parseInt(v[n.k+"_u"]||0,10)||0][0]:"";
    if(x0<=0){block=nm+" must be a positive number"+(un?", "+un:"")+".";return}
    var x=cnum(n.k);if(!isFinite(x))return;
    var rl=n.u?"":(un?", "+un:"");
    if(n.lo!==undefined&&x<n.lo)block=n.bmsg||(n.hi!==undefined?nm+" must be between "+n.lo+" and "+n.hi+rl+".":nm+" must be "+n.lo+" or more"+rl+".");
    else if(n.hi!==undefined&&x>n.hi)block=n.bmsg||nm+" must be "+n.hi+" or less"+rl+".";
    if(!block&&n.soft&&(x<n.soft[0]||x>n.soft[1]))soft="Implausible - check the value.";
  });
  return {block:block,soft:soft};
}
function calcFmt(c,s){
  var d=(typeof c.dec==="function")?c.dec(s):c.dec;
  var t=(d===undefined||d===null)?String(s):(+s).toFixed(d);
  var u=(typeof c.runit==="function")?c.runit():(c.runit||"");
  return {t:t,u:u};
}
function calcResHTML(c,s){
  var ch=calcCheck(c),out="";
  if(ch.block)return '<div class="small" style="color:#b3261e">'+esc(ch.block)+'</div>';
  if(ch.soft)out+='<div class="small" style="color:#8a5a00;margin-bottom:6px">'+esc(ch.soft)+'</div>';
  if(s===null){var _t=false;(c.f||[]).forEach(function(x){if(x.k&&CS.v[x.k])_t=true});(c.s||[]).forEach(function(x){if(CS.v[x.k]!==undefined&&CS.v[x.k]!=="")_t=true});(c.n||[]).forEach(function(x){if(x.p&&x.k&&CS.v[x.k]!==undefined&&CS.v[x.k]!=="")_t=true});var _ck=!!(c.f&&c.f.length&&!_t);return out+'<div class="small muted">'+(_ck?'Nothing ticked yet - tick the items that apply.':'Answer every field to see the score.')+'</div>';}
  var f=calcFmt(c,s);
  out+='<div class="big2">'+esc(f.t)+(f.u?'<span style="font-size:.5em;opacity:.75"> '+esc(f.u)+'</span>':"")+(!c.nomax&&c.max?'<span> / '+c.max+'</span>':"")+'</div><div>'+esc(c.band(s))+'</div>';
  if(c.work){var w=c.work(s);if(w)out+='<div class="small muted" style="margin-top:6px">'+esc(w)+'</div>'}
  
  out+='<div class="row" style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">'+(CS.fromCase?'<button type="button" class="btn" data-calc="addplan">Add to Plan</button><button type="button" class="btn light" style="color:var(--acc);border:1.5px solid var(--acc);background:transparent" data-calc="addnote">Add to case notes</button><button type="button" class="btn light" style="color:var(--acc);border:1.5px solid var(--acc);background:transparent" data-calc="addsum">Add to summary</button>':'')+'<button type="button" class="btn light" style="color:var(--acc);border:1.5px solid var(--acc);background:transparent" data-calc="copy">Copy result</button></div>';
  return out;
}

function calcOpen(fromCase){
  if(window._dnb){hideNotice();window._dnb=0}
  var sh=document.getElementById("ccsheet");
  if(!sh){sh=document.createElement("div");sh.id="ccsheet";sh.className="sheet hide";sh.setAttribute("role","dialog");sh.setAttribute("aria-label","Calculators");sh.innerHTML='<div class="sheethead"><b>Calculators</b><button class="btn mini" data-calc="close">Done</button></div><div class="sheetbody" id="ccbody"></div>';document.body.appendChild(sh)}
  CS.fromCase=!!fromCase;CS.id="";CS.v={};CS.only=null;CS.pre=null;CS.meta=null;
  document.getElementById("ccbody").innerHTML=calcHTML();
  sh.classList.remove("hide");document.body.style.overflow="hidden";sh.scrollTop=0;
  try{if(!(window.history&&history.state&&history.state.calc))history.pushState({calc:1},"")}catch(e){}
}
function calcClose(){var sh=document.getElementById("ccsheet");if(sh)sh.classList.add("hide");document.body.style.overflow=""}
window.addEventListener("popstate",function(){var sh=document.getElementById("ccsheet");if(sh&&!sh.classList.contains("hide"))calcClose()});
function calcRefresh(){document.getElementById("ccbody").innerHTML=calcHTML();cpCalcTag()}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("button[data-calc]");if(!b)return;
  var a=b.dataset.calc,c=CS.id?calcById(CS.id):null;
  if(a==="openlist"){calcOpen(false)}
  else if(a==="opencase"){calcOpen(true)}
  else if(a==="close"){if(window.history&&history.state&&history.state.calc)history.back();else calcClose()}
  else if(a==="open"){CS.id=b.dataset.id;CS.v=cpCalcPre(CS.id);cxlPrefill(CS.id);try{var _r=JSON.parse(localStorage.getItem("wardlog.recentcalc")||"[]");_r=[CS.id].concat(_r.filter(function(x){return x!==CS.id})).slice(0,5);localStorage.setItem("wardlog.recentcalc",JSON.stringify(_r))}catch(e){}calcRefresh();document.getElementById("ccsheet").scrollTop=0}
  else if(a==="list"){CS.id="";CS.v={};calcRefresh()}
  else if(a==="all"){CXL.showAll=true;CS.only=null;CS.meta=null;CS.id="";CS.v={};calcRefresh()}
  else if(a==="tog"){CS.v[b.dataset.k]=!CS.v[b.dataset.k];calcRefresh()}
  else if(a==="sel"){CS.v[b.dataset.k]=b.dataset.p;calcRefresh()}
  else if(a==="copy"&&c){copyText(calcText(c)).then(function(ok){toast(ok?"Result copied":"Copy failed")})}
  else if(a==="addplan"&&c){
    var tp=calcText(c);if(!tp)return;
    if((draft.plan||[]).indexOf(tp)<0){draft.plan=draft.plan||[];draft.plan.push(tp)}
    if(typeof renderPlan==="function")renderPlan();
    toast("Added to Plan");
  }
  else if(a==="pin"&&c){var _p=cxlPins(),_i=_p.indexOf(c.id);if(_i>-1)_p.splice(_i,1);else _p.unshift(c.id);try{localStorage.setItem("wardlog.pincalc",JSON.stringify(_p.slice(0,8)))}catch(e){}toast(_i>-1?"Unpinned":"Pinned");calcRefresh()}
  else if(a==="addsum"&&c){var _l=cxlSumLine(c);if(!_l)return;draft.sc=(draft.sc||[]).filter(function(x){return x.indexOf(c.name+": ")!==0});draft.sc.push(_l);if(typeof updSum==="function")updSum();toast("Added to summary")}
  else if(a==="addnote"&&c){
    var t=calcText(c);if(!t)return;
    draft.notes=(draft.notes?draft.notes+"\n":"")+t;
    var ta=document.querySelector('textarea[data-f="notes"]');if(ta)ta.value=draft.notes;
    toast("Added to case notes");
  }
});
document.addEventListener("input",function(e){
  var t=e.target;if(!(t.dataset&&(t.dataset.calc==="num"||t.dataset.calc==="unit")))return;
  if(t.dataset.calc==="num")CS.v[t.dataset.k]=t.value;else CS.v[t.dataset.k+"_u"]=t.value;
  var c=calcById(CS.id),r=document.getElementById("ccres");if(r)r.innerHTML=calcResHTML(c,calcScore(c));
});
document.addEventListener("change",function(e){var t=e.target;if(t.dataset&&t.dataset.calc==="unit"){CS.v[t.dataset.k+"_u"]=t.value;try{localStorage.setItem("wl_u_"+CS.id+"_"+t.dataset.k,t.value)}catch(e){}var c=calcById(CS.id),r=document.getElementById("ccres");if(r)r.innerHTML=calcResHTML(c,calcScore(c))}});

/* ===== calculator library (v61) ===== */
var CXL_CATS=[["emergency_trauma","Emergency and Trauma"],["cardiology","Cardiology"],["pulmonology","Pulmonology"],["gastro_hepatology","Gastroenterology and Hepatology"],["nephrology_fluids","Nephrology and Fluids"],["endocrine_metabolic","Endocrine and Metabolic"],["infectious_sepsis","Infectious Disease and Sepsis"],["haem_vascular","Haematology and Vascular"],["neurology","Neurology"],["ob_paeds","Obstetrics and Paediatrics"],["tox_psych","Toxicology and Psychiatry"],["general","General and Conversions"]];
var CXL_RECS=[/*DATA line 7193 len 52564*/];
var CXL_META=[/*DATA line 7194 len 5137*/];
var CXL_LINKS=[/*DATA line 7195 len 5310*/];
var CXL_CHECKED=["parkland","tbsa","ranson","curb","wpe","wdvt","perc","pesi","ag","alv","apgar","bishop","bmi","bsa","ccca","ccna","cg","cha","ckd","cp","egfr","fena","fwd","gbs","gcs","heart","ibw","maint","meld3","nexus","osm","ott","pecarn","pedwt","qsofa","qtc","rcri","rock","sirs","sofa","timi","win"];
var CXL_MAPPED={"qsofa":{"id":"qsofa","output":{"label":"qSOFA (0-3)","formula":"sum of points","bands":[{"range":"0-1","text":"lower risk"},{"range":"2-3","text":"higher risk of prolonged ICU stay or death"}]}},"sirs":{"id":"sirs","output":{"label":"SIRS criteria met (0-4)","formula":"count of yes","bands":[{"range":"0-1","text":"SIRS not met"},{"range":"2-4","text":"SIRS met (2 or more)"}]}},"alv":{"id":"alvarado","output":{"label":"Alvarado (0-10)","formula":"sum of points","bands":[{"range":"under 5","text":"helps rule out"},{"range":"5-6","text":"possible"},{"range":"7-8","text":"probable"},{"range":"9-10","text":"very probable"}]}},"cp":{"id":"child_pugh","output":{"label":"Child-Pugh (5-15)","formula":"sum of points","bands":[{"range":"5-6","text":"class A"},{"range":"7-9","text":"class B"},{"range":"10-15","text":"class C"}]}},"gbs":{"id":"glasgow_blatchford","output":{"label":"Glasgow-Blatchford (0-23)","formula":"sum of points; use hbm if male, hbf if female","bands":[{"range":"0","text":"low risk; outpatient endoscopy possible"},{"range":"under 4","text":"low probability of needing urgent endoscopy"},{"range":"4 or more","text":"not low risk; no further band was read"}]}},"cha":{"id":"cha2ds2vasc","output":{"label":"CHA2DS2-VASc (0-9)","formula":"sum of points","bands":[{"range":"0","text":"0.2% per year"},{"range":"1","text":"0.6%"},{"range":"2","text":"2.2%"},{"range":"3","text":"3.2%"},{"range":"4","text":"4.8%"},{"range":"5","text":"7.2%"},{"range":"6","text":"9.7%"},{"range":"7","text":"11.1%"},{"range":"8","text":"10.8%"},{"range":"9","text":"12.2%"}],"note":"annual unadjusted stroke rates (BC table); the Merck table was the source for the points. Existing library entry: check its points and bands against this."}},"heart":{"id":"heart","output":{"label":"HEART (0-10)","formula":"sum of the 5 scores","bands":[{"range":"0-3","text":"2.5% risk of MI, revascularisation or death; supports early discharge"},{"range":"4-6","text":"20.3%; admit for observation"},{"range":"7-10","text":"72.7%; supports early invasive strategy"}],"note":"Percentages are from the original 2008 cohort. Later validations give lower figures (50-65% for 7 or more on MDCalc)."}},"timi":{"id":"timi","output":{"label":"TIMI (0-7)","formula":"sum of points","bands":[{"range":"0-1","text":"14-day events 4.7%"},{"range":"2","text":"8.3%"},{"range":"3","text":"13.2%"},{"range":"4","text":"19.9%"},{"range":"5","text":"26.2%"},{"range":"6-7","text":"40.9%"}],"levels":"Merck: 1-2 low, 3-4 intermediate, 5-7 high","note":"events = death, MI or urgent revascularisation"}}};
function cxlNum(x){return parseFloat(x)}
function cxlRange(r,s){
  r=String(r).trim();var m;
  if(/^any yes$/i.test(r))return s>=1?1:0;
  if(/^none$/i.test(r))return s<1?1:0;
  if(m=r.match(/^(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)$/))return (s>=+m[1]&&s<=+m[2])?1:0;
  if(m=r.match(/^under (-?\d+(?:\.\d+)?)$/i))return s<+m[1]?1:0;
  if(m=r.match(/^over (-?\d+(?:\.\d+)?)$/i))return s>+m[1]?1:0;
  if(m=r.match(/^(-?\d+(?:\.\d+)?) or more$/i))return s>=+m[1]?1:0;
  if(m=r.match(/^(-?\d+(?:\.\d+)?) or less$/i))return s<=+m[1]?1:0;
  if(m=r.match(/^(-?\d+(?:\.\d+)?)$/))return s===+m[1]?1:0;
  return -1;
}
function cxlBand(rec,s){
  var bands=(rec.output&&rec.output.bands)||[],hit=[],ref=[],unk=false;
  bands.forEach(function(b){var q=cxlRange(b.range,s);if(q===1)hit.push(b.text);else if(q===-1){unk=true;ref.push(b.range+": "+b.text)}});
  var t=hit.length?hit.join("; "):(unk?"":"No band is given for this score.");
  if(unk)t=(t?t+". ":"")+"Reference: "+ref.join("; ");
  return t;
}
function cxlMax(rec){var m=String(rec.output&&rec.output.label||"").match(/\((?:-?\d+(?:\.\d+)? to |-?\d+-)(-?\d+)\)/);return m?+m[1]:0}
function cxlSrc(rec){
  var out=[],t=String(rec.source||""),urls=t.match(/https?:\/\/[^\s;,)]+/g)||[];
  var txt=t.replace(/https?:\/\/[^\s;,)]+/g,"").replace(/[;,]\s*/g," ").replace(/\s+/g," ").trim();
  urls.forEach(function(u,i){out.push([i===0&&txt?txt:"Source "+(i+1),u])});
  if(!urls.length&&txt)out.push([txt,""]);
  return out;
}
function cxlMake(rec){
  var f=[],s=[],n=[];
  (rec.inputs||[]).forEach(function(i){
    if(i.kind==="yesno")f.push({k:i.id,t:i.label+(i.note?" ("+i.note+")":""),p:i.points||0});
    else if(i.kind==="select")s.push({k:i.id,t:i.label+(i.note?" ("+i.note+")":""),o:i.options.map(function(o){return [o.label,o.points]})});
    else if(i.kind==="number")n.push({k:i.id,t:i.label+(i.note?" ("+i.note+")":""),p:1,lo:i.min,hi:i.max});
  });
  var c={id:rec.id,name:rec.name,use:(rec.output&&rec.output.label)||rec.name,f:f,s:s,n:n,max:cxlMax(rec),src:cxlSrc(rec),lbrec:rec,
    note:[rec.note,rec.output&&rec.output.note,rec.output&&rec.output.partial,rec.output&&rec.output.gap,rec.output&&rec.output.adp,rec.output&&rec.output.action,rec.output&&rec.output.advice].filter(Boolean).join(" ")};
  c.band=function(sc){return cxlBand(rec,sc)};
  if(rec.status==="needs_source")c.ns=1;
  var sp=CXL_SPECIAL[rec.id];if(sp)sp(c,rec);
  return c;
}
var CXL_SPECIAL={
  killip:function(c){c.nomax=1;c.band=function(sc){return "Killip class "+["","I","II","III","IV"][sc]+" as selected. No mortality figures are shown."};c.f=[];},
  forrest:function(c,rec){c.nomax=1;c.band=function(sc){var b=rec.output.bands[sc-1];return b?("Forrest "+b.range+": rebleeding risk "+b.text+". "+(rec.output.action||"")):""}},
  news2:function(c){c.nomax=1;c.fn=function(){var v=CS.v,t=0,miss=false;["rr","sbp","hr","loc","t","o2"].forEach(function(k){if(v[k]===undefined||v[k]===""){miss=true}else t+=parseFloat(v[k])});
    var a=v.spo2,b=v.spo2b;if((a===undefined||a==="")&&(b===undefined||b===""))miss=true;else{t+=(a!==undefined&&a!==""?parseFloat(a):0);if(b!==undefined&&b!=="")t+=parseFloat(b)}return miss?null:t};c.band=function(sc){var v=CS.v,one=false;["rr","sbp","hr","loc","t","spo2","spo2b"].forEach(function(k){if(v[k]!==undefined&&v[k]!==""&&parseFloat(v[k])===3)one=true});var t="NEWS2 total "+sc+". ";t+=sc>=7?"7 or more (emergency threshold): emergency assessment by the critical-care team, continuous monitoring, consider level 2 or 3 care.":sc>=5?"5 or more (urgent threshold): immediate medical team response, urgent assessment by a clinician with acute-care competencies, minimum hourly observations, monitored environment.":one?"A single parameter scoring 3: the registered nurse informs the medical team, urgent ward-based review, minimum hourly observations.":sc>=1?"1 to 4: inform the registered nurse, minimum 4 to 6 hourly observations.":"0: minimum 12-hourly observations, routine monitoring.";if(sc>=5&&one)t+=" A single parameter also scored 3.";return t+" Use the SpO2 scale 1 or scale 2 row, not both."}},
  centor_mcisaac:function(c,rec){c.nomax=1;c.fn=null;c.band=function(sc){var v=CS.v,cen=0;["e","n","f","c"].forEach(function(k){if(v[k])cen++});var t="Centor "+cen+": "+(cen<=2?"3-17% likelihood of strep (NICE)":"32-56% (NICE)")+". McIsaac "+sc+": ";var mc={0:"GAS 1-2.5%",1:"5-10%",2:"11-17%",3:"28-35%"};t+=sc<=-1?"below 1% band not given":(sc>=4?"51-53%":mc[sc]);return t}},
  sgarbossa:function(c){c.fn=function(){var v=CS.v;return (v.a?5:0)+(v.b?3:0)+(v.c?2:0)};c.band=function(sc){var mod=!!CS.v.d;var t=sc>=3?"Positive by the original weighted rule (score 3 or more).":"Score below 3 by the original weighted rule.";if(mod)t+=" Smith-modified rule: POSITIVE (the ST/S ratio criterion is met; any single criterion makes the modified rule positive).";else if(sc<3)t+=" If discordant ST elevation is a quarter or more of the S-wave depth in any lead, tick the modified criterion: any single criterion makes the Smith-modified rule positive.";return t}},
  jones2015:function(c,rec){c.nomax=1;c.fn=function(){var v=CS.v;if(v.pop===undefined||v.pop==="")return null;var maj=0,min=0;rec.inputs.forEach(function(i){if(v[i.id]&&i.class==="major")maj++;if(v[i.id]&&i.class==="minor")min++});c._m=[maj,min];return maj};c.f=c.f.map(function(x){x.p=0;return x});c.band=function(){var m=c._m||[0,0],g=!!CS.v.gas;var ok=g&&(m[0]>=2||(m[0]>=1&&m[1]>=2));return (ok?"Criteria met":"Criteria not met")+" for initial rheumatic fever (2015 Jones criteria as entered): "+m[0]+" major, "+m[1]+" minor, evidence of recent group A strep "+(g?"yes":"no")+". A joint or cardiac finding counts once only."};
    c.f.forEach(function(x){var i=rec.inputs.filter(function(q){return q.id===x.k})[0];x.t=(i.class?"("+i.class+") ":"")+x.t})},
  mentzer:function(c){c.f=[];c.s=[];c.nomax=1;c.n=[{k:"mcv",t:"MCV (fL)",lo:20,hi:150},{k:"rbc",t:"Red cell count (x10^12/L)",lo:0.5,hi:10}];c.fn=function(){var m=cnum("mcv"),r=cnum("rbc");if(!isFinite(m)||!isFinite(r)||r<=0)return null;return m/r};c.dec=1;c.band=function(sc){return sc>13?"Over 13: suggests iron deficiency. May mislead if both are present.":sc<13?"Under 13: suggests thalassaemia. May mislead if both are present.":"Exactly 13: the source gives no band."}},
  bwps:function(c){
    c.s.unshift({k:"tu",t:"Temperature unit",np:1,o:[["Fahrenheit",0],["Celsius",1]]});
    c.s.forEach(function(x){if(x.k==="t")x.fu=0});
    c.s.splice(2,0,{k:"tc",t:"Temperature (Celsius)",fu:1,o:[["under 37.2",0],["37.2-37.7",5],["37.8-38.2",10],["38.3-38.8",15],["38.9-39.4",20],["39.5-39.9",25],["40.0 or more",30]]});
    c.fn=function(){var v=CS.v,t=0,any=false;
      (c.s||[]).forEach(function(x){if(x.k==="tu"||x.k==="t"||x.k==="tc")return;var val=v[x.k];if(val===undefined||val==="")return;any=true;t+=parseFloat(val)||0});
      var tk=String(v.tu||"0")==="1"?"tc":"t",tv=v[tk];if(tv!==undefined&&tv!==""){any=true;t+=parseFloat(tv)||0}
      (c.f||[]).forEach(function(x){if(x.k&&v[x.k]){any=true;t+=x.p||0}});
      return any?t:null}},
  mcmahon:function(c){c.nomax=1},
  canadian_ct_head:function(c){c.nomax=1}
};
var CXL_HIDE=["aa","feurea","dg","ldl","canadian_ct_head","csrs","mcmahon"];
var CXL_WN=/needs source|not printed|not copied|not in the book|not read from the source|not shown|not yet checked|verify OCR|\bOCR\b|estimate only|flagged Check source|the source does not print|app range|record only/i;
function cxlClean(t){if(!t)return t;t=t.replace(/(\d)\.(\d)/g,'$1\u0001$2');var m=t.match(/[^.!?]+[.!?]*/g)||[t];return m.filter(function(x){return !CXL_WN.test(x)}).join(' ').replace(/\s+/g,' ').trim().replace(/\u0001/g,'.')}
function cxlCleanSrc(t){if(!t)return t;t=t.replace(/^Book tables? as printed:\s*/,'').replace(/^Formula as printed[.;]?\s*/,'').replace(/;?\s*not yet checked against a guideline\.?/i,'');return cxlClean(t)}
(function(){
  CXL_RECS.forEach(function(r){var c=cxlMake(r);var o=CXL_META[r.id]||{};c.cat=o.cat||r.category;c.cats=o.cats||[c.cat].concat(r.categories_extra||[]);c.kw=(r.keywords||[]).join(" ");CALCS.push(c)});
  CALCS.forEach(function(c){
    var m=CXL_META[c.id]||{};
    if(CXL_MAPPED[c.id]){var _mr=CXL_MAPPED[c.id];c.band=function(sc){return cxlBand(_mr,sc)}}
    if(!c.cat)c.cat=m.cat||"general";
    if(!c.cats)c.cats=[c.cat].concat(m.cats||[]);
    if(!c.kw)c.kw=m.kw||"";
    c.use=cxlClean(c.use||"");c.note=cxlClean(c.note||"");
    if(c.src)c.src=c.src.map(function(x){return [cxlCleanSrc(x[0]),x[1]]}).filter(function(x){return x[0]||x[1]});
    if(c.info)c.info=c.info.map(function(x){return cxlClean(x)}).filter(Boolean);
    if(c.band){var _bd=c.band;c.band=function(sc){return cxlClean(_bd(sc))}}
    if(CXL_HIDE.indexOf(c.id)>-1)c.hold=1;
  });
})();

var CXL={q:"",cat:"",showAll:false};
function cxlCat(k){for(var i=0;i<CXL_CATS.length;i++)if(CXL_CATS[i][0]===k)return CXL_CATS[i][1];return k}
function cxlRow(c){
  var b='';
  return '<button type="button" class="calcrow" data-calc="open" data-id="'+c.id+'"><b>'+esc(c.name)+'</b><small>'+esc(c.use)+'</small>'+b+'</button>';
}
function cxlMatch(c,q){
  var h=(c.name+" "+c.use+" "+(c.kw||"")+" "+c.cats.map(cxlCat).join(" ")+" "+(CXL_LINKS[c.id]||[]).map(function(l){return l.cc}).join(" ")).toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every(function(t){return h.indexOf(t)>-1});
}
function cxlRel(){
  /* returns {tiers:[[],[],[]]} for the open case, or null */
  if(!CS.fromCase||typeof draft==="undefined"||!draft||!draft.cc)return null;
  var cc=draft.cc,top={},any={},cplx=false;
  try{if(cpIs(draft)){cplx=true;var rk=cpRank(draft);rk.top.concat(rk.cant).forEach(function(x){top[x.d.id]=1})}}catch(e){}
  var t1=[],t2=[],t3=[],seen={};
  CALCS.forEach(function(c){
    if(c.hold)return;
    var ls=(CXL_LINKS[c.id]||[]).filter(function(l){return l.cc===cc});
    var t=0;
    if(ls.length){t=3;ls.forEach(function(l){(l.dx||[]).forEach(function(d){if(t>2)t=2;if(top[d])t=1})})}
    var cl=cplx&&CP2&&CP2.CALC?Object.keys(CP2.CALC).filter(function(d){return (CP2.CALC[d]||[]).some(function(e){return (typeof e==="string"?e:e.id)===c.id})}):[];
    if(cl.length){var tt=cl.some(function(d){return top[d]})?1:2;if(!t||tt<t)t=tt}
    if(t)(t===1?t1:t===2?t2:t3).push(c);
  });
  return [t1,t2,t3];
}
function cxlListHTML(){
  var h="",q=(CS.q||"").trim(),rel=cxlRel();
  var vis=CALCS.filter(function(c){return !c.hold&&(!CS.only||CS.only.indexOf(c.id)>-1)});
  if(CS.only){
    return vis.map(cxlRow).join("");
  }
  if(rel&&!CXL.showAll&&!q){
    var names=["Needed for the leading diagnoses","Linked to a diagnosis in this complaint","Linked to this complaint"],n=0;
    var gen=[];
    rel.forEach(function(t,i){var main=t.filter(function(c){return c.cat!=="general"});gen=gen.concat(t.filter(function(c){return c.cat==="general"}));if(main.length){n+=main.length;h+='<div class="small" style="margin:12px 0 6px"><b>'+names[i]+'</b></div>'+main.map(cxlRow).join("")}});
    if(gen.length){n+=gen.length;h+='<div class="small" style="margin:12px 0 6px"><b>General tools</b></div>'+gen.map(cxlRow).join("")}
    if(!n)h+='<p class="hint">No calculators linked to this complaint.</p>';
    return h;
  }
  if(q){
    var r=vis.filter(function(c){return cxlMatch(c,q)});
    return r.length?'<div class="small muted" style="margin:6px 0">'+r.length+' found</div>'+r.map(cxlRow).join(""):'<p class="hint">Nothing matches "'+esc(q)+'".</p>';
  }
  var cat=CXL.cat;
  if(cat){var r2=vis.filter(function(c){return c.cats.indexOf(cat)>-1});return '<div class="small" style="margin:6px 0"><b>'+esc(cxlCat(cat))+'</b> ('+r2.length+')</div>'+r2.map(cxlRow).join("")}
  CXL_CATS.forEach(function(k){
    var r3=vis.filter(function(c){return c.cat===k[0]});if(!r3.length)return;
    h+='<details class="cxlcat"><summary><b>'+esc(k[1])+'</b> <span class="muted">('+r3.length+')</span></summary>'+r3.map(cxlRow).join("")+'</details>';
  });
  var miss=vis.filter(function(c){return !CXL_CATS.some(function(k){return k[0]===c.cat})});
  if(miss.length)h+='<details class="cxlcat"><summary><b>Other</b> ('+miss.length+')</summary>'+miss.map(cxlRow).join("")+'</details>';
  return h;
}
function cxlListFull(){
  var rel=CS.fromCase&&!CS.only?cxlRel():null,h="";
  var _rec=[];if(!CS.only&&!(CS.q||"").trim())try{_rec=JSON.parse(localStorage.getItem("wardlog.recentcalc")||"[]")}catch(e){}
  _rec=_rec.filter(function(id){var x=calcById(id);return x&&!x.hold}).slice(0,5);
  h+='<div class="sfrow" style="margin:0 0 8px"><input type="search" id="ccq" data-calc="q" placeholder="Search calculators" value="'+esc(CS.q||"")+'" style="flex:1;min-width:0" aria-label="Search calculators"></div>';
  if(CS.only)h+='<div class="small" style="margin:0 0 8px"><b>Calculators for '+esc(CS.onlyName||"this diagnosis")+'</b> <button type="button" class="btn mini" data-calc="all">All calculators</button></div>';
  else if(rel)h+='<div class="small" style="margin:0 0 8px"><b>'+(CXL.showAll?"All calculators":"Relevant to this case")+'</b> <button type="button" class="btn mini" data-calc="cxltoggle">'+(CXL.showAll?"Show relevant only":"All calculators")+'</button></div>';
  if(!CS.only&&(!rel||CXL.showAll)){
    h+='<div class="sfrow" style="margin:0 0 8px;overflow-x:auto;white-space:nowrap;flex-wrap:nowrap;display:flex;gap:6px"><button type="button" class="'+(CXL.cat?"":"on")+'" data-calc="cat" data-id="">All</button>'+CXL_CATS.filter(function(k){return CALCS.some(function(c){return !c.hold&&(!CS.only||CS.only.indexOf(c.id)>-1)&&c.cats.indexOf(k[0])>-1})}).map(function(k){return '<button type="button" class="'+(CXL.cat===k[0]?"on":"")+'" data-calc="cat" data-id="'+k[0]+'">'+esc(k[1])+'</button>'}).join("")+'</div>';
  }
  var _pin=cxlPins().filter(function(id){var x=calcById(id);return x&&!x.hold});if(_pin.length)h+='<div class="small" style="margin:0 0 4px"><b>Pinned</b></div><div class="sfrow" style="margin-top:0">'+_pin.map(function(id){return '<button type="button" data-calc="open" data-id="'+esc(id)+'">'+esc(calcById(id).name)+'</button>'}).join('')+'</div>';
  if(_rec.length)h+='<div class="small" style="margin:0 0 4px"><b>Recent</b></div><div class="sfrow" style="margin-top:0">'+_rec.map(function(id){return '<button type="button" data-calc="open" data-id="'+esc(id)+'">'+esc(calcById(id).name)+'</button>'}).join('')+'</div>';
  h+='<div id="cclist">'+cxlListHTML()+'</div>';
  return h;
}

document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("button[data-calc]");if(!b)return;
  var a=b.dataset.calc;
  if(a==="cat"){CXL.cat=b.dataset.id||"";calcRefresh()}
  else if(a==="cxltoggle"){CXL.showAll=!CXL.showAll;calcRefresh()}
});
document.addEventListener("input",function(e){
  var t=e.target;if(!(t.dataset&&t.dataset.calc==="q"))return;
  CS.q=t.value;var el=document.getElementById("cclist");if(el)el.innerHTML=cxlListHTML();
});
(function(){var st=document.createElement("style");st.textContent="details.cxlcat{margin:0 0 6px}details.cxlcat>summary{cursor:pointer;padding:10px 4px;font-size:15px}details.cxlcat[open]>summary{border-bottom:1px solid var(--line,#ddd);margin-bottom:6px}";document.head.appendChild(st)})();


/* v64 prefill from the case's age, sex and vitals */
var CXL_PF={
 qsofa:{r:["rr",function(v){return v>=22}],s:["sbp",function(v){return v<=100}]},
 sirs:{t:["temp",function(v){return v>38||v<36}],h:["hr",function(v){return v>90}],r:["rr",function(v){return v>20}]},
 curb:{r:["rr",function(v){return v>=30}],b:["sbp",function(v){return v<90}],a:["age",function(v){return v>=65}]},
 pesi:{g:["age","num"],m:["sex",function(v){return v==="M"}],p:["hr",function(v){return v>=110}],s:["sbp",function(v){return v<100}],r:["rr",function(v){return v>=30}],t:["temp",function(v){return v<36}],o:["spo2",function(v){return v<90}]},
 perc:{a:["age",function(v){return v>=50}],h:["hr",function(v){return v>=100}],s:["spo2",function(v){return v<95}]},
 wpe:{h:["hr",function(v){return v>100}]},
 alv:{tp:["temp",function(v){return v>=37.3}]},
 timi:{a:["age",function(v){return v>=65}]},
 cg:{age:["age","num"],sx:["sex",{M:"0",F:"1"}]},
 egfr:{g:["age","num"],f:["sex",{M:"0",F:"1"}]},
 gbs:{s:["sbp","num"],p:["hr","num"],x:["sex",{M:"1",F:"2"}]}
};
var CXL_PFN={rr:"respiratory rate",sbp:"systolic BP",hr:"pulse",temp:"temperature",spo2:"SpO2",age:"age",sex:"sex"};
function cxlPrefill(id){
  CS.pf=null;
  var m=CXL_PF[id];if(!m||!CS.fromCase||typeof draft==="undefined"||!draft)return;
  var used={},v=draft.v||{};
  Object.keys(m).forEach(function(k){
    if(CS.v[k]!==undefined&&CS.v[k]!=="")return;
    var s=m[k][0],r=m[k][1],raw=s==="age"?draft.age:s==="sex"?draft.sex:v[s];
    if(raw===undefined||raw===null||String(raw).trim()==="")return;
    if(s==="sex"){
      if(typeof r==="object"){if(r[raw]!==undefined){CS.v[k]=r[raw];used[s]=1}}
      else if(r(raw)){CS.v[k]=true;used[s]=1}
      return;
    }
    var n=parseFloat(raw);if(!isFinite(n))return;
    if(r==="num"){if(id==="cg"&&k==="age"&&n<18)return;CS.v[k]=String(n);used[s]=1}
    else if(r(n)){CS.v[k]=true;used[s]=1}
  });
  var u=Object.keys(used).map(function(x){return CXL_PFN[x]});
  if(u.length)CS.pf=u;
}


var RXD=[/*DATA line 7403 len 81654*/];
var RXCQ={"cq1":"sob","cq2":"abdominal_pain","cq3":"headache","cq4":"syncope","cq5":"hematemesis","cq6":"seizure","cq7":"hemoptysis","cq8":"palpitations","cq9":"cough","cq10":"leg_swelling","cq11":"altered_consciousness","cq12":"vomiting","cq13":"nausea","cq14":"diarrhea","cq15":"jaundice","cq16":"dysphagia","cq17":"melena","cq18":"rectal_bleeding","cq19":"constipation","cq20":"abdominal_distension","cq21":"high_bp","cq22":"low_bp","cq23":"weakness","cq24":"numbness","cq25":"dizziness","cq26":"vertigo","cq27":"dysuria","cq28":"flank_pain","cq29":"hematuria","cq30":"reduced_urine_output","cq31":"urinary_retention","cq32":"fever","cq33":"back_pain","cq34":"joint_swelling","cq35":"joint_pain","cq36":"weight_loss","cq37":"pallor","cq38":"high_sugar","cq39":"low_sugar","cq40":"polyuria","cq41":"polydipsia","cq42":"fatigue","cq43":"rash","cq44":"bleeding_bruising","cq45":"epistaxis","cq46":"poisoning_overdose","cq47":"head_injury","cq48":"fracture","cq49":"allergic_reaction","cq50":"snake_bite","cq51":"animal_bite","cq52":"burn","cq54":"scorpion_sting","cq55":"red_eye","cq56":"visual_loss","cq57":"eye_injury","cq58":"hearing_loss","cq59":"ear_pain_discharge","cq60":"sore_throat","cq61":"facial_weakness","cq62":"confusion_memory","cq63":"burns","cq64":"chest_injury","cq65":"abdominal_trauma","cq66":"neck_injury","cq67":"electrolyte_disorder","cq68":"falls_gait","cq69":"urinary_incontinence","cq70":"stridor_hoarseness","cq71":"tinnitus","cq72":"facial_swelling","cq73":"multiple_injuries","cq74":"heat_cold_drowning","cq75":"electric_shock","cq76":"insomnia","cq77":"itching","cq78":"anxiety","cq79":"hiccups","cq80":"sweating","cq81":"myalgia","cq82":"hives_angioedema","cq83":"acid_base_disorder","cq84":"dental_problem","cq85":"amenorrhoea","cq86":"vaginal_bleeding","cq87":"breast_lump","cq88":"sexual_problems","cq89":"hiv_aids","cq90":"neck_shoulder_pain","cq91":"dyspepsia","cq92":"stroke_tia","cq93":"chronic_pain","cq94":"self_harm","cq95":"violent_patient","cq96":"knee_ankle_injury","cq97":"hand_infection","cq98":"wound_soft_tissue","cq99":"pregnancy_emergency","cq100":"genital_discharge","cq101":"tremor","cq53":"wound","cq102":"groin_lump","cq103":"luts","cq104":"leg_ulcer","cq105":"claudication","cq106":"varicose_veins","cq108":"diabetic_foot","cq109":"neck_lump","cq110":"skin_lesion","cq111":"perianal_abscess","cq112":"raynaud","cq113":"weight_gain","cq114":"daytime_sleepiness","cq115":"postpartum_fever","cq116":"low_mood","cq117":"mania","cq118":"psychosis","cq107":"scrotal_swelling","cp2":"chest_pain"};
var CCPREFX=CCPREF;(function(){for(var p in CCPREFX){var b=CCPREFX[p];if(RXCQ[p]===undefined&&RXCQ[b]!==undefined)RXCQ[p]=RXCQ[b]}})();

function cpRxBtn(dxid,name,crit){
  if(!CP2||!CP2.P)return "";
  var slug=RXCQ[CP2.P];if(!slug)return "";
  var dl=RXD.dx[slug+":"+dxid]||[],cl=RXD.cc[slug]||[];
  if(crit)cl=[];
  var age=parseFloat(draft&&draft.age),sex=draft&&draft.sex;
  function fit(id,isDx){var a=(RXD.e[id]||{}).a||[];
    if(a.indexOf("child")>-1&&!(age>=0&&age<12))return false;
    if(a.indexOf("adult")>-1&&a.indexOf("child")<0&&!(age>=12))return false;
    if(a.indexOf("women")>-1&&sex!=="F")return false;
    if(a.indexOf("hepatic")>-1&&!isDx)return false;
    return true}
  dl=dl.filter(function(i){return fit(i,true)});
  cl=cl.filter(function(i){return dl.indexOf(i)<0&&fit(i,false)});
  if(!dl.length&&!cl.length)return "";
  return '<button type="button" class="btn s mini cpread" data-rx="'+dxid+'" data-rxname="'+esc(name||"")+'"'+(crit?' data-rxcrit="1"':'')+'><i class=ca></i> Rx</button>';
}
function RXPDE(){try{return cpFlags(draft).some(function(f){return f.on&&/ED pill use/i.test(f.label)})}catch(e){return false}}
var RXNITP=/GTN|glyceryl|nitrate|isosorbide/i;
var RXNIT=/nitrate|glyceryl|GTN|Angised|Dinitra|dinitrate|mononitrate|isosorbide/i;
function rxCardHTML(id){
  var e=RXD.e[id];if(!e)return "";
  var _sk=false;try{var _b=parseFloat((draft&&draft.v||{}).sbp);_sk=(!isNaN(_b)&&_b<100);if(!_sk)_sk=cpFlags(draft).some(function(f){return f.on&&/shock/i.test(f.label)})}catch(_x){}
  var _kept=0,_hasNit=false,_pd=RXPDE();
  var h='<div class="rxent"><b>'+esc(e.t)+(e.m?' <span class="rxchk" title="Re-checked page">&#10003;</span>':'')+'</b>';
  for(var i=0;i<e.l.length;i++){var ln=e.l[i];
    var _lt=((ln.b||[]).join(" ")+" "+(ln.g||"")+" "+(ln.f||"")).trim();
    var _isN=RXNIT.test(_lt);
    if(_isN)_hasNit=true;
    if((_sk||_pd)&&_isN)continue;
    _kept++;
    h+='<div class="rxline">';
    if(ln.b&&ln.b.length)h+='<b>'+esc(ln.b.join(" / "))+'</b>';
    if(ln.g)h+=' <span class="muted">'+esc(ln.g)+'</span>';
    if(ln.f)h+=' <span class="muted">'+esc(ln.f)+'</span>';
    if(ln.s)h+='<div class="small">'+esc(ln.s)+'</div>';
    if(ln.u)h+='<div class="small muted">'+esc(ln.u)+'</div>';
    h+='</div>';
  }
  if(!_kept)return "";
  if(_hasNit&&_pd)h+='<div class="small" style="color:#a3341f;margin:2px 0 4px">Nitrates are hidden: ED pill (sildenafil-type) use is ticked. Do not give nitrates.</div>';
  if(_hasNit&&!_sk&&!_pd)h+='<div class="small" style="color:#a3341f;margin:2px 0 4px">Do not give nitrates when the systolic BP is under 100 mmHg or the patient is in shock.</div>';
  if(e.p)h+='<div class="rxpg muted">p. '+e.p+'</div>';
  return h+'</div>';
}
function rxOpen(dxid,name,crit){
  var old=document.getElementById("rxsheet");if(old)old.remove();
  var slug=RXCQ[CP2.P]||"",dxids=RXD.dx[slug+":"+dxid]||[],ccids=(RXD.cc[slug]||[]).filter(function(i){return dxids.indexOf(i)<0});
  var age=parseFloat(draft&&draft.age),sex=draft&&draft.sex;
  function fit(id,isDx){var a=(RXD.e[id]||{}).a||[];
    if(a.indexOf("child")>-1&&!(age>=0&&age<12))return false;
    if(a.indexOf("adult")>-1&&a.indexOf("child")<0&&!(age>=12))return false;
    if(a.indexOf("women")>-1&&sex!=="F")return false;
    if(a.indexOf("hepatic")>-1&&!isDx)return false;
    return true}
  if(crit)ccids=[];
  dxids=dxids.filter(function(i){return fit(i,true)});ccids=ccids.filter(function(i){return fit(i,false)});
   var _sbp=parseFloat((draft&&draft.v||{}).sbp),_shk=(!isNaN(_sbp)&&_sbp<100);
   try{if(!_shk&&typeof cpFlags==="function")_shk=cpFlags(draft).some(function(f){return f.on&&/shock/i.test(f.label)})}catch(e){}
   if(_shk||RXPDE()){var _allN=function(i){var en=RXD.e[i]||{};var ls=en.l||[];if(!ls.length)return false;return ls.every(function(q){return RXNIT.test(((q.b||[]).join(" ")+" "+(q.g||"")+" "+(q.f||"")).trim())})};dxids=dxids.filter(function(i){return !_allN(i)});ccids=ccids.filter(function(i){return !_allN(i)});}
  var h='<div class="rxhead"><b>Suggested Rx &middot; '+esc(name||"")+'</b><button type="button" class="btn mini" data-rxclose="1">Done</button></div>';
  h+='<div class="small muted" style="margin:4px 0 8px">From the prescription book, as printed. A suggestion only - it is not added to the order.</div>';   if(_shk||RXPDE())h+='<div class="small" style="color:#a3341f;margin:0 0 8px">Nitrates are hidden for this case: '+(RXPDE()&&!_shk?'ED pill (sildenafil-type) use is ticked.':'the systolic BP is under 100 mmHg or shock is present, or an ED pill is ticked.')+'</div>';
  if(!dxids.length&&!ccids.length)h+='<div class="small muted">No suggested prescriptions for this yet.</div>';
  if(dxids.length){h+='<div class="lbl">For this diagnosis</div>'+dxids.map(rxCardHTML).join("")}
  if(ccids.length){h+='<div class="lbl" style="margin-top:10px">Wider list for this complaint</div>'+ccids.map(rxCardHTML).join("")}
  var sh=document.createElement("div");sh.id="rxsheet";sh.innerHTML=h;
  document.body.appendChild(sh);
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-rx]");if(b){rxOpen(b.dataset.rx,b.dataset.rxname,!!b.dataset.rxcrit);return}
  var c=e.target.closest&&e.target.closest("[data-rxclose]");if(c){var sh=document.getElementById("rxsheet");if(sh)sh.remove();return}
  if(e.target.closest&&e.target.closest("nav")){var sh2=document.getElementById("rxsheet");if(sh2)sh2.remove()}
});
/* v65 pinned calculators and Add to summary */
function cxlPins(){try{return JSON.parse(localStorage.getItem("wardlog.pincalc")||"[]").filter(function(id){return calcById(id)})}catch(e){return []}}
function cxlSumLine(c){var s=calcScore(c);if(s===null)return "";var f=calcFmt(c,s);return c.name+": "+f.t+(f.u?" "+f.u:"")+(!c.nomax&&c.max?" of "+c.max:"")}

/* app lock */
var LK=(function(){try{return JSON.parse(localStorage.getItem("wardlog.lock")||"null")}catch(e){return null}})();
function lkOn(){return !!(LK&&LK.on&&LK.pin)}
function lkSave(){try{localStorage.setItem("wardlog.lock",JSON.stringify(LK))}catch(e){}}
function lkInert(on){[].slice.call(document.body.children).forEach(function(c){if(c.id==="lkshade"||c.tagName==="SCRIPT")return;if(on){c.setAttribute("inert","");c.setAttribute("aria-hidden","true")}else{c.removeAttribute("inert");c.removeAttribute("aria-hidden")}})}
function lkShade(){
  var d=document.getElementById("lkshade");
  if(!d){
    d=document.createElement("div");d.id="lkshade";d.setAttribute("role","dialog");d.setAttribute("aria-label","YourLog is locked");
    d.innerHTML='<div class="lkbox"><h2 style="margin:0 0 4px">YourLog is locked</h2><p class="small muted" style="margin:0 0 6px">Enter PIN.</p><input id="lkin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="PIN"><div id="lkerr" class="small" style="color:var(--bad);min-height:18px;margin-bottom:10px"></div><button class="btn" id="lkgo" type="button" style="width:100%">Unlock</button><button type="button" id="lkforgot" style="background:none;border:0;color:var(--acc);margin-top:8px;width:100%;min-height:44px;font:inherit;cursor:pointer">Forgot PIN?</button></div>';
    document.body.appendChild(d);
    document.getElementById("lkgo").addEventListener("click",lkTry);
    document.getElementById("lkforgot").addEventListener("click",function(){appChoice("Forgot PIN?","The only way back in is wiping the app, which deletes all cases.",["Wipe and start over","Cancel"],function(i){if(i===0){try{localStorage.clear()}catch(e){}location.reload()}})});
    document.getElementById("lkin").addEventListener("keydown",function(e){if(e.key==="Enter")lkTry()});
  }
  d.classList.remove("hide");document.body.style.overflow="hidden";lkInert(true);document.body.classList.add("lkon");
  setTimeout(function(){var i=document.getElementById("lkin");if(i){i.value="";i.focus()}},60);
}
function lkTry(){
  var i=document.getElementById("lkin"),e=document.getElementById("lkerr");
  if(!i)return;
  if(i.value===LK.pin){var d=document.getElementById("lkshade");if(d)d.classList.add("hide");lkInert(false);document.body.classList.remove("lkon");document.body.style.overflow="";if(e)e.textContent="";lkResetIdle()}
  else{if(e)e.textContent="That PIN is not right.";i.value="";i.focus()}
}
var lkT=null,lkWasHidden=false;
function lkLocked(){var d=document.getElementById("lkshade");return !!(d&&!d.classList.contains("hide"))}
function lkResetIdle(){clearTimeout(lkT);if(!lkOn())return;lkT=setTimeout(function(){if(!lkLocked())lkShade()},5*60*1000)}
function lockHTML(){
  var h='<div class="card"><h2>App lock</h2>';
  if(!lkOn()){
    h+='<p class="small muted" style="margin-top:0">A PIN hides the screen when you leave the app.<br>It does not encrypt your notes.<br><b>If you forget the PIN, the only way back in is wiping the app, which deletes all cases. Keep a backup.</b></p>';
    h+='<div class="lbl">Choose a PIN, 4 to 8 digits</div><input id="lkpin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" style="width:100%;min-height:44px;background:var(--card);color:var(--ink);border:1.5px solid var(--line);border-radius:10px;padding:0 10px"><div id="lkperr" class="small" style="color:var(--bad);min-height:18px;margin-top:4px"></div>';
    h+='<div class="row" style="margin-top:8px"><button class="btn s mini" data-xact="lkset" type="button">Turn on lock</button></div>';
  }else{
    h+='<p class="small muted" style="margin-top:0">Lock is on. It does not encrypt your notes.</p>';
    h+='<div class="lbl">Current PIN</div><input id="lkold" type="password" inputmode="numeric" autocomplete="off" maxlength="8" style="max-width:170px;min-height:44px;background:var(--card);color:var(--ink);border:1.5px solid var(--line);border-radius:10px;padding:0 10px">';
    h+='<div class="lbl">New PIN, or leave empty to turn the lock off</div><input id="lknew" type="password" inputmode="numeric" autocomplete="off" maxlength="8" style="max-width:170px;min-height:44px;background:var(--card);color:var(--ink);border:1.5px solid var(--line);border-radius:10px;padding:0 10px">';
    h+='<div class="row" style="margin-top:8px"><button class="btn s mini" data-xact="lkchg" type="button">Save</button></div>';
  }
  return h+'</div>';
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-xact]");if(!b)return;var a=b.dataset.xact;
  if(a==="lkset"){var p=document.getElementById("lkpin"),v=p?String(p.value).replace(/\D/g,""):"";
    if(v.length<4){var pe=document.getElementById("lkperr");if(pe)pe.textContent="Use 4 to 8 digits";else toast("Use 4 to 8 digits");return}
    LK={on:true,pin:v};lkSave();toast("Lock is on");renderBk();lkResetIdle()}
  else if(a==="lkchg"){var o=document.getElementById("lkold"),n=document.getElementById("lknew");
    if(!o||String(o.value)!==String(LK.pin)){toast("Wrong PIN");return}
    var nv=n?String(n.value).replace(/\D/g,""):"";
    if(!nv){LK=null;try{localStorage.removeItem("wardlog.lock")}catch(e){}toast("Lock is off");renderBk();clearTimeout(lkT);return}
    if(nv.length<4){toast("Use 4 to 8 digits");return}
    LK={on:true,pin:nv};lkSave();toast("PIN changed");renderBk()}
});
["click","keydown","touchstart"].forEach(function(ev){document.addEventListener(ev,function(){lkResetIdle()},{passive:true})});
document.addEventListener("visibilitychange",function(){
  if(document.visibilityState==="hidden"){lkWasHidden=true}
  else{if(lkWasHidden&&lkOn())lkShade();lkWasHidden=false;lkResetIdle()}
});
if(lkOn())lkShade();else lkResetIdle();
applyDir(document);
})();
