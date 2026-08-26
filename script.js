const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Fondo: red neuronal animada (interactiva con el mouse) ---------- */
const canvas = document.getElementById('net-bg');
const ctx = canvas.getContext('2d');
let w, h, nodes;
const mouse = { x: null, y: null, radius: 130 };

function resize(){
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
}
function initNodes(){
  const count = Math.min(110, Math.floor((w * h) / 13000));
  nodes = Array.from({length: count}, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.22,
    vy: (Math.random() - 0.5) * 0.22,
    r: Math.random() < 0.15 ? 2.6 : 1.3, // 15% de los nodos son "principales", más grandes
  }));
}
function drawNet(){
  ctx.clearRect(0, 0, w, h);
  for(const n of nodes){
    n.x += n.vx; n.y += n.vy;
    if(n.x < 0 || n.x > w) n.vx *= -1;
    if(n.y < 0 || n.y > h) n.vy *= -1;

    // el nodo se "aparta" suavemente si el mouse está cerca — simula una señal activándose
    if(mouse.x !== null){
      const dx = n.x - mouse.x, dy = n.y - mouse.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if(dist < mouse.radius){
        const force = (mouse.radius - dist) / mouse.radius;
        n.x += (dx / dist) * force * 1.8;
        n.y += (dy / dist) * force * 1.8;
      }
    }
  }
  for(let i = 0; i < nodes.length; i++){
    for(let j = i + 1; j < nodes.length; j++){
      const a = nodes[i], b = nodes[j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if(dist < 140){
        ctx.strokeStyle = `rgba(62,207,230,${0.1 * (1 - dist/140)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
  // líneas del mouse hacia nodos cercanos — como si tu cursor fuera una neurona activa
  if(mouse.x !== null){
    for(const n of nodes){
      const dx = n.x - mouse.x, dy = n.y - mouse.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if(dist < mouse.radius){
        ctx.strokeStyle = `rgba(62,207,230,${0.35 * (1 - dist/mouse.radius)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mouse.x, mouse.y);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();
      }
    }
  }
  for(const n of nodes){
    ctx.fillStyle = 'rgba(62,207,230,0.45)';
    ctx.beginPath();
    ctx.arc(n.x, n.y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if(!prefersReduced) requestAnimationFrame(drawNet);
}
resize();
initNodes();
drawNet();
window.addEventListener('resize', () => { resize(); initNodes(); });
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});
window.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});

/* ---------- Texto fijo en el hero (sin efecto de escritura) ---------- */
const typedEl = document.getElementById('typed-line');
if (typedEl) {
  typedEl.textContent = 'Estudiante Data Science |Finanzas y Negocios  | Analista de Datos';
  
}


/* ---------- Scroll reveal ---------- */
const revealTargets = document.querySelectorAll(
  '.about-grid, .skills-grid, .timeline-track, .contact-terminal, .section-head'
);
revealTargets.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealTargets.forEach(el => observer.observe(el));

/* ---------- Barras de skills ---------- */
const bars = document.querySelectorAll('.bar-fill');
const barObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('animate');
      barObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });
bars.forEach(b => barObserver.observe(b));

/* ---------- Formulario de contacto (demo, sin backend) ---------- */
const form = document.querySelector('.contact-form');
if(form){
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    const original = btn.textContent;
    btn.textContent = 'mensaje_enviado ✓';
    btn.style.background = '#2ecc71';
    btn.style.borderColor = '#2ecc71';
    setTimeout(() => {
      btn.textContent = original;
      btn.style.background = '';
      btn.style.borderColor = '';
      form.reset();
    }, 2200);
  });
}

/* ---------- Cargar proyectos desde GitHub ---------- */
const GITHUB_USERNAME = 'rodri561010-collab';
const MAX_PROJECTS = 6;


async function loadGithubStats() {
  const repoEl = document.getElementById('gh-repos');
  const starEl = document.getElementById('gh-stars');
  const followEl = document.getElementById('gh-followers');
  if (!repoEl) return;

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`),
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100`)
    ]);
    if (!userRes.ok || !reposRes.ok) throw new Error('No se pudo consultar GitHub');

    const user = await userRes.json();
    const repos = await reposRes.json();
    const totalStars = repos
      .filter(r => !r.fork)
      .reduce((sum, r) => sum + r.stargazers_count, 0);

    repoEl.textContent = user.public_repos;
    starEl.textContent = totalStars;
    followEl.textContent = user.followers;
  } catch (err) {
    repoEl.textContent = '–';
    starEl.textContent = '–';
    followEl.textContent = '–';
    console.error('Error cargando estadísticas de GitHub:', err);
  }
}

loadGithubStats();

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

async function loadGithubProjects() {
  const container = document.getElementById('cell-grid');
  if (!container) {
    console.error('No se encontró #cell-grid en el HTML');
    return;
  }
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`);
    if (!res.ok) throw new Error('GitHub respondió con error: ' + res.status);
    let repos = await res.json();

    repos = repos
      .filter(r => !r.fork)
      .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.updated_at) - new Date(a.updated_at))
      .slice(0, MAX_PROJECTS);

    if (repos.length === 0) {
      container.innerHTML = '<p class="loading-msg">Aún no hay repositorios públicos.</p>';
      return;
    }

    container.innerHTML = repos.map((repo, i) => `
  <article class="cell reveal in">
    <div class="cell-img">
      <img src="https://opengraph.githubassets.com/1/${GITHUB_USERNAME}/${repo.name}" alt="Vista previa de ${escapeHtml(repo.name)}" loading="lazy">
    </div>
    <div class="cell-head">
      <span class="cell-in">In [${i + 1}]:</span>
      <span class="cell-status">${repo.language || 'código'}</span>
    </div>
    <h3>${escapeHtml(repo.name)}</h3>
        <p class="cell-desc">${repo.description ? escapeHtml(repo.description) : 'Sin descripción todavía.'}</p>
        <div class="chip-row small">
          ${repo.topics && repo.topics.length
            ? repo.topics.slice(0, 4).map(t => `<span class="chip">${escapeHtml(t)}</span>`).join('')
            : (repo.language ? `<span class="chip">${escapeHtml(repo.language)}</span>` : '')}
        </div>
        <div class="cell-out">
          <span class="cell-out-label">Out [${i + 1}]:</span>
          <span class="cell-metric">⭐ <b>${repo.stargazers_count}</b></span>
          <span class="cell-metric">🍴 <b>${repo.forks_count}</b></span>
        </div>
        <div class="cell-links">
          <a href="${repo.html_url}" target="_blank" rel="noopener">ver repositorio →</a>
          ${repo.homepage ? `<a href="${repo.homepage}" target="_blank" rel="noopener">ver demo →</a>` : ''}
        </div>
      </article>
    `).join('');
  } catch (err) {
    container.innerHTML = '<p class="loading-msg">No se pudieron cargar los proyectos. Revisa la consola para más detalle.</p>';
    console.error('Error cargando proyectos de GitHub:', err);
  }
}

loadGithubProjects();
