/* ===== PLASMA WEBGL BACKGROUND ===== */
(function() {
  const container = document.getElementById('force-field-bg');
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  container.appendChild(canvas);

  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false });
  if (!gl) return;

  // Config
  const COLOR = [1.0, 0.42, 0.21]; // orange-ish plasma
  const SPEED = 0.4;
  const SCALE = 1.0;
  const OPACITY = 0.95;

  const mouse = { x: 0, y: 0 };
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('touchmove', e => { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; }, { passive: true });

  const vert = `#version 300 es
  precision highp float;
  in vec2 position;
  in vec2 uv;
  out vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }`;

  const frag = `#version 300 es
  precision highp float;
  uniform vec2 iResolution;
  uniform float iTime;
  uniform vec3 uCustomColor;
  uniform float uSpeed;
  uniform float uScale;
  uniform float uOpacity;
  uniform vec2 uMouse;
  out vec4 fragColor;

  void mainImage(out vec4 o, vec2 C) {
    vec2 center = iResolution.xy * 0.5;
    C = (C - center) / uScale + center;
    vec2 mouseOffset = (uMouse - center) * 0.0002;
    C += mouseOffset * length(C - center);
    float i, d, z, T = iTime * uSpeed;
    vec3 O, p, S;
    for (vec2 r = iResolution.xy, Q; ++i < 60.; O += o.w/d*o.xyz) {
      p = z*normalize(vec3(C-.5*r,r.y));
      p.z -= 4.;
      S = p;
      d = p.y - T;
      p.x += .4*(1.+p.y)*sin(d + p.x*0.1)*cos(.34*d + p.x*0.05);
      Q = p.xz *= mat2(cos(p.y+vec4(0,11,33,0)-T));
      z += d = abs(sqrt(length(Q*Q)) - .25*(5.+S.y))/3.+8e-4;
      o = 1.+sin(S.y+p.z*.5+S.z-length(S-p)+vec4(2,1,0,8));
    }
    o.xyz = tanh(O/1e4);
  }

  void main() {
    vec4 o = vec4(0.0);
    mainImage(o, gl_FragCoord.xy);
    vec3 rgb = clamp(o.rgb, 0.0, 1.0);
    float intensity = (rgb.r + rgb.g + rgb.b) / 3.0;
    vec3 finalColor = mix(rgb, intensity * uCustomColor, 0.6);
    fragColor = vec4(finalColor, length(rgb) * uOpacity);
  }`;

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vert));
  gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(program);
  gl.useProgram(program);

  // Full screen triangle
  const verts = new Float32Array([-1,-1, 3,-1, -1,3]);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(program, 'iTime');
  const uRes = gl.getUniformLocation(program, 'iResolution');
  const uColor = gl.getUniformLocation(program, 'uCustomColor');
  const uSpeed = gl.getUniformLocation(program, 'uSpeed');
  const uScale = gl.getUniformLocation(program, 'uScale');
  const uOpacity = gl.getUniformLocation(program, 'uOpacity');
  const uMouse = gl.getUniformLocation(program, 'uMouse');

  gl.uniform3fv(uColor, COLOR);
  gl.uniform1f(uSpeed, SPEED);
  gl.uniform1f(uScale, SCALE);
  gl.uniform1f(uOpacity, OPACITY);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(container.clientWidth * dpr);
    canvas.height = Math.floor(container.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener('resize', resize);

  const t0 = performance.now();
  function loop(t) {
    gl.uniform1f(uTime, (t - t0) * 0.001);
    gl.uniform2f(uMouse, mouse.x, canvas.height - mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ===== MOBILE MENU ===== */
function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

/* ===== SCROLL REVEAL ===== */
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');

      // Animate skill bars when visible
      const fills = entry.target.querySelectorAll('.skill-fill');
      fills.forEach(fill => {
        const targetWidth = fill.dataset.width;
        if (targetWidth) {
          setTimeout(() => { fill.style.width = targetWidth; }, 200);
        }
      });

    } else {
      // Remove class so animation replays every time
      entry.target.classList.remove('visible');

      // Reset skill bars too
      const fills = entry.target.querySelectorAll('.skill-fill');
      fills.forEach(fill => { fill.style.width = '0%'; });
    }
  });
}, { threshold: 0.12 });

revealElements.forEach(el => revealObserver.observe(el));

/* ===== SMOOTH SCROLL ===== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ===== CONTACT FORM ===== */
function sendMessage(e) {
  e.preventDefault();
  const name = document.getElementById('senderName').value;
  const email = document.getElementById('senderEmail').value;
  const msg = document.getElementById('message').value;
  const status = document.getElementById('formStatus');

  const mailtoLink = `mailto:bpartho265@gmail.com?subject=Portfolio Contact from ${encodeURIComponent(name)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${msg}`)}`;
  window.location.href = mailtoLink;

  status.textContent = '✓ Opening your email app...';
  setTimeout(() => { status.textContent = ''; e.target.reset(); }, 3000);
}