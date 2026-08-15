/* ===== exact Avionté / Froala style strings (from the approved sample) ===== */
var S_ROOT   = 'fr-original-style="font-family:Roboto;font-size:13px;" style="font-family: Roboto; font-size: 13px; box-sizing: border-box;"';
var S_DIV    = 'fr-original-style="box-sizing: border-box; font-family: inherit; font-size: inherit;" style="box-sizing: border-box; font-family: inherit; font-size: inherit;"';
var S_STRONG = 'fr-original-style="box-sizing: border-box; font-weight: bold; font-family: inherit; font-size: inherit;" style="box-sizing: border-box; font-weight: bold; font-family: inherit; font-size: inherit;"';
var S_BR     = 'style="box-sizing: border-box; font-family: inherit; font-size: inherit;" fr-original-style="box-sizing: border-box; font-family: inherit; font-size: inherit;"';
var S_UL     = 'fr-original-style="box-sizing: border-box; font-family: inherit; font-size: inherit; margin-top: 0px; margin-bottom: 10px;" style="box-sizing: border-box; font-family: inherit; font-size: inherit; margin-top: 0px; margin-bottom: 10px;"';
var S_HR     = 'style="clear: both; user-select: none; break-after: page; height: 0px; box-sizing: content-box; margin-top: 20px; margin-bottom: 20px; border-width: 1px 0px 0px; border-style: solid none none; border-right-color: initial; border-bottom-color: initial; border-left-color: initial; border-image: initial; border-top-color: rgb(238, 238, 238); font-family: inherit; font-size: inherit;" fr-original-style="clear: both; user-select: none; break-after: page; height: 0px; box-sizing: content-box; margin-top: 20px; margin-bottom: 20px; border-width: 1px 0px 0px; border-right-style: initial; border-bottom-style: initial; border-left-style: initial; border-right-color: initial; border-bottom-color: initial; border-left-color: initial; border-image: initial; border-top-style: solid; border-top-color: rgb(238, 238, 238); font-family: inherit; font-size: inherit;"';

/* ===== fixed boilerplate (identical on every posting) ===== */
var APPLY_LINE = '<div style="box-sizing: border-box;"><strong><em>Apply now and our AI Recruiter, Valerie, will reach out ASAP to learn more about how you match this role!</em></strong></div>';
var WHY_PARA = 'Enjoy <strong ' + S_STRONG + '>weekly pay</strong>, access to <strong ' + S_STRONG + '>health coverage options</strong> through Benefits in a Card (including preventative and minimum value plans), and <strong ' + S_STRONG + '>temp-to-hire opportunities</strong> for long-term stability where applicable. As a <strong ' + S_STRONG + '>family-owned company</strong><strong ' + S_STRONG + '>&nbsp;with over 45 years in business</strong>, we pride ourselves on providing personalized support through a<strong ' + S_STRONG + '>&nbsp;local, dedicated recruiter&nbsp;</strong>and maintaining a strong reputation backed by positive online ratings. We are committed to fostering an inclusive workplace and are proud to be an<strong ' + S_STRONG + '>&nbsp;Equal Opportunity Employer</strong>, welcoming candidates from all backgrounds and experiences.';
var FOOTER_PARA = 'Doherty Staffing Solutions offers our valued contract employees health coverage through Benefits in a Card (preventative benefit and minimum value plans), along with weekly paychecks via a prepaid card from CHANGE. Learn more and find helpful links to additional resources at www.doherty.com/job-seekers/employee-benefits.';

/* ===== helpers ===== */
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/'/g,'&#39;'); }
function norm(s){ return (s||'').replace(/ /g,' ').replace(/\s+/g,' ').trim(); }
/* detection-only normalization: fold curly quotes/apostrophes to straight so headings
   like "What You’ll Do" (curly apostrophe) still match. Values keep their original typography. */
function lower(s){ return norm(s).toLowerCase().replace(/[‘’‛]/g,"'").replace(/[“”]/g,'"'); }
var DIV  = function(inner){ return '<div ' + S_DIV + '>' + inner + '</div>'; };
var BR   = function(){ return '<div ' + S_DIV + '><br ' + S_BR + '></div>'; };
var HR   = function(){ return '<hr ' + S_HR + '>'; };
var HEAD = function(t){ return '<div ' + S_DIV + '><strong ' + S_STRONG + '>' + t + '</strong></div>'; };

/* ---- mapping layer: alternate labels/headings recruiters actually use map to our fields ---- */
/* Field labels. Multi-word synonyms are listed before shorter ones so "Pay Rate" wins over "Pay". */
var FIELD_LABELS = {
  location:     ['location','work location','job location','city/state','city, state','city'],
  compensation: ['compensation','pay rate','pay range','rate of pay','hourly rate','starting pay','starting wage','pay','wages','wage','salary'],
  schedule:     ['work schedule','schedule','hours/shift','hours','shift times','shift','shifts'],
  jobType:      ['employment type','job type','position type']
};
/* Section headings. First match by "line starts with" wins. */
var HEAD_SYN = {
  about: ['about the opportunity','about the role','about the position','about this role','about'],
  do:    ["what you'll do","what you will do",'responsibilities','key responsibilities','job duties','duties',"what you'll be doing",'day-to-day responsibilities'],
  bring: ["what you need to bring","what you'll bring","what you will bring",'requirements','requirements & qualifications','qualifications','required qualifications','minimum qualifications','what we require',"what we're looking for"],
  ready: ['ready to apply','how to apply','to apply']
};
function escRe(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }
/* Strip a known label prefix (label may be followed by :, -, or underscore fill-ins) and return the value. */
function fieldValue(text, labels){
  var t = norm(text), i, re, m, val;
  for(i=0;i<labels.length;i++){
    re = new RegExp('^' + escRe(labels[i]) + '(?![a-z])', 'i');   // label at start, not part of a longer word
    m = t.match(re);
    if(m){ val = t.slice(m[0].length).replace(/^[\s:_\-–—]+/,'').trim(); if(val){ return val; } }
  }
  return null;
}
/* a plausible unlabelled job-title line: short, not a URL/email/boilerplate */
function looksLikeTitle(t){
  if(!t || t.length>80) return false;
  if(/^(https?:|www\.|mailto:)/i.test(t)) return false;
  if(t.indexOf('@')>-1 || t.indexOf('©')>-1) return false;
  if(/confidential|all rights reserved/i.test(t)) return false;
  return true;
}
function isHeading(text, key){
  var t = lower(text), syn, i;
  if(key==='apply')  return t.indexOf('apply now')===0;
  if(key==='why')    return t.indexOf('why you')===0 && t.indexOf('doherty')>-1;
  if(key==='footer') return t.indexOf('doherty staffing solutions offers')===0;
  syn = HEAD_SYN[key];
  if(!syn){ return false; }
  for(i=0;i<syn.length;i++){ if(t.indexOf(syn[i])===0){ return true; } }
  return false;
}
/* separator lines (rows of underscores/dashes/pipes) carry no content */
function isSeparator(t){ return /^[_\-–—|\s]{3,}$/.test(t); }

/* blocks: [{text, isList}] from the open Word document */
function parseBlocks(blocks){
  var d = { jobTitle:'', location:'', compensation:'', schedule:'', jobType:'', about:[], doBullets:[], bringBullets:[], ready:[], warnings:[] };
  var state = 'header', i, b, t, v, titleFallback = '';
  for(i=0;i<blocks.length;i++){
    b = blocks[i];
    t = norm(b.text);
    if(t==='' || isSeparator(t)){ continue; }

    // real bulleted list items feed the section we're in
    if(b.isList){
      if(state==='do'){ d.doBullets.push(esc(t)); }
      else if(state==='bring'){ d.bringBullets.push(esc(t)); }
      continue;
    }

    // labelled fields are only expected in the header region (before any section)
    if(state==='header'){
      if(!d.jobTitle && (v=fieldValue(t,['job title','position title']))!==null){ d.jobTitle=v; continue; }
      if(!d.location && (v=fieldValue(t,FIELD_LABELS.location))!==null){ d.location=v; continue; }
      if(!d.compensation && (v=fieldValue(t,FIELD_LABELS.compensation))!==null){ d.compensation=v; continue; }
      if(!d.schedule && (v=fieldValue(t,FIELD_LABELS.schedule))!==null){ d.schedule=v; continue; }
      if(!d.jobType && (v=fieldValue(t,FIELD_LABELS.jobType))!==null){ d.jobType=v; continue; }
    }

    // section boundaries (checked in every state so we can transition)
    if(isHeading(t,'about')){ state='about'; continue; }
    if(isHeading(t,'apply')){ if(state==='about'){ state='postabout'; } continue; }
    if(isHeading(t,'do')){ state='do'; continue; }
    if(isHeading(t,'bring')){ state='bring'; continue; }
    if(isHeading(t,'why')){ state='why'; continue; }
    if(isHeading(t,'ready')){ state='ready'; continue; }
    if(isHeading(t,'footer')){ state='footer'; continue; }

    // body content: in a duties/requirements section, plain paragraphs count as bullets too
    if(state==='do'){ d.doBullets.push(esc(t)); }
    else if(state==='bring'){ d.bringBullets.push(esc(t)); }
    else if(state==='about'){ d.about.push(esc(t)); }
    else if(state==='ready'){ d.ready.push(esc(t)); }
    else if(state==='header' && !titleFallback && looksLikeTitle(t)){ titleFallback = t; }  // unlabelled first line = job title
  }
  // if no explicit "Job Title:" label, use the first plain line at the top
  if(!d.jobTitle && titleFallback){ d.jobTitle = titleFallback; }

  if(!d.jobTitle) d.warnings.push('Job Title');
  if(!d.location) d.warnings.push('Location');
  if(!d.compensation) d.warnings.push('Compensation');
  if(!d.schedule) d.warnings.push('Schedule');
  if(!d.doBullets.length) d.warnings.push('"What You’ll Do" bullets');
  if(!d.bringBullets.length) d.warnings.push('"What You Need to Bring" bullets');
  if(!d.about.length) d.warnings.push('About text');
  if(!d.ready.length) d.warnings.push('Ready-to-Apply text');
  return d;
}

function buildList(items){
  var out = '<ul ' + S_UL + '>', i;
  if(!items.length){ items = ['&nbsp;']; }
  for(i=0;i<items.length;i++){ out += '<li ' + S_DIV + '>' + items[i] + '</li>'; }
  return out + '</ul>';
}
function build(d){
  var jt = d.jobTitle ? esc(d.jobTitle) : '[Job Title]';
  var loc = d.location ? esc(d.location) : '[City, ST]';
  var comp = d.compensation ? esc(d.compensation) : '[Pay Rate/Range] - Weekly pay!';
  var sch = d.schedule ? esc(d.schedule) : '[Schedule]';
  var jtype = d.jobType ? esc(d.jobType) : 'Temporary/Contract';
  var p = [];
  p.push('<div ' + S_ROOT + '>'); p.push('<div ' + S_ROOT + '>');
  p.push('<div ' + S_DIV + '><strong>Job Title:</strong> ' + jt + '</div>'); p.push(BR());
  p.push('<div ' + S_DIV + '><strong>Location:&nbsp;</strong>' + loc + '</div>'); p.push(BR());
  p.push('<div ' + S_DIV + '><strong>Compensation:&nbsp;</strong>' + comp + '</div>'); p.push(BR());
  p.push('<div ' + S_DIV + '><strong>Schedule:&nbsp;</strong>' + sch + '</div>'); p.push(BR());
  p.push('<div ' + S_DIV + '><strong>Job Type:</strong> ' + jtype + '</div>');
  p.push(HR());
  p.push(HEAD('About the Opportunity')); p.push(BR());
  for(var a=0;a<d.about.length;a++){ p.push(DIV(d.about[a])); }
  p.push(APPLY_LINE); p.push(HR());
  p.push(HEAD('What You&#39;ll Do as a ' + jt + ':')); p.push(buildList(d.doBullets));
  p.push(HEAD('What You Need to Bring to the ' + jt + ' Role:')); p.push(buildList(d.bringBullets));
  p.push(HR());
  p.push(HEAD('Why You&#39;ll Like Working with Doherty Staffing Solutions')); p.push(BR()); p.push(DIV(WHY_PARA));
  p.push(HR());
  p.push(HEAD('Ready to Apply?')); p.push(BR());
  if(d.ready.length){ for(var r=0;r<d.ready.length;r++){ p.push(DIV(d.ready[r])); } } else { p.push(DIV('&nbsp;')); }
  p.push(HR());
  p.push('<div ' + S_DIV + '><em ' + S_DIV + '>' + FOOTER_PARA + '</em></div>');
  p.push('</div></div>');
  return p.join('\n');
}

/* ===== UI ===== */
var els = {};
Office.onReady(function(info){
  ['convertBtn','copyBtn','toggleBtn','status','results','fields','output','brandLogo'].forEach(function(id){ els[id]=document.getElementById(id); });
  els.brandLogo.src = 'data:image/png;base64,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';
  var __foot=document.querySelector('.foot');
  if(__foot){ __foot.innerHTML="Runs on your computer. Nothing leaves this document.<br><span class=\"tag\" style=\"white-space:nowrap\">Doherty Staffing Solutions</span><br><span class=\"tag\" style=\"white-space:nowrap\">The Employment Experts</span>"; }
  if(info.host !== Office.HostType.Word){
    setStatus('Please open this add-in inside Microsoft Word.', 'err');
    els.convertBtn.disabled = true;
    return;
  }
  els.convertBtn.addEventListener('click', convert);
  els.copyBtn.addEventListener('click', copyOut);
  els.toggleBtn.addEventListener('click', function(){
    var hidden = els.output.classList.contains('hidden');
    els.output.classList.toggle('hidden');
    els.toggleBtn.textContent = hidden ? 'Hide code' : 'Show code';
  });
});

function setStatus(msg, kind){ els.status.textContent = msg; els.status.className = 'status show ' + (kind||''); }

function renderFields(d){
  function row(k,v,cls){ return '<div class="f"><span class="k">'+k+'</span><span class="v '+(cls||'')+'">'+v+'</span></div>'; }
  var h = '';
  h += row('Job Title', d.jobTitle || 'not found', d.jobTitle?'':'miss');
  h += row('Location', d.location || 'not found', d.location?'':'miss');
  h += row('Compensation', d.compensation || 'not found', d.compensation?'':'miss');
  h += row('Schedule', d.schedule || 'not found', d.schedule?'':'miss');
  h += row('Job Type', d.jobType || 'Temporary/Contract (default)', '');
  h += row('About paragraphs', d.about.length || '0', d.about.length?'count':'miss');
  h += row('"Do" bullets', d.doBullets.length || '0', d.doBullets.length?'count':'miss');
  h += row('"Bring" bullets', d.bringBullets.length || '0', d.bringBullets.length?'count':'miss');
  h += row('Ready-to-Apply', d.ready.length || '0', d.ready.length?'count':'miss');
  els.fields.innerHTML = h;
}

function convert(){
  setStatus('Reading the document…','');
  Word.run(function(ctx){
    var paras = ctx.document.body.paragraphs;
    paras.load('items');
    return ctx.sync().then(function(){
      paras.items.forEach(function(p){ p.load('text,isListItem'); });
      return ctx.sync();
    }).then(function(){
      var blocks = paras.items.map(function(p){ return { text:p.text, isList:p.isListItem }; });
      var d = parseBlocks(blocks);
      renderFields(d);
      els.output.value = build(d);
      els.results.classList.remove('hidden');
      els.output.classList.add('hidden');
      els.toggleBtn.textContent = 'Show code';
      if(d.warnings.length){ setStatus('Converted, but check: ' + d.warnings.join(', ') + '.', 'err'); }
      else { setStatus('Converted. Click Copy HTML, then paste into Avionté.', 'ok'); }
    });
  }).catch(function(e){ setStatus('Could not read the document: ' + (e && e.message ? e.message : e), 'err'); });
}

function copyOut(){
  var text = els.output.value;
  if(!text){ return; }
  function done(){ els.copyBtn.textContent='Copied!'; setTimeout(function(){ els.copyBtn.textContent='Copy HTML'; },1500); }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done, fallback);
  } else { fallback(); }
  function fallback(){
    els.output.classList.remove('hidden');
    els.output.select();
    try{ document.execCommand('copy'); done(); }
    catch(e){ setStatus('Press Ctrl+C to copy the selected code.', 'err'); }
  }
}
