// JobPilot Chrome Extension Content Script
// 1-Click Autofill, AI Question Solver & Job Extractor

(function () {
  'use strict';

  const JOBPILOT_API = 'http://localhost:3000/api/extension';
  let cachedCandidate = null;

  // Initialize extension on page
  async function init() {
    await fetchCandidateProfile();
    injectFloatingPill();
    injectDrawer();
    attachInlineAIBadges();

    // Observe dynamic DOM changes (e.g. LinkedIn Easy Apply modal opening)
    const observer = new MutationObserver(() => {
      attachInlineAIBadges();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // Fetch or sync candidate profile from local JobPilot
  async function fetchCandidateProfile() {
    try {
      const res = await fetch(`${JOBPILOT_API}/sync`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.candidate) {
          cachedCandidate = data.candidate;
          return;
        }
      }
    } catch (e) {
      console.warn('[JobPilot] Local server not reachable on localhost:3000, using storage fallback.');
    }

    // Fallback to chrome storage
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['candidate'], (result) => {
        if (result && result.candidate) {
          cachedCandidate = result.candidate;
        }
      });
    }
  }

  // Inject floating trigger pill
  function injectFloatingPill() {
    if (document.getElementById('jp-copilot-pill')) return;

    const pill = document.createElement('div');
    pill.id = 'jp-copilot-pill';
    pill.className = 'jp-copilot-pill';
    pill.innerHTML = `
      <span class="jp-pill-badge"></span>
      <span>JobPilot</span>
    `;

    pill.addEventListener('click', toggleDrawer);
    document.body.appendChild(pill);
  }

  // Inject Slide-out Copilot Drawer
  function injectDrawer() {
    if (document.getElementById('jp-copilot-drawer')) return;

    const drawer = document.createElement('div');
    drawer.id = 'jp-copilot-drawer';
    drawer.className = 'jp-copilot-drawer';

    const candidateName = cachedCandidate?.fullName || 'Muhammed Safwan';
    const candidateRole = cachedCandidate?.currentRole || 'Full Stack Developer';

    drawer.innerHTML = `
      <div class="jp-drawer-header">
        <div class="jp-drawer-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
          </svg>
          <span>JobPilot Copilot</span>
        </div>
        <button id="jp-close-drawer" class="jp-close-btn">&times;</button>
      </div>

      <div class="jp-drawer-content">
        <!-- Candidate Card -->
        <div class="jp-profile-box">
          <div class="jp-profile-name">${candidateName}</div>
          <div class="jp-profile-role">${candidateRole} &bull; 2.0 yrs exp</div>
          <div class="jp-profile-meta">
            <span class="jp-badge">Next.js</span>
            <span class="jp-badge">TypeScript</span>
            <span class="jp-badge">Go</span>
            <span class="jp-badge">PostgreSQL</span>
          </div>
        </div>

        <!-- 1-Click Autofill Primary Action -->
        <button id="jp-btn-autofill" class="jp-btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polyline>
          </svg>
          <span>1-Click AutoFill Form</span>
        </button>

        <!-- Save Job to DB -->
        <button id="jp-btn-save-job" class="jp-btn-secondary">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
            <polyline points="17 21 17 13 7 13 7 21"></polyline>
            <polyline points="7 3 7 8 15 8"></polyline>
          </svg>
          <span>Save & Match Job in JobPilot</span>
        </button>

        <!-- Quick Copy Toolbar -->
        <div style="font-size: 11px; font-weight: 700; color: #a3a3a3; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 4px;">
          Quick Copy Details
        </div>

        <div class="jp-copy-grid">
          <button class="jp-copy-btn" data-copy="email">
            <span>Email</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
          <button class="jp-copy-btn" data-copy="phone">
            <span>Phone</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
          <button class="jp-copy-btn" data-copy="linkedin">
            <span>LinkedIn</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
          <button class="jp-copy-btn" data-copy="github">
            <span>GitHub</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
          <button class="jp-copy-btn" data-copy="portfolio">
            <span>Portfolio</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
          <button class="jp-copy-btn" data-copy="location">
            <span>Location</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
        </div>

        <div style="margin-top: auto; padding-top: 14px; border-top: 1px solid #262626; font-size: 11px; color: #737373; text-align: center;">
          Connected to JobPilot Backend &bull; v1.0
        </div>
      </div>
    `;

    document.body.appendChild(drawer);

    // Event listeners
    document.getElementById('jp-close-drawer').addEventListener('click', toggleDrawer);
    document.getElementById('jp-btn-autofill').addEventListener('click', () => {
      const filledCount = executeAutofill();
      showToast(`⚡ Injected details into ${filledCount} field${filledCount === 1 ? '' : 's'}!`);
    });

    document.getElementById('jp-btn-save-job').addEventListener('click', saveCurrentJob);

    // Quick copy button listeners
    drawer.querySelectorAll('.jp-copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-copy');
        handleQuickCopy(type);
      });
    });
  }

  function toggleDrawer() {
    const drawer = document.getElementById('jp-copilot-drawer');
    if (drawer) {
      drawer.classList.toggle('jp-open');
    }
  }

  // Handle Quick Copy
  function handleQuickCopy(type) {
    const c = cachedCandidate || {
      email: 'mesafwan07@gmail.com',
      phone: '+91 9620525547',
      linkedinUrl: 'https://linkedin.com/in/muhammed-safwan',
      githubUrl: 'https://github.com/mesafwan',
      portfolioUrl: 'https://safwan.dev',
      location: 'Bengaluru, Karnataka, India',
    };

    let text = '';
    switch (type) {
      case 'email': text = c.email; break;
      case 'phone': text = c.phone; break;
      case 'linkedin': text = c.linkedinUrl; break;
      case 'github': text = c.githubUrl; break;
      case 'portfolio': text = c.portfolioUrl; break;
      case 'location': text = c.location; break;
    }

    if (text) {
      navigator.clipboard.writeText(text);
      showToast(`Copied ${type.toUpperCase()} to clipboard!`);
    }
  }

  // Toast Notification
  function showToast(message) {
    const existing = document.querySelector('.jp-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'jp-toast';
    toast.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
      <span>${message}</span>
    `;

    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  // Comprehensive Form Autofill Engine
  function executeAutofill() {
    const c = cachedCandidate || {
      fullName: 'Muhammed Safwan',
      firstName: 'Muhammed',
      lastName: 'Safwan',
      email: 'mesafwan07@gmail.com',
      phone: '+91 9620525547',
      location: 'Bengaluru, Karnataka, India',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      linkedinUrl: 'https://linkedin.com/in/muhammed-safwan',
      githubUrl: 'https://github.com/mesafwan',
      portfolioUrl: 'https://safwan.dev',
      currentRole: 'Full Stack Developer',
      currentCompany: 'Projextly',
      experienceYears: '2',
      noticePeriod: '15 days',
    };

    let filledCount = 0;
    const inputs = document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea');

    inputs.forEach((el) => {
      // Skip if already filled
      if (el.value && el.value.trim().length > 0 && el.type !== 'radio' && el.type !== 'checkbox') {
        return;
      }

      const identifier = [
        el.name || '',
        el.id || '',
        el.placeholder || '',
        el.getAttribute('aria-label') || '',
        el.getAttribute('autocomplete') || '',
        getAssociatedLabel(el) || '',
      ].join(' ').toLowerCase();

      // First Name
      if (matches(identifier, ['first_name', 'firstname', 'first-name', 'first name', 'given-name', 'fname'])) {
        fillInput(el, c.firstName);
        filledCount++;
      }
      // Last Name
      else if (matches(identifier, ['last_name', 'lastname', 'last-name', 'last name', 'family-name', 'lname', 'surname'])) {
        fillInput(el, c.lastName);
        filledCount++;
      }
      // Full Name
      else if (matches(identifier, ['full_name', 'fullname', 'full-name', 'full name', 'candidate_name', 'name'])) {
        fillInput(el, c.fullName);
        filledCount++;
      }
      // Email
      else if (matches(identifier, ['email', 'e-mail', 'electronic mail']) || el.type === 'email') {
        fillInput(el, c.email);
        filledCount++;
      }
      // Phone
      else if (matches(identifier, ['phone', 'mobile', 'cell', 'telephone', 'contact number', 'tel']) || el.type === 'tel') {
        fillInput(el, c.phone);
        filledCount++;
      }
      // LinkedIn URL
      else if (matches(identifier, ['linkedin', 'linked-in', 'linkedin_profile', 'linkedin url'])) {
        fillInput(el, c.linkedinUrl);
        filledCount++;
      }
      // GitHub URL
      else if (matches(identifier, ['github', 'git-hub', 'github url', 'github profile'])) {
        fillInput(el, c.githubUrl);
        filledCount++;
      }
      // Portfolio / Website
      else if (matches(identifier, ['portfolio', 'website', 'personal site', 'personal link', 'url'])) {
        fillInput(el, c.portfolioUrl);
        filledCount++;
      }
      // City / Location
      else if (matches(identifier, ['city', 'location', 'current city', 'current location', 'address'])) {
        fillInput(el, c.location);
        filledCount++;
      }
      // Current Company
      else if (matches(identifier, ['current company', 'employer', 'organization', 'company name'])) {
        fillInput(el, c.currentCompany || 'Projextly');
        filledCount++;
      }
      // Current Role / Title
      else if (matches(identifier, ['current title', 'current role', 'designation', 'headline'])) {
        fillInput(el, c.currentRole || 'Full Stack Developer');
        filledCount++;
      }
      // Years of Experience
      else if (matches(identifier, ['years of experience', 'experience years', 'total experience', 'exp'])) {
        fillInput(el, '2');
        filledCount++;
      }
      // Notice Period
      else if (matches(identifier, ['notice period', 'how soon can you start', 'availability'])) {
        fillInput(el, '15 days');
        filledCount++;
      }
      // Work authorization / Sponsorship
      else if (matches(identifier, ['authorized to work', 'legally authorized', 'sponsorship'])) {
        if (el.type === 'radio' || el.tagName === 'SELECT') {
          // If authorized: yes
          if (matches(identifier, ['authorized'])) {
            selectAffirmative(el);
            filledCount++;
          }
          // If requires sponsorship: no
          else if (matches(identifier, ['sponsorship', 'sponsor'])) {
            selectNegative(el);
            filledCount++;
          }
        }
      }
    });

    return filledCount;
  }

  // Helper to match any keyword in string
  function matches(text, keywords) {
    return keywords.some((kw) => text.includes(kw));
  }

  // Set input value and dispatch synthetic events
  function fillInput(el, value) {
    if (!el || !value) return;

    if (el.tagName === 'SELECT') {
      const options = Array.from(el.options);
      const match = options.find((opt) => opt.text.toLowerCase().includes(value.toLowerCase()) || opt.value.toLowerCase().includes(value.toLowerCase()));
      if (match) {
        el.value = match.value;
      }
    } else {
      el.value = value;
    }

    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  function selectAffirmative(el) {
    if (el.tagName === 'SELECT') {
      const match = Array.from(el.options).find((opt) => opt.text.toLowerCase().includes('yes'));
      if (match) el.value = match.value;
    } else if (el.type === 'radio') {
      if (el.value.toLowerCase().includes('yes') || el.id.toLowerCase().includes('yes')) {
        el.checked = true;
      }
    }
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function selectNegative(el) {
    if (el.tagName === 'SELECT') {
      const match = Array.from(el.options).find((opt) => opt.text.toLowerCase().includes('no'));
      if (match) el.value = match.value;
    } else if (el.type === 'radio') {
      if (el.value.toLowerCase().includes('no') || el.id.toLowerCase().includes('no')) {
        el.checked = true;
      }
    }
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // Get label text associated with an input
  function getAssociatedLabel(el) {
    if (el.id) {
      const label = document.querySelector(`label[for="${el.id}"]`);
      if (label) return label.innerText;
    }
    const parentLabel = el.closest('label');
    if (parentLabel) return parentLabel.innerText;
    return '';
  }

  // Attach Inline AI Question Badges
  function attachInlineAIBadges() {
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach((ta) => {
      if (ta.dataset.jpAiAttached) return;
      ta.dataset.jpAiAttached = 'true';

      const badge = document.createElement('button');
      badge.className = 'jp-ai-trigger-badge';
      badge.innerHTML = `
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
        <span>⚡ AI Answer</span>
      `;

      badge.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const labelText = getAssociatedLabel(ta) || ta.placeholder || 'Job application question';
        badge.innerHTML = '<span>Thinking...</span>';

        try {
          const { title, companyName } = extractJobDetails();
          const res = await fetch(`${JOBPILOT_API}/answer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              question: labelText,
              jobTitle: title,
              companyName: companyName,
              jobDescription: document.body.innerText.slice(0, 1000),
            }),
          });

          if (res.ok) {
            const data = await res.json();
            if (data.success && data.answer) {
              fillInput(ta, data.answer);
              badge.innerHTML = '<span>✓ Injected</span>';
              showToast('⚡ Injected AI Answer!');
              setTimeout(() => {
                badge.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg> <span>⚡ AI Answer</span>';
              }, 2500);
              return;
            }
          }
        } catch (err) {
          console.error('[JobPilot] AI answer error:', err);
        }

        badge.innerHTML = '<span>⚡ AI Answer</span>';
        showToast('Error generating AI answer. Check if JobPilot server is running.');
      });

      ta.parentNode.insertBefore(badge, ta);
    });
  }

  // Extract job details from current page
  function extractJobDetails() {
    let title = '';
    let companyName = '';
    let location = '';

    // LinkedIn parser
    const liTitle = document.querySelector('.job-details-jobs-unified-top-card__job-title, .jobs-unified-top-card__job-title, h1');
    const liCompany = document.querySelector('.job-details-jobs-unified-top-card__company-name, .jobs-unified-top-card__company-name, [data-tracking-control-name*="company_name"]');
    const liLoc = document.querySelector('.job-details-jobs-unified-top-card__primary-description-container, .jobs-unified-top-card__bullet');

    if (liTitle) title = liTitle.innerText.trim();
    if (liCompany) companyName = liCompany.innerText.trim();
    if (liLoc) location = liLoc.innerText.trim();

    // Greenhouse parser
    const ghTitle = document.querySelector('.app-title');
    const ghCompany = document.querySelector('.company-name');
    if (ghTitle) title = ghTitle.innerText.trim();
    if (ghCompany) companyName = ghCompany.innerText.trim();

    // Lever parser
    const leverTitle = document.querySelector('.posting-headline h2');
    if (leverTitle) title = leverTitle.innerText.trim();

    // Fallback: document title
    if (!title) {
      title = document.title.split('-')[0]?.trim() || document.title;
    }
    if (!companyName) {
      companyName = document.title.split('-')[1]?.trim() || 'Hiring Company';
    }

    return {
      title,
      companyName,
      location: location || 'Bengaluru, India',
      applyUrl: window.location.href,
      descriptionText: document.body.innerText.slice(0, 3000),
    };
  }

  // Save current job into JobPilot database
  async function saveCurrentJob() {
    const jobData = extractJobDetails();
    const btn = document.getElementById('jp-btn-save-job');
    if (btn) btn.innerHTML = '<span>Saving & Matching...</span>';

    try {
      const res = await fetch(`${JOBPILOT_API}/save-job`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jobData),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          showToast(`✓ Saved: ${data.title} (${data.fitScore}% Match)`);
          if (btn) btn.innerHTML = `<span>✓ Matched (${data.fitScore}%)</span>`;
          setTimeout(() => {
            if (btn) btn.innerHTML = '<span>Save & Match Job in JobPilot</span>';
          }, 3000);
          return;
        }
      }
    } catch (e) {
      console.error('[JobPilot] Save job error:', e);
    }

    showToast('Failed to save job. Ensure JobPilot is running on localhost:3000.');
    if (btn) btn.innerHTML = '<span>Save & Match Job in JobPilot</span>';
  }

  // Run initial setup
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
