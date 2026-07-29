/* ═══════════════════════════════════════════════════════════════
   RoadMap AI — Frontend Application Logic
   ═══════════════════════════════════════════════════════════════ */

'use strict';

// ─── DOM References ─────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const topicInput = $('#topic-input');
const charCount = $('#char-count');
const generateBtn = $('#generate-btn');
const inputSection = $('#input-section');
const roadmapSection = $('#roadmap-section');
const roadmapContainer = $('#roadmap-container');
const roadmapTitle = $('#roadmap-title');
const copyBtn = $('#copy-btn');
const exportBtn = $('#export-btn');
const clearBtn = $('#clear-btn');
const modalOverlay = $('#modal-overlay');
const modalConfirm = $('#modal-confirm');
const modalCancel = $('#modal-cancel');
const toastContainer = $('#toast-container');

// ─── State ──────────────────────────────────────────────────
let roadmapData = null;       // { title, roadmap: [...] }
let completedIds = new Set(); // Set of completed item ID strings
let isGenerating = false;

const STORAGE_KEY = 'roadmap-ai-state';

// ─── Character Counter ──────────────────────────────────────
topicInput.addEventListener('input', () => {
  const len = topicInput.value.length;
  charCount.textContent = `${len}/200`;
  charCount.classList.toggle('warning', len > 180);
});

// ─── Toast System ───────────────────────────────────────────
/**
 * Shows a toast notification.
 * @param {'success'|'error'|'info'} type - Toast type
 * @param {string} message - Message to display
 * @param {number} duration - Auto-dismiss time in ms (0 = no dismiss)
 */
function showToast(type, message, duration = 4000) {
  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ'
  };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || ''}</span><span>${message}</span>`;
  toastContainer.appendChild(toast);

  if (duration > 0) {
    setTimeout(() => {
      toast.classList.add('toast-out');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    }, duration);
  }

  // Allow manual dismiss on click
  toast.addEventListener('click', () => {
    toast.classList.add('toast-out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  });
}

// ─── Modal System ───────────────────────────────────────────
/**
 * Shows the confirmation modal and returns a promise that resolves
 * with true (confirmed) or false (cancelled).
 * @param {string} title - Modal title
 * @param {string} message - Modal body text
 * @returns {Promise<boolean>}
 */
function showConfirmModal(title, message) {
  return new Promise((resolve) => {
    const titleEl = document.getElementById('modal-title');
    const bodyEl = modalOverlay.querySelector('p');
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.textContent = message;
    modalOverlay.classList.remove('hidden');

    let cleanup = () => {
      modalOverlay.classList.add('hidden');
      modalConfirm.removeEventListener('click', onConfirm);
      modalCancel.removeEventListener('click', onCancel);
    };

    const onConfirm = () => { cleanup(); resolve(true); };
    const onCancel = () => { cleanup(); resolve(false); };

    modalConfirm.addEventListener('click', onConfirm);
    modalCancel.addEventListener('click', onCancel);

    // Close on overlay click
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) onCancel();
    }, { once: true });

    // Close on Escape
    const onKeydown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeydown);
    // Also remove keydown on cleanup
    const origCleanup = cleanup;
    const cleanupWrapper = () => { origCleanup(); document.removeEventListener('keydown', onKeydown); };
    cleanup = cleanupWrapper; // eslint-disable-line no-func-assign
  });
}

// ─── Local Storage ──────────────────────────────────────────
/**
 * Saves the current roadmap and completed items to localStorage.
 */
function saveState() {
  if (!roadmapData) return;

  const state = {
    title: roadmapData.title,
    roadmap: roadmapData.roadmap,
    completed: Array.from(completedIds)
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save state to localStorage:', e);
  }
}

/**
 * Loads saved state from localStorage and restores it.
 * @returns {boolean} Whether a saved state was found and loaded
 */
function loadSavedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return false;

    const parsed = JSON.parse(saved);

    // Validate structure
    if (!parsed.title || !Array.isArray(parsed.roadmap)) return false;

    roadmapData = {
      title: parsed.title,
      roadmap: parsed.roadmap
    };

    completedIds = new Set(
      Array.isArray(parsed.completed) ? parsed.completed : []
    );

    renderRoadmap();
    roadmapSection.classList.remove('hidden');
    topicInput.value = '';
    charCount.textContent = '0/200';
    return true;
  } catch (e) {
    console.warn('Failed to load saved state:', e);
    return false;
  }
}

// ─── API Call ───────────────────────────────────────────────
/**
 * Calls the backend to generate a roadmap for the given topic.
 * @param {string} topic - The learning topic
 * @returns {Promise<object>} Roadmap data
 */
async function fetchRoadmap(topic) {
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/generate-roadmap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic })
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || 'Failed to generate roadmap.');
  }

  return result.data;
}

/**
 * Determines the API base URL based on where the frontend is served.
 */
function getApiBaseUrl() {
  // If running from file:// or a static server, use localhost
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '') {
    return 'http://localhost:3001';
  }
  // Otherwise, assume same-origin proxy
  return '';
}

// ─── Roadmap Rendering ──────────────────────────────────────
/**
 * Renders the roadmap phases and items into the DOM.
 */
function renderRoadmap() {
  if (!roadmapData) return;

  roadmapTitle.textContent = roadmapData.title;
  roadmapContainer.innerHTML = '';

  roadmapData.roadmap.forEach((phase, phaseIndex) => {
    const phaseCard = document.createElement('div');
    phaseCard.className = 'phase-card';
    phaseCard.style.animationDelay = `${phaseIndex * 0.08}s`;

    // Phase header
    const phaseHeader = document.createElement('div');
    phaseHeader.className = 'phase-header';
    phaseHeader.innerHTML = `
      <span class="phase-badge">${phase.phase}</span>
      <h3 class="phase-name">${escapeHtml(phase.name)}</h3>
    `;

    // Items list
    const itemsList = document.createElement('div');
    itemsList.className = 'roadmap-items';

    phase.items.forEach((item, itemIndex) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'roadmap-item';
      if (completedIds.has(item.id)) {
        itemEl.classList.add('completed');
      }
      itemEl.style.animationDelay = `${phaseIndex * 0.08 + itemIndex * 0.04}s`;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = `item-${item.id}`;
      checkbox.checked = completedIds.has(item.id);
      checkbox.setAttribute('data-id', item.id);

      const label = document.createElement('label');
      label.htmlFor = `item-${item.id}`;
      label.textContent = item.title;

      // Toggle completion on click (entire row)
      itemEl.addEventListener('click', (e) => {
        // Don't toggle if user clicked the checkbox directly (it handles itself)
        if (e.target === checkbox) return;
        checkbox.checked = !checkbox.checked;
        toggleItem(item.id, checkbox.checked);
      });

      // Toggle on checkbox change
      checkbox.addEventListener('change', () => {
        toggleItem(item.id, checkbox.checked);
      });

      itemEl.appendChild(checkbox);
      itemEl.appendChild(label);
      itemsList.appendChild(itemEl);
    });

    phaseCard.appendChild(phaseHeader);
    phaseCard.appendChild(itemsList);
    roadmapContainer.appendChild(phaseCard);
  });
}

/**
 * Toggles a roadmap item's completed state.
 * @param {string} itemId - The item ID
 * @param {boolean} completed - Whether it's now completed
 */
function toggleItem(itemId, completed) {
  if (completed) {
    completedIds.add(itemId);
  } else {
    completedIds.delete(itemId);
  }

  // Update the DOM class
  const itemEl = document.querySelector(`#item-${itemId}`)?.closest('.roadmap-item');
  if (itemEl) {
    itemEl.classList.toggle('completed', completed);
  }

  saveState();
}

// ─── Escape HTML ────────────────────────────────────────────
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ─── Copy as Markdown ───────────────────────────────────────
/**
 * Generates a Markdown representation of the roadmap.
 * @returns {string} Markdown string
 */
function generateMarkdown() {
  if (!roadmapData) return '';

  const lines = [`# ${roadmapData.title}\n`];

  roadmapData.roadmap.forEach((phase) => {
    lines.push(`## ${phase.name}\n`);

    phase.items.forEach((item) => {
      const checked = completedIds.has(item.id) ? 'x' : ' ';
      lines.push(`- [${checked}] ${item.title}`);
    });

    lines.push('');
  });

  return lines.join('\n');
}

// ─── Export JSON ────────────────────────────────────────────
/**
 * Exports the roadmap data as a downloadable JSON file.
 */
function exportJSON() {
  if (!roadmapData) return;

  const state = {
    title: roadmapData.title,
    roadmap: roadmapData.roadmap,
    completed: Array.from(completedIds)
  };

  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'roadmap.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('success', 'Roadmap exported as JSON.');
}

// ─── Copy to Clipboard ───────────────────────────────────────
async function copyMarkdown() {
  try {
    const md = generateMarkdown();
    await navigator.clipboard.writeText(md);
    showToast('success', 'Roadmap copied as Markdown!');
  } catch (e) {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = generateMarkdown();
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast('success', 'Roadmap copied as Markdown!');
  }
}

// ─── Clear Roadmap ──────────────────────────────────────────
async function clearRoadmap() {
  const confirmed = await showConfirmModal('Clear Roadmap?', 'This will permanently delete your roadmap and all progress.');
  if (!confirmed) return;

  roadmapData = null;
  completedIds = new Set();
  localStorage.removeItem(STORAGE_KEY);
  roadmapSection.classList.add('hidden');
  roadmapContainer.innerHTML = '';
  topicInput.value = '';
  charCount.textContent = '0/200';
  showToast('info', 'Roadmap cleared.');
}

// ─── Generate Roadmap ───────────────────────────────────────
async function handleGenerate() {
  const topic = topicInput.value.trim();

  // Validate
  if (!topic) {
    showToast('error', 'Please enter a topic.');
    topicInput.focus();
    return;
  }

  if (topic.length > 200) {
    showToast('error', 'Topic must be 200 characters or fewer.');
    return;
  }

  isGenerating = true;
  generateBtn.classList.add('loading');
  generateBtn.disabled = true;

  try {
    const data = await fetchRoadmap(topic);

    roadmapData = data;
    completedIds = new Set();
    renderRoadmap();

    // Show roadmap section with animation
    roadmapSection.classList.remove('hidden');

    // Save initial state
    saveState();

    showToast('success', `Roadmap for "${data.title}" generated!`);

    // Scroll to roadmap
    roadmapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    console.error('Generation failed:', error);

    let message = error.message || 'An unexpected error occurred.';

    // Provide user-friendly messages for common errors
    if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
      message = 'Unable to reach the server. Make sure the backend is running (npm start in /backend).';
    } else if (message.includes('timeout')) {
      message = 'Request timed out. Please try again.';
    }

    showToast('error', message);
  } finally {
    isGenerating = false;
    generateBtn.classList.remove('loading');
    generateBtn.disabled = false;
  }
}

// ─── Keyboard Shortcuts ─────────────────────────────────────
topicInput.addEventListener('keydown', (e) => {
  // Ctrl+Enter or Cmd+Enter to generate
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    handleGenerate();
  }
});

// ─── Event Listeners ─────────────────────────────────────────
generateBtn.addEventListener('click', handleGenerate);
copyBtn.addEventListener('click', copyMarkdown);
exportBtn.addEventListener('click', exportJSON);
clearBtn.addEventListener('click', clearRoadmap);

// ─── Init ────────────────────────────────────────────────────
/**
 * Initializes the application on page load.
 */
function init() {
  // Try to restore a saved roadmap
  const hasSaved = loadSavedState();
  if (hasSaved) {
    showToast('info', 'Roadmap restored from previous session.', 2500);
  }

  // Focus the input
  topicInput.focus();
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
