/* Directory search and clinical-area filter (UI redesign, 21 Nov 2026). */
(function(){
  /* Abbreviation and synonym map (added 3 December 2026): common UK primary care shorthand.
     Single tokens expand to full terms; multi-word phrases map back to the shorthand.
     Alternatives shorter than 3 characters are never used for substring matching (so "mi" never hits "migraine").
     Ambiguous shorthand that cannot be mapped safely is deliberately omitted: MS, DM, OD, BD, HR, SOB. */
  var ABBR={"af":["atrial fibrillation"],"ckd":["chronic kidney disease"],"copd":["chronic obstructive pulmonary disease"],"t2dm":["type 2 diabetes"],"t2d":["type 2 diabetes"],"hrt":["hormone replacement therapy","menopause"],"cvd":["cardiovascular"],"acs":["acute coronary syndrome","chest pain"],"mi":["myocardial infarction","heart attack","chest pain"],"hf":["heart failure"],"bp":["blood pressure","hypertension"],"gord":["reflux","dyspepsia"],"gerd":["reflux","dyspepsia"],"ibs":["irritable bowel syndrome"],"uti":["urinary tract infection"],"sti":["sexually transmitted infection"],"lrti":["pneumonia","chest infection","cough"],"urti":["sore throat","sinusitis","cough"],"tia":["transient ischaemic attack","stroke"],"dvt":["deep vein thrombosis"],"pe":["pulmonary embolism"],"cva":["stroke","cerebrovascular"],"oa":["osteoarthritis"],"ra":["rheumatoid arthritis","rheumatoid"],"adhd":["attention deficit hyperactivity"],"asd":["autism"],"ecg":["electrocardiogram"],"tft":["thyroid function","thyroid"],"fbc":["full blood count","anaemia"],"hba1c":["diabetes"],"egfr":["kidney"],"psa":["prostate"],"gtn":["glyceryl trinitrate"],"ppi":["proton pump","dyspepsia"],"nsaid":["anti-inflammatory"],"nsaids":["anti-inflammatory"],"doac":["apixaban","rivaroxaban","anticoagulant"],"ssri":["antidepressant","depression"],"snri":["antidepressant","depression"],"cocp":["combined oral contraceptive","contraception"],"pop":["progestogen","contraception"],"iud":["intrauterine","contraception"],"ius":["intrauterine","contraception"],"larc":["contraception"],"sglt2":["diabetes"],"hmb":["heavy menstrual bleeding","heavy periods"],"bph":["prostatic","urinary"],"ed":["erectile dysfunction","impotence"],"aom":["otitis media","ear infection"],"rsv":["bronchiolitis"],"bcc":["basal cell","skin lesion"],"scc":["squamous","skin lesion"],"tloc":["transient loss of consciousness","blackout"],"nstemi":["acute coronary syndrome","chest pain"],"stemi":["acute coronary syndrome","chest pain"],"cholesterol":["statin","cardiovascular"]};
  var ABBR_PHRASES=[["chronic obstructive pulmonary disease",["copd"]],["chronic kidney disease",["ckd"]],["hormone replacement therapy",["hrt","menopause"]],["heavy menstrual bleeding",["hmb"]],["acute coronary syndrome",["acs","chest pain"]],["sexually transmitted infection",["sti"]],["urinary tract infection",["uti"]],["deep vein thrombosis",["dvt"]],["transient ischaemic attack",["tia","stroke"]],["irritable bowel syndrome",["ibs"]],["atrial fibrillation",["atrial fibrillation"]],["blood pressure",["hypertension"]],["heart attack",["acute coronary syndrome","chest pain","myocardial infarction"]],["chest infection",["pneumonia","cough"]],["erectile dysfunction",["impotence"]],["proton pump inhibitor",["ppi","dyspepsia"]]];
  function abbrGroups(v){
    var groups=[],rest=' '+v+' ';
    ABBR_PHRASES.forEach(function(pair){
      if(rest.indexOf(' '+pair[0]+' ')>-1){
        var g=pair[1].filter(function(a){return a.length>=3;});g.push(pair[0]);groups.push(g);
        rest=rest.split(' '+pair[0]+' ').join(' ');
      }
    });
    rest.split(' ').forEach(function(p){
      if(!p)return;
      if(ABBR[p]){var g=ABBR[p].filter(function(a){return a.length>=3;});if(p.length>=3)g.push(p);groups.push(g);}
      else groups.push([p]);
    });
    return groups;
  }
const cards=[...document.querySelectorAll('#pathways article')];
const groups=[...document.querySelectorAll('#pathways .group')];
const search=document.querySelector('#search');
let area='all';
const q0=new URLSearchParams(location.search).get('q');
if(q0)search.value=q0;
function filter(){
  const q=search.value.toLowerCase().trim();const qgroups=abbrGroups(q);let n=0;
  cards.forEach(c=>{const hay=(c.dataset.search+' '+c.dataset.groupLabel+' '+c.querySelector('h4').textContent).toLowerCase();const match=qgroups.every(g=>g.some(alt=>hay.includes(alt)))&&(area==='all'||c.dataset.group===area);c.hidden=!match;if(match)n++});
  groups.forEach(g=>{g.hidden=!g.querySelector('article:not([hidden])')});
  document.querySelector('#count').textContent=`${n} of ${cards.length} entries`;
  document.querySelector('#empty').hidden=n>0;
}
search.addEventListener('input',filter);
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
  area=b.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});
  filter();
}));
filter();
if(q0)document.querySelector('#pathways').scrollIntoView();
document.querySelector('#copy').addEventListener('click',async()=>{const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText(document.querySelector('#template').textContent);status.textContent='Headings copied.'}catch{status.textContent='Copy unavailable. Select the headings above and copy them manually.'}});
})();
