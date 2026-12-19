// JobPilot Extension Popup Logic

const JOBPILOT_API = 'http://localhost:3000/api/extension';

document.addEventListener('DOMContentLoaded', async () => {
  let candidate = null;

  // Fetch candidate profile from local server or storage
  try {
    const res = await fetch(`${JOBPILOT_API}/sync`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.candidate) {
        candidate = data.candidate;
        renderCandidate(candidate);
        setConnected(true);
      }
    }

    // Fetch Daily 100 Goal Progress
    const goalRes = await fetch('http://localhost:3000/api/daily-goal');
    if (goalRes.ok) {
      const goalData = await goalRes.json();
      if (goalData.success) {
        renderDailyGoal(goalData);
      }
    }
  } catch (e) {
    setConnected(false);
  }

  if (!candidate && typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['candidate'], (result) => {
      if (result && result.candidate) {
        candidate = result.candidate;
        renderCandidate(candidate);
      }
    });
  }

  function setConnected(isConnected) {
    const dot = document.querySelector('.jp-dot');
    const text = document.getElementById('jp-status-text');
    if (dot && text) {
      if (isConnected) {
        dot.style.background = '#22c55e';
        text.innerText = 'Connected';
      } else {
        dot.style.background = '#eab308';
        text.innerText = 'Offline / Local';
      }
    }
  }

  function renderCandidate(c) {
    const nameEl = document.getElementById('jp-candidate-name');
    const roleEl = document.getElementById('jp-candidate-role');
    if (nameEl && c.fullName) nameEl.innerText = c.fullName;
    if (roleEl && c.currentRole) roleEl.innerText = `${c.currentRole} • 2.0y exp`;
  }

  function renderDailyGoal(g) {
    const countEl = document.getElementById('jp-goal-count');
    const barEl = document.getElementById('jp-goal-bar');
    if (countEl) countEl.innerText = `${g.appliedToday} / ${g.dailyTarget}`;
    if (barEl) barEl.style.width = `${g.progressPercent}%`;
  }

  // 1-Click Autofill Button in Popup
  const autofillBtn = document.getElementById('jp-btn-autofill-popup');
  if (autofillBtn) {
    autofillBtn.addEventListener('click', async () => {
      autofillBtn.innerHTML = '<span>Filling Form...</span>';

      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs[0]?.id) return;
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          func: () => {
            const btn = document.getElementById('jp-btn-autofill');
            if (btn) btn.click();
          },
        });
      });

      setTimeout(() => {
        autofillBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
          <span>Autofilled!</span>
        `;
        setTimeout(() => {
          autofillBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polyline></svg>
            <span>1-Click AutoFill Form</span>
          `;
        }, 2000);
      }, 500);
    });
  }

  // Save Job Button in Popup
  const saveJobBtn = document.getElementById('jp-btn-save-job-popup');
  if (saveJobBtn) {
    saveJobBtn.addEventListener('click', async () => {
      saveJobBtn.innerHTML = '<span>Saving...</span>';

      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs[0]?.id) return;
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          func: () => {
            const btn = document.getElementById('jp-btn-save-job');
            if (btn) btn.click();
          },
        });
      });

      setTimeout(() => {
        saveJobBtn.innerHTML = '<span>Job Saved!</span>';
        setTimeout(() => {
          saveJobBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
            <span>Save Job to JobPilot</span>
          `;
        }, 2000);
      }, 600);
    });
  }

  // Quick Copy Buttons
  document.querySelectorAll('.jp-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const type = chip.getAttribute('data-copy');
      const c = candidate || {
        email: 'mesafwan07@gmail.com',
        phone: '+91 9620525547',
        linkedin: 'https://linkedin.com/in/muhammed-safwan',
        github: 'https://github.com/mesafwan',
        portfolio: 'https://safwan.dev',
        location: 'Bengaluru, Karnataka, India',
      };

      let text = '';
      switch (type) {
        case 'email': text = c.email || 'mesafwan07@gmail.com'; break;
        case 'phone': text = c.phone || '+91 9620525547'; break;
        case 'linkedin': text = c.linkedinUrl || 'https://linkedin.com/in/muhammed-safwan'; break;
        case 'github': text = c.githubUrl || 'https://github.com/mesafwan'; break;
        case 'portfolio': text = c.portfolioUrl || 'https://safwan.dev'; break;
        case 'location': text = c.location || 'Bengaluru, Karnataka, India'; break;
      }

      navigator.clipboard.writeText(text);
      const originalText = chip.innerText;
      chip.innerText = 'Copied!';
      setTimeout(() => { chip.innerText = originalText; }, 1500);
    });
  });
});
