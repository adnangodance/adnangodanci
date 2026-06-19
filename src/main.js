import './style.css';

// elements
const navBrand = document.getElementById('nav-brand');
const navToggleLink = document.getElementById('nav-toggle-link');
const navRight = document.querySelector('.nav-right');
const themeToggleBtn = document.getElementById('theme-toggle');

// --- THEME TOGGLE LOGIC ---
const getPreferredTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    return savedTheme;
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
};

const setTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
};

// Set initial theme
setTheme(getPreferredTheme());

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  });
}

const tabs = {
  work: document.getElementById('work-tab'),
  about: document.getElementById('about-tab')
};

let isTransitioning = false;
let currentTab = 'work';

// 1. --- HIGH-FIDELITY DYNAMIC NAV TOGGLE & TAB SWITCH ---
function switchTab(targetTabId) {
  if (isTransitioning || currentTab === targetTabId) return;
  if (!tabs[targetTabId]) return;

  isTransitioning = true;
  const oldTabId = currentTab;
  const oldTab = tabs[oldTabId];
  const newTab = tabs[targetTabId];

  // STEP A: Dynamically morph the top header to match reference site states
  if (targetTabId === 'about') {
    // About page header: Left states "← Back", Right is hidden
    navBrand.textContent = '← Back';
    navBrand.classList.add('back-active');
    navBrand.setAttribute('href', '#work');
    
    if (navToggleLink) {
      navToggleLink.classList.add('hidden');
    }
  } else {
    // Work page header: Left states logo name, Right shows "About"
    navBrand.textContent = 'Adnan Godanci';
    navBrand.classList.remove('back-active');
    navBrand.setAttribute('href', '#work');
    
    if (navToggleLink) {
      navToggleLink.classList.remove('hidden');
    }
  }

  // STEP B: Execute viewport crossfade
  oldTab.style.transition = 'opacity 0.18s cubic-bezier(0.16, 1, 0.3, 1), transform 0.18s cubic-bezier(0.16, 1, 0.3, 1)';
  oldTab.style.opacity = '0';
  oldTab.style.transform = 'translateY(-6px)';

  setTimeout(() => {
    // Hide old, initialize new
    oldTab.classList.remove('active');
    oldTab.style.display = 'none';

    newTab.style.display = 'block';
    newTab.style.opacity = '0';
    newTab.style.transform = 'translateY(10px)';
    
    // Trigger layout reflow for animation start
    newTab.offsetHeight;

    // Transition new panel in
    newTab.classList.add('active');
    newTab.style.transition = 'opacity 0.32s cubic-bezier(0.16, 1, 0.3, 1), transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)';
    newTab.style.opacity = '1';
    newTab.style.transform = 'translateY(0)';

    currentTab = targetTabId;
    
    // Instantly scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      isTransitioning = false;
    }, 320);
  }, 180);
}

// 2. --- ROUTING & HISTORY SYNCHRONIZATION ---
function handleRoute() {
  const hash = window.location.hash.replace('#', '');
  const validTabs = ['work', 'about'];
  
  if (validTabs.includes(hash)) {
    if (currentTab !== hash) {
      switchTab(hash);
    }
  } else {
    // Default to work view
    if (currentTab !== 'work') {
      switchTab('work');
    }
  }
}

// Bind clicks
if (navBrand) {
  navBrand.addEventListener('click', (e) => {
    e.preventDefault();
    if (currentTab === 'about') {
      window.location.hash = 'work';
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

if (navToggleLink) {
  navToggleLink.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.hash = 'about';
  });
}

// Listen for navigation triggers
window.addEventListener('hashchange', handleRoute);

// 3. --- PAGE INITIALIZATION ---
const initialHash = window.location.hash.replace('#', '');
if (initialHash === 'about') {
  // Setup immediate about states on load
  if (tabs.work) {
    tabs.work.classList.remove('active');
    tabs.work.style.display = 'none';
  }
  
  if (tabs.about) {
    tabs.about.classList.add('active');
    tabs.about.style.display = 'block';
    tabs.about.style.opacity = '1';
    tabs.about.style.transform = 'translateY(0)';
  }
  currentTab = 'about';

  if (navBrand) {
    navBrand.textContent = '← Back';
    navBrand.classList.add('back-active');
    navBrand.setAttribute('href', '#work');
  }
  if (navToggleLink) {
    navToggleLink.classList.add('hidden');
  }
} else {
  // Setup immediate work states on load
  if (tabs.work) {
    tabs.work.classList.add('active');
    tabs.work.style.display = 'block';
    tabs.work.style.opacity = '1';
    tabs.work.style.transform = 'translateY(0)';
  }
  if (tabs.about) {
    tabs.about.classList.remove('active');
    tabs.about.style.display = 'none';
  }
  
  if (navBrand) {
    navBrand.textContent = 'Adnan Godanci';
    navBrand.classList.remove('back-active');
    navBrand.setAttribute('href', '#work');
  }
  if (navToggleLink) {
    navToggleLink.classList.remove('hidden');
  }
}

// 4. --- VIEWPORT REVEAL SCROLL EFFECTS ---
const scrollItems = document.querySelectorAll('.project-item, .extras-section, .about-bio, .experience-item, .testimonial');

scrollItems.forEach(item => {
  item.style.opacity = '0';
  item.style.transform = 'translateY(14px)';
  item.style.transition = 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
});

const revealOnScroll = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.04,
  rootMargin: '0px 0px -30px 0px'
});

scrollItems.forEach(item => {
  revealOnScroll.observe(item);
});
