let CODES = [];
let CASES = [];

async function init() {
  const [codesRes, casesRes] = await Promise.all([
    fetch('data/codes.json'),
    fetch('data/cases.json')
  ]);
  CODES = await codesRes.json();
  CASES = await casesRes.json();
  renderResults(CODES, CASES);
}

function tokenize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
}

function scoreItem(item, tokens) {
  if (!tokens.length) return 1;
  const hay = JSON.stringify(item).toLowerCase();
  return tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
}

function checkClarification(query, jurisdiction, era) {
  const box = document.getElementById('clarificationPrompt');
  const missing = [];
  if (jurisdiction === 'ALL') missing.push('Jurisdiction (HK / Mainland China / International)');
  if (era === 'ALL') missing.push('Building Era (Pre-1987 / 1987–2011 / Post-2011)');
  if (query.trim().length > 0 && missing.length > 0) {
    box.innerHTML = `<strong>Guided Clarification:</strong> To narrow down applicable statutory editions (especially for older or redeveloped buildings), consider selecting: <strong>${missing.join(' & ')}</strong> above.`;
    box.classList.remove('hidden');
  } else {
    box.classList.add('hidden');
  }
}

function badgeClass(j) {
  if (j === 'HK') return 'badge badge-hk';
  if (j === 'CN') return 'badge badge-cn';
  return 'badge badge-intl';
}

function renderTable(td) {
  if (!td || !td.headers) return '';
  const ths = td.headers.map(h => `<th>${h}</th>`).join('');
  const trs = td.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
  return `<table class="data-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
}

function renderSummary(query, codes, cases) {
  const card = document.getElementById('answerAnchor');
  const body = document.getElementById('answerSummaryBody');
  const statusText = document.getElementById('answerStatusText');

  card.classList.remove('hidden', 'flash-highlight');
  void card.offsetWidth; // restart animation
  card.classList.add('flash-highlight');

  const qLabel = query.trim() ? `"${query.trim()}"` : 'your selected filters';

  if (!codes.length && !cases.length) {
    statusText.textContent = 'Answer Ready — Cite-or-Abstain Notice';
    body.innerHTML = `<p><strong>Quick Summary for ${qLabel}:</strong> No verified statutory clause or case study in the current database matched your exact query. Under our strict <em>Cite-or-Abstain</em> rule, the system does not fabricate answers. Please broaden your filters or consult official statutory codes.</p>`;
  } else {
    statusText.textContent = `Answer Ready — Found ${codes.length} Statutory Clause(s) & ${cases.length} Case(s)`;
    const topCode = codes[0];
    const codeBullets = codes.slice(0, 3).map(c =>
      `<li><strong>[${c.jurisdiction}] ${c.code_name} (${c.effective_year}):</strong> ${c.summary} <em>(Pre-amendment: ${c.pre_amendment.version} &rarr; Current: ${c.post_amendment.version})</em></li>`
    ).join('');
    const caseBullets = cases.slice(0, 2).map(cs =>
      `<li><strong>Case [${cs.jurisdiction}]:</strong> ${cs.title} — <em>Boundary:</em> ${cs.applicability_boundary}</li>`
    ).join('');

    body.innerHTML = `
      <p><strong>Quick Summary for ${qLabel}:</strong> ${topCode ? topCode.summary : 'See matched case studies below.'}</p>
      <ul>${codeBullets}${caseBullets}</ul>
      <p style="margin:10px 0 0; font-size:0.84rem; color:#065f46;"><strong>Reminder:</strong> Educational preliminary retrieval only — scroll down for full Pre-/Post-Amendment comparison tables, verbatim quotes, and clickable official URLs.</p>
    `;
  }

  // Smoothly scroll the Answer Summary card to the top of the viewport
  card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderResults(codes, cases) {
  const codeEl = document.getElementById('codeResults');
  const caseEl = document.getElementById('caseResults');

  if (!codes.length) {
    codeEl.innerHTML = `<div class="item-card"><strong>Cite-or-Abstain Notice:</strong> No verified statutory clause matched your exact filters and query in the current database. Please broaden your filters or consult official statutory publications.</div>`;
  } else {
    codeEl.innerHTML = codes.map(c => `
      <article class="item-card">
        <div class="badges">
          <span class="${badgeClass(c.jurisdiction)}">${c.jurisdiction}</span>
          <span class="badge">${c.topic}</span>
          <span class="badge">Effective: ${c.effective_year}</span>
          <span class="badge">${c.status}</span>
        </div>
        <h3>${c.code_name} — ${c.clause_id}</h3>
        <p>${c.summary}</p>
        <table class="diff-table">
          <thead>
            <tr>
              <th>Pre-Amendment / Historical (${c.pre_amendment.version})</th>
              <th>Post-Amendment / Current (${c.post_amendment.version})</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="diff-old">${c.pre_amendment.requirement}</td>
              <td class="diff-new">${c.post_amendment.requirement}</td>
            </tr>
          </tbody>
        </table>
        ${renderTable(c.table_data)}
        <div class="quote-box"><strong>Verbatim Citation:</strong> "${c.verbatim_quote}"</div>
        <a class="source-link" href="${c.source_url}" target="_blank" rel="noopener noreferrer">Official Source URL &rarr; ${c.source_url}</a>
      </article>
    `).join('');
  }

  if (!cases.length) {
    caseEl.innerHTML = `<div class="item-card">No matched case studies for the selected filters.</div>`;
  } else {
    caseEl.innerHTML = cases.map(cs => `
      <article class="item-card">
        <div class="badges">
          <span class="${badgeClass(cs.jurisdiction)}">${cs.jurisdiction}</span>
          <span class="badge">${cs.case_type}</span>
          <span class="badge">Year: ${cs.year}</span>
          <span class="badge">${cs.building_type}</span>
        </div>
        <h3>${cs.title}</h3>
        <p>${cs.summary}</p>
        <div class="boundary-box"><strong>Applicability Boundary:</strong> ${cs.applicability_boundary}</div>
        <div class="quote-box"><strong>Source Citation:</strong> "${cs.verbatim_citation}"</div>
        <p><strong>Linked Clauses:</strong> ${cs.linked_clauses.join(', ')}</p>
        <a class="source-link" href="${cs.source_url}" target="_blank" rel="noopener noreferrer">Case Source URL &rarr; ${cs.source_url}</a>
      </article>
    `).join('');
  }
}

async function runOptionalAI(query, matchedCodes, matchedCases) {
  const key = document.getElementById('apiKeyInput').value.trim();
  const box = document.getElementById('aiResponseBox');
  if (!key || !query.trim()) {
    box.classList.add('hidden');
    return;
  }
  const endpoint = document.getElementById('apiBaseInput').value.trim();
  const model = document.getElementById('modelInput').value.trim();

  box.classList.remove('hidden');
  box.textContent = 'Synthesizing verified clauses with live LLM (Cite-or-Abstain mode)...';

  const systemPrompt = `You are an educational Fire Safety Law Preliminary Retrieval Aid.
STRICT RULES:
1. Educational purpose only; explicitly state this is not legal or professional engineering advice and recommend consulting a statutory professional (AP/RSE/RFE).
2. Cite-or-Abstain: ONLY use the provided JSON clauses and cases. If the answer is not in the provided context, state that clearly.
3. Always compare Pre-Amendment vs Post-Amendment requirements when present.
4. Include exact clause IDs, verbatim quotes, and source URLs from the provided context.`;

  const context = JSON.stringify({ codes: matchedCodes, cases: matchedCases });

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Question: ${query}\n\nVerified Context:\n${context}` }
        ],
        temperature: 0.1
      })
    });
    const data = await res.json();
    box.textContent = data.choices?.[0]?.message?.content || JSON.stringify(data, null, 2);
  } catch (err) {
    box.textContent = `AI request failed: ${err.message}`;
  }
}

async function handleSearch() {
  const query = document.getElementById('queryInput').value;
  const jurisdiction = document.getElementById('jurisdiction').value;
  const era = document.getElementById('era').value;
  const topic = document.getElementById('topic').value;
  const tokens = tokenize(query);

  const loadingBanner = document.getElementById('loadingBanner');
  const answerCard = document.getElementById('answerAnchor');

  // Show Loading / Thinking state
  answerCard.classList.add('hidden');
  loadingBanner.classList.remove('hidden');
  loadingBanner.scrollIntoView({ behavior: 'smooth', block: 'center' });

  checkClarification(query, jurisdiction, era);

  // Brief intentional delay so the Thinking indicator is clearly visible on fast local retrieval
  await new Promise(resolve => setTimeout(resolve, 550));

  const filteredCodes = CODES.filter(c => {
    if (jurisdiction !== 'ALL' && c.jurisdiction !== jurisdiction) return false;
    if (era !== 'ALL' && !c.applicable_eras.includes(era)) return false;
    if (topic !== 'ALL' && c.topic !== topic) return false;
    return scoreItem(c, tokens) > 0;
  }).sort((a, b) => scoreItem(b, tokens) - scoreItem(a, tokens));

  const filteredCases = CASES.filter(cs => {
    if (jurisdiction !== 'ALL' && cs.jurisdiction !== jurisdiction) return false;
    if (topic !== 'ALL' && cs.topic !== topic) return false;
    return scoreItem(cs, tokens) > 0;
  }).sort((a, b) => scoreItem(b, tokens) - scoreItem(a, tokens));

  loadingBanner.classList.add('hidden');
  renderResults(filteredCodes, filteredCases);
  renderSummary(query, filteredCodes, filteredCases);
  await runOptionalAI(query, filteredCodes, filteredCases);
}

document.getElementById('searchBtn').addEventListener('click', handleSearch);
['jurisdiction', 'era', 'topic'].forEach(id =>
  document.getElementById(id).addEventListener('change', handleSearch)
);
document.getElementById('queryInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleSearch();
});

init();
