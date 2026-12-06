# Diagnosis id audit (behaviour at ca03de5, unchanged in 39e06d9; after = 2.16.173)

Pathways: 122. (pathway, dx id) pairs: 1932. Distinct dx ids: 1076. Ids carrying more than one name: 283.

Before = what the Rx sheet showed for a 34-year-old. "wider" = prescriptions shown only because they belong to the complaint, not to the diagnosis (the sibling fallback). "own" = baked prescription keyed to this diagnosis. "lib" = Rxology post linked by the composite key. After: only own/lib remain.

| dx id | name | pathways | before | after |
|---|---|---|---|---|
| dx_aaa | Ruptured aortic aneurysm | cq2 | wider | none |
| dx_aaa | Ruptured aortic aneurysm | cq28 | wider | none |
| dx_aaa | Aortic aneurysm or dissection | cq33 | wider | none |
| dx_abd | Abdominal or urinary source | cq32 | wider | none |
| dx_abd | Belly organ injury with chest injury | cq64 | none | none |
| dx_abd | Belly organ injury | cq73 | wider | none |
| dx_abd | Belly cause (abscess, gallbladder, pancreas, liver) | cq79 | none | none |
| dx_abd | Penetrating abdominal injury | cq53 | none | none |
| dx_abr | Corneal abrasion | cq57 | none | none |
| dx_abr | Placental abruption | cq99 | none | none |
| dx_abs | Lung abscess | cq9 | wider | none |
| dx_abs | Dental abscess | cq84 | own + wider | own |
| dx_abs | Breast abscess or mastitis | cq87 | lib 133,166 | lib 133,166 |
| dx_abscess | Neck abscess | cq109 | none | none |
| dx_abscess | Perianal abscess | cq111 | lib 133 | lib 133 |
| dx_ach | Achalasia | cq16 | none | none |
| dx_ach | Achalasia or food-pipe motility | cq91 | wider | none |
| dx_acs | Heart attack / ACS | cp2 | own + lib 369 + wider | own + lib 369 |
| dx_acs | Heart attack / ischaemia | cq1 | lib 369 + wider | lib 369 |
| dx_acs | Heart attack | cq78 | lib 369 + wider | lib 369 |
| dx_acute | Acute blood loss | cq37 | wider | none |
| dx_acute | Acute urticaria | cq49 | own + lib 277 + wider | own + lib 277 |
| dx_acute | Acute stress reaction | cq78 | wider | none |
| dx_acute | Acute hives (allergy) | cq82 | own + lib 277 + wider | own + lib 277 |
| dx_acute | Acute HIV infection | cq89 | none | none |
| dx_acute | Acute limb ischaemia | cq105 | none | none |
| dx_adr | Adrenal insufficiency | cq36 | wider | none |
| dx_adr | Adrenal tumour or hyperplasia | cq85 | wider | none |
| dx_airway | Upper airway obstruction | cq49 | wider | none |
| dx_airway | Airway blocked | cq73 | wider | none |
| dx_alc | Alcohol withdrawal / intoxication | cq6 | wider | none |
| dx_alc | Alcoholic hepatitis | cq15 | wider | none |
| dx_alc | Alcohol or drugs masking injury | cq47 | none | none |
| dx_alc | Alcohol use | cq78 | wider | none |
| dx_alc | Alcohol | cq79 | none | none |
| dx_alc | Alcohol, tobacco, caffeine | cq91 | wider | none |
| dx_alc | Alcohol intoxication | cq95 | none | none |
| dx_ana | Anaphylaxis, angioedema | cq43 | lib 376 + wider | lib 376 |
| dx_ana | Anaphylaxis | cq78 | lib 376 + wider | lib 376 |
| dx_ana | Anaphylaxis | cq82 | lib 376 + wider | lib 376 |
| dx_anaem | Anaemia | cq1 | lib 113 + wider | lib 113 |
| dx_anaem | Anaemia | cq42 | own + lib 113 + wider | own + lib 113 |
| dx_anaem | Anaemia / hypovolaemia | cq8 | wider | none |
| dx_anaem | Acute blood loss or severe anaemia | cq62 | wider | none |
| dx_anal | Anal cancer / perianal Crohn | cq18 | wider | none |
| dx_anal | Painful anus (fissure, abscess, piles) | cq19 | lib 125,126 + wider | lib 125,126 |
| dx_anaph | Anaphylaxis / inhaled object | cq1 | lib 376 + wider | lib 376 |
| dx_anaph | Anaphylaxis | cq22 | lib 376 + wider | lib 376 |
| dx_anaph | Anaphylaxis | cq49 | own + lib 376 + wider | own + lib 376 |
| dx_ang | Swelling of throat (allergy, ACE inhibitor) | cq70 | lib 85 | lib 85 |
| dx_ang | Angioedema or allergy | cq72 | none | none |
| dx_ang | Angioedema with airway risk | cq82 | own + lib 85 + wider | own + lib 85 |
| dx_angio | Angiodysplasia | cq18 | wider | none |
| dx_angio | Angio-oedema without hives | cq49 | wider | none |
| dx_anx | Anxiety / hyperventilation | cp2 | wider | none |
| dx_anx | Anxiety / hyperventilation | cq1 | wider | none |
| dx_anx | Anxiety after a bite | cq50 | none | none |
| dx_anx | Anxiety | cq76 | wider | none |
| dx_anx | Anxiety or psychogenic | cq79 | none | none |
| dx_anx | Anxiety or panic | cq80 | wider | none |
| dx_anx | Severe anxiety | cq94 | wider | none |
| dx_arr | Arrhythmia / heart block | cp2 | wider | none |
| dx_arr | Arrhythmia / heart block | cq4 | none | none |
| dx_arr | Arrhythmia | cq1 | wider | none |
| dx_arr | Arrhythmia | cq25 | wider | none |
| dx_arr | Dangerous heart rhythm | cq67 | wider | none |
| dx_arr | Heart rhythm injury | cq75 | none | none |
| dx_arr | Heart rhythm problem | cq78 | wider | none |
| dx_asth | Asthma or wheeze (not upper airway) | cq70 | none | none |
| dx_asth | Asthma | cq78 | wider | none |
| dx_asthma | Asthma (acute) | cq1 | own + lib 80,380 + wider | own + lib 80,380 |
| dx_asthma | Asthma / cough-variant | cq9 | own + wider | own |
| dx_asthma | Asthma attack | cq49 | lib 80,380 + wider | lib 80,380 |
| dx_atn | Acute tubular necrosis | cq30 | none | none |
| dx_atn | Recovering acute tubular necrosis | cq40 | wider | none |
| dx_atn | Recovering acute tubular necrosis | cq41 | wider | none |
| dx_atro | Thin vaginal skin or urethritis | cq69 | wider | none |
| dx_atro | Post-menopause thin lining | cq86 | none | none |
| dx_atro | Atrophic vaginitis | cq100 | lib 153 + wider | lib 153 |
| dx_auto | Autoimmune / Wilson / Budd-Chiari | cq15 | wider | none |
| dx_auto | Autonomic symptoms of low sugar | cq39 | wider | none |
| dx_auto | Autonomic storm | cq54 | none | none |
| dx_auto | Lupus or dermatomyositis | cq72 | none | none |
| dx_b12 | B12 deficiency or cord degeneration | cq24 | own | own |
| dx_b12 | B12 or folate deficiency | cq37 | own | own |
| dx_b12 | B12 or folate deficiency | cq42 | wider | none |
| dx_bact | Invasive bacterial infection | cq14 | wider | none |
| dx_bact | Bacterial conjunctivitis | cq55 | own + lib 193,195 + wider | own + lib 193,195 |
| dx_bact | Bacterial pneumonia | cq89 | none | none |
| dx_bcc | Rodent ulcer (BCC) | cq104 | none | none |
| dx_bcc | Basal cell carcinoma | cq110 | none | none |
| dx_benign | Benign thunderclap or exertional headache | cq3 | wider | none |
| dx_benign | Simple, short-lived hiccups | cq79 | none | none |
| dx_benign | Benign mole or lesion | cq110 | none | none |
| dx_bite | Insect bite or sting | cq72 | lib 278,287 | lib 278,287 |
| dx_bite | Bites or stings | cq77 | own + lib 278,287 + wider | own + lib 278,287 |
| dx_bite | Bite wound | cq98 | wider | none |
| dx_bleed | Intracranial bleed / stroke | cq3 | wider | none |
| dx_bleed | Bleeding / shock | cq4 | none | none |
| dx_bleed | Stroke / brain bleed | cq6 | wider | none |
| dx_bleed | Bleeding disorder / anticoagulant | cq18 | wider | none |
| dx_bleed | Haemorrhage (hidden) | cq22 | own + wider | own |
| dx_bleed | Brain haemorrhage | cq23 | own + wider | own |
| dx_bleed | Bleeding into the joint | cq48 | wider | none |
| dx_bleed | Bleeding disorder | cq54 | none | none |
| dx_bleed | Brain bleed, stroke or tumour | cq62 | wider | none |
| dx_bleed | Bleeding ulcer or GI bleed | cq91 | wider | none |
| dx_bleed | Major haemorrhage | cq53 | none | none |
| dx_bone | Septic arthritis or discitis | cq32 | wider | none |
| dx_bone | Bone pain: tumour, infection, osteonecrosis | cq35 | wider | none |
| dx_bone | Bone disease or hyperparathyroid | cq81 | own + wider | own |
| dx_bph | Prostatic enlargement | cq31 | own + lib 127 | own + lib 127 |
| dx_bph | Enlarged prostate | cq76 | lib 127 + wider | lib 127 |
| dx_bph | Enlarged prostate (BPH) | cq103 | lib 127 | lib 127 |
| dx_brainstem | Brainstem or thalamic lesion | cq24 | wider | none |
| dx_brainstem | Brainstem lesion or tumour at ear nerve | cq61 | none | none |
| dx_bronch | Bronchiectasis | cq1 | own + wider | own |
| dx_bronch | Bronchiectasis | cq9 | own + wider | own |
| dx_bronch | Chronic chest disease | cq7 | none | none |
| dx_bull | Pemphigus, pemphigoid | cq43 | own + wider | own |
| dx_bull | Blistering skin disease | cq77 | own + wider | own |
| dx_ca | Lung cancer / chest mass | cq1 | wider | none |
| dx_ca | Oesophageal / gastric cancer | cq5 | wider | none |
| dx_ca | Oesophageal / gastric cancer | cq17 | wider | none |
| dx_ca | Lung cancer | cq7 | none | none |
| dx_ca | Lung cancer | cq9 | wider | none |
| dx_ca | Hypercalcaemia / uraemia | cq12 | wider | none |
| dx_ca | Hypercalcaemia / uraemia | cq13 | wider | none |
| dx_ca | Colorectal cancer | cq14 | wider | none |
| dx_ca | Pancreatic / biliary cancer | cq15 | wider | none |
| dx_ca | Oesophageal cancer | cq16 | none | none |
| dx_ca | Bladder or prostate cancer | cq27 | wider | none |
| dx_ca | Malignancy | cq36 | wider | none |
| dx_ca | Malignancy | cq42 | wider | none |
| dx_ca | Hypercalcaemia | cq40 | wider | none |
| dx_ca | Hypercalcaemia | cq41 | wider | none |
| dx_ca | Throat or mouth cancer | cq60 | wider | none |
| dx_ca | Possible urine or prostate cancer | cq69 | wider | none |
| dx_ca | Voice box cancer | cq70 | none | none |
| dx_ca | Malignancy with high calcium | cq79 | none | none |
| dx_ca | Cancer-related | cq81 | wider | none |
| dx_ca | Lymphoma or cancer | cq82 | wider | none |
| dx_ca | Breast cancer | cq87 | none | none |
| dx_ca | Cancer pain | cq93 | own + wider | own |
| dx_ca2 | GI cancer | cq12 | wider | none |
| dx_ca2 | GI cancer | cq13 | wider | none |
| dx_ca2 | Hypercalcaemia | cq36 | wider | none |
| dx_calc | High calcium | cq19 | wider | none |
| dx_calc | Calcific tendonitis or bursitis | cq90 | none | none |
| dx_cancer | GI cancer | cq2 | wider | none |
| dx_cancer | Anorectal cancer | cq111 | none | none |
| dx_cardiac | Cardiac effect of anaemia | cq37 | wider | none |
| dx_cardiac | Heart failure or angina at night | cq76 | wider | none |
| dx_cardio | Cardiogenic shock (MI, arrhythmia) | cq22 | wider | none |
| dx_cardio | Heart, lung or leg arteries limit walking | cq68 | none | none |
| dx_cath | Catheter-associated infection | cq27 | wider | none |
| dx_cath | Catheter-associated bleeding | cq29 | wider | none |
| dx_cauda | Cauda equina syndrome | cq23 | wider | none |
| dx_cauda | Cauda equina syndrome | cq24 | wider | none |
| dx_cauda | Cauda equina syndrome | cq33 | wider | none |
| dx_cauda | Cauda equina or cord lesion | cq31 | wider | none |
| dx_cauda | Cauda equina or cord compression | cq69 | wider | none |
| dx_cauda | Cauda equina lesion | cq111 | none | none |
| dx_cell | Cellulitis | cq10 | lib 134 + wider | lib 134 |
| dx_cell | Cellulitis or erysipelas | cq72 | lib 134 | lib 134 |
| dx_cer | Cerebellar or hydrocephalus | cq68 | none | none |
| dx_cer | Cerebellar bleed | cq92 | wider | none |
| dx_cerv | Cervical infection or erosion | cq86 | none | none |
| dx_cerv | Cervicitis (GC/chlamydia) | cq100 | lib 145 + wider | lib 145 |
| dx_cfx | Neck bone injury | cq90 | none | none |
| dx_cfx | Compound fracture | cq98 | wider | none |
| dx_chest | Chest infection | cq32 | own + wider | own |
| dx_chest | Penetrating chest injury | cq53 | none | none |
| dx_chol | Cholangitis / stones | cq15 | lib 410 + wider | lib 410 |
| dx_chol | Cholinergic poisoning | cq46 | own + lib 393 + wider | own + lib 393 |
| dx_chol | Cholesteatoma or middle ear disease | cq58 | none | none |
| dx_chol | Middle ear disease or cholesteatoma | cq61 | none | none |
| dx_chol | Bile duct blockage or liver disease | cq77 | own + wider | own |
| dx_chol | AIDS gall bladder or bile duct disease | cq89 | none | none |
| dx_chol | Gall bladder pain | cq90 | none | none |
| dx_chron | Chronic organ disease | cq36 | wider | none |
| dx_chron | Anaemia of chronic disease | cq37 | wider | none |
| dx_chron | Chronic idiopathic urticaria | cq49 | own + lib 277 + wider | own + lib 277 |
| dx_chron | Chronic hives | cq82 | own + lib 277 + wider | own + lib 277 |
| dx_chron | Long-term illness | cq88 | wider | none |
| dx_circ | Circumferential burn, limb or chest | cq52 | none | none |
| dx_circ | Tight burn (escharotomy) | cq63 | wider | none |
| dx_ckd | Renal parenchymal or renal artery disease | cq21 | wider | none |
| dx_ckd | Chronic kidney disease | cq30 | none | none |
| dx_ckd | Obstructive uropathy with renal failure | cq31 | wider | none |
| dx_ckd | Kidney disease | cq37 | wider | none |
| dx_clot | Bleeding disorder / anticoagulants | cq7 | none | none |
| dx_clot | Clot colic or papillary necrosis | cq28 | wider | none |
| dx_cn | Cyanide poisoning | cq52 | lib 397 | lib 397 |
| dx_cn | Cranial nerve involvement | cq54 | none | none |
| dx_cn | Cyanide from fumes | cq63 | lib 397 + wider | lib 397 |
| dx_cns | Stroke or multiple sclerosis | cq58 | none | none |
| dx_cns | Brain infection or tumour | cq79 | none | none |
| dx_cns | Hypothalamus or spinal lesion | cq80 | wider | none |
| dx_co | Carbon monoxide poisoning | cq3 | lib 396 + wider | lib 396 |
| dx_co | Carbon monoxide poisoning | cq25 | wider | none |
| dx_co | Carbon monoxide poisoning | cq42 | wider | none |
| dx_co | Carbon monoxide poisoning | cq46 | lib 396 + wider | lib 396 |
| dx_co | Carbon monoxide poisoning | cq52 | none | none |
| dx_co | Carbon monoxide | cq11 | lib 396 + wider | lib 396 |
| dx_co | Carbon monoxide | cq62 | wider | none |
| dx_co | Carbon monoxide | cq63 | wider | none |
| dx_coag | Coagulopathy / liver failure | cq5 | wider | none |
| dx_coag | Coagulopathy / liver failure | cq17 | wider | none |
| dx_coag | Anticoagulant or bleeding disorder | cq29 | wider | none |
| dx_coag | Bleeding disorder | cq86 | none | none |
| dx_coel | Malabsorption (coeliac) | cq37 | wider | none |
| dx_coel | Coeliac / malabsorption | cq42 | wider | none |
| dx_comp | Compartment syndrome | cq10 | wider | none |
| dx_comp | Compartment syndrome | cq48 | wider | none |
| dx_comp | Compartment syndrome | cq50 | none | none |
| dx_comp | Compartment syndrome | cq96 | none | none |
| dx_comp | Compartment syndrome | cq98 | wider | none |
| dx_comp | Complete miscarriage | cq99 | none | none |
| dx_comp | Crush injury, compartment syndrome | cq53 | none | none |
| dx_conn | Conn, Cushing or ectopic ACTH | cq21 | wider | none |
| dx_conn | Fragile skin or vessels | cq44 | wider | none |
| dx_copd | COPD flare | cq1 | lib 381 + wider | lib 381 |
| dx_copd | COPD / chronic bronchitis | cq9 | own + lib 49,381 + wider | own + lib 49,381 |
| dx_cord | Spinal cord injury | cq19 | wider | none |
| dx_cord | Spinal cord injury | cq66 | none | none |
| dx_cord | Spinal cord lesion | cq23 | wider | none |
| dx_cord | Spinal cord lesion | cq24 | wider | none |
| dx_cord | Cord or cauda equina (neurogenic) | cq30 | none | none |
| dx_cord | Vocal cord nerve palsy | cq70 | none | none |
| dx_crc | Colorectal cancer | cq18 | wider | none |
| dx_crc | Colon or rectal cancer | cq19 | wider | none |
| dx_crypto | Blocked outflow, hidden periods | cq85 | wider | none |
| dx_crypto | Cryptococcal meningitis | cq89 | none | none |
| dx_ctd | Connective tissue disease | cq81 | wider | none |
| dx_ctd | Vasculitis, serum sickness, lupus | cq82 | wider | none |
| dx_cts | Carpal tunnel (median nerve) | cq24 | wider | none |
| dx_cts | Carpal tunnel syndrome | cq112 | none | none |
| dx_cush | Cushing or steroid effect | cq72 | none | none |
| dx_cush | Cushing or adrenal disease | cq78 | wider | none |
| dx_cush | Cushing syndrome | cq113 | none | none |
| dx_cyst | Neurocysticercosis (brain cyst) | cq6 | lib 77,107 + wider | lib 77,107 |
| dx_cyst | Cystitis (lower UTI) | cq27 | own + lib 58,110,161 + wider | own + lib 58,110,161 |
| dx_cyst | Cystitis / UTI | cq29 | own + lib 58,110 + wider | own + lib 58,110 |
| dx_cyst | Cyst | cq87 | none | none |
| dx_deep | Tendon, joint or bone injury | cq51 | none | none |
| dx_deep | Deep dermal burn | cq52 | none | none |
| dx_deep | Deep neck or mouth-floor infection | cq60 | wider | none |
| dx_deep | Hidden deep tissue damage | cq75 | none | none |
| dx_deep | Deep palm or web space infection | cq97 | wider | none |
| dx_dehyd | Dehydration and shock | cq38 | wider | none |
| dx_dehyd | Uncompensated water loss | cq40 | wider | none |
| dx_dehyd | Uncompensated water loss | cq41 | wider | none |
| dx_dem | Dementia (Alzheimer, vascular, Lewy) | cq62 | own + lib 65 | own + lib 65 |
| dx_dem | Dementia or psychosis | cq78 | wider | none |
| dx_dep | Dependency / immobility | cq10 | wider | none |
| dx_dep | Depression mimicking dementia | cq62 | wider | none |
| dx_dep | Depression | cq76 | own + wider | own |
| dx_dep | Depression | cq78 | own + wider | own |
| dx_dep | Depression | cq94 | own | own |
| dx_dep | Depression | cq114 | none | none |
| dx_dep | Depression, anxiety, somatisation | cq93 | wider | none |
| dx_diet | Low fibre, fluid, routine change | cq19 | own + wider | own |
| dx_diet | Missed meal or exercise | cq39 | wider | none |
| dx_diet | Diet, ecstasy | cq41 | wider | none |
| dx_diet | Eating habits | cq91 | wider | none |
| dx_disc | Disc herniation, sciatica | cq33 | own + lib 62 + wider | own + lib 62 |
| dx_disc | Neck disc or nerve root | cq90 | none | none |
| dx_dka | DKA / HHS | cq12 | wider | none |
| dx_dka | DKA / HHS | cq13 | wider | none |
| dx_dka | Diabetic ketoacidosis | cq38 | wider | none |
| dx_dka | High sugar emergency (DKA, HHS) | cq62 | wider | none |
| dx_dka | Diabetic or alcoholic ketoacidosis | cq83 | none | none |
| dx_dm | Diabetic autonomic neuropathy | cq19 | wider | none |
| dx_dm | Diabetic autonomic neuropathy | cq31 | wider | none |
| dx_dm | Diabetes | cq36 | wider | none |
| dx_dm | Diabetes | cq42 | wider | none |
| dx_dm | Diabetes | cq88 | wider | none |
| dx_dm | Diabetes | cq93 | wider | none |
| dx_dm | Diabetes mellitus | cq40 | own | own |
| dx_dm | Diabetes mellitus | cq41 | own | own |
| dx_dm | Diabetes or sugar-related palsy | cq61 | none | none |
| dx_dm | Type 1 diabetes related | cq85 | wider | none |
| dx_drug | Drug-induced bleed | cq5 | wider | none |
| dx_drug | Drug-induced bleed | cq17 | wider | none |
| dx_drug | Cocaine / inhaled drugs | cq7 | none | none |
| dx_drug | Drug-induced oedema | cq10 | wider | none |
| dx_drug | Drug, alcohol or toxin | cq12 | wider | none |
| dx_drug | Drug, alcohol or toxin | cq13 | wider | none |
| dx_drug | Drugs and alcohol | cq14 | wider | none |
| dx_drug | Drug / toxin liver injury | cq15 | wider | none |
| dx_drug | Drug-induced | cq19 | wider | none |
| dx_drug | Drug-induced | cq31 | wider | none |
| dx_drug | Drug-induced | cq79 | none | none |
| dx_drug | Drug or liquorice induced | cq21 | wider | none |
| dx_drug | Drug effect, ototoxic or alcohol | cq25 | wider | none |
| dx_drug | Drug or alcohol effect | cq26 | wider | none |
| dx_drug | Drug fever or toxidrome | cq32 | wider | none |
| dx_drug | Drug-related | cq36 | wider | none |
| dx_drug | Drug-induced hyperglycaemia | cq38 | wider | none |
| dx_drug | Drugs, alcohol, over-training | cq42 | wider | none |
| dx_drug | Anticoagulant or antiplatelet effect | cq44 | wider | none |
| dx_drug | Anticoagulant or antiplatelet effect | cq45 | wider | none |
| dx_drug | Medicine effect | cq68 | none | none |
| dx_drug | Medicine effect | cq80 | wider | none |
| dx_drug | Medicine (aspirin, quinine, diuretics) | cq71 | none | none |
| dx_drug | Medicine side effect | cq77 | wider | none |
| dx_drug | Drug or stimulant | cq78 | wider | none |
| dx_drug | Drug reaction | cq82 | own + lib 288 + wider | own + lib 288 |
| dx_drug | Drug-induced lump | cq87 | none | none |
| dx_drug | Drug or substance effect | cq88 | wider | none |
| dx_drug | Drug-caused dyspepsia | cq91 | own | own |
| dx_drug | Drug intoxication | cq95 | none | none |
| dx_drug | Sedating drug effect | cq114 | none | none |
| dx_dry | Non-venomous or dry bite | cq50 | lib 404 | lib 404 |
| dx_dry | Dry skin or ageing | cq77 | own + wider | own |
| dx_dvt | Deep vein thrombosis | cq10 | wider | none |
| dx_dvt | Deep vein thrombosis | cq115 | none | none |
| dx_dvt | New leg clot (DVT) | cq106 | none | none |
| dx_ect | Extrasystoles | cq8 | wider | none |
| dx_ect | Ectopic pregnancy | cq86 | none | none |
| dx_ect | Ectopic pregnancy | cq99 | none | none |
| dx_ecz | Eczema or psoriasis | cq43 | own + lib 275,283 + wider | own + lib 275,283 |
| dx_ecz | Eczema | cq77 | own + lib 275,283 + wider | own + lib 275,283 |
| dx_eff | Pleural effusion / chest tumour | cp2 | wider | none |
| dx_eff | Pleural effusion | cq1 | wider | none |
| dx_endo | Thyroid / Addison / other endocrine | cq14 | wider | none |
| dx_endo | Infective endocarditis | cq32 | wider | none |
| dx_endo | Infection after eye surgery | cq55 | wider | none |
| dx_endo | Infection after eye surgery | cq56 | wider | none |
| dx_endo | Thyroid, diabetes or calcium | cq77 | wider | none |
| dx_endo | Endocarditis or sepsis | cq80 | wider | none |
| dx_endo | Thyroid, diabetes or lipid myopathy | cq81 | wider | none |
| dx_endo | Endometriosis | cq99 | none | none |
| dx_epi | Epilepsy (known or new) | cq6 | own + lib 87 | own + lib 87 |
| dx_epi | Epiglottitis | cq70 | lib 82 | lib 82 |
| dx_epi | Temporal lobe epilepsy | cq78 | wider | none |
| dx_ess | Essential hypertension | cq21 | own + wider | own |
| dx_ess | Essential tremor | cq101 | own + wider | own |
| dx_ext | Pressure from outside | cq16 | none | none |
| dx_ext | Bleeding not from the vagina | cq86 | none | none |
| dx_eye | Eye injury | cq73 | wider | none |
| dx_eye | Eye or ear injury | cq75 | none | none |
| dx_face | Facial injury, eye injury | cq47 | none | none |
| dx_face | Face burn, check eyes | cq63 | wider | none |
| dx_face | Face fracture | cq73 | wider | none |
| dx_false | Swallowed blood (nose / lungs) | cq5 | wider | none |
| dx_false | Not from the chest (nose, throat, stomach) | cq7 | none | none |
| dx_false | Black stool that is not blood (iron, bismuth) | cq17 | wider | none |
| dx_fat | Fat (obesity) | cq20 | lib 69 + wider | lib 69 |
| dx_fat | Fat necrosis or haematoma | cq87 | none | none |
| dx_fb | Foreign body / trauma | cq7 | none | none |
| dx_fb | Inhaled foreign body | cq9 | wider | none |
| dx_fb | Foreign body or corneal abrasion | cq55 | lib 199 + wider | lib 199 |
| dx_fb | Surface foreign body | cq57 | lib 199 | lib 199 |
| dx_fb | Foreign body in the ear | cq59 | wider | none |
| dx_fb | Foreign body in throat | cq60 | wider | none |
| dx_fb | Object in the airway or gullet | cq70 | none | none |
| dx_fb | Foreign body | cq86 | none | none |
| dx_fb | Foreign body in wound | cq98 | wider | none |
| dx_fb | Retained foreign object | cq100 | wider | none |
| dx_fb | Retained foreign body | cq53 | none | none |
| dx_fib | Fibroids | cq86 | none | none |
| dx_fib | Fibrocystic change | cq87 | none | none |
| dx_fib | Fibula fracture | cq96 | none | none |
| dx_fissure | Anal fissure | cq18 | own + lib 125 | own + lib 125 |
| dx_fissure | Fissure-in-ano | cq111 | lib 125 | lib 125 |
| dx_fistula | Aortoduodenal fistula | cq5 | wider | none |
| dx_fistula | Aortoduodenal fistula | cq17 | wider | none |
| dx_fistula | Fistula-in-ano | cq111 | none | none |
| dx_flash | Flash burn (arc eye) | cq57 | none | none |
| dx_flash | Flash burn | cq75 | none | none |
| dx_func | Functional | cq4 | none | none |
| dx_func | Functional seizure | cq6 | wider | none |
| dx_func | No arrhythmia found | cq8 | wider | none |
| dx_func | Functional (cyclical, cannabinoid) | cq12 | wider | none |
| dx_func | Functional (cyclical, cannabinoid) | cq13 | wider | none |
| dx_func | Todd paresis or functional | cq23 | wider | none |
| dx_func | Functional or anxiety | cq24 | wider | none |
| dx_func | Cannot reach toilet (functional) | cq69 | wider | none |
| dx_fx | Vertebral fracture | cq33 | wider | none |
| dx_fx | Orbital blow-out fracture | cq57 | none | none |
| dx_fx | Fracture or dislocation | cq75 | none | none |
| dx_gastro | Gastroenteritis | cq2 | own + lib 99,382 + wider | own + lib 99,382 |
| dx_gastro | Gastroenteritis / food poisoning | cq12 | own + lib 99,382 + wider | own + lib 99,382 |
| dx_gastro | Gastroenteritis / food poisoning | cq13 | own + lib 99,382 + wider | own + lib 99,382 |
| dx_gastro | Viral / toxin gastroenteritis | cq14 | own + lib 99,382 + wider | own + lib 99,382 |
| dx_gbs | Guillain-Barre syndrome | cq23 | wider | none |
| dx_gbs | Guillain-Barre syndrome | cq24 | wider | none |
| dx_gbs | Guillain-Barre syndrome | cq61 | none | none |
| dx_gbs | Nerve disease | cq81 | wider | none |
| dx_gca | Giant cell arteritis | cq3 | wider | none |
| dx_gca | Giant cell arteritis | cq56 | wider | none |
| dx_gca | Stomach or food-pipe cancer | cq91 | wider | none |
| dx_gerd | Reflux | cq76 | lib 51,98 + wider | lib 51,98 |
| dx_gerd | Reflux | cq80 | lib 51 + wider | lib 51 |
| dx_gerd | Reflux or stomach cancer | cq79 | none | none |
| dx_gerd | Reflux (GERD) | cq91 | own + lib 51,98 + wider | own + lib 51,98 |
| dx_gi | Ulcer, pancreas or rectal cause | cq33 | wider | none |
| dx_gi | GI disease (malabsorption, IBD, ulcer) | cq36 | wider | none |
| dx_gi | Bowel injury | cq75 | none | none |
| dx_gi | Reflux, ulcer or IBS pain | cq93 | lib 55 + wider | lib 55 |
| dx_gn | Glomerulonephritis | cq28 | wider | none |
| dx_gn | Glomerular disease | cq29 | wider | none |
| dx_gn | Glomerulonephritis / vasculitis | cq30 | none | none |
| dx_gono | Hyperacute (gonococcal) conjunctivitis | cq55 | own + lib 195 + wider | own + lib 195 |
| dx_gono | Gonococcal proctitis | cq111 | none | none |
| dx_gord | Reflux / oesophageal spasm | cp2 | lib 51 + wider | lib 51 |
| dx_gord | Reflux | cq9 | own + lib 51,98 + wider | own + lib 51,98 |
| dx_hae | Hereditary angio-oedema | cq49 | wider | none |
| dx_hae | Hereditary angioedema | cq82 | wider | none |
| dx_haem | Haemolysis / Gilbert | cq15 | wider | none |
| dx_haem | Haemorrhoids | cq18 | own + lib 126 | own + lib 126 |
| dx_haem | Haemarthrosis | cq34 | wider | none |
| dx_haem | Haemarthrosis | cq35 | wider | none |
| dx_haem | Blood cancer or marrow disease | cq36 | wider | none |
| dx_haem | Blood-disease rash | cq43 | wider | none |
| dx_haem | Haematotoxic envenomation | cq50 | lib 404 | lib 404 |
| dx_haem | Haemothorax | cq64 | none | none |
| dx_haem | Major bleeding (shock) | cq73 | wider | none |
| dx_haematoma | Subungual haematoma | cq110 | none | none |
| dx_haematoma | Perianal haematoma | cq111 | none | none |
| dx_hand | Hand, face or foot burn | cq52 | none | none |
| dx_hand | Hand burn | cq63 | wider | none |
| dx_head | Head injury / bleed | cq6 | wider | none |
| dx_head | Head injury / bleed | cq11 | wider | none |
| dx_head | Head injury / perilymph fistula | cq25 | wider | none |
| dx_head | Head injury / perilymph fistula | cq26 | wider | none |
| dx_head | Head injury with poisoning | cq46 | wider | none |
| dx_head | Head or inner ear injury | cq71 | none | none |
| dx_head | Serious head injury | cq73 | wider | none |
| dx_head | Head injury | cq79 | none | none |
| dx_hernia | Incarcerated inguinal hernia | cq2 | wider | none |
| dx_hernia | Hernia into the scrotum | cq107 | none | none |
| dx_hf | Heart failure | cp2 | wider | none |
| dx_hf | Heart failure | cq8 | wider | none |
| dx_hf | Heart failure | cq10 | wider | none |
| dx_hf | Heart failure | cq20 | wider | none |
| dx_hf | Heart, kidney or liver oedema | cq72 | none | none |
| dx_high | High-voltage injury | cq75 | none | none |
| dx_high | High risk of completed suicide | cq94 | wider | none |
| dx_hip | Hip pathology (referred pain) | cq2 | wider | none |
| dx_hip | Neck of femur fracture | cq48 | wider | none |
| dx_hiv | HIV or syphilis neuropathy | cq24 | wider | none |
| dx_hiv | HIV or hepatitis | cq77 | wider | none |
| dx_hiv | HIV | cq80 | wider | none |
| dx_hiv | HIV | cq81 | wider | none |
| dx_hiv | HIV infection | cq89 | none | none |
| dx_htn | Hypertensive crisis / pre-eclampsia | cq3 | lib 160 + wider | lib 160 |
| dx_htn | Hypertension | cq45 | wider | none |
| dx_hus | HUS after E. coli | cq14 | wider | none |
| dx_hus | Microangiopathy (HUS, TTP) | cq30 | none | none |
| dx_hus | HUS, TTP or DIC | cq37 | wider | none |
| dx_hyp | Womb lining overgrowth | cq86 | none | none |
| dx_hyp | Hypoxia | cq95 | none | none |
| dx_hyper | DKA / HHS | cq11 | wider | none |
| dx_hyper | Hyperventilation or anxiety | cq25 | wider | none |
| dx_hyper | Hypersplenism, malaria, kala azar | cq44 | wider | none |
| dx_hyper | Hyperventilation | cq78 | wider | none |
| dx_hyper | Drug rash (Stevens-Johnson, abacavir) | cq89 | lib 288 | lib 288 |
| dx_hyper | Hypertensive encephalopathy | cq92 | wider | none |
| dx_hyper | Thyroid tremor | cq101 | wider | none |
| dx_hypo | Hypoglycaemia | cq4 | none | none |
| dx_hypo | Hypoglycaemia | cq6 | wider | none |
| dx_hypo | Hypoglycaemia | cq11 | own + lib 391 + wider | own + lib 391 |
| dx_hypo | Hypoglycaemia | cq25 | wider | none |
| dx_hypo | Hypothyroidism | cq19 | own + wider | own |
| dx_hypo | Hypothyroidism | cq37 | wider | none |
| dx_hypo | Hypothyroidism | cq72 | none | none |
| dx_hypo | Hypoglycaemia or other mimic | cq46 | wider | none |
| dx_hypo | Shock or other injuries | cq47 | none | none |
| dx_hypo | Low blood sugar | cq78 | wider | none |
| dx_hypo | Low blood sugar | cq95 | none | none |
| dx_hypo | Hypothalamic or pituitary disease | cq85 | wider | none |
| dx_hypog | Low glucose | cq74 | none | none |
| dx_hypog | Low blood sugar | cq80 | wider | none |
| dx_hypog | Low blood sugar | cq92 | wider | none |
| dx_hypog | Low testosterone | cq88 | wider | none |
| dx_ibd | Ulcerative colitis / Crohn | cq14 | wider | none |
| dx_ibd | IBD | cq18 | wider | none |
| dx_ibs | Irritable bowel syndrome | cq2 | lib 55 + wider | lib 55 |
| dx_ibs | Irritable bowel syndrome | cq14 | own + lib 55 + wider | own + lib 55 |
| dx_ibs | Irritable bowel | cq19 | own + lib 55 + wider | own + lib 55 |
| dx_ich | Internal bleeding (brain, cavities) | cq44 | wider | none |
| dx_ich | Intracerebral or subarachnoid bleed | cq47 | none | none |
| dx_ich | Brain haemorrhage | cq92 | own | own |
| dx_icp | Tumour / raised ICP | cq11 | wider | none |
| dx_icp | Raised ICP / vertigo / CNS | cq12 | wider | none |
| dx_icp | Raised ICP / vertigo / CNS | cq13 | wider | none |
| dx_inf | Infective colitis | cq18 | wider | none |
| dx_inf | Chronic infection (TB, endocarditis, HIV) | cq36 | wider | none |
| dx_inf | Chronic infection (TB, HIV, brucellosis) | cq42 | wider | none |
| dx_inf | Viral or infective rash | cq49 | wider | none |
| dx_inf | Infection (HIV, Lyme, sarcoid, TB) | cq61 | none | none |
| dx_inf | Ear infection | cq71 | lib 92 | lib 92 |
| dx_inf | Fever from infection (typhoid, malaria) | cq80 | lib 56,117 + wider | lib 56,117 |
| dx_inf | Post-viral muscle pain | cq81 | own + wider | own |
| dx_inf | Infection or worms | cq82 | wider | none |
| dx_inf | Inflammatory cancer | cq87 | none | none |
| dx_inf | Bone or spinal infection | cq93 | wider | none |
| dx_inf | Wound infection or cellulitis | cq98 | own + lib 134,139 | own + lib 134,139 |
| dx_inf | Contaminated wound, infection risk | cq53 | none | none |
| dx_infect | Chest infection / pneumonia | cq7 | none | none |
| dx_infect | Spinal infection (discitis, abscess, TB) | cq33 | wider | none |
| dx_infect | Bite wound infection | cq51 | none | none |
| dx_infect | Infected ulcer | cq108 | none | none |
| dx_inflam | Inflammatory disease | cq32 | wider | none |
| dx_inflam | Chronic inflammatory disease | cq42 | wider | none |
| dx_inflam | Keratitis, uveitis or scleritis | cq56 | wider | none |
| dx_inflam | Inflammatory arthritis (gout, PMR) | cq90 | lib 57 | lib 57 |
| dx_inh | Inhalation (airway) burn | cq52 | none | none |
| dx_inh | Inhaled or swallowed tooth | cq84 | wider | none |
| dx_inj | Traumatic effusion, ligament or meniscal injury | cq34 | wider | none |
| dx_inj | Traumatic effusion, ligament or meniscal injury | cq35 | wider | none |
| dx_inj | Fracture or head injury | cq68 | none | none |
| dx_inj | Neck or airway injury | cq70 | none | none |
| dx_ins | Treatment-related (insulin) | cq39 | wider | none |
| dx_ins | Insulinoma | cq78 | wider | none |
| dx_irrit | Contact lens or drop irritation | cq55 | wider | none |
| dx_irrit | Irritant or allergy | cq100 | wider | none |
| dx_isch | Ischaemia / structural heart disease | cq8 | wider | none |
| dx_isch | Acute limb ischaemia | cq10 | lib 412 + wider | lib 412 |
| dx_isch | Acute limb ischaemia | cq23 | wider | none |
| dx_isch | Ischaemic colitis / diverticulitis | cq14 | wider | none |
| dx_isch | Ischaemic colitis | cq18 | wider | none |
| dx_isch | Poor blood supply or DVT | cq81 | wider | none |
| dx_isch | Ischaemic stroke | cq92 | own + lib 370 | own + lib 370 |
| dx_isch | Ischaemic ulcer | cq108 | lib 129 | lib 129 |
| dx_itp | Low platelets (ITP) | cq43 | wider | none |
| dx_itp | Immune thrombocytopenia (ITP) | cq44 | wider | none |
| dx_lact | Lactose intolerance | cq14 | wider | none |
| dx_lact | Lactic acidosis | cq83 | none | none |
| dx_lact | Breastfeeding | cq85 | wider | none |
| dx_leuk | Acute leukaemia | cq11 | wider | none |
| dx_leuk | Leukaemia, myelodysplasia | cq44 | wider | none |
| dx_leuk | Leukaemia on blood count | cq61 | none | none |
| dx_liver | Cirrhosis / low albumin | cq10 | wider | none |
| dx_liver | Liver failure | cq11 | wider | none |
| dx_liver | Liver failure | cq44 | wider | none |
| dx_liver | Liver disease or alcohol | cq37 | wider | none |
| dx_liver | Liver disease, alcohol | cq45 | wider | none |
| dx_lung | Lung contusion | cq64 | none | none |
| dx_lung | Lung infection or tumour | cq79 | none | none |
| dx_lymph | Lymphoedema | cq10 | wider | none |
| dx_lymph | Lymphangitis or wound infection | cq54 | none | none |
| dx_lymph | Lymphoma or cancer | cq77 | wider | none |
| dx_lymph | Lymphoma or cancer | cq80 | wider | none |
| dx_lyte | Electrolyte / metabolic | cq6 | wider | none |
| dx_lyte | Electrolyte problem | cq8 | wider | none |
| dx_major | Major burn (fluids, burns unit) | cq63 | wider | none |
| dx_major | Major depression | cq116 | none | none |
| dx_mal | Cerebral malaria | cq11 | wider | none |
| dx_mal | Malaria | cq15 | wider | none |
| dx_malig | Malignant ascites or mass | cq20 | own + wider | own |
| dx_malig | Malignancy | cq32 | wider | none |
| dx_malig | Skull base or temporal bone cancer | cq61 | none | none |
| dx_malig | Cancer (womb, cervix, ovary) | cq86 | none | none |
| dx_mania | Mania or psychosis | cq76 | wider | none |
| dx_mania | Mania | cq95 | none | none |
| dx_mania | Mania or hypomania | cq117 | none | none |
| dx_mast | Mastoiditis | cq59 | wider | none |
| dx_mast | Mastocytosis | cq82 | wider | none |
| dx_measles | Measles or rubella | cq32 | wider | none |
| dx_measles | Measles | cq43 | wider | none |
| dx_mech | Musculoskeletal back pain | cq28 | wider | none |
| dx_mech | Mechanical low back pain | cq33 | own + wider | own |
| dx_med | Medicines causing it | cq76 | wider | none |
| dx_med | Chest mass pressing | cq79 | none | none |
| dx_men | Meniere's disease | cq25 | own + wider | own |
| dx_men | Meniere's disease | cq26 | own + wider | own |
| dx_men | Meniere or inner ear disease | cq71 | none | none |
| dx_mening | Meningitis / encephalitis | cq3 | wider | none |
| dx_mening | Meningitis / encephalitis | cq6 | wider | none |
| dx_mening | Meningitis / encephalitis | cq11 | wider | none |
| dx_mening | Meningitis or encephalitis | cq32 | wider | none |
| dx_mening | Meningitis or encephalitis | cq62 | wider | none |
| dx_meno | Menopause | cq8 | wider | none |
| dx_meno | Menopause | cq78 | wider | none |
| dx_meno | Menopause | cq80 | wider | none |
| dx_meno | Menopause | cq85 | wider | none |
| dx_meno | Perimenopause | cq76 | wider | none |
| dx_meno | Menopause or ageing | cq88 | wider | none |
| dx_met | Liver tumour / metastases | cq15 | wider | none |
| dx_met | Low sugar, sodium or calcium | cq62 | wider | none |
| dx_met | Thyroid, sugar or anaemia | cq71 | none | none |
| dx_met | Salt, calcium or sugar disturbance | cq79 | none | none |
| dx_mets | Cancer from elsewhere | cq87 | none | none |
| dx_mets | Cancer in the shoulder | cq90 | none | none |
| dx_mets | Bone metastases | cq93 | wider | none |
| dx_mg | Myasthenia gravis | cq23 | wider | none |
| dx_mg | Myasthenia, Graves or orbital disease | cq56 | wider | none |
| dx_mg | Myasthenia or muscle disease | cq61 | none | none |
| dx_mg | Neuromuscular junction disease | cq81 | wider | none |
| dx_mi | Heart attack / ischaemia | cq4 | none | none |
| dx_mi | MI / atypical illness | cq12 | wider | none |
| dx_mi | MI / atypical illness | cq13 | wider | none |
| dx_mi | Myocardial infarction | cq21 | wider | none |
| dx_mi | Heart attack or failure | cq62 | wider | none |
| dx_mi | Inferior heart attack or pericarditis | cq79 | none | none |
| dx_mi | Heart pain (MI) | cq90 | none | none |
| dx_mi | Heart ischaemia (MI) | cq91 | wider | none |
| dx_micro | Microscopic colitis | cq14 | wider | none |
| dx_micro | Microsporidia diarrhoea | cq89 | none | none |
| dx_mig | Migrainous vertigo | cq25 | own + wider | own |
| dx_mig | Migrainous vertigo | cq26 | own + wider | own |
| dx_mig | Migraine | cq71 | lib 60 | lib 60 |
| dx_mild | Mild sting, level 1 | cq54 | none | none |
| dx_mild | Mild hypothermia | cq74 | none | none |
| dx_mild | Mild to moderate depression | cq116 | none | none |
| dx_minor | Minor superficial bite | cq51 | none | none |
| dx_minor | Minor burn or scald | cq52 | none | none |
| dx_minor | Minor burn, outpatient care | cq63 | own | own |
| dx_minor | Minor clean wound | cq53 | none | none |
| dx_mono | Glandular fever (mononucleosis) | cq32 | wider | none |
| dx_mono | Infectious mononucleosis, viral hepatitis | cq42 | own + lib 101 + wider | own + lib 101 |
| dx_ms | Mitral stenosis (rheumatic) | cq1 | wider | none |
| dx_ms | Mitral stenosis / pulmonary hypertension | cq7 | none | none |
| dx_ms | Multiple sclerosis | cq23 | wider | none |
| dx_ms | Multiple sclerosis | cq24 | wider | none |
| dx_ms | Multiple sclerosis | cq25 | wider | none |
| dx_ms | Multiple sclerosis | cq26 | wider | none |
| dx_ms | Multiple sclerosis | cq31 | wider | none |
| dx_ms | Multiple sclerosis | cq61 | none | none |
| dx_ms | Multiple sclerosis | cq71 | none | none |
| dx_ms | Multiple sclerosis | cq79 | none | none |
| dx_multi | Multiple injuries, shock | cq48 | wider | none |
| dx_multi | Several small causes together | cq68 | none | none |
| dx_myel | Myeloma | cq19 | wider | none |
| dx_myel | Myeloma | cq37 | wider | none |
| dx_myel | Myeloma | cq44 | wider | none |
| dx_myel | Myeloma kidney | cq30 | none | none |
| dx_myel | Cord compression (myelopathy) | cq90 | none | none |
| dx_myo | Myopathy or low potassium | cq23 | wider | none |
| dx_myo | Myositis or muscle disease | cq35 | wider | none |
| dx_myo | Muscle weakness | cq68 | none | none |
| dx_myo | Myofascial pain | cq93 | wider | none |
| dx_myx | Graves (pretibial) / myxoedema | cq10 | wider | none |
| dx_myx | Underactive thyroid | cq80 | wider | none |
| dx_nai | Non-accidental injury in a child | cq48 | wider | none |
| dx_nai | Non-accidental burn | cq52 | none | none |
| dx_nai | Possible child abuse | cq63 | wider | none |
| dx_nec | Necrotising fasciitis | cq2 | wider | none |
| dx_nec | Necrotising fasciitis | cq10 | wider | none |
| dx_nec | Necrotising soft-tissue infection | cq32 | wider | none |
| dx_neck | Neck lump from cancer or TB | cq70 | none | none |
| dx_neck | Neck spine injury | cq73 | wider | none |
| dx_neck | Neck lump or goitre | cq79 | none | none |
| dx_neck | Chronic neck pain | cq93 | wider | none |
| dx_nerve | Ulnar, radial, peroneal or thigh nerve | cq24 | wider | none |
| dx_nerve | Nerve or vessel injury | cq51 | none | none |
| dx_nerve | Nerve injury in the neck | cq66 | none | none |
| dx_neuro | Neurogenic (spinal injury) | cq22 | wider | none |
| dx_neuro | Neuropathy or nerve lesion | cq23 | lib 63 + wider | lib 63 |
| dx_neuro | Peripheral neuropathy | cq24 | own + lib 63 + wider | own + lib 63 |
| dx_neuro | Neurological disease | cq36 | wider | none |
| dx_neuro | Neuroglycopenia | cq39 | wider | none |
| dx_neuro | MS or myasthenia gravis | cq42 | wider | none |
| dx_neuro | Neurotoxic envenomation | cq50 | lib 404 | lib 404 |
| dx_neuro | Acoustic neuroma or brain tumour | cq71 | none | none |
| dx_neuro | Dementia, Parkinson, seizures | cq76 | wider | none |
| dx_neuro | Nerve or spinal cause | cq88 | wider | none |
| dx_neuro | Spinal stenosis, neurogenic | cq105 | none | none |
| dx_neuro | Neuropathic ulcer | cq108 | lib 128,129 | lib 128,129 |
| dx_oa | Osteoarthritis | cq34 | own + wider | own |
| dx_oa | Osteoarthritis | cq35 | own + wider | own |
| dx_oa | Osteoarthritis | cq93 | wider | none |
| dx_oa | Shoulder arthritis | cq90 | none | none |
| dx_obs | Bowel obstruction | cq19 | wider | none |
| dx_obs | Bowel obstruction | cq20 | wider | none |
| dx_obs | Bilateral obstruction | cq28 | wider | none |
| dx_obs | Recovering obstructive uropathy | cq40 | wider | none |
| dx_obs | Recovering obstructive uropathy | cq41 | wider | none |
| dx_obstr | Bowel obstruction | cq2 | lib 408 + wider | lib 408 |
| dx_obstr | Bowel obstruction | cq12 | wider | none |
| dx_obstr | Bowel obstruction | cq13 | wider | none |
| dx_obstr | Infected obstructed kidney | cq27 | wider | none |
| dx_obstr | Infected obstructed kidney | cq28 | wider | none |
| dx_oe | Otitis externa or boil | cq58 | lib 93,229,230 | lib 93,229,230 |
| dx_oe | Otitis externa | cq59 | own + lib 93,228,230 + wider | own + lib 93,228,230 |
| dx_oed | Acute pulmonary oedema / heart failure | cq1 | lib 371 + wider | lib 371 |
| dx_oed | Pulmonary oedema / heart failure | cq7 | lib 371 | lib 371 |
| dx_oed | Heart failure / pulmonary oedema | cq9 | lib 371 + wider | lib 371 |
| dx_oes | Reflux oesophagitis | cq5 | lib 51 + wider | lib 51 |
| dx_oes | Reflux oesophagitis | cq17 | lib 51 + wider | lib 51 |
| dx_oes | Oesophageal rupture | cq64 | none | none |
| dx_oes | Gullet injury | cq66 | none | none |
| dx_open | Open fracture | cq48 | wider | none |
| dx_open | Open chest wound | cq73 | wider | none |
| dx_open | Open (compound) fracture | cq96 | none | none |
| dx_org | Shock / respiratory failure | cq11 | wider | none |
| dx_org | Organ failure | cq91 | wider | none |
| dx_org | Medical illness behind it | cq94 | wider | none |
| dx_osa | Sleep apnoea | cq76 | wider | none |
| dx_osa | Obstructive sleep apnoea | cq114 | none | none |
| dx_other | UTI, hepatitis, otitis | cq12 | lib 110 + wider | lib 110 |
| dx_other | UTI, hepatitis, otitis | cq13 | wider | none |
| dx_other | Lyme, TB, tumour, sarcoid | cq34 | wider | none |
| dx_other | Lyme, TB, tumour, sarcoid | cq35 | wider | none |
| dx_oto | Ototoxic drug | cq26 | wider | none |
| dx_oto | Drug-related loss | cq58 | none | none |
| dx_oto | Otosclerosis or middle ear fluid | cq71 | none | none |
| dx_over | Overflow (bladder will not empty) | cq69 | wider | none |
| dx_over | Muscle overuse or soreness | cq81 | own + wider | own |
| dx_paget | Paget disease of the nipple | cq87 | none | none |
| dx_paget | Paget's disease | cq93 | wider | none |
| dx_pan | Pancreatic or lactase cause | cq89 | none | none |
| dx_pan | Chronic pancreatitis | cq91 | wider | none |
| dx_pan | Pancreatitis, IBD or diverticular pain | cq93 | wider | none |
| dx_panc | Pancreatic damage | cq38 | wider | none |
| dx_panc | Pancreatitis | cq54 | lib 409 | lib 409 |
| dx_pancr | Acute pancreatitis | cq2 | lib 409 + wider | lib 409 |
| dx_pancr | Pancreas or gut injury | cq65 | none | none |
| dx_par | Intestinal parasites | cq91 | lib 72,73,74,75,77,104,105,106,107,109 + wider | lib 72,73,74,75,77,104,105,106,107,109 |
| dx_par | Paronychia | cq97 | lib 137 + wider | lib 137 |
| dx_para | Paracetamol overdose | cq46 | lib 402 + wider | lib 402 |
| dx_para | Parasomnia | cq76 | wider | none |
| dx_para | Paranoid schizophrenia | cq95 | none | none |
| dx_pbc | PBC / sclerosing cholangitis | cq15 | wider | none |
| dx_pbc | Primary biliary cholangitis | cq42 | wider | none |
| dx_pcos | Polycystic ovary syndrome | cq85 | own | own |
| dx_pcos | Polycystic ovary syndrome | cq86 | none | none |
| dx_pcos | Polycystic ovarian syndrome | cq113 | none | none |
| dx_pd | Parkinson or small-vessel brain disease | cq68 | none | none |
| dx_pd | Parkinson disease | cq101 | own + wider | own |
| dx_pe | Pulmonary embolism | cp2 | lib 372 + wider | lib 372 |
| dx_pe | Pulmonary embolism | cq1 | wider | lib 372 |
| dx_pe | Pulmonary embolism | cq4 | none | lib 372 |
| dx_pe | Pulmonary embolism | cq7 | none | lib 372 |
| dx_pe | Pulmonary embolism | cq8 | wider | lib 372 |
| dx_pe | Pulmonary embolism | cq9 | wider | lib 372 |
| dx_pe | Pulmonary embolism | cq115 | none | lib 372 |
| dx_pe | Pulmonary oedema | cq21 | lib 371 + wider | lib 371 |
| dx_pe | Massive PE | cq22 | wider | none |
| dx_pelv | Ovarian or pelvic mass | cq20 | wider | none |
| dx_pelv | Pelvic fracture with bleeding | cq65 | none | none |
| dx_pelv | Pelvic disease | cq88 | wider | none |
| dx_pelv | Pelvic pain syndromes | cq93 | wider | none |
| dx_pelvic | Pelvic mass / obstructed return | cq10 | wider | none |
| dx_pelvic | Pelvic or gynaecological cause | cq33 | wider | none |
| dx_pen | Penetrating or chemical injury | cq55 | lib 200 + wider | lib 200 |
| dx_pen | Penetrating injury or foreign body in the eye | cq57 | none | none |
| dx_pen | Penetrating chest wound | cq64 | none | none |
| dx_pen | Penetrating belly wound | cq65 | none | none |
| dx_perf | Perforation / peritonitis | cq2 | wider | none |
| dx_perf | Perforated eardrum | cq58 | none | none |
| dx_perf | Perforated drum | cq59 | wider | none |
| dx_perf | Burst bowel or free air | cq65 | none | none |
| dx_perf | Perforated ulcer | cq91 | wider | none |
| dx_peri | Pericarditis | cp2 | wider | none |
| dx_peri | Peritonitis or ileus | cq20 | wider | none |
| dx_peri | Bursitis or tendon problem | cq34 | wider | none |
| dx_peri | Bursitis or tendon problem | cq35 | wider | none |
| dx_peri | Perimenopause cycles | cq86 | none | none |
| dx_pheo | Phaeochromocytoma | cq8 | wider | none |
| dx_pheo | Phaeochromocytoma | cq21 | wider | none |
| dx_pheo | Phaeochromocytoma | cq78 | wider | none |
| dx_pheo | Phaeochromocytoma or carcinoid | cq80 | wider | none |
| dx_phys | Physical urticaria | cq49 | own + wider | own |
| dx_phys | Normal heat or emotional sweating | cq80 | wider | none |
| dx_phys | Physical hives | cq82 | lib 277 + wider | lib 277 |
| dx_phys | Normal ovulation bleed | cq86 | none | none |
| dx_phys | Normal discharge | cq100 | wider | none |
| dx_phys | Enhanced physiologic tremor | cq101 | own + wider | own |
| dx_pid | Pelvic infection | cq86 | none | none |
| dx_pid | Pelvic inflammatory disease | cq99 | none | none |
| dx_pid | Pelvic infection (PID) | cq100 | wider | none |
| dx_pkd | Polycystic kidney disease | cq28 | wider | none |
| dx_pkd | Polycystic kidney | cq29 | wider | none |
| dx_pmr | Polymyalgia rheumatica or giant cell arteritis | cq35 | wider | none |
| dx_pmr | Polymyalgia rheumatica | cq81 | wider | none |
| dx_pneu | Pneumonia / pleurisy | cp2 | wider | none |
| dx_pneu | Pneumonia | cq1 | own + wider | own |
| dx_pneu | Pneumonia | cq9 | own + wider | own |
| dx_pneu | Pneumothorax | cq64 | none | none |
| dx_pois | Pesticide poisoning | cq80 | lib 403 + wider | lib 403 |
| dx_pois | Overdose or poisoning | cq94 | wider | none |
| dx_post | Postural hypotension | cq25 | lib 375 + wider | lib 375 |
| dx_post | Obstruction (postrenal) | cq30 | none | none |
| dx_post | Postural low BP | cq68 | none | none |
| dx_post | Voice box swelling after tube | cq70 | none | none |
| dx_post | After surgery or anaesthetic | cq79 | none | none |
| dx_post | Shoulder dislocation, back | cq90 | none | none |
| dx_post | Posterior circulation TIA | cq92 | own | own |
| dx_pre | Illness that caused the event | cq74 | none | none |
| dx_pre | Pre-eclampsia | cq99 | lib 160 | lib 160 |
| dx_preg | Pregnancy | cq12 | wider | none |
| dx_preg | Pregnancy | cq13 | wider | none |
| dx_preg | Pregnancy | cq80 | wider | none |
| dx_preg | Pregnancy | cq85 | wider | none |
| dx_preg | Pregnancy | cq88 | wider | none |
| dx_preg | Pregnancy | cq91 | wider | none |
| dx_preg | Pregnancy or pelvic mass | cq19 | wider | none |
| dx_preg | Pre-eclampsia or eclampsia | cq21 | lib 160 + wider | lib 160 |
| dx_preg | Pregnant uterus | cq31 | wider | none |
| dx_preg | Pregnancy itch | cq77 | wider | none |
| dx_prim | Primary insomnia | cq76 | own + lib 66 + wider | own + lib 66 |
| dx_prim | Primary localized sweating | cq80 | wider | none |
| dx_prl | High prolactin discharge | cq87 | none | none |
| dx_prl | High prolactin or pituitary lesion | cq88 | wider | none |
| dx_prolapse | Rectal prolapse / polyp | cq18 | wider | none |
| dx_prolapse | Womb prolapse | cq103 | none | none |
| dx_prost | Acute prostatitis | cq27 | own + wider | none |
| dx_prost | Prostate (BPH or cancer) | cq29 | lib 127 + wider | lib 127 |
| dx_pseudo | Pseudogout (CPPD) | cq34 | wider | none |
| dx_pseudo | Pseudogout (CPPD) | cq35 | wider | none |
| dx_pseudo | Falsely low sodium | cq67 | wider | none |
| dx_psy | Psychogenic | cq11 | lib 385 + wider | lib 385 |
| dx_psy | Anxiety, depression, voices | cq71 | none | none |
| dx_psy | Anxiety, depression or delusion | cq77 | wider | none |
| dx_psy | Depression or anxiety | cq81 | wider | none |
| dx_psy | Stress or anxiety | cq82 | wider | none |
| dx_psy | Psychological cause | cq88 | wider | none |
| dx_psy | Anxiety or depression | cq91 | wider | none |
| dx_psych | Anxiety or depression | cq19 | wider | none |
| dx_psych | Primary polydipsia | cq40 | wider | none |
| dx_psych | Primary polydipsia | cq41 | wider | none |
| dx_psych | Depression, stress, anxiety | cq42 | wider | none |
| dx_psych | Psychosis or drug-induced | cq62 | wider | none |
| dx_ptsd | Post-traumatic stress | cq78 | wider | none |
| dx_ptsd | Sexual assault or PTSD | cq88 | wider | none |
| dx_pulp | Pulpitis or caries | cq84 | own + wider | own |
| dx_pulp | Pulp space infection | cq97 | wider | none |
| dx_rcc | Renal cell carcinoma | cq28 | wider | none |
| dx_rcc | Renal carcinoma | cq29 | wider | none |
| dx_ref | Pain referred from throat or teeth | cq59 | wider | none |
| dx_ref | Pain from ear or sinus | cq84 | wider | none |
| dx_reflux | Reflux / hiatus hernia | cq16 | lib 51,98 | lib 51,98 |
| dx_reflux | Reflux or voice strain | cq70 | lib 51 | lib 51 |
| dx_renal | Renal colic / urine infection | cq2 | lib 59,387,388 + wider | lib 59,387,388 |
| dx_renal | Kidney failure / nephrotic | cq10 | wider | none |
| dx_renal | Uraemia | cq11 | wider | none |
| dx_renal | Nephrotic or kidney disease | cq20 | wider | none |
| dx_renal | Renal stone or kidney infection | cq33 | lib 59,111,387,388 + wider | lib 59,111,387,388 |
| dx_renal | Kidney failure acidosis | cq83 | none | none |
| dx_renal | Left kidney cancer sign | cq107 | none | none |
| dx_resp | Airway or lung burn | cq63 | wider | none |
| dx_resp | Asthma or COPD | cq76 | wider | none |
| dx_retro | Retrobulbar haematoma | cq57 | none | none |
| dx_retro | Retrograde ejaculation | cq88 | wider | none |
| dx_rhab | Rhabdomyolysis | cq30 | none | none |
| dx_rhab | Rhabdomyolysis | cq81 | wider | none |
| dx_rhab | Muscle breakdown or long lie | cq68 | none | none |
| dx_rhab | Muscle breakdown, kidney injury | cq75 | none | none |
| dx_rhab | Muscle breakdown (crush) | cq98 | wider | none |
| dx_rupt | Oesophageal rupture | cp2 | wider | none |
| dx_rupt | Ruptured ectopic with shock | cq99 | none | none |
| dx_sah | Subarachnoid haemorrhage | cq3 | wider | none |
| dx_sah | Subarachnoid haemorrhage | cq4 | none | none |
| dx_sah | Subarachnoid haemorrhage | cq92 | own | own |
| dx_sah | Stroke / SAH | cq11 | own + wider | own |
| dx_schiz | Schizophrenia or psychosis | cq94 | wider | none |
| dx_schiz | Schizophrenia, acute | cq118 | none | none |
| dx_scler | Scleroderma | cq16 | none | none |
| dx_scler | Scleritis | cq55 | wider | none |
| dx_scler | Lichen sclerosus | cq77 | wider | none |
| dx_scurvy | Scurvy, vitamin C deficiency | cq23 | wider | none |
| dx_scurvy | Scurvy, nutritional deficiency | cq44 | wider | none |
| dx_seb | Sebaceous cyst | cq102 | none | none |
| dx_seb | Sebaceous cysts of skin | cq107 | none | none |
| dx_seiz | Seizure | cq4 | lib 384 | lib 384 |
| dx_seiz | Seizure / non-convulsive status | cq11 | lib 384 + wider | lib 384 |
| dx_seiz | After a fit or ongoing fits | cq62 | wider | none |
| dx_sepsis | Sepsis (infection with confusion) | cq11 | wider | none |
| dx_sepsis | Sepsis or septic shock | cq22 | wider | none |
| dx_sepsis | Sepsis or septic shock | cq32 | wider | none |
| dx_sepsis | Sepsis | cq30 | none | none |
| dx_sepsis | Fever, sepsis or malaria | cq79 | none | none |
| dx_sepsis | Neck or throat infection | cq90 | none | none |
| dx_sept | Joint or bone infection | cq48 | wider | none |
| dx_sept | Septic abortion | cq99 | none | none |
| dx_septic | Septic arthritis | cq34 | wider | none |
| dx_septic | Septic arthritis | cq35 | wider | none |
| dx_septic | Septic shoulder joint | cq90 | none | none |
| dx_ser | Serotonin toxicity | cq46 | wider | none |
| dx_ser | Serotonin syndrome | cq74 | none | none |
| dx_sev | Severe sting, level 3 | cq54 | none | none |
| dx_sev | Moderate or severe hypothermia | cq74 | none | none |
| dx_sev | Severe pre-eclampsia | cq99 | none | none |
| dx_shock | Haemorrhagic shock (state, not cause) | cq5 | lib 377 + wider | lib 377 |
| dx_shock | Haemorrhagic shock (state, not cause) | cq17 | wider | none |
| dx_shock | Shock (blood loss, burns, pancreatitis) | cq30 | none | none |
| dx_shock | Haemorrhage with shock | cq45 | wider | none |
| dx_shock | Cardiovascular collapse | cq50 | none | none |
| dx_shock | Burn shock | cq52 | none | none |
| dx_shock | Burn shock | cq63 | wider | none |
| dx_shock | Cardiogenic shock | cq54 | none | none |
| dx_shock | Neurogenic shock | cq66 | none | none |
| dx_shock | Shock or heart attack | cq80 | wider | none |
| dx_sickle | Sickle cell chest crisis | cq1 | wider | none |
| dx_sickle | Sickle cell or malaria | cq29 | wider | none |
| dx_sickle | Sickle cell pain crisis | cq35 | wider | none |
| dx_sickle | Sickle cell ulcer | cq104 | none | none |
| dx_sinus | Sinusitis / neck / medication overuse | cq3 | own + lib 90,232 + wider | own + lib 90,232 |
| dx_sinus | Sinus tachycardia (anxiety, drugs, fever) | cq8 | wider | none |
| dx_sjog | Dry mouth: Sjogren's, drugs, radiotherapy | cq41 | wider | none |
| dx_sjog | Sjogren | cq80 | wider | none |
| dx_skull | Skull fracture | cq47 | none | none |
| dx_skull | Skull base fracture | cq57 | none | none |
| dx_skull | Skull base fracture | cq58 | none | none |
| dx_skull | Skull base fracture | cq59 | wider | none |
| dx_sle | SLE with CNS involvement | cq6 | wider | none |
| dx_sle | Lupus and connective tissue disease | cq34 | wider | none |
| dx_sle | Lupus and connective tissue disease | cq35 | wider | none |
| dx_soc | Social or dental cause | cq36 | wider | none |
| dx_soc | Domestic or social cause | cq94 | wider | none |
| dx_spa | Axial spondyloarthritis | cq33 | wider | none |
| dx_spa | Spondyloarthritis (reactive, psoriatic, axial) | cq34 | wider | none |
| dx_spa | Spondyloarthritis (reactive, psoriatic, axial) | cq35 | wider | none |
| dx_spine | Spine fracture or cord injury | cq48 | wider | none |
| dx_spine | Back bone injury | cq65 | none | none |
| dx_spine | Neck bone or ligament injury | cq66 | none | none |
| dx_sprain | Sprain or soft tissue injury | cq48 | own | own |
| dx_sprain | Neck sprain (whiplash) | cq66 | none | none |
| dx_sprain | Ankle ligament sprain | cq96 | none | none |
| dx_stone | Urinary stone | cq27 | lib 59,111,387,388 + wider | lib 59,111,387,388 |
| dx_stone | Ureteric colic (stone) | cq28 | own + lib 59,111,387,388 + wider | own + lib 59,111,387,388 |
| dx_stone | Stone (kidney or ureter) | cq29 | own + lib 59,111,387,388 + wider | own + lib 59,111,387,388 |
| dx_stone | Stone or blood clot | cq31 | wider | none |
| dx_stone | Salivary stone | cq72 | none | none |
| dx_stone | Salivary stone | cq84 | wider | none |
| dx_stone | Bladder or urethral stone | cq103 | lib 59 | lib 59 |
| dx_stress | Stress hyperglycaemia | cq38 | wider | none |
| dx_stress | Stress incontinence | cq69 | own | own |
| dx_stress | Stress or bereavement | cq76 | wider | none |
| dx_stress | Weak pelvic floor | cq103 | none | none |
| dx_stric | Benign stricture / ring / web | cq16 | none | none |
| dx_stric | Urethral stricture | cq31 | wider | none |
| dx_stroke | Stroke / TIA | cq4 | lib 370 | lib 370 |
| dx_stroke | Stroke or brain haemorrhage | cq21 | wider | none |
| dx_stroke | Stroke | cq23 | own + lib 370 + wider | own + lib 370 |
| dx_stroke | Stroke | cq24 | wider | none |
| dx_stroke | Stroke | cq61 | none | none |
| dx_stroke | Stroke mimic | cq39 | wider | none |
| dx_stroke | Stroke or brain lesion | cq56 | wider | none |
| dx_stroke | Stroke or focal brain lesion | cq68 | none | none |
| dx_stroke | Stroke or brainstem lesion | cq79 | none | none |
| dx_sub | Alcohol or substance misuse | cq36 | wider | none |
| dx_sub | Submandibular abscess | cq84 | wider | none |
| dx_surg | Appendicitis / cholecystitis / pancreatitis | cq12 | lib 410 + wider | lib 410 |
| dx_surg | Appendicitis / cholecystitis / pancreatitis | cq13 | lib 410 + wider | lib 410 |
| dx_surg | Surgical abdomen or ectopic | cq22 | wider | none |
| dx_surg | After surgery | cq88 | wider | none |
| dx_syn | Syncope with jerking | cq6 | wider | none |
| dx_syn | Cause of the fall (syncope, seizure, glucose) | cq47 | none | none |
| dx_syn | Blackout or fainting | cq68 | none | none |
| dx_syn | Maisonneuve fracture | cq96 | none | none |
| dx_syph | Secondary syphilis | cq32 | wider | none |
| dx_syph | Neurosyphilis, thyroid, diabetes | cq58 | none | none |
| dx_syph | Syphilis of the nervous system | cq71 | none | none |
| dx_syph | Syphilis | cq100 | wider | none |
| dx_syph | Syphilis or TB ulcer | cq104 | none | none |
| dx_tamp | Cardiac tamponade | cp2 | wider | none |
| dx_tamp | Cardiac tamponade | cq1 | wider | none |
| dx_tamp | Cardiac tamponade | cq22 | wider | none |
| dx_tamp | Cardiac tamponade | cq53 | none | none |
| dx_tamp | Tamponade | cq64 | none | none |
| dx_tb | Abdominal TB / chronic causes | cq2 | wider | none |
| dx_tb | Tuberculosis | cq7 | none | none |
| dx_tb | Tuberculosis | cq9 | wider | none |
| dx_tb | Tuberculosis | cq80 | wider | none |
| dx_tb | Tuberculosis | cq89 | none | none |
| dx_tb | TB or schistosomiasis | cq29 | own + lib 76,108 + wider | own + lib 76,108 |
| dx_tb | TB | cq32 | own + wider | none |
| dx_tb | Genital tuberculosis | cq85 | wider | none |
| dx_tb | Breast tuberculosis | cq87 | none | none |
| dx_tension | Tension-type headache | cq3 | wider | none |
| dx_tension | Tension pneumothorax | cq22 | lib 379 + wider | lib 379 |
| dx_tet | Tetanus risk | cq51 | none | none |
| dx_tet | Tetanus | cq98 | wider | none |
| dx_tet | Tetanus-prone wound | cq53 | none | none |
| dx_thy | Thyrotoxicosis | cq36 | own | own |
| dx_thy | Thyroid disease | cq42 | own + wider | own |
| dx_thy | Thyroid disease | cq85 | wider | none |
| dx_thy | Thyroid disease | cq86 | none | none |
| dx_thy | Thyroid disease | cq88 | wider | none |
| dx_thy | Thyroid disease | cq91 | wider | none |
| dx_thy | Thyroid eye disease | cq55 | wider | none |
| dx_thy | Overactive thyroid or diabetes | cq76 | wider | none |
| dx_thy | Overactive thyroid | cq78 | wider | none |
| dx_thy | Overactive thyroid | cq80 | own + wider | own |
| dx_thy | Thyroid or diabetes | cq82 | wider | none |
| dx_tia | TIA | cq23 | own + wider | own |
| dx_tia | TIA | cq92 | own | own |
| dx_tia | TIA or migraine aura | cq24 | wider | none |
| dx_tia | Vertebrobasilar TIA | cq25 | wider | none |
| dx_tia | Vertebrobasilar TIA | cq26 | wider | none |
| dx_tinea | Ringworm (tinea) | cq43 | lib 259,260,261,262,263,264,274 + wider | lib 259,260,261,262,263,264,274 |
| dx_tinea | Fungal skin infection | cq77 | own + lib 259,260,261,262,263,264,274 + wider | own + lib 259,260,261,262,263,264,274 |
| dx_tox | Drug / overdose | cq6 | wider | none |
| dx_tox | Poison causing acidosis | cq83 | none | none |
| dx_trans | Transfusion reaction | cq49 | wider | none |
| dx_trans | Short-term cause (illness, drugs) | cq69 | wider | none |
| dx_trans | Short-lived (new place or schedule) | cq76 | wider | none |
| dx_trauma | Trauma | cq10 | wider | none |
| dx_trauma | Trauma or urethral injury | cq29 | wider | none |
| dx_trauma | Urethral injury | cq31 | wider | none |
| dx_trauma | Nasal injury | cq45 | wider | none |
| dx_trauma | Eye injury | cq56 | wider | none |
| dx_trauma | Temporal bone injury | cq61 | none | none |
| dx_trauma | Injury or burn | cq72 | none | none |
| dx_trauma | Trauma in pregnancy | cq99 | none | none |
| dx_trauma | Traumatic ulcer | cq108 | none | none |
| dx_trich | Trichinosis | cq72 | none | none |
| dx_trich | Trichinosis | cq81 | wider | none |
| dx_trich | Trichomoniasis | cq100 | lib 148,149 + wider | lib 148,149 |
| dx_tumour | Spinal tumour or metastases | cq33 | wider | none |
| dx_tumour | Sinonasal tumour, angiofibroma | cq45 | wider | none |
| dx_tumour | Throat or tongue tumour | cq59 | wider | none |
| dx_tumour | Brain tumour or other lesion | cq92 | wider | none |
| dx_tumour | Testicular tumour | cq107 | none | none |
| dx_ulcer | Peptic ulcer / gastritis / reflux | cq2 | own + lib 50,51,54,383 + wider | own + lib 50,51,54,383 |
| dx_ulcer | Peptic ulcer | cq5 | own + lib 54 | own + lib 54 |
| dx_ulcer | Peptic ulcer | cq17 | own + lib 54 | own + lib 54 |
| dx_ulcer | Peptic ulcer / gastritis | cq12 | lib 50,54,383 + wider | lib 50,54,383 |
| dx_ulcer | Peptic ulcer / gastritis | cq13 | own + lib 50,54,383 + wider | own + lib 50,54,383 |
| dx_upper | Ulcer / gallbladder / pancreas | cp2 | wider | none |
| dx_upper | Brisk upper GI bleed | cq18 | wider | none |
| dx_ur | Urethral injury | cq65 | none | none |
| dx_ur | Kidney failure itch | cq77 | own + wider | own |
| dx_ur | Uraemic neuropathy | cq93 | wider | none |
| dx_uraem | Kidney or liver failure | cq62 | wider | none |
| dx_uraem | Kidney failure | cq79 | none | none |
| dx_urt | Urticaria | cq43 | lib 277 + wider | lib 277 |
| dx_urt | Hives | cq77 | lib 277 + wider | lib 277 |
| dx_uti | Infection (UTI, prostatitis) | cq31 | lib 58 + wider | lib 58 |
| dx_uti | Urine infection | cq69 | wider | none |
| dx_uti | Bladder infection (cystitis) | cq103 | lib 58,110 | lib 58,110 |
| dx_vag | Vaginal infection or pelvic cause | cq27 | wider | none |
| dx_vag | Genital irritation or infection | cq77 | wider | none |
| dx_vag | Vaginal infection or atrophy | cq88 | lib 153 + wider | lib 153 |
| dx_valve | Valve disease (aortic stenosis, endocarditis) | cp2 | wider | none |
| dx_valve | Valve disease (aortic stenosis) | cq1 | wider | none |
| dx_valve | Valve disease (aortic) | cq42 | wider | none |
| dx_vasc | Rare vascular / other | cq5 | wider | none |
| dx_vasc | Rare vascular / other | cq17 | wider | none |
| dx_vasc | Anti-GBM / granulomatosis with polyangiitis | cq7 | none | none |
| dx_vasc | Vasculitis | cq44 | wider | none |
| dx_vasc | Blood vessel injury | cq66 | none | none |
| dx_vasc | Vessel cause (pulsing sound) | cq71 | none | none |
| dx_vasc | Limb artery injury | cq73 | wider | none |
| dx_vasc | Poor blood supply (vascular) | cq88 | wider | none |
| dx_vasc | Arteritis or vasculitis | cq92 | wider | none |
| dx_vasc | Vascular parkinsonism | cq101 | own + wider | own |
| dx_vasc | Vascular injury | cq53 | none | none |
| dx_venous | Chronic venous insufficiency | cq10 | own + lib 132 | own + lib 132 |
| dx_venous | Venous stasis ulcer | cq104 | none | none |
| dx_vir | Viral chest infection | cq9 | own + lib 49,95 + wider | own + lib 49,95 |
| dx_vir | Acute viral hepatitis | cq15 | own + lib 101 | own + lib 101 |
| dx_viral | Self-limiting viral illness | cq32 | own + lib 48,88 + wider | own + lib 48,88 |
| dx_viral | Viral conjunctivitis | cq55 | lib 193,196 + wider | lib 193,196 |
| dx_viral | Viral sore throat | cq60 | own + lib 91,235 | own + lib 91,235 |
| dx_viral | Hoarseness after a cold | cq70 | lib 236 | lib 236 |
| dx_vt | Ventricular tachycardia | cq8 | wider | none |
| dx_vt | Ovarian virilising tumour | cq85 | wider | none |
| dx_vv | Vasovagal or hyperventilation | cq49 | wider | none |
| dx_vv | Varicose veins | cq106 | lib 132 | lib 132 |
| dx_wax | Wax or foreign body | cq58 | none | none |
| dx_wax | Ear wax (cerumen) | cq59 | own + wider | own |
| dx_wax | Wax or object in ear | cq71 | none | none |
| dx_wd | Withdrawal (alcohol, sedative, opioid) | cq46 | wider | none |
| dx_wd | Alcohol withdrawal | cq62 | wider | none |
| dx_wd | Withdrawal or rebound | cq76 | wider | none |
| dx_wd | Alcohol or sedative withdrawal | cq78 | wider | none |
| dx_wd | Drug or alcohol withdrawal | cq80 | wider | none |
| dx_wd | Alcohol or barbiturate withdrawal | cq95 | none | none |
| dx_young | Meckel / intussusception | cq18 | wider | none |
| dx_young | Immature cycles in teenagers | cq86 | none | none |
| dx_zoster | Shingles | cp2 | own + lib 271 + wider | own + lib 271 |
| dx_zoster | Shingles | cq33 | lib 271 + wider | lib 271 |
| dx_zoster | Shingles (herpes zoster) | cq43 | lib 271 + wider | lib 271 |
| dx_zoster | Ramsay Hunt or viral nerve loss | cq58 | none | none |

## Decisions taken in 2.16.173

- The wider list stays removed everywhere, including under a diagnosis that has its own prescription. One answer per diagnosis.
- Book page numbers (RXD `p`) dropped from rxp0461, rxp0462 and rxp0463, so the card shows the drug lines and no page. 0461 said 379 and 0462 said 387, both past the highest page used anywhere in the file (336). 0463 said 103, which is not a page that can be confirmed for that entry and, read as a post id, is Ped Giardia Lambia. rxp0463 also loses its "re-checked page" tick, since the tick pointed at the page that is no longer shown. The entry text is unchanged.
- Paediatric restriction as built: rxp0469, rxp0472 and rxp0026 show only for a case under 12. rxp0119, rxp0121 and rxp0079 are left unrestricted because the channel text does not say the entry is for children.
- Brand-to-generic map kept at the three spans the text supports: Hydrocort -> Hydrocortisone (2 spans, post 266) and Ofloxacine -> Ofloxacin (1 span, post 195). Nothing is wired into drug_links.json. The owner was asked about the rest and said to leave them as they are: Vagyl and Fuciderm stay unlinked, no mapping added, and the brand file stays at those three spans. The other names carried in rx/brand_generic.json as unsure_not_mapped stay unmapped for the same reason: Reparil, Proximol, Supravit, Betadine, Nizapex, Oflex, GTN, Calcid, No Rash, Amrizole N, Sutrium, Uvamine retard, Erythin, Hemojet, Cortilone.
- Post 372 (Pulmonary Embolism) is linked to PE in cq1, cq4, cq7, cq8, cq9 and cq115, in addition to cp2. The link is only where that pathway's diagnosis is named exactly "Pulmonary embolism" and the post carries the same title. cq21 keeps its own oedema post (371) and cq22 ("Massive PE") stays unlinked. Checked in the running build: all six pathways open the post, and none of them opened it before this change.
