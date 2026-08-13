/**
 * Pakistan Independence Day Authentication Portal - Vanilla JS Interactivity
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const authCardInner = document.getElementById('auth-card-inner');
  const quoteContainer = document.getElementById('quote-container');
  const currentQuote = document.getElementById('current-quote');
  const currentAttribution = document.getElementById('current-attribution');
  
  // Navigation Switches
  const switchToSignup = document.getElementById('switch-to-signup');
  const switchToLogin = document.getElementById('switch-to-login');
  
  // Forms
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  
  // Inputs
  const loginEmail = document.getElementById('login-email');
  const loginPassword = document.getElementById('login-password');
  const signupName = document.getElementById('signup-name');
  const signupEmail = document.getElementById('signup-email');
  const signupPassword = document.getElementById('signup-password');
  const signupConfirmPassword = document.getElementById('signup-confirm-password');

  // Input Error Message elements
  const loginEmailError = document.getElementById('login-email-error');
  const loginPasswordError = document.getElementById('login-password-error');
  const signupNameError = document.getElementById('signup-name-error');
  const signupEmailError = document.getElementById('signup-email-error');
  const signupPasswordError = document.getElementById('signup-password-error');
  const signupConfirmPasswordError = document.getElementById('signup-confirm-password-error');

  // Password Visibility Buttons
  const toggleLoginPass = document.getElementById('toggle-login-pass');
  const toggleSignupPass = document.getElementById('toggle-signup-pass');
  const toggleSignupConfirmPass = document.getElementById('toggle-signup-confirm-pass');

  // Background Canvas
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');

  // --- State Configuration ---
  let authMode = 'login'; // 'login' or 'signup'
  let isAnimating = false;
  let animationFrameId = null;

  // --- Quote Databases ---
  const loginQuotes = [
    {
      text: "My message to you all is of hope, courage and confidence. Let us go forward to build a strong and united nation.",
      author: "Muhammad Ali Jinnah"
    },
    {
      text: "We must develop a sense of patriotism which galvanizes us all into one united and strong nation.",
      author: "Muhammad Ali Jinnah"
    },
    {
      text: "With faith, discipline and selfless devotion to duty, there is nothing worthwhile that you cannot achieve.",
      author: "Muhammad Ali Jinnah"
    }
  ];

  const signupQuotes = [
    {
      text: "Unity, Faith, and Discipline are the pillars upon which we shall build our state.",
      author: "Muhammad Ali Jinnah"
    },
    {
      text: "Work, work and more work, and we are bound to succeed.",
      author: "Muhammad Ali Jinnah"
    },
    {
      text: "No nation can rise to the height of glory unless your women are side by side with you.",
      author: "Muhammad Ali Jinnah"
    }
  ];

  let currentLoginQuoteIndex = 0;
  let currentSignupQuoteIndex = 0;

  // --- Accessibility Helper: Manage TabIndexes ---
  // Hides invisible forms from screen readers and tab orders
  function updateTabIndices() {
    const loginInputs = [loginEmail, loginPassword, document.getElementById('remember-me'), document.getElementById('forgot-password-link'), switchToSignup, loginForm.querySelector('button[type="submit"]')];
    const signupInputs = [signupName, signupEmail, signupPassword, signupConfirmPassword, switchToLogin, signupForm.querySelector('button[type="submit"]')];

    if (authMode === 'login') {
      loginInputs.forEach(el => el.setAttribute('tabindex', '0'));
      signupInputs.forEach(el => el.setAttribute('tabindex', '-1'));
      // Remove ARIA hidden from active form, add to inactive
      document.getElementById('login-card-panel').removeAttribute('aria-hidden');
      document.getElementById('signup-card-panel').setAttribute('aria-hidden', 'true');
    } else {
      loginInputs.forEach(el => el.setAttribute('tabindex', '-1'));
      signupInputs.forEach(el => el.setAttribute('tabindex', '0'));
      document.getElementById('login-card-panel').setAttribute('aria-hidden', 'true');
      document.getElementById('signup-card-panel').removeAttribute('aria-hidden');
    }
  }

  // Set initial state
  updateTabIndices();

  // --- 3D Flip Transition Handler ---
  function handleCardFlip(newMode) {
    if (isAnimating || authMode === newMode) return;
    
    isAnimating = true;
    authMode = newMode;
    
    // Lock interactions during translation
    authCardInner.classList.add('animating');
    
    // Add CSS class to trigger 3D Rotate
    if (authMode === 'signup') {
      authCardInner.classList.add('flipped');
    } else {
      authCardInner.classList.remove('flipped');
    }

    // Fade out Quote
    quoteContainer.classList.add('opacity-0', 'translate-y-4');
    quoteContainer.classList.remove('opacity-100', 'translate-y-0');

    // Change quote content half-way through the flip (350ms)
    setTimeout(() => {
      let selectedQuote;
      if (authMode === 'signup') {
        currentSignupQuoteIndex = (currentSignupQuoteIndex + 1) % signupQuotes.length;
        selectedQuote = signupQuotes[currentSignupQuoteIndex];
      } else {
        currentLoginQuoteIndex = (currentLoginQuoteIndex + 1) % loginQuotes.length;
        selectedQuote = loginQuotes[currentLoginQuoteIndex];
      }

      currentQuote.textContent = `"${selectedQuote.text}"`;
      currentAttribution.textContent = `— ${selectedQuote.author}`;
    }, 350);

    // After animation finishes (750ms)
    setTimeout(() => {
      // Fade in new Quote
      quoteContainer.classList.remove('opacity-0', 'translate-y-4');
      quoteContainer.classList.add('opacity-100', 'translate-y-0');
      
      // Update interactive focus elements
      updateTabIndices();
      
      // Focus on the first input of the active card
      if (authMode === 'signup') {
        signupName.focus();
      } else {
        loginEmail.focus();
      }

      authCardInner.classList.remove('animating');
      isAnimating = false;
    }, 750);
  }

  // --- Event Listeners for Switches ---
  switchToSignup.addEventListener('click', (e) => {
    e.preventDefault();
    handleCardFlip('signup');
  });

  switchToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    handleCardFlip('login');
  });

  // --- Password Visibility Toggle Logic ---
  function setupPasswordToggle(toggleBtn, inputEl) {
    toggleBtn.addEventListener('click', () => {
      if (inputEl.type === 'password') {
        inputEl.type = 'text';
        toggleBtn.textContent = 'HIDE';
      } else {
        inputEl.type = 'password';
        toggleBtn.textContent = 'SHOW';
      }
    });
  }

  setupPasswordToggle(toggleLoginPass, loginPassword);
  setupPasswordToggle(toggleSignupPass, signupPassword);
  setupPasswordToggle(toggleSignupConfirmPass, signupConfirmPassword);

  // --- Form Validation Helpers ---
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showInputError(inputEl, errorEl, isValid) {
    if (isValid) {
      inputEl.classList.remove('input-invalid');
      inputEl.classList.add('input-valid');
      errorEl.classList.add('hidden');
    } else {
      inputEl.classList.add('input-invalid');
      inputEl.classList.remove('input-valid');
      errorEl.classList.remove('hidden');
    }
    return isValid;
  }

  // --- Real-time Input Listeners (Micro-interactions) ---
  loginEmail.addEventListener('input', () => {
    showInputError(loginEmail, loginEmailError, emailRegex.test(loginEmail.value.trim()));
  });

  loginPassword.addEventListener('input', () => {
    showInputError(loginPassword, loginPasswordError, loginPassword.value.trim().length > 0);
  });

  signupName.addEventListener('input', () => {
    showInputError(signupName, signupNameError, signupName.value.trim().length > 0);
  });

  signupEmail.addEventListener('input', () => {
    showInputError(signupEmail, signupEmailError, emailRegex.test(signupEmail.value.trim()));
  });

  signupPassword.addEventListener('input', () => {
    showInputError(signupPassword, signupPasswordError, signupPassword.value.trim().length >= 8);
    if (signupConfirmPassword.value.trim().length > 0) {
      showInputError(signupConfirmPassword, signupConfirmPasswordError, signupConfirmPassword.value.trim() === signupPassword.value.trim());
    }
  });

  signupConfirmPassword.addEventListener('input', () => {
    showInputError(signupConfirmPassword, signupConfirmPasswordError, signupConfirmPassword.value.trim() === signupPassword.value.trim());
  });

  // --- Submit Events ---
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const isEmailValid = showInputError(loginEmail, loginEmailError, emailRegex.test(loginEmail.value.trim()));
    const isPassValid = showInputError(loginPassword, loginPasswordError, loginPassword.value.trim().length > 0);
    
    if (isEmailValid && isPassValid) {
      // Simulate Successful Sign In with subtle micro-interaction
      const btn = loginForm.querySelector('button[type="submit"]');
      const origText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="inline-block w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin mr-2"></span><span>Processing...</span>`;
      
      setTimeout(() => {
        alert("Authentication Successful! (Simulated)");
        btn.disabled = false;
        btn.innerHTML = origText;
      }, 1500);
    }
  });

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const isNameValid = showInputError(signupName, signupNameError, signupName.value.trim().length > 0);
    const isEmailValid = showInputError(signupEmail, signupEmailError, emailRegex.test(signupEmail.value.trim()));
    const isPassValid = showInputError(signupPassword, signupPasswordError, signupPassword.value.trim().length >= 8);
    const isConfirmValid = showInputError(signupConfirmPassword, signupConfirmPasswordError, signupConfirmPassword.value.trim() === signupPassword.value.trim());
    
    if (isNameValid && isEmailValid && isPassValid && isConfirmValid) {
      // Simulate Successful Registration
      const btn = signupForm.querySelector('button[type="submit"]');
      const origText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="inline-block w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin mr-2"></span><span>Registering...</span>`;
      
      setTimeout(() => {
        alert("Account Created Successfully! (Simulated)");
        btn.disabled = false;
        btn.innerHTML = origText;
        
        // Flip back to login card
        handleCardFlip('login');
      }, 1500);
    }
  });

  // --- Dynamic Particle System Canvas ---
  let particlesArray = [];
  let mouse = {
    x: null,
    y: null,
    radius: 120
  };

  // Tracks Mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Setup/Resize Canvas size
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
  }
  
  window.addEventListener('resize', resizeCanvas);
  
  // Particle constructor
  class Particle {
    constructor(x, y, size, speedX, speedY, color) {
      this.x = x;
      this.y = y;
      this.size = size;
      this.speedX = speedX;
      this.speedY = speedY;
      this.color = color;
      this.baseAlpha = Math.random() * 0.25 + 0.1;
      this.alpha = this.baseAlpha;
      this.pulseSpeed = Math.random() * 0.02 + 0.005;
      this.pulseAngle = Math.random() * Math.PI;
    }
    
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
      ctx.fillStyle = this.color;
      ctx.fill();
      ctx.restore();
    }
    
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      
      // Screen limits wrap around
      if (this.x < 0) this.x = canvas.width;
      if (this.x > canvas.width) this.x = 0;
      if (this.y < 0) this.y = canvas.height;
      if (this.y > canvas.height) this.y = 0;
      
      // Floating animation: soft alpha pulsing
      this.pulseAngle += this.pulseSpeed;
      this.alpha = this.baseAlpha + Math.sin(this.pulseAngle) * 0.08;

      // Mouse interactivity - Soft particle repulsion/attraction force
      if (mouse.x !== null && mouse.y !== null) {
        let dx = this.x - mouse.x;
        let dy = this.y - mouse.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < mouse.radius) {
          let force = (mouse.radius - distance) / mouse.radius;
          let directionX = (dx / distance) * force * 1.5;
          let directionY = (dy / distance) * force * 1.5;
          
          this.x += directionX;
          this.y += directionY;
        }
      }
      
      this.draw();
    }
  }

  function initParticles() {
    particlesArray = [];
    // Number of particles depends on screen width for performance optimization
    const numParticles = Math.floor((canvas.width * canvas.height) / 18000);
    const colors = [
      '#10b981', // Pakistan Green (Emerald)
      '#059669', // Dark Green
      '#D4AF37', // Gold Highlight
      '#FDFBF7'  // Cream White
    ];

    for (let i = 0; i < numParticles; i++) {
      let size = Math.random() * 4 + 1.5;
      let x = Math.random() * canvas.width;
      let y = Math.random() * canvas.height;
      let speedX = (Math.random() * 0.4 - 0.2);
      let speedY = (Math.random() * 0.3 - 0.5); // Floating upwards slowly
      let color = colors[Math.floor(Math.random() * colors.length)];
      
      particlesArray.push(new Particle(x, y, size, speedX, speedY, color));
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
    }
    animationFrameId = requestAnimationFrame(animate);
  }

  // --- Prefers-Reduced-Motion Media Listener ---
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  
  function handleMotionPreference(e) {
    if (e.matches) {
      // Stop canvas animation to preserve performance and respect user settings
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    } else {
      // Start canvas animation
      if (!animationFrameId) {
        animate();
      }
    }
  }

  // Initialize Canvas
  resizeCanvas();
  
  // Set up Reduced Motion triggers
  motionQuery.addEventListener('change', handleMotionPreference);
  handleMotionPreference(motionQuery);
});
