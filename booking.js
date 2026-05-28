/*
  ════════════════════════════════════════
  MÒYÙN TATTOO STUDIO — BOOKING CONTROLLER
  STATE MANAGEMENT & EXPERIENTIAL TRANSITIONS
  ════════════════════════════════════════
*/

// Google Apps Script Web App URL (Linked to live Spreadsheet)
const GAS_URL = 'YOUR_APPS_SCRIPT_URL_HERE'; // Client replaces with live URL

// Complete Services Menu Database
const SERVICES_MENU = [
  // Category 1: Consultation
  { id: 'c1', name: 'Design Consultation', cat: 'consultation', duration: '45 min', price: 0, priceText: 'Free' },
  { id: 'c2', name: 'Custom Design Session (with sketches)', cat: 'consultation', duration: '90 min', price: 150, priceText: 'MYR 150' },
  
  // Category 2: Flash Tattoo (Pre-designed, ready to ink)
  { id: 'f1', name: 'Flash — Micro (coin-size)', cat: 'flash', duration: '30 min', price: 180, priceText: 'MYR 180' },
  { id: 'f2', name: 'Flash — Small (palm-size)', cat: 'flash', duration: '1 hr', price: 350, priceText: 'MYR 350' },
  { id: 'f3', name: 'Flash — Medium', cat: 'flash', duration: '2 hr', price: 600, priceText: 'MYR 600' },
  
  // Category 3: Custom Tattoo
  { id: 't1', name: 'Custom — Small', cat: 'custom', duration: '1.5 hr', price: 450, priceText: 'MYR 450' },
  { id: 't2', name: 'Custom — Medium', cat: 'custom', duration: '3 hr', price: 900, priceText: 'MYR 900' },
  { id: 't3', name: 'Custom — Large', cat: 'custom', duration: '5 hr', price: 1500, priceText: 'from MYR 1,500' },
  { id: 't4', name: 'Full Sleeve (multiple sessions)', cat: 'custom', duration: 'By session', price: 3000, priceText: 'from MYR 3,000' },
  { id: 't5', name: 'Back Piece (multiple sessions)', cat: 'custom', duration: 'By session', price: 4500, priceText: 'from MYR 4,500' },
  
  // Category 4: Restoration
  { id: 'r1', name: 'Touch Up / Rework', cat: 'restoration', duration: '1 hr', price: 200, priceText: 'MYR 200' },
  { id: 'r2', name: 'Cover Up Consultation', cat: 'restoration', duration: '45 min', price: 100, priceText: 'MYR 100' },
  { id: 'r3', name: 'Cover Up Execution', cat: 'restoration', duration: '3–5 hr', price: 800, priceText: 'from MYR 800' }
];

// Profile descriptions for detailed details drawers
const BIO_DATA = {
  kenji: { name: "Kenji Mori", speciality: "Classic Japanese Irezumi", desc: "Kenji Mori specializes in bold traditional Japanese body suits, incorporating dragons, koi, tigers, and peonies with deep, saturated colors.", exp: "12 Years Mastery", sig: "Every piece tells a complete, lifelong narrative.", photo: "artist_kenji.png" },
  aiko: { name: "Aiko Sato", speciality: "Fine Line Japanese Botanicals", desc: "Aiko Sato designs delicate cherry blossoms, wisteria, and bamboo nodes using airy, light brushwork that complements the skin.", exp: "7 Years Mastery", sig: "Negative space is an essential part of the design.", photo: "artist_aiko.png" },
  ryu: { name: "Ryu Nakamura", speciality: "Full Sleeve & Back Piece Narratives", desc: "Ryu Nakamura weaves deep Japanese folklore and mythological battles across extensive sleeves and backs with painterly grey washes.", exp: "10 Years Mastery", sig: "Designs that wrap the body like a heavy silk garment.", photo: "artist_ryu.png" },
  mei: { name: "Mei Tanaka", speciality: "Asian Fusion & Cultural Motifs", desc: "Mei Tanaka synthesizes classical Japanese Irezumi outlines with delicate Malay batik flows and traditional Chinese ink brush textures.", exp: "6 Years Mastery", sig: "No two designs are ever alike. Culturally bespoke.", photo: "artist_mei.png" }
};

// Wizard State Manager
const bookingState = {
  activeStep: 1,
  selectedService: null,
  selectedArtist: 'Any Artist',
  selectedDate: null,
  selectedTime: null,
  totalPrice: 0
};

// Calendar date state tracking
let currentCalendarYear = new Date().getFullYear();
let currentCalendarMonth = new Date().getMonth(); // 0-indexed

window.addEventListener('DOMContentLoaded', () => {
  renderServicesStepGrid('all');
  initWizardCalendar();
  checkForPreselectedArtist();
});

// ════════════════════════════════════════
// 1. STEP 1: SERVICE MENU FILTERING & RENDERING
// ════════════════════════════════════════
function renderServicesStepGrid(category) {
  const container = document.getElementById('services-cards-wrapper');
  if (!container) return;

  container.innerHTML = '';

  const filtered = category === 'all' 
    ? SERVICES_MENU 
    : SERVICES_MENU.filter(s => s.cat === category);

  filtered.forEach(s => {
    const card = document.createElement('div');
    card.className = 'service-card glassmorphic';
    if (bookingState.selectedService && bookingState.selectedService.id === s.id) {
      card.classList.add('selected');
    }
    
    card.onclick = () => selectServiceItem(s, card);

    card.innerHTML = `
      <div class="service-details">
        <h3>${s.name}</h3>
        <div class="service-meta-row">
          <span><i class="fa-regular fa-clock"></i> ${s.duration}</span>
          <span class="dot">·</span>
          <span class="service-price">${s.priceText}</span>
        </div>
      </div>
      <div class="btn-add-service">
        <i class="fa-solid fa-plus"></i>
      </div>
    `;

    container.appendChild(card);
  });
}

function filterServices(category) {
  // Toggle tab button states
  const tabs = document.querySelectorAll('.category-tabs .tab-btn');
  tabs.forEach(t => {
    if (t.innerText.toLowerCase() === category.toLowerCase()) {
      t.classList.add('active');
    } else {
      t.classList.remove('active');
    }
  });

  // Render cards with smooth slide transition
  gsap.fromTo("#services-cards-wrapper", 
    { opacity: 0, y: 15 },
    { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", onStart: () => renderServicesStepGrid(category) }
  );
}

function selectServiceItem(service, cardNode) {
  // Toggle selection
  const isSelected = cardNode.classList.contains('selected');
  
  // Clear previous selected nodes
  const allCards = document.querySelectorAll('.service-card');
  allCards.forEach(c => c.classList.remove('selected'));

  if (!isSelected) {
    cardNode.classList.add('selected');
    bookingState.selectedService = service;
    bookingState.totalPrice = service.price;
    
    // Animate select checkmark spring inside tally
    gsap.fromTo(cardNode.querySelector('.btn-add-service'),
      { scale: 0.7 },
      { scale: 1, duration: 0.45, ease: "back.out(1.8)" }
    );
  } else {
    bookingState.selectedService = null;
    bookingState.totalPrice = 0;
  }

  updateStickyBottomBar();
}

function updateStickyBottomBar() {
  const tally = document.getElementById('bar-price-label');
  const tag = document.getElementById('bar-summary-tag');
  
  if (!tally || !tag) return;

  if (bookingState.selectedService) {
    tag.innerText = bookingState.selectedService.name;
    
    // Tally up smooth rolling ticker numbers
    gsap.to(tally, {
      innerText: bookingState.totalPrice,
      duration: 0.4,
      snap: { innerText: 1 },
      ease: "power2.out",
      onUpdate: () => {
        tally.innerText = `MYR ${Math.floor(tally.innerText)}`;
      }
    });
  } else {
    tag.innerText = 'Select Service';
    tally.innerText = 'MYR 0';
  }
}

// ════════════════════════════════════════
// 2. STEP 2: ARTIST SELECTOR & PROFILE POPUP
// ════════════════════════════════════════
function selectArtist(artistName, cardNode) {
  const cards = document.querySelectorAll('.artist-selection-card');
  cards.forEach(c => c.classList.remove('selected'));

  cardNode.classList.add('selected');
  bookingState.selectedArtist = artistName;

  // Stamp seal ink print animation
  const seal = cardNode.querySelector('.ink-stamp-seal');
  if (seal) {
    gsap.fromTo(seal,
      { scale: 2.2, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.45, ease: "power3.out" }
    );
  }
}

function openProfileDrawer(event, artistId) {
  if (event) event.stopPropagation(); // Avoid selecting card instantly on detail tap

  const data = BIO_DATA[artistId];
  if (!data) return;

  const overlay = document.getElementById('artist-drawer-overlay');
  const drawer = overlay.querySelector('.artist-profile-drawer');

  // Load properties
  document.getElementById('drawer-artist-photo').style.backgroundImage = `url('${data.photo}')`;
  document.getElementById('drawer-artist-speciality').innerText = data.speciality;
  document.getElementById('drawer-artist-name').innerText = data.name;
  document.getElementById('drawer-artist-desc').innerText = data.desc;
  document.getElementById('drawer-artist-exp').innerText = data.exp;
  document.getElementById('drawer-artist-sig').innerText = data.sig;

  // Slide drawer up
  overlay.style.display = 'flex';
  gsap.set(drawer, { y: "100%" });
  
  gsap.to(overlay, { background: "rgba(0, 0, 0, 0.7)", duration: 0.3 });
  gsap.to(drawer, {
    y: "0%",
    duration: 0.5,
    ease: "power3.out"
  });

  // Lock scrolling
  document.body.style.overflow = 'hidden';
}

function closeProfileDrawer() {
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

function checkForPreselectedArtist() {
  const urlParams = new URLSearchParams(window.location.search);
  const preSelectedName = urlParams.get('artist');
  if (!preSelectedName) return;

  // Scan artist cards to preselect automatically
  const cards = document.querySelectorAll('.artist-selection-card');
  cards.forEach(c => {
    const artistNameHeader = c.querySelector('h3').innerText.trim();
    if (artistNameHeader.toLowerCase() === preSelectedName.toLowerCase()) {
      selectArtist(artistNameHeader, c);
    }
  });
}

// ════════════════════════════════════════
// 3. STEP 3: PICK YOUR MOMENT CALENDAR & HOURS
// ════════════════════════════════════════
function initWizardCalendar() {
  const grid = document.getElementById('calendar-grid-cells');
  const label = document.getElementById('calendar-month-label');
  
  if (!grid || !label) return;

  grid.innerHTML = '';

  const monthsList = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  label.innerText = `${monthsList[currentCalendarMonth]} ${currentCalendarYear}`;

  // 1. Render Weekday Headings (S M T W T F S)
  const weekdays = ["S", "M", "T", "W", "T", "F", "S"];
  weekdays.forEach(w => {
    const headerCell = document.createElement('div');
    headerCell.className = 'cal-header-cell';
    headerCell.innerText = w;
    grid.appendChild(headerCell);
  });

  // Get month date factors
  const firstDayIndex = new Date(currentCalendarYear, currentCalendarMonth, 1).getDay();
  const totalDays = new Date(currentCalendarYear, currentCalendarMonth + 1, 0).getDate();
  const today = new Date();

  // 2. Render blank offset padding spaces
  for (let i = 0; i < firstDayIndex; i++) {
    const blank = document.createElement('div');
    grid.appendChild(blank);
  }

  // 3. Render Date Cells
  for (let d = 1; d <= totalDays; d++) {
    const cell = document.createElement('div');
    cell.className = 'cal-date-cell';
    cell.innerText = d;

    const cellDate = new Date(currentCalendarYear, currentCalendarMonth, d);
    const cellDateString = cellDate.toISOString().split('T')[0];

    // Determine past / unavailable states
    const isPast = cellDate < new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const isClosedMonday = cellDate.getDay() === 1; // Closed Monday

    if (isPast || isClosedMonday) {
      cell.classList.add('disabled');
      if (isPast) cell.classList.add('past');
    } else {
      // Available date
      cell.onclick = () => selectCalendarDate(cellDateString, cell);
      
      // Underline today
      const isToday = cellDate.toDateString() === today.toDateString();
      if (isToday) cell.classList.add('today');

      // Keep visual selection active if month changes back
      if (bookingState.selectedDate === cellDateString) {
        cell.classList.add('selected');
      }
    }

    grid.appendChild(cell);
  }
}

function changeMonth(direction) {
  currentCalendarMonth += direction;
  if (currentCalendarMonth > 11) {
    currentCalendarMonth = 0;
    currentCalendarYear++;
  } else if (currentCalendarMonth < 0) {
    currentCalendarMonth = 11;
    currentCalendarYear--;
  }

  // Reload calendar with GSAP fade transition
  gsap.fromTo("#calendar-grid-cells", 
    { opacity: 0 },
    { opacity: 1, duration: 0.3, onStart: () => initWizardCalendar() }
  );
}

function selectCalendarDate(dateString, cellNode) {
  // Clear previous selected cells
  const allCells = document.querySelectorAll('.cal-date-cell');
  allCells.forEach(c => c.classList.remove('selected'));

  cellNode.classList.add('selected');
  bookingState.selectedDate = dateString;

  // Gold circle select fill animation
  gsap.fromTo(cellNode,
    { clipPath: "circle(0% at 50% 50%)" },
    { clipPath: "circle(50% at 50% 50%)", duration: 0.35, ease: "power2.out" }
  );

  // Reveal time slots below with a staggered stagger fade-in
  const timeContainer = document.getElementById('time-slots-wrapper');
  const pillsWrapper = document.getElementById('slots-pills-wrapper');
  
  if (timeContainer && pillsWrapper) {
    pillsWrapper.innerHTML = '';
    
    // Standard studio slot hour list
    const hours = ["11:00 AM", "12:00 PM", "1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM", "7:00 PM"];
    
    hours.forEach(h => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'slot-pill';
      pill.innerText = h;
      
      if (bookingState.selectedTime === h) {
        pill.classList.add('selected');
      }

      pill.onclick = () => {
        // Toggle selected slot
        const allPills = document.querySelectorAll('.slot-pill');
        allPills.forEach(p => p.classList.remove('selected'));
        pill.classList.add('selected');
        bookingState.selectedTime = h;
      };

      pillsWrapper.appendChild(pill);
    });

    timeContainer.style.display = 'block';

    // GSAP Stagger Slot Reveal
    gsap.fromTo(".slot-pill",
      { opacity: 0, y: 15 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: "power2.out" }
    );
  }
}

// ════════════════════════════════════════
// 4. STEP NAVIGATION ENGINE & SLIDER FADES
// ════════════════════════════════════════
function navigateWizardSteps(direction) {
  const currentStepNum = bookingState.activeStep;
  const nextStepNum = currentStepNum + direction;

  // step-by-step validation checks before continuing
  if (direction === 1) {
    if (currentStepNum === 1 && !bookingState.selectedService) {
      alert("Please select a service before proceeding.");
      return;
    }
    if (currentStepNum === 2 && !bookingState.selectedArtist) {
      alert("Please choose an artist to continue.");
      return;
    }
    if (currentStepNum === 3 && (!bookingState.selectedDate || !bookingState.selectedTime)) {
      alert("Please pick both an available date and time slot.");
      return;
    }
  }

  if (nextStepNum < 1 || nextStepNum > 4) return;

  // Compile final summary block details if moving to Step 4
  if (nextStepNum === 4) {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    const dateFormatted = new Date(bookingState.selectedDate).toLocaleDateString('en-US', options);
    
    document.getElementById('summary-service-label').innerText = bookingState.selectedService.name;
    document.getElementById('summary-artist-label').innerText = bookingState.selectedArtist;
    document.getElementById('summary-moment-label').innerText = `${dateFormatted} at ${bookingState.selectedTime}`;
    document.getElementById('summary-price-label').innerText = bookingState.selectedService.priceText;
  }

  // Slide current out to left/right, slide new in from right/left
  const currentBlock = document.getElementById(`step-${currentStepNum}`);
  const nextBlock = document.getElementById(`step-${nextStepNum}`);

  bookingState.activeStep = nextStepNum;

  const tl = gsap.timeline();
  tl.to(currentBlock, {
    x: direction === 1 ? "-100%" : "100%",
    opacity: 0,
    duration: 0.45,
    ease: "power3.inOut",
    onComplete: () => {
      currentBlock.style.display = 'none';
      nextBlock.style.display = 'block';
    }
  }).fromTo(nextBlock,
    { x: direction === 1 ? "100%" : "-100%", opacity: 0 },
    { x: "0%", opacity: 1, duration: 0.45, ease: "power3.out" },
    "-=0.1"
  );

  // Update Top Progress Fill bar segments
  gsap.to("#wizard-progress-bar", {
    width: `${nextStepNum * 25}%`,
    duration: 0.5,
    ease: "power2.out"
  });

  // Manage buttons visibility
  const backBtn = document.getElementById('btn-wizard-back');
  const continueBtn = document.getElementById('btn-wizard-continue');

  if (nextStepNum === 1) {
    backBtn.style.display = 'none';
  } else {
    backBtn.style.display = 'block';
  }

  if (nextStepNum === 4) {
    continueBtn.style.display = 'none';
  } else {
    continueBtn.style.display = 'block';
  }
}

// ════════════════════════════════════════
// 5. SUBMIT VERIFICATIONS & CONFIRMation
// ════════════════════════════════════════
async function handleFinalBookingConfirm(event) {
  if (event) event.preventDefault();

  const nameField = document.getElementById('input-name');
  const emailField = document.getElementById('input-email');
  const phoneField = document.getElementById('input-phone');
  const notesField = document.getElementById('input-notes');
  const submitBtn = document.getElementById('confirm-submit-btn');

  // Reset shake classes
  nameField.classList.remove('shake');
  emailField.classList.remove('shake');
  phoneField.classList.remove('shake');

  let hasError = false;

  if (!nameField.value.trim()) {
    nameField.classList.add('shake');
    triggerFieldShakeAnimation(nameField);
    hasError = true;
  }
  if (!emailField.value.trim() || !emailField.value.includes('@')) {
    emailField.classList.add('shake');
    triggerFieldShakeAnimation(emailField);
    hasError = true;
  }
  if (!phoneField.value.trim()) {
    phoneField.classList.add('shake');
    triggerFieldShakeAnimation(phoneField);
    hasError = true;
  }

  if (hasError) return;

  // Compile final transaction reference number
  const todayNum = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const randSeq = Math.floor(1000 + Math.random() * 9000);
  const bookingRef = `MY-${todayNum}-${randSeq}`;

  // Disable CTA submit
  submitBtn.disabled = true;
  submitBtn.innerText = "Sealing Ritual...";

  const payload = {
    action: 'newBooking',
    timestamp: new Date().toISOString(),
    name: nameField.value.trim(),
    email: emailField.value.trim(),
    phone: phoneField.value.trim(),
    service: bookingState.selectedService.name,
    artist: bookingState.selectedArtist,
    date: bookingState.selectedDate,
    time: bookingState.selectedTime,
    totalPrice: bookingState.selectedService.priceText,
    designNotes: notesField.value.trim(),
    bookingRef: bookingRef
  };

  try {
    // Perform Apps Script API POST connection in background
    if (GAS_URL !== 'YOUR_APPS_SCRIPT_URL_HERE' && GAS_URL.trim() !== '') {
      await fetch(GAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      });
    }
  } catch (err) {
    console.warn("Background fetch ignored in sandbox/offline mode: ", err.message);
  }

  // Load and execute full experiential theatrical confirmation overlays
  triggerTheatricalFinaleSequence(bookingRef);
}

function triggerFieldShakeAnimation(fieldNode) {
  gsap.fromTo(fieldNode,
    { x: -8 },
    { x: 8, duration: 0.05, repeat: 5, yoyo: true, ease: "power2.inOut", onComplete: () => gsap.set(fieldNode, { x: 0 }) }
  );
}

// ════════════════════════════════════════
// 6. THEATRICAL FINALE SEQUENCE
// ════════════════════════════════════════
function triggerTheatricalFinaleSequence(bookingRef) {
  // Hide sticky bottom bar tally
  document.querySelector('.sticky-booking-bar').style.display = 'none';

  // Freeze window scroll completely
  document.body.style.overflow = 'hidden';

  // Phase 1: Expanding Ink Splash Canvas
  const inkCanvas = document.getElementById('ink-splash-canvas');
  if (inkCanvas) {
    inkCanvas.style.display = 'block';
    renderExpandingInkSplashAnimation(inkCanvas);
  }

  // Phase 2: Sakura Petals Falling simulation after 1.2 seconds
  setTimeout(() => {
    const sakuraCanvas = document.getElementById('sakura-fall-canvas');
    if (sakuraCanvas) {
      sakuraCanvas.style.display = 'block';
      renderSakuraPetalsDriftingAnimation(sakuraCanvas);
    }
  }, 1200);

  // Phase 3: success Card overlay reveal with elastic snaps
  setTimeout(() => {
    const overlay = document.getElementById('success-gate-overlay');
    const ticker = document.getElementById('success-ref-ticker');
    
    // Load summary fields
    document.getElementById('success-summary-service').innerText = bookingState.selectedService.name;
    document.getElementById('success-summary-artist').innerText = bookingState.selectedArtist;
    document.getElementById('success-summary-moment').innerText = `${bookingState.selectedDate} at ${bookingState.selectedTime}`;
    document.getElementById('success-summary-price').innerText = bookingState.selectedService.priceText;

    overlay.style.display = 'flex';

    // Animate elastic card zoom in
    gsap.fromTo('.success-seal-card',
      { scale: 0.78, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.85, ease: "elastic.out(1, 0.6)" }
    );

    // Roll ref ticker number counting up
    const cleanRefNumber = bookingRef.replace(/[^0-9]/g, '');
    gsap.fromTo(ticker,
      { innerText: 00000000 },
      { innerText: parseInt(cleanRefNumber.substring(0, 8)), duration: 2.2, ease: "power2.out", onUpdate: () => {
        ticker.innerText = `MY-${Math.floor(ticker.innerText)}`;
      }}
    );
  }, 2200);
}

// ════════════════════════════════════════
// 7. INK SPLASH & SAKURA RENDERING ENGINE (WebGL / Canvas)
// ════════════════════════════════════════
function renderExpandingInkSplashAnimation(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  let radius = 0;
  const maxRadius = Math.max(canvas.width, canvas.height) * 1.25;

  function drawSplashFrame() {
    if (radius >= maxRadius) return;
    
    radius += 18; // Speed of spreading ink bleed
    
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#1A1A1A'; // Deep carbon ink black
    ctx.fill();

    requestAnimationFrame(drawSplashFrame);
  }
  
  drawSplashFrame();
}

function renderSakuraPetalsDriftingAnimation(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const petals = [];
  const petalCount = 50;

  for (let i = 0; i < petalCount; i++) {
    petals.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      size: Math.random() * 8 + 6,
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 2 - 1,
      fallSpeed: Math.random() * 2.5 + 1.5,
      sway: Math.random() * 3,
      swaySpeed: Math.random() * 0.02 + 0.01
    });
  }

  function drawPetalsFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let activePetals = false;

    petals.forEach(p => {
      p.y += p.fallSpeed;
      p.x += Math.sin(p.y * p.swaySpeed) * p.sway;
      p.rotation += p.rotationSpeed;

      if (p.y < canvas.height) {
        activePetals = true;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation * Math.PI / 180);
        
        ctx.beginPath();
        // Custom sakura petal vector arc geometry
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-p.size, -p.size/2, -p.size, p.size, 0, p.size * 1.5);
        ctx.bezierCurveTo(p.size, p.size, p.size, -p.size/2, 0, 0);
        
        ctx.fillStyle = 'rgba(232, 160, 160, 0.72)'; // Soft translucent pink vermillion tint
        ctx.fill();
        
        ctx.restore();
      }
    });

    if (activePetals) {
      requestAnimationFrame(drawPetalsFrame);
    }
  }

  drawPetalsFrame();
}
