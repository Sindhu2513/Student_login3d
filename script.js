/*************************
 * Form UI, Validation & Backend calls
 *************************/

/* Helpers: DOM references */
const card = document.getElementById('card');

const registerForm = document.getElementById('registerForm');
const regName = document.getElementById('regName');
const regRoll = document.getElementById('regRoll');
const regEmail = document.getElementById('regEmail');
const regDept = document.getElementById('regDept');
const regPass = document.getElementById('regPass');
const regCPass = document.getElementById('regCPass');
const registerMessage = document.getElementById('registerMessage');
const gotoLogin = document.getElementById('gotoLogin');

const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('loginEmail');
const loginPass = document.getElementById('loginPass');
const loginMessage = document.getElementById('loginMessage');
const gotoRegister = document.getElementById('gotoRegister');

/* Flip handlers */
gotoLogin.addEventListener('click', () => {
  card.classList.add('flipped');
  // clear messages
  registerMessage.textContent = '';
  clearFormVisual(registerForm);
});
gotoRegister.addEventListener('click', () => {
  card.classList.remove('flipped');
  loginMessage.textContent = '';
  clearFormVisual(loginForm);
});

/* Validation helpers */
function setError(input, message) {
  input.classList.remove('success');
  input.classList.add('error');
  const small = input.parentElement.querySelector('small');
  if (small) small.innerText = message;
}
function setSuccess(input) {
  input.classList.remove('error');
  input.classList.add('success');
  const small = input.parentElement.querySelector('small');
  if (small) small.innerText = '';
}
function clearFormVisual(form) {
  const inputs = form.querySelectorAll('input, select');
  inputs.forEach(i => {
    i.classList.remove('error','success');
    const small = i.parentElement.querySelector('small');
    if (small) small.innerText = '';
  });
}

/* Real-time validation handlers for register */
regName.addEventListener('input', () => {
  if (regName.value.trim() === '') setError(regName, 'Name is required');
  else setSuccess(regName);
});
regRoll.addEventListener('input', () => {
  if (!/^[0-9A-Za-z\-]+$/.test(regRoll.value.trim())) setError(regRoll, 'Invalid roll (alphanum allowed)');
  else setSuccess(regRoll);
});
regEmail.addEventListener('input', () => {
  const ok = /^\S+@\S+\.\S+$/.test(regEmail.value.trim());
  if (!ok) setError(regEmail, 'Invalid email');
  else setSuccess(regEmail);
});
regDept.addEventListener('change', () => {
  if (regDept.value === '') setError(regDept, 'Select department');
  else setSuccess(regDept);
});
regPass.addEventListener('input', () => {
  const v = regPass.value;
  const enough = v.length >= 6;
  const hasNum = /\d/.test(v);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(v);
  if (!enough || !hasNum || !hasSpecial) setError(regPass, '6+ chars, include number & special');
  else setSuccess(regPass);
});
regCPass.addEventListener('input', () => {
  if (regCPass.value !== regPass.value) setError(regCPass, 'Passwords do not match');
  else setSuccess(regCPass);
});

/* Real-time validation for login */
loginEmail.addEventListener('input', () => {
  if (!/^\S+@\S+\.\S+$/.test(loginEmail.value.trim())) setError(loginEmail, 'Invalid email');
  else setSuccess(loginEmail);
});
loginPass.addEventListener('input', () => {
  if (loginPass.value.length < 6) setError(loginPass, 'Password too short');
  else setSuccess(loginPass);
});

/* Helper: collect validation state for register */
function validateRegisterForm() {
  let ok = true;
  if (regName.value.trim() === '') { setError(regName, 'Name is required'); ok = false; }
  if (!/^[0-9A-Za-z\-]+$/.test(regRoll.value.trim())) { setError(regRoll, 'Invalid roll (alphanum allowed)'); ok = false; }
  if (!/^\S+@\S+\.\S+$/.test(regEmail.value.trim())) { setError(regEmail, 'Invalid email'); ok = false; }
  if (regDept.value === '') { setError(regDept, 'Select department'); ok = false; }
  const v = regPass.value;
  if (!(v.length >= 6 && /\d/.test(v) && /[!@#$%^&*(),.?":{}|<>]/.test(v))) { setError(regPass, '6+ chars, include number & special'); ok = false; }
  if (regCPass.value !== regPass.value) { setError(regCPass, 'Passwords do not match'); ok = false; }
  return ok;
}

/* Helper: validate login */
function validateLoginForm() {
  let ok = true;
  if (!/^\S+@\S+\.\S+$/.test(loginEmail.value.trim())) { setError(loginEmail, 'Invalid email'); ok = false; }
  if (loginPass.value.length < 6) { setError(loginPass, 'Password too short'); ok = false; }
  return ok;
}

/* ========== SUBMIT HANDLERS (call backend) ========== */
const API_BASE = 'http://localhost:5000/api'; // change if different

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  registerMessage.textContent = '';
  registerMessage.style.color = '';

  if (!validateRegisterForm()) {
    registerMessage.textContent = 'Please fix the errors above.';
    registerMessage.style.color = '#ff7b7b';
    return;
  }

  // Prepare payload
  const payload = {
    rollNo: regRoll.value.trim(),
    name: regName.value.trim(),
    email: regEmail.value.trim(),
    department: regDept.value,
    password: regPass.value
  };

  registerMessage.textContent = 'Submitting...';
  registerMessage.style.color = '#aee7c6';

  try {
    const res = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (res.ok) {
      registerMessage.textContent = data.message || 'Registered successfully!';
      registerMessage.style.color = '#86efac';
      registerForm.reset();
      clearFormVisual(registerForm);
      // auto flip to login after success
      setTimeout(()=>{ card.classList.add('flipped'); }, 900);
    } else {
      registerMessage.textContent = data.message || 'Registration failed';
      registerMessage.style.color = '#ff7b7b';
    }
  } catch (err) {
    registerMessage.textContent = 'Server error, please try later';
    registerMessage.style.color = '#ff7b7b';
  }
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginMessage.textContent = '';
  loginMessage.style.color = '';

  if (!validateLoginForm()) {
    loginMessage.textContent = 'Please fix the errors above.';
    loginMessage.style.color = '#ff7b7b';
    return;
  }

  const payload = { email: loginEmail.value.trim(), password: loginPass.value };

  loginMessage.textContent = 'Checking...';
  loginMessage.style.color = '#aee7c6';

  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (res.ok) {
      loginMessage.textContent = data.message || 'Login successful!';
      loginMessage.style.color = '#86efac';
      loginForm.reset();
      clearFormVisual(loginForm);
      // TODO: redirect to dashboard, e.g. window.location = '/dashboard.html'
    } else {
      loginMessage.textContent = data.message || 'Invalid credentials';
      loginMessage.style.color = '#ff7b7b';
    }
  } catch (err) {
    loginMessage.textContent = 'Server error, please try later';
    loginMessage.style.color = '#ff7b7b';
  }
});

/****************************************
 * THREE.JS Animated Wave Background
 ****************************************/
const canvas = document.getElementById('bgCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 12, 28);

// subtle lights
const ambient = new THREE.AmbientLight(0x88baff, 0.25);
scene.add(ambient);
const directional = new THREE.DirectionalLight(0x6c63ff, 0.2);
directional.position.set(5, 10, 7);
scene.add(directional);

// particle points
const STAR_COUNT = 1600;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(STAR_COUNT * 3);
for (let i = 0; i < STAR_COUNT; i++) {
  const r = 36 * Math.cbrt(Math.random());
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  starPos[i * 3 + 2] = r * Math.cos(phi);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ size: 0.06, transparent: true, opacity: 0.9, depthWrite: false });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// wavy wireframe plane
const GRID_SIZE = 80;
const GRID_SEG = 80;
const gridGeo = new THREE.PlaneGeometry(GRID_SIZE, GRID_SIZE, GRID_SEG, GRID_SEG);
const gridMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true, transparent: true, opacity: 0.12 });
const grid = new THREE.Mesh(gridGeo, gridMat);
grid.rotation.x = -Math.PI / 2.6;
grid.position.y = -8;
scene.add(grid);

const basePos = grid.geometry.attributes.position.array.slice();
const clock = new THREE.Clock();

function animateScene() {
  const t = clock.getElapsedTime();
  stars.rotation.y = t * 0.04;
  stars.rotation.x = Math.sin(t * 0.25) * 0.04;

  // wavy displacement
  const posAttr = grid.geometry.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const ix = i * 3;
    const x = basePos[ix + 0];
    const y = basePos[ix + 1];
    const wave = Math.sin((x + t * 3) * 0.18) + Math.cos((y + t * 2.4) * 0.22);
    posAttr.array[ix + 2] = wave * 0.8;
  }
  posAttr.needsUpdate = true;

  renderer.render(scene, camera);
  requestAnimationFrame(animateScene);
}
animateScene();

// responsive
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});
