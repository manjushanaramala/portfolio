document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // INITIALIZE LUCIDE ICONS
  // ==========================================================================
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // ==========================================================================
  // THEME TOGGLE (DARK / LIGHT MODE)
  // ==========================================================================
  const themeToggle = document.getElementById('theme-toggle');
  const htmlElement = document.documentElement;

  // Retrieve saved theme or default to dark
  const savedTheme = localStorage.getItem('theme') || 'dark';
  htmlElement.setAttribute('data-theme', savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = htmlElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      htmlElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      
      // Re-initialize icons (just in case they need state changes)
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    });
  }

  // ==========================================================================
  // MOBILE NAVIGATION DRAWER
  // ==========================================================================
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const mobileToggleIcon = document.getElementById('mobile-toggle-icon');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const isActive = navMenu.classList.contains('active');
      
      if (mobileToggleIcon) {
        if (isActive) {
          mobileToggleIcon.setAttribute('data-lucide', 'x');
        } else {
          mobileToggleIcon.setAttribute('data-lucide', 'menu');
        }
        if (typeof lucide !== 'undefined') {
          lucide.createIcons();
        }
      }
    });

    // Close menu when clicking links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        if (mobileToggleIcon) {
          mobileToggleIcon.setAttribute('data-lucide', 'menu');
          if (typeof lucide !== 'undefined') {
            lucide.createIcons();
          }
        }
      });
    });
  }

  // ==========================================================================
  // STICKY HEADER & SCROLL SPY ACTIVE LINKS
  // ==========================================================================
  const header = document.getElementById('header');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    // Header background fade
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Scroll spy navigation links highlighting
    let currentSectionId = '';
    sections.forEach(sec => {
      const secTop = sec.offsetTop - 120;
      const secHeight = sec.offsetHeight;
      if (window.scrollY >= secTop && window.scrollY < secTop + secHeight) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    const activeLinks = document.querySelectorAll('.nav-link');
    activeLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });

  // ==========================================================================
  // CUSTOM CURSOR FOLLOWER
  // ==========================================================================
  const cursorDot = document.getElementById('custom-cursor-dot');
  const cursorOutline = document.getElementById('custom-cursor-outline');

  if (cursorDot && cursorOutline) {
    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      cursorDot.style.opacity = '1';
      cursorOutline.style.opacity = '1';
      
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    // Smooth cursor follower outline logic
    const animateCursor = () => {
      const delay = 8; // delay coefficient
      outlineX += (mouseX - outlineX) / delay;
      outlineY += (mouseY - outlineY) / delay;

      cursorOutline.style.left = `${outlineX}px`;
      cursorOutline.style.top = `${outlineY}px`;

      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Trigger expansion on hoverable items
    const hoverables = document.querySelectorAll('a, button, .project-card, .glass-card, input, textarea');
    hoverables.forEach(item => {
      item.addEventListener('mouseenter', () => {
        document.body.classList.add('cursor-hover');
      });
      item.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-hover');
      });
    });

    // Hide cursor when leaving page bounds
    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorOutline.style.opacity = '0';
    });
  }

  // ==========================================================================
  // INTERACTIVE CANVAS PARTICLES
  // ==========================================================================
  const canvas = document.getElementById('hero-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 100 };

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
      initParticles();
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    class Particle {
      constructor(x, y, dx, dy, size) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.size = size;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        // Particle color matching purple/pink palette
        const currentTheme = htmlElement.getAttribute('data-theme');
        ctx.fillStyle = currentTheme === 'light' ? 'rgba(139, 92, 246, 0.4)' : 'rgba(168, 85, 247, 0.5)';
        ctx.fill();
      }

      update() {
        if (this.x > canvas.width || this.x < 0) this.dx = -this.dx;
        if (this.y > canvas.height || this.y < 0) this.dy = -this.dy;

        this.x += this.dx;
        this.y += this.dy;

        // Interaction with cursor
        if (mouse.x !== null && mouse.y !== null) {
          const diffX = this.x - mouse.x;
          const diffY = this.y - mouse.y;
          const distance = Math.sqrt(diffX * diffX + diffY * diffY);
          if (distance < mouse.radius) {
            const force = (mouse.radius - distance) / mouse.radius;
            const pushX = (diffX / distance) * force * 3;
            const pushY = (diffY / distance) * force * 3;
            this.x += pushX;
            this.y += pushY;
          }
        }

        this.draw();
      }
    }

    const initParticles = () => {
      particles = [];
      const numberOfParticles = Math.min((canvas.width * canvas.height) / 11000, 75);
      for (let i = 0; i < numberOfParticles; i++) {
        const size = Math.random() * 2 + 1.5;
        const x = Math.random() * (canvas.width - size * 2) + size;
        const y = Math.random() * (canvas.height - size * 2) + size;
        const dx = (Math.random() - 0.5) * 0.6;
        const dy = (Math.random() - 0.5) * 0.6;
        particles.push(new Particle(x, y, dx, dy, size));
      }
    };

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => p.update());
      connectParticles();
      requestAnimationFrame(animateParticles);
    };

    const connectParticles = () => {
      const maxDistance = 115;
      const currentTheme = htmlElement.getAttribute('data-theme');
      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const dist = Math.sqrt(
            (particles[a].x - particles[b].x) ** 2 +
            (particles[a].y - particles[b].y) ** 2
          );
          if (dist < maxDistance) {
            const opacity = 1 - (dist / maxDistance);
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.strokeStyle = currentTheme === 'light' 
              ? `rgba(217, 70, 239, ${opacity * 0.12})`
              : `rgba(236, 72, 153, ${opacity * 0.15})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    };

    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
    initParticles();
    animateParticles();
  }

  // ==========================================================================
  // HERO TYPING SUB-ROLES ANIMATION
  // ==========================================================================
  const typingText = document.getElementById('typing-text');
  const roles = [
    'Frontend Developer',
    'Web Developer',
    'Data Science Student',
    'Internship Seeker'
  ];
  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  const typeEffect = () => {
    if (!typingText) return;
    const currentRole = roles[roleIdx];
    
    if (isDeleting) {
      typingText.textContent = currentRole.substring(0, charIdx - 1);
      charIdx--;
      typingSpeed = 50;
    } else {
      typingText.textContent = currentRole.substring(0, charIdx + 1);
      charIdx++;
      typingSpeed = 110;
    }

    if (!isDeleting && charIdx === currentRole.length) {
      isDeleting = true;
      typingSpeed = 2200; // Delay before starting delete
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      typingSpeed = 350; // Pause before typing next role
    }

    setTimeout(typeEffect, typingSpeed);
  };
  setTimeout(typeEffect, 600);

  // ==========================================================================
  // PARALLAX 3D CARD HOVER EFFECT (HERO VISUAL)
  // ==========================================================================
  const visualCard = document.getElementById('visual-3d-card');
  const heroVisualContainer = document.getElementById('hero-visual-card');

  if (visualCard && heroVisualContainer) {
    heroVisualContainer.addEventListener('mousemove', (e) => {
      const rect = heroVisualContainer.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      const maxTilt = 15; // Max angle of rotation
      const rotateX = -(y / (rect.height / 2)) * maxTilt;
      const rotateY = (x / (rect.width / 2)) * maxTilt;

      visualCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    heroVisualContainer.addEventListener('mouseleave', () => {
      visualCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  // ==========================================================================
  // SCROLL REVEAL OBSERVER
  // ==========================================================================
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        
        // Trigger skill bar width loading when skills category becomes active
        if (entry.target.classList.contains('skills-category')) {
          const bars = entry.target.querySelectorAll('.skill-bar-inner');
          bars.forEach(bar => {
            const w = bar.getAttribute('data-width');
            bar.style.width = w;
          });
        }
        
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ==========================================================================
  // STATS COUNTERS SCROLL COUNT-UP ANIMATION
  // ==========================================================================
  const statsElements = document.querySelectorAll('.stat-number');
  const countStats = (el) => {
    const target = parseFloat(el.getAttribute('data-target'));
    const decimals = parseInt(el.getAttribute('data-decimals')) || 0;
    const duration = 2000; // Animation duration in ms
    let startTime = null;

    const step = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const value = progress * target;
      el.textContent = value.toFixed(decimals);
      
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals); // Final snap
      }
    };
    requestAnimationFrame(step);
  };

  const statsSection = document.querySelector('.stats');
  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          statsElements.forEach(stat => countStats(stat));
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    statsObserver.observe(statsSection);
  }

  // ==========================================================================
  // GITHUB ACTIVITY MOCK GRID GENERATION
  // ==========================================================================
  const githubGrid = document.getElementById('github-grid');
  if (githubGrid) {
    const gridCellCount = 53 * 7;
    let cellsHtml = '';
    
    // Generate commit history distribution map
    for (let i = 0; i < gridCellCount; i++) {
      // Pick random activity weight
      let level = 0;
      const r = Math.random();
      if (r > 0.88) {
        level = 4;
      } else if (r > 0.75) {
        level = 3;
      } else if (r > 0.55) {
        level = 2;
      } else if (r > 0.35) {
        level = 1;
      }
      cellsHtml += `<div class="contrib-cell level-${level}" title="Commits: ${level * Math.floor(Math.random() * 3 + 1)}"></div>`;
    }
    githubGrid.innerHTML = cellsHtml;
  }

  // ==========================================================================
  // CONTACT FORM SUBMISSION WITH FEEDBACK
  // ==========================================================================
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Simulate submission network activity
      formStatus.className = 'form-status';
      formStatus.style.display = 'block';
      formStatus.textContent = 'Sending message...';
      
      setTimeout(() => {
        formStatus.classList.add('success');
        formStatus.textContent = 'Thank you, Manjusha! Your message has been sent successfully. I will get back to you shortly.';
        contactForm.reset();
        
        // Hide status after 5 seconds
        setTimeout(() => {
          formStatus.style.display = 'none';
        }, 5000);
      }, 1200);
    });
  }
});
