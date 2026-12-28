/**
 * CodeByTushu In-App OTA Update Service (Capacitor Android + Web Fallback)
 * Checks GitHub Releases API, shows a 24-hour snoozable centered popup modal,
 * and downloads + installs the latest signed APK directly inside the app.
 */
(function () {
  const CURRENT_VERSION = '1.0.4';
  const GITHUB_REPO = 'Tushpendra-Kumar/CodeByTushu-App';
  const APK_ASSET_NAME = 'CodeByTushu.apk';
  const SNOOZE_KEY = 'cbt_update_snooze_until';
  const SNOOZE_MS = 24 * 60 * 60 * 1000; // 24 hours

  const state = {
    latestRelease: null,
    downloading: false,
    progressListenerRegistered: false
  };

  function getAppUpdaterPlugin() {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AppUpdater) {
      return window.Capacitor.Plugins.AppUpdater;
    }
    return null;
  }

  function normalizeVersion(v) {
    return String(v || '0.0.0').trim().replace(/^v/i, '');
  }

  function isNewerVersion(remoteVer, localVer) {
    const r = normalizeVersion(remoteVer).split('.').map(n => parseInt(n, 10) || 0);
    const l = normalizeVersion(localVer).split('.').map(n => parseInt(n, 10) || 0);
    const len = Math.max(r.length, l.length, 3);
    for (let i = 0; i < len; i++) {
      const rv = r[i] || 0;
      const lv = l[i] || 0;
      if (rv > lv) return true;
      if (rv < lv) return false;
    }
    return false;
  }

  function isSnoozed() {
    try {
      const until = parseInt(localStorage.getItem(SNOOZE_KEY) || '0', 10);
      return Number.isFinite(until) && Date.now() < until;
    } catch (e) {
      return false;
    }
  }

  function setSnooze24Hours() {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function clearSnooze() {
    try {
      localStorage.removeItem(SNOOZE_KEY);
    } catch (e) {
      // Ignore storage errors
    }
  }

  function getFallbackDownloadUrl() {
    return `https://github.com/${GITHUB_REPO}/releases/latest/download/${APK_ASSET_NAME}`;
  }

  function setModalProgress(percent, statusText) {
    const wrap = document.getElementById('update-progress-wrap');
    const bar = document.getElementById('update-progress-bar');
    const label = document.getElementById('update-progress-text');
    if (wrap) wrap.style.display = 'block';
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, percent))}%`;
    if (label && statusText) label.innerText = statusText;
  }

  function resetModalControls() {
    const btnNow = document.getElementById('btn-update-now');
    const btnCancel = document.getElementById('btn-update-cancel');
    const wrap = document.getElementById('update-progress-wrap');
    if (btnNow) {
      btnNow.disabled = false;
      btnNow.innerText = 'Update Now';
    }
    if (btnCancel) {
      btnCancel.disabled = false;
      btnCancel.innerText = 'Cancel (Remind in 24h)';
    }
    if (wrap) wrap.style.display = 'none';
    state.downloading = false;
  }

  function showUpdateModal(releaseInfo) {
    const modal = document.getElementById('modal-app-update');
    if (!modal) return;

    const curEl = document.getElementById('update-current-version');
    const newEl = document.getElementById('update-latest-version');
    const notesEl = document.getElementById('update-release-notes');

    if (curEl) curEl.innerText = `v${CURRENT_VERSION}`;
    if (newEl) newEl.innerText = `v${releaseInfo.version}`;
    if (notesEl) {
      notesEl.innerText = releaseInfo.notes
        ? releaseInfo.notes.replace(/[#*`]/g, '').trim().slice(0, 260)
        : 'A newer version of CodeByTushu is available with improvements and latest website sync.';
    }

    resetModalControls();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeUpdateModal(snooze) {
    const modal = document.getElementById('modal-app-update');
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
    if (snooze) {
      setSnooze24Hours();
      if (typeof showToast === 'function') {
        showToast('Update postponed. We will remind you again in 24 hours.');
      }
    }
  }

  function updateSettingsCard(text, color) {
    const statusEl = document.getElementById('settings-update-status');
    const verEl = document.getElementById('settings-current-version');
    if (verEl) verEl.innerText = `v${CURRENT_VERSION}`;
    if (statusEl) {
      statusEl.innerText = text;
      statusEl.style.color = color || 'var(--text-muted)';
    }
  }

  async function fetchLatestRelease() {
    const apiUrl = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
    const res = await fetch(apiUrl, {
      method: 'GET',
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    });

    if (res.status === 404) {
      return { noReleaseYet: true };
    }
    if (!res.ok) {
      throw new Error(`GitHub API HTTP ${res.status}`);
    }

    const data = await res.json();
    const version = normalizeVersion(data.tag_name || data.name || '');
    const asset = Array.isArray(data.assets)
      ? data.assets.find(a => a.name === APK_ASSET_NAME) || data.assets.find(a => /\.apk$/i.test(a.name || ''))
      : null;

    return {
      version,
      tagName: data.tag_name || `v${version}`,
      notes: data.body || '',
      downloadUrl: (asset && asset.browser_download_url) ? asset.browser_download_url : getFallbackDownloadUrl(),
      noReleaseYet: false
    };
  }

  async function checkForUpdates(options = {}) {
    const manual = Boolean(options.manual);
    const checkBtn = document.getElementById('btn-check-updates-manual');

    if (manual && checkBtn) {
      checkBtn.disabled = true;
      checkBtn.innerText = 'Checking...';
      updateSettingsCard('Checking GitHub Releases for latest version...', 'var(--accent-gold)');
    }

    try {
      const release = await fetchLatestRelease();
      if (release.noReleaseYet) {
        updateSettingsCard(`You are on v${CURRENT_VERSION}. No published GitHub release yet.`, 'var(--text-muted)');
        if (manual && typeof showToast === 'function') {
          showToast('No GitHub release published yet.');
        }
        return;
      }

      state.latestRelease = release;
      const hasUpdate = isNewerVersion(release.version, CURRENT_VERSION);

      if (hasUpdate) {
        updateSettingsCard(`Update available: v${release.version} (Current: v${CURRENT_VERSION})`, '#4ade80');
        if (manual || !isSnoozed()) {
          showUpdateModal(release);
        }
      } else {
        updateSettingsCard(`You are up to date (v${CURRENT_VERSION})`, '#4ade80');
        if (manual && typeof showToast === 'function') {
          showToast(`You're on the latest version (v${CURRENT_VERSION})!`);
        }
      }
    } catch (err) {
      updateSettingsCard('Could not check updates right now. Please try again later.', '#fca5a5');
      if (manual && typeof showToast === 'function') {
        showToast('Failed to check for updates. Check your internet connection.');
      }
    } finally {
      if (manual && checkBtn) {
        checkBtn.disabled = false;
        checkBtn.innerText = 'Check for Updates';
      }
    }
  }

  function registerProgressListener(plugin) {
    if (!plugin || state.progressListenerRegistered || typeof plugin.addListener !== 'function') {
      return;
    }
    state.progressListenerRegistered = true;
    plugin.addListener('downloadProgress', (info) => {
      const pct = Number(info && info.progress) || 0;
      const status = info && info.status ? info.status : `Downloading update... ${pct}%`;
      setModalProgress(pct, status);
    });
  }

  async function startUpdateDownload() {
    if (state.downloading) return;
    const release = state.latestRelease || {
      version: 'latest',
      downloadUrl: getFallbackDownloadUrl()
    };

    const btnNow = document.getElementById('btn-update-now');
    const btnCancel = document.getElementById('btn-update-cancel');
    state.downloading = true;
    clearSnooze();

    if (btnNow) {
      btnNow.disabled = true;
      btnNow.innerText = 'Downloading...';
    }
    if (btnCancel) {
      btnCancel.disabled = true;
    }

    const plugin = getAppUpdaterPlugin();
    if (plugin && typeof plugin.downloadAndInstall === 'function') {
      try {
        registerProgressListener(plugin);
        setModalProgress(5, 'Starting in-app APK download...');
        const res = await plugin.downloadAndInstall({
          url: release.downloadUrl,
          fileName: APK_ASSET_NAME
        });

        if (res && res.permissionRequired) {
          setModalProgress(100, 'Please allow "Install unknown apps" permission, then tap Update Now again.');
          state.downloading = false;
          if (btnNow) {
            btnNow.disabled = false;
            btnNow.innerText = 'Retry Install';
          }
          if (btnCancel) btnCancel.disabled = false;
          return;
        }

        setModalProgress(100, 'Installer opened! Tap Install to complete update.');
        setTimeout(() => {
          closeUpdateModal(false);
          resetModalControls();
        }, 1200);
      } catch (err) {
        setModalProgress(0, `Download failed: ${(err && err.message) ? err.message : 'Try again.'}`);
        state.downloading = false;
        if (btnNow) {
          btnNow.disabled = false;
          btnNow.innerText = 'Retry Update';
        }
        if (btnCancel) btnCancel.disabled = false;
      }
      return;
    }

    // Web browser fallback (outside native Android shell)
    setModalProgress(100, 'Opening APK download link...');
    window.open(release.downloadUrl, '_blank');
    setTimeout(() => {
      closeUpdateModal(false);
      resetModalControls();
    }, 800);
  }

  window.CodeByTushuUpdater = {
    CURRENT_VERSION,
    GITHUB_REPO,
    checkForUpdates,
    manualCheckForUpdates: () => checkForUpdates({ manual: true }),
    startUpdateDownload,
    cancelUpdate: () => closeUpdateModal(true)
  };

  document.addEventListener('DOMContentLoaded', () => {
    updateSettingsCard(`Installed version: v${CURRENT_VERSION}`, 'var(--text-muted)');
    const drawerVer = document.getElementById('drawer-version-label');
    if (drawerVer) drawerVer.innerText = `CodeByTushu App v${CURRENT_VERSION}`;

    // Auto-check shortly after app launch
    setTimeout(() => {
      checkForUpdates({ manual: false });
    }, 2200);
  });

  // Also re-check when app returns from background (so 24h reminder triggers without force-closing)
  let lastResumeCheck = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && (Date.now() - lastResumeCheck > 30 * 60 * 1000)) {
      lastResumeCheck = Date.now();
      checkForUpdates({ manual: false });
    }
  });
})();
