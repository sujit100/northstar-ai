/* Northstar: a simple scripted "question → sources → answer" panel that sits beside the knowledge globe. */
(() => {
  'use strict';
  const host = document.getElementById('knowledge-chat');
  if (!host || host.dataset.kcMounted) return;
  host.dataset.kcMounted = 'true';

  const style = document.createElement('style');
  style.textContent = `
    .kc-shell,.kc-shell *{box-sizing:border-box}
    .kc-shell{font-family:Inter,Arial,sans-serif;color:#0a0a0a;background:#fff;width:100%;min-width:0;height:100%;min-height:730px;display:flex;flex-direction:column;overflow:hidden;text-align:left;font-size:14px;line-height:1.5}
    .kc-shell button{font:inherit;cursor:pointer}
    .kc-shell button:focus-visible{outline:2px solid #c2410c;outline-offset:2px}
    .kc-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 22px 13px;border-bottom:1px solid rgba(10,10,10,.08)}
    .kc-title{font-family:"Inter Tight",Inter,sans-serif;font-size:17px;font-weight:600;letter-spacing:-.01em}
    .kc-subtitle{font-size:12.5px;color:#6b6b6b;margin-top:1px}
    .kc-replay{border:1px solid rgba(10,10,10,.14);background:#fff;color:#4b5563;border-radius:999px;padding:6px 12px;font-size:12px;white-space:nowrap}
    .kc-replay:hover{color:#0a0a0a;background:#f5f5f3}
    .kc-conversation{flex:1 1 0;min-height:0;overflow:auto;padding:16px 22px 14px;display:flex;flex-direction:column;gap:14px}
    .kc-label{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#6b6b6b;margin-bottom:8px}
    .kc-label b{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#0a0a0a;color:#fff;font-size:10px;letter-spacing:0}
    .kc-question{background:#0a0a0a;color:#fff;border-radius:14px 14px 14px 4px;padding:10px 14px;font-size:14.5px;font-weight:500;line-height:1.45}
    .kc-sources{display:flex;flex-direction:column;gap:5px}
    .kc-source{display:flex;align-items:center;gap:11px;width:100%;text-align:left;background:#fff;border:1px solid rgba(10,10,10,.1);border-radius:11px;padding:6px 10px;opacity:0;transform:translateY(5px);transition:opacity .3s,transform .3s,border-color .15s}
    .kc-source.kc-in{opacity:1;transform:none}
    .kc-source:hover{border-color:#1f8a8a}
    .kc-source-name{display:block;font-size:13.5px;font-weight:600;line-height:1.3}
    .kc-source-meta{display:block;font-size:11.5px;color:#6b6b6b;line-height:1.3}
    .kc-tile{flex:0 0 28px;width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:#fff;font-weight:700;font-size:15px;line-height:1}
    .kc-tile-sm{font-size:9.5px;letter-spacing:.02em}
    .kc-tile-light{background:#fff;border:1px solid rgba(10,10,10,.14)}
    .kc-tile img,.kc-tile svg{width:18px;height:18px;display:block}
    .kc-status{display:flex;align-items:center;gap:8px;font-size:13px;color:#6b6b6b}
    .kc-status i{width:6px;height:6px;border-radius:50%;background:#1f8a8a;animation:kc-pulse 1s ease-in-out infinite}
    @keyframes kc-pulse{50%{opacity:.25}}
    .kc-answer{border:1px solid rgba(194,65,12,.3);background:#fffaf6;border-radius:14px;padding:12px 14px;opacity:0;transform:translateY(5px);transition:opacity .35s,transform .35s}
    .kc-answer.kc-in{opacity:1;transform:none}
    .kc-answer p{margin:0;font-size:14px;font-weight:600;line-height:1.45}
    .kc-answer ul{margin:8px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:5px}
    .kc-answer li{position:relative;padding-left:16px;font-size:13px;line-height:1.45;color:#27272a}
    .kc-answer li:before{content:'';position:absolute;left:2px;top:8px;width:5px;height:5px;border-radius:50%;background:#c2410c}
    .kc-cite{display:inline-grid;place-items:center;min-width:16px;height:16px;margin-left:4px;border-radius:5px;background:rgba(31,138,138,.14);color:#136b6b;font-size:10px;font-weight:700;vertical-align:1px}
    .kc-bottom{border-top:1px solid rgba(10,10,10,.08);padding:11px 22px 12px}
    .kc-bottom-label{font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#6b6b6b;margin-bottom:7px}
    .kc-suggestions{display:flex;flex-wrap:wrap;gap:8px}
    .kc-suggestion{border:1px solid rgba(10,10,10,.14);background:#fff;border-radius:999px;padding:7px 13px;font-size:13px;color:#0a0a0a;transition:background .15s,border-color .15s,color .15s}
    .kc-suggestion:hover{border-color:#0a0a0a}
    .kc-suggestion[aria-pressed="true"]{background:#0a0a0a;border-color:#0a0a0a;color:#fff}
    .kc-note{margin-top:7px;font-size:11.5px;color:#8a8a8a}
    @media(prefers-reduced-motion:reduce){.kc-shell *{animation:none!important;transition:none!important}}
  `;
  document.head.appendChild(style);

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const typeLabels = { PDF:'PDF', XLSX:'Excel', CSV:'CSV', DOCX:'Word', PPTX:'PowerPoint', MD:'Note', EMAIL:'Gmail', WEB:'Web page', JPEG:'JPEG image', SLACK:'Slack' };
  const tileColors = { PDF:'#e2231a', XLSX:'#107c41', CSV:'#107c41', DOCX:'#185abd', PPTX:'#c43e1c' };
  const tileLetters = { PDF:'PDF', XLSX:'X', CSV:'X', DOCX:'W', PPTX:'P' };
  const tile = (type) => {
    if (tileLetters[type]) return `<span class="kc-tile${tileLetters[type].length > 1 ? ' kc-tile-sm' : ''}" style="background:${tileColors[type]}" aria-hidden="true">${tileLetters[type]}</span>`;
    if (type === 'SLACK') return '<span class="kc-tile kc-tile-light" aria-hidden="true"><img src="/knowledge/brands/slack.svg" alt=""></span>';
    if (type === 'EMAIL') return '<span class="kc-tile kc-tile-light" aria-hidden="true"><img src="/knowledge/brands/gmail.svg" alt=""></span>';
    if (type === 'JPEG') return '<span class="kc-tile kc-tile-light" aria-hidden="true"><svg viewBox="0 0 20 20"><circle cx="6.5" cy="6.5" r="2" fill="#f59e0b"/><path d="M2 17 8 9.5l3 3.2 2.4-2.6L18 17Z" fill="#7a5cc4"/></svg></span>';
    return '<span class="kc-tile kc-tile-light" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="#57606a" stroke-width="1.6" stroke-linecap="round"><path d="M5 6.5h10M5 10h10M5 13.5h6"/></svg></span>';
  };

  const scenarios = {
    kickoff: {
      chip: 'Kickoff prep',
      question: 'What should we align on before the customer kickoff?',
      ids: ['customer-onboarding', 'kickoff-thread', 'rollout-checklist', 'kickoff-email'],
      lead: 'Bring three things into the kickoff: a shared goal, clear owners, and a readiness check.',
      points: [
        ['Agree what success looks like for the first rollout.', [1, 4]],
        ['Name an owner for each open question from the team thread.', [2]],
        ['Walk through access and dependencies before committing dates.', [3]],
      ],
    },
    pricing: {
      chip: 'Pricing context',
      question: 'What should I check before sharing pricing?',
      ids: ['pricing-model', 'pricing-policy', 'pricing-thread'],
      lead: 'Start with the model, then check the policy. These give you the basis for a conversation, not an approved quote.',
      points: [
        ['Confirm the scope and usage assumptions in the pricing model.', [1]],
        ['Any discount or commercial commitment needs approval first.', [2, 3]],
      ],
    },
    launch: {
      chip: 'Launch readiness',
      question: 'What should we confirm before we call the launch ready?',
      ids: ['launch-plan', 'security-review', 'system-map', 'rollout-checklist'],
      lead: 'Check the plan, the security review, and the open dependencies.',
      points: [
        ['Confirm scope and accountable owners in the launch plan.', [1]],
        ['Make sure the security review is complete and follow-ups are closed.', [2, 3]],
        ['Clear any outstanding items on the rollout checklist.', [4]],
      ],
    },
  };

  host.innerHTML = `
    <section class="kc-shell" aria-label="Ask your documents: scripted demo">
      <header class="kc-top">
        <div><div class="kc-title">Ask your documents</div><div class="kc-subtitle">Question, sources, answer.</div></div>
        <button type="button" class="kc-replay">↻ Replay</button>
      </header>
      <div class="kc-conversation" aria-live="polite"></div>
      <div class="kc-bottom">
        <div class="kc-bottom-label">Try another question</div>
        <div class="kc-suggestions">${Object.entries(scenarios).map(([key, s]) => `<button type="button" class="kc-suggestion" data-question="${key}" aria-pressed="false">${esc(s.chip)}</button>`).join('')}</div>
        <div class="kc-note">Scripted demo with sample documents.</div>
      </div>
    </section>`;

  const thread = host.querySelector('.kc-conversation');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = !!(window.NSMotion && window.NSMotion.paused);
  let token = 0;
  let active = 'kickoff';
  let started = false;

  const getDoc = (id) => (Array.isArray(window.NSVaultData) ? window.NSVaultData.find((d) => d.id === id) : null) || { id, title: id, type: 'DOCX', group: 'Knowledge' };
  const retrieve = (ids, phase) => window.dispatchEvent(new CustomEvent('ns-vault-retrieve', { detail: { ids: [...ids], phase } }));
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function run(key) {
    const scenario = scenarios[key];
    if (!scenario) return;
    active = key;
    const mine = ++token;
    const instant = paused || reduced.matches;
    host.querySelectorAll('.kc-suggestion').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.question === key)));

    const sources = scenario.ids.map((id, i) => {
      const doc = getDoc(id);
      return `<button type="button" class="kc-source" data-source="${esc(id)}">${tile(doc.type)}<span><span class="kc-source-name">${i + 1}. ${esc(doc.title)}</span><span class="kc-source-meta">${esc(typeLabels[doc.type] || doc.type)} · ${esc(doc.group || 'Knowledge')}</span></span></button>`;
    }).join('');
    const points = scenario.points.map(([text, cites]) => `<li>${esc(text)}${cites.map((n) => `<span class="kc-cite">${n}</span>`).join('')}</li>`).join('');

    thread.innerHTML = `
      <div><div class="kc-label"><b>1</b>Question</div><div class="kc-question">${esc(scenario.question)}</div></div>
      <div><div class="kc-label"><b>2</b>Where the context comes from</div><div class="kc-sources">${sources}</div></div>
      <div><div class="kc-label"><b>3</b>Answer</div><div class="kc-status"><i></i><span>Reading the sources…</span></div><div class="kc-answer" hidden><p>${esc(scenario.lead)}</p><ul>${points}</ul></div></div>`;
    thread.scrollTop = 0;

    const rows = [...thread.querySelectorAll('.kc-source')];
    const status = thread.querySelector('.kc-status');
    const answer = thread.querySelector('.kc-answer');
    const finish = () => {
      rows.forEach((row) => row.classList.add('kc-in'));
      status.hidden = true;
      status.style.display = 'none';
      answer.hidden = false;
      requestAnimationFrame(() => { answer.classList.add('kc-in'); thread.scrollTo({ top: thread.scrollHeight, behavior: instant ? 'auto' : 'smooth' }); });
      retrieve(scenario.ids, 'answer');
    };

    if (instant) { finish(); return; }
    retrieve(scenario.ids, 'search');
    for (const row of rows) {
      await wait(450);
      if (mine !== token) return;
      row.classList.add('kc-in');
    }
    await wait(500);
    if (mine !== token) return;
    retrieve(scenario.ids, 'synthesize');
    status.querySelector('span').textContent = 'Writing the answer…';
    await wait(1100);
    if (mine !== token) return;
    finish();
  }

  const replay = () => run(active);
  const pause = (value) => { paused = !!value; };

  host.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.question) run(button.dataset.question);
    else if (button.dataset.source && window.NSKnowledgeGlobe && typeof window.NSKnowledgeGlobe.select === 'function') window.NSKnowledgeGlobe.select(button.dataset.source);
    else if (button.classList.contains('kc-replay')) replay();
  });
  window.addEventListener('ns-motion', (event) => pause(event.detail && event.detail.paused));
  window.NSKnowledgeChat = { pause, replay, ask: run };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting && !started) { started = true; run(active); } });
    }, { threshold: 0.2 });
    observer.observe(host);
  } else { started = true; run(active); }
})();
