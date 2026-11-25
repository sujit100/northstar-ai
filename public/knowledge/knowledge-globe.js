/* Northstar: an illustrative, local-only knowledge globe. No external dependencies. */
(() => {
  'use strict';

  function mountGlobe() {
    const host = document.getElementById('knowledge-globe');
    if (!host || host.dataset.kgMounted) return;
    host.dataset.kgMounted = 'true';
    const docs = (Array.isArray(window.NSVaultData) ? window.NSVaultData : []).filter(d => d && d.id && d.title);
    const uniqueDocs = Array.from(new Map(docs.map(d => [String(d.id), d])).values());
    if (!uniqueDocs.length) return;
    const esc = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const colors = {
      PDF: '#e2231a', XLSX: '#107c41', CSV: '#107c41', DOCX: '#185abd',
      MD: '#57606a', EMAIL: '#ea4335', WEB: '#2a8a99', PPTX: '#c43e1c',
      JPEG: '#7a5cc4', SLACK: '#611f69'
    };
    // App-style tiles: a solid brand-colored square with a letter, or a white square holding a logo.
    const tileColors = { PDF: '#e2231a', XLSX: '#107c41', CSV: '#107c41', DOCX: '#185abd', PPTX: '#c43e1c' };
    const tileLetters = { PDF: 'PDF', XLSX: 'X', CSV: 'X', DOCX: 'W', PPTX: 'P' };
    const typeLabels = { PDF: 'PDF', XLSX: 'Excel', CSV: 'CSV', DOCX: 'Word', PPTX: 'PowerPoint', MD: 'Note', EMAIL: 'Gmail', WEB: 'Web page', JPEG: 'JPEG image', SLACK: 'Slack' };
    const typeLabel = type => typeLabels[type] || type;
    const logos = {};
    [['SLACK','/knowledge/brands/slack.svg'],['EMAIL','/knowledge/brands/gmail.svg']].forEach(([type,src]) => {
      const img = new Image(); img.onload = () => { dirty = true; if (typeof requestFrame === 'function') requestFrame(); }; img.src = src; logos[type] = img;
    });
    const groupColors = ['#4b8aa3','#8463b5','#4f9479','#a07c3e','#5570b8','#3f7f9a','#96708a','#5a9485'];
    const groups = Array.from(new Set(uniqueDocs.map(d => String(d.group || 'Knowledge'))));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = false;
    let disposed = false;
    let animationId = 0;
    let dirty = true;
    let width = 1, height = 1, dpr = 1, radius = 1, cx = 0, cy = 0;
    let compact = false;
    let yaw = -.12, pitch = -.12, zoom = 1;
    let orbitVelocityX = 0, orbitVelocityY = 0;
    let lastInteraction = 0;
    let lastFrame = 0;
    let sceneTime = 0;
    let hoverNode = null;
    let pointer = null;
    let phase = '';
    let selected = null;
    let sourceIds = new Set();
    let activeEdges = new Set();
    let sourceEdges = new Set();
    let retrievalPaths = [];
    let particles = [];
    let selectionTime = 0;
    let physicsEnergy = 0;

    const style = document.createElement('style');
    style.dataset.kgStyle = 'true';
    style.textContent = `
      .kg-root{position:relative;width:100%;height:730px;isolation:isolate;overflow:hidden;border:1px solid #e5e5e2;border-radius:17px;background:#fbfaf8;color:#0a0a0a;font-family:Inter,Arial,sans-serif;text-align:left;box-shadow:0 24px 70px #10151b14,inset 0 1px 0 #ffffff03}
      .kg-root,.kg-root *{box-sizing:border-box}
      .kg-root button,.kg-root select{font:inherit;-webkit-tap-highlight-color:transparent}
      .kg-root button:focus-visible,.kg-root select:focus-visible,.kg-canvas:focus-visible{outline:2px solid #c2410c;outline-offset:4px}
      .kg-header{position:absolute;z-index:3;top:0;left:0;right:0;height:65px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 23px;border-bottom:1px solid #0a0a0a14;background:linear-gradient(180deg,#fffffff2,#ffffffe8)}
      .kg-brand{display:flex;align-items:center;gap:11px;min-width:0}
      .kg-mark{display:grid;place-items:center;width:29px;height:29px;color:#c2410c;border:1px solid #c2410c35;border-radius:8px;background:#c2410c0d;flex:none}
      .kg-mark svg{width:18px;height:18px;display:block}
      .kg-title{font-size:12px;font-weight:550;letter-spacing:-.1px;line-height:1.4;color:#0a0a0a}
      .kg-subtitle{font-size:10px;color:#6b6b6b;line-height:1.4;margin-top:2px}
      .kg-example{font-size:9px;letter-spacing:.12px;color:#6b6b6b;white-space:nowrap;display:flex;align-items:center;gap:7px}
      .kg-example:before{content:'';width:4px;height:4px;border-radius:50%;background:#2f8f63;box-shadow:0 0 7px #2f8f6320}
      .kg-stage{position:absolute;inset:65px 0 53px;overflow:hidden;background:radial-gradient(ellipse at 53% 44%,#c2410c0a 0,#c2410c05 35%,#fbfaf800 65%)}
      .kg-canvas{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none;cursor:grab;outline:none}
      .kg-stage:after{content:'';position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 55px 12px #fbfaf81a}
      .kg-state{position:absolute;z-index:2;top:19px;left:23px;display:flex;align-items:center;gap:7px;color:#6b6b6b;pointer-events:none;font-size:9px;letter-spacing:.12px;line-height:1.5}
      .kg-state-dot{width:4px;height:4px;border-radius:50%;background:#94a3b8;box-shadow:0 0 9px #a7c7d31a;transition:background .4s,box-shadow .4s}
      .kg-root[data-phase='search'] .kg-state-dot,.kg-root[data-phase='synthesize'] .kg-state-dot{background:#1f8a8a;box-shadow:0 0 9px #1f8a8a66}
      .kg-root[data-phase='answer'] .kg-state-dot{background:#2f8f63;box-shadow:0 0 8px #2f8f6344}
      .kg-toolbar{position:absolute;right:18px;top:18px;z-index:4;display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px;border:1px solid #0a0a0a1a;background:#ffffffd9;box-shadow:0 5px 20px #0a0a0a14;border-radius:9px;backdrop-filter:blur(10px)}
      .kg-tool{width:29px;height:29px;display:grid;place-items:center;color:#6b6b6b;background:transparent;border:0;border-radius:5px;cursor:pointer;transition:color .15s,background .15s}
      .kg-tool:hover{background:#0a0a0a0d;color:#0a0a0a}
      .kg-tool:active{background:#0a0a0a1a}
      .kg-tool svg{width:14px;height:14px;display:block;fill:none;stroke:currentColor;stroke-width:1.35;stroke-linecap:round;stroke-linejoin:round}
      .kg-tool-divider{height:1px;width:19px;margin:2px 0;background:#0a0a0a1a}
      .kg-zoom{font-size:8px;font-variant-numeric:tabular-nums;color:#6b6b6b;line-height:1.5;padding:2px 0 3px;min-width:26px;text-align:center}
      .kg-preview{position:absolute;left:21px;bottom:17px;z-index:3;width:310px;padding:13px 15px;border:1px solid #0a0a0a1f;border-radius:10px;background:linear-gradient(125deg,#fffffff5,#fffffff5);box-shadow:0 10px 30px #0a0a0a14;backdrop-filter:blur(14px);transition:border-color .25s,opacity .25s,transform .25s;pointer-events:auto}
      .kg-preview[hidden]{display:none}
      .kg-preview-top{display:flex;align-items:center;gap:7px;margin-bottom:6px;padding-right:17px}
      .kg-file-badge{display:inline-flex;align-items:center;justify-content:center;min-width:27px;height:16px;padding:0 4px;border:1px solid var(--kg-file-color,#3b6fb8);border-radius:3px;color:var(--kg-file-color,#3b6fb8);background:color-mix(in srgb,var(--kg-file-color,#3b6fb8) 7%,transparent);font-size:8px;line-height:1;font-weight:600;letter-spacing:.2px;flex:none}
      .kg-collection{font-size:9px;color:#6b6b6b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .kg-source-tag{margin-left:auto;font-size:8px;color:#2f8f63;white-space:nowrap}
      .kg-preview-title{font-size:12px!important;line-height:1.45!important;font-weight:500!important;letter-spacing:-.1px!important;color:#0a0a0a!important;margin:0 12px 5px 0!important}
      .kg-preview-snippet{font-size:10px!important;line-height:1.65!important;color:#57606a!important;margin:0!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .kg-preview-close{position:absolute;right:9px;top:9px;display:grid;place-items:center;width:20px;height:20px;padding:0;border:0;border-radius:4px;background:none;color:#6b6b6b;cursor:pointer;font-size:16px;line-height:1}
      .kg-preview-close:hover{background:#0a0a0a0d;color:#0a0a0a}
      .kg-footer{position:absolute;left:0;right:0;bottom:0;height:53px;padding:0 22px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-top:1px solid #0a0a0a14;background:#ffffff}
      .kg-hint{font-size:9px;line-height:1.5;color:#6b6b6b;white-space:nowrap}
      .kg-hint span{color:#c4c4c4;margin:0 5px}
      .kg-browse{position:relative;display:flex;align-items:center;gap:7px;color:#4b5563;flex:none}
      .kg-browse svg{width:12px;height:12px;flex:none;stroke:currentColor;fill:none;stroke-width:1.2}
      .kg-select{border:0;background:transparent;color:#4b5563;font-size:9px!important;max-width:133px;cursor:pointer;outline-offset:3px;padding:4px 13px 4px 0;appearance:auto;color-scheme:light}
      .kg-select option,.kg-select optgroup{color:#0a0a0a;background:#ffffff}
      .kg-tooltip{position:absolute;z-index:6;top:0;left:0;max-width:235px;border:1px solid #0a0a0a26;border-radius:7px;padding:9px 11px;background:#fffffff5;box-shadow:0 7px 22px #0a0a0a26;pointer-events:none;opacity:0;transform:translateY(3px);transition:opacity .12s,transform .12s}
      .kg-tooltip.kg-visible{opacity:1;transform:translateY(0)}
      .kg-tooltip-title{font-size:10px;line-height:1.45;color:#0a0a0a;font-weight:500;margin-bottom:3px}
      .kg-tooltip-meta{display:flex;align-items:center;gap:6px;font-size:8px;color:#6b6b6b}
      .kg-type-key{position:absolute;right:22px;bottom:24px;display:flex;align-items:center;gap:10px;pointer-events:none;z-index:2}
      .kg-key-item{font-size:7px;font-weight:500;letter-spacing:.3px;color:#6b6b6b;display:flex;align-items:center;gap:4px}
      .kg-key-dot{width:4px;height:4px;border-radius:1px;opacity:.8}
      .kg-empty{position:absolute;left:23px;bottom:25px;z-index:2;color:#6b6b6b;font-size:10px;line-height:1.7;pointer-events:none}
      .kg-empty strong{display:block;font-size:11px;font-weight:450;color:#0a0a0a;margin-bottom:2px}
      .kg-empty[hidden]{display:none}
      .kg-sr{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important}
      .kg-root.kg-compact{height:420px;border-radius:12px}
      .kg-compact .kg-header{height:56px;padding:0 15px}
      .kg-compact .kg-brand{gap:8px}
      .kg-compact .kg-mark{width:25px;height:25px;border-radius:7px}
      .kg-compact .kg-mark svg{width:16px;height:16px}
      .kg-compact .kg-title{font-size:11px}
      .kg-compact .kg-subtitle{font-size:8px}
      .kg-compact .kg-example{font-size:8px;gap:5px}
      .kg-compact .kg-stage{inset:56px 0 46px}
      .kg-compact .kg-state{top:13px;left:15px;font-size:8px}
      .kg-compact .kg-toolbar{top:12px;right:11px;padding:3px;border-radius:7px;gap:1px}
      .kg-compact .kg-tool{width:24px;height:24px}
      .kg-compact .kg-tool svg{width:12px;height:12px}
      .kg-compact .kg-zoom{font-size:7px;padding:1px 0}
      .kg-compact .kg-preview{left:13px;right:13px;bottom:10px;width:auto;padding:10px 12px;border-radius:8px}
      .kg-compact .kg-preview-top{margin-bottom:3px}
      .kg-compact .kg-preview-title{font-size:10px!important;margin-bottom:2px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .kg-compact .kg-preview-snippet{font-size:8px!important;line-height:1.5!important;-webkit-line-clamp:1}
      .kg-compact .kg-file-badge{height:13px;font-size:7px;min-width:24px}
      .kg-compact .kg-collection{font-size:8px}
      .kg-compact .kg-source-tag{font-size:7px}
      .kg-compact .kg-footer{height:46px;padding:0 14px;gap:6px}
      .kg-compact .kg-hint{font-size:7px;max-width:195px;white-space:normal;line-height:1.7}
      .kg-compact .kg-hint span{margin:0 2px}
      .kg-compact .kg-browse{gap:4px}
      .kg-compact .kg-browse svg{width:10px;height:10px}
      .kg-compact .kg-select{font-size:8px!important;max-width:95px;padding-right:0}
      .kg-compact .kg-type-key{display:none}
      .kg-compact .kg-empty{left:15px;bottom:18px;font-size:8px}
      .kg-compact .kg-empty strong{font-size:10px}
      @media(prefers-reduced-motion:reduce){.kg-root *{transition:none!important}}
    `;
    document.head.appendChild(style);
    const globeMark = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15"><circle cx="12" cy="12" r="7.3"/><ellipse cx="12" cy="12" rx="3.1" ry="7.3" transform="rotate(34 12 12)"/><ellipse cx="12" cy="12" rx="8.7" ry="2.7" transform="rotate(-23 12 12)"/><circle cx="18.6" cy="8.4" r="1.5" fill="#c2410c" stroke="#ffffff"/></svg>';
    const folder = '<svg viewBox="0 0 16 16"><path d="M2 4.5h4l1.3 1.2H14v6.7H2z"/><path d="M2 5V3.4h4.5L8 4.8"/></svg>';
    const root = document.createElement('div');
    root.className = 'kg-root';
    root.innerHTML = `
      <header class="kg-header"><div class="kg-brand"><span class="kg-mark" aria-hidden="true">${globeMark}</span><div><div class="kg-title">Knowledge globe</div><div class="kg-subtitle">${uniqueDocs.length} documents <span aria-hidden="true">·</span> ${groups.length} collections</div></div></div><span class="kg-example">Illustrative vault</span></header>
      <div class="kg-stage">
        <canvas class="kg-canvas" tabindex="0" aria-label="Interactive knowledge graph. Drag a document to move its connected nodes. Drag empty space to rotate. Use the document selector below for keyboard access."></canvas>
        <div class="kg-state"><i class="kg-state-dot"></i><span class="kg-state-text">Everything connects.</span></div>
        <div class="kg-toolbar" aria-label="Globe controls">
          <button class="kg-tool kg-zoom-in" type="button" aria-label="Zoom in" title="Zoom in"><svg viewBox="0 0 18 18"><path d="M9 4v10M4 9h10"/></svg></button>
          <button class="kg-tool kg-zoom-out" type="button" aria-label="Zoom out" title="Zoom out"><svg viewBox="0 0 18 18"><path d="M4 9h10"/></svg></button>
          <span class="kg-tool-divider"></span>
          <button class="kg-tool kg-reset" type="button" aria-label="Reset globe view" title="Reset view"><svg viewBox="0 0 18 18"><path d="M3.5 7V3.5H7M3.8 4a6.1 6.1 0 1 1-1 6.8"/></svg></button>
          <span class="kg-zoom" aria-hidden="true">100%</span>
        </div>
        <div class="kg-empty" hidden><strong>Follow a connection.</strong>Select a file to see the context around it.</div>
        <section class="kg-preview" aria-label="Selected document" aria-live="polite"><button class="kg-preview-close" type="button" aria-label="Close document preview">×</button><div class="kg-preview-top"><span class="kg-file-badge"></span><span class="kg-collection"></span><span class="kg-source-tag"></span></div><h4 class="kg-preview-title"></h4><p class="kg-preview-snippet"></p></section>
        <div class="kg-type-key" aria-hidden="true"><span class="kg-key-item"><i class="kg-key-dot" style="background:${colors.PDF}"></i>PDF</span><span class="kg-key-item"><i class="kg-key-dot" style="background:${colors.XLSX}"></i>Excel</span><span class="kg-key-item"><i class="kg-key-dot" style="background:${colors.DOCX}"></i>Word</span><span class="kg-key-item"><i class="kg-key-dot" style="background:${colors.SLACK}"></i>Slack</span><span class="kg-key-item">+ email, images, notes</span></div>
        <div class="kg-tooltip" role="tooltip"><div class="kg-tooltip-title"></div><div class="kg-tooltip-meta"></div></div>
      </div>
      <footer class="kg-footer"><div class="kg-hint">Drag nodes <span>·</span> Drag space to orbit <span>·</span> Scroll to zoom</div><label class="kg-browse">${folder}<span class="kg-sr">Explore a document</span><select class="kg-select" aria-label="Explore a document"><option value="">Browse files</option>${groups.map(group => `<optgroup label="${esc(group)}">${uniqueDocs.filter(d => String(d.group || 'Knowledge') === group).map(d => `<option value="${esc(d.id)}">${esc(d.title)}</option>`).join('')}</optgroup>`).join('')}</select></label></footer>
    `;
    host.appendChild(root);
    const canvas = root.querySelector('.kg-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const stage = root.querySelector('.kg-stage');
    const preview = root.querySelector('.kg-preview');
    const tooltip = root.querySelector('.kg-tooltip');
    const selector = root.querySelector('.kg-select');
    const stateText = root.querySelector('.kg-state-text');
    const zoomText = root.querySelector('.kg-zoom');
    const typeKey = root.querySelector('.kg-type-key');
    let seed = 73191;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
    const anchors = [
      [-.56,-.37,.63],[.22,-.78,.27],[.79,-.11,.40],[.32,.53,.68],
      [-.44,.66,.32],[-.82,.08,-.31],[-.18,-.44,-.79],[.49,.31,-.71]
    ];
    const groupAnchors = groups.map((_, i) => {
      const p = anchors[i % anchors.length]; const len = Math.hypot(...p);
      return {x:p[0] / len,y:p[1] / len,z:p[2] / len};
    });
    const nodes = [];
    const docNodes = new Map();
    const featuredIds = new Set(['customer-onboarding','pricing-model','delivery-playbook','market-research','launch-plan','security-review','business-plan','team-directory']);
    function makeNode(doc, groupIndex, index) {
      const a = groupAnchors[groupIndex];
      const spread = doc ? .39 : .49;
      let x = a.x + (random()-.5) * spread * 2;
      let y = a.y + (random()-.5) * spread * 2;
      let z = a.z + (random()-.5) * spread * 2;
      const len = Math.hypot(x,y,z);
      const shell = .70 + random() * .31;
      x = x / len * shell; y = y / len * shell; z = z / len * shell;
      const node = {index,doc,group:groupIndex,x,y,z,hx:x,hy:y,hz:z,vx:0,vy:0,vz:0,fx:0,fy:0,fz:0,
        color:doc ? (colors[doc.type] || colors.DOCX) : groupColors[groupIndex % groupColors.length],
        size:doc ? (featuredIds.has(String(doc.id)) ? 11.4 : 8.8) : 1.7 + random() * 1.1,
        featured:doc && featuredIds.has(String(doc.id)),p:null,neighbors:[]};
      nodes.push(node);
      if (doc) docNodes.set(String(doc.id),node);
      return node;
    }
    uniqueDocs.forEach(doc => makeNode(doc,groups.indexOf(String(doc.group || 'Knowledge')),nodes.length));
    const total = Math.max(104, uniqueDocs.length + 32);
    for (let i=nodes.length; i<total; i++) makeNode(null, i % groups.length, i);

    const edges = [];
    const edgeKeys = new Set();
    function connect(a,b) {
      if (!a || !b || a===b) return;
      const key = a.index < b.index ? `${a.index}:${b.index}` : `${b.index}:${a.index}`;
      if (edgeKeys.has(key)) return;
      edgeKeys.add(key);
      const edge = {a,b,key,index:edges.length,rest:Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),cross:a.group!==b.group};
      edges.push(edge); a.neighbors.push({node:b,edge}); b.neighbors.push({node:a,edge});
    }
    nodes.forEach(node => {
      const nearby = nodes.filter(other=>other!==node).map(other=>({node:other,d:Math.hypot(node.x-other.x,node.y-other.y,node.z-other.z)})).sort((a,b)=>a.d-b.d);
      nearby.filter(item=>item.node.group===node.group).slice(0,4).forEach(item=>connect(node,item.node));
      nearby.filter(item=>item.node.group!==node.group).slice(0,node.doc ? 2 : 1).forEach(item=>connect(node,item.node));
    });
    // Community bridges make every file reachable, including rear-facing collections.
    groups.forEach((_,i) => {
      const a = nodes.filter(n=>n.group===i);
      const b = nodes.filter(n=>n.group===(i+1)%groups.length);
      let pair = null, shortest = Infinity;
      a.forEach(n=>b.forEach(m=>{const d=Math.hypot(n.x-m.x,n.y-m.y,n.z-m.z);if(d<shortest){shortest=d;pair=[n,m];}}));
      if (pair) connect(...pair);
    });
    const centerNode = nodes.reduce((best,n)=>Math.hypot(n.x,n.y,n.z)<Math.hypot(best.x,best.y,best.z)?n:best,nodes[0]);
    const initialDoc = docNodes.get('customer-onboarding') || nodes.find(n=>n.doc);

    function project(x,y,z) {
      const sy=Math.sin(yaw),co=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
      const rx=x*co+z*sy, rz0=-x*sy+z*co;
      const ry=y*cp-rz0*sp, rz=y*sp+rz0*cp;
      const scale=4/(4-rz);
      return {x:cx+rx*radius*zoom*scale,y:cy+ry*radius*zoom*scale,z:rz,scale,rx,ry};
    }
    function unproject(x,y,z) {
      const scale=4/(4-z);
      const rx=(x-cx)/(radius*zoom*scale),ry=(y-cy)/(radius*zoom*scale);
      const sp=Math.sin(pitch),cp=Math.cos(pitch),sy=Math.sin(yaw),co=Math.cos(yaw);
      const wy=ry*cp+z*sp, rz=-ry*sp+z*cp;
      return {x:rx*co-rz*sy,y:wy,z:rx*sy+rz*co};
    }
    function projectNodes() { nodes.forEach(n=>{n.p=project(n.x,n.y,n.z);}); }
    function shortestPath(from,to) {
      if (!from || !to) return [];
      const queue=[from], seen=new Set([from.index]), previous=new Map();
      for(let i=0;i<queue.length;i++) {
        const n=queue[i]; if(n===to) break;
        const next=n.neighbors.slice().sort((a,b)=>Number(a.edge.cross)-Number(b.edge.cross));
        for(const item of next) if(!seen.has(item.node.index)){seen.add(item.node.index);previous.set(item.node.index,{node:n,edge:item.edge});queue.push(item.node);}
      }
      if (!seen.has(to.index)) return [];
      const path=[];let cursor=to;
      while(cursor!==from){const p=previous.get(cursor.index);if(!p)break;path.unshift({from:p.node,to:cursor,edge:p.edge});cursor=p.node;}
      return path;
    }
    function rebuildPaths() {
      activeEdges = new Set(); sourceEdges = new Set(); retrievalPaths=[];
      if(selected) selected.neighbors.slice().sort((a,b)=>Number(b.node.doc)-Number(a.node.doc)).slice(0,6).forEach(item=>activeEdges.add(item.edge.index));
      const sources=Array.from(sourceIds).map(id=>docNodes.get(id)).filter(Boolean);
      if(sources.length) {
        const origin=sources[0];
        sources.forEach((source,i)=>{
          const path=shortestPath(i===0 ? centerNode : origin,source);
          path.forEach(part=>sourceEdges.add(part.edge.index));
          if(path.length)retrievalPaths.push(path);
          source.neighbors.slice(0,3).forEach(item=>sourceEdges.add(item.edge.index));
        });
        if(selected&&!sourceIds.has(String(selected.doc.id))) shortestPath(origin,selected).forEach(part=>activeEdges.add(part.edge.index));
      }
      dirty=true;
    }
    function updatePreview() {
      preview.hidden=!selected;
      root.querySelector('.kg-empty').hidden=!!selected;
      typeKey.style.opacity=selected&&!compact ? '.68' : '.85';
      if(!selected) {selector.value='';return;}
      const doc=selected.doc;
      const badge=preview.querySelector('.kg-file-badge');badge.textContent=typeLabel(doc.type);badge.style.setProperty('--kg-file-color',selected.color);
      preview.querySelector('.kg-collection').textContent=doc.group||'Knowledge';
      preview.querySelector('.kg-preview-title').textContent=doc.title;
      preview.querySelector('.kg-preview-snippet').textContent=doc.snippet||'Explore the context connected to this document.';
      preview.querySelector('.kg-source-tag').textContent=sourceIds.has(String(doc.id))?'Referenced source':'';
      selector.value=String(doc.id);
    }
    function selectDoc(id,emit=true) {
      const node=docNodes.get(String(id)); if(!node) return false;
      selected=node;selectionTime=sceneTime;lastInteraction=performance.now();
      rebuildPaths();updatePreview();
      if(emit)window.dispatchEvent(new CustomEvent('ns-vault-document',{detail:{document:node.doc}}));
      requestFrame();return true;
    }
    function makeParticles() {
      particles=[];
      retrievalPaths.forEach((path,i)=>{
        for(let j=0;j<6;j++)particles.push({path,progress:-j*.16-i*.05,speed:.00014+random()*.00007,size:1+random()*.6});
      });
    }
    function highlight(ids,newPhase='search') {
      sourceIds=new Set((Array.isArray(ids)?ids:[]).map(String).filter(id=>docNodes.has(id)));
      phase=sourceIds.size ? (['search','synthesize','answer'].includes(newPhase)?newPhase:'search') : '';
      root.dataset.phase=phase;
      const count=sourceIds.size;
      stateText.textContent=!count?'Everything connects.':phase==='answer'?`${count} ${count===1?'source':'sources'} connected`:phase==='synthesize'?'Connecting the relevant context…':`Finding context across ${count} ${count===1?'source':'sources'}…`;
      rebuildPaths();makeParticles();updatePreview();
      selectionTime=sceneTime;dirty=true;requestFrame();
      return count;
    }
    function reset() {
      yaw=-.12;pitch=-.12;zoom=1;orbitVelocityX=0;orbitVelocityY=0;
      nodes.forEach(n=>{n.x=n.hx;n.y=n.hy;n.z=n.hz;n.vx=n.vy=n.vz=0;});
      sourceIds.clear();phase='';particles=[];root.dataset.phase='';stateText.textContent='Everything connects.';
      selected=initialDoc;hoverNode=null;tooltip.classList.remove('kg-visible');
      lastInteraction=performance.now();selectionTime=sceneTime;zoomText.textContent='100%';
      rebuildPaths();updatePreview();dirty=true;requestFrame();
    }
    function setPaused(value) {paused=!!value;root.dataset.paused=String(paused);dirty=true;requestFrame();}
    function setZoom(value) {zoom=clamp(value,.66,1.65);zoomText.textContent=`${Math.round(zoom*100)}%`;lastInteraction=performance.now();dirty=true;requestFrame();}
    function resize() {
      const nextCompact=root.getBoundingClientRect().width<570;
      if(nextCompact!==compact){compact=nextCompact;root.classList.toggle('kg-compact',compact);}
      const bounds=stage.getBoundingClientRect();width=Math.max(1,bounds.width);height=Math.max(1,bounds.height);
      dpr=Math.min(2.5,window.devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      radius=Math.min(width*(compact?.355:.345),height*(compact?.397:.425));
      cx=width*(compact?.50:.525);cy=height*(compact?.445:.448);
      updatePreview();dirty=true;requestFrame();
    }

    function physics(dt) {
      let energy=0;
      nodes.forEach(n=>{n.fx=(n.hx-n.x)*.0032;n.fy=(n.hy-n.y)*.0032;n.fz=(n.hz-n.z)*.0032;});
      edges.forEach(edge=>{
        const a=edge.a,b=edge.b,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,dist=Math.hypot(dx,dy,dz)||.001;
        const force=(dist-edge.rest)*.017;
        const fx=dx/dist*force,fy=dy/dist*force,fz=dz/dist*force;
        a.fx+=fx;a.fy+=fy;a.fz+=fz;b.fx-=fx;b.fy-=fy;b.fz-=fz;
      });
      for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
        const a=nodes[i],b=nodes[j],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,ds=dx*dx+dy*dy+dz*dz;
        if(ds>.019||ds<.00001)continue;
        const force=.000011/(ds+.004),dist=Math.sqrt(ds);
        a.fx-=dx/dist*force;a.fy-=dy/dist*force;a.fz-=dz/dist*force;
        b.fx+=dx/dist*force;b.fy+=dy/dist*force;b.fz+=dz/dist*force;
      }
      nodes.forEach(n=>{
        if(pointer&&pointer.node===n){n.vx=n.vy=n.vz=0;return;}
        n.vx=(n.vx+n.fx*dt)*.84;n.vy=(n.vy+n.fy*dt)*.84;n.vz=(n.vz+n.fz*dt)*.84;
        const speed=Math.hypot(n.vx,n.vy,n.vz);if(speed>.045){n.vx*=.045/speed;n.vy*=.045/speed;n.vz*=.045/speed;}
        n.x+=n.vx*dt;n.y+=n.vy*dt;n.z+=n.vz*dt;energy+=speed;
      });
      physicsEnergy=energy;
    }
    function roundedRect(x,y,w,h,r) {
      ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
      ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
    }
    function drawGrid() {
      const glow=ctx.createRadialGradient(cx-radius*.1,cy-radius*.1,radius*.1,cx,cy,radius*1.3);
      glow.addColorStop(0,'#c2410c0a');glow.addColorStop(.64,'#c2410c06');glow.addColorStop(1,'#fbfaf800');
      ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
      const line=(points,alpha)=>{
        for(let i=1;i<points.length;i++){
          const a=points[i-1],b=points[i];const front=(a.z+b.z)*.5;
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=rgba('#64748b',alpha*(front>0?1:.36));ctx.lineWidth=.55;ctx.stroke();
        }
      };
      for(let lat=-60;lat<=60;lat+=30){
        const p=[],phi=lat*Math.PI/180;
        for(let a=0;a<=120;a++){const t=a/120*Math.PI*2;p.push(project(Math.cos(t)*Math.cos(phi)*1.075,Math.sin(phi)*1.075,Math.sin(t)*Math.cos(phi)*1.075));}
        line(p,lat===0?.125:.087);
      }
      for(let lon=0;lon<180;lon+=30){
        const p=[],phi=lon*Math.PI/180;
        for(let a=0;a<=120;a++){const t=a/120*Math.PI*2;p.push(project(Math.cos(phi)*Math.cos(t)*1.075,Math.sin(t)*1.075,Math.sin(phi)*Math.cos(t)*1.075));}
        line(p,.075);
      }
      // The wider orbital plane offers a quiet depth cue outside the sphere.
      const orbit=[];
      for(let a=0;a<=160;a++){const t=a/160*Math.PI*2;orbit.push(project(Math.cos(t)*1.21,Math.sin(t)*.32,Math.sin(t)*1.12));}
      line(orbit,.115);
      for(let k=0;k<3;k++){
        const t=(sceneTime*.000065+k*2.11),p=project(Math.cos(t)*1.21,Math.sin(t)*.32,Math.sin(t)*1.12);
        ctx.beginPath();ctx.arc(p.x,p.y,k===0?2:1.2,0,Math.PI*2);ctx.fillStyle=rgba('#64748b',p.z>0?.65:.25);ctx.fill();
        if(k===0){ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.strokeStyle='#64748b30';ctx.lineWidth=.6;ctx.stroke();}
      }
    }
    function drawCommunityNames() {
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`500 ${compact?7:8}px Inter,Arial,sans-serif`;
      groups.forEach((group,i)=>{
        const a=groupAnchors[i],p=project(a.x*1.135,a.y*1.135,a.z*1.135);
        if(p.x<45||p.x>width-50||p.y<55||p.y>height-(compact?92:52))return;
        const color=groupColors[i%groupColors.length];
        ctx.fillStyle=rgba(color,p.z>0?.75:.4);
        ctx.fillText(group.toUpperCase(),p.x,p.y);
      });
    }
    function drawEdges() {
      const hoverEdges=hoverNode ? new Set(hoverNode.neighbors.map(item=>item.edge.index)) : null;
      edges.forEach(edge=>{
        const a=edge.a.p,b=edge.b.p,depth=(a.z+b.z)*.5;
        const isSource=sourceEdges.has(edge.index),isSelected=activeEdges.has(edge.index),isHover=hoverEdges&&hoverEdges.has(edge.index);
        const alpha=isSource?.7:isSelected?.55:isHover?.5:((depth+1)*.07+.06)*1.8*(edge.cross?.70:1);
        const color=isSource?'#1f8a8a':isSelected?(selected?selected.color:'#3b6fb8'):isHover?'#475569':groupColors[edge.a.group%groupColors.length];
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
        ctx.strokeStyle=rgba(color,alpha);ctx.lineWidth=isSource?1.1:isSelected||isHover?.95:.68;
        ctx.stroke();
      });
      // Select paths get a restrained second glow, keeping the surrounding graph readable.
      if(sourceEdges.size||selected){
        ctx.save();ctx.shadowBlur=8;ctx.shadowColor=sourceEdges.size?'#1f8a8a33':rgba(selected.color,.2);
        edges.forEach(edge=>{if(!sourceEdges.has(edge.index)&&!activeEdges.has(edge.index))return;ctx.beginPath();ctx.moveTo(edge.a.p.x,edge.a.p.y);ctx.lineTo(edge.b.p.x,edge.b.p.y);ctx.strokeStyle=sourceEdges.has(edge.index)?'#1f8a8a26':rgba(selected.color,.1);ctx.lineWidth=2.1;ctx.stroke();});ctx.restore();
      }
    }
    function drawFile(node) {
      const p=node.p,source=sourceIds.has(String(node.doc.id)),isSelected=node===selected,isHover=node===hoverNode;
      const base=node.size*(compact?.69:1)*p.scale*Math.sqrt(zoom);
      const s=base*1.95,x=p.x-s/2,y=p.y-s/2,r=s*.24;
      const alpha=clamp((p.z+1)*.29+.55,.49,1);
      ctx.save();ctx.globalAlpha=isSelected||source||isHover?1:alpha;
      if(isSelected||source||isHover){
        const glow=ctx.createRadialGradient(p.x,p.y,base*.5,p.x,p.y,base*3.8);
        glow.addColorStop(0,rgba(source?'#1f8a8a':node.color,.17));glow.addColorStop(1,rgba(node.color,0));ctx.fillStyle=glow;ctx.fillRect(p.x-base*4,p.y-base*4,base*8,base*8);
      }
      const type=String(node.doc.type||'DOCX');
      const brand=tileColors[type];
      ctx.shadowBlur=isSelected||source?12:4;ctx.shadowColor=rgba(node.color,isSelected||source?.35:.2);
      roundedRect(x,y,s,s,r);ctx.fillStyle=brand||'#ffffff';ctx.fill();ctx.shadowBlur=0;
      if(!brand){ctx.strokeStyle=rgba('#0a0a0a',.16);ctx.lineWidth=.8;ctx.stroke();}
      if(isSelected||source){roundedRect(x-2.5,y-2.5,s+5,s+5,r+2.5);ctx.strokeStyle=source?'#1f8a8a':'#c2410c';ctx.lineWidth=1.4;ctx.stroke();}
      ctx.textAlign='center';ctx.textBaseline='middle';
      const letter=tileLetters[type],logo=logos[type];
      if(letter){
        ctx.fillStyle='#ffffff';ctx.font=`700 ${Math.max(4,s*(letter.length>1?.36:.62))}px Inter,Arial,sans-serif`;ctx.fillText(letter,p.x,p.y+s*.04);
      }else if(logo&&logo.complete&&logo.naturalWidth){
        const inset=s*.2;ctx.drawImage(logo,x+inset,y+inset,s-inset*2,s-inset*2);
      }else if(type==='JPEG'){
        ctx.beginPath();ctx.arc(x+s*.34,y+s*.35,s*.09,0,Math.PI*2);ctx.fillStyle='#f59e0b';ctx.fill();
        ctx.beginPath();ctx.moveTo(x+s*.15,y+s*.8);ctx.lineTo(x+s*.42,y+s*.5);ctx.lineTo(x+s*.56,y+s*.65);ctx.lineTo(x+s*.68,y+s*.53);ctx.lineTo(x+s*.85,y+s*.8);ctx.closePath();ctx.fillStyle='#7a5cc4';ctx.fill();
      }else if(type==='WEB'){
        ctx.strokeStyle=node.color;ctx.lineWidth=Math.max(.7,s*.05);
        ctx.beginPath();ctx.arc(p.x,p.y,s*.27,0,Math.PI*2);ctx.moveTo(p.x-s*.27,p.y);ctx.lineTo(p.x+s*.27,p.y);ctx.stroke();ctx.beginPath();ctx.ellipse(p.x,p.y,s*.11,s*.27,0,0,Math.PI*2);ctx.stroke();
      }else{
        ctx.strokeStyle=rgba('#57606a',.9);ctx.lineWidth=Math.max(.8,s*.065);ctx.lineCap='round';ctx.beginPath();
        for(let j=0;j<3;j++){ctx.moveTo(x+s*.26,y+s*(.36+j*.14));ctx.lineTo(x+s*(j===2?.56:.74),y+s*(.36+j*.14));}ctx.stroke();
      }
      if(source){ctx.beginPath();ctx.arc(x+s,y+s,compact?2.4:3,0,Math.PI*2);ctx.fillStyle='#2f8f63';ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.stroke();}
      ctx.restore();
      node.hitRadius=Math.max(compact?9:11,s*.62);
    }
    function drawNodes() {
      const ordered=nodes.slice().sort((a,b)=>a.p.z-b.p.z);
      ordered.forEach(node=>{
        if(node.doc){drawFile(node);return;}
        const p=node.p,base=node.size*(compact?.76:1)*p.scale*Math.sqrt(zoom),nearActive=node.neighbors.some(item=>sourceEdges.has(item.edge.index)||activeEdges.has(item.edge.index));
        const a=clamp((p.z+1)*.24+.21,.15,.8);
        if(nearActive){ctx.beginPath();ctx.arc(p.x,p.y,base*2.5,0,Math.PI*2);ctx.fillStyle=rgba(node.color,.045);ctx.fill();}
        ctx.beginPath();ctx.arc(p.x,p.y,base,0,Math.PI*2);ctx.fillStyle=rgba(node.color,nearActive?.8:a);ctx.fill();
        ctx.beginPath();ctx.arc(p.x,p.y,base+.7,0,Math.PI*2);ctx.strokeStyle=rgba(node.color,nearActive?.18:.07);ctx.lineWidth=.6;ctx.stroke();
        node.hitRadius=Math.max(6,base*2.5);
      });
    }
    const labelBoxes=[];
    function drawLabel(node,primary=false) {
      if(!node||!node.doc)return;
      const p=node.p,font=compact?8:9;
      ctx.font=`${primary?'500':'400'} ${font}px Inter,Arial,sans-serif`;
      let text=node.doc.title;const max=compact?132:183;
      while(ctx.measureText(text).width>max&&text.length>8)text=text.slice(0,-2);
      if(text!==node.doc.title)text=text.trimEnd()+'…';
      const tw=ctx.measureText(text).width,w=tw+14,h=compact?20:23;
      let x=p.x+(node.size*(compact?.69:1)*p.scale)+8,y=p.y-h/2;
      if(x+w>width-17)x=p.x-w-node.size*(compact?.69:1)*p.scale-8;
      x=clamp(x,11,width-w-11);y=clamp(y,compact?42:46,height-(selected?(compact?96:53):25));
      if(!primary&&labelBoxes.some(b=>x<b.x+b.w+13&&x+w+13>b.x&&y<b.y+b.h+9&&y+h+9>b.y))return;
      if(!primary&&selected&&x<335&&!compact&&y>height-149)return;
      labelBoxes.push({x,y,w,h});
      roundedRect(x,y,w,h,4);ctx.fillStyle=primary?'#fffffff5':'#ffffffe0';ctx.fill();ctx.strokeStyle=primary?rgba(node.color,.39):'#0a0a0a22';ctx.lineWidth=.6;ctx.stroke();
      ctx.fillStyle=primary?'#0a0a0a':'#4b5563';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(text,x+7,y+h/2+.2);
    }
    function drawLabels() {
      labelBoxes.length=0;
      if(selected)drawLabel(selected,true);
      if(hoverNode&&hoverNode!==selected&&hoverNode.doc)drawLabel(hoverNode,true);
      const sourceNodes=Array.from(sourceIds).map(id=>docNodes.get(id)).filter(n=>n&&n!==selected&&n!==hoverNode).sort((a,b)=>b.p.z-a.p.z);
      sourceNodes.slice(0,compact?1:3).forEach(n=>drawLabel(n));
      if(!compact&&sourceNodes.length<2){
        const candidates=nodes.filter(n=>n.doc&&n.featured&&n!==selected&&n!==hoverNode&&n.p.z>-.1&&n.p.y>75&&n.p.y<height-120).sort((a,b)=>b.p.z-a.p.z);
        let count=0;for(const n of candidates){if(selected&&Math.hypot(n.p.x-selected.p.x,n.p.y-selected.p.y)<95)continue;const before=labelBoxes.length;drawLabel(n);if(labelBoxes.length>before)count++;if(count>=3)break;}
      }
    }
    function drawParticles(elapsed) {
      particles.forEach(particle=>{
        if(!paused&&!reducedMotion.matches)particle.progress+=elapsed*particle.speed;
        const progress=particle.progress;
        if(progress<0)return;
        const cycle=progress%1.32;if(cycle>1)return;
        const steps=particle.path.length,segment=Math.min(steps-1,Math.floor(cycle*steps)),t=cycle*steps-segment;
        const part=particle.path[segment];if(!part)return;
        const a=part.from.p,b=part.to.p,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
        const size=particle.size*(compact?.75:1);
        ctx.save();ctx.shadowColor='#1f8a8a';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fillStyle=phase==='answer'?'#2f8f63':'#1f8a8a';ctx.fill();ctx.restore();
      });
    }
    function render(elapsed=16) {
      ctx.clearRect(0,0,width,height);
      projectNodes();drawGrid();drawCommunityNames();drawEdges();drawNodes();drawParticles(elapsed);drawLabels();
      dirty=false;
    }
    function frame(now) {
      animationId=0;if(disposed)return;
      const elapsed=lastFrame?Math.min(40,now-lastFrame):16;lastFrame=now;
      const animate=!paused&&!reducedMotion.matches&&!document.hidden;
      const moving=pointer||physicsEnergy>.0007;
      if(animate){
        sceneTime+=elapsed;
        if(!pointer){yaw+=orbitVelocityX;pitch=clamp(pitch+orbitVelocityY,-1.15,1.15);orbitVelocityX*=.92;orbitVelocityY*=.92;if(now-lastInteraction>2500)yaw+=elapsed*.000023;}
        if(moving||physicsEnergy===0)physics(elapsed/16.667);
        dirty=true;
      }else if(pointer){physics(Math.min(elapsed/16.667,1.5));dirty=true;}
      if(dirty)render(animate?elapsed:0);
      if(animate||pointer||dirty)animationId=requestAnimationFrame(frame);
    }
    function requestFrame() {if(!animationId&&!disposed)animationId=requestAnimationFrame(frame);}
    function localPoint(event) {const rect=canvas.getBoundingClientRect();return{x:event.clientX-rect.left,y:event.clientY-rect.top};}
    function pick(x,y) {
      let best=null,bestScore=Infinity;
      nodes.forEach(node=>{
        if(!node.p)return;const dx=x-node.p.x,dy=y-node.p.y,dist=Math.hypot(dx,dy),r=node.hitRadius||9;
        if(dist>r)return;const score=dist/r-node.p.z*.12-(node.doc?.12:0);if(score<bestScore){best=node;bestScore=score;}
      });return best;
    }
    function showTooltip(node,point) {
      if(!node||!node.doc){tooltip.classList.remove('kg-visible');return;}
      root.querySelector('.kg-tooltip-title').textContent=node.doc.title;
      root.querySelector('.kg-tooltip-meta').innerHTML=`<span style="color:${node.color}">${esc(typeLabel(node.doc.type))}</span><span>·</span><span>${esc(node.doc.group||'Knowledge')}</span>`;
      const tooltipWidth=Math.min(235,compact?width-28:235),x=clamp(point.x+14,10,width-tooltipWidth-10);
      tooltip.style.maxWidth=`${tooltipWidth}px`;tooltip.style.left=`${x}px`;tooltip.style.top=`${clamp(point.y-55,42,height-72)}px`;tooltip.classList.add('kg-visible');
    }
    canvas.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;const point=localPoint(event),node=pick(point.x,point.y);
      pointer={id:event.pointerId,node,startX:point.x,startY:point.y,x:point.x,y:point.y,lastX:point.x,lastY:point.y,z:node?node.p.z:0,moved:false};
      lastInteraction=performance.now();orbitVelocityX=orbitVelocityY=0;tooltip.classList.remove('kg-visible');canvas.style.cursor='grabbing';
      if(node&&node.doc)selectDoc(node.doc.id);
      try{canvas.setPointerCapture(event.pointerId);}catch(_){}
      event.preventDefault();dirty=true;requestFrame();
    });
    canvas.addEventListener('pointermove',event=>{
      const point=localPoint(event);
      if(pointer&&pointer.id===event.pointerId){
        const dx=point.x-pointer.lastX,dy=point.y-pointer.lastY;
        if(Math.hypot(point.x-pointer.startX,point.y-pointer.startY)>3)pointer.moved=true;
        if(pointer.node){
          const position=unproject(point.x,point.y,pointer.z),n=pointer.node;
          n.x=clamp(position.x,-1.8,1.8);n.y=clamp(position.y,-1.8,1.8);n.z=clamp(position.z,-1.8,1.8);n.vx=n.vy=n.vz=0;
          physicsEnergy=1;
        }else{yaw+=dx*.006;pitch=clamp(pitch+dy*.005,-1.15,1.15);orbitVelocityX=dx*.00036;orbitVelocityY=dy*.0003;}
        pointer.lastX=point.x;pointer.lastY=point.y;lastInteraction=performance.now();dirty=true;requestFrame();return;
      }
      const next=pick(point.x,point.y);
      if(next!==hoverNode){hoverNode=next;dirty=true;requestFrame();}
      canvas.style.cursor=next?'grab':'grab';
      if(next&&next.doc)showTooltip(next,point);else tooltip.classList.remove('kg-visible');
    });
    function endPointer(event) {
      if(!pointer||pointer.id!==event.pointerId)return;
      const wasMoved=pointer.moved;pointer=null;lastInteraction=performance.now();canvas.style.cursor='grab';
      if(!wasMoved)orbitVelocityX=orbitVelocityY=0;
      try{canvas.releasePointerCapture(event.pointerId);}catch(_){}
      dirty=true;requestFrame();
    }
    canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);
    canvas.addEventListener('lostpointercapture',event=>{if(pointer&&pointer.id===event.pointerId){pointer=null;dirty=true;requestFrame();}});
    canvas.addEventListener('pointerleave',()=>{if(!pointer){hoverNode=null;tooltip.classList.remove('kg-visible');dirty=true;requestFrame();}});
    canvas.addEventListener('wheel',event=>{event.preventDefault();setZoom(zoom*Math.exp(-event.deltaY*.0012));},{passive:false});
    canvas.addEventListener('keydown',event=>{
      const key=event.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home','Escape'].includes(key))event.preventDefault();
      if(key==='ArrowLeft')yaw-=.12;else if(key==='ArrowRight')yaw+=.12;else if(key==='ArrowUp')pitch=clamp(pitch-.12,-1.15,1.15);else if(key==='ArrowDown')pitch=clamp(pitch+.12,-1.15,1.15);
      else if(key==='+'||key==='=')setZoom(zoom*1.13);else if(key==='-')setZoom(zoom/1.13);else if(key==='Home')reset();else if(key==='Escape'){selected=null;rebuildPaths();updatePreview();}
      else return;lastInteraction=performance.now();dirty=true;requestFrame();
    });
    root.querySelector('.kg-zoom-in').addEventListener('click',()=>setZoom(zoom*1.15));
    root.querySelector('.kg-zoom-out').addEventListener('click',()=>setZoom(zoom/1.15));
    root.querySelector('.kg-reset').addEventListener('click',reset);
    root.querySelector('.kg-preview-close').addEventListener('click',()=>{selected=null;rebuildPaths();updatePreview();dirty=true;requestFrame();});
    selector.addEventListener('change',()=>{if(selector.value)selectDoc(selector.value);});
    window.addEventListener('ns-vault-retrieve',event=>highlight(event.detail?.ids,event.detail?.phase));
    window.addEventListener('ns-motion',event=>setPaused(!!event.detail?.paused));
    document.addEventListener('visibilitychange',()=>{lastFrame=0;dirty=true;requestFrame();});
    reducedMotion.addEventListener?.('change',()=>{dirty=true;requestFrame();});
    const observer=new ResizeObserver(resize);observer.observe(root);
    window.NSKnowledgeGlobe={
      highlight,
      select:id=>selectDoc(id),
      reset,
      pause:setPaused,
      getSelected:()=>selected?selected.doc:null
    };
    selected=initialDoc;rebuildPaths();updatePreview();resize();
    // Draw synchronously so the first painted frame is a complete knowledge map.
    render(0);requestFrame();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountGlobe,{once:true});
  else mountGlobe();
})();
