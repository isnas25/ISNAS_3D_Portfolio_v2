/* ==========================================================================
   ISNAS — HAMEEDU ISNAS AHAMED | 3D SPATIAL ENGINE & PORTFOLIO CMS
   ========================================================================== */

const STORAGE_KEY = 'isnas_cv_portfolio_v2';

const DEFAULT_RECORDS = {
  projects: [
    {
      id: 'proj_1',
      title: 'Personal Portfolio Website',
      issuer: 'Web Development',
      date: '2025 – 2026',
      meta: 'HTML5, CSS3, VS Code',
      desc: 'Developed a responsive personal portfolio website using HTML5 and CSS3 with a clean user interface and modern responsive layouts across desktop and mobile screens.',
      url: 'https://www.linkedin.com/in/isnas-ahamed',
      image: ''
    },
    {
      id: 'proj_2',
      title: 'Student Management System',
      issuer: 'Java & OOP',
      date: '2025 – 2026',
      meta: 'Java, Object-Oriented Programming (OOP)',
      desc: 'Developed a structured student management system to organize and manage student records by applying core Object-Oriented Programming (OOP) principles in Java.',
      url: '',
      image: ''
    },
    {
      id: 'proj_3',
      title: 'Studio Online Food Ordering Website',
      issuer: 'Web Development',
      date: '2025 – 2026',
      meta: 'HTML5, CSS3, JavaScript',
      desc: 'Developed a responsive food ordering website with an intuitive user interface, interactive menu pages, food categories, and an online order form optimized for desktop and mobile devices.',
      url: '',
      image: ''
    }
  ],
  certificates: [
    {
      id: 'cert_uom_python',
      title: 'Python for Beginners — Online Learning Programme',
      issuer: 'Centre for Open & Distance Learning (CODL), University of Moratuwa, Sri Lanka',
      date: 'September 22, 2026',
      meta: 'Verification Code: 1bZQ2IKV9Y',
      desc: 'Conducted by the Department of Computer Science & Engineering, Faculty of Engineering, University of Moratuwa. Issued to Hameedu Isnas Ahamed (Version 1.0).',
      url: 'https://open.uom.lk/verify',
      image: 'assets/uom-python-certificate.jpg'
    },
    {
      id: 'cert_plymouth_bsc',
      title: 'BSc (Hons) Software Engineering Undergraduate',
      issuer: 'NSBM Green University — University of Plymouth (UK)',
      date: '2025 – Present',
      meta: 'Software Engineering Honours',
      desc: 'Pursuing BSc (Hons) in Software Engineering with focus on Java, Python, Web Development, and Object-Oriented Programming.',
      url: 'https://www.linkedin.com/in/isnas-ahamed',
      image: ''
    }
  ]
};

let store = loadStore();
let currentView = 'home';
let currentProjectFilter = 'all';
let audioOn = false;
let audioContext = null;

function loadStore() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn('Local storage unavailable:', err);
  }
  return JSON.parse(JSON.stringify(DEFAULT_RECORDS));
}

function saveStore() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    showToast('Storage limit reached! Export JSON backup or use smaller images.');
  }
  refreshStats();
}

function refreshStats() {
  const pEl = document.getElementById('stat-projects');
  const cEl = document.getElementById('stat-certs');
  if (pEl) pEl.textContent = String(store.projects.length).padStart(2, '0');
  if (cEl) cEl.textContent = String(store.certificates.length).padStart(2, '0');
}

/* ==========================================================================
   1. THREE.JS 3D BACKGROUND & SMOOTH SCROLL INERTIA
   ========================================================================== */
let scene, camera, renderer, outerShape, innerShape, particles;
let scrollTarget = 0;
let scrollCurrent = 0;
let pointerX = 0;
let pointerY = 0;
let warpBoost = 0;

function initThreeWorld() {
  const canvas = document.getElementById('webgl-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 16;

  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // TorusKnot + Icosahedron Sculptural Core
  const outerGeo = new THREE.IcosahedronGeometry(4.1, 1);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.2
  });
  outerShape = new THREE.Mesh(outerGeo, outerMat);
  outerShape.position.set(4.6, 0.4, -2.5);
  scene.add(outerShape);

  const innerGeo = new THREE.TorusKnotGeometry(1.7, 0.45, 72, 12);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    wireframe: true,
    transparent: true,
    opacity: 0.3
  });
  innerShape = new THREE.Mesh(innerGeo, innerMat);
  outerShape.add(innerShape);

  // Depth Particle Field
  const count = 850;
  const coords = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    coords[i] = (Math.random() - 0.5) * 90;
    coords[i + 1] = (Math.random() - 0.5) * 90;
    coords[i + 2] = (Math.random() - 0.5) * 120;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(coords, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x7dd3fc,
    size: 0.17,
    transparent: true,
    opacity: 0.72
  });
  particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  window.addEventListener('mousemove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  renderLoop();
}

function renderLoop() {
  requestAnimationFrame(renderLoop);

  scrollTarget = window.scrollY || 0;
  scrollCurrent += (scrollTarget - scrollCurrent) * 0.08;
  const velocity = scrollTarget - scrollCurrent;

  if (outerShape) {
    outerShape.rotation.y += 0.003 + Math.abs(velocity) * 0.00035;
    outerShape.rotation.x = scrollCurrent * 0.0016 + pointerY * 0.22;
    outerShape.position.y = 0.4 - scrollCurrent * 0.0028;
    innerShape.rotation.z -= 0.006;
  }

  if (particles) {
    const arr = particles.geometry.attributes.position.array;
    const speed = 0.035 + warpBoost + Math.abs(velocity) * 0.004;
    for (let i = 2; i < arr.length; i += 3) {
      arr[i] += speed;
      if (arr[i] > 40) arr[i] = -80;
    }
    particles.geometry.attributes.position.needsUpdate = true;
  }

  const targetFov = 58 + warpBoost * 24;
  camera.fov += (targetFov - camera.fov) * 0.12;
  camera.position.x += (pointerX * 1.3 - camera.position.x) * 0.05;
  camera.position.y += (-pointerY * 1.0 - camera.position.y) * 0.05;
  camera.updateProjectionMatrix();

  warpBoost *= 0.92;
  renderer.render(scene, camera);
}

/* ==========================================================================
   2. 3D PORTAL ZOOM-IN -> NEXT PAGE -> ZOOM-OUT NAVIGATION
   ========================================================================== */
function navigatePortal(target) {
  if (target === currentView) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  playTone(420, 0.16);
  const oldPage = document.getElementById(`page-${currentView}`);
  const newPage = document.getElementById(`page-${target}`);
  const portal = document.getElementById('portal-overlay');
  const label = document.getElementById('portal-label');

  if (!newPage) return;

  label.textContent = `ISNAS // ${target.toUpperCase()}`;
  portal.classList.add('active');
  warpBoost = 1.65;

  if (oldPage) oldPage.classList.add('zoom-exit');

  setTimeout(() => {
    if (oldPage) oldPage.classList.remove('active', 'zoom-exit');
    newPage.classList.add('active');
    currentView = target;

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.target === target);
    });

    window.scrollTo({ top: 0, behavior: 'instant' });
    revealOnScroll();
    playTone(620, 0.2);
  }, 360);

  setTimeout(() => {
    portal.classList.remove('active');
  }, 680);
}

/* ==========================================================================
   3. 3D SCROLL REVEALS & POINTER TILT
   ========================================================================== */
function revealOnScroll() {
  const items = document.querySelectorAll('.page-view.active .reveal-3d');
  const limit = window.innerHeight * 0.93;
  items.forEach((el, idx) => {
    if (el.getBoundingClientRect().top < limit) {
      setTimeout(() => el.classList.add('in-view'), idx * 50);
    }
  });
}

window.addEventListener('scroll', revealOnScroll, { passive: true });

function bindCardTilts() {
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.onmousemove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(950px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateZ(8px)`;
    };
    card.onmouseleave = () => {
      card.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    };
  });
}

/* ==========================================================================
   4. RENDER PROJECTS & CERTIFICATES
   ========================================================================== */
function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const list = currentProjectFilter === 'all'
    ? store.projects
    : store.projects.filter((p) => (p.issuer + ' ' + p.meta).toLowerCase().includes(currentProjectFilter.toLowerCase()));

  grid.innerHTML = list.map((p) => `
    <article class="card-3d tilt-card reveal-3d in-view" onclick="openInspector('project', '${p.id}')">
      ${p.image ? `<img src="${p.image}" alt="${escapeHtml(p.title)}" class="cert-preview-img" />` : ''}
      <div class="card-meta-bar">
        <span>${escapeHtml(p.issuer)}</span>
        <span>${escapeHtml(p.date)}</span>
      </div>
      <h3>${escapeHtml(p.title)}</h3>
      <p>${escapeHtml(p.desc)}</p>
      ${p.meta ? `<div class="chip-row" style="margin-top:12px;"><span class="chip">${escapeHtml(p.meta)}</span></div>` : ''}
      <div class="card-footer-actions" onclick="event.stopPropagation()">
        <button class="sm-btn" onclick="openInspector('project', '${p.id}')">3D Zoom View ↗</button>
        <div>
          <button class="sm-btn" onclick="editRecord('project', '${p.id}')">Edit</button>
          <button class="sm-btn" onclick="deleteRecord('project', '${p.id}')">Delete</button>
        </div>
      </div>
    </article>
  `).join('');

  bindCardTilts();
}

function filterProjects(tag, btn) {
  currentProjectFilter = tag;
  document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderProjects();
}

function renderCertificates() {
  const grid = document.getElementById('certificates-grid');
  if (!grid) return;

  grid.innerHTML = store.certificates.map((c) => `
    <article class="card-3d tilt-card reveal-3d in-view" onclick="openInspector('certificate', '${c.id}')">
      ${c.image ? `<img src="${c.image}" alt="${escapeHtml(c.title)}" class="cert-preview-img" />` : ''}
      <div class="card-meta-bar">
        <span>VERIFIED CREDENTIAL</span>
        <span>${escapeHtml(c.date)}</span>
      </div>
      <h3>${escapeHtml(c.title)}</h3>
      <p style="color:#e2e8f0; font-weight:500; margin-bottom:6px;">${escapeHtml(c.issuer)}</p>
      <p>${escapeHtml(c.desc)}</p>
      ${c.meta ? `<div class="chip-row" style="margin-top:12px;"><span class="chip">${escapeHtml(c.meta)}</span></div>` : ''}
      <div class="card-footer-actions" onclick="event.stopPropagation()">
        <button class="sm-btn" onclick="openInspector('certificate', '${c.id}')">Inspect Certificate ↗</button>
        <div>
          <button class="sm-btn" onclick="editRecord('certificate', '${c.id}')">Edit</button>
          <button class="sm-btn" onclick="deleteRecord('certificate', '${c.id}')">Delete</button>
        </div>
      </div>
    </article>
  `).join('');

  bindCardTilts();
}

/* ==========================================================================
   5. 3D INSPECTOR LIGHTBOX
   ========================================================================== */
function openInspector(type, id) {
  const arr = type === 'project' ? store.projects : store.certificates;
  const item = arr.find((x) => x.id === id);
  if (!item) return;

  playTone(540, 0.15);
  const modal = document.getElementById('inspector-modal');
  const body = document.getElementById('inspector-body');

  body.innerHTML = `
    <span class="kicker">${type === 'project' ? 'PROJECT SHOWCASE' : 'OFFICIAL CERTIFICATE VIEWER'}</span>
    <h2 style="margin-bottom:6px;">${escapeHtml(item.title)}</h2>
    <p style="font-family:var(--font-mono); font-size:0.82rem; color:var(--accent); margin-bottom:14px;">
      ${escapeHtml(item.issuer)} • ${escapeHtml(item.date)}
    </p>
    ${item.image ? `<img src="${item.image}" alt="${escapeHtml(item.title)}" style="width:100%; max-height:420px; object-fit:contain; border-radius:14px; margin-bottom:16px; background:#03050b; border:1px solid var(--border);" />` : ''}
    <p style="line-height:1.75; color:#e2e8f0; margin-bottom:16px;">${escapeHtml(item.desc)}</p>
    ${item.meta ? `<div class="chip-row" style="margin-bottom:18px;"><span class="chip">${escapeHtml(item.meta)}</span></div>` : ''}
    <div class="cta-group">
      ${item.url ? `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener" class="btn-solid">Verify / Open Link ↗</a>` : ''}
      <a href="https://wa.me/94761444674?text=Hello%20Isnas!%20I%20saw%20your%20${encodeURIComponent(item.title)}%20on%20your%20portfolio." target="_blank" rel="noopener" class="btn-wa">
        Ask via WhatsApp
      </a>
    </div>
  `;

  modal.classList.add('open');

  const panel = document.getElementById('inspector-panel');
  panel.onmousemove = (e) => {
    const r = panel.getBoundingClientRect();
    panel.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    panel.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
}

function closeInspector(e) {
  if (!e || e.target.id === 'inspector-modal') {
    document.getElementById('inspector-modal').classList.remove('open');
  }
}

/* ==========================================================================
   6. STUDIO CMS (ADD / EDIT / DELETE / IMAGE UPLOAD / JSON BACKUP)
   ========================================================================== */
function openStudioModal(tab = 'project') {
  document.getElementById('studio-modal').classList.add('open');
  switchStudioTab(tab);
}

function closeStudioModal(e) {
  if (!e || e.target.id === 'studio-modal') {
    document.getElementById('studio-modal').classList.remove('open');
    resetStudioForm();
  }
}

function switchStudioTab(tab) {
  document.querySelectorAll('.s-tab').forEach((t) => t.classList.remove('active'));
  document.getElementById(`stab-${tab}`).classList.add('active');

  const form = document.getElementById('studio-form');
  const backup = document.getElementById('backup-pane');

  if (tab === 'backup') {
    form.style.display = 'none';
    backup.style.display = 'block';
    return;
  }

  form.style.display = 'block';
  backup.style.display = 'none';
  document.getElementById('record-type').value = tab;

  if (tab === 'project') {
    document.getElementById('lbl-title').textContent = 'Project Title *';
    document.getElementById('lbl-issuer').textContent = 'Category (e.g., Web Development, Java & OOP) *';
    document.getElementById('lbl-meta').textContent = 'Technologies Used';
  } else {
    document.getElementById('lbl-title').textContent = 'Certificate Title *';
    document.getElementById('lbl-issuer').textContent = 'Issuing University / Organization *';
    document.getElementById('lbl-meta').textContent = 'Verification Code / Credential ID';
  }
}

function processImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxWidth = 1000;
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      document.getElementById('fld-image').value = canvas.toDataURL('image/jpeg', 0.85);
      showToast('Image uploaded & optimized!');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function saveStudioRecord(e) {
  e.preventDefault();
  const type = document.getElementById('record-type').value;
  const id = document.getElementById('record-id').value;

  const item = {
    id: id || `${type}_${Date.now()}`,
    title: document.getElementById('fld-title').value.trim(),
    issuer: document.getElementById('fld-issuer').value.trim(),
    date: document.getElementById('fld-date').value.trim(),
    meta: document.getElementById('fld-meta').value.trim(),
    desc: document.getElementById('fld-desc').value.trim(),
    url: document.getElementById('fld-url').value.trim(),
    image: document.getElementById('fld-image').value
  };

  const targetArr = type === 'project' ? store.projects : store.certificates;
  const index = targetArr.findIndex((x) => x.id === id);

  if (index >= 0) {
    if (!item.image) item.image = targetArr[index].image;
    targetArr[index] = item;
    showToast(`${type === 'project' ? 'Project' : 'Certificate'} updated!`);
  } else {
    targetArr.unshift(item);
    showToast(`New ${type === 'project' ? 'project' : 'certificate'} added!`);
  }

  saveStore();
  renderProjects();
  renderCertificates();
  closeStudioModal();
  navigatePortal(type === 'project' ? 'projects' : 'certificates');
}

function editRecord(type, id) {
  const arr = type === 'project' ? store.projects : store.certificates;
  const item = arr.find((x) => x.id === id);
  if (!item) return;

  openStudioModal(type);
  document.getElementById('record-id').value = item.id;
  document.getElementById('fld-title').value = item.title;
  document.getElementById('fld-issuer').value = item.issuer;
  document.getElementById('fld-date').value = item.date;
  document.getElementById('fld-meta').value = item.meta || '';
  document.getElementById('fld-desc').value = item.desc;
  document.getElementById('fld-url').value = item.url || '';
  document.getElementById('fld-image').value = item.image || '';
}

function deleteRecord(type, id) {
  if (!confirm('Delete this entry from your portfolio?')) return;
  if (type === 'project') {
    store.projects = store.projects.filter((x) => x.id !== id);
  } else {
    store.certificates = store.certificates.filter((x) => x.id !== id);
  }
  saveStore();
  renderProjects();
  renderCertificates();
  showToast('Entry removed.');
}

function resetStudioForm() {
  document.getElementById('studio-form').reset();
  document.getElementById('record-id').value = '';
  document.getElementById('fld-image').value = '';
}

function downloadBackupJSON() {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'ISNAS_Portfolio_Backup.json';
  a.click();
  showToast('JSON backup downloaded!');
}

function restoreBackupJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (data.projects && data.certificates) {
        store = data;
        saveStore();
        renderProjects();
        renderCertificates();
        showToast('Portfolio restored from JSON!');
        closeStudioModal();
      }
    } catch {
      showToast('Invalid JSON file.');
    }
  };
  reader.readAsText(file);
}

function restoreDefaultRecords() {
  if (!confirm('Restore original CV projects & certificates?')) return;
  store = JSON.parse(JSON.stringify(DEFAULT_RECORDS));
  saveStore();
  renderProjects();
  renderCertificates();
  showToast('Restored default CV data.');
}

/* ==========================================================================
   7. CONTACT, THEMES, COMMAND PALETTE & SPATIAL AUDIO
   ========================================================================== */
function launchWhatsAppMessage() {
  const name = document.getElementById('msg-name').value.trim() || 'Visitor';
  const topic = document.getElementById('msg-topic').value.trim() || 'Portfolio Inquiry';
  const text = document.getElementById('msg-text').value.trim() || 'Hello Hameedu Isnas Ahamed, I would like to connect.';
  const msg = `Hello Hameedu Isnas Ahamed!%0A*From:* ${encodeURIComponent(name)}%0A*Subject:* ${encodeURIComponent(topic)}%0A*Message:* ${encodeURIComponent(text)}`;
  window.open(`https://wa.me/94761444674?text=${msg}`, '_blank', 'noopener');
}

function launchEmailMessage() {
  const name = document.getElementById('msg-name').value.trim() || 'Visitor';
  const topic = document.getElementById('msg-topic').value.trim() || 'Portfolio Inquiry';
  const text = document.getElementById('msg-text').value.trim() || 'Hello Hameedu Isnas Ahamed,';
  window.location.href = `mailto:isnasahamed25@gmail.com?subject=${encodeURIComponent(topic)}&body=From:%20${encodeURIComponent(name)}%0D%0A%0D%0A${encodeURIComponent(text)}`;
}

function copyText(str, msg) {
  navigator.clipboard.writeText(str);
  showToast(msg);
}

const THEMES = ['obsidian', 'emerald', 'royal'];
let themeIndex = 0;

function cycleTheme() {
  themeIndex = (themeIndex + 1) % THEMES.length;
  const t = THEMES[themeIndex];
  document.body.setAttribute('data-theme', t);
  if (outerShape) {
    const hex = { obsidian: 0x38bdf8, emerald: 0x10b981, royal: 0xa855f7 };
    outerShape.material.color.setHex(hex[t]);
  }
  showToast(`Theme: ${t.toUpperCase()}`);
}

function toggleAudio() {
  audioOn = !audioOn;
  document.getElementById('audio-toggle').textContent = audioOn ? '🔊' : '🔇';
  if (audioOn) {
    playTone(520, 0.14);
    showToast('Spatial Audio Enabled');
  }
}

function playTone(freq, dur) {
  if (!audioOn) return;
  try {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioContext.currentTime);
    gain.gain.setValueAtTime(0.045, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + dur);
  } catch {}
}

const CMD_LIST = [
  { name: 'Navigate → Home', tag: 'Portal', fn: () => navigatePortal('home') },
  { name: 'Navigate → Biodata & Full CV', tag: 'Portal', fn: () => navigatePortal('about') },
  { name: 'Navigate → Completed Projects', tag: 'Portal', fn: () => navigatePortal('projects') },
  { name: 'Navigate → Verified Certificates (UoM Python)', tag: 'Portal', fn: () => navigatePortal('certificates') },
  { name: 'Navigate → Direct Contact', tag: 'Portal', fn: () => navigatePortal('contact') },
  { name: '+ Add New Completed Project', tag: 'Studio', fn: () => openStudioModal('project') },
  { name: '+ Add New Certificate', tag: 'Studio', fn: () => openStudioModal('certificate') },
  { name: 'Open WhatsApp (+94 76 144 4674)', tag: 'Chat', fn: () => window.open('https://wa.me/94761444674', '_blank') },
  { name: 'Send Email (isnasahamed25@gmail.com)', tag: 'Mail', fn: () => (window.location.href = 'mailto:isnasahamed25@gmail.com') },
  { name: 'Open LinkedIn (linkedin.com/in/isnas-ahamed)', tag: 'Social', fn: () => window.open('https://www.linkedin.com/in/isnas-ahamed', '_blank') },
  { name: 'Switch 3D Color Theme', tag: 'Theme', fn: () => cycleTheme() }
];

function openCommandPalette() {
  document.getElementById('cmd-modal').classList.add('open');
  const inp = document.getElementById('cmd-search');
  inp.value = '';
  renderCommandList('');
  setTimeout(() => inp.focus(), 40);
}

function closeCommandPalette(e) {
  if (!e || e.target.id === 'cmd-modal') {
    document.getElementById('cmd-modal').classList.remove('open');
  }
}

function renderCommandList(query) {
  const box = document.getElementById('cmd-results');
  const matches = CMD_LIST.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));
  box.innerHTML = matches.map((c, i) => `
    <div class="cmd-row" onclick="execCmd(${i}, '${escapeHtml(query)}')">
      <span>${c.name}</span>
      <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--accent);">${c.tag}</span>
    </div>
  `).join('');
}

function execCmd(idx, query) {
  const matches = CMD_LIST.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));
  closeCommandPalette();
  if (matches[idx]) matches[idx].fn();
}

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openCommandPalette();
  } else if (e.key === 'Escape') {
    closeInspector();
    closeStudioModal();
    closeCommandPalette();
  }
});

function showToast(message) {
  const el = document.getElementById('toast-msg');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(window.__toastId);
  window.__toastId = setTimeout(() => el.classList.remove('show'), 2800);
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

window.addEventListener('DOMContentLoaded', () => {
  initThreeWorld();
  refreshStats();
  renderProjects();
  renderCertificates();
  bindCardTilts();
  setTimeout(revealOnScroll, 80);
});
