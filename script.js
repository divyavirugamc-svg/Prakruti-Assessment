// Questions data
const QUESTIONS = [
  {q:"Body Frame", v:"Thin, light, underweight", p:"Medium, muscular", k:"Heavy, broad, strong"},
  {q:"Skin Type", v:"Dry, rough, cold", p:"Warm, reddish, prone to rashes", k:"Smooth, oily, pale"},
  {q:"Hair", v:"Dry, brittle, frizzy", p:"Fine, early greying, thinning", k:"Thick, oily, wavy"},
  {q:"Eyes", v:"Small, active, restless", p:"Sharp, penetrating, reddish", k:"Large, calm, watery"},
  {q:"Appetite", v:"Irregular, variable", p:"Strong, sharp hunger", k:"Slow, steady"},
  {q:"Digestion", v:"Bloating, constipation", p:"Loose stools, acidity", k:"Slow, heavy digestion"},
  {q:"Sleep Pattern", v:"Light, easily disturbed", p:"Moderate, dream-active", k:"Deep, long, heavy"},
  {q:"Body Temperature", v:"Cold hands & feet", p:"Warm, sweats easily", k:"Cool, stable"},
  {q:"Speech", v:"Fast, unclear, changing", p:"Sharp, precise", k:"Slow, calm, soft"},
  {q:"Walking Style", v:"Quick, irregular", p:"Moderate, purposeful", k:"Slow, steady"},
  {q:"Mind Nature", v:"Imaginative, anxious", p:"Ambitious, focused", k:"Calm, patient, stable"},
  {q:"Memory", v:"Short-term, forgetful", p:"Sharp, clear", k:"Long-term, steady"},
  {q:"Emotional Tendency", v:"Fear, worry", p:"Anger, irritability", k:"Attachment, greed"},
  {q:"Stress Response", v:"Nervous, restless", p:"Irritated, impatient", k:"Withdrawn, sluggish"},
  {q:"Energy Level", v:"Bursts, then fatigue", p:"Sustained, high", k:"Slow, steady"},
  {q:"Body Movement", v:"Restless, fidgety", p:"Precise, controlled", k:"Slow, stable"},
  {q:"Voice", v:"Dry, hoarse, variable", p:"Sharp, commanding", k:"Soft, deep, melodious"},
  {q:"Overall Nature", v:"Quick, adaptable, changeable", p:"Intense, determined", k:"Grounded, resistant to change"}
];

// Build form
const qList = document.getElementById('questions-list');
QUESTIONS.forEach((item, idx)=>{
  const li = document.createElement('li');
  li.className = 'question';
  const title = document.createElement('div');
  title.className='q-title';
  title.textContent = (idx+1)+'. '+item.q;
  li.appendChild(title);

  const opts = document.createElement('div');
  opts.className = 'options';
  ['v','p','k'].forEach(code=>{
    const label = document.createElement('label');
    label.className = 'option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'q'+idx;
    input.value = code==='v' ? 'Vata' : code==='p' ? 'Pitta' : 'Kapha';
    input.required = true;
    label.appendChild(input);
    const span = document.createElement('span');
    span.textContent = code==='v' ? item.v : code==='p' ? item.p : item.k;
    label.appendChild(span);
    opts.appendChild(label);
  });
  li.appendChild(opts);
  qList.appendChild(li);
});

// Helpers
function getAnswers(formData){
  const answers = [];
  for(let i=0;i<QUESTIONS.length;i++){
    answers.push(formData.get('q'+i));
  }
  return answers;
}

function analyze(answers){
  const counts = {Vata:0,Pitta:0,Kapha:0};
  answers.forEach(a=>{ if(a) counts[a]++; });
  const total = answers.length;
  const sorted = Object.entries(counts).sort((a,b)=>b[1]-a[1]);
  let dominant;
  const topCount = sorted[0][1], secondCount = sorted[1][1], thirdCount = sorted[2][1];
  if(topCount===secondCount && topCount===thirdCount){
    dominant = 'Tridoshic (balanced)';
  } else if(topCount===secondCount){
    dominant = `${sorted[0][0]} - ${sorted[1][0]} (dual)`;
  } else {
    dominant = sorted[0][0];
  }
  return {counts,total,dominant,percent:{
    Vata: Math.round((counts.Vata/total)*100),
    Pitta: Math.round((counts.Pitta/total)*100),
    Kapha: Math.round((counts.Kapha/total)*100)
  }};
}

function renderResult(res, answers){
  document.getElementById('result').hidden = false;
  document.getElementById('summary').innerHTML = `<strong>Dominant:</strong> ${res.dominant}`;
  document.getElementById('breakdown').innerHTML = `
    <div class="pill">Vata: ${res.counts.Vata} (${res.percent.Vata}%)</div>
    <div class="pill">Pitta: ${res.counts.Pitta} (${res.percent.Pitta}%)</div>
    <div class="pill">Kapha: ${res.counts.Kapha} (${res.percent.Kapha}%)</div>
  `;
  // simple advice
  let adviceText = '';
  if(res.dominant.includes('Vata')) adviceText += '<h3>General tips for Vata</h3><ul><li>Follow warm, grounding diet</li><li>Regular routine & good sleep</li></ul>';
  if(res.dominant.includes('Pitta')) adviceText += '<h3>General tips for Pitta</h3><ul><li>Cool, calming foods & avoid spicy excess</li><li>Relaxation and cooling practices</li></ul>';
  if(res.dominant.includes('Kapha')) adviceText += '<h3>General tips for Kapha</h3><ul><li>Stimulating, light diet & regular exercise</li><li>Warm, dry foods and active routine</li></ul>';
  document.getElementById('advice').innerHTML = adviceText;
  // store latest in localStorage
  const record = {timestamp: new Date().toISOString(), answers, result: res};
  localStorage.setItem('prakruti_last', JSON.stringify(record));
}

// CSV download
function downloadCSV(answers,res){
  const headers = ['timestamp', ...QUESTIONS.map((q,i)=>`Q${i+1}: ${q.q}`), 'Vata','Pitta','Kapha','Dominant'];
  const row = [new Date().toISOString(), ...answers, res.counts.Vata, res.counts.Pitta, res.counts.Kapha, res.dominant];
  const csv = [headers.join(','), row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')].join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'prakruti_responses_'+(new Date().toISOString().slice(0,19).replace(/[:T]/g,'-'))+'.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Events
document.getElementById('prakruti-form').addEventListener('submit', e=>{
  e.preventDefault();
  const formData = new FormData(e.target);
  const answers = getAnswers(formData);
  const res = analyze(answers);
  renderResult(res, answers);
});

document.getElementById('reset-btn').addEventListener('click', ()=>{
  if(confirm('Clear all answers?')){
    document.getElementById('prakruti-form').reset();
    document.getElementById('result').hidden = true;
  }
});

document.getElementById('download-csv-btn').addEventListener('click', ()=>{
  const last = localStorage.getItem('prakruti_last');
  if(!last){ alert('No results yet — submit the form first.'); return; }
  const record = JSON.parse(last);
  downloadCSV(record.answers, record.result);
});

document.getElementById('copy-result').addEventListener('click', ()=>{
  const last = JSON.parse(localStorage.getItem('prakruti_last')||'null');
  if(!last){ alert('No results to copy. Submit first.'); return; }
  const txt = `Prakruti result (${last.timestamp}): ${last.result.dominant}\nVata:${last.result.counts.Vata} Pitta:${last.result.counts.Pitta} Kapha:${last.result.counts.Kapha}`;
  navigator.clipboard.writeText(txt).then(()=> alert('Result copied to clipboard'));
});

document.getElementById('print-result').addEventListener('click', ()=>{ window.print(); });

// On load: if saved result exists, show it
window.addEventListener('load', ()=>{
  const last = localStorage.getItem('prakruti_last');
  if(last){
    const rec = JSON.parse(last);
    renderResult(rec.result, rec.answers);
  }
});
