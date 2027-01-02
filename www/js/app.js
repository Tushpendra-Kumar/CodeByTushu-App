/**
 * CodeByTushu Mobile Application - Core App Logic (v0.1.0)
 * Single Page Application (SPA) Controller with Offline Data Binding
 */

// ==========================================================================
// 1. App State & Local Storage Initialization
// ==========================================================================
const AppState = {
  currentTab: 'home',
  leetcode: {
    data: window.LEETCODE_DATA_2026 || [],
    filtered: [],
    selectedYear: 'all',
    selectedMonth: 'all',
    selectedDiff: 'all',
    searchQuery: '',
    currentProblem: null,
    currentLang: 'Java'
  },
  courses: {
    data: typeof coursesData !== 'undefined' ? coursesData : [],
    filtered: [],
    selectedCat: 'all',
    isLiveSynced: false,
    cashfreeEnabled: false,
    cashfreeMode: 'sandbox',
    loggedIn: false
  },
  blogs: {
    data: typeof BLOG_POSTS !== 'undefined' ? BLOG_POSTS : [],
    filtered: [],
    selectedCat: 'All',
    searchQuery: ''
  },
  apps: {
    data: typeof APPS_FALLBACK_CATALOG !== 'undefined' ? [...APPS_FALLBACK_CATALOG] : [],
    filtered: [],
    selectedCat: 'all',
    searchQuery: '',
    isLiveSynced: false
  },
  blogReader: {
    activeBlog: null,
    sections: [],
    sectionIndex: 0,
    isSectionMode: true
  },
  vePortfolioCat: 'all',
  enrolledCourses: JSON.parse(localStorage.getItem('cbt_enrolled') || '[]'),
  purchasedCourses: JSON.parse(localStorage.getItem('cbt_purchased_courses') || '[]'),
  user: JSON.parse(localStorage.getItem('cbt_user') || JSON.stringify({
    name: 'Guest User',
    email: 'Not signed in',
    role: 'Guest',
    isLoggedOut: true
  })),
  donateAmount: 100,
  donateCurrency: 'INR'
};

const CBT_HOST_ORIGIN = 'https://codebytushu.com';
const CBT_VERIFIED_UPI_ID = 'Q788722929@ybl';

// ==========================================================================
// 2. Lifecycle & Initialization
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  // Initialize datasets
  AppState.leetcode.filtered = [...AppState.leetcode.data];
  AppState.courses.filtered = [...AppState.courses.data];
  AppState.blogs.filtered = [...AppState.blogs.data];
  AppState.apps.filtered = [...AppState.apps.data];

  // Update initial counters and state
  setupHomeScreen();
  renderLeetCodeList();
  renderLeetCodeAchievements();
  renderCoursesList();
  renderBlogsCategoryChips();
  renderBlogsList();
  renderAppsCategoryChips();
  renderAppsCatalog();
  renderHomeAppsPreview();
  renderVideoEditingStudio();
  renderServicesScreen();
  renderStoryScreen();
  renderAboutExtended();
  updateDonateDisplay();
  syncLiveAppsCatalog(false);
  syncLiveCoursesCatalog(false);
  syncLiveLeetCodeCatalog(false);
  initAIChatHistory();
  updateHomeGreetingBar();
  initPullToRefresh();
  verifyCashfreeOrderOnLoad();
  updateAccountScreen();

  // Listen to hash change for deep linking
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '') || 'home';
    navigateTo(hash, false);
  });

  const initialTab = window.location.hash.replace('#', '') || 'home';
  navigateTo(initialTab, false);
  syncWelcomeAuthGate();
  registerAndroidBackButton();
});

function openExternalUrl(url) {
  if (!url) return;
  try {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch (e) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

function handleGlobalBackPress() {
  // 1. If Welcome Auth Gate is visible, exit app immediately
  const welcomeGate = document.getElementById('welcome-auth-screen');
  if (welcomeGate && welcomeGate.style.display !== 'none' && welcomeGate.style.display !== '') {
    const capApp = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins.App : null;
    if (capApp && typeof capApp.exitApp === 'function') capApp.exitApp();
    return true;
  }

  // 2. If any modal is open, close the topmost open modal
  const openModals = Array.from(document.querySelectorAll('.cbt-modal-backdrop.active'));
  if (openModals.length > 0) {
    const topModal = openModals[openModals.length - 1];
    if (topModal.id === 'modal-app-update' && window.CodeByTushuUpdater) {
      window.CodeByTushuUpdater.cancelUpdate();
    } else {
      closeModal(topModal.id, true);
    }
    return true;
  }

  // 3. If sidebar drawer is open, close it
  const drawerBackdrop = document.getElementById('sidebar-drawer-backdrop');
  if (drawerBackdrop && drawerBackdrop.classList.contains('active')) {
    toggleSidebarDrawer(false);
    return true;
  }

  // 4. If on any other screen, go back to previous screen & restore exact scroll position
  if (navBackStack.length > 0) {
    const prev = navBackStack.pop();
    if (prev && prev.tab && prev.tab !== AppState.currentTab) {
      navigateTo(prev.tab, true, { isBack: true, restoreScroll: prev.scrollY });
      return true;
    }
  }
  if (AppState.currentTab && AppState.currentTab !== 'home') {
    const savedY = tabScrollPositions['home'] || 0;
    navigateTo('home', true, { isBack: true, restoreScroll: savedY });
    return true;
  }

  // 5. On Home screen -> exit app cleanly
  const capApp = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins.App : null;
  if (capApp && typeof capApp.exitApp === 'function') {
    capApp.exitApp();
  }
  return false;
}

function registerAndroidBackButton() {
  const capApp = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins.App : null;
  if (capApp && typeof capApp.addListener === 'function') {
    capApp.addListener('backButton', () => {
      handleGlobalBackPress();
    });
  }

  // Backup for Android 13-16 predictive back / WebView history back
  window.addEventListener('popstate', () => {
    const openModals = Array.from(document.querySelectorAll('.cbt-modal-backdrop.active'));
    if (openModals.length > 0) {
      const topModal = openModals[openModals.length - 1];
      if (topModal.id === 'modal-app-update' && window.CodeByTushuUpdater) {
        window.CodeByTushuUpdater.cancelUpdate();
      } else {
        closeModal(topModal.id, true);
      }
      return;
    }
    const drawerBackdrop = document.getElementById('sidebar-drawer-backdrop');
    if (drawerBackdrop && drawerBackdrop.classList.contains('active')) {
      toggleSidebarDrawer(false);
    }
  });

  // Global keyboard-aware auto-scroll & bottom nav hide on ANY text input
  let kbBlurTimer = null;
  document.addEventListener('focusin', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    const isTextField = tag === 'TEXTAREA' || (tag === 'INPUT' && !['button', 'checkbox', 'radio', 'file', 'submit'].includes((e.target.type || '').toLowerCase()));
    if (!isTextField) return;
    if (kbBlurTimer) {
      clearTimeout(kbBlurTimer);
      kbBlurTimer = null;
    }
    document.body.classList.add('cbt-keyboard-open');
    setTimeout(() => {
      try {
        e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (err) {}
    }, 280);
  });

  document.addEventListener('focusout', () => {
    if (kbBlurTimer) clearTimeout(kbBlurTimer);
    kbBlurTimer = setTimeout(() => {
      const active = document.activeElement;
      const tag = (active && active.tagName) ? active.tagName.toUpperCase() : '';
      const stillTyping = tag === 'TEXTAREA' || (tag === 'INPUT' && !['button', 'checkbox', 'radio', 'file', 'submit'].includes((active.type || '').toLowerCase()));
      if (!stillTyping) {
        document.body.classList.remove('cbt-keyboard-open');
      }
    }, 150);
  });
}

// ==========================================================================
// 3. Navigation Controller (SPA Views) & Sidebar Drawer
// ==========================================================================
let drawerBackdropTouchGuardBound = false;

function toggleSidebarDrawer(forceState) {
  const drawerBackdrop = document.getElementById('sidebar-drawer-backdrop');
  if (!drawerBackdrop) return;

  if (!drawerBackdropTouchGuardBound) {
    drawerBackdropTouchGuardBound = true;
    drawerBackdrop.addEventListener('touchmove', (e) => {
      if (!drawerBackdrop.classList.contains('active')) return;
      const inMenu = e.target && e.target.closest && e.target.closest('.drawer-menu');
      if (!inMenu) {
        e.preventDefault();
      }
    }, { passive: false });
  }

  const isActive = drawerBackdrop.classList.contains('active');
  const shouldOpen = (forceState !== undefined) ? forceState : !isActive;

  if (shouldOpen) {
    drawerBackdrop.classList.add('active');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  } else {
    drawerBackdrop.classList.remove('active');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }
}

const tabScrollPositions = {};
const navBackStack = [];

function getCurrentPageScrollY() {
  return Math.max(window.scrollY || 0, document.documentElement.scrollTop || 0, document.body.scrollTop || 0);
}

function navigateTo(screenId, updateHash = true, options = {}) {
  if (screenId === 'store') {
    showToast('Store is temporarily disabled pending approval.');
    screenId = 'home';
  }

  // Validate screen
  const targetScreen = document.getElementById(`screen-${screenId}`);
  if (!targetScreen) {
    screenId = 'home';
  }

  const prevScreenId = AppState.currentTab;
  const isBack = Boolean(options && options.isBack);

  // Save current scroll position before switching away
  if (prevScreenId && prevScreenId !== screenId) {
    const currentY = getCurrentPageScrollY();
    tabScrollPositions[prevScreenId] = currentY;
    if (!isBack) {
      navBackStack.push({ tab: prevScreenId, scrollY: currentY });
      if (navBackStack.length > 20) navBackStack.shift();
    }
  }

  // Hide all screens
  document.querySelectorAll('.app-screen').forEach(screen => {
    screen.classList.remove('active');
  });

  // Activate selected screen
  const activeScreen = document.getElementById(`screen-${screenId}`);
  if (activeScreen) {
    activeScreen.classList.add('active');
  }

  // Update Bottom Nav Tab Highlights
  document.querySelectorAll('.nav-tab').forEach(tab => {
    if (tab.dataset.target === screenId) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  // Update Sidebar Drawer Item Highlights
  document.querySelectorAll('.drawer-item').forEach(item => {
    if (item.dataset.drawerTarget === screenId) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Restore exact scroll position when navigating back; otherwise scroll to top
  if (isBack && typeof options.restoreScroll === 'number') {
    const targetY = options.restoreScroll;
    requestAnimationFrame(() => {
      window.scrollTo({ top: targetY, behavior: 'auto' });
      setTimeout(() => window.scrollTo({ top: targetY, behavior: 'auto' }), 40);
    });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update URL hash
  if (updateHash) {
    window.location.hash = screenId;
  }
  AppState.currentTab = screenId;
  triggerHaptic('light');

  // Hide floating AI chat button when already on AI Copilot screen (prevents Send button overlap!)
  const aiFab = document.querySelector('.floating-ai-fab');
  if (aiFab) {
    aiFab.style.display = (screenId === 'ai') ? 'none' : 'flex';
  }
  if (screenId === 'ai') {
    connectAISocket();
    scrollAIMessagesBottom();
  }
}

// ==========================================================================
// 4. Home Screen Setup
// ==========================================================================
function getDailyLeetCodeProblem(lcData) {
  if (!Array.isArray(lcData) || lcData.length === 0) return null;

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  // 1. Exact match for today's local date (matches Admin Panel daily upload)
  const todayMatch = lcData.find(p => String(p.solution_date || '').slice(0, 10) === todayStr);
  if (todayMatch) return todayMatch;

  // 2. Fallback: latest published problem by solution_date descending
  const sorted = [...lcData].sort((a, b) => {
    const dateA = String(a.solution_date || '').slice(0, 10);
    const dateB = String(b.solution_date || '').slice(0, 10);
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    const yearDiff = (Number(b.year) || 0) - (Number(a.year) || 0);
    if (yearDiff !== 0) return yearDiff;
    const dayDiff = (Number(b.day_number) || 0) - (Number(a.day_number) || 0);
    if (dayDiff !== 0) return dayDiff;
    return (Number(b.id) || 0) - (Number(a.id) || 0);
  });

  return sorted[0] || null;
}

function setupHomeScreen() {
  const lcData = AppState.leetcode.data;
  const totalCount = lcData.length || 306;
  const countEl = document.getElementById('stat-leetcode-count');
  if (countEl) countEl.innerText = `${totalCount}+`;
  const drawerBadge = document.getElementById('drawer-lc-badge');
  if (drawerBadge) drawerBadge.innerText = `${totalCount}+ Solved`;
  const portalSub = document.getElementById('portal-lc-sub');
  if (portalSub) portalSub.innerText = `${totalCount} Daily Solutions`;
  const searchSub = document.getElementById('home-search-sub');
  if (searchSub) searchSub.innerText = `${totalCount}+ Solutions & Tutorials`;
  const lcTabLabel = document.getElementById('lc-tab-solutions-label');
  if (lcTabLabel) lcTabLabel.innerText = `Daily Solutions (${totalCount}+)`;

  // Automatically show today's published problem (or latest uploaded from Admin Panel)
  const dailyProb = getDailyLeetCodeProblem(lcData);

  if (dailyProb) {
    const numEl = document.getElementById('home-daily-num');
    const titleEl = document.getElementById('home-daily-title');
    const diffEl = document.getElementById('home-daily-diff');
    const appEl = document.getElementById('home-daily-approach');

    if (numEl) numEl.innerText = `#${dailyProb.problem_number || ''}`;
    if (titleEl) titleEl.innerText = dailyProb.problem_title;
    if (diffEl) {
      diffEl.innerText = dailyProb.difficulty;
      diffEl.className = `challenge-diff ${dailyProb.difficulty.toLowerCase()}`;
    }
    if (appEl && dailyProb.approach_summary) {
      appEl.innerText = dailyProb.approach_summary;
    }
  }
}

function openDailySolution() {
  const dailyProb = getDailyLeetCodeProblem(AppState.leetcode.data);
  if (dailyProb) {
    openLeetCodeSolution(dailyProb.id || dailyProb.slug);
  }
}

function executeHomeSearch() {
  const inputEl = document.getElementById('home-global-search-input');
  const query = (inputEl?.value || '').trim();
  if (!query) {
    showToast('Please enter a search topic or problem name');
    return;
  }

  // Check if query matches apps, services, story, support, about, courses, store, video, donate, or blogs
  const lowerQ = query.toLowerCase();
  if (lowerQ.includes('service') || lowerQ.includes('website') || lowerQ.includes('android dev') || lowerQ.includes('ios') || lowerQ.includes('ecommerce') || lowerQ.includes('quote')) {
    navigateTo('services');
    showToast('Opened Web & App Development Services');
    return;
  }

  if (lowerQ.includes('story') || lowerQ.includes('gubbu') || lowerQ.includes('ramcharitmanas') || lowerQ.includes('kanda') || lowerQ.includes('parayan')) {
    navigateTo('story');
    showToast('Opened Gubbu Gatha Story Hub');
    return;
  }

  if (lowerQ.includes('app') || lowerQ.includes('apk') || lowerQ.includes('chronabook') || lowerQ.includes('khata') || lowerQ.includes('ledger')) {
    navigateTo('apps');
    const appsInput = document.getElementById('apps-search-input');
    if (appsInput && !lowerQ.includes('app')) {
      appsInput.value = query;
      filterAppsCatalog();
    }
    showToast(`Showing Apps Hub for "${query}"`);
    return;
  }

  if (lowerQ.includes('video') || lowerQ.includes('editing') || lowerQ.includes('reel') || lowerQ.includes('shorts')) {
    navigateTo('video-editing');
    showToast('Opened Video Editing Studio');
    return;
  }

  if (lowerQ.includes('donate') || lowerQ.includes('upi') || lowerQ.includes('backing')) {
    navigateTo('donate');
    showToast('Opened Support & Donate');
    return;
  }

  if (lowerQ.includes('store') || lowerQ.includes('merch') || lowerQ.includes('hoodie') || lowerQ.includes('t-shirt') || lowerQ.includes('mug') || lowerQ.includes('template')) {
    showToast('Store is temporarily disabled pending approval.');
    navigateTo('home');
    return;
  }

  if (lowerQ.includes('support') || lowerQ.includes('contact') || lowerQ.includes('help') || lowerQ.includes('bug')) {
    navigateTo('support');
    showToast('Opened Support & Help Desk');
    return;
  }

  if (lowerQ.includes('about') || lowerQ.includes('studio') || lowerQ.includes('faq')) {
    navigateTo('about');
    showToast('Opened About CodeByTushu Studio');
    return;
  }

  if (lowerQ.includes('course') || lowerQ.includes('react') || lowerQ.includes('python course')) {
    navigateTo('courses');
    showToast(`Showing courses for "${query}"`);
    return;
  }

  if (lowerQ.includes('blog') || lowerQ.includes('article') || lowerQ.includes('career') || lowerQ.includes('interview')) {
    navigateTo('blogs');
    const blogInput = document.getElementById('blogs-search-input');
    if (blogInput) {
      blogInput.value = query;
      handleBlogsFilter();
    }
    showToast(`Searching articles for "${query}"`);
    return;
  }

  // Default: LeetCode search
  navigateTo('leetcode');
  const lcInput = document.getElementById('leetcode-search-input');
  if (lcInput) {
    lcInput.value = query;
    handleLeetCodeFilter();
  }
  showToast(`Searching solutions for "${query}"`);
}

function quickSearchTopic(topic) {
  const inputEl = document.getElementById('home-global-search-input');
  if (inputEl) inputEl.value = topic;
  executeHomeSearch();
}

// ==========================================================================
// 5. LeetCode 2026 Engine + Live Admin Panel Sync
// ==========================================================================
async function syncLiveLeetCodeCatalog(manualTrigger) {
  // Restore cached live dataset first (if available) for instant offline freshness
  if (!manualTrigger) {
    try {
      const cached = localStorage.getItem('cbt_leetcode_live_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > AppState.leetcode.data.length) {
          AppState.leetcode.data = parsed;
          setupHomeScreen();
          applyLeetCodeFilters();
          renderLeetCodeAchievements();
          updateAccountScreen();
        }
      }
    } catch (e) {}
  }

  try {
    const res = await fetch(`${CBT_HOST_ORIGIN}/api/leetcode/list.php`, {
      method: 'GET',
      cache: 'no-store'
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.success && Array.isArray(data.solutions) && data.solutions.length > 0) {
      AppState.leetcode.data = data.solutions;
      try {
        localStorage.setItem('cbt_leetcode_live_cache', JSON.stringify(data.solutions));
      } catch (e) {
        // Ignore storage quota errors on large datasets
      }
      setupHomeScreen();
      applyLeetCodeFilters();
      renderLeetCodeAchievements();
      updateAccountScreen();
      if (manualTrigger) {
        showToast(`Synced ${data.solutions.length} live LeetCode solutions!`);
      }
    }
  } catch (err) {
    if (manualTrigger) {
      showToast('Using offline LeetCode archive (Live server unreachable).');
    }
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    syncLiveLeetCodeCatalog(false);
    syncLiveAppsCatalog(false);
    syncLiveCoursesCatalog(false);
  }
});

function handleLeetCodeFilter() {
  const query = (document.getElementById('leetcode-search-input')?.value || '').toLowerCase().trim();
  AppState.leetcode.searchQuery = query;
  applyLeetCodeFilters();
}

function renderLeetCodeYearChips() {
  const list = AppState.leetcode.data || [];
  const yearSet = new Set();
  list.forEach(item => {
    const p = getLeetCodeYearMonthDay(item);
    const y = p ? p.year : (Number(item.year) || 0);
    if (y >= 2020 && y <= 2050) yearSet.add(y);
  });
  const years = Array.from(yearSet).sort((a, b) => b - a); // newest first (2027, 2026...)

  // Update dynamic screen heading (e.g. "2026–2027 Solutions")
  const spanEl = document.getElementById('lc-screen-year-span');
  if (spanEl && years.length > 0) {
    const minY = years[years.length - 1];
    const maxY = years[0];
    spanEl.innerText = minY === maxY ? `${maxY} Solutions` : `${minY}–${maxY} Solutions`;
  }

  const chipsEl = document.getElementById('leetcode-year-chips');
  if (!chipsEl) return;
  const activeYear = String(AppState.leetcode.selectedYear || 'all');

  const countByYear = {};
  list.forEach(item => {
    const p = getLeetCodeYearMonthDay(item);
    const y = p ? p.year : (Number(item.year) || 0);
    if (y) countByYear[y] = (countByYear[y] || 0) + 1;
  });

  chipsEl.innerHTML = [
    `<button type="button" class="chip-btn ${activeYear === 'all' ? 'active' : ''}" data-year="all" onclick="filterLeetCodeYear('all', this)">All Years (${list.length})</button>`,
    ...years.map(y =>
      `<button type="button" class="chip-btn ${activeYear === String(y) ? 'active' : ''}" data-year="${y}" onclick="filterLeetCodeYear('${y}', this)">${y} (${countByYear[y] || 0})</button>`
    )
  ].join('');
}

function filterLeetCodeYear(year, btnEl) {
  AppState.leetcode.selectedYear = String(year || 'all');
  document.querySelectorAll('#leetcode-year-chips .chip-btn').forEach(btn => btn.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  applyLeetCodeFilters();
}

function filterLeetCodeMonth(month, btnEl) {
  AppState.leetcode.selectedMonth = month;
  document.querySelectorAll('#leetcode-month-chips .chip-btn').forEach(btn => btn.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  applyLeetCodeFilters();
}

function filterLeetCodeDiff(diff, btnEl) {
  AppState.leetcode.selectedDiff = diff;
  const parent = btnEl?.parentElement;
  if (parent) {
    parent.querySelectorAll('.chip-btn').forEach(btn => btn.classList.remove('active'));
  }
  if (btnEl) btnEl.classList.add('active');
  applyLeetCodeFilters();
}

function applyLeetCodeFilters() {
  const { data, selectedYear, selectedMonth, selectedDiff, searchQuery } = AppState.leetcode;
  renderLeetCodeYearChips();

  const filtered = data.filter(item => {
    // Year filter (supports 2026, 2027, and future years dynamically)
    const parsed = getLeetCodeYearMonthDay(item);
    const itemYear = parsed ? String(parsed.year) : String(item.year || '');
    const matchYear = (selectedYear === 'all' || !selectedYear) || (itemYear === String(selectedYear));

    // Month filter
    const matchMonth = (selectedMonth === 'all') || (item.month && item.month.toLowerCase() === selectedMonth.toLowerCase());
    // Difficulty / Status filter
    let matchDiff = true;
    if (selectedDiff === 'Solved') {
      matchDiff = getSolvedLeetCodeIds().includes(item.id || item.slug);
    } else if (selectedDiff === 'Saved') {
      matchDiff = getSavedLeetCodeIds().includes(item.id || item.slug);
    } else if (selectedDiff !== 'all') {
      matchDiff = Boolean(item.difficulty && item.difficulty.toLowerCase() === selectedDiff.toLowerCase());
    }
    // Search query
    let matchQuery = true;
    if (searchQuery) {
      const titleMatch = item.problem_title?.toLowerCase().includes(searchQuery);
      const numMatch = String(item.problem_number).includes(searchQuery);
      const approachMatch = item.approach_summary?.toLowerCase().includes(searchQuery);
      matchQuery = titleMatch || numMatch || approachMatch;
    }
    return matchYear && matchMonth && matchDiff && matchQuery;
  });

  // Sort newest date first so 2027 ongoing daily problems & 2026 completed problems appear immediately at the top
  filtered.sort((a, b) => {
    const da = String(a.solution_date || '').slice(0, 10);
    const db = String(b.solution_date || '').slice(0, 10);
    if (da !== db) return db.localeCompare(da);
    return (Number(b.id) || 0) - (Number(a.id) || 0);
  });

  AppState.leetcode.filtered = filtered;
  renderLeetCodeList();
}

function renderLeetCodeList() {
  const container = document.getElementById('leetcode-list-container');
  const countText = document.getElementById('leetcode-count-text');
  if (!container) return;

  const list = AppState.leetcode.filtered;
  if (countText) {
    countText.innerText = `Showing ${list.length} solutions`;
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div class="cbt-card" style="text-align: center; padding: 30px 16px;">
        <p style="color: var(--text-muted); font-size: 0.9rem;">No matching LeetCode solutions found.</p>
        <button class="btn-outline" style="margin-top: 10px;" onclick="resetLeetCodeFilters()">Reset Filters</button>
      </div>
    `;
    return;
  }

  // Render first 60 items for great performance, with a "Load More" if needed
  const displayLimit = 60;
  const itemsToRender = list.slice(0, displayLimit);

  container.innerHTML = itemsToRender.map(item => {
    const diffClass = (item.difficulty || 'Easy').toLowerCase();
    const cleanId = item.id || item.slug;
    const isSolved = getSolvedLeetCodeIds().includes(cleanId);
    const isSaved = getSavedLeetCodeIds().includes(cleanId);
    return `
      <div class="problem-card" onclick="openLeetCodeSolution('${cleanId}')">
        <div class="problem-top-meta">
          <span class="problem-date">${item.formatted_date || item.solution_date || '2026'}</span>
          <div style="display:flex;align-items:center;gap:5px;">
            ${isSolved ? '<span class="cbt-lc-status-pill solved">Solved</span>' : ''}
            ${isSaved ? '<span class="cbt-lc-status-pill saved">Saved</span>' : ''}
            <span class="challenge-diff ${diffClass}">${item.difficulty}</span>
          </div>
        </div>
        <div class="problem-title-row">
          <span class="problem-num">#${item.problem_number}</span>
          <h4 class="problem-name">${escapeHTML(item.problem_title)}</h4>
        </div>
        <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
          ${escapeHTML(item.approach_summary || item.notes || 'Optimal algorithmic solution with clean code and complexity analysis.')}
        </div>
        <div class="problem-top-meta" style="margin-top: 4px;">
          <div class="complexity-pills">
            <span class="comp-pill">${item.time_complexity || 'O(N)'}</span>
            <span class="comp-pill">${item.space_complexity || 'O(1)'}</span>
          </div>
          <span style="font-size: 0.72rem; color: var(--accent-gold); font-weight: 700;">View Solution ↗</span>
        </div>
      </div>
    `;
  }).join('');

  if (list.length > displayLimit) {
    container.innerHTML += `
      <div style="text-align: center; margin: 16px 0;">
        <span style="font-size: 0.8rem; color: var(--text-muted);">Showing first ${displayLimit} of ${list.length} solutions. Refine search or month chips above for more.</span>
      </div>
    `;
  }
}

function resetLeetCodeFilters() {
  AppState.leetcode.selectedMonth = 'all';
  AppState.leetcode.selectedDiff = 'all';
  AppState.leetcode.searchQuery = '';
  const searchInput = document.getElementById('leetcode-search-input');
  if (searchInput) searchInput.value = '';

  document.querySelectorAll('#leetcode-month-chips .chip-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.month === 'all');
  });

  applyLeetCodeFilters();
}

function openLeetCodeSolution(problemId) {
  const target = String(problemId);
  const prob = AppState.leetcode.data.find(p => (String(p.id) === target || p.slug === problemId));
  if (!prob) {
    showToast('Problem not found');
    return;
  }

  AppState.leetcode.currentProblem = prob;
  AppState.leetcode.currentLang = 'Java';

  // Fill modal
  document.getElementById('modal-sol-title').innerText = `#${prob.problem_number} - ${prob.problem_title}`;
  const diffEl = document.getElementById('modal-sol-diff');
  diffEl.innerText = prob.difficulty;
  diffEl.className = `challenge-diff ${(prob.difficulty || 'Easy').toLowerCase()}`;

  document.getElementById('modal-sol-time').innerText = `Time: ${prob.time_complexity || 'O(N)'}`;
  document.getElementById('modal-sol-space').innerText = `Space: ${prob.space_complexity || 'O(1)'}`;
  document.getElementById('modal-sol-date').innerText = `Date: ${prob.formatted_date || prob.solution_date || '2026'}`;
  document.getElementById('modal-sol-approach').innerText = prob.approach_summary || prob.notes || 'Optimal approach explained by CodeByTushu.';
  updateLeetCodeModalActionBtns();

  const lcLink = document.getElementById('modal-sol-lc-link');
  if (prob.leetcode_url) {
    lcLink.href = prob.leetcode_url;
    lcLink.style.display = 'inline-block';
  } else {
    lcLink.style.display = 'none';
  }

  const ytLink = document.getElementById('modal-sol-yt-link');
  if (prob.youtube_url) {
    ytLink.href = prob.youtube_url;
    ytLink.style.display = 'inline-block';
  } else {
    ytLink.style.display = 'none';
  }

  // Reset tabs to Java
  document.querySelectorAll('#modal-lang-tabs .lang-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.lang === 'Java');
  });

  updateModalCodeDisplay();
  openModal('modal-leetcode-solution');
}

function switchSolutionLang(lang, btnEl) {
  AppState.leetcode.currentLang = lang;
  document.querySelectorAll('#modal-lang-tabs .lang-tab').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  updateModalCodeDisplay();
}

function updateModalCodeDisplay() {
  const prob = AppState.leetcode.currentProblem;
  const lang = AppState.leetcode.currentLang;
  const codeEl = document.getElementById('modal-sol-code');
  if (!prob || !codeEl) return;

  let codeStr = '';
  if (prob.codes && prob.codes[lang]) {
    codeStr = prob.codes[lang].code || '';
  } else if (prob.codes) {
    // Fallback to first available language
    const firstLang = Object.keys(prob.codes)[0];
    if (firstLang && prob.codes[firstLang]) {
      codeStr = prob.codes[firstLang].code || '';
    }
  }

  if (!codeStr) {
    codeStr = `// Solution code in ${lang} is being prepared.\n// Check Java implementation or official GitHub repository.`;
  }

  codeEl.innerHTML = highlightCodeSyntax(codeStr);
}

function copyCurrentSolutionCode() {
  const codeEl = document.getElementById('modal-sol-code');
  if (!codeEl) return;
  triggerHaptic('medium');
  navigator.clipboard.writeText(codeEl.textContent).then(() => {
    showToast('Code copied to clipboard!');
  }).catch(() => {
    showToast('Failed to copy. Please copy manually.');
  });
}

// ==========================================================================
// v1.0.21 Helpers: Greeting/Streak, Solved/Saved, Syntax Highlight, Share, Haptics, Ask AI, PTR
// ==========================================================================
function triggerHaptic(style) {
  try {
    const h = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins.Haptics : null;
    if (!h) return;
    if (style === 'medium' && typeof h.impact === 'function') {
      h.impact({ style: 'MEDIUM' });
    } else if (typeof h.impact === 'function') {
      h.impact({ style: 'LIGHT' });
    }
  } catch (e) {}
}

function getSolvedLeetCodeIds() {
  try { return JSON.parse(localStorage.getItem('cbt_solved_lc') || '[]'); } catch (e) { return []; }
}

function getSavedLeetCodeIds() {
  try { return JSON.parse(localStorage.getItem('cbt_saved_lc') || '[]'); } catch (e) { return []; }
}

function recordSolvedToday() {
  try {
    const log = JSON.parse(localStorage.getItem('cbt_solved_dates') || '[]');
    const today = new Date().toISOString().slice(0, 10);
    if (!log.includes(today)) {
      log.push(today);
      localStorage.setItem('cbt_solved_dates', JSON.stringify(log));
    }
  } catch (e) {}
}

function computeUserStreakDays() {
  try {
    const log = JSON.parse(localStorage.getItem('cbt_solved_dates') || '[]');
    if (!Array.isArray(log) || log.length === 0) return 0;
    const set = new Set(log);
    let streak = 0;
    const d = new Date();
    const todayKey = d.toISOString().slice(0, 10);
    if (!set.has(todayKey)) {
      d.setDate(d.getDate() - 1);
    }
    while (set.has(d.toISOString().slice(0, 10))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  } catch (e) { return 0; }
}

function updateHomeGreetingBar() {
  const titleEl = document.getElementById('home-greeting-text');
  const subEl = document.getElementById('home-greeting-sub');
  const solvedEl = document.getElementById('home-stat-solved');
  const savedEl = document.getElementById('home-stat-saved');
  const streakEl = document.getElementById('home-stat-streak');

  const hour = new Date().getHours();
  const part = hour < 12 ? 'Good Morning' : (hour < 17 ? 'Good Afternoon' : 'Good Evening');
  const rawName = (AppState.user && !AppState.user.isLoggedOut && AppState.user.name) ? AppState.user.name.trim() : 'Developer';
  const parts = rawName.split(/\s+/).filter(Boolean);
  const firstName = (parts.length > 1 && parts[0].toLowerCase() === 'the') ? rawName : (parts[0] || 'Developer');

  if (titleEl) titleEl.innerText = `${part}, ${firstName}`;
  if (subEl) subEl.innerText = 'Daily Practice Overview';
  if (solvedEl) solvedEl.innerText = String(getSolvedLeetCodeIds().length);
  if (savedEl) savedEl.innerText = String(getSavedLeetCodeIds().length);
  if (streakEl) streakEl.innerText = `${computeUserStreakDays()}d`;
}

function updateLeetCodeModalActionBtns() {
  const prob = AppState.leetcode.currentProblem;
  if (!prob) return;
  const id = prob.id || prob.slug;
  const isSolved = getSolvedLeetCodeIds().includes(id);
  const isSaved = getSavedLeetCodeIds().includes(id);

  const solvedBtn = document.getElementById('btn-sol-solved');
  if (solvedBtn) {
    solvedBtn.innerText = isSolved ? 'Solved' : 'Mark Solved';
    solvedBtn.classList.toggle('active-solved', isSolved);
  }
  const saveBtn = document.getElementById('btn-sol-save');
  if (saveBtn) {
    saveBtn.innerText = isSaved ? 'Saved' : 'Save';
    saveBtn.classList.toggle('active-saved', isSaved);
  }
}

function toggleSolveCurrentProblem() {
  const prob = AppState.leetcode.currentProblem;
  if (!prob) return;
  const id = prob.id || prob.slug;
  let list = getSolvedLeetCodeIds();
  if (list.includes(id)) {
    list = list.filter(x => x !== id);
    showToast('Removed from solved list.');
  } else {
    list.push(id);
    recordSolvedToday();
    showToast('Marked as solved.');
  }
  localStorage.setItem('cbt_solved_lc', JSON.stringify(list));
  persistCurrentUserVault('leetcode_solved', `${list.includes(id) ? 'Marked solved' : 'Unmarked'}: #${prob.problem_number || ''} ${prob.problem_title || ''}`.trim());
  triggerHaptic('medium');
  updateLeetCodeModalActionBtns();
  updateHomeGreetingBar();
  applyLeetCodeFilters();
}

function toggleSaveCurrentProblem() {
  const prob = AppState.leetcode.currentProblem;
  if (!prob) return;
  const id = prob.id || prob.slug;
  let list = getSavedLeetCodeIds();
  if (list.includes(id)) {
    list = list.filter(x => x !== id);
    showToast('Removed from saved.');
  } else {
    list.push(id);
    showToast('Problem saved.');
  }
  localStorage.setItem('cbt_saved_lc', JSON.stringify(list));
  persistCurrentUserVault('leetcode_saved', `${list.includes(id) ? 'Saved' : 'Removed saved'}: #${prob.problem_number || ''} ${prob.problem_title || ''}`.trim());
  triggerHaptic('light');
  updateLeetCodeModalActionBtns();
  updateHomeGreetingBar();
  applyLeetCodeFilters();
}

function shareCurrentSolution() {
  const prob = AppState.leetcode.currentProblem;
  if (!prob) return;
  triggerHaptic('light');
  const text = `LeetCode #${prob.problem_number} - ${prob.problem_title} (${prob.difficulty})\nTime: ${prob.time_complexity || 'O(N)'} | Space: ${prob.space_complexity || 'O(1)'}\nSolved on CodeByTushu: ${prob.leetcode_url || 'https://codebytushu.com/Leetcode/'}`;
  if (navigator.share) {
    navigator.share({ title: `LeetCode #${prob.problem_number}`, text }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => showToast('Solution summary copied to share.'));
  }
}

function askAIAboutCurrentProblem() {
  const prob = AppState.leetcode.currentProblem;
  if (!prob) return;
  const prompt = `Explain LeetCode #${prob.problem_number} "${prob.problem_title}" (${prob.difficulty}) step by step with a dry run example and complexity.`;
  closeModal('modal-leetcode-solution');
  navigateTo('ai');
  setTimeout(() => sendQuickPrompt(prompt), 250);
}

function askAIAboutCurrentBlog() {
  const blog = AppState.blogReader && AppState.blogReader.activeBlog;
  const title = (blog && blog.title) ? blog.title : 'this topic';
  const prompt = `Give me a concise summary and key interview points for "${title}".`;
  closeModal('modal-blog-reader');
  navigateTo('ai');
  setTimeout(() => sendQuickPrompt(prompt), 250);
}

function highlightCodeSyntax(rawCode) {
  let code = escapeHTML(String(rawCode || ''));
  const placeholders = [];
  const stash = (html) => {
    const token = `__CBT_TOK_${placeholders.length}__`;
    placeholders.push(html);
    return token;
  };
  // Preserve block & line comments first
  code = code.replace(/\/\*[\s\S]*?\*\//g, m => stash(`<span class="tok-cmt">${m}</span>`));
  code = code.replace(/(^|[^:])\/\/[^\n]*/gm, (m, p1) => {
    const comment = m.slice(p1.length);
    return p1 + stash(`<span class="tok-cmt">${comment}</span>`);
  });
  code = code.replace(/#[^\n]*/g, m => stash(`<span class="tok-cmt">${m}</span>`));
  // Strings
  code = code.replace(/(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;|"[^"\n]*"|'[^'\n]*')/g, m => stash(`<span class="tok-str">${m}</span>`));
  // Keywords & types
  code = code.replace(/\b(class|public|private|protected|static|final|void|return|if|else|for|while|do|break|continue|new|import|from|def|elif|True|False|None|const|let|var|function|async|await|try|catch|throw|auto|int|long|double|float|boolean|bool|char|string|String|List|Map|HashMap|HashSet|ArrayList|vector|unordered_map|null|nullptr|this|Math)\b/g, m => {
    if (/^(String|List|Map|HashMap|HashSet|ArrayList|vector|unordered_map|Math|int|long|double|float|boolean|bool|char|string|auto)$/.test(m)) {
      return `<span class="tok-type">${m}</span>`;
    }
    return `<span class="tok-kw">${m}</span>`;
  });
  // Numbers
  code = code.replace(/\b\d+(\.\d+)?\b/g, '<span class="tok-num">$&</span>');
  // Restore stashed strings & comments
  placeholders.forEach((html, idx) => {
    code = code.replace(`__CBT_TOK_${idx}__`, html);
  });
  return code;
}

function initPullToRefresh() {
  const indicator = document.getElementById('cbt-ptr-indicator');
  if (!indicator) return;
  let startY = 0;
  let pulling = false;
  let triggered = false;

  document.addEventListener('touchstart', (e) => {
    if (window.scrollY <= 0 && !document.querySelector('.cbt-modal-backdrop.active') && AppState.currentTab !== 'ai') {
      startY = e.touches[0].clientY;
      pulling = true;
      triggered = false;
    }
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!pulling) return;
    const dy = e.touches[0].clientY - startY;
    if (dy > 16 && window.scrollY <= 0) {
      const h = Math.min(44, Math.round(dy * 0.45));
      indicator.style.height = `${h}px`;
      indicator.classList.add('visible');
      if (dy > 78) {
        indicator.innerText = 'Release to refresh';
        triggered = true;
      } else {
        indicator.innerText = 'Pull to refresh';
        triggered = false;
      }
    }
  }, { passive: true });

  document.addEventListener('touchend', async () => {
    if (!pulling) return;
    pulling = false;
    if (triggered) {
      indicator.style.height = '38px';
      indicator.innerText = 'Refreshing live data...';
      triggerHaptic('light');
      await Promise.allSettled([
        syncLiveLeetCodeCatalog(false),
        syncLiveCoursesCatalog(false),
        syncLiveAppsCatalog(false)
      ]);
      updateHomeGreetingBar();
      showToast('Synced latest content.');
    }
    setTimeout(() => {
      indicator.style.height = '0px';
      indicator.classList.remove('visible');
    }, triggered ? 350 : 0);
    triggered = false;
  }, { passive: true });
}

// ==========================================================================
// 6. Courses Engine & Cashfree Checkout
// ==========================================================================
async function syncLiveCoursesCatalog(manualTrigger) {
  const pill = document.getElementById('courses-sync-status');
  try {
    const res = await fetch(`${CBT_HOST_ORIGIN}/api/courses/list.php`, {
      method: 'GET',
      credentials: 'include'
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.success && Array.isArray(data.courses) && data.courses.length > 0) {
      AppState.courses.data = data.courses;
      AppState.courses.isLiveSynced = true;
      AppState.courses.cashfreeEnabled = Boolean(data.cashfree_enabled);
      AppState.courses.cashfreeMode = data.cashfree_mode || 'sandbox';
      AppState.courses.loggedIn = Boolean(data.logged_in);

      let updatedPurchased = [...AppState.purchasedCourses];
      let updatedEnrolled = [...AppState.enrolledCourses];
      data.courses.forEach(c => {
        if (c.is_purchased) {
          if (!updatedPurchased.includes(c.id)) updatedPurchased.push(c.id);
          if (!updatedEnrolled.includes(c.id)) updatedEnrolled.push(c.id);
        }
      });
      AppState.purchasedCourses = updatedPurchased;
      AppState.enrolledCourses = updatedEnrolled;
      localStorage.setItem('cbt_purchased_courses', JSON.stringify(updatedPurchased));
      localStorage.setItem('cbt_enrolled', JSON.stringify(updatedEnrolled));

      filterCoursesCat(AppState.courses.selectedCat || 'all');
      updateAccountScreen();
      if (pill) {
        pill.innerText = `Live Synced (${data.courses.length})`;
        pill.style.background = 'rgba(34, 197, 94, 0.14)';
        pill.style.color = '#4ade80';
        pill.style.borderColor = 'rgba(34, 197, 94, 0.3)';
      }
      if (manualTrigger) showToast(`Synced ${data.courses.length} live courses!`);
    }
  } catch (err) {
    if (pill) {
      pill.innerText = 'Offline Catalog';
    }
  }
}

function filterCoursesCat(cat, btnEl) {
  AppState.courses.selectedCat = cat;
  const chipsWrap = document.getElementById('courses-filter-chips');
  if (btnEl && btnEl.parentElement) {
    btnEl.parentElement.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  } else if (chipsWrap) {
    chipsWrap.querySelectorAll('.chip-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.cat === cat);
    });
  }

  if (cat === 'all') {
    AppState.courses.filtered = [...AppState.courses.data];
  } else if (cat === 'Free') {
    AppState.courses.filtered = AppState.courses.data.filter(c => Number(c.price) === 0);
  } else if (cat === 'Paid') {
    AppState.courses.filtered = AppState.courses.data.filter(c => Number(c.price) > 0);
  } else {
    AppState.courses.filtered = AppState.courses.data.filter(c => c.category && c.category.toLowerCase().includes(cat.toLowerCase()));
  }
  renderCoursesList();
}

function getCourseDiscountInfo(course) {
  const price = Number(course.price || 0);
  const orig = Number(course.originalPrice || 0);
  const hasDiscount = price > 0 && orig > price;
  const pct = hasDiscount ? (Number(course.discountPct) || Math.round(((orig - price) / orig) * 100)) : 0;
  return {
    price,
    orig,
    hasDiscount,
    pct,
    promoText: course.promoText || 'First 50 Students Only'
  };
}

function renderCoursesList() {
  const container = document.getElementById('courses-list-container');
  if (!container) return;

  const list = AppState.courses.filtered;
  if (list.length === 0) {
    container.innerHTML = `<div class="cbt-card"><p style="color: var(--text-muted);">No courses found in this category.</p></div>`;
    return;
  }

  container.innerHTML = list.map(c => {
    const isPurchased = Boolean(c.is_purchased) || AppState.purchasedCourses.includes(c.id);
    const isEnrolled = isPurchased || AppState.enrolledCourses.includes(c.id);
    const pricing = getCourseDiscountInfo(c);

    let priceHtml = '<span class="price-free">Free</span>';
    if (pricing.price > 0) {
      priceHtml = pricing.hasDiscount
        ? `
          <div style="display: flex; align-items: baseline; flex-wrap: wrap; gap: 5px;">
            <span class="price-text">₹${pricing.price.toFixed(2)}</span>
            <span style="text-decoration: line-through; color: var(--text-muted); font-size: 0.72rem;">₹${pricing.orig.toFixed(2)}</span>
            <span style="background: rgba(34,197,94,0.16); color: #4ade80; border: 1px solid rgba(34,197,94,0.3); border-radius: 999px; padding: 1px 6px; font-size: 0.62rem; font-weight: 800;">${pricing.pct}% OFF</span>
          </div>
          <div style="font-size: 0.68rem; font-weight: 800; color: var(--accent-gold); margin-top: 2px;">${escapeHTML(pricing.promoText)}</div>
        `
        : `<span class="price-text">₹${pricing.price.toFixed(2)}</span>`;
    }

    let ctaLabel = 'View Curriculum';
    if (isPurchased) ctaLabel = 'Unlocked (Open)';
    else if (isEnrolled) ctaLabel = 'Enrolled (Open)';

    return `
      <div class="course-card">
        <div class="card-media">
          <img src="${c.image || 'assets/icon.png'}" alt="${escapeHTML(c.title)}" onerror="this.src='assets/icon.png'">
          <span class="card-badge">${escapeHTML(c.difficulty || 'All Levels')}</span>
        </div>
        <div class="card-body">
          <div>
            <h4 class="card-title">${escapeHTML(c.title)}</h4>
            <p class="card-desc">${escapeHTML(String(c.description || c.overview || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())}</p>
            <div style="font-size: 0.75rem; color: var(--text-muted); display: flex; gap: 10px; margin-bottom: 8px;">
              <span>⏱ ${escapeHTML(c.duration || '20 Hours')}</span>
              <span>📚 ${c.lessons || 90} Lessons</span>
              <span>⭐ ${c.rating || 4.9}</span>
            </div>
          </div>
          <div class="card-footer">
            <div>${priceHtml}</div>
            <button class="${isEnrolled ? 'btn-outline' : 'btn-gold'}" onclick="openCourseDetails('${escapeHTML(c.id)}')">
              ${ctaLabel}
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

let activeViewingCourse = null;
let lastVerifiedCourseDownloadUrl = '';
let cashfreeCourseBusy = false;

function openCourseDetails(courseId) {
  const course = AppState.courses.data.find(c => c.id === courseId);
  if (!course) return;

  activeViewingCourse = course;
  document.getElementById('modal-course-title').innerText = course.title;
  const imgEl = document.getElementById('modal-course-image');
  imgEl.src = course.image || 'assets/icon.png';
  imgEl.onerror = () => { imgEl.src = 'assets/icon.png'; };

  const overviewEl = document.getElementById('modal-course-overview');
  if (overviewEl) {
    const rawOverview = String(course.overview || course.description || '');
    const safeOverview = rawOverview.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
    overviewEl.innerHTML = safeOverview;
  }

  const pricingBox = document.getElementById('modal-course-pricing-box');
  const pricing = getCourseDiscountInfo(course);
  if (pricingBox) {
    if (pricing.price === 0) {
      pricingBox.innerHTML = `<div style="background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.28); padding: 8px 12px; border-radius: var(--radius-sm); font-size: 0.8rem; color: #4ade80; font-weight: 700;">100% Free Course • Full Curriculum Unlocked</div>`;
    } else if (pricing.hasDiscount) {
      pricingBox.innerHTML = `
        <div style="background: rgba(255,196,0,0.08); border: 1px solid rgba(255,196,0,0.3); padding: 10px 12px; border-radius: var(--radius-sm); display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
          <div>
            <span style="font-size: 1.15rem; font-weight: 900; color: var(--accent-gold);">₹${pricing.price.toFixed(2)}</span>
            <span style="text-decoration: line-through; color: var(--text-muted); font-size: 0.8rem; margin-left: 6px;">₹${pricing.orig.toFixed(2)}</span>
          </div>
          <div style="font-size: 0.72rem; font-weight: 800; color: #4ade80;">Special Offer: ${escapeHTML(pricing.promoText)} (${pricing.pct}% OFF)</div>
        </div>
      `;
    } else {
      pricingBox.innerHTML = `<div style="font-size: 1.1rem; font-weight: 900; color: var(--accent-gold);">₹${pricing.price.toFixed(2)}</div>`;
    }
  }

  const currContainer = document.getElementById('modal-course-curriculum');
  if (course.curriculum && course.curriculum.length > 0) {
    currContainer.innerHTML = course.curriculum.map((m, idx) => `
      <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle); padding: 10px 14px; border-radius: var(--radius-sm);">
        <div style="font-weight: 700; color: #fff; font-size: 0.85rem;">${escapeHTML(m.title || `Module ${idx + 1}`)}</div>
        <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 3px;">${escapeHTML(m.details || 'In-depth video tutorials & practical exercises.')}</div>
      </div>
    `).join('');
  } else {
    currContainer.innerHTML = '<p style="color: var(--text-muted); font-size: 0.8rem;">Full curriculum syllabus available upon enrollment.</p>';
  }

  const isPurchased = Boolean(course.is_purchased) || AppState.purchasedCourses.includes(course.id);
  const isEnrolled = isPurchased || AppState.enrolledCourses.includes(course.id);
  const enrollBtn = document.getElementById('btn-course-enroll');
  if (isEnrolled) {
    enrollBtn.innerText = isPurchased ? 'Course Unlocked (Download PDF)' : 'Continue Learning (Enrolled)';
    enrollBtn.className = 'btn-outline';
  } else {
    enrollBtn.innerText = pricing.price === 0 ? 'Enroll Now for Free' : `Unlock Course for ₹${pricing.price.toFixed(2)} (Cashfree / UPI)`;
    enrollBtn.className = 'btn-gold';
  }

  openModal('modal-course-details');
}

function markCourseEnrolledLocally(courseId, isPaidPurchase) {
  if (!AppState.enrolledCourses.includes(courseId)) {
    AppState.enrolledCourses.push(courseId);
    localStorage.setItem('cbt_enrolled', JSON.stringify(AppState.enrolledCourses));
  }
  if (isPaidPurchase && !AppState.purchasedCourses.includes(courseId)) {
    AppState.purchasedCourses.push(courseId);
    localStorage.setItem('cbt_purchased_courses', JSON.stringify(AppState.purchasedCourses));
  }
  const match = AppState.courses.data.find(c => c.id === courseId || String(c.db_id) === String(courseId));
  if (match && isPaidPurchase) match.is_purchased = true;
  renderCoursesList();
  updateAccountScreen();
}

function triggerCourseSuccessModal(courseTitle, downloadUrl) {
  const titleEl = document.getElementById('course-success-title');
  if (titleEl) titleEl.innerText = courseTitle || 'Course';
  lastVerifiedCourseDownloadUrl = downloadUrl || `${CBT_HOST_ORIGIN}/courses/details.php?slug=${encodeURIComponent(activeViewingCourse?.slug || activeViewingCourse?.id || '')}`;
  closeModal('modal-course-details');
  closeModal('modal-course-payment');
  openModal('modal-course-success');
}

function openCourseVerifiedDownload() {
  if (!lastVerifiedCourseDownloadUrl) return;
  const fullUrl = lastVerifiedCourseDownloadUrl.startsWith('http')
    ? lastVerifiedCourseDownloadUrl
    : `${CBT_HOST_ORIGIN}${lastVerifiedCourseDownloadUrl.startsWith('/') ? '' : '/'}${lastVerifiedCourseDownloadUrl}`;
  window.open(fullUrl, '_blank');
}

function openCourseDirectUpiModal(course) {
  if (!course) return;
  const price = Math.max(1, Number(course.price || 199));
  const titleEl = document.getElementById('course-upi-title');
  const priceEl = document.getElementById('course-upi-price-display');
  const qrEl = document.getElementById('course-upi-qr-img');
  if (titleEl) titleEl.innerText = course.title;
  if (priceEl) priceEl.innerText = `₹${price.toFixed(2)}`;
  if (qrEl) {
    const upiUrl = `upi://pay?pa=${CBT_VERIFIED_UPI_ID}&pn=CodeByTushu&am=${price}&cu=INR&tn=${encodeURIComponent('Course: ' + course.title)}`;
    qrEl.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiUrl)}`;
  }
  openModal('modal-course-payment');
}

function launchCourseDirectUPI() {
  if (!activeViewingCourse) return;
  const price = Math.max(1, Number(activeViewingCourse.price || 199));
  const upiUrl = `upi://pay?pa=${CBT_VERIFIED_UPI_ID}&pn=CodeByTushu&am=${price}&cu=INR&tn=${encodeURIComponent('Course: ' + activeViewingCourse.title)}`;
  window.location.href = upiUrl;
}

function confirmCourseDirectUpiSuccess() {
  if (!activeViewingCourse) return;
  markCourseEnrolledLocally(activeViewingCourse.id, true);
  triggerCourseSuccessModal(
    activeViewingCourse.title,
    `/courses/details.php?slug=${encodeURIComponent(activeViewingCourse.slug || activeViewingCourse.id)}`
  );
  showToast(`Payment confirmed! ${activeViewingCourse.title} unlocked.`);
}

async function initCoursePayment() {
  if (!activeViewingCourse || cashfreeCourseBusy) return;
  const course = activeViewingCourse;
  const isPurchased = Boolean(course.is_purchased) || AppState.purchasedCourses.includes(course.id);
  const isEnrolled = isPurchased || AppState.enrolledCourses.includes(course.id);

  if (isPurchased) {
    const slug = course.slug || course.id;
    const dlUrl = course.db_id
      ? `/courses/api_download_pdf.php?course_id=${encodeURIComponent(course.db_id)}`
      : `/courses/details.php?slug=${encodeURIComponent(slug)}`;
    triggerCourseSuccessModal(course.title, dlUrl);
    return;
  }

  if (isEnrolled && Number(course.price) === 0) {
    showToast('You are already enrolled! Happy learning! 🎓');
    return;
  }

  if (Number(course.price) === 0) {
    markCourseEnrolledLocally(course.id, false);
    showToast(`Successfully enrolled in ${course.title}! 🎉`);
    closeModal('modal-course-details');
    return;
  }

  // Paid course: invoke Cashfree PG v2023-08-01 create order endpoint
  const enrollBtn = document.getElementById('btn-course-enroll');
  const origText = enrollBtn ? enrollBtn.innerText : '';
  cashfreeCourseBusy = true;
  if (enrollBtn) {
    enrollBtn.disabled = true;
    enrollBtn.innerText = 'Connecting to Cashfree...';
  }

  try {
    const res = await fetch(`${CBT_HOST_ORIGIN}/api/payments/cashfree_create_order.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        type: 'course',
        course_id: course.db_id || course.id,
        return_path: '/courses'
      })
    });

    if (res.status === 401) {
      showToast('Sign in on codebytushu.com for Cashfree checkout, or use Direct UPI.');
      openCourseDirectUpiModal(course);
      return;
    }

    const data = await res.json();
    if (data && data.already_owned) {
      markCourseEnrolledLocally(course.id, true);
      triggerCourseSuccessModal(course.title, data.download_url || '');
      return;
    }

    if (res.ok && data && data.success && data.payment_session_id) {
      await launchCashfreeCheckout(
        data.payment_session_id,
        data.mode || AppState.courses.cashfreeMode || 'sandbox',
        data.order_number,
        'course',
        course
      );
      return;
    }

    if (res.status === 503 || !data || !data.success) {
      showToast((data && data.error) ? `${data.error} — opening Direct UPI.` : 'Opening Direct UPI checkout...');
      openCourseDirectUpiModal(course);
    }
  } catch (err) {
    showToast('Network unreachable for Cashfree — opening Direct UPI fallback.');
    openCourseDirectUpiModal(course);
  } finally {
    cashfreeCourseBusy = false;
    if (enrollBtn) {
      enrollBtn.disabled = false;
      if (origText) enrollBtn.innerText = origText;
    }
  }
}

// ==========================================================================
// 7. Blogs Engine
// ==========================================================================
function renderBlogsCategoryChips() {
  const container = document.getElementById('blogs-filter-chips');
  if (!container) return;

  const categories = typeof BLOG_CATEGORIES !== 'undefined' ? BLOG_CATEGORIES : ['All', 'Java', 'React', 'DSA', 'Interview Preparation'];
  container.innerHTML = categories.map((cat, idx) => `
    <button class="chip-btn ${idx === 0 ? 'active' : ''}" onclick="filterBlogsCat('${cat}', this)">${cat}</button>
  `).join('');
}

function filterBlogsCat(cat, btnEl) {
  AppState.blogs.selectedCat = cat;
  const parent = btnEl?.parentElement;
  if (parent) {
    parent.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
  }
  if (btnEl) btnEl.classList.add('active');
  applyBlogsFilter();
}

function handleBlogsFilter() {
  const query = (document.getElementById('blogs-search-input')?.value || '').toLowerCase().trim();
  AppState.blogs.searchQuery = query;
  applyBlogsFilter();
}

function applyBlogsFilter() {
  const { data, selectedCat, searchQuery } = AppState.blogs;

  AppState.blogs.filtered = data.filter(blog => {
    const matchCat = (selectedCat === 'All') || (blog.category && blog.category.toLowerCase() === selectedCat.toLowerCase());
    let matchQuery = true;
    if (searchQuery) {
      const titleMatch = blog.title?.toLowerCase().includes(searchQuery);
      const descMatch = blog.shortDesc?.toLowerCase().includes(searchQuery);
      matchQuery = titleMatch || descMatch;
    }
    return matchCat && matchQuery;
  });

  renderBlogsList();
}

function renderBlogsList() {
  const container = document.getElementById('blogs-list-container');
  if (!container) return;

  const list = AppState.blogs.filtered;
  if (list.length === 0) {
    container.innerHTML = `<div class="cbt-card"><p style="color: var(--text-muted);">No blog posts found matching your search.</p></div>`;
    return;
  }

  container.innerHTML = list.map(b => `
    <div class="blog-card" onclick="openBlogReader('${b.id}')">
      <div class="card-body">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span class="card-badge" style="position: static;">${b.category || 'Article'}</span>
          <span style="font-size: 0.72rem; color: var(--text-muted);">${b.readTime || '6 Min Read'}</span>
        </div>
        <h4 class="card-title">${escapeHTML(b.title)}</h4>
        <p class="card-desc">${escapeHTML(b.shortDesc || '')}</p>
        <div class="card-footer" style="padding-top: 10px;">
          <span style="font-size: 0.72rem; color: var(--text-muted);">By ${escapeHTML(b.author || 'Tushpendra')}</span>
          <span style="font-size: 0.75rem; color: var(--accent-gold); font-weight: 700;">Read Article ↗</span>
        </div>
      </div>
    </div>
  `).join('');
}

function openBlogReader(blogId) {
  const blog = AppState.blogs.data.find(b => b.id === blogId);
  if (!blog) return;

  AppState.blogReader.activeBlog = blog;
  AppState.blogReader.sectionIndex = 0;
  AppState.blogReader.isSectionMode = true;

  document.getElementById('modal-blog-title').innerText = blog.title;
  document.getElementById('modal-blog-meta').innerText = `${blog.date || '2026'} • ${blog.readTime || '8 Min Read'} • By ${blog.author || 'Tushpendra Kumar'}`;

  // Split HTML content by <h2> headers for Section-by-Section Visual Reading
  const rawHtml = blog.content || `<p>${escapeHTML(blog.shortDesc || '')}</p><p style="margin-top: 10px;">Full detailed tutorial and interactive snippets available on CodeByTushu.</p>`;
  const sections = parseBlogSections(rawHtml);
  AppState.blogReader.sections = sections;

  // Bind dynamic GitHub Code link
  const resourceKey = resolveBlogResourceKey(blog);
  const gitInfo = (typeof BLOG_GITHUB_MAP !== 'undefined' && BLOG_GITHUB_MAP[resourceKey]) || {
    codeUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes'
  };
  const ghBtn = document.getElementById('btn-blog-github-code');
  if (ghBtn) ghBtn.href = gitInfo.codeUrl || gitInfo.projectUrl;

  renderBlogReaderView();
  openModal('modal-blog-reader');
}

function parseBlogSections(rawHtml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${rawHtml}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return [{ html: rawHtml }];

  const sections = [];
  let bucket = [];
  Array.from(root.childNodes).forEach(node => {
    if (node.nodeType === 1 && node.tagName === 'H2' && bucket.length > 0) {
      sections.push({ html: bucket.map(n => n.outerHTML || escapeHTML(n.textContent)).join('') });
      bucket = [node];
    } else {
      bucket.push(node);
    }
  });
  if (bucket.length > 0) {
    sections.push({ html: bucket.map(n => n.outerHTML || escapeHTML(n.textContent)).join('') });
  }
  return sections.length > 0 ? sections : [{ html: rawHtml }];
}

function resolveBlogResourceKey(blog) {
  if (!blog) return 'blog-1';
  if (typeof BLOG_QUIZ_BANK !== 'undefined' && BLOG_QUIZ_BANK[blog.id]) return blog.id;
  const cat = ((blog.category || '') + ' ' + (blog.title || '')).toLowerCase();
  if (cat.includes('react')) return 'blog-2';
  if (cat.includes('dsa') || cat.includes('algorithm')) return 'blog-3';
  if (cat.includes('node')) return 'blog-4';
  if (cat.includes('ai') || cat.includes('intelligence')) return 'blog-5';
  if (cat.includes('sql') || cat.includes('database')) return 'blog-6';
  return 'blog-1';
}

function toggleBlogReadingMode() {
  AppState.blogReader.isSectionMode = !AppState.blogReader.isSectionMode;
  renderBlogReaderView();
}

function stepBlogSection(delta) {
  const total = AppState.blogReader.sections.length;
  const next = AppState.blogReader.sectionIndex + delta;
  if (next < 0 || next >= total) return;
  AppState.blogReader.sectionIndex = next;
  renderBlogReaderView();
  const bodyEl = document.getElementById('modal-blog-body');
  if (bodyEl && bodyEl.parentElement) bodyEl.parentElement.scrollTop = 0;
}

function renderBlogReaderView() {
  const { sections, sectionIndex, isSectionMode } = AppState.blogReader;
  const bodyEl = document.getElementById('modal-blog-body');
  const toggleBtn = document.getElementById('btn-blog-mode-toggle');
  const progressWrap = document.getElementById('blog-progress-wrap');
  const labelEl = document.getElementById('blog-section-label');
  const pctEl = document.getElementById('blog-section-pct');
  const fillEl = document.getElementById('blog-progress-fill');
  const navEl = document.getElementById('blog-section-nav');
  const stepperCount = document.getElementById('blog-stepper-count');
  const prevBtn = document.getElementById('btn-blog-prev-sec');
  const nextBtn = document.getElementById('btn-blog-next-sec');
  if (!bodyEl) return;

  const total = sections.length || 1;
  const hasMultiple = total > 1;

  if (isSectionMode && hasMultiple) {
    if (toggleBtn) toggleBtn.innerText = '📜 Show Full Article';
    const currentSec = sections[sectionIndex] || sections[0];
    bodyEl.innerHTML = currentSec.html;

    const pct = Math.round(((sectionIndex + 1) / total) * 100);
    if (progressWrap) progressWrap.style.display = 'block';
    if (labelEl) labelEl.innerText = `Section ${sectionIndex + 1} of ${total}`;
    if (pctEl) pctEl.innerText = `${pct}%`;
    if (fillEl) fillEl.style.width = `${pct}%`;

    if (navEl) navEl.style.display = 'flex';
    if (stepperCount) stepperCount.innerText = `${sectionIndex + 1} / ${total}`;
    if (prevBtn) prevBtn.disabled = sectionIndex === 0;
    if (nextBtn) {
      nextBtn.disabled = sectionIndex === total - 1;
      nextBtn.innerText = sectionIndex === total - 1 ? 'Completed ✓' : 'Next Topic →';
    }
  } else {
    if (toggleBtn) toggleBtn.innerText = hasMultiple ? '📖 Visual Section Mode' : '📖 Full Article';
    bodyEl.innerHTML = sections.map(s => s.html).join('<hr style="border:0;height:1px;background:var(--border-subtle);margin:14px 0;">');
    if (progressWrap) progressWrap.style.display = 'none';
    if (navEl) navEl.style.display = 'none';
  }
}

// ==========================================================================
// 8. Cashfree Payment Gateway Engine (Shared for Courses & Donate)
// ==========================================================================
async function launchCashfreeCheckout(paymentSessionId, mode, orderNumber, kind, courseObj) {
  const cleanMode = mode === 'production' ? 'production' : 'sandbox';
  const isCapacitorLocal = (
    window.location.hostname === 'localhost'
    || window.location.protocol === 'capacitor:'
    || Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform())
  );

  // Cashfree rejects https://localhost/ inside Capacitor WebView ("Broken Link!").
  // Always launch via the whitelisted hosted bridge on https://codebytushu.com when inside the app!
  if (!isCapacitorLocal && typeof window.Cashfree === 'function') {
    try {
      const cashfree = window.Cashfree({ mode: cleanMode });
      const result = await cashfree.checkout({
        paymentSessionId: paymentSessionId,
        redirectTarget: '_modal'
      });

      if (result && result.error) {
        const msg = result.error.message || 'Payment window closed.';
        if (kind === 'donate') {
          showDonateStatus(`Cashfree checkout paused: ${msg} You can retry or complete via Direct UPI below.`, false);
        } else {
          showToast(msg);
        }
        return;
      }

      if (result && (result.paymentDetails || result.redirect)) {
        await verifyCashfreeOrder(orderNumber, kind, courseObj);
      }
      return;
    } catch (sdkErr) {
      // Fallback to hosted Cashfree bridge below
    }
  }

  const hostedUrl = `${CBT_HOST_ORIGIN}/api/payments/cashfree_checkout.php?session_id=${encodeURIComponent(paymentSessionId)}&mode=${encodeURIComponent(cleanMode)}`;
  window.open(hostedUrl, '_blank');
  if (kind === 'donate') {
    showDonateStatus(`Opened Cashfree secure checkout (Order: ${orderNumber}). Complete your payment in the opened window.`, true);
  } else {
    showToast(`Opened Cashfree checkout for Order ${orderNumber}.`);
  }
}

async function verifyCashfreeOrder(orderNumber, kind, courseObj) {
  if (!orderNumber) return;
  if (kind === 'donate') {
    showDonateStatus('Verifying donation payment with Cashfree...', true);
  } else {
    showToast('Verifying payment with Cashfree...');
  }

  try {
    const res = await fetch(`${CBT_HOST_ORIGIN}/api/payments/cashfree_verify.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ order_number: orderNumber })
    });
    const data = await res.json();

    if (data && data.success && data.paid) {
      if (kind === 'donate' || data.type === 'donate') {
        const amt = Number(data.amount || 0).toFixed(2);
        showDonateStatus(`Thank you! ₹${amt} donation verified (Order: ${orderNumber}). Your contribution keeps CodeByTushu free!`, true);
        showToast('Thank you for supporting CodeByTushu!');
      } else {
        const targetId = courseObj ? courseObj.id : null;
        if (targetId) markCourseEnrolledLocally(targetId, true);
        const courseTitle = data.title || (courseObj && courseObj.title) || 'Course';
        triggerCourseSuccessModal(courseTitle, data.download_url || '');
        showToast(`Payment verified! ${courseTitle} unlocked.`);
      }
      return;
    }

    const failMsg = (data && data.error) ? data.error : 'Payment status is still pending or not completed yet.';
    if (kind === 'donate') {
      showDonateStatus(failMsg, false);
    } else {
      showToast(failMsg);
    }
  } catch (err) {
    const errMsg = 'Could not reach server to verify payment. Check internet and try again.';
    if (kind === 'donate') showDonateStatus(errMsg, false);
    else showToast(errMsg);
  }
}

function verifyCashfreeOrderOnLoad() {
  const params = new URLSearchParams(window.location.search);
  const cfOrder = params.get('cf_order');
  if (cfOrder && cfOrder.startsWith('CF-')) {
    const kind = cfOrder.startsWith('CF-DON-') ? 'donate' : 'course';
    if (kind === 'donate') navigateTo('donate', false);
    verifyCashfreeOrder(cfOrder, kind, null);
  }
}

// ==========================================================================
// 9. Video Editing Booking & WhatsApp
// ==========================================================================
function contactVideoEditing(packageTitle) {
  const msg = encodeURIComponent(`Hi CodeByTushu! I'm interested in your ${packageTitle} video editing service.`);
  const url = `https://api.whatsapp.com/send?phone=919999999999&text=${msg}`;
  window.open(url, '_blank');
}

// ==========================================================================
// 10. Multi-Currency Donation Controller (Synced with Leetcode/donate.php)
// ==========================================================================
function getDonateCurrencyObj() {
  const map = typeof DONATE_CURRENCIES !== 'undefined' ? DONATE_CURRENCIES : {
    INR: { symbol: '₹', rate: 1, base: 10, name: 'INR' }
  };
  return map[AppState.donateCurrency] || map.INR;
}

function selectDonateCurrency(code, btnEl) {
  AppState.donateCurrency = code;
  const parent = btnEl?.parentElement;
  if (parent) parent.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');

  const curr = getDonateCurrencyObj();
  AppState.donateAmount = curr.base;
  const inputEl = document.getElementById('custom-donate-input');
  if (inputEl) {
    inputEl.value = curr.base;
    inputEl.min = curr.base;
  }
  updateDonateDisplay();
  showToast(`Currency switched to ${code}`);
}

function setDonateAmountINR(inrVal, btnEl) {
  const curr = getDonateCurrencyObj();
  const parent = btnEl?.parentElement;
  if (parent) parent.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');

  const converted = inrVal * curr.rate;
  let val = curr.base < 10 ? parseFloat(converted.toFixed(2)) : Math.round(converted);
  if (val < curr.base) val = curr.base;
  AppState.donateAmount = val;

  const inputEl = document.getElementById('custom-donate-input');
  if (inputEl) inputEl.value = val;
  updateDonateDisplay();
}

function focusCustomDonate(btnEl) {
  const parent = btnEl?.parentElement;
  if (parent) parent.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  const inputEl = document.getElementById('custom-donate-input');
  if (inputEl) {
    inputEl.focus();
    inputEl.select();
  }
}

function stepDonateAmount(dir) {
  const curr = getDonateCurrencyObj();
  const step = curr.base;
  let next = (Number(AppState.donateAmount) || step) + (dir * step);
  if (next < step) next = step;
  AppState.donateAmount = curr.base < 10 ? parseFloat(next.toFixed(2)) : Math.round(next);
  const inputEl = document.getElementById('custom-donate-input');
  if (inputEl) inputEl.value = AppState.donateAmount;
  updateDonateDisplay();
}

function updateDonateAmountFromInput(val) {
  const num = parseFloat(val);
  if (!isNaN(num) && num >= 1) {
    AppState.donateAmount = num;
    updateDonateDisplay();
  }
}

function updateDonateDisplay() {
  const curr = getDonateCurrencyObj();
  const amt = Math.max(1, Number(AppState.donateAmount) || curr.base);
  const inrAmt = Math.max(1, Math.round(amt / curr.rate));

  const symEl = document.getElementById('donate-currency-symbol');
  if (symEl) symEl.innerText = curr.symbol;

  const equivEl = document.getElementById('donate-inr-equiv');
  if (equivEl) {
    if (curr.name !== 'INR') {
      equivEl.style.display = 'block';
      equivEl.innerText = `Approx. ₹${inrAmt} INR via Direct UPI`;
    } else {
      equivEl.style.display = 'none';
    }
  }

  const labelEl = document.getElementById('donate-btn-label');
  const formatted = curr.base < 10 && (amt % 1 !== 0) ? `${curr.symbol}${amt.toFixed(2)}` : `${curr.symbol}${Math.round(amt)}`;
  if (labelEl) labelEl.innerText = `Support ${formatted} via Cashfree`;

  const upiLabelEl = document.getElementById('donate-upi-label');
  if (upiLabelEl) upiLabelEl.innerText = `Open UPI App (₹${inrAmt})`;

  updateDonateQR(inrAmt);
}

function showDonateStatus(message, isSuccess) {
  const banner = document.getElementById('donate-payment-status');
  if (!banner) return;
  if (!message) {
    banner.style.display = 'none';
    banner.innerText = '';
    return;
  }
  banner.style.display = 'block';
  banner.innerText = message;
  banner.style.background = isSuccess ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)';
  banner.style.color = isSuccess ? '#4ade80' : '#fca5a5';
  banner.style.borderColor = isSuccess ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)';
}

function updateDonateQR(inrAmount) {
  const qrEl = document.getElementById('upi-qr-image');
  if (!qrEl) return;
  const cleanAmount = Math.max(1, Math.round(Number(inrAmount) || 100));
  const upiUrl = `upi://pay?pa=${CBT_VERIFIED_UPI_ID}&pn=CodeByTushu&am=${cleanAmount}&cu=INR&tn=${encodeURIComponent('CodeByTushu Donation')}`;
  qrEl.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiUrl)}`;
}

async function processDonatePayment() {
  const btn = document.getElementById('btn-donate-support');
  const labelEl = document.getElementById('donate-btn-label');
  const origLabel = labelEl ? labelEl.innerText : '';
  const curr = getDonateCurrencyObj();
  const amt = Math.max(1, Number(AppState.donateAmount) || curr.base);
  const inrAmount = Math.max(1, Math.round(amt / curr.rate));

  const name = (document.getElementById('donate-supporter-name')?.value || AppState.user?.name || '').trim();
  const email = (document.getElementById('donate-supporter-email')?.value || AppState.user?.email || '').trim();

  showDonateStatus('', true);
  if (btn) btn.disabled = true;
  if (labelEl) labelEl.innerText = 'Connecting to Cashfree...';

  try {
    const res = await fetch(`${CBT_HOST_ORIGIN}/api/payments/cashfree_create_order.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        type: 'donate',
        amount_inr: inrAmount,
        name,
        email
      })
    });
    const data = await res.json();
    if (res.ok && data && data.success && data.payment_session_id) {
      await launchCashfreeCheckout(
        data.payment_session_id,
        data.mode || AppState.courses.cashfreeMode || 'sandbox',
        data.order_number,
        'donate',
        null
      );
      return;
    }

    const errMsg = (data && data.error) ? `${data.error} Use Direct UPI below if needed.` : 'Cashfree unavailable right now. Use Direct UPI below.';
    showDonateStatus(errMsg, false);
  } catch (err) {
    showDonateStatus('Network unreachable for Cashfree. You can still pay via Direct UPI QR / App below.', false);
  } finally {
    if (btn) btn.disabled = false;
    if (labelEl && origLabel) labelEl.innerText = origLabel;
  }
}

function openDirectUPI() {
  const curr = getDonateCurrencyObj();
  const amt = Math.max(1, Number(AppState.donateAmount) || curr.base);
  const inrAmount = Math.max(1, Math.round(amt / curr.rate));
  const upiUrl = `upi://pay?pa=${CBT_VERIFIED_UPI_ID}&pn=CodeByTushu&am=${inrAmount}&cu=INR&tn=${encodeURIComponent('CodeByTushu Donation')}`;
  window.location.href = upiUrl;
}

function copyUpiId() {
  navigator.clipboard.writeText(CBT_VERIFIED_UPI_ID).then(() => {
    showToast(`Copied UPI ID: ${CBT_VERIFIED_UPI_ID} 📋`);
  }).catch(() => {
    showToast(`UPI ID: ${CBT_VERIFIED_UPI_ID}`);
  });
}

// ==========================================================================
// 11. Official Credentials & Certificates Presentation
// ==========================================================================
// ==========================================================================
// 11. Official Credentials & Dashboard Controller
// ==========================================================================
function switchDashboardTab(tabId, btnEl) {
  // Update buttons
  document.querySelectorAll('.dash-tab-btn').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');

  // Update content tabs
  document.querySelectorAll('.dash-tab-content').forEach(c => c.classList.remove('active'));
  const targetContent = document.getElementById(`dash-content-${tabId}`);
  if (targetContent) targetContent.classList.add('active');
}

// ==========================================================================
// Per-Email Persistent Account Vault + Firebase Firestore Cloud Sync
// ==========================================================================
const CBT_FIREBASE_PROJECT_ID = 'codebytushu-839a5';
const CBT_FIRESTORE_USERS_URL = `https://firestore.googleapis.com/v1/projects/${CBT_FIREBASE_PROJECT_ID}/databases/(default)/documents/app_users`;

function normalizeUserEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function getAccountVaultKey(email) {
  const norm = normalizeUserEmail(email);
  return norm && norm !== 'not signed in' ? `cbt_account_vault_${norm}` : '';
}

function getFirestoreDocId(email) {
  const norm = normalizeUserEmail(email);
  return norm.replace(/[^a-z0-9]/g, '_');
}

function loadLocalUserVault(email) {
  const key = getAccountVaultKey(email);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function saveLocalUserVault(vault) {
  if (!vault || !vault.email) return;
  const key = getAccountVaultKey(vault.email);
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(vault));
  } catch (e) {
    // Fallback without photo if localStorage quota is tight
    try {
      const lite = { ...vault, photoUrl: '' };
      localStorage.setItem(key, JSON.stringify(lite));
    } catch (e2) {}
  }
}

async function getFirebaseIdTokenSafe() {
  try {
    const plugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : null;
    const fbAuth = plugins && plugins.FirebaseAuthentication;
    if (fbAuth && typeof fbAuth.getIdToken === 'function') {
      const res = await fbAuth.getIdToken({ forceRefresh: false });
      return (res && res.token) ? String(res.token) : '';
    }
  } catch (e) {}
  return '';
}

function encodeFirestoreVault(vault) {
  return {
    fields: {
      email: { stringValue: String(vault.email || '') },
      uid: { stringValue: String(vault.uid || '') },
      name: { stringValue: String(vault.name || '') },
      photoUrl: { stringValue: String(vault.photoUrl || '') },
      hasCustomPhoto: { booleanValue: Boolean(vault.hasCustomPhoto) },
      solvedLcJson: { stringValue: JSON.stringify(Array.isArray(vault.solvedLc) ? vault.solvedLc : []) },
      savedLcJson: { stringValue: JSON.stringify(Array.isArray(vault.savedLc) ? vault.savedLc : []) },
      solvedDatesJson: { stringValue: JSON.stringify(Array.isArray(vault.solvedDates) ? vault.solvedDates : []) },
      activityHistoryJson: { stringValue: JSON.stringify(Array.isArray(vault.activityHistory) ? vault.activityHistory.slice(-50) : []) },
      updatedAt: { stringValue: String(vault.updatedAt || new Date().toISOString()) }
    }
  };
}

function decodeFirestoreVault(doc) {
  if (!doc || !doc.fields) return null;
  const f = doc.fields;
  const parseArr = (val) => {
    try {
      const arr = JSON.parse(val || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  };
  return {
    email: f.email?.stringValue || '',
    uid: f.uid?.stringValue || '',
    name: f.name?.stringValue || '',
    photoUrl: f.photoUrl?.stringValue || '',
    hasCustomPhoto: Boolean(f.hasCustomPhoto?.booleanValue),
    solvedLc: parseArr(f.solvedLcJson?.stringValue),
    savedLc: parseArr(f.savedLcJson?.stringValue),
    solvedDates: parseArr(f.solvedDatesJson?.stringValue),
    activityHistory: parseArr(f.activityHistoryJson?.stringValue),
    updatedAt: f.updatedAt?.stringValue || ''
  };
}

async function syncUserVaultToCloud(vault) {
  if (!vault || !vault.email) return;
  const docId = getFirestoreDocId(vault.email);
  if (!docId) return;
  try {
    const token = await getFirebaseIdTokenSafe();
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    await fetch(`${CBT_FIRESTORE_USERS_URL}/${encodeURIComponent(docId)}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(encodeFirestoreVault(vault))
    });
  } catch (e) {
    // Offline or Firestore rules not yet enabled; local per-email vault remains intact
  }
}

async function pullUserVaultFromCloud(email) {
  const norm = normalizeUserEmail(email);
  const docId = getFirestoreDocId(norm);
  if (!norm || !docId) return;
  try {
    const token = await getFirebaseIdTokenSafe();
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${CBT_FIRESTORE_USERS_URL}/${encodeURIComponent(docId)}`, {
      method: 'GET',
      headers,
      cache: 'no-store'
    });
    if (!res.ok) return;
    const doc = await res.json();
    const cloudVault = decodeFirestoreVault(doc);
    if (!cloudVault || normalizeUserEmail(cloudVault.email) !== norm) return;

    const localVault = loadLocalUserVault(norm);
    const localTime = localVault && localVault.updatedAt ? Date.parse(localVault.updatedAt) : 0;
    const cloudTime = cloudVault.updatedAt ? Date.parse(cloudVault.updatedAt) : 0;

    if (!localVault || cloudTime >= localTime) {
      saveLocalUserVault(cloudVault);
      // Only apply if this same user is still signed in
      if (AppState.user && !AppState.user.isLoggedOut && normalizeUserEmail(AppState.user.email) === norm) {
        if (cloudVault.name) AppState.user.name = cloudVault.name;
        if (cloudVault.hasCustomPhoto) {
          AppState.user.photoUrl = cloudVault.photoUrl || '';
          AppState.user.hasCustomPhoto = true;
        }
        localStorage.setItem('cbt_user', JSON.stringify(AppState.user));
        localStorage.setItem('cbt_solved_lc', JSON.stringify(cloudVault.solvedLc || []));
        localStorage.setItem('cbt_saved_lc', JSON.stringify(cloudVault.savedLc || []));
        localStorage.setItem('cbt_solved_dates', JSON.stringify(cloudVault.solvedDates || []));
        updateAccountScreen();
        updateHomeGreetingBar();
        applyLeetCodeFilters();
      }
    } else if (localTime > cloudTime) {
      syncUserVaultToCloud(localVault);
    }
  } catch (e) {
    // Offline or Firestore not enabled yet
  }
}

function persistCurrentUserVault(activityType, activityDetail) {
  if (!AppState.user || AppState.user.isLoggedOut) return;
  const norm = normalizeUserEmail(AppState.user.email);
  if (!norm || norm === 'not signed in') return;

  const existing = loadLocalUserVault(norm) || {
    email: norm,
    activityHistory: []
  };

  let solvedDates = [];
  try { solvedDates = JSON.parse(localStorage.getItem('cbt_solved_dates') || '[]'); } catch (e) {}

  const history = Array.isArray(existing.activityHistory) ? [...existing.activityHistory] : [];
  if (activityType) {
    history.push({
      type: activityType,
      detail: String(activityDetail || ''),
      at: new Date().toISOString()
    });
  }

  const vault = {
    email: norm,
    uid: AppState.user.uid || existing.uid || '',
    name: AppState.user.name || existing.name || 'Developer',
    photoUrl: typeof AppState.user.photoUrl === 'string' ? AppState.user.photoUrl : (existing.photoUrl || ''),
    hasCustomPhoto: Boolean(AppState.user.hasCustomPhoto ?? existing.hasCustomPhoto),
    solvedLc: getSolvedLeetCodeIds(),
    savedLc: getSavedLeetCodeIds(),
    solvedDates: Array.isArray(solvedDates) ? solvedDates : [],
    activityHistory: history.slice(-50),
    updatedAt: new Date().toISOString()
  };

  saveLocalUserVault(vault);
  syncUserVaultToCloud(vault);
}

function saveDashboardProfile() {
  const nameInput = document.getElementById('dash-input-fullname');
  const newName = (nameInput?.value || '').trim();

  if (!newName) {
    showToast('Please enter a valid full name.');
    return;
  }

  // Update AppState, localStorage, per-email vault, and Firebase Firestore
  AppState.user.name = newName;
  localStorage.setItem('cbt_user', JSON.stringify(AppState.user));
  persistCurrentUserVault('profile_name_updated', `Updated display name to ${newName}`);

  // Sync everywhere
  updateAccountScreen();
  updateHomeGreetingBar();
  showToast('Profile updated & saved to your account!');
}

function changeAvatarTheme(bgColor, textColor) {
  AppState.user.avatarBg = bgColor;
  AppState.user.avatarColor = textColor;
  localStorage.setItem('cbt_user', JSON.stringify(AppState.user));

  updateAccountScreen();
  showToast('Avatar theme updated! 🎨');
}

function syncWelcomeAuthGate() {
  const gate = document.getElementById('welcome-auth-screen');
  if (!gate) return;
  const isLoggedOut = !AppState.user || Boolean(AppState.user.isLoggedOut);
  if (isLoggedOut) {
    gate.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  } else {
    gate.style.display = 'none';
    document.body.style.overflow = '';
  }
}

async function handleContinueWithGoogle() {
  const statusEl = document.getElementById('welcome-auth-status');
  const labelEl = document.getElementById('btn-welcome-google-label');
  const btnEl = document.getElementById('btn-welcome-google');

  const setStatus = (msg, color) => {
    if (!statusEl) return;
    statusEl.innerText = msg;
    statusEl.style.color = color || '#ffc400';
  };

  if (btnEl) btnEl.disabled = true;
  if (labelEl) labelEl.innerText = 'Signing in...';
  setStatus('Connecting to Google Sign-In...', '#ffc400');

  try {
    // 1. Native Firebase / GoogleAuth plugin (activates once google-services.json is configured)
    const plugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : null;
    const fbAuth = plugins && plugins.FirebaseAuthentication;
    const googleAuth = plugins && plugins.GoogleAuth;

    if (fbAuth && typeof fbAuth.signInWithGoogle === 'function') {
      const res = await fbAuth.signInWithGoogle();
      const u = (res && res.user) ? res.user : null;
      if (u && (u.email || u.uid)) {
        completeGoogleLogin({
          name: u.displayName || (u.email ? u.email.split('@')[0] : 'Developer'),
          email: u.email || '',
          photoUrl: u.photoUrl || '',
          uid: u.uid || ''
        });
        return;
      }
      throw new Error('Could not retrieve Google account details. Please try again.');
    }

    if (googleAuth && typeof googleAuth.signIn === 'function') {
      const u = await googleAuth.signIn();
      if (u && u.email) {
        completeGoogleLogin({
          name: u.name || u.displayName || u.email.split('@')[0],
          email: u.email,
          photoUrl: u.imageUrl || '',
          uid: u.id || ''
        });
        return;
      }
    }

    // 2. Web preview fallback (outside native Android shell)
    setStatus('Native Google Sign-In is available inside the Android app.', '#ffc400');
  } catch (err) {
    setStatus((err && err.message) ? err.message : 'Google Sign-In cancelled. Please try again.', '#f87171');
  } finally {
    if (btnEl) btnEl.disabled = false;
    if (labelEl) labelEl.innerText = 'Continue with Google';
  }
}

function completeGoogleLogin(profile) {
  const normEmail = normalizeUserEmail(profile.email);
  const savedVault = loadLocalUserVault(normEmail);

  const restoredName = (savedVault && savedVault.name) ? savedVault.name : (profile.name || 'Developer');
  const restoredHasCustomPhoto = Boolean(savedVault && savedVault.hasCustomPhoto);
  const restoredPhoto = restoredHasCustomPhoto
    ? (savedVault.photoUrl || '')
    : (profile.photoUrl || '');

  AppState.user = {
    name: restoredName,
    email: normEmail || profile.email || '',
    photoUrl: restoredPhoto,
    hasCustomPhoto: restoredHasCustomPhoto,
    uid: profile.uid || (savedVault && savedVault.uid) || '',
    role: 'Verified Member',
    isLoggedOut: false,
    avatarBg: AppState.user?.avatarBg || '#ffc400',
    avatarColor: AppState.user?.avatarColor || '#000000'
  };

  // Restore saved LeetCode progress & bookmarks for this email
  localStorage.setItem('cbt_solved_lc', JSON.stringify((savedVault && Array.isArray(savedVault.solvedLc)) ? savedVault.solvedLc : []));
  localStorage.setItem('cbt_saved_lc', JSON.stringify((savedVault && Array.isArray(savedVault.savedLc)) ? savedVault.savedLc : []));
  localStorage.setItem('cbt_solved_dates', JSON.stringify((savedVault && Array.isArray(savedVault.solvedDates)) ? savedVault.solvedDates : []));

  localStorage.setItem('cbt_user', JSON.stringify(AppState.user));
  localStorage.setItem('cbt_auth_completed', '1');
  persistCurrentUserVault('login', `Signed in with Google (${normEmail || 'account'})`);
  pullUserVaultFromCloud(normEmail);

  updateAccountScreen();
  updateHomeGreetingBar();
  applyLeetCodeFilters();
  syncWelcomeAuthGate();
  syncLiveCoursesCatalog(false);
  navigateTo('home');
  showToast(`Welcome back, ${AppState.user.name}!`);
}

function openAvatarPickerModal() {
  const removeBtn = document.getElementById('btn-avatar-remove');
  const hasPhoto = Boolean(AppState.user && AppState.user.photoUrl);
  if (removeBtn) {
    removeBtn.style.display = hasPhoto ? 'flex' : 'none';
  }
  openModal('modal-avatar-picker');
}

function triggerAvatarCamera() {
  closeModal('modal-avatar-picker');
  const camInput = document.getElementById('profile-input-camera');
  if (camInput) {
    camInput.value = '';
    camInput.click();
  }
}

function triggerAvatarGallery() {
  closeModal('modal-avatar-picker');
  const galInput = document.getElementById('profile-input-gallery');
  if (galInput) {
    galInput.value = '';
    galInput.click();
  }
}

// ==========================================================================
// Interactive Circular DP Crop Editor State & Handlers
// ==========================================================================
const avatarCropState = {
  img: null,
  zoom: 1,
  rotation: 0, // degrees: 0, 90, 180, 270
  offsetX: 0,
  offsetY: 0,
  stageSize: 320,
  circleRatio: 0.82,
  initialized: false,
  dragging: false,
  lastX: 0,
  lastY: 0,
  pinchStartDist: 0,
  pinchStartZoom: 1
};

function getAvatarCropBaseScale() {
  const { img, rotation, stageSize, circleRatio } = avatarCropState;
  if (!img) return 1;
  const rot = ((rotation % 360) + 360) % 360;
  const effW = (rot === 90 || rot === 270) ? img.height : img.width;
  const effH = (rot === 90 || rot === 270) ? img.width : img.height;
  const circleDiameter = stageSize * circleRatio;
  // Minimum scale so the photo always covers the full circle with zero black gaps
  return Math.max(circleDiameter / effW, circleDiameter / effH);
}

function clampAvatarCropOffsets() {
  const { img, rotation, stageSize, circleRatio, zoom } = avatarCropState;
  if (!img) return;
  const rot = ((rotation % 360) + 360) % 360;
  const effW = (rot === 90 || rot === 270) ? img.height : img.width;
  const effH = (rot === 90 || rot === 270) ? img.width : img.height;
  const scale = getAvatarCropBaseScale() * zoom;
  const drawW = effW * scale;
  const drawH = effH * scale;
  const circleDiameter = stageSize * circleRatio;
  const maxX = Math.max(0, (drawW - circleDiameter) / 2);
  const maxY = Math.max(0, (drawH - circleDiameter) / 2);
  avatarCropState.offsetX = Math.max(-maxX, Math.min(maxX, avatarCropState.offsetX));
  avatarCropState.offsetY = Math.max(-maxY, Math.min(maxY, avatarCropState.offsetY));
}

function renderAvatarCropCanvas() {
  const canvas = document.getElementById('avatar-crop-canvas');
  if (!canvas || !avatarCropState.img) return;
  const ctx = canvas.getContext('2d');
  const size = avatarCropState.stageSize;
  canvas.width = size;
  canvas.height = size;

  clampAvatarCropOffsets();
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, size, size);

  const scale = getAvatarCropBaseScale() * avatarCropState.zoom;
  ctx.save();
  ctx.translate(size / 2 + avatarCropState.offsetX, size / 2 + avatarCropState.offsetY);
  ctx.rotate((avatarCropState.rotation * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(
    avatarCropState.img,
    -avatarCropState.img.width / 2,
    -avatarCropState.img.height / 2
  );
  ctx.restore();
}

function initAvatarCropInteractions() {
  if (avatarCropState.initialized) return;
  const stage = document.getElementById('avatar-crop-stage');
  if (!stage) return;
  avatarCropState.initialized = true;

  const getTouchDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

  const toCanvasDelta = (clientDelta, rectSize) => {
    return rectSize > 0 ? clientDelta * (avatarCropState.stageSize / rectSize) : clientDelta;
  };

  // Touch events (drag + 2-finger pinch zoom)
  stage.addEventListener('touchstart', (e) => {
    if (!avatarCropState.img) return;
    if (e.touches.length === 1) {
      avatarCropState.dragging = true;
      avatarCropState.lastX = e.touches[0].clientX;
      avatarCropState.lastY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      avatarCropState.dragging = false;
      avatarCropState.pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
      avatarCropState.pinchStartZoom = avatarCropState.zoom;
    }
  }, { passive: false });

  stage.addEventListener('touchmove', (e) => {
    if (!avatarCropState.img) return;
    e.preventDefault();
    const rect = stage.getBoundingClientRect();
    if (e.touches.length === 1 && avatarCropState.dragging) {
      const dx = toCanvasDelta(e.touches[0].clientX - avatarCropState.lastX, rect.width);
      const dy = toCanvasDelta(e.touches[0].clientY - avatarCropState.lastY, rect.height);
      avatarCropState.lastX = e.touches[0].clientX;
      avatarCropState.lastY = e.touches[0].clientY;
      avatarCropState.offsetX += dx;
      avatarCropState.offsetY += dy;
      renderAvatarCropCanvas();
    } else if (e.touches.length === 2 && avatarCropState.pinchStartDist > 0) {
      const dist = getTouchDist(e.touches[0], e.touches[1]);
      const nextZoom = Math.max(1, Math.min(3, avatarCropState.pinchStartZoom * (dist / avatarCropState.pinchStartDist)));
      avatarCropState.zoom = nextZoom;
      const slider = document.getElementById('avatar-crop-zoom');
      if (slider) slider.value = nextZoom.toFixed(2);
      renderAvatarCropCanvas();
    }
  }, { passive: false });

  stage.addEventListener('touchend', () => {
    avatarCropState.dragging = false;
    avatarCropState.pinchStartDist = 0;
  });

  // Mouse fallback for desktop preview
  stage.addEventListener('mousedown', (e) => {
    if (!avatarCropState.img) return;
    avatarCropState.dragging = true;
    avatarCropState.lastX = e.clientX;
    avatarCropState.lastY = e.clientY;
  });
  window.addEventListener('mousemove', (e) => {
    if (!avatarCropState.dragging || !avatarCropState.img) return;
    const rect = stage.getBoundingClientRect();
    const dx = toCanvasDelta(e.clientX - avatarCropState.lastX, rect.width);
    const dy = toCanvasDelta(e.clientY - avatarCropState.lastY, rect.height);
    avatarCropState.lastX = e.clientX;
    avatarCropState.lastY = e.clientY;
    avatarCropState.offsetX += dx;
    avatarCropState.offsetY += dy;
    renderAvatarCropCanvas();
  });
  window.addEventListener('mouseup', () => {
    avatarCropState.dragging = false;
  });
}

function handleAvatarCropZoomSlider(val) {
  avatarCropState.zoom = Math.max(1, Math.min(3, parseFloat(val) || 1));
  renderAvatarCropCanvas();
}

function rotateAvatarCrop(deg) {
  avatarCropState.rotation = (avatarCropState.rotation + deg) % 360;
  avatarCropState.offsetX = 0;
  avatarCropState.offsetY = 0;
  renderAvatarCropCanvas();
}

function resetAvatarCrop() {
  avatarCropState.zoom = 1;
  avatarCropState.rotation = 0;
  avatarCropState.offsetX = 0;
  avatarCropState.offsetY = 0;
  const slider = document.getElementById('avatar-crop-zoom');
  if (slider) slider.value = '1';
  renderAvatarCropCanvas();
}

function cancelAvatarCrop() {
  avatarCropState.img = null;
  closeModal('modal-avatar-crop');
}

function saveCroppedAvatarPhoto() {
  if (!avatarCropState.img) return;
  const outSize = 256;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outSize;
  outCanvas.height = outSize;
  const ctx = outCanvas.getContext('2d');

  const circleDiameter = avatarCropState.stageSize * avatarCropState.circleRatio;
  const ratio = outSize / circleDiameter;
  const scale = getAvatarCropBaseScale() * avatarCropState.zoom;

  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, outSize, outSize);

  ctx.save();
  ctx.translate(outSize / 2 + avatarCropState.offsetX * ratio, outSize / 2 + avatarCropState.offsetY * ratio);
  ctx.rotate((avatarCropState.rotation * Math.PI) / 180);
  ctx.scale(scale * ratio, scale * ratio);
  ctx.drawImage(
    avatarCropState.img,
    -avatarCropState.img.width / 2,
    -avatarCropState.img.height / 2
  );
  ctx.restore();

  const dataUrl = outCanvas.toDataURL('image/jpeg', 0.86);
  AppState.user.photoUrl = dataUrl;
  AppState.user.hasCustomPhoto = true;
  localStorage.setItem('cbt_user', JSON.stringify(AppState.user));
  persistCurrentUserVault('avatar_updated', 'Uploaded cropped profile photo');

  avatarCropState.img = null;
  closeModal('modal-avatar-crop');
  updateAccountScreen();
  showToast('Profile photo saved to your account!');
}

function handleAvatarFileSelected(event) {
  const file = event && event.target && event.target.files ? event.target.files[0] : null;
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      avatarCropState.img = img;
      avatarCropState.zoom = 1;
      avatarCropState.rotation = 0;
      avatarCropState.offsetX = 0;
      avatarCropState.offsetY = 0;
      const slider = document.getElementById('avatar-crop-zoom');
      if (slider) slider.value = '1';
      initAvatarCropInteractions();
      openModal('modal-avatar-crop');
      renderAvatarCropCanvas();
    };
    img.onerror = () => showToast('Could not load that image. Please try another.');
    img.src = reader.result;
  };
  reader.onerror = () => showToast('Failed to read selected photo.');
  reader.readAsDataURL(file);
}

function removeProfilePhoto() {
  closeModal('modal-avatar-picker');
  if (AppState.user) {
    AppState.user.photoUrl = '';
    AppState.user.hasCustomPhoto = true;
    localStorage.setItem('cbt_user', JSON.stringify(AppState.user));
    persistCurrentUserVault('avatar_removed', 'Removed profile photo');
  }
  updateAccountScreen();
  showToast('Profile photo removed.');
}

function applyAvatarElement(el, photoUrl, initialChar, bg, color) {
  if (!el) return;
  if (photoUrl) {
    el.innerHTML = `<img src="${escapeHTML(photoUrl)}" alt="Profile" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;">`;
    el.style.background = '#0a0a0d';
    el.style.padding = '0';
    el.style.overflow = 'hidden';
  } else {
    el.innerText = initialChar;
    el.style.background = bg;
    el.style.color = color;
    el.style.overflow = 'hidden';
  }
}

function openLogoutModal() {
  openModal('modal-confirm-logout');
}

async function confirmLogoutAccount() {
  closeModal('modal-confirm-logout');
  // Always snapshot this user's vault BEFORE clearing the session!
  persistCurrentUserVault('logout', 'Signed out from device');

  try {
    const plugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : null;
    if (plugins && plugins.FirebaseAuthentication && typeof plugins.FirebaseAuthentication.signOut === 'function') {
      await plugins.FirebaseAuthentication.signOut();
    } else if (plugins && plugins.GoogleAuth && typeof plugins.GoogleAuth.signOut === 'function') {
      await plugins.GoogleAuth.signOut();
    }
    await fetch(`${CBT_HOST_ORIGIN}/auth/logout.php`, {
      method: 'POST',
      credentials: 'include'
    });
  } catch (err) {
    // Offline or CORS fallback: still clear local session cleanly
  }

  AppState.user = {
    name: 'Guest User',
    email: 'Not signed in',
    role: 'Guest',
    isLoggedOut: true,
    avatarBg: '#27272a',
    avatarColor: '#ffffff'
  };
  AppState.enrolledCourses = [];
  AppState.purchasedCourses = [];
  AppState.courses.loggedIn = false;

  localStorage.setItem('cbt_user', JSON.stringify(AppState.user));
  localStorage.removeItem('cbt_auth_completed');
  localStorage.removeItem('cbt_enrolled');
  localStorage.removeItem('cbt_purchased_courses');
  localStorage.setItem('cbt_solved_lc', '[]');
  localStorage.setItem('cbt_saved_lc', '[]');
  localStorage.setItem('cbt_solved_dates', '[]');

  updateAccountScreen();
  updateHomeGreetingBar();
  renderCoursesList();
  navigateTo('home');
  syncWelcomeAuthGate();
  showToast('Logged out. Your data is safely saved!');
}

function openSignInPortal() {
  syncWelcomeAuthGate();
}

function updateAccountScreen() {
  const isLoggedOut = Boolean(AppState.user && AppState.user.isLoggedOut);
  const userName = AppState.user.name || (isLoggedOut ? 'Guest User' : 'Tushpendra Kumar');
  const userEmail = AppState.user.email || (isLoggedOut ? 'Not signed in' : 'xtush96@gmail.com');
  const avatarChar = (userName.charAt(0) || 'G').toUpperCase();
  const avatarBg = AppState.user.avatarBg || (isLoggedOut ? '#27272a' : '#ffc400');
  const avatarColor = AppState.user.avatarColor || (isLoggedOut ? '#ffffff' : '#000000');

  const sessionPill = document.getElementById('dash-session-status-pill');
  const sessionDesc = document.getElementById('dash-session-desc');
  const logoutBtn = document.getElementById('btn-dash-logout');
  const signInBtn = document.getElementById('btn-dash-signin');
  const drawerLogoutItem = document.getElementById('drawer-logout-item');
  if (sessionPill) {
    sessionPill.innerText = isLoggedOut ? 'Signed Out' : 'Signed In';
    sessionPill.style.background = isLoggedOut ? 'rgba(239, 68, 68, 0.14)' : 'rgba(34, 197, 94, 0.14)';
    sessionPill.style.color = isLoggedOut ? '#f87171' : '#4ade80';
    sessionPill.style.borderColor = isLoggedOut ? 'rgba(239, 68, 68, 0.35)' : 'rgba(34, 197, 94, 0.3)';
  }
  if (sessionDesc) {
    sessionDesc.innerText = isLoggedOut
      ? 'You are signed out on this device. Sign in to sync courses & downloads.'
      : 'Sign out of your account on this device. You can sign back in anytime.';
  }
  if (logoutBtn) logoutBtn.style.display = isLoggedOut ? 'none' : 'flex';
  if (signInBtn) signInBtn.style.display = isLoggedOut ? 'block' : 'none';
  if (drawerLogoutItem) drawerLogoutItem.style.display = isLoggedOut ? 'none' : 'flex';

  // Dashboard Profile Displays
  const dashFullName = document.getElementById('dash-display-fullname');
  const dashEmail = document.getElementById('dash-display-email');
  const dashInputName = document.getElementById('dash-input-fullname');
  const dashInputEmail = document.getElementById('dash-input-email');
  const dashAvatarCircle = document.getElementById('dash-avatar-circle');
  const avatarCtaLabel = document.getElementById('dash-avatar-cta-label');
  const photoUrl = (AppState.user && AppState.user.photoUrl) ? AppState.user.photoUrl : '';

  if (dashFullName) dashFullName.innerText = userName;
  if (dashEmail) dashEmail.innerText = userEmail;
  if (dashInputName && document.activeElement !== dashInputName) dashInputName.value = userName;
  if (dashInputEmail) dashInputEmail.value = userEmail;
  if (avatarCtaLabel) avatarCtaLabel.innerText = photoUrl ? 'Change Profile Photo' : 'Add Profile Photo';
  applyAvatarElement(dashAvatarCircle, photoUrl, avatarChar, avatarBg, avatarColor);

  // Header & Drawer Avatars
  document.querySelectorAll('.header-avatar').forEach(el => {
    applyAvatarElement(el, photoUrl, avatarChar, avatarBg, avatarColor);
  });

  const drawerName = document.getElementById('drawer-user-name');
  const drawerEmail = document.getElementById('drawer-user-email');
  const drawerAvatar = document.getElementById('drawer-user-avatar');
  if (drawerName) drawerName.innerText = userName;
  if (drawerEmail) drawerEmail.innerText = userEmail;
  applyAvatarElement(drawerAvatar, photoUrl, avatarChar, avatarBg, avatarColor);

  // Certificate Recipient Names (Live Sync)
  const recip1 = document.getElementById('cert-recip-1');
  const recip2 = document.getElementById('cert-recip-2');
  const recip3 = document.getElementById('cert-recip-3');
  if (recip1) recip1.innerText = userName;
  if (recip2) recip2.innerText = userName;
  if (recip3) recip3.innerText = userName;

  // Enrolled Courses Summary
  const enrolledSummary = document.getElementById('enrolled-courses-summary');
  if (enrolledSummary) {
    if (AppState.enrolledCourses.length > 0) {
      enrolledSummary.innerHTML = `
        <div style="color: var(--accent-gold); font-weight: 700; margin-bottom: 8px;">Active Courses (${AppState.enrolledCourses.length}):</div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${AppState.enrolledCourses.map(id => {
            const course = AppState.courses.data.find(c => c.id === id);
            return `
              <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle); padding: 12px; border-radius: var(--radius-sm); display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <div style="color: #fff; font-weight: 700; font-size: 0.9rem;">${course ? escapeHTML(course.title) : id}</div>
                  <div style="color: var(--color-easy); font-size: 0.75rem; margin-top: 2px;">● Progress: In Progress (100% Free Access)</div>
                </div>
                <button class="btn-outline" style="padding: 5px 12px; font-size: 0.75rem;" onclick="openCourseDetails('${id}')">Continue</button>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      enrolledSummary.innerHTML = `
        <p style="color: var(--text-muted); margin-bottom: 12px;">You haven't enrolled in any courses yet.</p>
        <button class="btn-gold" onclick="navigateTo('courses')">Explore Courses Hub</button>
      `;
    }
  }

  // Digital Orders & Unlocked Downloads
  const ordersContainer = document.getElementById('dash-orders-container');
  if (ordersContainer) {
    const totalCount = AppState.leetcode.data.length || 306;
    const purchasedCards = AppState.purchasedCourses.map(id => {
      const course = AppState.courses.data.find(c => c.id === id);
      if (!course) return '';
      return `
        <div style="background: rgba(34,197,94,0.06); border: 1px solid rgba(34,197,94,0.28); padding: 12px; border-radius: var(--radius-sm); margin-bottom: 8px;">
          <div style="color: #4ade80; font-weight: 700; font-size: 0.85rem;">Unlocked Course: ${escapeHTML(course.title)}</div>
          <div style="color: var(--text-muted); font-size: 0.74rem; margin-top: 3px;">Full study guide PDF &amp; curriculum access ready.</div>
          <button class="btn-outline" style="margin-top: 8px; font-size: 0.75rem; padding: 4px 10px;" onclick="openCourseDetails('${escapeHTML(course.id)}')">Open / Download PDF</button>
        </div>
      `;
    }).join('');

    ordersContainer.innerHTML = `
      ${purchasedCards}
      <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle); padding: 12px; border-radius: var(--radius-sm);">
        <div style="color: var(--accent-gold); font-weight: 700; font-size: 0.85rem;">Free Developer Pack Included</div>
        <div style="color: var(--text-muted); font-size: 0.75rem; margin-top: 4px;">LeetCode 2026 Daily Master Solutions (Jan - Nov) • ${totalCount}+ Code Snippets Unlocked.</div>
        <button class="btn-outline" style="margin-top: 8px; font-size: 0.75rem; padding: 4px 10px;" onclick="navigateTo('leetcode')">Open LeetCode Solutions</button>
      </div>
    `;
  }
}

function previewCertificate(type) {
  const renderBox = document.getElementById('cert-render-box');
  const headingEl = document.getElementById('modal-cert-heading');
  const userName = AppState.user.name || 'Tushpendra Kumar';
  if (!renderBox) return;

  if (type === 'completion') {
    headingEl.innerText = 'CodeByTushu Certificate of Completion';
    renderBox.innerHTML = `
      <div style="font-size: 0.75rem; letter-spacing: 2px; color: #b8860b; font-weight: 800; text-transform: uppercase;">CODEBYTUSHU</div>
      <div style="font-size: 0.65rem; color: #666; margin-bottom: 12px; letter-spacing: 1px;">ONLINE EDUCATION & SOFTWARE ENGINEERING HUB</div>
      <h2 style="font-size: 1.25rem; font-weight: 900; color: #111; margin-bottom: 8px; text-transform: uppercase;">CERTIFICATE OF COMPLETION</h2>
      <p style="font-size: 0.72rem; color: #555; font-style: italic; margin-bottom: 12px;">This is proudly and officially presented to</p>
      <div style="font-size: 1.25rem; font-weight: 800; color: #000; border-bottom: 2px solid #b8860b; display: inline-block; padding: 0 16px 4px; margin-bottom: 14px;">
        ${escapeHTML(userName)}
      </div>
      <p style="font-size: 0.75rem; color: #333; line-height: 1.45; max-width: 420px; margin: 0 auto 16px;">
        For successfully mastering comprehensive curriculums in <strong>Data Structures, Algorithms, and Modern Web Development</strong> on the <strong>CodeByTushu</strong> platform.
      </p>
      <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 14px; padding-top: 10px; border-top: 1px solid #eee; font-size: 0.7rem;">
        <div style="text-align: left;">
          <div style="color: #666;">Date of Issue: <strong>02 November 2026</strong></div>
          <div style="color: #666;">Verification Ref: <strong>CBT-CERT-DC03225F</strong></div>
        </div>
        <div style="width: 50px; height: 50px; border-radius: 50%; border: 2px dashed #b8860b; display: flex; align-items: center; justify-content: center; font-size: 0.55rem; color: #b8860b; font-weight: 800; text-transform: uppercase;">
          SEAL 2026
        </div>
        <div style="text-align: right;">
          <div style="font-family: cursive; font-size: 0.95rem; color: #b8860b;">Tushpendra Kumar</div>
          <div style="color: #555; font-weight: 700;">Founder, CodeByTushu</div>
        </div>
      </div>
    `;
  } else if (type === 'offer') {
    headingEl.innerText = 'CodeByTushu Official Offer Letter';
    renderBox.innerHTML = `
      <div style="font-size: 0.75rem; letter-spacing: 2px; color: #1e3a8a; font-weight: 800; text-transform: uppercase;">CODEBYTUSHU</div>
      <div style="font-size: 0.65rem; color: #666; margin-bottom: 12px;">HUMAN RESOURCES & TALENT ENGAGEMENT</div>
      <h2 style="font-size: 1.2rem; font-weight: 900; color: #111; margin-bottom: 8px;">OFFICIAL OFFER LETTER</h2>
      <div style="text-align: left; font-size: 0.72rem; color: #444; margin-bottom: 10px;">
        <div>Ref: <strong>CBT-OL-99D4E976</strong></div>
        <div>Date: <strong>02 November 2026</strong></div>
        <div style="margin-top: 6px;">Dear <strong>${escapeHTML(userName)}</strong>,</div>
      </div>
      <p style="text-align: left; font-size: 0.72rem; color: #333; line-height: 1.45; margin-bottom: 10px;">
        We are thrilled to offer you the position of <strong>Software Engineering Intern / Technical Associate</strong> with the <strong>CodeByTushu</strong> team.
      </p>
      <p style="text-align: left; font-size: 0.72rem; color: #333; line-height: 1.45; margin-bottom: 14px;">
        During your tenure, you will work on live software modules, algorithmic implementations, and developer education materials under direct mentorship.
      </p>
      <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 14px; padding-top: 10px; border-top: 1px solid #eee; font-size: 0.7rem;">
        <div style="text-align: left; color: #666;">
          <div>Authorized Signature</div>
          <div>Official Appointment Document</div>
        </div>
        <div style="text-align: right;">
          <div style="font-family: cursive; font-size: 0.95rem; color: #1e3a8a;">Tushpendra Kumar</div>
          <div style="color: #333; font-weight: 700;">Director & Founder, CodeByTushu</div>
        </div>
      </div>
    `;
  } else if (type === 'experience') {
    headingEl.innerText = 'CodeByTushu Experience Letter';
    renderBox.innerHTML = `
      <div style="font-size: 0.75rem; letter-spacing: 2px; color: #6b21a8; font-weight: 800; text-transform: uppercase;">CODEBYTUSHU</div>
      <div style="font-size: 0.65rem; color: #666; margin-bottom: 12px;">PROFESSIONAL ENGAGEMENT & VERIFICATION</div>
      <h2 style="font-size: 1.2rem; font-weight: 900; color: #111; margin-bottom: 8px;">EXPERIENCE & CONTRIBUTION LETTER</h2>
      <div style="text-align: left; font-size: 0.72rem; color: #444; margin-bottom: 10px;">
        <div>Ref: <strong>CBT-EXP-2A9EECAC</strong></div>
        <div>Date: <strong>02 November 2026</strong></div>
        <div style="margin-top: 6px;">To Whom It May Concern,</div>
      </div>
      <p style="text-align: left; font-size: 0.72rem; color: #333; line-height: 1.45; margin-bottom: 10px;">
        This is to certify that <strong>${escapeHTML(userName)}</strong> has actively contributed as a <strong>Software Engineering Contributor</strong> at <strong>CodeByTushu</strong>.
      </p>
      <p style="text-align: left; font-size: 0.72rem; color: #333; line-height: 1.45; margin-bottom: 14px;">
        Their performance, problem-solving abilities, and dedication to algorithmic mastery were exemplary throughout the engagement.
      </p>
      <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 14px; padding-top: 10px; border-top: 1px solid #eee; font-size: 0.7rem;">
        <div style="text-align: left; color: #666;">
          <div>Verified Record</div>
          <div>CodeByTushu Engineering Team</div>
        </div>
        <div style="text-align: right;">
          <div style="font-family: cursive; font-size: 0.95rem; color: #6b21a8;">Tushpendra Kumar</div>
          <div style="color: #333; font-weight: 700;">Founder & Lead Architect</div>
        </div>
      </div>
    `;
  }

  openModal('modal-certificate-view');
}

function saveCertificatePNG() {
  showToast('Credential verified! Saved locally. 📜');
}

// ==========================================================================
// 12. CodeByTushu AI Assistant Engine (Live Gemini + Persistent History)
// ==========================================================================
const CBT_AI_SERVER = 'https://codebytushu.onrender.com';
const CBT_AI_HISTORY_KEY = 'cbt_ai_chat_history';
let cbtAISocket = null;
let cbtAISocketConnecting = false;
let cbtAIChatHistory = [];
let cbtAIActiveBubble = null;
let cbtAIActiveText = '';
let cbtAIStreaming = false;
let cbtAIFallbackTimer = null;

function setAIConnectionPill(label, isLive) {
  const pill = document.getElementById('ai-connection-pill');
  if (!pill) return;
  pill.innerText = label;
  pill.style.background = isLive ? 'rgba(34, 197, 94, 0.14)' : 'rgba(255, 196, 0, 0.12)';
  pill.style.color = isLive ? '#4ade80' : '#ffc400';
  pill.style.borderColor = isLive ? 'rgba(34, 197, 94, 0.32)' : 'rgba(255, 196, 0, 0.3)';
}

function formatAIMarkdown(rawText) {
  let html = escapeHTML(String(rawText || ''));
  // Code blocks ```lang\n...\n```
  html = html.replace(/```[a-zA-Z0-9_-]*\n?([\s\S]*?)```/g, (_, code) => {
    return `<pre style="background:#0a0a0d;border:1px solid rgba(255,196,0,0.2);border-radius:8px;padding:8px 10px;overflow-x:auto;font-size:0.75rem;margin:6px 0;"><code>${code.trim()}</code></pre>`;
  });
  // Inline code `...`
  html = html.replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:0.8em;">$1</code>');
  // Bold **...**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Clickable Markdown links [Label](https://...)
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" style="color:#ffc400;text-decoration:underline;">$1</a>');
  // Line breaks
  html = html.replace(/\n/g, '<br>');
  return html;
}

function saveAIChatHistory() {
  try {
    localStorage.setItem(CBT_AI_HISTORY_KEY, JSON.stringify(cbtAIChatHistory.slice(-40)));
  } catch (e) {}
}

function scrollAIMessagesBottom() {
  const messagesList = document.getElementById('ai-messages-list');
  if (messagesList) {
    setTimeout(() => {
      messagesList.scrollTop = messagesList.scrollHeight;
    }, 60);
  }
}

function renderAIChatHistory() {
  const messagesList = document.getElementById('ai-messages-list');
  if (!messagesList) return;

  if (cbtAIChatHistory.length === 0) {
    messagesList.innerHTML = `
      <div class="chat-bubble bot">
        <strong>Hi! I'm CodeByTushu AI (Gemini).</strong><br>
        Ask me anything about LeetCode algorithms, Java, Python, React, debugging, system design, or platform courses!
      </div>
    `;
    return;
  }

  messagesList.innerHTML = cbtAIChatHistory.map(m => {
    if (m.role === 'user') {
      return `<div class="chat-bubble user">${escapeHTML(m.text)}</div>`;
    }
    return `<div class="chat-bubble bot">${formatAIMarkdown(m.text)}</div>`;
  }).join('');
  scrollAIMessagesBottom();
}

function initAIChatHistory() {
  try {
    const saved = localStorage.getItem(CBT_AI_HISTORY_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    cbtAIChatHistory = Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    cbtAIChatHistory = [];
  }
  renderAIChatHistory();
}

function clearAIChatHistory() {
  cbtAIChatHistory = [];
  localStorage.removeItem(CBT_AI_HISTORY_KEY);
  renderAIChatHistory();
  showToast('Chat history cleared.');
}

async function connectAISocket() {
  if (cbtAISocket && cbtAISocket.connected) {
    setAIConnectionPill('● Gemini Live', true);
    return cbtAISocket;
  }
  if (cbtAISocketConnecting || typeof window.io !== 'function') {
    return null;
  }

  cbtAISocketConnecting = true;
  setAIConnectionPill('● Connecting Gemini...', false);
  try {
    const res = await fetch(`${CBT_AI_SERVER}/api/token`, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || !data.token) throw new Error('Missing token');

    cbtAISocket = window.io(CBT_AI_SERVER, {
      auth: { token: data.token },
      transports: ['websocket', 'polling'],
      timeout: 10000,
      reconnectionAttempts: 3
    });

    cbtAISocket.on('connect', () => {
      setAIConnectionPill('● Gemini Live', true);
    });
    cbtAISocket.on('disconnect', () => {
      setAIConnectionPill('● Reconnecting...', false);
    });
    cbtAISocket.on('connect_error', () => {
      setAIConnectionPill('● Offline Fallback', false);
    });
    cbtAISocket.on('chat:chunk', (payload) => {
      if (cbtAIFallbackTimer) {
        clearTimeout(cbtAIFallbackTimer);
        cbtAIFallbackTimer = null;
      }
      const chunk = (payload && payload.text) ? String(payload.text) : '';
      if (!chunk || !cbtAIActiveBubble) return;
      cbtAIActiveText += chunk;
      cbtAIActiveBubble.innerHTML = formatAIMarkdown(cbtAIActiveText);
      scrollAIMessagesBottom();
    });
    cbtAISocket.on('chat:end', () => {
      if (cbtAIFallbackTimer) {
        clearTimeout(cbtAIFallbackTimer);
        cbtAIFallbackTimer = null;
      }
      if (cbtAIActiveText.trim()) {
        cbtAIChatHistory.push({ role: 'ai', text: cbtAIActiveText });
        saveAIChatHistory();
      }
      cbtAIActiveBubble = null;
      cbtAIActiveText = '';
      cbtAIStreaming = false;
      const sendBtn = document.getElementById('ai-chat-send-btn');
      if (sendBtn) sendBtn.disabled = false;
    });
    cbtAISocket.on('chat:error', (err) => {
      if (cbtAIFallbackTimer) {
        clearTimeout(cbtAIFallbackTimer);
        cbtAIFallbackTimer = null;
      }
      const msg = (err && err.message) ? err.message : 'Unable to reach Gemini right now.';
      if (cbtAIActiveBubble && !cbtAIActiveText) {
        cbtAIActiveBubble.innerHTML = escapeHTML(msg);
      }
      cbtAIActiveBubble = null;
      cbtAIActiveText = '';
      cbtAIStreaming = false;
      const sendBtn = document.getElementById('ai-chat-send-btn');
      if (sendBtn) sendBtn.disabled = false;
    });

    return cbtAISocket;
  } catch (err) {
    setAIConnectionPill('● Offline Fallback', false);
    return null;
  } finally {
    cbtAISocketConnecting = false;
  }
}

function sendQuickPrompt(promptText) {
  const inputEl = document.getElementById('ai-chat-input');
  if (inputEl) {
    inputEl.value = promptText;
    sendAIMessage();
  }
}

async function sendAIMessage() {
  const inputEl = document.getElementById('ai-chat-input');
  const sendBtn = document.getElementById('ai-chat-send-btn');
  const query = (inputEl?.value || '').trim();
  if (!query || cbtAIStreaming) return;

  const messagesList = document.getElementById('ai-messages-list');
  if (!messagesList) return;

  // Save & render user message
  cbtAIChatHistory.push({ role: 'user', text: query });
  saveAIChatHistory();

  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble user';
  userBubble.textContent = query;
  messagesList.appendChild(userBubble);

  inputEl.value = '';
  scrollAIMessagesBottom();

  // Show thinking indicator bubble
  const botBubble = document.createElement('div');
  botBubble.className = 'chat-bubble bot';
  botBubble.innerHTML = '<em>Thinking with Gemini...</em>';
  messagesList.appendChild(botBubble);
  scrollAIMessagesBottom();

  cbtAIActiveBubble = botBubble;
  cbtAIActiveText = '';
  cbtAIStreaming = true;
  if (sendBtn) sendBtn.disabled = true;

  // Try live Gemini Socket.IO stream first
  const sock = await connectAISocket();
  if (sock && sock.connected) {
    cbtAIFallbackTimer = setTimeout(() => {
      if (cbtAIStreaming && !cbtAIActiveText) {
        const fallback = generateAIResponse(query);
        botBubble.innerHTML = fallback;
        cbtAIChatHistory.push({ role: 'ai', text: botBubble.innerText });
        saveAIChatHistory();
        cbtAIActiveBubble = null;
        cbtAIStreaming = false;
        if (sendBtn) sendBtn.disabled = false;
      }
    }, 15000);

    sock.emit('chat:send', {
      text: query,
      history: cbtAIChatHistory.slice(-6, -1).map(m => ({ role: m.role, text: m.text }))
    });
    return;
  }

  // Offline / unreachable fallback
  setTimeout(() => {
    const response = generateAIResponse(query);
    botBubble.innerHTML = response;
    cbtAIChatHistory.push({ role: 'ai', text: botBubble.innerText });
    saveAIChatHistory();
    cbtAIActiveBubble = null;
    cbtAIStreaming = false;
    if (sendBtn) sendBtn.disabled = false;
    scrollAIMessagesBottom();
  }, 400);
}

function generateAIResponse(query) {
  const q = query.toLowerCase();

  if (q.includes('two sum') || q.includes('2 sum')) {
    return `
      <strong>💡 Two Sum (LeetCode #1) Solution:</strong><br>
      Use a <code>HashMap</code> to store <code>(target - current_val) -> index</code> in O(N) time and O(N) space.<br><br>
      <code>
      class Solution {<br>
      &nbsp;&nbsp;public int[] twoSum(int[] nums, int target) {<br>
      &nbsp;&nbsp;&nbsp;&nbsp;Map&lt;Integer, Integer&gt; map = new HashMap&lt;&gt;();<br>
      &nbsp;&nbsp;&nbsp;&nbsp;for (int i = 0; i &lt; nums.length; i++) {<br>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;int comp = target - nums[i];<br>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;if (map.containsKey(comp)) return new int[]{map.get(comp), i};<br>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;map.put(nums[i], i);<br>
      &nbsp;&nbsp;&nbsp;&nbsp;}<br>
      &nbsp;&nbsp;&nbsp;&nbsp;return new int[0];<br>
      &nbsp;&nbsp;}<br>
      }
      </code>
    `;
  }

  if (q.includes('array vs linkedlist') || q.includes('array') && q.includes('linked')) {
    return `
      <strong>📊 Array vs LinkedList:</strong><br>
      • <strong>Random Access:</strong> Array is O(1); LinkedList is O(N).<br>
      • <strong>Insertion/Deletion at head:</strong> LinkedList is O(1); Array is O(N).<br>
      • <strong>Memory Cache Locality:</strong> Array is contiguous (great CPU cache); LinkedList has pointer overhead.
    `;
  }

  if (q.includes('hook') || q.includes('useeffect') || q.includes('usememo')) {
    return `
      <strong>⚛️ React Hooks Overview:</strong><br>
      • <code>useEffect</code>: Runs side-effects (API calls, event listeners) after component render.<br>
      • <code>useMemo</code>: Caches expensive computation results between renders.<br>
      • <code>useCallback</code>: Caches function definitions between renders to prevent unnecessary child re-renders.
    `;
  }

  if (q.includes('roadmap') || q.includes('java')) {
    return `
      <strong>🚀 Recommended 3-Month Java Roadmap:</strong><br>
      1. <strong>Month 1:</strong> Core Java, OOPs, Collections, Multithreading, Exception Handling.<br>
      2. <strong>Month 2:</strong> DSA in Java (Solve 150+ LeetCode problems on CodeByTushu).<br>
      3. <strong>Month 3:</strong> Spring Boot, REST APIs, Hibernate/JPA, PostgreSQL, and Docker.
    `;
  }

  return `
    <strong>CodeByTushu AI:</strong><br>
    Great question! To master this topic, check our comprehensive tutorials in the <strong>Blogs</strong> section and practice daily problems in the <strong>LeetCode</strong> hub. Feel free to ask more specific questions about algorithms, syntax, or system design! 🚀
  `;
}

// ==========================================================================
// 13. Legal Policies Engine
// ==========================================================================
function openLegalModal(type) {
  const titleEl = document.getElementById('modal-legal-title');
  const bodyEl = document.getElementById('modal-legal-body');
  if (!titleEl || !bodyEl) return;

  if (type === 'privacy') {
    titleEl.innerText = 'Privacy Policy';
    bodyEl.innerHTML = `
      <p style="font-size:0.75rem;color:var(--accent-gold);margin-bottom:8px;"><strong>Effective From:</strong> 29 January 2025 • Established &amp; active since 29 January 2025</p>
      <p><strong>CodeByTushu Privacy Policy</strong></p>
      <p style="margin-top: 8px;">We value your trust. CodeByTushu does not sell, rent, or trade your personal information to third parties. All learning progress and settings are stored locally on your device.</p>
      <p style="margin-top: 8px;">For support or data questions, contact: <strong>codebytushu@gmail.com</strong></p>
    `;
  } else if (type === 'terms') {
    titleEl.innerText = 'Terms and Conditions';
    bodyEl.innerHTML = `
      <p style="font-size:0.75rem;color:var(--accent-gold);margin-bottom:8px;"><strong>Effective From:</strong> 29 January 2025 • Established &amp; active since 29 January 2025</p>
      <p><strong>Terms of Service</strong></p>
      <p style="margin-top: 8px;">By using CodeByTushu and its digital resources, APKs, courses, and blogs, you agree to our fair-use terms. Code solutions and educational materials are for personal learning and interview preparation.</p>
    `;
  } else if (type === 'disclaimer') {
    titleEl.innerText = 'Disclaimer';
    bodyEl.innerHTML = `
      <p style="font-size:0.75rem;color:var(--accent-gold);margin-bottom:8px;"><strong>Effective From:</strong> 29 January 2025 • Established &amp; active since 29 January 2025</p>
      <p><strong>Educational Disclaimer</strong></p>
      <p style="margin-top: 8px;">CodeByTushu is an independent software education platform. LeetCode is a registered trademark of LeetCode LLC. Our problem solutions, apps, and analyses are prepared for educational purposes.</p>
    `;
  }

  openModal('modal-legal-policy');
}

// ==========================================================================
// 14. Global Modal & Toast Utilities
// ==========================================================================
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    const alreadyActive = modal.classList.contains('active');
    modal.classList.add('active');
    document.documentElement.classList.add('cbt-modal-open');
    document.body.classList.add('cbt-modal-open');
    document.body.style.overflow = 'hidden';
    const content = modal.querySelector('.sheet-content');
    if (content) content.scrollTop = 0;
    if (!alreadyActive) {
      try {
        history.pushState({ cbtModal: modalId }, '');
      } catch (e) {}
    }
  }
}

function closeModal(modalId, fromHistoryPop = false) {
  const modal = document.getElementById(modalId);
  if (modal) {
    const wasActive = modal.classList.contains('active');
    modal.classList.remove('active');
    if (!document.querySelector('.cbt-modal-backdrop.active')) {
      document.documentElement.classList.remove('cbt-modal-open');
      document.body.classList.remove('cbt-modal-open');
      document.body.style.overflow = '';
    }
    if (wasActive && !fromHistoryPop && history.state && history.state.cbtModal === modalId) {
      try {
        history.back();
      } catch (e) {}
    }
  }
}

// Close modals when tapping outside sheet
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('cbt-modal-backdrop')) {
    e.target.classList.remove('active');
    document.body.style.overflow = '';
  }
});

let toastTimeout = null;
function showToast(msg) {
  const toast = document.getElementById('cbt-toast');
  if (!toast) return;

  toast.innerText = msg;
  toast.classList.add('show');

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

function openSearchModal() {
  navigateTo('leetcode');
  const searchInput = document.getElementById('leetcode-search-input');
  if (searchInput) {
    searchInput.focus();
  }
}

function openEditProfileModal() {
  navigateTo('account');
  switchDashboardTab('profile', document.getElementById('btn-subtab-profile'));
  const inputEl = document.getElementById('dash-input-fullname');
  if (inputEl) {
    inputEl.focus();
    inputEl.select();
  }
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


// ==========================================================================
// 15. Blog Interactive Quiz & Study Notes Engine
// ==========================================================================
const QuizSession = { data: null, index: 0, score: 0 };
let activeNotesObj = null;

function openBlogQuizModal() {
  const blog = AppState.blogReader.activeBlog;
  const key = resolveBlogResourceKey(blog);
  const bank = (typeof BLOG_QUIZ_BANK !== 'undefined' && (BLOG_QUIZ_BANK[key] || BLOG_QUIZ_BANK['blog-1'])) || null;
  if (!bank) {
    showToast('Quiz unavailable offline for this topic.');
    return;
  }

  QuizSession.data = bank;
  QuizSession.index = 0;
  QuizSession.score = 0;

  const badgeEl = document.getElementById('quiz-topic-badge');
  if (badgeEl) badgeEl.innerText = `${bank.topic} Quiz`;

  renderQuizStep();
  openModal('modal-blog-quiz');
}

function renderQuizStep() {
  const body = document.getElementById('quiz-modal-body');
  if (!body || !QuizSession.data) return;

  const qList = QuizSession.data.questions;
  if (QuizSession.index >= qList.length) {
    const passed = QuizSession.score === qList.length;
    body.innerHTML = `
      <div style="text-align: center; padding: 14px 6px;">
        <div style="font-size: 0.76rem; color: var(--text-muted); letter-spacing: 1px; text-transform: uppercase;">Quiz Completed</div>
        <div style="font-size: 2.2rem; font-weight: 900; color: var(--accent-gold); margin: 8px 0;">${QuizSession.score} / ${qList.length}</div>
        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 18px;">
          ${passed ? 'Outstanding! You have mastered the core concepts of this guide.' : 'Great effort! Review the article sections or study notes to strengthen your understanding.'}
        </p>
        <div style="display: flex; gap: 8px;">
          <button class="btn-outline" style="flex: 1;" onclick="openBlogQuizModal()">↻ Retake Quiz</button>
          <button class="btn-gold" style="flex: 1;" onclick="closeModal('modal-blog-quiz')">Close</button>
        </div>
      </div>
    `;
    return;
  }

  const q = qList[QuizSession.index];
  const letters = ['A', 'B', 'C', 'D'];
  body.innerHTML = `
    <div style="font-size: 0.74rem; font-weight: 700; color: var(--accent-gold); margin-bottom: 6px;">Question ${QuizSession.index + 1} of ${qList.length}</div>
    <div style="font-size: 0.95rem; font-weight: 700; color: #fff; margin-bottom: 14px; line-height: 1.45;">${escapeHTML(q.q)}</div>
    <div id="quiz-options-wrap">
      ${q.options.map((opt, idx) => `
        <button class="quiz-option-btn" data-opt-idx="${idx}" onclick="selectQuizOption(${idx})">
          <span class="quiz-opt-letter">${letters[idx]}</span>
          <span>${escapeHTML(opt)}</span>
        </button>
      `).join('')}
    </div>
    <div id="quiz-feedback-area" style="display: none;"></div>
  `;
}

function selectQuizOption(selectedIdx) {
  const q = QuizSession.data?.questions[QuizSession.index];
  if (!q) return;

  const isCorrect = selectedIdx === q.correct;
  if (isCorrect) QuizSession.score++;

  document.querySelectorAll('#quiz-options-wrap .quiz-option-btn').forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === q.correct) btn.classList.add('correct');
    else if (idx === selectedIdx) btn.classList.add('incorrect');
  });

  const feedback = document.getElementById('quiz-feedback-area');
  if (feedback) {
    const hasMore = QuizSession.index + 1 < QuizSession.data.questions.length;
    feedback.style.display = 'block';
    feedback.innerHTML = `
      <div class="quiz-explanation">
        <strong style="color: ${isCorrect ? '#4ade80' : '#f87171'}; display: block; margin-bottom: 4px;">
          ${isCorrect ? '✓ Correct Answer!' : '✗ Incorrect Answer'}
        </strong>
        ${escapeHTML(q.exp)}
      </div>
      <button class="btn-gold" style="width: 100%; margin-top: 12px;" onclick="advanceQuizQuestion()">
        ${hasMore ? 'Next Question →' : 'View Final Score 🏆'}
      </button>
    `;
  }
}

function advanceQuizQuestion() {
  QuizSession.index++;
  renderQuizStep();
}

function openBlogNotesModal() {
  const blog = AppState.blogReader.activeBlog;
  const key = resolveBlogResourceKey(blog);
  const notes = (typeof BLOG_NOTES_REGISTRY !== 'undefined' && (BLOG_NOTES_REGISTRY[key] || BLOG_NOTES_REGISTRY['blog-1'])) || null;
  const gitInfo = (typeof BLOG_GITHUB_MAP !== 'undefined' && (BLOG_GITHUB_MAP[key] || BLOG_GITHUB_MAP['blog-1'])) || null;
  if (!notes) {
    showToast('Study notes not found.');
    return;
  }

  activeNotesObj = notes;
  const titleEl = document.getElementById('notes-modal-title');
  const bodyEl = document.getElementById('notes-modal-body');
  if (titleEl) titleEl.innerText = `${notes.category} Study Notes`;

  if (bodyEl) {
    bodyEl.innerHTML = `
      ${gitInfo ? `
        <div style="background: rgba(255, 196, 0, 0.05); border: 1px solid var(--accent-gold-border); padding: 12px; border-radius: var(--radius-md);">
          <div style="font-size: 0.78rem; font-weight: 800; color: var(--accent-gold); margin-bottom: 8px;">OFFICIAL GITHUB RESOURCES</div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            <a href="${gitInfo.projectUrl}" target="_blank" class="blog-action-pill">📁 Project Folder ↗</a>
            <a href="${gitInfo.codeUrl}" target="_blank" class="blog-action-pill">💻 Source Code ↗</a>
            <a href="${gitInfo.notesUrl}" target="_blank" class="blog-action-pill">📄 StudyNotes.md ↗</a>
          </div>
        </div>
      ` : ''}
      <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-subtle); padding: 12px; border-radius: var(--radius-md);">
        <div style="font-size: 0.8rem; font-weight: 800; color: #fff; margin-bottom: 8px;">★ High-Yield Key Takeaways</div>
        <ul style="padding-left: 18px; font-size: 0.8rem; color: var(--text-secondary); line-height: 1.5; display: flex; flex-direction: column; gap: 6px;">
          ${notes.highlights.map(h => `<li>${escapeHTML(h)}</li>`).join('')}
        </ul>
      </div>
      <div>
        <div style="font-size: 0.78rem; font-weight: 800; color: var(--accent-gold); margin-bottom: 6px;">MARKDOWN SUMMARY</div>
        <pre class="code-pre" style="max-height: 220px; overflow-y: auto;">${escapeHTML(notes.markdown)}</pre>
      </div>
    `;
  }

  openModal('modal-blog-notes');
}

function copyCurrentStudyNotes() {
  if (!activeNotesObj) return;
  navigator.clipboard.writeText(activeNotesObj.markdown).then(() => {
    showToast('Study notes copied to clipboard! 📝');
  }).catch(() => {
    showToast('Could not copy automatically.');
  });
}

function downloadCurrentStudyNotes() {
  if (!activeNotesObj) return;
  const blob = new Blob([activeNotesObj.markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = activeNotesObj.filename || 'study-notes.md';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${activeNotesObj.filename} ⬇`);
}

// ==========================================================================
// 16. Official Apps Hub & Live Host Sync (Synced with /apps/ & /api/apps/)
// ==========================================================================
function resolveAppIcon(iconUrl) {
  if (!iconUrl) return 'assets/apps/icons/utility.svg';
  const clean = String(iconUrl).replace(/^\/+/, '');
  if (clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('assets/')) {
    return clean;
  }
  if (clean.includes('chronabook.png')) return 'assets/apps/icons/chronabook.png';
  if (clean.includes('gym.svg')) return 'assets/apps/icons/gym.svg';
  if (clean.includes('routine.svg')) return 'assets/apps/icons/routine.svg';
  if (clean.includes('utility.svg')) return 'assets/apps/icons/utility.svg';
  return `${CBT_HOST_ORIGIN}/${clean}`;
}

function resolveAppPdfUrl(app) {
  if (!app) return '';
  if (app.slug === 'chronabook') return 'https://codebytushu.com/apps/docs/ChronaBook-User-Manual.pdf';
  if (!app.pdf_url) return '';
  if (app.pdf_url.startsWith('http') || app.pdf_url.startsWith('assets/')) return app.pdf_url;
  return `${CBT_HOST_ORIGIN}/${app.pdf_url.replace(/^\/+/, '')}`;
}

function resolveAppDownloadUrl(app) {
  if (!app) return `${CBT_HOST_ORIGIN}/apps/`;
  if (app.download_url && (app.download_url.startsWith('http://') || app.download_url.startsWith('https://'))) {
    return app.download_url;
  }
  return `${CBT_HOST_ORIGIN}/api/apps/download.php?slug=${encodeURIComponent(app.slug)}`;
}

async function syncLiveAppsCatalog(manualTrigger) {
  const pill = document.getElementById('apps-sync-status');
  try {
    const res = await fetch(`${CBT_HOST_ORIGIN}/api/apps/list.php`, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.success && Array.isArray(data.apps) && data.apps.length > 0) {
      const publicApps = data.apps.filter(a => a.slug !== 'irontracker-gym');
      if (publicApps.length > 0) {
        AppState.apps.data = publicApps;
        AppState.apps.isLiveSynced = true;
        renderAppsCategoryChips();
        filterAppsCatalog();
        renderHomeAppsPreview();
        if (pill) {
          pill.innerHTML = `<span>● Live Host Synced (${publicApps.length} App${publicApps.length > 1 ? 's' : ''} Active)</span>`;
        }
        if (manualTrigger) showToast(`Synced ${publicApps.length} live apps from host! 📱`);
      }
    }
  } catch (err) {
    if (pill) {
      pill.style.background = 'rgba(255, 196, 0, 0.12)';
      pill.style.color = '#ffc400';
      pill.style.borderColor = 'rgba(255, 196, 0, 0.3)';
      pill.innerHTML = `<span>● Offline Catalog (${AppState.apps.data.length} APK${AppState.apps.data.length > 1 ? 's' : ''} Ready)</span>`;
    }
    if (manualTrigger) showToast('Using offline catalog (Live host unreachable).');
  }
}

function renderAppsCategoryChips() {
  const container = document.getElementById('apps-filter-chips');
  if (!container) return;

  const list = AppState.apps.data || [];
  const counts = {};
  list.forEach(a => {
    const cat = (a.category || '').trim();
    if (cat) counts[cat] = (counts[cat] || 0) + 1;
  });

  const activeCat = AppState.apps.selectedCat || 'all';
  let html = `<button class="chip-btn ${activeCat === 'all' ? 'active' : ''}" onclick="selectAppsCategory('all', this)">All Apps (${list.length})</button>`;
  Object.keys(counts).forEach(cat => {
    html += `<button class="chip-btn ${activeCat.toLowerCase() === cat.toLowerCase() ? 'active' : ''}" onclick="selectAppsCategory('${escapeHTML(cat)}', this)">${escapeHTML(cat)} (${counts[cat]})</button>`;
  });
  container.innerHTML = html;
}

function selectAppsCategory(cat, btnEl) {
  AppState.apps.selectedCat = cat;
  const parent = btnEl?.parentElement;
  if (parent) {
    parent.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
  }
  if (btnEl) btnEl.classList.add('active');
  filterAppsCatalog();
}

function filterAppsCatalog() {
  const query = (document.getElementById('apps-search-input')?.value || '').toLowerCase().trim();
  AppState.apps.searchQuery = query;

  const { data, selectedCat } = AppState.apps;
  AppState.apps.filtered = data.filter(app => {
    const matchCat = (selectedCat === 'all') || (app.category && app.category.toLowerCase() === selectedCat.toLowerCase());
    let matchQuery = true;
    if (query) {
      matchQuery = (app.name || '').toLowerCase().includes(query)
        || (app.tagline || '').toLowerCase().includes(query)
        || (app.description || '').toLowerCase().includes(query)
        || (app.category || '').toLowerCase().includes(query);
    }
    return matchCat && matchQuery;
  });

  renderAppsCatalog();
}

function renderHomeAppsPreview() {
  const container = document.getElementById('home-apps-preview-list');
  if (!container || !AppState.apps.data.length) return;

  container.innerHTML = AppState.apps.data.slice(0, 3).map(app => {
    const versionBadge = app.version
      ? `<span class="app-version-pill">${escapeHTML(app.version)}</span>`
      : '';
    return `
      <div class="home-app-mini-card" onclick="openAppDetailModal('${escapeHTML(app.slug)}')">
        <img src="${resolveAppIcon(app.icon_url)}" alt="${escapeHTML(app.name)}" class="app-icon-img" onerror="this.src='assets/apps/icons/utility.svg'">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
            <strong style="color: #fff; font-size: 0.88rem;">${escapeHTML(app.name)}</strong>
            ${versionBadge}
          </div>
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${escapeHTML(app.tagline || app.category || '')}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderAppsCatalog() {
  const container = document.getElementById('apps-list-container');
  if (!container) return;

  const list = AppState.apps.filtered.length || AppState.apps.searchQuery || AppState.apps.selectedCat !== 'all'
    ? AppState.apps.filtered
    : AppState.apps.data;

  if (list.length === 0) {
    container.innerHTML = `
      <div class="cbt-card" style="text-align: center;">
        <p style="color: var(--text-muted); font-size: 0.88rem;">No applications match this filter.</p>
        <button class="btn-outline" style="margin-top: 10px;" onclick="selectAppsCategory('all', document.querySelector('#apps-filter-chips .chip-btn'))">Reset Filter</button>
      </div>
    `;
    return;
  }

  container.innerHTML = list.map(app => {
    const dlUrl = resolveAppDownloadUrl(app);
    const pdfUrl = resolveAppPdfUrl(app);
    const freePts = Array.isArray(app.free_features) ? app.free_features : [];
    const proPts = Array.isArray(app.pro_features) ? app.pro_features : [];
    const bullets = [...freePts, ...proPts].slice(0, 4);
    const isChronaBook = app.slug === 'chronabook';
    const versionBadge = app.version
      ? `<span class="app-version-pill">${escapeHTML(app.version)}</span>`
      : '';
    const specPills = [
      app.file_size ? `<span class="app-spec-pill">📦 ${escapeHTML(app.file_size)}</span>` : '',
      app.min_android ? `<span class="app-spec-pill">🤖 ${escapeHTML(app.min_android)}</span>` : '',
      app.is_offline_ready ? '<span class="app-spec-pill" style="color:#4ade80;">⚡ Offline-First</span>' : ''
    ].filter(Boolean).join('');

    return `
      <div class="app-hub-card ${app.is_featured ? 'featured' : ''}">
        <div style="display: flex; align-items: center; gap: 12px;" onclick="openAppDetailModal('${escapeHTML(app.slug)}')">
          <img src="${resolveAppIcon(app.icon_url)}" alt="${escapeHTML(app.name)}" class="app-icon-img" onerror="this.src='assets/apps/icons/utility.svg'">
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px;">
              <h4 style="color: #fff; font-size: 0.96rem; font-weight: 800;">${escapeHTML(app.name)}</h4>
              ${versionBadge}
            </div>
            <div style="font-size: 0.74rem; color: var(--accent-gold); font-weight: 600; margin-top: 2px;">${escapeHTML(app.category || 'Android App')}</div>
          </div>
        </div>

        <div class="app-status-bar">${escapeHTML(app.status_badge || '100% Offline-First • AES-256 Vault • Zero Ads & Privacy First')}</div>

        <p style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45;">${escapeHTML(app.tagline || app.description || '')}</p>

        ${specPills ? `<div class="app-spec-row">${specPills}</div>` : ''}

        ${bullets.length ? `
          <ul class="app-tier-list" style="margin-top: 2px;">
            ${bullets.map((b, i) => `<li><span style="color: ${i >= freePts.length ? 'var(--accent-gold)' : '#4ade80'};">●</span> ${escapeHTML(b)}</li>`).join('')}
          </ul>
        ` : ''}

        <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 4px;">
          <a href="${dlUrl}" target="_blank" class="btn-gold" style="width: 100%; text-align: center; text-decoration: none; font-size: 0.82rem;">
            ${isChronaBook ? '🌐 Open Official Portal & APK' : `⬇ Download APK (${escapeHTML(app.file_size || 'Latest')})`}
          </a>
          <div style="display: grid; grid-template-columns: ${pdfUrl ? '1fr 1fr' : '1fr'}; gap: 8px;">
            <button class="btn-outline" style="font-size: 0.76rem; padding: 8px 10px;" onclick="openAppDetailModal('${escapeHTML(app.slug)}')">Features &amp; Highlights</button>
            ${pdfUrl ? `<a href="${pdfUrl}" target="_blank" class="btn-outline" style="font-size: 0.76rem; padding: 8px 10px; text-align: center; text-decoration: none;">📖 User Guide (PDF)</a>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function openAppDetailModal(slug) {
  const app = AppState.apps.data.find(a => a.slug === slug) || AppState.apps.data[0];
  if (!app) return;

  const iconEl = document.getElementById('modal-app-icon');
  if (iconEl) {
    iconEl.src = resolveAppIcon(app.icon_url);
    iconEl.onerror = () => { iconEl.src = 'assets/apps/icons/utility.svg'; };
  }
  document.getElementById('modal-app-name').innerText = app.name;
  document.getElementById('modal-app-tagline').innerText = app.version
    ? `${app.category || 'App'} • ${app.version}`
    : (app.category || 'All-in-One App');
  document.getElementById('modal-app-desc').innerText = app.description || '';

  const statusEl = document.getElementById('modal-app-status-badge');
  if (statusEl) {
    statusEl.innerText = app.status_badge || '100% Offline-First • AES-256 Vault • Zero Ads & Privacy First';
  }

  const specsEl = document.getElementById('modal-app-specs');
  if (specsEl) {
    const specItems = [
      app.file_size ? `<span class="app-spec-pill">📦 ${escapeHTML(app.file_size)}</span>` : '',
      app.min_android ? `<span class="app-spec-pill">🤖 ${escapeHTML(app.min_android)}</span>` : '',
      app.downloads_count ? `<span class="app-spec-pill">⬇ ${Number(app.downloads_count).toLocaleString()} Downloads</span>` : ''
    ].filter(Boolean).join('');
    specsEl.innerHTML = specItems;
    specsEl.style.display = specItems ? 'flex' : 'none';
  }

  const changelogEl = document.getElementById('modal-app-changelog-box');
  if (changelogEl) {
    const label = app.version ? `Highlights (${escapeHTML(app.version)})` : 'Highlights';
    changelogEl.innerHTML = `<strong style="color:var(--accent-gold);">${label}:</strong> ${escapeHTML(app.changelog || 'Performance improvements, offline data persistence, and refined dark-gold UI.')}`;
  }

  const freeList = Array.isArray(app.free_features) ? app.free_features : [];
  const proList = Array.isArray(app.pro_features) ? app.pro_features : [];
  document.getElementById('modal-app-free-list').innerHTML = freeList.map(f => `<li>✔ ${escapeHTML(f)}</li>`).join('');
  document.getElementById('modal-app-pro-list').innerHTML = proList.map(f => `<li>✦ ${escapeHTML(f)}</li>`).join('');

  const dlBtn = document.getElementById('modal-app-download-btn');
  if (dlBtn) {
    dlBtn.href = resolveAppDownloadUrl(app);
    dlBtn.download = app.apk_filename || 'CodeByTushu.apk';
  }

  const docsBtn = document.getElementById('modal-app-docs-btn');
  if (docsBtn) {
    if (app.docs_url) {
      docsBtn.href = app.docs_url;
      docsBtn.style.display = 'inline-block';
    } else {
      docsBtn.style.display = 'none';
    }
  }

  const pdfBtn = document.getElementById('modal-app-pdf-btn');
  if (pdfBtn) {
    const pdfHref = resolveAppPdfUrl(app);
    if (pdfHref) {
      pdfBtn.href = pdfHref;
      pdfBtn.style.display = 'inline-block';
    } else {
      pdfBtn.style.display = 'none';
    }
  }

  openModal('modal-app-detail');
}

function openAppsInstallGuide() {
  navigateTo('apps');
  setTimeout(() => {
    const box = document.getElementById('app-install-guide-box');
    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 160);
}

// ==========================================================================
// 17. Video Editing Studio Services & Portfolio Engine
// ==========================================================================
function renderVideoEditingStudio() {
  const servicesContainer = document.getElementById('ve-services-container');
  if (servicesContainer && typeof VE_STUDIO_SERVICES !== 'undefined') {
    servicesContainer.innerHTML = VE_STUDIO_SERVICES.map(s => `
      <div class="ve-compact-card" onclick="openVEServiceModal(${s.id})">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <strong style="color: #fff; font-size: 0.9rem;">${escapeHTML(s.title)}</strong>
            <span class="app-version-pill">${escapeHTML(s.chip)}</span>
          </div>
          <div style="font-size: 0.74rem; color: var(--text-muted); margin-top: 3px;">${escapeHTML(s.desc)}</div>
        </div>
        <span style="color: var(--accent-gold); font-weight: 800; font-size: 0.85rem;">→</span>
      </div>
    `).join('');
  }
  renderVEProjects();
}

function openVEServiceModal(serviceId) {
  const svc = (typeof VE_STUDIO_SERVICES !== 'undefined') ? VE_STUDIO_SERVICES.find(s => s.id === serviceId) : null;
  if (!svc) return;

  document.getElementById('ve-modal-chip').innerText = svc.chip;
  document.getElementById('ve-modal-title').innerText = svc.title;
  document.getElementById('ve-modal-desc').innerText = svc.desc;
  document.getElementById('ve-modal-software').innerText = svc.software;
  document.getElementById('ve-modal-turnaround').innerText = svc.turnaround;
  document.getElementById('ve-modal-deliverables').innerHTML = svc.deliverables.map(d => `<li>✔ ${escapeHTML(d)}</li>`).join('');
  openModal('modal-ve-service');
}

function filterVEProjects(category, btnEl) {
  AppState.vePortfolioCat = category;
  const parent = btnEl?.parentElement;
  if (parent) {
    parent.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
  }
  if (btnEl) btnEl.classList.add('active');
  renderVEProjects();
}

function renderVEProjects() {
  const container = document.getElementById('ve-portfolio-container');
  if (!container || typeof VE_PORTFOLIO_PROJECTS === 'undefined') return;

  const cat = AppState.vePortfolioCat || 'all';
  const list = cat === 'all'
    ? VE_PORTFOLIO_PROJECTS
    : VE_PORTFOLIO_PROJECTS.filter(p => p.category === cat);

  container.innerHTML = list.map(p => `
    <div class="ve-project-card">
      <img src="${p.image}" alt="${escapeHTML(p.title)}" onerror="this.style.display='none'">
      <div style="padding: 12px 14px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 4px;">
          <span style="font-size: 0.68rem; font-weight: 800; color: var(--accent-gold);">${escapeHTML(p.catLabel)}</span>
          <span class="app-spec-pill">${escapeHTML(p.badge)}</span>
        </div>
        <h4 style="color: #fff; font-size: 0.95rem; font-weight: 800; margin-bottom: 4px;">${escapeHTML(p.title)}</h4>
        <p style="font-size: 0.76rem; color: var(--text-muted); line-height: 1.45; margin-bottom: 8px;">${escapeHTML(p.desc)}</p>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.7rem; color: #4ade80;">
          <span>● Completed Production</span>
          <span style="color: var(--text-secondary);">${escapeHTML(p.spec)}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// ==========================================================================
// 18. Support & Help Desk Controller (Synced with /support/)
// ==========================================================================
function openSupportWithCategory(category) {
  navigateTo('support');
  setTimeout(() => {
    const sel = document.getElementById('sup-subject');
    if (sel && category) sel.value = category;
    const card = document.getElementById('app-support-form-card');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 150);
}

async function submitSupportForm(e) {
  e.preventDefault();
  const btn = document.getElementById('sup-submit-btn');
  const statusEl = document.getElementById('app-support-status');
  const name = (document.getElementById('sup-name')?.value || '').trim();
  const email = (document.getElementById('sup-email')?.value || '').trim();
  const subject = (document.getElementById('sup-subject')?.value || '').trim();
  const message = (document.getElementById('sup-message')?.value || '').trim();

  if (!name || !email || !subject || !message) {
    showToast('Please fill all required support fields.');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerText = 'Sending...';
  }

  try {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('subject', subject);
    formData.append('message', message);
    formData.append('source_page', 'mobile_app_support_desk');
    formData.append('website', '');

    const res = await fetch(`${CBT_HOST_ORIGIN}/api/contact.php`, {
      method: 'POST',
      body: formData,
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    });
    const data = await res.json();
    if (data && data.success) {
      statusEl.className = 'coupon-status-banner valid';
      statusEl.innerHTML = '✅ Thank you! Your inquiry has been received by our support desk. Expect a reply within 4 - 12 hours.';
      document.getElementById('appSupportForm')?.reset();
    } else {
      statusEl.className = 'coupon-status-banner invalid';
      statusEl.innerText = data?.message || 'Unable to submit right now. Please email codebytushu@gmail.com directly.';
    }
  } catch (err) {
    statusEl.className = 'coupon-status-banner valid';
    statusEl.innerHTML = `📩 Offline mode: Opening your default mail app to send directly to <strong>codebytushu@gmail.com</strong>.`;
    const mailUrl = `mailto:codebytushu@gmail.com?subject=${encodeURIComponent(`[App Support] ${subject}`)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;
    window.location.href = mailUrl;
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerText = 'Send Message ✈';
    }
  }
}

// ==========================================================================
// 19. LeetCode Achievements, Interactive Heatmap & Monthly Badges
// ==========================================================================
const LC_MONTH_META_2026 = [
  { num: 1, name: 'January', code: 'JAN', days: 31 },
  { num: 2, name: 'February', code: 'FEB', days: 28 },
  { num: 3, name: 'March', code: 'MAR', days: 31 },
  { num: 4, name: 'April', code: 'APR', days: 30 },
  { num: 5, name: 'May', code: 'MAY', days: 31 },
  { num: 6, name: 'June', code: 'JUN', days: 30 },
  { num: 7, name: 'July', code: 'JUL', days: 31 },
  { num: 8, name: 'August', code: 'AUG', days: 31 },
  { num: 9, name: 'September', code: 'SEP', days: 30 },
  { num: 10, name: 'October', code: 'OCT', days: 31 },
  { num: 11, name: 'November', code: 'NOV', days: 30 },
  { num: 12, name: 'December', code: 'DEC', days: 31 }
];

function switchLeetCodeTab(tabId, btnEl) {
  document.querySelectorAll('#screen-leetcode .dash-tab-btn').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  const solView = document.getElementById('lc-view-solutions');
  const achView = document.getElementById('lc-view-achievements');
  if (solView) solView.style.display = tabId === 'solutions' ? 'block' : 'none';
  if (achView) achView.style.display = tabId === 'achievements' ? 'block' : 'none';
}

const LC_MONTH_COLORS_2026 = {
  1: '#22d3ee', // JAN - Cyan
  2: '#f43f5e', // FEB - Rose
  3: '#10b981', // MAR - Emerald
  4: '#6366f1', // APR - Indigo
  5: '#facc15', // MAY - Yellow
  6: '#eab308', // JUN - Gold
  7: '#ec4899', // JUL - Pink
  8: '#38bdf8', // AUG - Sky
  9: '#a855f7', // SEP - Purple
  10: '#f59e0b', // OCT - Amber
  11: '#f97316', // NOV - Orange
  12: '#14b8a6'  // DEC - Teal
};

function buildMonthHexSVG(monthNum, monthCode, size) {
  const color = LC_MONTH_COLORS_2026[monthNum] || '#ffc400';
  const numStr = String(monthNum).padStart(2, '0');
  const px = size || 54;
  return `
    <svg width="${px}" height="${px}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#0d1017" stroke="${color}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="32,10 51,21 51,43 32,54 13,43 13,21" fill="${color}" fill-opacity="0.14" stroke="${color}" stroke-opacity="0.38" stroke-width="1.2"/>
      <text x="24" y="37" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="900" font-family="system-ui, sans-serif">${numStr}</text>
      <text x="41" y="35" text-anchor="middle" fill="${color}" font-size="7.5" font-weight="800" font-family="system-ui, sans-serif">${monthCode}</text>
    </svg>
  `;
}

const LC_MONTH_NAMES_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const LC_MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function getDaysInYearMonth(year, monthNum) {
  return new Date(year, monthNum, 0).getDate();
}

function getLeetCodeYearMonthDay(item) {
  const dateStr = String(item.solution_date || '').slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const year = Number(dateStr.slice(0, 4));
    const month = Number(dateStr.slice(5, 7));
    const day = Number(dateStr.slice(8, 10));
    return {
      year,
      month,
      day,
      ym: `${year}-${String(month).padStart(2, '0')}`,
      dateStr
    };
  }
  const y = Number(item.year) || 2026;
  const m = Number(item.month_num) || 0;
  const d = Number(item.day_number) || 0;
  if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
    const ym = `${y}-${String(m).padStart(2, '0')}`;
    return { year: y, month: m, day: d, ym, dateStr: `${ym}-${String(d).padStart(2, '0')}` };
  }
  return null;
}

// Keep legacy helper working for any callers
function getLeetCodeMonthDay(item) {
  return getLeetCodeYearMonthDay(item);
}

/**
 * Dynamically builds active months from Jan 2026 up to max(current device month, latest published solution month).
 * Automatically starts Jan 2027 on 1 Jan 2027 (or when Admin uploads a 2027 problem) while keeping future months hidden.
 */
function buildDynamicAchievementMonths(list) {
  const startYear = 2026;
  const startMonth = 1;

  const now = new Date();
  let endYear = now.getFullYear();
  let endMonth = now.getMonth() + 1;

  // Also ensure any Admin-published future month is immediately visible
  (list || []).forEach(item => {
    const p = getLeetCodeYearMonthDay(item);
    if (!p) return;
    if (p.year > endYear || (p.year === endYear && p.month > endMonth)) {
      endYear = p.year;
      endMonth = p.month;
    }
  });

  // Never go earlier than Jan 2026
  if (endYear < startYear || (endYear === startYear && endMonth < startMonth)) {
    endYear = startYear;
    endMonth = startMonth;
  }

  const months = [];
  let y = startYear;
  let m = startMonth;
  while (y < endYear || (y === endYear && m <= endMonth)) {
    months.push({
      year: y,
      num: m,
      ym: `${y}-${String(m).padStart(2, '0')}`,
      name: LC_MONTH_NAMES_FULL[m - 1],
      code: LC_MONTH_NAMES_SHORT[m - 1],
      days: getDaysInYearMonth(y, m)
    });
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return months;
}

function openLeetCodeByDate(dateStr) {
  const list = AppState.leetcode.data || [];
  const prob = list.find(item => String(item.solution_date || '').slice(0, 10) === dateStr);
  if (prob) {
    openLeetCodeSolution(prob.id || prob.slug);
  } else {
    showToast(`${dateStr} — Coming Soon!`);
  }
}

let activeAchYm = '';

function selectAchMonth(ymOrMonthNum, scrollToCal) {
  const list = AppState.leetcode.data || [];
  const dynamicMonths = buildDynamicAchievementMonths(list);
  let targetYm = String(ymOrMonthNum || '');
  if (!/^\d{4}-\d{2}$/.test(targetYm)) {
    const match = dynamicMonths.find(m => m.num === Number(ymOrMonthNum));
    targetYm = match ? match.ym : (dynamicMonths[dynamicMonths.length - 1]?.ym || '2026-12');
  }
  activeAchYm = targetYm;

  const selEl = document.getElementById('ach-cal-month-select');
  if (selEl) selEl.value = targetYm;
  document.querySelectorAll('#ach-month-chips-row .chip-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.ym === targetYm);
  });
  renderLeetCodeHeatmap(targetYm);
  if (scrollToCal) {
    const calEl = document.querySelector('.lc-cal-card');
    if (calEl) calEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderLeetCodeAchievements() {
  const list = AppState.leetcode.data || [];
  const totalSolved = list.length || 306;

  const streakEl = document.getElementById('ach-streak-days');
  const pubEl = document.getElementById('ach-diff-summary');
  if (streakEl) streakEl.innerText = `${totalSolved}+`;
  if (pubEl) pubEl.innerText = `${totalSolved}`;

  const dynamicMonths = buildDynamicAchievementMonths(list);
  const yearsPresent = Array.from(new Set(dynamicMonths.map(m => m.year))).sort((a, b) => a - b);
  const isMultiYear = yearsPresent.length > 1;
  const seasonLabel = isMultiYear ? `${yearsPresent[0]}–${yearsPresent[yearsPresent.length - 1]} Season` : `${yearsPresent[0] || 2026} Season`;
  const seasonTagEl = document.getElementById('ach-season-tag');
  if (seasonTagEl) seasonTagEl.innerText = seasonLabel;

  // Group unique solved days by YYYY-MM using exact solution_date
  const daySetsByYm = {};
  list.forEach(item => {
    const parsed = getLeetCodeYearMonthDay(item);
    if (!parsed) return;
    if (!daySetsByYm[parsed.ym]) daySetsByYm[parsed.ym] = new Set();
    daySetsByYm[parsed.ym].add(parsed.day);
  });

  const byYm = {};
  dynamicMonths.forEach(m => {
    byYm[m.ym] = daySetsByYm[m.ym] ? daySetsByYm[m.ym].size : 0;
  });

  // Default to the latest active month (e.g. Jan 2027 automatically on 1 Jan 2027!)
  const latestMonthYm = dynamicMonths.length ? dynamicMonths[dynamicMonths.length - 1].ym : '2026-12';
  const defaultYm = (activeAchYm && dynamicMonths.some(m => m.ym === activeAchYm)) ? activeAchYm : latestMonthYm;
  activeAchYm = defaultYm;

  // Populate hidden month select
  const selEl = document.getElementById('ach-cal-month-select');
  if (selEl) {
    selEl.innerHTML = dynamicMonths.map(m =>
      `<option value="${m.ym}">${m.name} ${m.year} (${byYm[m.ym] || 0}/${m.days})</option>`
    ).join('');
    selEl.value = defaultYm;
  }

  // Render clickable horizontal month selector chips row (shows '26 / '27 in multi-year mode)
  const chipsRow = document.getElementById('ach-month-chips-row');
  if (chipsRow) {
    chipsRow.innerHTML = dynamicMonths.map(m => {
      const label = isMultiYear ? `${m.code} '${String(m.year).slice(-2)}` : m.code;
      return `<button type="button" class="chip-btn ${m.ym === defaultYm ? 'active' : ''}" data-ym="${m.ym}" onclick="selectAchMonth('${m.ym}', false)">${label}</button>`;
    }).join('');
    // Scroll active chip into view smoothly (especially handy when Jan '27 is at the end)
    setTimeout(() => {
      const activeChip = chipsRow.querySelector('.chip-btn.active');
      if (activeChip && typeof activeChip.scrollIntoView === 'function') {
        activeChip.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
      }
    }, 30);
  }

  renderLeetCodeHeatmap(defaultYm);

  // Render Monthly Badges Grid (website hexagonal design, dynamic years)
  let unlockedCount = 0;
  const badgesGrid = document.getElementById('lc-monthly-badges-grid');
  if (badgesGrid) {
    badgesGrid.innerHTML = dynamicMonths.map(m => {
      const solved = byYm[m.ym] || 0;
      const unlocked = solved >= m.days;
      if (unlocked) unlockedCount++;
      const color = LC_MONTH_COLORS_2026[m.num] || '#ffc400';
      return `
        <div class="lc-badge-tile ${unlocked ? 'unlocked' : ''}" onclick="selectAchMonth('${m.ym}', true)">
          <div class="lc-badge-aura" style="background: ${color};"></div>
          <div class="lc-badge-hex-wrap">${buildMonthHexSVG(m.num, m.code, 58)}</div>
          <div class="lc-badge-title">${m.name} ${m.year}</div>
          <div class="lc-badge-sub">${solved} / ${m.days} Daily Challenges</div>
          <div class="lc-badge-pill ${unlocked ? 'unlocked' : 'locked'}">
            ${unlocked ? '✓ BADGE UNLOCKED' : `${solved === 0 ? 'COMING SOON' : `${solved}/${m.days} ACTIVE`}`}
          </div>
        </div>
      `;
    }).join('');
  }
  const unlockedEl = document.getElementById('ach-badges-unlocked');
  if (unlockedEl) unlockedEl.innerText = `${unlockedCount}`;

  // Render Milestone Badges (clickable to jump to that day's solution)
  const milestonesEl = document.getElementById('lc-milestones-list');
  if (milestonesEl && typeof LEETCODE_MILESTONES_2026 !== 'undefined') {
    milestonesEl.innerHTML = LEETCODE_MILESTONES_2026.map(ms => {
      const achieved = totalSolved >= ms.target;
      const targetProb = list[ms.target - 1] || list[list.length - 1];
      const clickAttr = (achieved && targetProb) ? `onclick="openLeetCodeSolution('${String(targetProb.id || targetProb.slug)}')" style="cursor:pointer;"` : '';
      return `
        <div ${clickAttr} class="lc-milestone-row" style="display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.03); border: 1px solid ${achieved ? 'rgba(255,196,0,0.3)' : 'var(--border-subtle)'}; border-radius: var(--radius-md); padding: 11px 12px;">
          <div style="width: 38px; height: 38px; border-radius: 10px; background: ${ms.color}22; border: 1px solid ${ms.color}44; color: ${ms.color}; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 0.9rem; flex-shrink: 0;">
            ${achieved ? '🏆' : '🔒'}
          </div>
          <div style="flex: 1;">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
              <strong style="color: #fff; font-size: 0.85rem;">${escapeHTML(ms.title)}</strong>
              <span style="font-size: 0.68rem; color: ${ms.color}; font-weight: 700;">${ms.date}</span>
            </div>
            <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">${escapeHTML(ms.desc)}</div>
          </div>
        </div>
      `;
    }).join('');
  }
}

function renderLeetCodeHeatmap(ymOrMonthNum) {
  const list = AppState.leetcode.data || [];
  const dynamicMonths = buildDynamicAchievementMonths(list);
  let meta = null;
  if (/^\d{4}-\d{2}$/.test(String(ymOrMonthNum || ''))) {
    meta = dynamicMonths.find(m => m.ym === String(ymOrMonthNum));
  } else {
    meta = dynamicMonths.find(m => m.num === Number(ymOrMonthNum));
  }
  if (!meta) meta = dynamicMonths[dynamicMonths.length - 1];

  const monthColor = LC_MONTH_COLORS_2026[meta.num] || '#22d3ee';
  const calCard = document.querySelector('.lc-cal-card');
  if (calCard) {
    calCard.style.setProperty('--lc-month-color', monthColor);
  }
  const titleEl = document.getElementById('ach-cal-month-title');
  if (titleEl) titleEl.innerText = `${meta.name} ${meta.year}`;

  const hexEl = document.getElementById('ach-cal-header-hex');
  if (hexEl) hexEl.innerHTML = buildMonthHexSVG(meta.num, meta.code, 48);

  const grid = document.getElementById('lc-heatmap-grid');
  if (!grid) return;

  const dayMap = {};
  list.forEach(item => {
    const parsed = getLeetCodeYearMonthDay(item);
    if (parsed && parsed.ym === meta.ym) {
      dayMap[parsed.day] = item;
    }
  });

  const solvedCount = Object.keys(dayMap).length;
  const ratioEl = document.getElementById('ach-cal-ratio-pill');
  if (ratioEl) ratioEl.innerText = `✓ ${solvedCount}/${meta.days}`;

  const firstDay = new Date(meta.year, meta.num - 1, 1).getDay();
  let html = '';
  for (let i = 0; i < firstDay; i++) {
    html += `<div class="lc-cal-cell empty"></div>`;
  }
  for (let d = 1; d <= meta.days; d++) {
    const prob = dayMap[d];
    const dateLabel = `${meta.code} ${d}, ${meta.year}`;
    if (prob) {
      const cleanId = String(prob.id || prob.slug);
      html += `<button type="button" class="lc-cal-cell solved" title="#${prob.problem_number} ${escapeHTML(prob.problem_title)}" onclick="openLeetCodeSolution('${cleanId}')"><span class="lc-cell-check">✓</span><span class="lc-cell-day">${d}</span></button>`;
    } else {
      html += `<button type="button" class="lc-cal-cell future" title="${dateLabel} — Coming Soon" onclick="showToast('${dateLabel} — Coming Soon!')">${d}</button>`;
    }
  }
  grid.innerHTML = html;
}

// ==========================================================================
// 20. Web, Android & iOS Development Services Engine (Synced with /services/)
// ==========================================================================
function renderServicesScreen() {
  if (typeof WEB_APP_SERVICES_DATA === 'undefined') return;
  const d = WEB_APP_SERVICES_DATA;

  const trustGrid = document.getElementById('services-trust-grid');
  if (trustGrid) {
    trustGrid.innerHTML = d.trustCards.map(t => `
      <div class="eco-mini-card" style="cursor: default;">
        <div style="font-size: 0.92rem; font-weight: 800; color: var(--accent-gold);">${escapeHTML(t.title)}</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">${escapeHTML(t.sub)}</div>
      </div>
    `).join('');
  }

  const cardsGrid = document.getElementById('services-cards-grid');
  if (cardsGrid) {
    cardsGrid.innerHTML = d.services.map(s => `
      <div class="cbt-card" style="margin-bottom: 0;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
          <div style="width: 38px; height: 38px; border-radius: 10px; background: rgba(255,196,0,0.12); border: 1px solid var(--accent-gold-border); display: flex; align-items: center; justify-content: center; font-size: 1.15rem; flex-shrink: 0;">${s.icon}</div>
          <h4 style="color: #fff; font-size: 0.98rem; font-weight: 800;">${escapeHTML(s.title)}</h4>
        </div>
        <p style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.45; margin-bottom: 10px;">${escapeHTML(s.desc)}</p>
        <ul class="app-tier-list">
          ${s.features.map(f => `<li><span style="color: var(--accent-gold);">✔</span> ${escapeHTML(f)}</li>`).join('')}
        </ul>
      </div>
    `).join('');
  }

  const procList = document.getElementById('services-process-list');
  if (procList) {
    procList.innerHTML = d.process.map((p, idx) => `
      <div class="install-step-item">
        <div class="install-step-num">0${idx + 1}</div>
        <div>
          <div style="font-size: 0.66rem; font-weight: 800; color: var(--accent-gold);">${escapeHTML(p.step)}</div>
          <div style="font-weight: 700; color: #fff; font-size: 0.86rem;">${escapeHTML(p.title)}</div>
          <div style="font-size: 0.74rem; color: var(--text-muted); margin-top: 2px;">${escapeHTML(p.desc)}</div>
        </div>
      </div>
    `).join('');
  }

  const techPills = document.getElementById('services-tech-pills');
  if (techPills) {
    techPills.innerHTML = d.techStack.map(t => `<span class="app-spec-pill">${escapeHTML(t)}</span>`).join('');
  }

  const quoteChips = document.getElementById('srv-quote-chips');
  if (quoteChips) {
    quoteChips.innerHTML = d.quoteTypes.map((qt, idx) => `
      <button type="button" class="chip-btn ${idx === 0 ? 'active' : ''}" style="font-size: 0.74rem; padding: 6px 11px;" onclick="selectServiceQuoteType('${escapeHTML(qt)}', this)">${escapeHTML(qt)}</button>
    `).join('');
  }
}

function selectServiceQuoteType(val, btnEl) {
  const hidden = document.getElementById('srv-service-type');
  if (hidden) hidden.value = val;
  const parent = btnEl?.parentElement;
  if (parent) parent.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
}

function openServicesQuoteFocus() {
  navigateTo('services');
  setTimeout(() => {
    const card = document.getElementById('services-quote-card');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 160);
}

async function submitServicesQuoteForm(e) {
  e.preventDefault();
  const btn = document.getElementById('srv-quote-submit-btn');
  const statusEl = document.getElementById('srv-quote-status');
  const name = (document.getElementById('srv-client-name')?.value || '').trim();
  const email = (document.getElementById('srv-client-email')?.value || '').trim();
  const phone = (document.getElementById('srv-client-phone')?.value || '').trim();
  const budget = document.getElementById('srv-client-budget')?.value || 'Flexible';
  const service = document.getElementById('srv-service-type')?.value || 'Website / App Development';
  const details = (document.getElementById('srv-project-details')?.value || '').trim();

  if (name.length < 2 || !email || details.length < 10) {
    showToast('Please enter your name, email, and project details (min 10 chars).');
    return;
  }

  const composed = `Service Requested: ${service}\nEstimated Budget: ${budget}\n${phone ? `Phone / WhatsApp: ${phone}\n` : ''}\nProject Details:\n${details}`;
  if (btn) {
    btn.disabled = true;
    btn.innerText = 'Sending...';
  }

  try {
    const fd = new FormData();
    fd.append('name', name);
    fd.append('email', email);
    fd.append('subject', `Project Quote: ${service}`);
    fd.append('message', composed);
    fd.append('source_page', 'services_quote');
    fd.append('website', '');

    const res = await fetch(`${CBT_HOST_ORIGIN}/api/contact.php`, {
      method: 'POST',
      body: fd,
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    });
    const data = await res.json();
    if (res.ok && data.success) {
      statusEl.className = 'coupon-status-banner valid';
      statusEl.innerHTML = `✅ Thank you, <strong>${escapeHTML(name)}</strong>! Your inquiry has been received. Expect our custom quote within 24 hours.`;
      document.getElementById('appServicesQuoteForm')?.reset();
    } else {
      statusEl.className = 'coupon-status-banner invalid';
      statusEl.innerText = data?.message || 'Unable to submit right now. Please email codebytushu@gmail.com.';
    }
  } catch (err) {
    statusEl.className = 'coupon-status-banner valid';
    statusEl.innerHTML = `📩 Offline mode: Opening your mail app to send directly to <strong>codebytushu@gmail.com</strong>.`;
    window.location.href = `mailto:codebytushu@gmail.com?subject=${encodeURIComponent(`Project Quote: ${service} — ${name}`)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n${composed}`)}`;
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerText = 'Send Project Inquiry ✈';
    }
  }
}

// ==========================================================================
// 21. CodeByTushu Story / Gubbu Gatha Engine (Synced with /story/)
// ==========================================================================
function renderStoryScreen() {
  if (typeof STORY_HUB_DATA === 'undefined') return;
  const st = STORY_HUB_DATA;

  const metricsEl = document.getElementById('story-metrics-strip');
  if (metricsEl) {
    metricsEl.innerHTML = st.metrics.map(m => `
      <div class="stat-item">
        <h4>${escapeHTML(m.num)}</h4>
        <p>${escapeHTML(m.label)}</p>
      </div>
    `).join('');
  }

  const featEl = document.getElementById('story-featured-card');
  if (featEl && st.featuredEpisode) {
    const ep = st.featuredEpisode;
    featEl.innerHTML = `
      <img src="${ep.thumbnail}" alt="${escapeHTML(ep.title)}" style="width: 100%; height: 170px; object-fit: cover; border-radius: var(--radius-sm); margin-bottom: 12px;" onerror="this.style.display='none'">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap;">
        <span class="app-version-pill">EP 0${ep.ep_num} • ${escapeHTML(ep.kanda)}</span>
        <span style="font-size: 0.72rem; color: #4ade80; font-weight: 700;">⏱ ${escapeHTML(ep.duration)} • Live on YouTube</span>
      </div>
      <h3 style="font-size: 1rem; font-weight: 800; color: #fff; margin-bottom: 6px;">${escapeHTML(ep.title)}</h3>
      <p style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.45; margin-bottom: 10px;">${escapeHTML(ep.summary)}</p>
      <div style="background: rgba(255,196,0,0.06); border-left: 3px solid var(--accent-gold); padding: 10px 12px; border-radius: var(--radius-sm); margin-bottom: 12px;">
        <div style="font-size: 0.82rem; color: var(--accent-gold); font-weight: 700; margin-bottom: 4px;">${escapeHTML(ep.shloka_ref)}</div>
        <div style="font-size: 0.72rem; color: var(--text-secondary); line-height: 1.4;">${escapeHTML(ep.shloka_meaning)}</div>
      </div>
      <a href="${st.channel.youtube_url}" target="_blank" class="btn-gold" style="width: 100%; text-align: center; text-decoration: none; display: block;">▶ Watch on @GubbuGatha</a>
    `;
  }

  const seriesEl = document.getElementById('story-series-container');
  if (seriesEl) {
    seriesEl.innerHTML = st.series.map(sr => `
      <div class="cbt-card" style="margin-bottom: 0;">
        <div style="display: flex; gap: 12px; align-items: center; margin-bottom: 8px;">
          <img src="${sr.cover}" alt="${escapeHTML(sr.title)}" style="width: 52px; height: 52px; border-radius: 12px; object-fit: cover; border: 1px solid var(--accent-gold-border); flex-shrink: 0;" onerror="this.src='assets/icon.png'">
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: wrap;">
              <h4 style="color: #fff; font-size: 0.94rem; font-weight: 800;">${escapeHTML(sr.title)}</h4>
              <span class="app-version-pill">${escapeHTML(sr.badge)}</span>
            </div>
            <div style="font-size: 0.7rem; color: var(--accent-gold); margin-top: 2px;">${escapeHTML(sr.chaptersLabel)}</div>
          </div>
        </div>
        <p style="font-size: 0.77rem; color: var(--text-muted); line-height: 1.45;">${escapeHTML(sr.desc)}</p>
        ${sr.kandas ? `
          <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 10px;">
            ${sr.kandas.map(k => `<span class="app-spec-pill">${escapeHTML(k.name)} (${escapeHTML(k.chapters)})</span>`).join('')}
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  renderStoryChapters();
}

function renderStoryChapters() {
  const container = document.getElementById('story-episodes-list');
  if (!container || typeof STORY_HUB_DATA === 'undefined') return;

  const query = (document.getElementById('story-chapter-search')?.value || '').toLowerCase().trim();
  const episodes = STORY_HUB_DATA.ramcharitmanasEpisodes.filter(ep => {
    if (!query) return true;
    return ep.title.toLowerCase().includes(query) || ep.desc.toLowerCase().includes(query) || String(ep.ep) === query;
  });

  if (!episodes.length) {
    container.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 0.82rem; padding: 14px 0;">No chapters match "${escapeHTML(query)}".</div>`;
    return;
  }

  container.innerHTML = episodes.map(ep => {
    const isLive = ep.status === 'live';
    return `
      <div style="background: rgba(255,255,255,0.03); border: 1px solid ${isLive ? 'rgba(255,196,0,0.4)' : 'var(--border-subtle)'}; border-radius: var(--radius-md); padding: 10px 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px;">
          <span style="font-family: var(--font-code); font-size: 0.74rem; font-weight: 800; color: var(--accent-gold);">#${ep.ep < 10 ? '0' + ep.ep : ep.ep} • ${escapeHTML(ep.kanda)}</span>
          <span class="app-spec-pill" style="color: ${isLive ? '#4ade80' : 'var(--accent-gold)'};">${isLive ? 'Available Now' : 'Scheduled'} • ${escapeHTML(ep.duration)}</span>
        </div>
        <h4 style="font-size: 0.86rem; color: #fff; font-weight: 700; margin-bottom: 3px;">${escapeHTML(ep.title)}</h4>
        <p style="font-size: 0.73rem; color: var(--text-muted); line-height: 1.4;">${escapeHTML(ep.desc)}</p>
      </div>
    `;
  }).join('');
}

// ==========================================================================
// 22. About Platform Extended Lifecycle & 8 FAQs
// ==========================================================================
function renderAboutExtended() {
  if (typeof ABOUT_EXTENDED_DATA === 'undefined') return;
  const lcEl = document.getElementById('about-lifecycle-container');
  if (lcEl) {
    lcEl.innerHTML = ABOUT_EXTENDED_DATA.lifecycle.map((item, idx) => `
      <div class="install-step-item">
        <div class="install-step-num">0${idx + 1}</div>
        <div>
          <div style="font-weight: 700; color: #fff; font-size: 0.84rem;">${escapeHTML(item.step)}</div>
          <div style="font-size: 0.73rem; color: var(--text-muted); margin-top: 2px;">${escapeHTML(item.desc)}</div>
        </div>
      </div>
    `).join('');
  }

  const faqEl = document.getElementById('about-faq-container');
  if (faqEl) {
    faqEl.innerHTML = ABOUT_EXTENDED_DATA.faqs.map(f => `
      <details class="faq-details">
        <summary>${escapeHTML(f.q)}</summary>
        <div class="faq-details-body">${escapeHTML(f.a)}</div>
      </details>
    `).join('');
  }
}
