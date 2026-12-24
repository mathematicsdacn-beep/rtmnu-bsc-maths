const SUPABASE_URL = 'https://dcgoczseoaqzhqewgwjc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjZ29jenNlb2FxemhxZXdnd2pjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NjU5ODcsImV4cCI6MjExMzQ0MTk4N30.r1MQGBAqnTKJra-kXBJowWQt4-s2JiNlQX1AW1ErXeo';

async function sbFetch(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  return { ok: res.ok, data: text ? JSON.parse(text) : null };
}

function setStudentCookie(stu) {
  document.cookie = `rtmnu_student=${encodeURIComponent(JSON.stringify(stu))}; max-age=2592000; path=/; SameSite=Lax`;
}

function getStudentCookie() {
  const m = document.cookie.match(/(?:^|;\s*)rtmnu_student=([^;]+)/);
  if (!m) return null;
  try { return JSON.parse(decodeURIComponent(m[1])); } catch { return null; }
}

const state = {
  courses: [],
  semester: 'All',
  search: '',
  student: getStudentCookie() || JSON.parse(localStorage.getItem('rtmnu_student') || 'null'),
  adminPasscode: sessionStorage.getItem('rtmnu_admin_code') || '',
  activeCourse: null,
  activeUnitIdx: 0,
  activeLessonIdx: 0
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function renderMath(el) {
  if (typeof window.renderMathInElement === 'function' && el) {
    window.renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false
    });
  }
}

function formatNotes(text) {
  if (!text) return 'Study notes will be updated soon.';
  return text
    .replace(/^```markdown\s*/i, '').replace(/```\s*$/i, '')
    .replace(/^#### (.*)$/gm, '<h5 style="margin:12px 0 4px;color:#0f172a;font-size:15px;">$1</h5>')
    .replace(/^### (.*)$/gm, '<h4 style="margin:14px 0 6px;color:#0f172a;">$1</h4>')
    .replace(/^## (.*)$/gm, '<h3 style="margin:16px 0 8px;color:#0056d2;">$1</h3>')
    .replace(/^# (.*)$/gm, '<h2 style="margin:18px 0 8px;color:#0056d2;">$1</h2>')
    .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid #e2e8f0;margin:14px 0;">')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');
}

function showView(viewId) {
  $$('.view').forEach(v => v.classList.remove('active'));
  $(`#${viewId}`).classList.add('active');
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === (viewId === 'adminView' ? 'admin' : 'hub')));
}

function updateAuthUI() {
  const btn = $('#authBtn');
  if (state.student) {
    btn.textContent = `${state.student.name.split(' ')[0]} (${state.student.mobile.slice(-4)})`;
  } else {
    btn.textContent = 'Free Sign Up / In';
  }
}

async function fetchCourses() {
  let query = 'courses?select=*&order=semester.asc';
  if (state.semester !== 'All') {
    query += `&semester=eq.${encodeURIComponent(state.semester)}`;
  }
  const { ok, data } = await sbFetch(query);
  let courses = ok && Array.isArray(data) ? data : [];
  if (state.search && state.search.trim()) {
    const term = state.search.trim().toLowerCase();
    courses = courses.filter(c =>
      c.title.toLowerCase().includes(term) ||
      c.code.toLowerCase().includes(term) ||
      (c.subtitle || '').toLowerCase().includes(term)
    );
  }
  state.courses = courses;
  $('#statCoursesCount').textContent = state.courses.length;
  renderCourses();
}

function getCourseProgressPct(course) {
  if (!state.student || !state.student.progress || !state.student.progress[course.id]) return 0;
  const totalLessons = (course.units || []).reduce((acc, u) => acc + (u.lessons || []).length, 0);
  if (!totalLessons) return 0;
  const done = state.student.progress[course.id].completedLessons.length;
  return Math.min(100, Math.round((done / totalLessons) * 100));
}

function renderCourses() {
  const grid = $('#coursesGrid');
  if (!state.courses.length) {
    grid.innerHTML = `<div class="card"><p>No courses found for this filter. Try another semester or search term.</p></div>`;
    return;
  }
  grid.innerHTML = state.courses.map(course => {
    const lessonCount = (course.units || []).reduce((a, u) => a + (u.lessons || []).length, 0);
    const pct = getCourseProgressPct(course);
    return `
      <article class="course-card" data-testid="course-card-${course.id}">
        <div>
          <div class="course-meta">
            <span class="badge-sem">${course.semester} • ${course.code}</span>
            <span class="badge-free">${course.isPaid ? '₹' + course.price : 'FREE'}</span>
          </div>
          <h3>${course.title}</h3>
          <p>${course.subtitle || ''}</p>
        </div>
        <div>
          <p class="muted">${course.scheme} • ${course.units.length} Units • ${lessonCount} Lessons</p>
          <div class="progress-wrap" title="${pct}% completed">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          <div style="margin-top:12px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="muted">${pct}% Complete</span>
            <div style="display:flex; gap:6px;">
              <a href="https://classroom.google.com" target="_blank" rel="noopener" class="btn btn-outline btn-sm" title="Open Google Classroom">Classroom</a>
              <button class="btn btn-primary btn-sm" onclick="openCourse('${course.id}')" data-testid="open-course-${course.id}">Open Study Hub</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

window.openCourse = function(courseId) {
  const course = state.courses.find(c => c.id === courseId);
  if (!course) return;
  state.activeCourse = course;
  state.activeUnitIdx = 0;
  state.activeLessonIdx = 0;
  renderPlayer();
  showView('playerView');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function renderPlayer() {
  const c = state.activeCourse;
  if (!c) return;
  const pct = getCourseProgressPct(c);
  $('#playerHeader').innerHTML = `
    <div class="course-meta">
      <span class="badge-sem">${c.semester} • ${c.code} • ${c.scheme}</span>
      <span class="badge-free">Free Access</span>
    </div>
    <h2 style="margin:8px 0 4px;">${c.title}</h2>
    <p class="muted" style="margin:0;">${c.subtitle || ''}</p>
    <div class="progress-wrap" style="margin-top:12px;"><div class="progress-fill" style="width:${pct}%"></div></div>
  `;

  const completedList = (state.student?.progress?.[c.id]?.completedLessons) || [];

  $('#playerSidebar').innerHTML = (c.units || []).map((u, uIdx) => `
    <div class="unit-block">
      <div class="unit-title">${u.title}</div>
      ${(u.lessons || []).map((l, lIdx) => {
        const key = `${u.id}:${l.id}`;
        const isDone = completedList.includes(key);
        const isActive = uIdx === state.activeUnitIdx && lIdx === state.activeLessonIdx;
        return `
          <button class="lesson-item ${isActive ? 'active' : ''}" onclick="selectLesson(${uIdx}, ${lIdx})" data-testid="lesson-${u.id}-${l.id}">
            <span>${l.title}</span>
            <span>${isDone ? '✓' : l.duration || ''}</span>
          </button>
        `;
      }).join('')}
      <button class="btn btn-outline btn-sm" style="width:100%; margin-top:4px; font-size:12px;" onclick="openUnitTest(${uIdx})">
        ${(state.student?.progress?.[c.id]?.unitCerts?.[u.id]) ? '🏆 View Unit Certificate' : '📝 Take Unit Test (50% Pass)'}
      </button>
    </div>
  `).join('');

  const unit = c.units[state.activeUnitIdx];
  const lesson = unit?.lessons?.[state.activeLessonIdx];
  if (!lesson) {
    $('#playerContent').innerHTML = `<p>No lessons added to this unit yet.</p>`;
    return;
  }

  const lessonKey = `${unit.id}:${lesson.id}`;
  const isDone = completedList.includes(lessonKey);

  function toEmbedUrl(url) {
    if (!url) return '';
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (driveMatch) return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
    return url;
  }
  const embedUrl = toEmbedUrl(lesson.videoUrl);
  if (embedUrl && state.student) {
    const progress = state.student.progress || {};
    if (!Array.isArray(progress.videosWatched)) progress.videosWatched = [];
    const vKey = `${state.activeCourse.id}:${lessonKey}`;
    if (!progress.videosWatched.includes(vKey)) {
      progress.videosWatched.push(vKey);
      state.student.progress = progress;
      setStudentCookie(state.student);
      localStorage.setItem('rtmnu_student', JSON.stringify(state.student));
      sbFetch(`students?mobile=eq.${encodeURIComponent(state.student.mobile)}`, {
        method: 'PATCH',
        body: JSON.stringify({ progress, last_active: new Date().toISOString() })
      });
    }
  }

  $('#playerContent').innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <div>
        <span class="muted">${unit.title}</span>
        <h2 style="margin:4px 0;">${lesson.title}</h2>
      </div>
      <button class="btn ${isDone ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="toggleComplete('${lessonKey}', ${!isDone})" data-testid="mark-complete-btn">
        ${isDone ? '✓ Completed' : 'Mark Lesson Complete'}
      </button>
    </div>
    ${embedUrl ? `<div class="video-wrap"><iframe src="${embedUrl}" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe></div>` : ''}
    ${(lesson.quiz && lesson.quiz.length) ? `
      <div class="quiz-box">
        <h3>Midway Concept Check</h3>
        ${lesson.quiz.map((q, qIdx) => `
          <div style="margin-bottom:14px;">
            <p style="font-weight:600; margin-bottom:6px;">Q${qIdx + 1}. ${q.q}</p>
            ${q.options.map((opt, oIdx) => `
              <button class="quiz-option" onclick="checkAnswer(this, ${oIdx}, ${q.answer})">${opt}</button>
            `).join('')}
          </div>
        `).join('')}
      </div>
    ` : ''}
    <div class="notes-box">${formatNotes(lesson.notes)}</div>
    ${lesson.simulator?.html ? `
    <div class="card" style="margin-top:16px; background:#f8fafc;">
      <h3 style="margin:0 0 8px;">${lesson.simulator.title || 'Interactive Concept Simulator'}</h3>
      <p class="muted" style="margin:0 0 10px;">${lesson.simulator.hint || ''}</p>
      <iframe sandbox="allow-scripts" style="width:100%; height:320px; border:1px solid #e5e7eb; border-radius:8px; background:#fff;" srcdoc="${lesson.simulator.html.replace(/"/g, '&quot;')}"></iframe>
    </div>` : ((lesson.simulator?.type === 'matrix') || (!lesson.simulator && (state.activeCourse.id === 'bmt6t14' || /linear|vector|matrix|eigen|basis|rank/i.test(lesson.title)))) ? `
    <div class="card" style="margin-top:16px; background:#f8fafc;">
      <h3 style="margin:0 0 8px;">${lesson.simulator?.title || 'Interactive Linear Transformation Simulator'}</h3>
      <p class="muted" style="margin:0 0 10px;">${lesson.simulator?.hint || 'See how a $2\\times 2$ matrix $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ transforms basis vectors $\\hat{i}$ (blue) and $\\hat{j}$ (green):'}</p>
      <div class="inline-form" style="margin-bottom:10px; align-items:center;">
        <label style="width:70px;">a <input type="number" id="matA" value="2" step="0.5" onchange="runMatrixSim()" /></label>
        <label style="width:70px;">b <input type="number" id="matB" value="1" step="0.5" onchange="runMatrixSim()" /></label>
        <label style="width:70px;">c <input type="number" id="matC" value="0" step="0.5" onchange="runMatrixSim()" /></label>
        <label style="width:70px;">d <input type="number" id="matD" value="1.5" step="0.5" onchange="runMatrixSim()" /></label>
        <button class="btn btn-primary btn-sm" onclick="runMatrixSim()">Transform</button>
      </div>
      <canvas id="simCanvas" width="600" height="230" style="width:100%; max-width:600px; background:#fff; border:1px solid #e5e7eb; border-radius:8px;"></canvas>
    </div>` : `
    <div class="card" style="margin-top:16px; background:#f8fafc;">
      <h3 style="margin:0 0 8px;">Interactive Math Simulator</h3>
      <p class="muted" style="margin:0 0 10px;">Explore convergence, divergence, and function behavior live. Pick a preset or enter your own expression (use <code>n</code> or <code>x</code>):</p>
      <div class="sem-pills" style="margin-bottom:10px;">
        ${(state.activeCourse.id === 'bmt4t08' || /sequence|series/i.test(lesson.title)) ? `
          <button class="sem-pill" onclick="setSim('1/n', 'seq')">1/n (Converges to 0)</button>
          <button class="sem-pill" onclick="setSim('Math.pow(-1,n)/n', 'seq')">(-1)^n/n (Alternating)</button>
          <button class="sem-pill" onclick="setSim('Math.pow(1+1/n, n)', 'seq')">(1+1/n)^n → e</button>
        ` : `
          <button class="sem-pill" onclick="setSim('Math.sin(x)/x', 'fn')">sin(x)/x</button>
          <button class="sem-pill" onclick="setSim('Math.exp(-0.3*x)*Math.cos(2*x)', 'fn')">e^(-0.3x)cos(2x)</button>
        `}
      </div>
      <div class="inline-form" style="margin-bottom:10px;">
        <input type="text" id="simExpr" value="${(state.activeCourse.id === 'bmt4t08' || /sequence|series/i.test(lesson.title)) ? '1/n' : 'Math.sin(x)/x'}" style="max-width:260px;" />
        <select id="simMode" style="max-width:160px;">
          <option value="seq" ${(state.activeCourse.id === 'bmt4t08' || /sequence|series/i.test(lesson.title)) ? 'selected' : ''}>Sequence (n = 1..30)</option>
          <option value="fn" ${!(state.activeCourse.id === 'bmt4t08' || /sequence|series/i.test(lesson.title)) ? 'selected' : ''}>Function f(x)</option>
        </select>
        <button class="btn btn-primary btn-sm" onclick="runMathSim()">Plot</button>
      </div>
      <canvas id="simCanvas" width="600" height="230" style="width:100%; max-width:600px; background:#fff; border:1px solid #e5e7eb; border-radius:8px;"></canvas>
    </div>`}
  `;
  renderMath($('#playerContent'));
  if (document.getElementById('matA')) window.runMatrixSim();
  else if (window.runMathSim) window.runMathSim();
}

window.runMatrixSim = function() {
  const canvas = document.getElementById('simCanvas');
  if (!canvas) return;
  const a = parseFloat($('#matA').value) || 0, b = parseFloat($('#matB').value) || 0;
  const c = parseFloat($('#matC').value) || 0, d = parseFloat($('#matD').value) || 0;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2, s = 35;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = '#cbd5e1';
  ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();
  const drawVec = (x, y, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + x * s, cy - y * s); ctx.stroke();
  };
  drawVec(a, c, '#0056d2'); // Transformed i-hat / v1
  drawVec(b, d, '#0f766e'); // Transformed j-hat / v2
  const det = a * d - b * c;
  let info = document.getElementById('simInfo');
  if (!info) {
    info = document.createElement('p');
    info.id = 'simInfo';
    info.className = 'hint';
    canvas.parentElement.appendChild(info);
  }
  info.textContent = Math.abs(det) < 1e-6
    ? `det = 0 → Vectors are Linearly Dependent (collinear!)`
    : `det = ${det.toFixed(2)} ≠ 0 → Vectors are Linearly Independent (span ℝ²)`;
};

window.setSim = function(expr, mode) {
  $('#simExpr').value = expr;
  $('#simMode').value = mode;
  window.runMathSim();
};

window.runMathSim = function() {
  const canvas = document.getElementById('simCanvas');
  const exprEl = document.getElementById('simExpr');
  const modeEl = document.getElementById('simMode');
  if (!canvas || !exprEl) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
  ctx.moveTo(40, 0); ctx.lineTo(40, h);
  ctx.stroke();
  try {
    if (modeEl && modeEl.value === 'seq') {
      const fn = new Function('n', `return ${exprEl.value};`);
      ctx.fillStyle = '#0056d2';
      for (let n = 1; n <= 30; n++) {
        const y = fn(n);
        if (!Number.isFinite(y)) continue;
        const px = 40 + (n / 31) * (w - 60);
        const py = h / 2 - (y / 3) * (h / 2);
        ctx.beginPath();
        ctx.arc(px, Math.max(8, Math.min(h - 8, py)), 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const fn = new Function('x', `return ${exprEl.value};`);
      ctx.strokeStyle = '#0056d2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      let started = false;
      for (let px = 0; px <= w; px++) {
        const x = ((px - w / 2) / (w / 2)) * 10;
        const y = fn(x);
        if (!Number.isFinite(y)) { started = false; continue; }
        const py = h / 2 - (y / 5) * (h / 2);
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } catch {}
};

window.selectLesson = function(uIdx, lIdx) {
  state.activeUnitIdx = uIdx;
  state.activeLessonIdx = lIdx;
  renderPlayer();
};

window.checkAnswer = function(btn, chosen, correct) {
  if (!state.student) { openAuthModal(); return; }
  const siblings = btn.parentElement.querySelectorAll('.quiz-option');
  siblings.forEach(s => s.classList.remove('correct', 'wrong'));
  btn.classList.add(chosen === correct ? 'correct' : 'wrong');
};

window.toggleComplete = async function(lessonKey, completed) {
  if (!state.student) {
    openAuthModal();
    return;
  }
  const progress = state.student.progress || {};
  if (!progress[state.activeCourse.id]) {
    progress[state.activeCourse.id] = { completedLessons: [], quizScores: {} };
  }
  const cp = progress[state.activeCourse.id];
  if (completed && !cp.completedLessons.includes(lessonKey)) {
    cp.completedLessons.push(lessonKey);
  } else if (!completed) {
    cp.completedLessons = cp.completedLessons.filter(k => k !== lessonKey);
  }
  const { ok } = await sbFetch(`students?mobile=eq.${encodeURIComponent(state.student.mobile)}`, {
    method: 'PATCH',
    body: JSON.stringify({ progress, last_active: new Date().toISOString() })
  });
  if (ok) {
    state.student.progress = progress;
    localStorage.setItem('rtmnu_student', JSON.stringify(state.student));
    renderPlayer();
    renderCourses();
  }
};

function openAuthModal() {
  $('#authModal').classList.remove('hidden');
  $('#authCloseBtn').style.display = state.student ? 'block' : 'none';
  if (state.student) {
    $('#stuName').value = state.student.name || '';
    $('#stuCollege').value = state.student.college || '';
    $('#stuMobile').value = state.student.mobile || '';
  }
}

function closeAuthModal() {
  if (!state.student) return;
  $('#authModal').classList.add('hidden');
}

// Event Listeners
$$('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    showView(btn.dataset.view === 'admin' ? 'adminView' : 'hubView');
  });
});

$('#backToHubBtn').addEventListener('click', () => showView('hubView'));
$('#authBtn').addEventListener('click', openAuthModal);
$('#heroStartBtn').addEventListener('click', () => {
  if (!state.student) openAuthModal();
  else document.getElementById('coursesSection').scrollIntoView({ behavior: 'smooth' });
});
$('#authCloseBtn').addEventListener('click', closeAuthModal);
$('#authBackdrop').addEventListener('click', closeAuthModal);

$$('.sem-pill[data-sem]').forEach(pill => {
  pill.addEventListener('click', () => {
    $$('.sem-pill[data-sem]').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    state.semester = pill.dataset.sem;
    fetchCourses();
  });
});

$('#courseSearch').addEventListener('input', (e) => {
  state.search = e.target.value;
  fetchCourses();
});

$('#studentAuthForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#authError').textContent = '';
  const name = $('#stuName').value.trim();
  const college = $('#stuCollege').value.trim();
  const semester = $('#stuSemester').value;
  const mobile = $('#stuMobile').value.replace(/\D/g, '');
  if (mobile.length < 10) {
    $('#authError').textContent = 'Please enter a valid 10-digit mobile number.';
    return;
  }
  const { ok, data } = await sbFetch('students?on_conflict=mobile', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify({ name, college, mobile, progress: { ...(state.student?.progress || {}), semester, flagged: false }, last_active: new Date().toISOString() })
  });
  state.student = (ok && Array.isArray(data) && data[0]) ? data[0] : { name, college, mobile, progress: { semester } };
  setStudentCookie(state.student);
  localStorage.setItem('rtmnu_student', JSON.stringify(state.student));
  updateAuthUI();
  $('#authModal').classList.add('hidden');
  renderCourses();
  if (pendingCourseId) {
    const cid = pendingCourseId;
    pendingCourseId = null;
    window.openCourse(cid);
  }
});

// Admin Logic (Local-only, no login required)
$$('[data-admin-tab]').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('[data-admin-tab]').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const isBuilder = tab.dataset.adminTab === 'builder';
    $('#adminBuilderTab').classList.toggle('hidden', !isBuilder);
    $('#adminStudentsTab').classList.toggle('hidden', isBuilder);
    if (!isBuilder) loadStudents();
  });
});

$('#courseBuilderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#cbStatus').textContent = 'Saving...';
  const payload = {
    code: $('#cbCode').value.trim(),
    semester: $('#cbSemester').value,
    title: $('#cbTitle').value.trim(),
    scheme: $('#cbScheme').value.trim(),
    subtitle: $('#cbSubtitle').value.trim(),
    units: [
      {
        id: 'u1',
        title: $('#cbUnitTitle').value.trim(),
        lessons: [
          {
            id: 'l1',
            title: $('#cbLessonTitle').value.trim(),
            duration: $('#cbDuration').value.trim(),
            videoUrl: $('#cbVideoUrl').value.trim(),
            notes: $('#cbNotes').value.trim(),
            quiz: []
          }
        ]
      }
    ]
  };
  const res = await fetch('/api/admin/courses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-passcode': state.adminPasscode
    },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    $('#cbStatus').textContent = 'Course saved to Study Hub!';
    if ($('#cbAutoPost') && $('#cbAutoPost').checked) {
      $('#cbStatus').textContent = 'Course saved! Posting to Google Classroom via Chrome CDP...';
      const postRes = await fetch('/api/admin/post-to-classroom', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': state.adminPasscode
        },
        body: JSON.stringify({
          semester: payload.semester,
          title: `New Study Hub Material: ${payload.code} - ${payload.title}`,
          message: `${payload.units[0].title}: ${payload.units[0].lessons[0].title}\n\n${payload.subtitle || 'Open the Study Hub to read notes and practice.'}`,
          link: window.location.origin
        })
      });
      const postData = await postRes.json();
      if (postRes.ok) {
        $('#cbStatus').textContent = `Course saved & posted to "${postData.postedTo}"!`;
      } else {
        $('#cbStatus').textContent = `Course saved, but Classroom auto-post failed: ${postData.error}`;
      }
    }
    e.target.reset();
    fetchCourses();
  } else {
    const err = await res.json();
    $('#cbStatus').textContent = err.error || 'Failed to save course.';
  }
});

async function loadStudents() {
  if (!isLocalHost) return;
  const res = await fetch('/api/admin/students');
  if (!res.ok) return;
  const data = await res.json();
  const students = data.students || [];
  $('#studentCountBadge').textContent = students.length;
  $('#studentsTableBody').innerHTML = students.map(s => {
    const completedTotal = Object.values(s.progress || {}).reduce((acc, p) => acc + (p.completedLessons || []).length, 0);
    return `
      <tr>
        <td><strong>${s.name}</strong></td>
        <td>${s.college}</td>
        <td>${s.mobile}</td>
        <td>${completedTotal} lessons</td>
        <td>${new Date(s.lastActive).toLocaleDateString()}</td>
      </tr>
    `;
  }).join('') || '<tr><td colspan="5">No students registered yet.</td></tr>';
}

window.openUnitTest = function(uIdx) {
  if (!state.student) { openAuthModal(); return; }
  const c = state.activeCourse;
  const u = c?.units?.[uIdx];
  if (!u) return;
  const existingCert = state.student?.progress?.[c.id]?.unitCerts?.[u.id];
  if (existingCert) {
    renderCertificate(c, u, existingCert.score, existingCert.date);
    return;
  }
  const questions = (u.lessons || []).flatMap(l => l.quiz || []);
  const testQs = questions.length ? questions : [
    { q: `Which statement best summarizes ${u.title} in ${c.title}?`, options: ['Core definitions & theorems apply to all valid elements', 'Only applies to empty sets', 'No axioms are required', 'None of the above'], answer: 0 },
    { q: `To master ${u.title} for RTMNU exams, you should:`, options: ['Skip solved examples', 'Practice derivations & solved problems', 'Ignore definitions', 'Memorize without understanding'], answer: 1 }
  ];
  $('#playerContent').innerHTML = `
    <h2>Unit Test: ${u.title}</h2>
    <p class="muted">Minimum passing marks: <strong>50%</strong>. You can reattempt anytime after reviewing the lectures.</p>
    <form id="unitTestForm" class="form-grid" style="margin-top:16px;">
      ${testQs.map((q, i) => `
        <div class="card" style="padding:14px;">
          <p style="font-weight:600; margin:0 0 8px;">Q${i + 1}. ${q.q}</p>
          ${q.options.map((opt, oi) => `
            <label style="display:flex; align-items:center; gap:8px; font-weight:400; margin:4px 0; cursor:pointer;">
              <input type="radio" name="uq_${i}" value="${oi}" required style="width:auto; min-height:auto;" />
              <span>${opt}</span>
            </label>
          `).join('')}
        </div>
      `).join('')}
      <button type="submit" class="btn btn-primary">Submit Unit Test</button>
    </form>
  `;
  renderMath($('#playerContent'));
  $('#unitTestForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    let correct = 0;
    testQs.forEach((q, i) => {
      const chosen = document.querySelector(`input[name="uq_${i}"]:checked`)?.value;
      if (Number(chosen) === q.answer) correct++;
    });
    const pct = Math.round((correct / testQs.length) * 100);
    if (pct >= 50) {
      const progress = state.student.progress || {};
      if (!progress[c.id]) progress[c.id] = { completedLessons: [], quizScores: {}, unitCerts: {} };
      if (!progress[c.id].unitCerts) progress[c.id].unitCerts = {};
      const dateStr = new Date().toLocaleDateString();
      progress[c.id].unitCerts[u.id] = { score: pct, date: dateStr };
      const { data: fresh } = await sbFetch(`students?mobile=eq.${encodeURIComponent(state.student.mobile)}&select=progress`);
  if (fresh && fresh[0]?.progress?.flagged) {
    state.student = null;
    document.cookie = 'rtmnu_student=; max-age=0; path=/';
    localStorage.removeItem('rtmnu_student');
    updateAuthUI();
    $('#authError').textContent = 'Your account was flagged for an invalid name. Please enter your real Full Name.';
    openAuthModal();
    return;
  }
  await sbFetch(`students?mobile=eq.${encodeURIComponent(state.student.mobile)}`, {
        method: 'PATCH',
        body: JSON.stringify({ progress, last_active: new Date().toISOString() })
      });
      state.student.progress = progress;
      localStorage.setItem('rtmnu_student', JSON.stringify(state.student));
      renderPlayer();
      renderCertificate(c, u, pct, dateStr);
    } else {
      $('#playerContent').innerHTML = `
        <div class="card" style="border-color:#fecaca; background:#fef2f2;">
          <h2 style="color:#dc2626; margin-top:0;">Score: ${pct}% (Minimum 50% Required)</h2>
          <p>Please review the unit lectures and try again.</p>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-outline" onclick="selectLesson(${uIdx}, 0)">Review Lectures</button>
            <button class="btn btn-primary" onclick="openUnitTest(${uIdx})">Reattempt Unit Test</button>
          </div>
        </div>
      `;
    }
  });
};

function renderCertificate(course, unit, score, dateStr, customStudent) {
  const stu = customStudent || state.student;
  const certPayload = btoa(unescape(encodeURIComponent(JSON.stringify({
    name: stu.name, college: stu.college, code: course.code, title: course.title,
    semester: course.semester, unit: unit.title, score, date: dateStr
  }))));
  const shareUrl = `${window.location.origin}${window.location.pathname}?cert=${certPayload}`;
  $('#playerContent').innerHTML = `
    <div class="card" style="border:4px double #0056d2; padding:28px; text-align:center; background:#fff;">
      <p style="font-size:12px; font-weight:800; letter-spacing:0.12em; color:#0056d2; text-transform:uppercase;">RTMNU BSc Mathematics Study Hub</p>
      <h1 style="margin:8px 0; font-size:28px;">Certificate of Unit Completion</h1>
      <p class="muted">This certifies that</p>
      <h2 style="margin:6px 0; color:#0f172a;">${stu.name}</h2>
      <p class="muted" style="margin:0 0 14px;">${stu.college}</p>
      <p>has successfully completed <strong>${unit.title}</strong> of <strong>${course.code} — ${course.title}</strong> (${course.semester}) with a score of <strong>${score}%</strong>.</p>
      <p class="muted" style="margin-top:18px;">Issued on ${dateStr}</p>
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:14px;">
        <button class="btn btn-primary btn-sm" onclick="window.print()">🖨 Print / Save PDF</button>
        <button class="btn btn-outline btn-sm" onclick="shareCert('${shareUrl}', '${stu.name}', '${unit.title}')">🔗 Share Certificate</button>
      </div>
    </div>
  `;
}

window.shareCert = async function(url, name, unitTitle) {
  const text = `I earned a Certificate for ${unitTitle} on RTMNU BSc Mathematics Study Hub!`;
  if (navigator.share) {
    try { await navigator.share({ title: 'RTMNU Maths Certificate', text, url }); return; } catch {}
  }
  await navigator.clipboard.writeText(url);
  alert('Shareable certificate link copied to clipboard!');
};

// Track time spent & current topic every 30s for signed-in students
setInterval(async () => {
  if (!state.student) return;
  const progress = state.student.progress || {};
  progress.timeSpentSeconds = (progress.timeSpentSeconds || 0) + 30;
  const todayKey = new Date().toISOString().slice(0, 10);
  if (!progress.dailyLog) progress.dailyLog = {};
  progress.dailyLog[todayKey] = (progress.dailyLog[todayKey] || 0) + 30;
  if (state.activeCourse) {
    const u = state.activeCourse.units?.[state.activeUnitIdx];
    const l = u?.lessons?.[state.activeLessonIdx];
    if (l) progress.lastTopic = `${state.activeCourse.code}: ${l.title}`;
  }
  state.student.progress = progress;
  setStudentCookie(state.student);
  localStorage.setItem('rtmnu_student', JSON.stringify(state.student));
  const { data: fresh } = await sbFetch(`students?mobile=eq.${encodeURIComponent(state.student.mobile)}&select=progress`);
  if (fresh && fresh[0]?.progress?.flagged) {
    state.student = null;
    document.cookie = 'rtmnu_student=; max-age=0; path=/';
    localStorage.removeItem('rtmnu_student');
    updateAuthUI();
    $('#authError').textContent = 'Your account was flagged for an invalid name. Please enter your real Full Name.';
    openAuthModal();
    return;
  }
  await sbFetch(`students?mobile=eq.${encodeURIComponent(state.student.mobile)}`, {
    method: 'PATCH',
    body: JSON.stringify({ progress, last_active: new Date().toISOString() })
  });
}, 30000);

// Init
const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
if (!isLocalHost) {
  const adminNav = $('[data-view="admin"]');
  if (adminNav) adminNav.classList.add('hidden');
}
updateAuthUI();
fetchCourses();
const isLocalPreview = ['localhost', '127.0.0.1'].includes(window.location.hostname);
// Only prompt signup when student clicks a course/button (so Google AdSense crawler can read the full page)
if (!state.student && !isLocalPreview && !new URLSearchParams(window.location.search).get('cert')) {
  document.addEventListener('click', (e) => {
    if (state.student) return;
    if (e.target.closest('button, .course-card')) {
      openAuthModal();
    }
  });
}
const certParam = new URLSearchParams(window.location.search).get('cert');
if (certParam) {
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(certParam))));
    showView('playerView');
    $('#playerSidebar').style.display = 'none';
    renderCertificate({ code: d.code, title: d.title, semester: d.semester }, { title: d.unit }, d.score, d.date, { name: d.name, college: d.college });
  } catch {}
}
if (window.location.pathname === '/admin' && isLocalHost) {
  showView('adminView');
  loadStudents();
}
