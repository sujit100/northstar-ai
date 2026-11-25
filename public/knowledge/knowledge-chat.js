(() => {
  'use strict';
  const host = document.getElementById('knowledge-chat');
  if (!host || host.dataset.kcMounted) return;
  host.dataset.kcMounted = 'true';
  const style = document.createElement('style');
  style.textContent = `
    .kc-shell,.kc-shell *{box-sizing:border-box}.kc-shell{--kc-ink:#182a3b;--kc-muted:#6b7c8d;--kc-line:#e7edf2;--kc-blue:#4779dd;font-family:Inter,Arial,sans-serif;color:var(--kc-ink);background:#fff;border:1px solid #e5ebf0;border-radius:22px;box-shadow:0 18px 60px #112b4520,0 2px 8px #112b4508;width:100%;min-width:0;min-height:650px;height:100%;display:flex;flex-direction:column;overflow:hidden;text-align:left;line-height:1.55;font-size:13px}.kc-shell button,.kc-shell textarea{font:inherit}.kc-shell button{cursor:pointer}.kc-shell button:focus-visible,.kc-shell textarea:focus-visible{outline:3px solid #8db8fa;outline-offset:3px}.kc-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:20px 21px 17px;border-bottom:1px solid var(--kc-line)}.kc-brand{display:flex;align-items:center;gap:10px}.kc-mark{display:grid;place-items:center;width:34px;height:34px;flex:0 0 34px;border-radius:11px;color:#3e74d2;background:#eef4ff;border:1px solid #dce8ff}.kc-mark svg{width:22px;height:22px}.kc-title{font-weight:700;font-size:14px;letter-spacing:-.3px;line-height:1.4}.kc-subtitle{color:var(--kc-muted);font-size:12px;line-height:1.5}.kc-replay{display:flex;align-items:center;gap:5px;border:0;background:none;color:#7c8b99;font-size:12px;padding:5px;border-radius:5px}.kc-replay:hover{color:#315eab;background:#f1f5fb}.kc-replay svg{width:14px;height:14px}.kc-modes{margin:15px 20px 0;padding:4px;background:#f0f4f8;border:1px solid #e9eef3;border-radius:10px;display:grid;grid-template-columns:1fr 1fr;gap:4px}.kc-mode{border:0;border-radius:7px;min-height:34px;color:#7b8997;background:transparent;font-size:13px;font-weight:600;display:flex;gap:7px;align-items:center;justify-content:center;white-space:nowrap}.kc-mode svg{width:15px;height:15px;opacity:.85}.kc-mode[aria-selected="true"]{background:#fff;color:#284c79;box-shadow:0 1px 4px #243f5f15}.kc-mode:hover{color:#284c79}.kc-mode-note{font-size:12px;color:#81909d;padding:9px 21px 0;min-height:28px}.kc-conversation{height:338px;min-height:338px;flex:1;max-height:460px;overflow:auto;padding:17px 20px 15px;scrollbar-width:thin;scrollbar-color:#dbe4ed transparent;overscroll-behavior:contain;scroll-behavior:smooth}.kc-turn{display:flex;flex-direction:column;align-items:stretch;gap:18px}.kc-question-wrap{display:flex;flex-direction:column;gap:6px;align-items:flex-end}.kc-user-label{display:flex;align-items:center;gap:5px;color:#8a96a2;font-size:12px}.kc-slack-icon{width:13px;height:13px}.kc-question{margin:0;max-width:94%;padding:12px 15px;border-radius:14px 14px 4px 14px;background:#edf3fc;color:#28466a;font-size:13px;line-height:1.6;min-height:46px;overflow-wrap:anywhere}.kc-question:empty::after{content:' ';display:inline-block}.kc-caret::after{content:'';display:inline-block;width:2px;height:13px;margin-left:2px;background:#6690d4;vertical-align:-2px;animation:kc-blink 1s step-end infinite}.kc-assistant{display:flex;gap:9px;align-items:flex-start}.kc-avatar{width:24px;height:24px;flex:0 0 24px;display:grid;place-items:center;color:#5b7fb8;background:#eff4fb;border-radius:8px;margin-top:1px}.kc-avatar svg{width:17px;height:17px}.kc-assistant-body{flex:1;min-width:0}.kc-assistant-label{font-size:13px;font-weight:700;line-height:24px;letter-spacing:-.15px}.kc-activity{display:flex;align-items:center;gap:7px;margin-top:6px;color:#8392a1;font-size:12px;line-height:19px}.kc-activity-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#88a8d5;box-shadow:0 0 0 3px #88a8d518;animation:kc-pulse 1.5s ease-in-out infinite}.kc-activity.kc-done .kc-activity-dot{background:#68a58a;animation:none;box-shadow:0 0 0 3px #68a58a13}.kc-source-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:11px 0 15px}.kc-source-card{display:flex;align-items:flex-start;gap:8px;background:#fbfcfe;border:1px solid #e6edf4;border-radius:9px;min-width:0;padding:9px 8px;text-align:left;color:inherit;animation:kc-enter .35s ease both;min-height:65px}.kc-source-card:hover{border-color:#b7cee9;background:#f5f9ff}.kc-file{display:grid;place-items:center;width:27px;height:31px;flex:0 0 27px;border-radius:5px;background:#fbeeea;color:#c47f6b;position:relative;font-size:8px;font-weight:800;letter-spacing:-.3px;border:1px solid #f3ddd6}.kc-file::after{content:'';position:absolute;right:3px;top:3px;width:5px;height:5px;border-top:1px solid currentColor;border-right:1px solid currentColor;opacity:.5}.kc-file[data-type="XLSX"]{background:#eaf5ee;color:#589275;border-color:#dcece2}.kc-file[data-type="MD"]{background:#edf0f5;color:#7a87a0;border-color:#e0e5ed}.kc-file[data-type="EMAIL"]{background:#f5effb;color:#9874b9;border-color:#eadef4;font-size:7px}.kc-file[data-type="DOCX"]{background:#eaf1fb;color:#648cc5;border-color:#dbe6f6}.kc-source-copy{display:block;min-width:0}.kc-source-name{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12px;font-weight:600;line-height:1.35;letter-spacing:-.1px}.kc-source-kind{display:block;font-size:11px;color:#94a0ac;line-height:1.3;margin-top:3px}.kc-answer{font-size:13px;line-height:1.65;color:#53677a;overflow-wrap:anywhere}.kc-answer p{margin:0 0 10px}.kc-answer p:last-child{margin-bottom:0}.kc-answer strong{font-weight:600;color:#283e54}.kc-answer ul{margin:9px 0 11px;padding-left:17px}.kc-answer li{padding-left:2px;margin:6px 0}.kc-citation{vertical-align:1px;display:inline-grid;place-items:center;min-width:17px;height:17px;border:0;border-radius:4px;margin:0 1px 0 3px;background:#eaf1fc;color:#6487bc;font-size:10px;font-weight:700;padding:0 4px;line-height:1;cursor:pointer}.kc-citation:hover{background:#d3e4ff;color:#315eab}.kc-draft-note{display:flex;gap:5px;align-items:center;font-size:12px;margin-top:12px;color:#6d9a85}.kc-draft-note svg{width:13px;height:13px}.kc-selected{display:none;margin:0 20px 11px;padding:8px 10px;border:1px solid #dce8f5;border-radius:8px;background:#f4f8fd;align-items:center;gap:8px;font-size:12px;animation:kc-enter .2s ease}.kc-selected.kc-show{display:flex}.kc-selected-copy{min-width:0;flex:1}.kc-selected-label{color:#8d9dad;font-size:11px;line-height:1.3}.kc-selected-name{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.6;color:#527397}.kc-selected-close{border:0;background:none;color:#8ba0b5;padding:1px 4px;font-size:17px;line-height:1}.kc-bottom{padding:0 20px 15px;margin-top:auto}.kc-suggestions{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:11px}.kc-suggestion{border:1px solid #e3eaf2;background:#fff;border-radius:7px;padding:6px 9px;color:#7890a7;font-size:12px;line-height:1.4;white-space:nowrap;transition:background .18s,color .18s,border-color .18s}.kc-suggestion:hover{background:#f1f6fe;border-color:#c8dbf3;color:#41699a}.kc-composer{border:1px solid #dce5ef;background:#fbfcfe;border-radius:12px;padding:11px 10px 9px 13px;box-shadow:0 2px 4px #25466403;display:flex;align-items:flex-end;gap:7px}.kc-composer:focus-within{border-color:#a6c4ee;box-shadow:0 0 0 3px #c2d7f21f}.kc-input{display:block;resize:none;min-height:43px;max-height:90px;flex:1;min-width:0;background:transparent;border:0;padding:0;color:#2f465f;line-height:1.6;font-size:13px;outline:none!important;box-shadow:none}.kc-input::placeholder{color:#9aa8b5}.kc-send{width:29px;height:29px;display:grid;place-items:center;flex:0 0 29px;background:#5d8ade;color:#fff;border:0;border-radius:8px;margin-bottom:0;box-shadow:0 2px 4px #527ed52b;transition:background .2s,transform .2s}.kc-send:hover{background:#4775c7;transform:translateY(-1px)}.kc-send:disabled{background:#d4dfed;box-shadow:none;cursor:default;transform:none}.kc-send svg{width:16px;height:16px}.kc-footer{display:flex;align-items:center;justify-content:center;gap:5px;color:#a1adba;font-size:11px;margin-top:9px;line-height:1.5}.kc-footer svg{width:11px;height:11px;opacity:.8}.kc-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.kc-paused *{animation-play-state:paused!important;scroll-behavior:auto!important}.kc-empty-note{padding:20px 0;color:#8a9bab;font-size:12px}.kc-ready-badge{font-size:10px;letter-spacing:.01em;color:#699781;background:#eef7f1;border:1px solid #e1efe7;border-radius:4px;padding:2px 5px;margin-left:6px;font-weight:500;vertical-align:1px}@keyframes kc-enter{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}@keyframes kc-blink{50%{opacity:0}}@keyframes kc-pulse{50%{opacity:.4}}
    @media(max-width:600px){.kc-shell{border-radius:18px;min-height:650px}.kc-top{padding:18px 16px 15px}.kc-modes{margin-left:15px;margin-right:15px}.kc-mode-note{padding-left:17px}.kc-conversation{padding-left:15px;padding-right:15px;height:338px;min-height:338px}.kc-bottom{padding-left:15px;padding-right:15px}.kc-selected{margin-left:15px;margin-right:15px}.kc-question{max-width:95%}.kc-source-card{padding:8px 7px;gap:6px}.kc-source-name{font-size:12px}.kc-file{width:24px;flex-basis:24px;height:29px}.kc-suggestion{padding:6px 8px}.kc-replay{font-size:12px}.kc-mode{font-size:13px}}
    @media(prefers-reduced-motion:reduce){.kc-shell *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
  `;
  document.head.appendChild(style);
  const icons = {
    mark: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5 19.5 8v8L12 20.5 4.5 16V8L12 3.5Z" stroke="currentColor" stroke-width="1.4"/><path d="m4.8 8.2 7.2 4.3 7.2-4.3M12 12.5v7.6M8.1 5.9l7.4 4.4v4.5" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    person: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="6" r="2.7" stroke="currentColor" stroke-width="1.4"/><path d="M4.4 16.2v-1.4a5.6 5.6 0 0 1 11.2 0v1.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    agent: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3.3" y="5.5" width="13.4" height="10.7" rx="3" stroke="currentColor" stroke-width="1.4"/><path d="M10 3v2.5M7 10h.1m5.8 0h.1M7.6 13h4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    replay: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.3 6.5A6.1 6.1 0 1 1 4 13M4.3 6.5V2.8m0 3.7H8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 15V5m0 0-4 4m4-4 4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" stroke="currentColor"/><path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7" stroke="currentColor"/></svg>',
    check: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 8 3.2 3.2L13 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    slack: '<svg class="kc-slack-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5.5 2v6M2 5.5h6M10.5 8v6M8 10.5h6" stroke="#8c83a8" stroke-width="2.5" stroke-linecap="round"/><path d="M10.5 2v3.5M2 10.5h3.5M10.5 5.5H14M5.5 10.5V14" stroke="#90a4c3" stroke-width="2.5" stroke-linecap="round"/></svg>'
  };
  host.innerHTML = `
    <section class="kc-shell" aria-label="Interactive Northstar knowledge assistant">
      <header class="kc-top"><div class="kc-brand"><div class="kc-mark">${icons.mark}</div><div><div class="kc-title">Your team's context. In reach.</div><div class="kc-subtitle">Ask once. Bring everything together.</div></div></div><button type="button" class="kc-replay" aria-label="Replay the sample conversation">${icons.replay}<span>Replay</span></button></header>
      <div class="kc-modes" role="tablist" aria-label="Assistant mode"><button type="button" class="kc-mode" role="tab" id="kc-employee-tab" aria-selected="true" aria-controls="kc-thread" tabindex="0" data-mode="employee">${icons.person} Employee</button><button type="button" class="kc-mode" role="tab" id="kc-agent-tab" aria-selected="false" aria-controls="kc-thread" tabindex="-1" data-mode="agent">${icons.agent} AI agent</button></div>
      <div class="kc-mode-note">Ask as a teammate. Get an answer with context.</div>
      <div class="kc-conversation" id="kc-thread" role="tabpanel" aria-labelledby="kc-employee-tab" tabindex="0"></div>
      <div class="kc-selected"><div class="kc-selected-copy"><div class="kc-selected-label">Selected on the knowledge map</div><div class="kc-selected-name"></div></div><button class="kc-selected-close" type="button" aria-label="Dismiss selected source">×</button></div>
      <div class="kc-bottom"><div class="kc-suggestions" aria-label="Try a sample question"><button type="button" class="kc-suggestion" data-question="kickoff">Kickoff prep →</button><button type="button" class="kc-suggestion" data-question="pricing">Pricing context →</button><button type="button" class="kc-suggestion" data-question="launch">Launch readiness →</button></div><form class="kc-composer"><label class="kc-sr" for="kc-question-input">Ask a question about the sample documents</label><textarea class="kc-input" id="kc-question-input" rows="2" maxlength="500" placeholder="Ask a question about your team’s work…"></textarea><button type="submit" class="kc-send" aria-label="Send question" disabled>${icons.arrow}</button></form><div class="kc-footer">${icons.lock}<span>Interactive demo · Sample documents</span></div></div>
      <div class="kc-sr kc-status" role="status" aria-live="polite" aria-atomic="true"></div>
    </section>`;

  const $ = (selector) => host.querySelector(selector);
  const shell = $('.kc-shell');
  const thread = $('.kc-conversation');
  const input = $('.kc-input');
  const send = $('.kc-send');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let mode = 'employee';
  let token = 0;
  let paused = !!window.NSMotion?.paused;
  let visible = false;
  let started = false;
  let activeScenario = 'kickoff';
  let selectedId = '';
  let userScrolled = false;
  let programmaticScroll = false;
  let lastScroll = 0;
  const fallbackDocs = {
    'customer-onboarding': { id:'customer-onboarding', title:'Customer onboarding', type:'PDF', group:'Customer success' },
    'kickoff-email': { id:'kickoff-email', title:'Customer kickoff email', type:'EMAIL', group:'Customer success' },
    'rollout-checklist': { id:'rollout-checklist', title:'Rollout checklist', type:'XLSX', group:'Operations' },
    'pricing-model': { id:'pricing-model', title:'Pricing model', type:'XLSX', group:'Finance' },
    'pricing-policy': { id:'pricing-policy', title:'Pricing policy', type:'PDF', group:'Finance' },
    'market-research': { id:'market-research', title:'Market research', type:'PDF', group:'Strategy' },
    'launch-plan': { id:'launch-plan', title:'Launch plan', type:'DOCX', group:'Product' },
    'security-review': { id:'security-review', title:'Security review', type:'PDF', group:'Engineering' },
    'delivery-playbook': { id:'delivery-playbook', title:'Delivery playbook', type:'MD', group:'Operations' }
  };
  const scenarios = {
    kickoff: {
      question:'What should we align on before the customer kickoff?',
      ids:['customer-onboarding','kickoff-email','rollout-checklist','delivery-playbook'],
      paragraphs:[
        [{ text:'Bring three things into the kickoff: ', bold:true },{ text:'a shared goal, clear owners, and a readiness check.' }],
        [{ text:'Customer goals. ',bold:true },{ text:'Use the onboarding brief and kickoff email to agree what success looks like and what belongs in the first rollout.' },{ cite:1 },{ cite:2 }],
        [{ text:'Ownership. ',bold:true },{ text:'Confirm who owns each workstream and who makes the next decision. Keep the handoff visible in the delivery plan.' },{ cite:2 },{ cite:4 }],
        [{ text:'Access & readiness. ',bold:true },{ text:'Walk through the rollout checklist before committing dates. Confirm access, dependencies, and any open checks with the team.' },{ cite:3 }]
      ]
    },
    pricing: {
      question:'What context should I check before sharing pricing?',
      ids:['pricing-model','pricing-policy','market-research'],
      paragraphs:[
        [{ text:'Start with the model, then check the policy. ',bold:true },{ text:'The sample documents give you the basis for a pricing conversation—not an approved quote.' }],
        [{ text:'Assumptions. ',bold:true },{ text:'Review the pricing model’s inputs and assumptions for the customer’s scope. Confirm those inputs before sharing an estimate.' },{ cite:1 }],
        [{ text:'Guardrails. ',bold:true },{ text:'Use the pricing policy to check how a proposal should be reviewed and which terms need confirmation.' },{ cite:2 }],
        [{ text:'Positioning. ',bold:true },{ text:'Use the market research as supporting context, then verify that it applies to this customer. No specific price is established in this demo.' },{ cite:3 }]
      ]
    },
    launch: {
      question:'What should we confirm before we call the launch ready?',
      ids:['launch-plan','rollout-checklist','security-review','market-research'],
      paragraphs:[
        [{ text:'Check the plan, the dependencies, and the evidence. ',bold:true },{ text:'These sample sources support a readiness conversation; they don’t establish a live launch status.' }],
        [{ text:'Plan & owners. ',bold:true },{ text:'Review the launch plan and rollout checklist together. Confirm the scope, accountable owners, and outstanding dependencies.' },{ cite:1 },{ cite:2 }],
        [{ text:'Security review. ',bold:true },{ text:'Confirm that the required review has been completed and any follow-up actions are resolved before approval.' },{ cite:3 }],
        [{ text:'Customer context. ',bold:true },{ text:'Compare the launch message with the market research, and validate any assumptions that are still open.' },{ cite:4 }]
      ]
    },
    custom: {
      ids:[],
      paragraphs:[
        [{ text:'This is a local demo using sample documents. ',bold:true },{ text:'I don’t have a live connection to your workspace, so I can’t verify an answer to that question.' }],
        [{ text:'Try kickoff prep, pricing context, or launch readiness to see a sourced answer—and watch the relevant documents light up on the knowledge map.' }]
      ]
    }
  };
  const agentQuestion = 'Prepare a customer kickoff brief for the team. Pull the shared context and flag what we should confirm.';
  const agentParagraphs = [
    [{ text:'Kickoff brief — ready for your review',bold:true }],
    [{ text:'Objective. ',bold:true },{ text:'Align on the customer’s goals and the first rollout’s scope. Use the onboarding brief and kickoff email as the starting point.' },{ cite:1 },{ cite:2 }],
    [{ text:'People. ',bold:true },{ text:'Confirm a named owner for each workstream and agree how decisions and handoffs will be captured.' },{ cite:2 },{ cite:4 }],
    [{ text:'Readiness. ',bold:true },{ text:'Review access and dependencies against the rollout checklist before confirming the schedule.' },{ cite:3 }],
    [{ text:'For the team to confirm: ',bold:true },{ text:'success criteria, owners, access, and any open rollout checks. This draft is based on sample context.' }]
  ];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const getDoc = (id) => (Array.isArray(window.NSVaultData) ? window.NSVaultData.find((d) => d.id === id) : null) || fallbackDocs[id];
  const status = (text) => { $('.kc-status').textContent = text; };
  const retrieve = (ids, phase) => window.dispatchEvent(new CustomEvent('ns-vault-retrieve', {detail:{ids:[...ids],phase}}));
  function scrollToLatest(force = false) {
    if (userScrolled && !force) return;
    programmaticScroll = true;
    thread.scrollTop = thread.scrollHeight;
    lastScroll = thread.scrollTop;
    requestAnimationFrame(() => { programmaticScroll = false; });
  }
  thread.addEventListener('scroll', () => {
    if (!programmaticScroll && thread.scrollTop < lastScroll - 3) userScrolled = true;
    if (thread.scrollTop + thread.clientHeight >= thread.scrollHeight - 18) userScrolled = false;
    lastScroll = thread.scrollTop;
  }, {passive:true});
  function delay(ms, run) {
    return new Promise((resolve) => {
      let remaining = ms;
      let previous = performance.now();
      function tick() {
        if (run !== token) return resolve(false);
        const now = performance.now();
        if (!paused && !document.hidden && visible) remaining -= Math.min(now - previous, 120);
        previous = now;
        if (remaining <= 0 || reduced.matches) return resolve(true);
        setTimeout(tick, 45);
      }
      tick();
    });
  }
  async function typeText(element, text, run, duration) {
    if (reduced.matches) { element.textContent = text; return run === token; }
    const step = Math.max(1, Math.ceil(text.length / (duration / 45)));
    element.classList.add('kc-caret');
    for (let i = 0; i < text.length; i += step) {
      if (!(await delay(45, run))) return false;
      element.textContent = text.slice(0, Math.min(i + step, text.length));
      scrollToLatest();
    }
    element.classList.remove('kc-caret');
    return true;
  }
  function card(id, number) {
    const doc = getDoc(id);
    if (!doc) return '';
    const type = String(doc.type || 'DOC').toUpperCase();
    return `<button type="button" class="kc-source-card" data-source="${esc(id)}" title="Show ${esc(doc.title)} on the knowledge map"><span class="kc-file" data-type="${esc(type)}" aria-hidden="true">${esc(type)}</span><span class="kc-source-copy"><span class="kc-source-name">${esc(doc.title)}</span><span class="kc-source-kind">${number} · ${esc(type === 'EMAIL' ? 'Email thread' : type + ' document')}</span></span></button>`;
  }
  function citation(id, number) {
    const doc = getDoc(id);
    return `<button class="kc-citation" type="button" data-source="${esc(id)}" aria-label="Source ${number}: ${esc(doc?.title || id)}. Show on knowledge map.">${number}</button>`;
  }
  function renderParagraph(parts, ids, charCount = Infinity) {
    let remaining = charCount;
    return parts.map((part) => {
      if (part.cite) return remaining >= 0 ? citation(ids[part.cite - 1], part.cite) : '';
      const text = part.text.slice(0, Math.max(0, remaining));
      remaining -= part.text.length;
      return part.bold ? `<strong>${esc(text)}</strong>` : esc(text);
    }).join('');
  }
  function showSelected(doc) {
    if (!doc || !doc.id) return;
    selectedId = doc.id;
    $('.kc-selected-name').textContent = doc.title || doc.id;
    $('.kc-selected').classList.add('kc-show');
  }
  function selectSource(id) {
    const doc = getDoc(id);
    if (!doc) return;
    showSelected(doc);
    if (typeof window.NSKnowledgeGlobe?.select === 'function') window.NSKnowledgeGlobe.select(id);
    else retrieve([id], 'answer');
  }
  async function runQuestion(question, scenarioKey, options = {}) {
    const run = ++token;
    started = true;
    userScrolled = false;
    activeScenario = scenarioKey;
    const scenario = scenarios[scenarioKey];
    const isAgentBrief = mode === 'agent' && scenarioKey === 'kickoff';
    const paragraphs = isAgentBrief ? agentParagraphs : scenario.paragraphs;
    const ids = scenario.ids;
    const questionLabel = mode === 'agent' ? `${icons.slack}<span>From Slack · #customer-success</span>` : '<span>You</span>';
    thread.innerHTML = `<div class="kc-turn"><div class="kc-question-wrap"><div class="kc-user-label">${questionLabel}</div><p class="kc-question"></p></div><div class="kc-assistant" style="visibility:hidden"><div class="kc-avatar">${icons.mark}</div><div class="kc-assistant-body"><div class="kc-assistant-label">Northstar</div><div class="kc-activity"><span class="kc-activity-dot"></span><span class="kc-activity-text">Finding the right context</span></div><div class="kc-source-grid"></div><div class="kc-answer"></div></div></div></div>`;
    const questionElement = $('.kc-question');
    if (options.animateQuestion && !reduced.matches) {
      status(mode === 'agent' ? 'An AI agent receives a sample Slack request.' : 'A teammate asks a sample question.');
      if (!(await delay(550, run))) return;
      if (!(await typeText(questionElement, question, run, 2350))) return;
      if (!(await delay(750, run))) return;
    } else questionElement.textContent = question;
    if (run !== token) return;
    $('.kc-assistant').style.visibility = 'visible';
    const activity = $('.kc-activity-text');
    const sources = $('.kc-source-grid');
    const answer = $('.kc-answer');
    status(ids.length ? 'Searching the sample documents.' : 'This question is outside the sample scenarios.');
    activity.textContent = ids.length ? 'Finding the right context' : 'About this interactive demo';
    retrieve(ids, 'search');
    if (!(await delay(ids.length ? 1050 : 350, run))) return;
    for (let i = 0; i < ids.length; i++) {
      if (run !== token) return;
      sources.insertAdjacentHTML('beforeend', card(ids[i], i + 1));
      activity.textContent = `Reading ${i + 1} of ${ids.length} sources`;
      scrollToLatest();
      if (!(await delay(700, run))) return;
    }
    if (!ids.length) sources.style.display = 'none';
    retrieve(ids, 'synthesize');
    activity.textContent = ids.length ? 'Connecting the useful details' : 'Sample documents only';
    status(ids.length ? `Connecting ${ids.length} sample sources.` : 'Explaining the limits of this demo.');
    if (!(await delay(ids.length ? 1250 : 250, run))) return;
    activity.textContent = ids.length ? `${ids.length} sources · Drafting an answer` : 'A quick note';
    const allLength = paragraphs.reduce((n, p) => n + p.reduce((sum, s) => sum + (s.text?.length || 0), 0), 0);
    // A full automatic run takes about 22 seconds, leaving time to read each stage.
    const streamDuration = options.animateQuestion ? 13500 : (scenarioKey === 'custom' ? 3600 : 9000);
    const charsPerStep = Math.max(1, Math.ceil(allLength / (streamDuration / 45)));
    for (const parts of paragraphs) {
      const p = document.createElement('p');
      answer.appendChild(p);
      const length = parts.reduce((n, s) => n + (s.text?.length || 0), 0);
      if (reduced.matches) p.innerHTML = renderParagraph(parts, ids);
      else {
        p.classList.add('kc-caret');
        for (let count = charsPerStep; count < length + charsPerStep; count += charsPerStep) {
          if (!(await delay(45, run))) return;
          p.innerHTML = renderParagraph(parts, ids, Math.min(count, length));
          scrollToLatest();
        }
        p.classList.remove('kc-caret');
      }
      if (!(await delay(220, run))) return;
    }
    if (run !== token) return;
    $('.kc-activity').classList.add('kc-done');
    activity.textContent = ids.length ? `${ids.length} sources connected` : 'Try one of the sample questions below';
    if (mode === 'agent' && ids.length) {
      answer.insertAdjacentHTML('beforeend', `<div class="kc-draft-note">${icons.check}<span>Draft ready for review · No message sent</span></div>`);
    }
    retrieve(ids, 'answer');
    status(ids.length ? 'Answer ready. Select a citation to explore its source on the knowledge map.' : 'Try kickoff, pricing, or launch to see a sourced sample answer.');
    scrollToLatest();
  }
  function scenarioFor(question) {
    if (/\b(pric(?:e|ing)|quote|cost|discount|margin|commercial)\b/i.test(question)) return 'pricing';
    if (/\b(launch|releas(?:e|ing)|go.live|security|market)\b/i.test(question)) return 'launch';
    if (/\b(kick.?off|onboard(?:ing)?|customer|handoff|readiness|rollout)\b/i.test(question)) return 'kickoff';
    return 'custom';
  }
  function ask(question, requestedMode) {
    const clean = String(question || '').trim().slice(0, 500);
    if (!clean) return;
    if (requestedMode === 'agent' || requestedMode === 'employee') setMode(requestedMode, false);
    const key = scenarioFor(clean);
    visible = true;
    runQuestion(clean, key);
  }
  function setMode(nextMode, replay = true) {
    mode = nextMode;
    host.querySelectorAll('.kc-mode').forEach((button) => {
      const on = button.dataset.mode === mode;
      button.setAttribute('aria-selected', String(on));
      button.tabIndex = on ? 0 : -1;
    });
    thread.setAttribute('aria-labelledby', `kc-${mode}-tab`);
    $('.kc-mode-note').textContent = mode === 'employee' ? 'Ask as a teammate. Get an answer with context.' : 'An agent gathers context. Your team reviews the draft.';
    input.placeholder = mode === 'employee' ? 'Ask a question about your team’s work…' : 'Give your agent a task to prepare…';
    if (replay) replayDemo();
  }
  function replayDemo() {
    visible = true;
    runQuestion(mode === 'agent' ? agentQuestion : scenarios.kickoff.question, 'kickoff', {animateQuestion:true});
  }
  function pause(value) {
    paused = Boolean(value);
    shell.classList.toggle('kc-paused', paused);
  }
  $('.kc-composer').addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = '';
    send.disabled = true;
    ask(question);
  });
  input.addEventListener('input', () => { send.disabled = !input.value.trim(); });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      $('.kc-composer').requestSubmit();
    }
  });
  host.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.source) selectSource(button.dataset.source);
    else if (button.dataset.mode) setMode(button.dataset.mode);
    else if (button.dataset.question) {
      const key = button.dataset.question;
      visible = true;
      runQuestion(mode === 'agent' && key === 'kickoff' ? agentQuestion : scenarios[key].question, key);
    }
  });
  $('.kc-modes').addEventListener('keydown', (event) => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 'employee' : event.key === 'End' ? 'agent' : mode === 'employee' ? 'agent' : 'employee';
    setMode(next);
    $(`[data-mode="${next}"]`).focus();
  });
  $('.kc-replay').addEventListener('click', replayDemo);
  $('.kc-selected-close').addEventListener('click', () => { $('.kc-selected').classList.remove('kc-show'); selectedId = ''; });
  window.addEventListener('ns-vault-document', (event) => { showSelected(event.detail?.document); });
  window.addEventListener('ns-motion', (event) => { pause(event.detail?.paused); });
  window.NSKnowledgeChat = { pause, replay:replayDemo, ask };
  pause(paused);
  thread.innerHTML = '<div class="kc-empty-note">A question, connected to the whole picture.</div>';
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        visible = entry.isIntersecting;
        if (visible && !started) replayDemo();
      });
    }, {threshold:0.2});
    observer.observe(host);
  } else { visible = true; replayDemo(); }
})();
