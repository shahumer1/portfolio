gsap.registerPlugin(ScrollTrigger);

// ===== 3D BACKGROUND SETUP WITH THREE.JS - SHOOTING STARS & MOON =====
function init3DBackground() {
  const canvas = document.getElementById('canvas3d');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x0a0a0f, 0);
  camera.position.z = 50;

  // ===== CREATE MOON =====
  const moonGeometry = new THREE.SphereGeometry(8, 64, 64);
  const moonTexture = new THREE.CanvasTexture(createMoonTexture());
  const moonMaterial = new THREE.MeshStandardMaterial({
    map: moonTexture,
    emissive: 0xffff99,
    emissiveIntensity: 0.5,
  });
  const moon = new THREE.Mesh(moonGeometry, moonMaterial);
  moon.position.set(25, 30, -50);
  scene.add(moon);

  // Moon glow
  const glowGeometry = new THREE.SphereGeometry(8.5, 64, 64);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffff99,
    transparent: true,
    opacity: 0.15,
    side: THREE.BackSide,
  });
  const moonGlow = new THREE.Mesh(glowGeometry, glowMaterial);
  moon.add(moonGlow);

  // ===== CREATE SHOOTING STARS =====
  const shootingStars = [];
  const starCount = 100;

  for (let i = 0; i < starCount; i++) {
    const starGeometry = new THREE.SphereGeometry(0.15, 8, 8);
    const starMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x00ffff,
      emissiveIntensity: 0.8,
    });
    const star = new THREE.Mesh(starGeometry, starMaterial);

    star.position.set(
      (Math.random() - 0.5) * 200,
      (Math.random() - 0.5) * 200,
      (Math.random() - 0.5) * 200
    );

    const velocity = {
      x: (Math.random() - 0.5) * 2,
      y: -Math.random() * 1.5 - 0.5,
      z: (Math.random() - 0.5) * 2,
    };

    star.userData.velocity = velocity;
    star.userData.life = Math.random();
    star.userData.maxLife = Math.random() * 2 + 1;

    scene.add(star);
    shootingStars.push(star);
  }

  // ===== CREATE DISTANT STARS FIELD =====
  const starsFieldGeometry = new THREE.BufferGeometry();
  const starFieldCount = 300;
  const positions = new Float32Array(starFieldCount * 3);

  for (let i = 0; i < starFieldCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 400;
    positions[i + 1] = (Math.random() - 0.5) * 400;
    positions[i + 2] = (Math.random() - 0.5) * 400 - 100;
  }

  starsFieldGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const starFieldMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.3,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.6,
  });

  const starField = new THREE.Points(starsFieldGeometry, starFieldMaterial);
  scene.add(starField);

  // ===== CREATE NEBULA/COSMIC DUST =====
  const dustGeometry = new THREE.BufferGeometry();
  const dustCount = 200;
  const dustPositions = new Float32Array(dustCount * 3);

  for (let i = 0; i < dustCount * 3; i += 3) {
    dustPositions[i] = (Math.random() - 0.5) * 300;
    dustPositions[i + 1] = (Math.random() - 0.5) * 300;
    dustPositions[i + 2] = (Math.random() - 0.5) * 300;
  }

  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));

  const dustMaterial = new THREE.PointsMaterial({
    color: 0x6c5ce7,
    size: 0.8,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.2,
  });

  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  // Function to create moon texture
  function createMoonTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f0e68c';
    ctx.fillRect(0, 0, 256, 256);

    // Add craters
    ctx.fillStyle = '#c0c0a0';
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = Math.random() * 10 + 5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Add shadows
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = Math.random() * 20 + 5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    return canvas;
  }

  // Animation loop
  let animationId;

  function animate() {
    animationId = requestAnimationFrame(animate);

    // Rotate moon
    moon.rotation.y += 0.0005;

    // Animate star field
    starField.rotation.x += 0.00005;
    starField.rotation.y += 0.00008;

    // Animate dust
    dust.rotation.x += 0.0003;
    dust.rotation.y += 0.0002;

    // Update shooting stars
    shootingStars.forEach((star) => {
      star.position.x += star.userData.velocity.x;
      star.position.y += star.userData.velocity.y;
      star.position.z += star.userData.velocity.z;

      star.userData.life += 0.01;

      // Fade out effect
      const lifeRatio = Math.min(star.userData.life / star.userData.maxLife, 1);
      star.material.opacity = Math.cos(lifeRatio * Math.PI);

      // Add trail glow
      star.material.emissiveIntensity = Math.sin(lifeRatio * Math.PI) * 0.8;

      // Reset when out of bounds or life expired
      if (
        star.userData.life > star.userData.maxLife ||
        Math.abs(star.position.x) > 150 ||
        Math.abs(star.position.y) > 150 ||
        Math.abs(star.position.z) > 150
      ) {
        star.position.set(
          (Math.random() - 0.5) * 200,
          Math.random() * 150 + 20,
          (Math.random() - 0.5) * 200
        );
        star.userData.life = 0;
        star.userData.maxLife = Math.random() * 2 + 1;
      }
    });

    renderer.render(scene, camera);
  }

  animate();

  // Handle window resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return animationId;
}

// Initialize 3D background
init3DBackground();

// ===== NAVBAR SCROLL EFFECT =====
const navbar = document.getElementById('navbar');
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  lastScrollY = window.scrollY;
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ===== MOBILE MENU TOGGLE =====
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');

menuToggle?.addEventListener('click', () => {
  nav.classList.toggle('active');
});

// Close menu when link is clicked
document.querySelectorAll('nav a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('active');
  });
});

// ===== TYPING ANIMATION =====
const words = ['Full Stack Developer', 'React Specialist', 'Web Animator'];
let i = 0;
let j = 0;
let text = '';
let del = false;

function type() {
  text = words[i];
  document.getElementById('text').innerHTML = text.substring(0, j);

  if (!del && j < text.length) {
    j++;
  } else if (del && j > 0) {
    j--;
  } else {
    del = !del;
    i = (i + 1) % words.length;
    j = 0;
  }

  setTimeout(type, del ? 50 : 100);
}
type();

// ===== SKILL ANIMATION =====
gsap.utils.toArray('.bar span').forEach((bar) => {
  const width = bar.dataset.width;
  gsap.to(bar, {
    width: width,
    duration: 1.5,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: bar,
      start: 'top 80%',
      once: true,
    },
  });
});

// ===== SCROLL ANIMATIONS =====
// Animate all sections on scroll
gsap.utils.toArray('.section').forEach((section) => {
  gsap.from(section, {
    opacity: 0,
    y: 60,
    duration: 1,
    scrollTrigger: {
      trigger: section,
      start: 'top 80%',
      once: true,
    },
  });
});

// Animate cards
gsap.utils.toArray('.project-card').forEach((card, index) => {
  gsap.from(card, {
    opacity: 0,
    y: 40,
    x: index % 2 === 0 ? -40 : 40,
    duration: 0.8,
    delay: index * 0.1,
    scrollTrigger: {
      trigger: card,
      start: 'top 85%',
      once: true,
    },
  });
});

// Animate skills
gsap.utils.toArray('.skill').forEach((skill, index) => {
  gsap.from(skill, {
    opacity: 0,
    x: -30,
    duration: 0.6,
    delay: index * 0.05,
    scrollTrigger: {
      trigger: skill,
      start: 'top 85%',
      once: true,
    },
  });
});

// Animate experience items
gsap.utils.toArray('.experience-item').forEach((item, index) => {
  gsap.from(item, {
    opacity: 0,
    x: -40,
    duration: 0.7,
    delay: index * 0.1,
    scrollTrigger: {
      trigger: item,
      start: 'top 85%',
      once: true,
    },
  });
});

// ===== PARALLAX EFFECT =====
window.addEventListener('mousemove', (e) => {
  const mouseX = e.clientX / window.innerWidth;
  const mouseY = e.clientY / window.innerHeight;

  gsap.to('.floating-card', {
    x: mouseX * 20 - 10,
    y: mouseY * 20 - 10,
    duration: 0.5,
    ease: 'power2.out',
  });
});

// ===== SMOOTH SCROLL TO SECTIONS =====
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        gsap.to(window, {
          duration: 0.8,
          scrollTo: {
            y: target,
            offsetY: 80,
          },
          ease: 'power2.inOut',
        });
      }
    }
  });
});

// We need to load ScrollToPlugin for smooth scroll
const script = document.createElement('script');
script.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollToPlugin.min.js';
document.head.appendChild(script);

// ===== BUTTON INTERACTIONS =====
// Hire Me button scroll to contact
document.getElementById('hire-me-btn')?.addEventListener('click', function () {
  const contactSection = document.getElementById('contact');
  if (contactSection) {
    gsap.to(window, {
      duration: 0.8,
      scrollTo: {
        y: contactSection,
        offsetY: 80,
      },
      ease: 'power2.inOut',
    });
  }
});

document.querySelectorAll('.btn').forEach((btn) => {
  btn.addEventListener('mouseenter', function () {
    gsap.to(this, {
      duration: 0.3,
      boxShadow: '0 10px 40px rgba(108, 92, 231, 0.6)',
    });
  });

  btn.addEventListener('mouseleave', function () {
    gsap.to(this, {
      duration: 0.3,
      boxShadow: '0 0 0px rgba(108, 92, 231, 0.0)',
    });
  });
});

// ===== HOVER HIGHLIGHT EFFECTS =====
document.querySelectorAll('.hover-highlight').forEach((element) => {
  element.addEventListener('mouseenter', function () {
    gsap.to(this, {
      duration: 0.2,
      boxShadow: '0 20px 60px rgba(108, 92, 231, 0.3)',
    });
  });

  element.addEventListener('mouseleave', function () {
    gsap.to(this, {
      duration: 0.2,
      boxShadow: '0 0 0 rgba(108, 92, 231, 0)',
    });
  });
});

// ===== INTERACTIVE STAT ANIMATIONS =====
document.querySelectorAll('.stat').forEach((stat) => {
  const h3 = stat.querySelector('h3');
  const initialValue = h3.textContent;

  stat.addEventListener('mouseenter', function () {
    // Animate number count-up
    const finalValue = parseInt(initialValue);
    let current = 0;
    const increment = Math.ceil(finalValue / 20);

    const counter = setInterval(() => {
      current += increment;
      if (current >= finalValue) {
        current = finalValue;
        clearInterval(counter);
      }
      h3.textContent = current + '+';
    }, 30);
  });

  stat.addEventListener('mouseleave', function () {
    h3.textContent = initialValue;
  });
});

// ===== SKILL CARD INTERACTIONS =====
document.querySelectorAll('.skill').forEach((skill) => {
  skill.addEventListener('mouseenter', function () {
    gsap.to(this, {
      duration: 0.3,
      scale: 1.05,
    });
  });

  skill.addEventListener('mouseleave', function () {
    gsap.to(this, {
      duration: 0.3,
      scale: 1,
    });
  });
});

// ===== PROJECT CARD GLOW EFFECTS =====
document.querySelectorAll('.project-card').forEach((card) => {
  card.addEventListener('mousemove', function (e) {
    const rect = this.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    gsap.to(this, {
      duration: 0.3,
      '--mouse-x': x + 'px',
      '--mouse-y': y + 'px',
    });
  });

  card.addEventListener('mouseleave', function () {
    gsap.to(this, {
      duration: 0.3,
      '--mouse-x': '50%',
      '--mouse-y': '50%',
    });
  });
});

// ===== FORM SUBMISSION =====
document.querySelector('.contact-form')?.addEventListener('submit', (e) => {
  e.preventDefault();

  // Simple validation and feedback
  const form = e.target;
  const inputs = form.querySelectorAll('input, textarea');

  let isValid = true;
  inputs.forEach((input) => {
    if (!input.value.trim()) {
      isValid = false;
      gsap.to(input, {
        duration: 0.2,
        borderColor: 'red',
      });
    }
  });

  if (isValid) {
    // Show success message
    const btn = form.querySelector('.btn');
    const originalText = btn.textContent;
    btn.textContent = 'Message Sent! ✓';

    gsap.fromTo(
      btn,
      {
        backgroundColor: '#6c5ce7',
      },
      {
        backgroundColor: '#2ecc71',
        duration: 0.3,
      }
    );

    setTimeout(() => {
      form.reset();
      btn.textContent = originalText;
      gsap.to(btn, {
        backgroundColor: '#6c5ce7',
        duration: 0.3,
      });
    }, 2000);
  }
});

// ===== STAGGER ANIMATIONS FOR INITIAL LOAD =====
window.addEventListener('load', () => {
  // Animate hero text elements
  gsap.from('.greeting', {
    opacity: 0,
    y: 20,
    duration: 0.6,
    delay: 0.2,
  });

  gsap.from('.name', {
    opacity: 0,
    y: 30,
    duration: 0.8,
    delay: 0.4,
  });

  gsap.from('.subtitle', {
    opacity: 0,
    y: 20,
    duration: 0.6,
    delay: 0.6,
  });

  gsap.from('.description', {
    opacity: 0,
    y: 20,
    duration: 0.6,
    delay: 0.8,
  });

  gsap.from('.buttons', {
    opacity: 0,
    y: 20,
    duration: 0.6,
    delay: 1,
  });
});

// ===== MOUSE GLOW EFFECT =====
document.addEventListener('mousemove', (e) => {
  const x = e.clientX;
  const y = e.clientY;

  // Optional: Add a subtle glow effect near cursor for premium feel
  // This is handled via the 3D scene
});

// ===== ADDITIONAL SCROLL EFFECTS =====
// Fade navbar on deep scroll
ScrollTrigger.create({
  onUpdate: (self) => {
    if (self.getVelocity() > 500) {
      navbar.style.transform = 'translateY(-100%)';
    } else if (self.getVelocity() < -500) {
      navbar.style.transform = 'translateY(0%)';
    }
  },
});