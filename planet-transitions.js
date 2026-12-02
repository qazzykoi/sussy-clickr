(() => {
  const currentPlanet = document.body.dataset.planet;
  const planetInfo = {
    susland: { label: 'Susland', color: '#78bd62', ground: '#456f3c' },
    void: { label: 'Void 3002', color: '#a18cff', ground: '#514174' }
  };
  if (!planetInfo[currentPlanet]) return;

  const style = document.createElement('style');
  style.textContent = `
    #planet-transit-overlay { position:fixed; inset:0; z-index:2147482000; display:grid; align-content:center; justify-items:center; gap:12px; padding:24px; overflow:hidden; background:radial-gradient(ellipse at 50% 45%,#18283a,#070b12 70%); color:#f1f6ff; }
    #planet-transit-overlay[hidden] { display:none; }
    #planet-transit-stars { position:absolute; inset:0; opacity:.6; background-image:radial-gradient(#fff 1px,transparent 1.5px),radial-gradient(#9fcfff 1px,transparent 1.5px); background-position:0 0,29px 43px; background-size:83px 71px,109px 93px; animation:planet-transit-star-drift 1.8s linear infinite; }
    #planet-transit-scene { position:relative; width:min(680px,94vw); height:clamp(210px,42vh,330px); overflow:hidden; border:1px solid #7890a544; border-radius:16px; background:radial-gradient(ellipse at 50% 55%,#1d3853,#080e19 72%); box-shadow:inset 0 0 55px #000b,0 20px 60px #0008; }
    #planet-transit-world { position:absolute; top:50%; left:50%; width:94px; aspect-ratio:1; border-radius:50%; background:radial-gradient(circle at 33% 26%,#d2f3a0,var(--planet-color) 48%,#1b4034 80%); box-shadow:inset -25px -20px 34px #101f18bb,0 0 50px #8ce58b77; transform:translate(-50%,-50%); transition:width .85s ease,top .85s ease; }
    #planet-transit-clouds { position:absolute; inset:35% -35% -25%; border-radius:50%; background:repeating-linear-gradient(165deg,transparent 0 23px,#dcefff22 24px 31px,transparent 32px 57px); opacity:0; transform:rotate(-12deg); }
    #planet-transit-ground { position:absolute; right:-15%; bottom:-55%; left:-15%; height:83%; border-top:2px solid #c5f396aa; border-radius:50% 50% 0 0; background:linear-gradient(180deg,var(--ground-color),#203b2e 78%); opacity:0; }
    #planet-transit-ship { position:absolute; top:38%; left:50%; z-index:2; font-size:34px; filter:drop-shadow(0 0 12px #fff); transform:translate(-50%,-50%); }
    #planet-transit-scene[data-stage="space"] #planet-transit-ship { animation:planet-transit-cruise .9s ease-in-out both; }
    #planet-transit-scene[data-stage="atmosphere"] { background:linear-gradient(#172b48 0%,#60829a 55%,#efad77 100%); }
    #planet-transit-scene[data-stage="atmosphere"] #planet-transit-world { top:142%; width:155%; }
    #planet-transit-scene[data-stage="atmosphere"] #planet-transit-clouds { opacity:.85; animation:planet-transit-cloud-sweep .9s ease-out both; }
    #planet-transit-scene[data-stage="atmosphere"] #planet-transit-ship { top:12%; animation:planet-transit-entry .9s ease-in both; }
    #planet-transit-scene[data-stage="landing"] { background:linear-gradient(#28384b 0%,#b07f68 58%,#eeb878 100%); }
    #planet-transit-scene[data-stage="landing"] #planet-transit-world { top:168%; width:190%; }
    #planet-transit-scene[data-stage="landing"] #planet-transit-clouds { opacity:.42; }
    #planet-transit-scene[data-stage="landing"] #planet-transit-ground { opacity:1; animation:planet-transit-ground-rise .75s ease-out both; }
    #planet-transit-scene[data-stage="landing"] #planet-transit-ship { top:56%; animation:planet-transit-touchdown .75s cubic-bezier(.2,.8,.2,1) both; }
    #planet-transit-title { position:relative; margin:0; font-size:clamp(20px,4vw,29px); text-align:center; }
    #planet-transit-copy,#planet-transit-status { position:relative; max-width:440px; margin:0; text-align:center; }
    #planet-transit-copy { color:#c1ccda; font-size:13px; line-height:1.55; }
    #planet-transit-status { color:#8db4d8; font-size:9px; font-weight:850; letter-spacing:.18em; }
    @keyframes planet-transit-star-drift { to { background-position:-83px 71px,-80px 136px; } }
    @keyframes planet-transit-cruise { 50% { transform:translate(-50%,-62%) rotate(-7deg); } to { transform:translate(-50%,-50%) rotate(5deg); } }
    @keyframes planet-transit-cloud-sweep { from { transform:translateY(32px) rotate(-12deg); } to { transform:translateY(-20px) rotate(-12deg); } }
    @keyframes planet-transit-entry { from { top:7%; transform:translate(-50%,-50%) rotate(-10deg) scale(.8); } to { top:58%; transform:translate(-50%,-50%) rotate(5deg) scale(1.1); } }
    @keyframes planet-transit-ground-rise { from { bottom:-65%; } to { bottom:-55%; } }
    @keyframes planet-transit-touchdown { from { top:42%; transform:translate(-50%,-50%) rotate(7deg); } 70% { top:59%; transform:translate(-50%,-50%) rotate(-3deg); } to { top:56%; transform:translate(-50%,-50%) rotate(0); } }
    @media(prefers-reduced-motion:reduce) { #planet-transit-overlay *,#planet-transit-overlay *::before { animation-duration:.01ms!important; transition-duration:.01ms!important; } }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'planet-transit-overlay';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.hidden = true;
  overlay.innerHTML = `
    <div id="planet-transit-stars" aria-hidden="true"></div>
    <div id="planet-transit-scene" data-stage="space" aria-hidden="true">
      <div id="planet-transit-world"></div>
      <div id="planet-transit-clouds"></div>
      <div id="planet-transit-ground"></div>
      <div id="planet-transit-ship">🚀</div>
    </div>
    <h2 id="planet-transit-title"></h2>
    <p id="planet-transit-copy"></p>
    <span id="planet-transit-status"></span>`;
  document.body.appendChild(overlay);

  let traveling = false;
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || traveling) return;
    const link = event.target.closest('a[href]');
    if (!link || link.getAttribute('aria-disabled') === 'true') return;
    const destinationPath = new URL(link.href, window.location.href).pathname.split('/').pop();
    const destination = destinationPath === 'susland.html' ? 'susland' : destinationPath === 'void-3002.html' ? 'void' : '';
    const target = planetInfo[destination];
    if (!target || destination === currentPlanet) return;
    event.preventDefault();
    traveling = true;
    const scene = document.getElementById('planet-transit-scene');
    scene.style.setProperty('--planet-color', target.color);
    scene.style.setProperty('--ground-color', target.ground);
    scene.dataset.stage = '';
    void scene.offsetWidth;
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const phases = [
      { stage: 'space', title: `Cruising to ${target.label}`, copy: `${planetInfo[currentPlanet].label} fades behind the ship as your destination grows ahead.`, status: 'PHASE 1 OF 3 · DEEP SPACE' },
      { stage: 'atmosphere', title: `Entering ${target.label}'s atmosphere`, copy: 'Clouds rush past the windows as the ship begins its descent.', status: 'PHASE 2 OF 3 · ATMOSPHERIC ENTRY' },
      { stage: 'landing', title: `Landing on ${target.label}`, copy: 'The engines flare, the landing gear meets the ground, and the crew steps into a new world.', status: 'PHASE 3 OF 3 · TOUCHDOWN' }
    ];
    const advancePhase = (index) => {
      if (index >= phases.length) {
        window.location.assign(link.href);
        return;
      }
      const phase = phases[index];
      scene.dataset.stage = phase.stage;
      document.getElementById('planet-transit-title').textContent = phase.title;
      document.getElementById('planet-transit-copy').textContent = phase.copy;
      document.getElementById('planet-transit-status').textContent = phase.status;
      window.setTimeout(() => advancePhase(index + 1), reducedMotion ? 50 : 900);
    };
    advancePhase(0);
  });
})();
