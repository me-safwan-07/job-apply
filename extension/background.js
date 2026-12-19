// JobPilot Chrome Extension Background Service Worker
const JOBPILOT_BASE_URL = 'http://localhost:3000';

chrome.runtime.onInstalled.addListener(() => {
  console.log('JobPilot Copilot Extension installed successfully.');
  // Fetch candidate profile from local JobPilot backend and cache it
  syncCandidateProfile();
});

// Periodic or triggered sync of profile data
async function syncCandidateProfile() {
  try {
    const res = await fetch(`${JOBPILOT_BASE_URL}/api/extension/sync`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.candidate) {
        await chrome.storage.local.set({
          candidate: data.candidate,
          lastSync: Date.now(),
          backendConnected: true,
        });
        console.log('Candidate profile cached in extension storage:', data.candidate.fullName);
      }
    } else {
      await chrome.storage.local.set({ backendConnected: false });
    }
  } catch (err) {
    console.warn('Could not connect to JobPilot at localhost:3000:', err.message);
    await chrome.storage.local.set({ backendConnected: false });
  }
}

// Listen for messages from popup or content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'SYNC_PROFILE') {
    syncCandidateProfile().then(() => {
      chrome.storage.local.get(['candidate', 'backendConnected'], (result) => {
        sendResponse(result);
      });
    });
    return true; // async response
  }

  if (request.action === 'GET_CANDIDATE') {
    chrome.storage.local.get(['candidate', 'backendConnected'], (result) => {
      sendResponse(result);
    });
    return true;
  }
});
