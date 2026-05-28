/*
  ════════════════════════════════════════
  MÒYÙN TATTOO STUDIO — LANDING ENGINE
  THREE.JS WebGL & GSAP ADVANCED ANIMATIONS
  ════════════════════════════════════════
*/

// Register GSAP plugins safely
if (typeof gsap !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, TextPlugin);
}

// Master Artists Profiles Database
const ARTIST_DB = {
  kenji: {
    name: "Kenji Mori",
    speciality: "Classic Japanese Irezumi",
    desc: "Kenji Mori has spent over twelve years perfecting the sweeping contours of traditional Japanese body suit compositions. Utilizing bold linework and rich pigments, he illustrates complex cultural motifs—dragons, tigers, and blooming peonies—that integrate seamlessly with the body's natural curvature.",
    exp: "12 Years Mastery",
    sig: "Every piece tells a complete, lifelong narrative.",
    photo: "artist_kenji.png"
  },
  aiko: {
    name: "Aiko Sato",
    speciality: "Fine Line Japanese Botanicals",
    desc: "Aiko Sato brings the delicate elegance of ink-wash brush paintings directly to living skin. Her focus revolves around airy, minimalist interpretations of cherry blossoms, wisteria, and bamboo nodes. By treating negative space as a fundamental design element, her pieces float gracefully like shadows.",
    exp: "7 Years Mastery",
    sig: "Negative space is an essential part of the design.",
    photo: "artist_aiko.png"
  },
  ryu: {
    name: "Ryu Nakamura",
    speciality: "Full Sleeve & Back Piece Narratives",
    desc: "Ryu Nakamura is a visual narrator, weaving grand mythological scenes and regional folklore across expansive skin canvases. Combining traditional Japanese shapes with painterly, textured grey washes and selective color spikes, he designs cohesive sleeves that wrap the skin like heavy silk garments.",
    exp: "10 Years Mastery",
    sig: "Designs that wrap the body like a heavy silk garment.",
    photo: "artist_ryu.png"
  },
  mei: {
    name: "Mei Tanaka",
    speciality: "Asian Fusion & Cultural Motifs",
    desc: "Mei Tanaka represents the vibrant cultural crossroads of Southeast Asia. Her designs uniquely weave classical Japanese irezumi geometry with delicate Malaysian batik flows and Chinese watercolor brushwork. Mei collaborates closely with each guest to construct pieces that represent personal heritage.",
    exp: "6 Years Mastery",
    sig: "No two designs are ever alike. Culturally bespoke.",
    photo: "artist_mei.png"
  }
};

// Touch gestures tracking variables for Swipe-Down Close
let touchStartY = 0;
let touchMoveY = 0;

window.addEventListener('DOMContentLoaded', () => {
  initHeroThreeJSScene();
  initGSAPScrollTriggerTimeline();
  initTouchGestures();
});

// ════════════════════════════════════════
// 1. THREE.JS KOI POINT CLOUD SIMULATION
// ════════════════════════════════════════
let scene, camera, renderer, koiPoints;
let basePositions = []; // Store mathematical base positions of the koi shape
let particleCount = 10000;

function initHeroThreeJSScene() {
  const canvas = document.getElementById('koi-canvas');
  if (!canvas) return;

  // Scene setup
  scene = new THREE.Scene();
  
  camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 25;

  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Construct mathematical Koi fish point geometries
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const colorGold = new THREE.Color("#C9A84C");
  const colorWhite = new THREE.Color("#FAF6F0");

  for (let i = 0; i < particleCount; i++) {
    // Generate koi profile using stretched parametric ellipsoidal math
    // Fish swims along x-axis (x from -10 to +10)
    const t = (i / particleCount) * 2 - 1; // range -1 to +1
    const x = t * 12; // stretch length
    
    // Body envelope: thicker in front (x = -4), tapering toward head (x = 8) and tail (x = -12)
    const factor = Math.max(0, 1 - Math.pow((x + 2) / 10, 2));
    const radius = Math.sqrt(factor) * 2.2;
    
    // Circular distribute around x axis
    const angle = Math.random() * Math.PI * 2;
    let y = Math.sin(angle) * radius;
    let z = Math.cos(angle) * radius;

    // Distribute fins
    if (i % 8 === 0) {
      // 1. Pectoral Fins: splay outward at x = 0
      const finSide = Math.random() > 0.5 ? 1 : -1;
      const finT = Math.random();
      y = Math.sin(angle) * radius * 0.4 + (Math.random() - 0.5) * 0.2;
      z = (radius + finT * 5.5) * finSide;
    } else if (i % 12 === 0) {
      // 2. Flowing Caudal Fin (Tail splay): behind body (x < -9)
      if (x < -8) {
        const tailT = Math.random();
        y = (Math.random() - 0.5) * (x + 8) * 1.8;
        z = (Math.random() - 0.5) * (x + 8) * 1.2;
      }
    }

    // Save positions
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    // Store starting coordinates for disperse trigger animations
    basePositions.push({ x, y, z });

    // Mix color weights per point
    const mixColor = Math.random() > 0.45 ? colorWhite : colorGold;
    colors[i * 3] = mixColor.r;
    colors[i * 3 + 1] = mixColor.g;
    colors[i * 3 + 2] = mixColor.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  // Custom Point Material
  const material = new THREE.PointsMaterial({
    size: 0.28,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true
  });

  koiPoints = new THREE.Points(geometry, material);
  scene.add(koiPoints);

  // Setup loop
  animateThreeJSKoi();

  // Handle Resize
  window.addEventListener('resize', onThreeJSResize);

  // Mouse Parallax movement
  document.addEventListener('mousemove', onHeroMouseMovementParallax);
}

function animateThreeJSKoi() {
  requestAnimationFrame(animateThreeJSKoi);

  const time = Date.now() * 0.0018;
  const positions = koiPoints.geometry.attributes.position.array;

  // Swims in slow undulating sine waves - tail swings more than head!
  for (let i = 0; i < particleCount; i++) {
    const x = positions[i * 3];
    const base = basePositions[i];

    // Parametric offsets based on position along x-axis
    // More wave amplitude at negative x (tail) compared to positive x (head)
    const waveT = Math.max(0, (6 - x) / 16);
    const waveOffset = Math.sin(time * 1.2 + x * 0.38) * 0.72 * waveT;

    positions[i * 3 + 1] = base.y + waveOffset; // undulate y
    positions[i * 3 + 2] = base.z + Math.cos(time * 0.8 + x * 0.2) * 0.25 * waveT; // drift z
  }

  koiPoints.geometry.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
}

function onHeroMouseMovementParallax(e) {
  // Rotate camera slightly on mouse moving
  const x = (e.clientX / window.innerWidth - 0.5) * 0.22;
  const y = (e.clientY / window.innerHeight - 0.5) * 0.22;
  
  if (typeof gsap !== 'undefined') {
    gsap.to(camera.rotation, {
      x: -y,
      y: x,
      duration: 1.2,
      ease: "power2.out"
    });
  }
}

function onThreeJSResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

// ════════════════════════════════════════
// 2. SCROLL TRIGGER ANIMATION ENGINE (GSAP)
// ════════════════════════════════════════
function initGSAPScrollTriggerTimeline() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  // A. Entrance Hero Reveals
  const tlEntrance = gsap.timeline();
  tlEntrance.to(".brand-logo-img", {
    opacity: 1,
    scale: 1,
    duration: 1.2,
    ease: "power3.out"
  }).to("#hero-tagline-text", {
    duration: 1.5,
    text: "Where ancient ink meets living skin.",
    ease: "power2.out"
  }, "-=0.4").to(".hero-cta-group", {
    opacity: 1,
    y: 0,
    duration: 0.8,
    ease: "power2.out"
  }, "-=0.8");

  // B. Disperse Koi fish particles on scroll
  gsap.to(koiPoints.position, {
    z: -35,
    y: 5,
    opacity: 0,
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: 1.5
    }
  });

  // C. Line by line text slide up inside Story
  gsap.from(".story-line", {
    y: 40,
    opacity: 0,
    duration: 0.8,
    stagger: 0.15,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".studio-story",
      start: "top 75%"
    }
  });

  // D. Drawing of SVG brush strokes
  gsap.to(".brush-path-drawing", {
    strokeDashoffset: 0,
    duration: 2.2,
    ease: "power2.inOut",
    scrollTrigger: {
      trigger: ".story-visual-panel",
      start: "top 80%"
    }
  });

  // E. Dynamic stats number tick counters
  const statNumbers = document.querySelectorAll('.stat-number');
  statNumbers.forEach(num => {
    const target = parseInt(num.getAttribute('data-target'));
    
    gsap.from(num, {
      innerText: 0,
      duration: 2,
      snap: { innerText: 1 },
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".stats-grid",
        start: "top 85%"
      },
      onUpdate: function () {
        const val = Math.floor(num.innerText);
        if (target === 8 || target === 500) {
          num.innerText = val + "+";
        } else {
          num.innerText = val;
        }
      }
    });
  });

  // F. Horizontal Art Pinning Gallery
  if (window.innerWidth > 768) {
    gsap.to(".gallery-track", {
      xPercent: -75,
      ease: "none",
      scrollTrigger: {
        trigger: ".gallery-section",
        pin: true,
        scrub: 1,
        start: "top top",
        end: "+=1500"
      }
    });
  }

  // G. Parallax blend backgrounds inside headings
  gsap.to("#blend-art-title", {
    backgroundPosition: "50% 100%",
    ease: "none",
    scrollTrigger: {
      trigger: ".gallery-section",
      start: "top bottom",
      end: "bottom top",
      scrub: true
    }
  });

  gsap.to("#blend-artists-title", {
    backgroundPosition: "50% 100%",
    ease: "none",
    scrollTrigger: {
      trigger: ".artists-section",
      start: "top bottom",
      end: "bottom top",
      scrub: true
    }
  });

  gsap.to("#blend-ritual-title", {
    backgroundPosition: "50% 100%",
    ease: "none",
    scrollTrigger: {
      trigger: ".ritual-section",
      start: "top bottom",
      end: "bottom top",
      scrub: true
    }
  });

  gsap.to("#blend-cta-title", {
    backgroundPosition: "50% 100%",
    ease: "none",
    scrollTrigger: {
      trigger: ".cta-section",
      start: "top bottom",
      end: "bottom top",
      scrub: true
    }
  });

  // H. Ritual Steps SVG icon paths draw in
  gsap.to(".brush-stroke-vector", {
    strokeDashoffset: 0,
    duration: 1.5,
    ease: "power2.inOut",
    stagger: 0.3,
    scrollTrigger: {
      trigger: ".ritual-steps-grid",
      start: "top 75%"
    }
  });

  // I. Ritual steps stagger slide-up
  gsap.from(".ritual-step", {
    y: 50,
    opacity: 0,
    duration: 0.8,
    stagger: 0.2,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".ritual-steps-grid",
      start: "top 75%"
    }
  });

  // J. Vermillion Red Bleed-in CTA wash
  gsap.to(".cta-wash", {
    clipPath: "inset(0 0% 0 0)",
    duration: 1.5,
    ease: "power3.inOut",
    scrollTrigger: {
      trigger: ".cta-section",
      start: "top 60%"
    }
  });
}

// ════════════════════════════════════════
// 3. EXPANDABLE ARTISTS BOTTOM DRAWER
// ════════════════════════════════════════
function openArtistProfile(artistId) {
  const data = ARTIST_DB[artistId];
  if (!data) return;

  const overlay = document.getElementById('artist-drawer-overlay');
  const drawer = overlay.querySelector('.artist-profile-drawer');

  // Set drawer fields dynamically
  document.getElementById('drawer-artist-photo').style.backgroundImage = `url('${data.photo}')`;
  document.getElementById('drawer-artist-speciality').innerText = data.speciality;
  document.getElementById('drawer-artist-name').innerText = data.name;
  document.getElementById('drawer-artist-desc').innerText = data.desc;
  document.getElementById('drawer-artist-exp').innerText = data.exp;
  document.getElementById('drawer-artist-sig').innerText = data.sig;

  // Bind specific artist pre-selection inside booking page link URL
  const bookingBtn = document.getElementById('drawer-booking-link');
  if (bookingBtn) {
    bookingBtn.href = `booking.html?artist=${encodeURIComponent(data.name)}`;
  }

  // Animate drawer entrance
  overlay.style.display = 'flex';
  
  gsap.set(drawer, { y: "100%" });
  gsap.to(overlay, { background: "rgba(0, 0, 0, 0.7)", duration: 0.3 });
  gsap.to(drawer, {
    y: "0%",
    duration: 0.5,
    ease: "power3.out"
  });

  // Freeze main scroll
  document.body.style.overflow = 'hidden';
}

function closeArtistProfile() {
  const overlay = document.getElementById('artist-drawer-overlay');
  const drawer = overlay.querySelector('.artist-profile-drawer');

  gsap.to(drawer, {
    y: "100%",
    duration: 0.4,
    ease: "power3.in",
    onComplete: () => {
      overlay.style.display = 'none';
      document.body.style.overflow = '';
    }
  });
  
  gsap.to(overlay, { background: "rgba(0, 0, 0, 0.0)", duration: 0.4 });
}

// ════════════════════════════════════════
// 4. TOUCH SWIPE GESTURES FOR MOBILE CLOSE
// ════════════════════════════════════════
function initTouchGestures() {
  const drawer = document.querySelector('.artist-profile-drawer');
  if (!drawer) return;

  drawer.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  drawer.addEventListener('touchmove', (e) => {
    touchMoveY = e.touches[0].clientY;
    const diff = touchMoveY - touchStartY;
    
    // Only slide down on swipe-down direction
    if (diff > 0) {
      gsap.set(drawer, { y: diff });
    }
  }, { passive: true });

  drawer.addEventListener('touchend', (e) => {
    const diff = touchMoveY - touchStartY;
    
    if (diff > 120) {
      // Threshold passed: close the profile!
      closeArtistProfile();
    } else {
      // Return back to standard snap open
      gsap.to(drawer, { y: 0, duration: 0.3, ease: "power2.out" });
    }
    
    // Clear offsets
    touchStartY = 0;
    touchMoveY = 0;
  });
}

// ════════════════════════════════════════
// 5. ADMINISTRATIVE PASSCODE GATE CONTROLLER
// ════════════════════════════════════════
let enteredPasscode = "";

function openAdminGate(e) {
  if (e) e.preventDefault();
  const overlay = document.getElementById('passcode-gate-overlay');
  if (!overlay) return;
  
  enteredPasscode = "";
  updatePasscodeDots();
  document.getElementById('passcode-error-msg').classList.remove('visible');
  
  overlay.style.display = 'flex';
  
  // Fade overlay backdrop
  gsap.fromTo(overlay, { background: "rgba(0, 0, 0, 0)" }, { background: "rgba(0, 0, 0, 0.85)", duration: 0.35 });
  // Elastic scale-in card
  gsap.fromTo(overlay.querySelector('.passcode-card'), { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.5)" });
  
  document.body.style.overflow = 'hidden';
}

function closeAdminGate() {
  const overlay = document.getElementById('passcode-gate-overlay');
  if (!overlay) return;
  
  gsap.to(overlay.querySelector('.passcode-card'), {
    scale: 0.8,
    opacity: 0,
    duration: 0.35,
    ease: "power2.in"
  });
  
  gsap.to(overlay, {
    background: "rgba(0, 0, 0, 0)",
    duration: 0.35,
    onComplete: () => {
      overlay.style.display = 'none';
      document.body.style.overflow = '';
    }
  });
}

function pressNum(val) {
  const errorMsg = document.getElementById('passcode-error-msg');
  errorMsg.classList.remove('visible');
  
  if (val === 'C') {
    enteredPasscode = "";
    updatePasscodeDots();
    return;
  }
  
  if (val === 'E') {
    checkPasscode();
    return;
  }
  
  if (enteredPasscode.length < 4) {
    enteredPasscode += val.toString();
    updatePasscodeDots();
    
    // Auto-check once 4 digits are typed
    if (enteredPasscode.length === 4) {
      setTimeout(checkPasscode, 200);
    }
  }
}

function updatePasscodeDots() {
  const dots = document.querySelectorAll('.passcode-dot');
  dots.forEach((dot, idx) => {
    dot.className = 'passcode-dot'; // Reset classes
    if (idx < enteredPasscode.length) {
      dot.classList.add('active');
    }
  });
}

function checkPasscode() {
  const card = document.querySelector('.passcode-card');
  const dots = document.querySelectorAll('.passcode-dot');
  const errorMsg = document.getElementById('passcode-error-msg');
  
  if (enteredPasscode === "6466") {
    // Verified passcode!
    // premium success seal flash and scale-out redirect
    gsap.to('.passcode-seal', { scale: 1.25, background: "#25D366", duration: 0.25, yoyo: true, repeat: 1 });
    gsap.to(card, {
      scale: 0.9,
      opacity: 0,
      duration: 0.5,
      delay: 0.3,
      ease: "power2.in",
      onComplete: () => {
        window.location.href = "admin.html?pass=6466";
      }
    });
  } else {
    // Incorrect passcode!
    // Red flash dots and shake card
    dots.forEach(dot => dot.classList.add('error'));
    errorMsg.classList.add('visible');
    
    gsap.fromTo(card, { x: -8 }, {
      x: 8,
      duration: 0.05,
      repeat: 5,
      yoyo: true,
      ease: "power2.inOut",
      onComplete: () => {
        gsap.set(card, { x: 0 });
        enteredPasscode = "";
        updatePasscodeDots();
      }
    });
  }
}
