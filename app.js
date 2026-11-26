import { MealDataClient } from './data-client.js';

const client = new MealDataClient();

const state = {
  meals: [],
  stats: {
    totalMeals: 0,
    totalReviews: 0,
    totalRatings: 0,
    overallAvgRating: 0,
    blockedCommentsCount: 0,
  },
  filters: {
    type: 'all',
    date: '',
    q: '',
    sort: 'newest',
  },
  activeMealId: null,
  selectedPhotoFile: null,
};

// Elements
const mealGrid = document.getElementById('mealGrid');
const emptyState = document.getElementById('emptyState');
const emptyTitle = document.getElementById('emptyTitle');
const emptyMessage = document.getElementById('emptyMessage');
const statMeals = document.getElementById('statMeals');
const statAvgRating = document.getElementById('statAvgRating');
const statReviews = document.getElementById('statReviews');

const syncDot = document.getElementById('syncDot');
const syncStatusText = document.getElementById('syncStatusText');
const cloudNoticeBanner = document.getElementById('cloudNoticeBanner');
const syncModal = document.getElementById('syncModal');
const syncModeExplain = document.getElementById('syncModeExplain');

const searchInput = document.getElementById('searchInput');
const dateFilter = document.getElementById('dateFilter');
const clearDateBtn = document.getElementById('clearDateBtn');
const sortSelect = document.getElementById('sortSelect');
const tabButtons = document.querySelectorAll('.tab-btn');

// Log Modal Elements
const logModal = document.getElementById('logModal');
const logMealForm = document.getElementById('logMealForm');
const photoDropzone = document.getElementById('photoDropzone');
const mealPhotoInput = document.getElementById('mealPhotoInput');
const dropzonePlaceholder = document.getElementById('dropzonePlaceholder');
const photoPreviewWrap = document.getElementById('photoPreviewWrap');
const photoPreviewImg = document.getElementById('photoPreviewImg');
const removePhotoBtn = document.getElementById('removePhotoBtn');
const mealDateInput = document.getElementById('mealDateInput');
const logFormAlert = document.getElementById('logFormAlert');
const submitMealBtn = document.getElementById('submitMealBtn');
const logStarPicker = document.getElementById('logStarPicker');
const logStarLabel = document.getElementById('logStarLabel');

// Detail Modal Elements
const detailModal = document.getElementById('detailModal');
const detailImg = document.getElementById('detailImg');
const detailBadge = document.getElementById('detailBadge');
const detailDate = document.getElementById('detailDate');
const detailCafeteria = document.getElementById('detailCafeteria');
const detailAuthor = document.getElementById('detailAuthor');
const detailTitle = document.getElementById('detailTitle');
const detailNotes = document.getElementById('detailNotes');
const detailAvgScore = document.getElementById('detailAvgScore');
const detailStarsVisual = document.getElementById('detailStarsVisual');
const detailRatingCount = document.getElementById('detailRatingCount');
const detailRatingBars = document.getElementById('detailRatingBars');
const detailQuickStarPicker = document.getElementById('detailQuickStarPicker');
const quickRateFeedback = document.getElementById('quickRateFeedback');
const detailDangerRow = document.getElementById('detailDangerRow');
const deleteMealBtn = document.getElementById('deleteMealBtn');

// Comment Elements
const detailCommentCount = document.getElementById('detailCommentCount');
const commentForm = document.getElementById('commentForm');
const commentAuthorInput = document.getElementById('commentAuthorInput');
const commentTextInput = document.getElementById('commentTextInput');
const commentStarPicker = document.getElementById('commentStarPicker');
const commentCharCount = document.getElementById('commentCharCount');
const commentAlert = document.getElementById('commentAlert');
const submitCommentBtn = document.getElementById('submitCommentBtn');
const commentsList = document.getElementById('commentsList');

// Toast
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2800);
}

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatRelativeTime(isoString) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(isoString).toLocaleDateString();
}

function renderStarsText(avg) {
  const rounded = Math.round(avg);
  return '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
}

function mealTypeLabel(type) {
  if (type === 'breakfast') return '🌅 Breakfast';
  if (type === 'dinner') return '🌙 Dinner';
  return '☀️ Lunch';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setupStarPicker(container, onChange) {
  const buttons = Array.from(container.querySelectorAll('.star-pick-btn'));

  function paint(hoverVal = 0) {
    const activeVal = hoverVal || Number(container.dataset.value) || 0;
    buttons.forEach((btn) => {
      const star = Number(btn.dataset.star);
      btn.classList.toggle('active', star <= activeVal);
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener('mouseenter', () => paint(Number(btn.dataset.star)));
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.star);
      container.dataset.value = String(val);
      paint();
      if (onChange) onChange(val);
    });
  });

  container.addEventListener('mouseleave', () => paint(0));

  return {
    reset() {
      container.dataset.value = '0';
      paint(0);
    },
    getValue() {
      return Number(container.dataset.value) || 0;
    },
  };
}

const STAR_DESCRIPTIONS = {
  0: 'Not rated yet',
  1: '1 / 5 — Skip it',
  2: '2 / 5 — Needs work',
  3: '3 / 5 — Pretty decent',
  4: '4 / 5 — Tasty!',
  5: '5 / 5 — RSJ classic!',
};

const logStarsController = setupStarPicker(logStarPicker, (val) => {
  logStarLabel.textContent = STAR_DESCRIPTIONS[val] || '';
});

const commentStarsController = setupStarPicker(commentStarPicker);

const detailQuickStarsController = setupStarPicker(detailQuickStarPicker, async (stars) => {
  if (!state.activeMealId) return;
  await submitQuickRating(state.activeMealId, stars, true);
});

function updateSyncBadge() {
  syncDot.className = 'sync-dot';
  if (client.mode === 'firebase') {
    syncStatusText.textContent = 'Live Cloud Sync';
    cloudNoticeBanner.classList.add('hidden');
    syncModeExplain.innerHTML = '<strong>✅ Live Cloud Sync Connected (Firebase Firestore)</strong><p>Anyone you send the GitHub link to can upload Breakfast, Lunch, and Dinner photos, put 1–5 stars, and add comments — everything syncs in real time across all students’ devices.</p>';
  } else if (client.mode === 'server') {
    syncDot.classList.add('local');
    syncStatusText.textContent = 'Local Preview';
    cloudNoticeBanner.classList.add('hidden');
    syncModeExplain.innerHTML = '<strong>🖥️ Local Preview Server Active</strong><p>You are previewing on your computer before publishing. Before publishing to GitHub Pages so friends can upload photos together, connect a free Firebase config in <code>docs/firebase-config.js</code>.</p>';
  } else {
    syncDot.classList.add('warn');
    syncStatusText.textContent = 'Browser-Only Mode';
    cloudNoticeBanner.classList.remove('hidden');
    syncModeExplain.innerHTML = '<strong>⚠️ Browser-Only Fallback Active</strong><p>Photos uploaded right now are only saved on this device because Firebase Cloud Sync is not configured yet. Paste your free Firebase Web App config into <code>docs/firebase-config.js</code> to enable shared uploads for everyone at RSJ.</p>';
  }
}

async function fetchMeals() {
  const data = await client.listMeals(state.filters);
  state.meals = data.meals || [];
  state.stats = data.stats || state.stats;

  renderStats();
  renderMealGrid();

  if (state.activeMealId) {
    const active = state.meals.find((m) => m.id === state.activeMealId);
    if (active) {
      renderDetailModal(active);
    }
  }
}

function renderStats() {
  statMeals.textContent = String(state.stats.totalMeals ?? 0);
  statAvgRating.textContent = state.stats.overallAvgRating > 0
    ? `${state.stats.overallAvgRating.toFixed(1)} ★`
    : '—';
  statReviews.textContent = String(state.stats.totalReviews ?? 0);
}

function renderMealGrid() {
  if (state.meals.length === 0) {
    mealGrid.innerHTML = '';
    const hasFilter = state.filters.type !== 'all' || Boolean(state.filters.date) || Boolean(state.filters.q.trim());
    if (hasFilter && state.stats.totalMeals > 0) {
      emptyTitle.textContent = 'No meals match your filter';
      emptyMessage.textContent = 'Try switching back to All Meals or clearing your search/date filter.';
    } else {
      emptyTitle.textContent = 'No RSJ meals logged yet';
      emptyMessage.textContent = 'Be the first to upload a photo of today’s Breakfast, Lunch, or Dinner at Rugby School Japan.';
    }
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  mealGrid.innerHTML = state.meals.map((meal) => {
    const latestComment = meal.comments?.[0];
    const scoreText = meal.ratingCount > 0 ? meal.averageRating.toFixed(1) : 'New';
    const starsHtml = meal.ratingCount > 0 ? renderStarsText(meal.averageRating) : '☆☆☆☆☆';

    return `
      <article class="meal-card" data-meal-id="${escapeHtml(meal.id)}">
        <div class="meal-photo-wrap" data-open-detail="${escapeHtml(meal.id)}">
          <img src="${escapeHtml(meal.imageUrl)}" alt="${escapeHtml(meal.title)}" loading="lazy" />
          <span class="meal-badge badge-${escapeHtml(meal.mealType)}">${mealTypeLabel(meal.mealType)}</span>
          <span class="card-date-pill">${escapeHtml(formatDisplayDate(meal.date))}</span>
        </div>

        <div class="meal-card-body">
          <h3 class="meal-card-title" data-open-detail="${escapeHtml(meal.id)}">${escapeHtml(meal.title)}</h3>
          <div class="meal-card-sub">
            ${meal.cafeteria ? `<span>📍 ${escapeHtml(meal.cafeteria)}</span>` : ''}
            <span>👤 ${escapeHtml(meal.author)}</span>
          </div>
          ${meal.notes ? `<p class="meal-card-notes">${escapeHtml(meal.notes)}</p>` : ''}

          <div class="card-rating-row">
            <div class="rating-inline-summary">
              <span class="rating-score-pill">${escapeHtml(scoreText)}</span>
              <span class="rating-stars-display" aria-label="Average ${meal.averageRating} out of 5 stars">${starsHtml}</span>
              <span class="rating-muted">(${meal.ratingCount})</span>
            </div>

            <div class="card-quick-stars" title="Quick rate 1-5 stars" data-quick-rate-meal="${escapeHtml(meal.id)}">
              ${[1, 2, 3, 4, 5].map((n) => `
                <button type="button" class="card-star-btn" data-star="${n}" aria-label="Rate ${n} stars">★</button>
              `).join('')}
            </div>
          </div>

          ${latestComment ? `
            <div class="card-comment-preview">
              <strong>${escapeHtml(latestComment.author)}:</strong> ${escapeHtml(latestComment.text.slice(0, 95))}${latestComment.text.length > 95 ? '…' : ''}
            </div>
          ` : ''}

          <div class="meal-card-footer">
            <button type="button" class="comment-count-link" data-open-detail="${escapeHtml(meal.id)}">
              💬 ${meal.commentCount} ${meal.commentCount === 1 ? 'Comment' : 'Comments'} · Rate &amp; Review →
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  mealGrid.querySelectorAll('.card-quick-stars').forEach((group) => {
    const btns = Array.from(group.querySelectorAll('.card-star-btn'));
    btns.forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        const val = Number(btn.dataset.star);
        btns.forEach((b) => b.classList.toggle('lit', Number(b.dataset.star) <= val));
      });
    });
    group.addEventListener('mouseleave', () => {
      btns.forEach((b) => b.classList.remove('lit'));
    });
  });
}

async function submitQuickRating(mealId, stars, inDetailModal = false) {
  try {
    const res = await client.rateMeal(mealId, stars);
    if (!res.ok) {
      showToast(res.error || 'Could not save rating.');
      return;
    }

    if (inDetailModal) {
      quickRateFeedback.textContent = `Thanks! You rated this meal ${stars} ★`;
      renderDetailModal(res.meal);
    }
    showToast(`Rated ${stars} ★!`);
    await fetchMeals();
  } catch {
    showToast('Network error while submitting rating.');
  }
}

// Meal Detail Modal
function openDetailModal(mealId) {
  const meal = state.meals.find((m) => m.id === mealId);
  if (!meal) return;

  state.activeMealId = mealId;
  quickRateFeedback.textContent = '';
  detailQuickStarsController.reset();
  commentStarsController.reset();
  commentForm.reset();
  commentAlert.classList.add('hidden');
  detailDangerRow.classList.toggle('hidden', client.mode === 'firebase');
  updateCharCount('');
  renderDetailModal(meal);
  detailModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function renderDetailModal(meal) {
  detailImg.src = meal.imageUrl;
  detailImg.alt = meal.title;
  detailBadge.className = `meal-badge badge-${meal.mealType}`;
  detailBadge.textContent = mealTypeLabel(meal.mealType);

  detailDate.textContent = `📅 ${formatDisplayDate(meal.date)}`;
  detailCafeteria.textContent = meal.cafeteria ? `📍 ${meal.cafeteria}` : '📍 RSJ Dining Hall';
  detailAuthor.textContent = `👤 Logged by ${meal.author}`;
  detailTitle.textContent = meal.title;
  detailNotes.textContent = meal.notes || 'No extra menu notes added.';

  detailAvgScore.textContent = meal.ratingCount > 0 ? meal.averageRating.toFixed(1) : '—';
  detailStarsVisual.textContent = meal.ratingCount > 0 ? renderStarsText(meal.averageRating) : '☆☆☆☆☆';
  detailRatingCount.textContent = `${meal.ratingCount} ${meal.ratingCount === 1 ? 'rating' : 'ratings'}`;

  const total = meal.ratingCount || 1;
  detailRatingBars.innerHTML = [5, 4, 3, 2, 1].map((star) => {
    const count = meal.distribution?.[star] || 0;
    const pct = meal.ratingCount > 0 ? Math.round((count / total) * 100) : 0;
    return `
      <div class="rating-bar-row">
        <span>${star} ★</span>
        <div class="rating-bar-track"><div class="rating-bar-fill" style="width:${pct}%"></div></div>
        <span>${count}</span>
      </div>
    `;
  }).join('');

  detailCommentCount.textContent = String(meal.comments?.length || 0);

  if (!meal.comments || meal.comments.length === 0) {
    commentsList.innerHTML = '<div class="comments-empty">No comments yet. Be the first to review this RSJ meal!</div>';
  } else {
    commentsList.innerHTML = meal.comments.map((c) => `
      <div class="comment-item">
        <div class="comment-item-head">
          <div>
            <span class="comment-author">${escapeHtml(c.author)}</span>
            ${c.rating ? `<span class="comment-stars-badge" aria-label="${c.rating} stars">${'★'.repeat(c.rating)}${'☆'.repeat(5 - c.rating)}</span>` : ''}
          </div>
          <span class="comment-time">${escapeHtml(formatRelativeTime(c.createdAt))}</span>
        </div>
        <p class="comment-text">${escapeHtml(c.text)}</p>
      </div>
    `).join('');
  }
}

function updateCharCount(text) {
  commentCharCount.textContent = `${text.length} / 600`;
}

commentTextInput.addEventListener('input', () => {
  commentAlert.classList.add('hidden');
  updateCharCount(commentTextInput.value);
});

commentForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.activeMealId) return;

  const text = commentTextInput.value.trim();
  const author = commentAuthorInput.value.trim();
  const rating = commentStarsController.getValue() || null;

  if (!text) {
    commentAlert.textContent = 'Please write a comment before posting.';
    commentAlert.classList.remove('hidden');
    return;
  }

  submitCommentBtn.disabled = true;
  commentAlert.classList.add('hidden');

  try {
    const res = await client.addComment(state.activeMealId, { author, text, rating });

    if (!res.ok) {
      commentAlert.textContent = res.error || 'Unable to post comment.';
      commentAlert.classList.remove('hidden');
      return;
    }

    commentForm.reset();
    commentStarsController.reset();
    updateCharCount('');
    renderDetailModal(res.meal);
    showToast('Comment posted!');
    await fetchMeals();
  } catch {
    commentAlert.textContent = 'Network error. Please try again.';
    commentAlert.classList.remove('hidden');
  } finally {
    submitCommentBtn.disabled = false;
  }
});

deleteMealBtn.addEventListener('click', async () => {
  if (!state.activeMealId) return;
  const confirmed = window.confirm('Delete this meal entry and all its comments?');
  if (!confirmed) return;

  try {
    const res = await client.deleteMeal(state.activeMealId);
    if (!res.ok) {
      showToast(res.error || 'Could not delete meal.');
      return;
    }
    closeModal('detailModal');
    showToast('Meal deleted.');
    await fetchMeals();
  } catch {
    showToast('Network error while deleting meal.');
  }
});

// Log Meal Modal & Photo Upload
function openLogModal() {
  logMealForm.reset();
  mealDateInput.value = getTodayISO();
  document.getElementById('mealCafeteriaInput').value = 'RSJ Dining Hall';
  clearSelectedPhoto();
  logStarsController.reset();
  logStarLabel.textContent = STAR_DESCRIPTIONS[0];
  logFormAlert.classList.add('hidden');
  logModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function handleSelectedFile(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    logFormAlert.textContent = 'Please select an image file (JPG, PNG, WEBP, GIF).';
    logFormAlert.classList.remove('hidden');
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    logFormAlert.textContent = 'Photo is too large (max 12 MB).';
    logFormAlert.classList.remove('hidden');
    return;
  }
  logFormAlert.classList.add('hidden');
  state.selectedPhotoFile = file;

  const reader = new FileReader();
  reader.onload = () => {
    photoPreviewImg.src = String(reader.result);
    dropzonePlaceholder.classList.add('hidden');
    photoPreviewWrap.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}

function clearSelectedPhoto() {
  state.selectedPhotoFile = null;
  mealPhotoInput.value = '';
  photoPreviewImg.src = '';
  photoPreviewWrap.classList.add('hidden');
  dropzonePlaceholder.classList.remove('hidden');
}

mealPhotoInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file) handleSelectedFile(file);
});

removePhotoBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  clearSelectedPhoto();
});

photoDropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  photoDropzone.classList.add('drag-over');
});

photoDropzone.addEventListener('dragleave', () => {
  photoDropzone.classList.remove('drag-over');
});

photoDropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  photoDropzone.classList.remove('drag-over');
  const file = e.dataTransfer?.files?.[0];
  if (file) handleSelectedFile(file);
});

logMealForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  logFormAlert.classList.add('hidden');

  const photoFile = state.selectedPhotoFile || mealPhotoInput.files?.[0];
  if (!photoFile) {
    logFormAlert.textContent = 'Please upload a photo of your meal.';
    logFormAlert.classList.remove('hidden');
    return;
  }

  const fd = new FormData(logMealForm);
  const initialRating = logStarsController.getValue();

  submitMealBtn.disabled = true;
  submitMealBtn.textContent = 'Uploading…';

  try {
    const res = await client.createMeal({
      mealType: String(fd.get('mealType') || 'lunch'),
      title: String(fd.get('title') || ''),
      date: String(fd.get('date') || getTodayISO()),
      cafeteria: String(fd.get('cafeteria') || 'RSJ Dining Hall'),
      notes: String(fd.get('notes') || ''),
      author: String(fd.get('author') || ''),
      photoFile,
      initialRating: initialRating >= 1 && initialRating <= 5 ? initialRating : null,
    });

    if (!res.ok) {
      logFormAlert.textContent = res.error || 'Could not log meal.';
      logFormAlert.classList.remove('hidden');
      return;
    }

    closeModal('logModal');
    showToast('Meal photo uploaded!');
    await fetchMeals();
  } catch (err) {
    logFormAlert.textContent = err?.message || 'Network error while uploading meal.';
    logFormAlert.classList.remove('hidden');
  } finally {
    submitMealBtn.disabled = false;
    submitMealBtn.textContent = 'Post Meal';
  }
});

// Share link button
document.getElementById('shareLinkBtn').addEventListener('click', async () => {
  const url = window.location.href;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Rugby School Japan — Meal Log & Ratings', url });
      return;
    }
    await navigator.clipboard.writeText(url);
    showToast('Link copied! Send it to RSJ friends.');
  } catch {
    showToast(`Share this link: ${url}`);
  }
});

// Modal Close Helpers
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('hidden');
  if (id === 'detailModal') state.activeMealId = null;
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
});

[logModal, detailModal, syncModal].forEach((backdrop) => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal(backdrop.id);
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    ['logModal', 'detailModal', 'syncModal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) closeModal(id);
    });
  }
});

// Delegated click handlers on Meal Grid
mealGrid.addEventListener('click', (e) => {
  const quickStarBtn = e.target.closest('.card-star-btn');
  if (quickStarBtn) {
    const group = quickStarBtn.closest('[data-quick-rate-meal]');
    if (group) {
      const mealId = group.dataset.quickRateMeal;
      const stars = Number(quickStarBtn.dataset.star);
      submitQuickRating(mealId, stars, false);
      return;
    }
  }

  const openTrigger = e.target.closest('[data-open-detail]');
  if (openTrigger) {
    openDetailModal(openTrigger.dataset.openDetail);
  }
});

// Header & Empty State Buttons
document.getElementById('openLogModalBtn').addEventListener('click', openLogModal);
document.getElementById('emptyLogBtn').addEventListener('click', openLogModal);
document.getElementById('syncStatusBtn').addEventListener('click', () => {
  syncModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
});
document.getElementById('openSyncGuideBtn').addEventListener('click', () => {
  syncModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
});

// Filter Event Listeners
tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabButtons.forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    state.filters.type = btn.dataset.type;
    fetchMeals();
  });
});

let searchDebounce = null;
searchInput.addEventListener('input', () => {
  state.filters.q = searchInput.value;
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(fetchMeals, 180);
});

dateFilter.addEventListener('change', () => {
  state.filters.date = dateFilter.value;
  clearDateBtn.classList.toggle('hidden', !dateFilter.value);
  fetchMeals();
});

clearDateBtn.addEventListener('click', () => {
  dateFilter.value = '';
  state.filters.date = '';
  clearDateBtn.classList.add('hidden');
  fetchMeals();
});

sortSelect.addEventListener('change', () => {
  state.filters.sort = sortSelect.value;
  fetchMeals();
});

// Bootstrap
async function start() {
  await client.init();
  updateSyncBadge();
  client.onUpdate(() => {
    fetchMeals();
  });
  await fetchMeals();
}

start();
