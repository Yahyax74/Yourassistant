#!/usr/bin/env node
/* Sex-filter builder (3.11.5). Regenerates sexfilter.js from the reviewed
 * classification below + item/plan/red-flag position rules.
 * Diagnosis lists: independent audit of all 3,352 diagnosis positions
 * (174 structures), reviewed name by name — NOT runtime keywords.
 * Mixed names (MIXED) are split by VAR into sex-specific variants:
 * only the limb(s) that fit the case sex are shown, each variant is a
 * separate exact pick, and a position with no limb for that sex hides.
 * Run: node tools/sexfilter-build.js  (writes sexfilter.js, prints counts) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = scripts.reduce((a, b) => b.length > a.length ? b : a, '');
function lit(name) {
  const marker = 'var ' + name + '='; const a = main.indexOf(marker);
  let i = a + marker.length; while (/\s/.test(main[i])) i++;
  const st = i; let d = 0, s = null, e = false;
  for (; i < main.length; i++) {
    const c = main[i];
    if (s) { if (e) e = false; else if (c === '\\') e = true; else if (c === s) s = null; continue; }
    if (c === '"' || c === "'" || c === '`') { s = c; continue; }
    if (c === '{' || c === '[') d++;
    else if (c === '}' || c === ']') { d--; if (!d) { i++; break; } }
  }
  return main.slice(st, i);
}
const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'cpx2.js'), 'utf8'), { window: w });
const ctx = { window: w, console, IDTEXT: {} }; vm.createContext(ctx);
/* 3.12.0: CPX moved from index.html to cpx.js (size split). */
vm.runInContext(fs.readFileSync(path.join(root, 'cpx.js'), 'utf8') + '\n' +
  main.slice(main.indexOf('if(window.CPX2)for(var _k in window.CPX2)'), main.indexOf('function cpSet(')), ctx);
const CPX = vm.runInContext('CPX', ctx);

const F_NAMES = ["Abnormal uterine bleeding, ovulatory dysfunction", "Abuse during pregnancy", "Adenomyosis", "Adenomyosis or endometriosis", "Adnexal mass (cyst to ovarian cancer)", "Anaemia or iron/folate deficiency in pregnancy", "Asherman syndrome", "Atrophic vaginitis", "Bacterial vaginosis", "Bartholin cyst / abscess", "Bartholin cyst or abscess", "Bleeding disorder causing heavy periods", "Blocked outflow, hidden periods", "Breastfeeding", "Cancer (womb, cervix, ovary)", "Cancer in pregnancy or lactation", "Cervical cancer", "Cervical cancer or precancer", "Cervical ectropion", "Cervical infection or erosion", "Cervical or endometrial cancer", "Cervical or endometrial polyp presenting at introitus", "Cervical shock", "Cervicitis (GC/chlamydia)", "Complete miscarriage", "Contraceptive-related amenorrhoea", "Copper coil related pain and bleeding", "Cystocele / anterior vaginal prolapse", "Diabetes in pregnancy", "Early menopause (40-45)", "Eclampsia", "Ectopic pregnancy", "Ectopic pregnancy or miscarriage", "Endometrial cancer", "Endometrial hyperplasia / EIN", "Endometrial or cervical polyp", "Endometriosis", "Endometriosis / adenomyosis", "Endometritis", "Female arousal disorder", "Fibroid (submucosal)", "Fibroids", "Fibroids / ovarian cyst", "Genitourinary atrophy of menopause", "Genitourinary syndrome of menopause (atrophic vaginitis)", "Genitourinary syndrome of menopause / vaginal atrophy", "Gynaecological cause", "HELLP syndrome", "Hyperemesis gravidarum", "Idiopathic / premenstrual oedema", "Immature cycles in teenagers", "Incomplete miscarriage", "Inevitable miscarriage", "Insufficient breast milk (low lactation)", "Labour, baby coming", "Lactation suppression", "Lactational mastitis", "Leaking membranes (PPROM)", "Lymphangioleiomyomatosis (LAM)", "Medical / treatment-induced ovarian failure", "Menopausal cognitive symptoms", "Menopause", "Menopause / perimenopause", "Menopause-related relative androgen excess", "Miscarriage", "Molar pregnancy", "MRKH / absent womb (M\u00fcllerian agenesis)", "Need for emergency contraception", "Normal ovulation bleed", "Obstetric cholestasis", "Other pregnancy cause (miscarriage, corpus luteum, postpartum infection)", "Outflow obstruction / cervical stenosis", "Ovarian / adnexal malignancy", "Ovarian / adnexal mass", "Ovarian / fallopian tube torsion", "Ovarian cyst rupture or torsion", "Ovarian hyperstimulation syndrome (OHSS)", "Ovarian hyperthecosis (often postmenopausal)", "Ovarian tumour (incl. oestrogen-secreting)", "Ovarian tumour twist", "Ovarian virilising tumour", "Pelvic infection (PID)", "Pelvic inflammatory disease", "Pelvic inflammatory disease / tubo-ovarian abscess", "Pelvic organ prolapse", "Perimenopause", "Perimenopause cycles", "Peripartum cardiomyopathy", "Physiological swelling of pregnancy", "Placenta praevia", "Placenta praevia or abruption", "Placental abruption", "Polycystic ovarian syndrome", "Polycystic ovary syndrome", "Polycystic ovary syndrome / ovulatory dysfunction", "Post-menopause thin lining", "Postpartum depression", "Postpartum pre-eclampsia/eclampsia", "Postpartum psychosis", "Postpartum sepsis", "Postpartum thyroiditis", "Pre-eclampsia", "Pre-eclampsia or eclampsia", "Pre-eclampsia or hypertension in pregnancy", "Pregnancy", "Pregnancy complication needing urgent assessment", "Pregnancy itch (exclude obstetric cholestasis)", "Pregnancy liver disease (HELLP / acute fatty liver / cholestasis)", "Pregnancy or hyperemesis", "Pregnancy rash (PUPPP)", "Pregnancy risk after sexual assault (time-sensitive)", "Pregnancy-associated sleep apnoea", "Pregnancy-related (incl. luteoma, rare)", "Pregnancy-related bleeding", "Pregnancy-related thyroid change", "Pregnant uterus", "Premature ovarian insufficiency / low ovarian reserve", "Premenstrual syndrome", "Premenstrual syndrome / PMDD", "Primary dysmenorrhoea", "Primary ovarian insufficiency", "Procidentia with ulceration or retention", "Rectocele / posterior vaginal prolapse", "Recurrent pregnancy loss cause (separate pathway)", "Recurrent urinary tract infection (women)", "Request to delay menstruation", "Retained or neglected pessary with erosion or infection", "Retained products of conception", "Retained products or placenta (Tissue)", "Routine supplementation in pregnancy", "Ruptured / haemorrhagic ovarian cyst", "Ruptured ectopic pregnancy", "Ruptured ectopic with shock", "Ruptured or haemorrhagic ovarian cyst", "Ruptured ovarian cyst", "Septic abortion", "Severe pre-eclampsia", "Sheehan syndrome", "Silent miscarriage", "Substance use in pregnancy needing joint support", "Surgical menopause", "Threatened miscarriage", "Trauma in pregnancy", "Tubal factor (PID, ectopic, surgery, sterilisation)", "Turner syndrome", "Urethral caruncle or urethral prolapse", "Urethral prolapse", "Uterine atony (Tone)", "Uterine factor (fibroid/polyp/adhesions)", "Uterine fibroids", "Uterine prolapse", "Uterine rupture", "Vaginal infection or atrophy", "Vaginal or cervical malignancy", "Vaginal thrush", "Vaginal vault prolapse (post-hysterectomy)", "Vaginal wall cyst (Gartner or inclusion cyst)", "Vaginismus", "Vaginitis / cervicitis / endometritis", "Vulval / vaginal cause (HSV, Bartholin abscess, lichen)", "Vulval / vaginal lesion or cancer", "Womb lining overgrowth", "Womb prolapse"];
const M_NAMES = ["Acute prostatitis", "Benign prostatic obstruction / urinary retention", "Cancer in undescended testis", "Enlarged prostate", "Enlarged prostate (BPH)", "Epididymal cyst", "Epididymo-orchitis", "Erectile dysfunction", "Gynaecomastia", "Hernia into the scrotum", "Ischaemic priapism", "Klinefelter syndrome", "Low testosterone", "Male breast cancer", "Male hypogonadism (incl. anabolic/testosterone suppression)", "Male hypogonadism / low testosterone", "Male obstructive / ejaculatory / erectile cause", "Male spermatogenic failure (incl. varicocele, undescended, genetic)", "Peyronie disease", "Phimosis or foreskin problem", "Posterior urethral valves (baby)", "Premature ejaculation", "Priapism", "Prostate cancer", "Prostate cancer, spread", "Prostate enlargement or cancer", "Prostatic abscess", "Prostatic enlargement", "Prostatitis", "Recent ejaculation effect", "Retrograde ejaculation", "Sperm granuloma", "TB of the epididymis", "Testicular cancer", "Testicular cancer / mass needing exclusion", "Testicular torsion", "Testicular tumour", "Torted testicular appendage", "Undescended testis", "Varicocele"];
const POS = {"cq102|dx_hydrocele_cord": "m", "cq107|dx_haematocele": "m", "cq107|dx_hydrocele": "m", "cq115|dx_breastabs": "f", "cq115|dx_coagpp": "f", "cq115|dx_gentrau": "f", "cq115|dx_mastitis": "f", "cq120|dx_abscess": "f", "cq120|dx_nipplefiss": "f", "cq120|dx_thrush_vasospasm": "f", "cq121|dx_gdm_pc": "f", "cq139|dx_lipschutz": "f", "cq142|dx_thyroid_systemic": "f", "cq152|dx_hrt": "f", "cq152|dx_urinary_rectal": "f", "cq162|dx_enterocele": "f", "cq162|dx_pelvic_mass": "f", "cq162|dx_retention_uti": "f", "cq164|dx_5ari_masked": "m", "cq164|dx_assay_variation": "m", "cq164|dx_cycling_perineal": "m", "cq164|dx_instrumentation": "m", "cq86|dx_btb": "f", "cq86|dx_ext": "f", "cq86|dx_fb": "f", "cq86|dx_pid": "f", "cq86|dx_poly": "f", "cq86|dx_prec": "f", "cq88|dx_birth": "f"};
const MIXED = ["Adrenal or ovarian tumour", "Anal sphincter injury (obstetric / surgical)", "Androgen-secreting tumour (ovary / adrenal)", "Bladder or prostate cancer", "Drug-induced gynaecomastia / discharge", "Endometriosis / pelvic disease", "Hypertensive crisis / pre-eclampsia", "Infection (UTI, prostatitis)", "Malignancy-related ascites (peritoneal / ovarian / GI)", "Menopause or ageing", "Non-liver ALP: bone growth/disease, healing fracture, placenta", "Normal discharge", "Ovarian or pelvic mass", "Pelvic or gynaecological cause", "Possible urine or prostate cancer", "Postpartum or painless thyroiditis", "Pregnancy or pelvic mass", "Prostate or pelvic cancer", "Pseudoascites (obesity, gas, constipation, bladder, pregnancy, cyst/mass)", "Rectal/vaginal foreign body", "Retained foreign object", "Surgical abdomen or ectopic", "Thin vaginal skin or urethritis", "Torsion (ovary, testis) / PID", "Vaginal infection or pelvic cause"];
const VAR = {
  "cq2|dx_gyn": {m:["Testicular torsion"], f:["Ovarian torsion","Pelvic inflammatory disease (PID)"]},
  "cq3|dx_htn": {m:["Hypertensive crisis"], f:["Hypertensive crisis","Pre-eclampsia"]},
  "cq14|dx_cyc": {m:[], f:["Endometriosis","Other pelvic disease"]},
  "cq19|dx_preg": {m:["Pelvic mass"], f:["Pregnancy","Pelvic mass"]},
  "cq20|dx_pelv": {m:["Pelvic mass"], f:["Ovarian mass","Non-ovarian pelvic mass"]},
  "cq22|dx_surg": {m:["Surgical abdomen"], f:["Surgical abdomen","Ectopic pregnancy"]},
  "cq27|dx_ca": {m:["Bladder cancer","Prostate cancer"], f:["Bladder cancer"]},
  "cq27|dx_vag": {m:[], f:["Vaginal infection","Other pelvic cause"]},
  "cq31|dx_pca": {m:["Prostate cancer","Non-prostate pelvic cancer"], f:["Pelvic cancer"]},
  "cq31|dx_uti": {m:["Urinary tract infection","Prostatitis"], f:["Urinary tract infection"]},
  "cq33|dx_pelvic": {m:[], f:["Gynaecological cause","Other pelvic cause"]},
  "cq69|dx_atro": {m:[], f:["Thin vaginal skin (atrophic vaginitis)"]},
  "cq69|dx_ca": {m:["Possible urinary tract cancer","Possible prostate cancer"], f:["Possible urinary tract cancer"]},
  "cq87|dx_drug": {m:["Drug-induced gynaecomastia"], f:[]},
  "cq88|dx_meno": {m:[], f:["Menopause","Ageing"]},
  "cq100|dx_phys": {m:[], f:["Normal vaginal discharge"]},
  "cq100|dx_fb": {m:[], f:["Retained vaginal foreign object"]},
  "cq113|dx_adrenalca": {m:["Adrenal tumour"], f:["Adrenal tumour","Ovarian tumour"]},
  "cq141|dx_malignancy": {m:["Peritoneal malignancy-related ascites","Gastrointestinal malignancy-related ascites"], f:["Peritoneal malignancy-related ascites","Ovarian malignancy-related ascites","Gastrointestinal malignancy-related ascites"]},
  "cq141|dx_pseudo": {m:["Pseudoascites from obesity","Pseudoascites from bowel gas","Pseudoascites from constipation","Pseudoascites from a distended bladder","Pseudoascites from a cyst","Pseudoascites from a mass"], f:["Pseudoascites from obesity","Pseudoascites from bowel gas","Pseudoascites from constipation","Pseudoascites from a distended bladder","Pseudoascites in pregnancy","Pseudoascites from a cyst","Pseudoascites from a mass"]},
  "cq143|dx_bone_alp": {m:["Raised ALP from bone growth","Raised ALP from bone disease","Raised ALP from a healing fracture"], f:["Raised ALP from bone growth","Raised ALP from bone disease","Raised ALP from a healing fracture","Raised ALP from the placenta in pregnancy"]},
  "cq137|dx_sphincter_injury": {m:["Surgical anal sphincter injury"], f:["Obstetric anal sphincter injury","Surgical anal sphincter injury"]},
  "cq136|dx_rectal_fb": {m:["Rectal foreign body"], f:["Rectal foreign body","Vaginal foreign body"]},
  "cq151|dx_androgen_tumour": {m:["Androgen-secreting adrenal tumour"], f:["Androgen-secreting ovarian tumour","Androgen-secreting adrenal tumour"]},
  "cq163|dx_postpartum_thyroiditis": {m:["Painless thyroiditis"], f:["Postpartum thyroiditis","Painless thyroiditis"]},
  "cq167|dx_pelvic_mass": {m:["Pelvic mass"], f:["Ovarian mass","Non-ovarian pelvic mass"]}
};
const CCF = ["Pregnancy emergency","Pregnancy care and supplements","Postpartum fever or bleeding",
  "Postpartum fever","Postpartum bleeding","Breastfeeding problems","Missed or absent periods",
  "Missed periods","Absent periods","Abnormal vaginal bleeding","Bleeding after the menopause",
  "Period pain","Vaginal bulge or something coming down","Vaginal bulge","Something coming down",
  "Menopausal symptoms"];
const CCM = ["Scrotal swelling or pain","Scrotal swelling","Scrotal pain","High PSA result"];

/* --- history/exam items: reviewed term rules with explicit exclusions.
 * A position is gated only when the label is about the patient's own
 * sex-specific anatomy/event. Partner/family-history/contact items and
 * mixed labels (both-sex terms) stay visible. Difficulty conceiving
 * (cq142) items are couple-based and are not gated. --- */
const F_ITEM = /\b(pregnan\w*|menstru\w*|vagina\w*|vulva\w*|labia\w*|labium|clitoris|spermicide|hymen|cervix|uterus|uterine|ovar\w*|womb|breastfeed\w*|lactation|menopaus\w*|contracept\w*|pessary|endometr\w*|fibroid\w*|ectopic|miscarriage\w*|placenta\w*|postpartum|labour|gynae\w*|obstetric\w*|speculum|episiotomy|hysterectomy|amenorrhoea|dyspareunia|galactorrhoea|tubal|ivf|tampon)\b|\b(missed|late|heavy|irregular|absent|stopped|last|first|around|before|between|with|whole|postpone a|never had a|no) periods?\b|\bperiods (stopped|changed|irregular|becoming)\b|\b(period pain|period cramps|swelling before periods|worse around periods|changes with periods)\b|\b(coil|iud|ius)\b|\b(pill \/ hrt|pill \/ hormones|contraceptive pill|on the pill|combined pill|stopped the pill|hrt or the pill|pregnant or on the pill|clot risk \(pill)\b|\b(cervical (motion|excitation|screening|lesion|mass|shock|stenosis|polyp|infection|erosion|ectropion|cancer|intraepithelial))\b|\b(smear abnormal|abnormal smear|pap smear)\b|\b(vaginal births|childbirth|recently delivered|delivered in last|recent delivery)\b/i;
const M_ITEM = /\b(prostate|prostatic|testis|testic\w*|scrot\w*|penis|penile|erection\w*|erectile|ejaculat\w*|foreskin|psa|semen|sperm\b|gynaecomastia|balanitis|priapism|varicocele|phimosis|peyronie)\b|\b(ed pill|sildenafil-type)\b|\b(low libido \/ erectile)\b/i;
const ITEM_EXCLUDE = /\b(partner|wife|husband|family|mother|sister|father|brother|contacts?|in family)\b|either partner|long period|period sober|bladder or prostate|prostate or pelvic|pelvic cancer|pelvic mass|pelvic surgery|testis, breast|prostate, breast|breast, prostate|previous cancer \(breast|erectile\/urinary|genital \/ scrotal|known cancer elsewhere|tampon or wound|anal warts/i;
function itemSex(P, label) {
  if (P === 'cq142') return ''; /* couple-based complaint */
  if (ITEM_EXCLUDE.test(label)) return '';
  const f = F_ITEM.test(label), m = M_ITEM.test(label);
  if (f && m) return ''; /* mixed label: keep visible to both */
  return f ? 'f' : m ? 'm' : '';
}
/* --- plan rows: only rows that are themselves a sex-specific order/pathway.
 * Long compound rows that merely mention pregnancy/prostate among shared
 * actions stay visible (gating would hide the shared actions too). --- */
const F_PLAN = /^(pregnancy test|urine pregnancy test|high vaginal swab|transvaginal ultrasound|treat pid|empirical pid|topical oestrogen|vaginal moisturisers|gynaecology for prolapse|combined oral contraceptive|ovarian reserve|early pregnancy assessment|diabetes in pregnancy|fetal monitoring|urgent obstetric|same-day obstetric|hrt \/ menopause|fluconazole in pregnancy|do not use oral fluconazole in pregnancy|smear, colposcopy|pap smear|fertility\/gynae urgently|hormonal treatment discussion for cyclical|pelvic ultrasound; tubal|anti-androgen|pregnancy test if|pregnancy test first|speculum|pelvic examination and ultrasound, sti screen, gynaecology|pelvic floor physiotherapy, perineal|hrt discussion with contraindications, vaginal oestrogen|urgent gynaecology|periods stopped before age 40|discuss hrt benefits|treat genitourinary syndrome|protect bone and heart:.*cervical and breast screening|confirm the pattern clinically: menopause|offer non-hormonal options.*menopause|pregnancy test, speculum)/i;
const M_PLAN = /^(psa\b|psa and|psa before|rectal exam and psa|urgent scrotal|night erection|targeted tests; no routine night-erection|urology referral, testicular|behavioural techniques, screen erectile|urgent senior \/ specialist assessment for testicular)/i;
function planSex(label) {
  const f = F_PLAN.test(label), m = M_PLAN.test(label);
  if (f && m) return '';
  return f ? 'f' : m ? 'm' : '';
}
/* --- red flags: sex-specific label, except mixed labels whose other limb
 * is shared/critical (ruptured aneurysm, child/anticoagulated, suicidal). --- */
const RF_EXCLUDE = /ruptured aneurysm or ectopic|child, pregnant, or anticoagulated|pregnant, no spleen or immunocompromised|suicidal thoughts, pregnancy or|sexual assault within pep/i;
const F_RF = /\b(pregnan\w*|ectopic|menopause|periods?|uterus|cervix|pessary|endometrium|womb|labour|postpartum|miscarriage)\b/i;
const M_RF = /\b(prostate|testis|testic\w*|scrot\w*|psa|erectile|priapism|erections?)\b/i;
function rfSex(label) {
  if (RF_EXCLUDE.test(label)) return '';
  const f = F_RF.test(label), m = M_RF.test(label);
  if (f && m) return '';
  return f ? 'f' : m ? 'm' : '';
}

const seen = {}, IPOS = {}, PPOS = {}, RPOS = {};
let dxTot = 0, dxF = 0, dxM = 0;
const Fset = new Set(F_NAMES), Mset = new Set(M_NAMES);
for (const cc in CPX) {
  const C = CPX[cc]; if (seen[C.P]) continue; seen[C.P] = cc;
  for (const d of C.DX || []) {
    dxTot++;
    const sx = POS[C.P + '|' + d.id] || (Fset.has(d.name) ? 'f' : Mset.has(d.name) ? 'm' : '');
    if (sx === 'f') dxF++; else if (sx === 'm') dxM++;
  }
  for (const x of (C.H || []).concat(C.E || [])) {
    if (x.gate && x.gate.sex) continue;
    const sx = itemSex(C.P, x.label); if (sx) IPOS[C.P + '|' + x.id] = sx;
  }
  for (const p of C.PL || []) {
    if (p.gate && p.gate.sex) continue;
    const sx = planSex(p.l); if (sx) PPOS[C.P + '|' + p.l] = sx;
  }
  (C.RF || []).forEach((r, i) => {
    if (r.gate && r.gate.sex) return;
    const sx = rfSex(r.label); if (sx) RPOS[C.P + '|' + i] = sx;
  });
}
function obj(o) { return '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(o[k])).join(',') + '}'; }
function nameObj(list) { return '{' + list.slice().sort().map(n => JSON.stringify(n) + ':1').join(',') + '}'; }
const out = '/* Sex classification data (3.11.4) — generated by tools/sexfilter-build.js\n' +
  ' * from a reviewed audit of all ' + dxTot + ' diagnosis positions (174 structures):\n' +
  ' * ' + dxF + ' female-only + ' + dxM + ' male-only positions. Mixed names (MIXED)\n' +
  ' * split by VAR into sex-specific exact variants; blank sex hides nothing.\n' +
  ' * F/M: diagnosis names. POS: position overrides "P|dxid" -> f/m.\n' +
  ' * IPOS/PPOS/RPOS: history-exam / plan / red-flag positions -> f/m.\n' +
  ' * CCF/CCM: complaints that cannot be chosen for a male/female patient.\n' +
  ' * Do not edit by hand; edit the builder and regenerate. */\n' +
  'window.SEXF={F:' + nameObj(F_NAMES) + ',M:' + nameObj(M_NAMES) +
  ',POS:' + obj(POS) + ',IPOS:' + obj(IPOS) + ',PPOS:' + obj(PPOS) + ',RPOS:' + obj(RPOS) +
  ',CCF:' + JSON.stringify(CCF) + ',CCM:' + JSON.stringify(CCM) +
  ',MIXED:' + JSON.stringify(MIXED) + ',VAR:' + JSON.stringify(VAR) + '};\n';
fs.writeFileSync(path.join(root, 'sexfilter.js'), out);
console.log({ structures: Object.keys(seen).length, dxTot, dxF, dxM,
  fNames: F_NAMES.length, mNames: M_NAMES.length, pos: Object.keys(POS).length,
  ipos: Object.keys(IPOS).length, ppos: Object.keys(PPOS).length, rpos: Object.keys(RPOS).length,
  mixedVar: Object.keys(VAR).length, bytes: out.length });
