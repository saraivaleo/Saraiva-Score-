
const COEF = {
  "Intercepto": -2.0,
  "TMHT_low": 1.2,
  "ULBT_III": 1.4,
  "ULBT_II": 0.8,
  "Open_lt3": 1.5,
  "History_DI": 1.3,
  "Mall_IV": 1.6,
  "Mall_III": 1.0,
  "TMD_lt6": 1.0,
  "NeckMob_red": 1.2,
  "NC_TMD_gt5": 0.7,
  "DSE_high": 0.9,
  "Tongue_thick": 0.6,
  "HMDR_abn": 0.7
};
const ORDER = ["TMHT_low", "ULBT_III", "ULBT_II", "Open_lt3", "History_DI", "Mall_IV", "Mall_III", "TMD_lt6", "NeckMob_red", "NC_TMD_gt5", "DSE_high", "Tongue_thick", "HMDR_abn"];
const LABELS = {"TMHT_low": "TMHT ≤ 50 mm", "ULBT_III": "ULBT classe III (incapaz)", "ULBT_II": "ULBT classe II (parcial)", "Open_lt3": "Abertura oral < 3 cm", "History_DI": "História de intubação difícil", "Mall_IV": "Mallampati IV", "Mall_III": "Mallampati III", "TMD_lt6": "TMD < 6 cm", "NeckMob_red": "Mobilidade cervical reduzida", "NC_TMD_gt5": "Razão NC/TMD > 5", "DSE_high": "US: Distância pele–epiglote aumentada", "Tongue_thick": "US: Língua espessa", "HMDR_abn": "US: HMDR anormal"};
const US_KEYS = ["DSE_high","Tongue_thick","HMDR_abn"];

function logistic(x){return 1/(1+Math.exp(-x));}

function buildCards(ultrasoundActive){
  const cards = document.getElementById('cards');
  cards.innerHTML = '';
  ORDER.forEach(k=>{
    const label = document.createElement('label');
    label.className = 'card';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('data-key', k);
    if(!ultrasoundActive && US_KEYS.includes(k)) input.disabled = true;
    const span = document.createElement('span');
    span.textContent = LABELS[k];
    label.appendChild(input);
    label.appendChild(span);
    cards.appendChild(label);
  });
}

function calc(state){
  let eta = COEF['Intercepto']||0;
  const rows = [];
  ORDER.forEach(k=>{
    const el = document.querySelector(`[data-key="{}"]`.replace("{}",k));
    let xi = el && el.checked ? 1 : 0;
    if(!state.ultrasoundActive && US_KEYS.includes(k)) xi = 0;
    const bi = COEF[k]||0;
    eta += bi*xi;
    rows.push([LABELS[k], bi, xi, bi*xi]);
  });
  const p = logistic(eta);
  document.getElementById('beta0').textContent = (COEF['Intercepto']||0).toFixed(6);
  document.getElementById('eta').textContent = eta.toFixed(3);
  document.getElementById('prob').textContent = (p*100).toFixed(1) + '%';

  const risk = document.getElementById('risk');
  risk.classList.remove('low','mid','high');
  if (p < 0.10) { risk.textContent = 'Baixo'; risk.classList.add('low'); }
  else if (p < 0.30) { risk.textContent = 'Intermediário'; risk.classList.add('mid'); }
  else { risk.textContent = 'Alto'; risk.classList.add('high'); }

  const tbody = document.getElementById('table-rows');
  tbody.innerHTML = '';
  rows.forEach(r=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r[0]}</td><td>${r[1].toFixed(4)}</td><td>${r[2]}</td><td>${r[3].toFixed(4)}</td>`;
    tbody.appendChild(tr);
  });

  document.getElementById('us-label').textContent = state.ultrasoundActive ? 'Ultrassom: ON' : 'Ultrassom: OFF';
  document.getElementById('coef-json').textContent = JSON.stringify(COEF, null, 2);
}

function init(){
  const state = { ultrasoundActive: true };
  buildCards(state.ultrasoundActive);

  document.querySelectorAll('input[type="checkbox"]').forEach(ch=> ch.addEventListener('change', ()=>calc(state)));
  document.getElementById('clear').addEventListener('click', ()=>{ document.querySelectorAll('input[type="checkbox"]').forEach(ch=> ch.checked=false); calc(state); });
  document.getElementById('preset-low').addEventListener('click', ()=>{ document.querySelectorAll('input[type="checkbox"]').forEach(ch=> ch.checked=false); calc(state); });
  document.getElementById('preset-high').addEventListener('click', ()=>{ document.querySelectorAll('input[type="checkbox"]').forEach(ch=> ch.checked=true); calc(state); });

  const us = document.getElementById('ultrasound-toggle');
  us.checked = true;
  us.addEventListener('change', e=>{
    state.ultrasoundActive = e.target.checked;
    buildCards(state.ultrasoundActive);
    document.querySelectorAll('input[type="checkbox"]').forEach(ch=> ch.addEventListener('change', ()=>calc(state)));
    calc(state);
  });

  document.getElementById('copy').addEventListener('click', ()=>{
    const id = document.getElementById('pid').value || '(sem ID)';
    const notes = document.getElementById('notes').value || '';
    const prob = document.getElementById('prob').textContent;
    const risk = document.getElementById('risk').textContent;
    let txt = `Saraiva Score – Intubação\nID: ${id}\nProbabilidade: ${prob}\nRisco: ${risk}`;
    if (notes) txt += `\nObs.: ${notes}`;
    navigator.clipboard.writeText(txt).then(()=>{alert('Resultado copiado!');});
  });
  document.getElementById('print').addEventListener('click', ()=> window.print());

  calc(state);
}

document.addEventListener('DOMContentLoaded', init);
