const users = [
  { username: 'alex', password: 'habit123', displayName: 'Alex' },
  { username: 'maya', password: 'goal!@', displayName: 'Maya' },
  { username: 'leo', password: 'inspire42', displayName: 'Leo' },
];

const quotes = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Small steps every day lead to big changes.", author: "Anonymous" },
  { text: "You are stronger than your excuses.", author: "Unknown" },
  { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "Consistency is what transforms average into excellence.", author: "Tony Robbins" },
];

const defaultCategories = ['General', 'Wellness', 'Productivity', 'Fitness', 'Learning'];
const defaultFriends = [
  { name: 'Maya', xp: 420, streak: 6 },
  { name: 'Leo', xp: 360, streak: 4 },
  { name: 'Zara', xp: 310, streak: 5 },
];

const sampleChallenges = [
  {
    id: 1,
    title: '7-Day Hydration Boost',
    description: 'Drink water every day and keep your streak alive.',
    joined: false,
    progress: 0,
    target: 7,
  },
  {
    id: 2,
    title: 'Productivity Sprint',
    description: 'Complete 5 focused work habits this week.',
    joined: false,
    progress: 0,
    target: 5,
  },
  {
    id: 3,
    title: 'Morning Routine Flow',
    description: 'Finish your morning rituals for 10 consecutive days.',
    joined: false,
    progress: 0,
    target: 10,
  },
];

const sampleFeed = [
  { id: 1, user: 'Maya', message: 'Just hit a 5-day streak on journaling!', timestamp: '2h ago' },
  { id: 2, user: 'Leo', message: 'New challenge joined: Hydration Boost.', timestamp: '5h ago' },
  { id: 3, user: 'Zara', message: 'Completed 3 habits today and feeling great.', timestamp: 'Yesterday' },
];

const AUTH_KEY = 'momentumCurrentUser';
const STORAGE_KEY_PREFIX = 'momentumUserData_';

const loginScreen = document.getElementById('login-screen');
const loginForm = document.getElementById('login-form');
const usernameSelect = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginError = document.getElementById('login-error');

const mainPage = document.querySelector('.page-shell');
const userWelcome = document.getElementById('user-welcome');
const logoutBtn = document.getElementById('logout-btn');

const themeToggle = document.getElementById('theme-toggle');
const notifyToggle = document.getElementById('notify-toggle');
const xpValue = document.getElementById('xp-value');
const completionRate = document.getElementById('completion-rate');
const currentStreakEl = document.getElementById('current-streak');
const leaderboardList = document.getElementById('leaderboard-list');
const habitForm = document.getElementById('habit-form');
const habitInput = document.getElementById('habit-input');
const habitCategory = document.getElementById('habit-category');
const categoryForm = document.getElementById('category-form');
const categoryInput = document.getElementById('category-input');
const categoryFilter = document.getElementById('category-filter');
const categoryList = document.getElementById('category-list');
const habitCards = document.getElementById('habit-cards');
const totalHabits = document.getElementById('total-habits');
const completedHabits = document.getElementById('completed-habits');
const longestStreak = document.getElementById('longest-streak');
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const refreshQuoteBtn = document.getElementById('refresh-quote');
const challengeList = document.getElementById('challenge-list');
const newChallengeBtn = document.getElementById('new-challenge-btn');
const feedForm = document.getElementById('feed-form');
const feedInput = document.getElementById('feed-input');
const feedList = document.getElementById('feed-list');
const chartViewToggle = document.getElementById('chart-view-toggle');

// Streaks page elements
const badgeList = document.getElementById('badge-list');
const streakCards = document.getElementById('streak-cards');

let currentUser = getCurrentUser();
let userData = null;
let progressChart = null;
let chartView = 'weekly';
let reminderInterval = null;

const MILESTONE_BADGES = {
  3: 'Bronze',
  7: 'Silver',
  14: 'Gold',
  30: 'Diamond',
};

function getCurrentUser() {
  const username = localStorage.getItem(AUTH_KEY);
  return users.find((user) => user.username === username) || null;
}

function getStorageKey() {
  return `${STORAGE_KEY_PREFIX}${currentUser.username}`;
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function createDefaultUserData() {
  return {
    version: 1,
    habits: [],
    categories: [...defaultCategories],
    progressHistory: [],
    xp: 0,
    settings: {
      theme: 'dark',
      notifications: false,
      selectedCategory: 'All',
    },
    challenges: JSON.parse(JSON.stringify(sampleChallenges)),
    feed: JSON.parse(JSON.stringify(sampleFeed)),
  };
}

function loadUserData() {
  const storedValue = localStorage.getItem(getStorageKey());
  const storedData = storedValue ? JSON.parse(storedValue) : null;

  if (!storedData) {
    userData = createDefaultUserData();
    return;
  }

  if (storedData.version === 1) {
    userData = { ...createDefaultUserData(), ...storedData };
  } else if (Array.isArray(storedData)) {
    userData = createDefaultUserData();
    userData.habits = storedData;
  } else {
    userData = createDefaultUserData();
    userData.habits = storedData.habits || [];
    userData.progressHistory = storedData.progressHistory || [];
    userData.xp = storedData.xp || 0;
    userData.settings = { ...userData.settings, ...(storedData.settings || {}) };
    userData.categories = storedData.categories?.length
      ? storedData.categories
      : [...defaultCategories];
    userData.challenges = storedData.challenges?.length
      ? storedData.challenges
      : JSON.parse(JSON.stringify(sampleChallenges));
    userData.feed = storedData.feed?.length ? storedData.feed : JSON.parse(JSON.stringify(sampleFeed));
  }

  if (!Array.isArray(userData.categories) || userData.categories.length === 0) {
    userData.categories = [...defaultCategories];
  }

  userData.challenges = userData.challenges.map((challenge) => ({
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    joined: challenge.joined || false,
    progress: typeof challenge.progress === 'number' ? challenge.progress : 0,
    target: challenge.target || 7,
  }));

  userData.feed = Array.isArray(userData.feed)
    ? userData.feed
    : JSON.parse(JSON.stringify(sampleFeed));
}

function saveUserData() {
  if (!currentUser || !userData) return;
  localStorage.setItem(getStorageKey(), JSON.stringify(userData));
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  themeToggle.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  userData.settings.theme = theme;
  saveUserData();
}

function toggleTheme() {
  const nextTheme = userData.settings.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
}

function setAppVisibility() {
  if (loginScreen) {
    if (currentUser) {
      loginScreen.classList.add('hidden');
    } else {
      loginScreen.classList.remove('hidden');
    }
  }
  
  if (mainPage) {
    if (currentUser) {
      mainPage.classList.remove('hidden');
    } else {
      mainPage.classList.add('hidden');
    }
  }
  
  if (logoutBtn) {
    logoutBtn.classList.toggle('hidden', !currentUser);
  }
  
  if (userWelcome && currentUser) {
    userWelcome.textContent = `Signed in as ${currentUser.displayName}`;
  }
}

function getQuoteOfDay() {
  const index = Math.floor(new Date().setHours(0, 0, 0, 0) / 86400000) % quotes.length;
  return quotes[Math.abs(index) % quotes.length];
}

function renderQuote(forceRandom = false) {
  if (!quoteText || !quoteAuthor) return;
  const quote = forceRandom ? quotes[Math.floor(Math.random() * quotes.length)] : getQuoteOfDay();
  quoteText.textContent = `"${quote.text}"`;
  quoteAuthor.textContent = `— ${quote.author}`;
}

function getMilestoneForStreak(streak) {
  return MILESTONE_BADGES[streak] || '';
}

function updateProgressHistory() {
  const today = getTodayKey();
  const completed = userData.habits.filter((habit) => habit.checked).length;
  const entry = userData.progressHistory.find((record) => record.date === today);

  if (entry) {
    entry.completed = completed;
  } else {
    userData.progressHistory.push({ date: today, completed });
  }

  userData.progressHistory.sort((a, b) => a.date.localeCompare(b.date));
  while (userData.progressHistory.length > 30) {
    userData.progressHistory.shift();
  }
}

function calculateCompletionRate() {
  if (userData.habits.length === 0) return 0;
  const completed = userData.habits.filter((habit) => habit.checked).length;
  return Math.round((completed / userData.habits.length) * 100);
}

function getCurrentStreak() {
  return userData.habits.reduce((max, habit) => Math.max(max, habit.streak || 0), 0);
}

function renderOverviewCards() {
  if (xpValue) xpValue.textContent = userData.xp;
  if (completionRate) completionRate.textContent = `${calculateCompletionRate()}%`;
  if (currentStreakEl) currentStreakEl.textContent = getCurrentStreak();
  if (totalHabits) totalHabits.textContent = userData.habits.length;
  if (completedHabits) completedHabits.textContent = userData.habits.filter((habit) => habit.checked).length;
  if (longestStreak) longestStreak.textContent = Math.max(getCurrentStreak(), userData.settings.bestStreak || 0);
}

function renderLeaderboard() {
  if (!leaderboardList) return;
  const leaderboard = [
    ...defaultFriends,
    { name: currentUser.displayName, xp: userData.xp, streak: getCurrentStreak() },
  ].sort((a, b) => b.xp - a.xp);

  leaderboardList.innerHTML = '';
  leaderboard.forEach((player, index) => {
    const item = document.createElement('li');
    item.className = 'leaderboard-item';
    item.innerHTML = `<span>${index + 1}. ${player.name}</span><strong>${player.xp} XP</strong>`;
    if (player.name === currentUser.displayName) {
      item.style.borderColor = 'var(--accent)';
    }
    leaderboardList.appendChild(item);
  });
}

function renderCategoryOptions() {
  if (habitCategory) {
    const categories = ['All', ...userData.categories];
    habitCategory.innerHTML = categories
      .filter((category) => category !== 'All')
      .map((category) => `<option value="${category}">${category}</option>`)
      .join('');
  }

  if (categoryFilter) {
    const categories = ['All', ...userData.categories];
    categoryFilter.innerHTML = categories
      .map((category) => `<option value="${category}">${category}</option>`)
      .join('');

    categoryFilter.value = userData.settings.selectedCategory || 'All';
  }
}

function renderCategoryChips() {
  if (!categoryList) return;
  categoryList.innerHTML = '';
  userData.categories.forEach((category) => {
    const pill = document.createElement('span');
    pill.className = 'category-pill';
    pill.textContent = category;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = '✕';
    removeBtn.title = `Remove ${category}`;
    removeBtn.addEventListener('click', () => removeCategory(category));

    pill.appendChild(removeBtn);
    categoryList.appendChild(pill);
  });
}

function addCategory(name) {
  const category = name.trim();
  if (!category || userData.categories.includes(category)) return;
  userData.categories.push(category);
  renderCategoryOptions();
  renderCategoryChips();
  saveUserData();
}

function removeCategory(category) {
  if (!category || category === 'General') return;
  userData.categories = userData.categories.filter((item) => item !== category);
  userData.habits = userData.habits.map((habit) => ({
    ...habit,
    category: habit.category === category ? 'General' : habit.category,
  }));
  if (userData.settings.selectedCategory === category) {
    userData.settings.selectedCategory = 'All';
  }
  renderCategoryOptions();
  renderCategoryChips();
  renderHabitCards();
  saveUserData();
}

function claimStreakMilestone(habit) {
  const milestone = getMilestoneForStreak(habit.streak);
  if (milestone && !habit.badges.includes(milestone)) {
    habit.badges.push(milestone);
    addFeedPost(`${currentUser.displayName} earned the ${milestone} badge for ${habit.name}!`);
    userData.xp += 15;
  }
}

function toggleHabitStatus(habitId) {
  const habit = userData.habits.find((item) => item.id === habitId);
  if (!habit) return;
  habit.checked = !habit.checked;

  if (habit.checked) {
    habit.streak = (habit.streak || 0) + 1;
    habit.xp = (habit.xp || 0) + 10;
    userData.xp += 10;
    claimStreakMilestone(habit);
    addFeedPost(`${currentUser.displayName} completed ${habit.name} and earned XP!`);
  } else {
    habit.streak = 0;
  }

  if (habit.streak > (userData.settings.bestStreak || 0)) {
    userData.settings.bestStreak = habit.streak;
  }

  updateProgressHistory();
  saveUserData();
  renderHabitCards();
  renderOverviewCards();
  renderLeaderboard();
  renderTrendHighlight();
}

function deleteHabit(habitId) {
  userData.habits = userData.habits.filter((habit) => habit.id !== habitId);
  saveUserData();
  renderHabitCards();
  renderOverviewCards();
  renderLeaderboard();
}

function createHabitCard(habit) {
  const card = document.createElement('article');
  card.className = 'habit-card';

  const header = document.createElement('header');
  header.innerHTML = `<h3>${habit.name}</h3><span class="habit-category">${habit.category || 'General'}</span>`;

  const badge = document.createElement('div');
  badge.className = 'habit-badge';
  badge.textContent = habit.badges?.slice(-1)[0]
    ? `${habit.badges.slice(-1)[0]} badge`
    : 'No badge yet';

  const statusLabel = document.createElement('span');
  statusLabel.className = 'habit-status';
  statusLabel.textContent = habit.checked ? 'Completed today' : 'Pending';

  const meta = document.createElement('div');
  meta.className = 'card-meta';
  meta.innerHTML = `
    <span>Streak: ${habit.streak || 0} days</span>
    <span>Habit XP: ${habit.xp || 0}</span>
  `;

  const progressTrack = document.createElement('div');
  progressTrack.className = 'progress-bar-card';
  const progressFill = document.createElement('span');
  progressFill.style.width = habit.checked ? '100%' : '0%';
  progressTrack.appendChild(progressFill);

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'secondary-btn';
  toggleBtn.textContent = habit.checked ? 'Undo' : 'Complete';
  toggleBtn.addEventListener('click', () => toggleHabitStatus(habit.id));

  const shareBtn = document.createElement('button');
  shareBtn.type = 'button';
  shareBtn.className = 'secondary-btn';
  shareBtn.textContent = 'Share';
  shareBtn.addEventListener('click', () => {
    shareAchievement(`I just ${habit.checked ? 'completed' : 'am tracking'} ${habit.name} with a ${habit.streak || 0}-day streak!`);
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'secondary-btn';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => deleteHabit(habit.id));

  actions.append(toggleBtn, shareBtn, deleteBtn);

  card.append(header, badge, statusLabel, meta, progressTrack, actions);

  return card;
}

function renderHabitCards() {
  if (!habitCards) return;
  habitCards.innerHTML = '';

  const filter = categoryFilter.value || 'All';
  const filteredHabits = userData.habits.filter((habit) => {
    if (filter === 'All') return true;
    return habit.category === filter;
  });

  if (filteredHabits.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No habits found for this category. Add a new one to grow your routine.';
    empty.style.color = 'var(--muted)';
    habitCards.appendChild(empty);
    return;
  }

  filteredHabits.forEach((habit) => habitCards.appendChild(createHabitCard(habit)));
}

function getDateRange(view) {
  const days = view === 'monthly' ? 30 : 7;
  return Array.from({ length: days }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - index));
    return date;
  });
}

function formatLabel(date, view) {
  if (view === 'monthly') {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  }
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

function buildChartData(view) {
  const range = getDateRange(view);
  return range.map((date) => {
    const key = date.toISOString().slice(0, 10);
    const record = userData.progressHistory.find((entry) => entry.date === key);
    return record ? record.completed : 0;
  });
}

function updateChart() {
  if (!progressChart) return;

  const labels = getDateRange(chartView).map((date) => formatLabel(date, chartView));
  const data = buildChartData(chartView);
  progressChart.data.labels = labels;
  progressChart.data.datasets[0].data = data;
  progressChart.options.scales.y.max = Math.max(5, ...data) + 1;
  progressChart.update();
}

function renderTrendHighlight() {
  const last14 = getDateRange('monthly').slice(-14);
  const recent = last14.slice(7);
  const previous = last14.slice(0, 7);

  const recentAverage = recent.reduce((sum, value) => sum + value, 0) / 7;
  const previousAverage = previous.reduce((sum, value) => sum + value, 0) / 7;
  const delta = Math.round(recentAverage - previousAverage);

  const trendText = document.getElementById('trend-text');
  if (!trendText) return;

  if (delta > 0) {
    trendText.textContent = `Great momentum! You're completing ${delta} more habits per day than last week.`;
  } else if (delta < 0) {
    trendText.textContent = `Keep pushing — you're ${Math.abs(delta)} fewer habits per day than last week.`;
  } else {
    trendText.textContent = `You're holding steady. Keep building consistency to level up.`;
  }
}

function renderChallenges() {
  if (!challengeList) return;
  challengeList.innerHTML = '';

  userData.challenges.forEach((challenge) => {
    const card = document.createElement('article');
    card.className = 'challenge-card';
    const header = document.createElement('header');
    header.innerHTML = `<strong>${challenge.title}</strong><span>${challenge.progress}/${challenge.target}</span>`;

    const description = document.createElement('p');
    description.textContent = challenge.description;

    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'secondary-btn';
    if (!challenge.joined) {
      action.textContent = 'Join';
      action.addEventListener('click', () => joinChallenge(challenge.id));
    } else if (challenge.progress < challenge.target) {
      action.textContent = 'Update progress';
      action.addEventListener('click', () => incrementChallengeProgress(challenge.id));
    } else {
      action.textContent = 'Completed';
      action.disabled = true;
    }

    card.append(header, description, action);
    challengeList.appendChild(card);
  });
}

function joinChallenge(challengeId) {
  const challenge = userData.challenges.find((item) => item.id === challengeId);
  if (!challenge) return;
  challenge.joined = true;
  saveUserData();
  renderChallenges();
  addFeedPost(`${currentUser.displayName} joined ${challenge.title}.`);
}

function incrementChallengeProgress(challengeId) {
  const challenge = userData.challenges.find((item) => item.id === challengeId);
  if (!challenge || !challenge.joined) return;

  challenge.progress = Math.min(challenge.target, challenge.progress + 1);
  userData.xp += 8;
  if (challenge.progress === challenge.target) {
    addFeedPost(`${currentUser.displayName} completed the ${challenge.title} challenge!`);
    userData.xp += 25;
  }

  saveUserData();
  renderChallenges();
  renderOverviewCards();
  renderLeaderboard();
}

function renderFeed() {
  if (!feedList) return;
  feedList.innerHTML = '';

  if (userData.feed.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'The community is quiet. Share a victory to inspire others.';
    empty.style.color = 'var(--muted)';
    feedList.appendChild(empty);
    return;
  }

  userData.feed.slice().reverse().forEach((post) => {
    const postCard = document.createElement('article');
    postCard.className = 'feed-post';
    postCard.innerHTML = `
      <header>
        <span>${post.user}</span>
        <span>${post.timestamp}</span>
      </header>
      <p>${post.message}</p>
    `;
    feedList.appendChild(postCard);
  });
}

function addFeedPost(message) {
  userData.feed.push({
    id: Date.now(),
    user: currentUser.displayName,
    message,
    timestamp: 'Just now',
  });
  if (userData.feed.length > 50) {
    userData.feed.shift();
  }
  saveUserData();
  renderFeed();
}

function shareAchievement(text) {
  if (navigator.share) {
    navigator.share({ title: 'Momentum Habit Tracker', text }).catch(() => {});
    return;
  }

  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      alert('Achievement copied to clipboard!');
    });
    return;
  }

  alert('Copy this text: ' + text);
}

function updateNotificationButton() {
  if (!notifyToggle) return;
  notifyToggle.textContent = userData.settings.notifications ? 'Reminders on' : 'Enable reminders';
}

function requestNotificationPermission() {
  if (!('Notification' in window)) {
    alert('Browser notifications are unavailable in this environment.');
    return;
  }

  Notification.requestPermission().then((permission) => {
    userData.settings.notifications = permission === 'granted';
    saveUserData();
    updateNotificationButton();
    scheduleReminderCheck();
  });
}

function toggleNotifications() {
  if (!userData.settings.notifications) {
    requestNotificationPermission();
  } else {
    userData.settings.notifications = false;
    saveUserData();
    updateNotificationButton();
    scheduleReminderCheck();
  }
}

function getPendingHabits() {
  return userData.habits.filter((habit) => !habit.checked);
}

function showReminderNotification() {
  const pending = getPendingHabits().length;
  if (!pending || !userData.settings.notifications || Notification.permission !== 'granted') return;

  const text = `You have ${pending} habit${pending === 1 ? '' : 's'} pending today. Keep your streak going!`;
  new Notification('Momentum Reminder', { body: text });
}

function scheduleReminderCheck() {
  if (reminderInterval) {
    clearInterval(reminderInterval);
    reminderInterval = null;
  }

  if (userData.settings.notifications && Notification.permission === 'granted') {
    reminderInterval = setInterval(showReminderNotification, 5 * 60 * 1000);
  }
}

function initChart() {
  if (!window.Chart) return;

  const ctx = document.getElementById('progress-chart');
  if (!ctx) return;

  progressChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [
        {
          label: 'Completed habits',
          data: [],
          backgroundColor: 'rgba(124, 58, 237, 0.7)',
          borderRadius: 12,
          maxBarThickness: 24,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: 'var(--muted)' },
        },
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1, color: 'var(--muted)' },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(context) {
              return `${context.parsed.y} habits completed`;
            },
          },
        },
      },
    },
  });
}

function renderBadges() {
  if (!badgeList) return;
  const badges = [];
  for (const [streak, badge] of Object.entries(MILESTONE_BADGES)) {
    const hasBadge = userData.habits.some(habit => habit.badges.includes(badge));
    if (hasBadge) {
      badges.push(`<span class="badge">${badge} (${streak} days)</span>`);
    }
  }
  badgeList.innerHTML = badges.length ? badges.join(' ') : 'Earn streak badges for 3, 7, 14, and 30 days.';
}

function renderStreakCards() {
  if (!streakCards) return;
  streakCards.innerHTML = '';
  userData.habits.forEach(habit => {
    const card = document.createElement('div');
    card.className = 'streak-card';
    card.innerHTML = `
      <h4>${habit.name}</h4>
      <p>Current streak: ${habit.streak} days</p>
      <p>XP earned: ${habit.xp}</p>
      <div class="badge-display">${habit.badges.map(badge => `<span class="badge">${badge}</span>`).join('')}</div>
    `;
    streakCards.appendChild(card);
  });
}

function setChartView(view) {
  chartView = view;
  document.querySelectorAll('.chart-toggle-btn').forEach((button) => {
    button.classList.toggle('active', button.dataset.view === view);
  });
  updateChart();
}

function renderAll() {
  renderCategoryOptions();
  renderCategoryChips();
  renderHabitCards();
  renderOverviewCards();
  renderLeaderboard();
  renderChallenges();
  renderFeed();
  updateChart();
  renderTrendHighlight();
  updateNotificationButton();
  renderBadges();
  renderStreakCards();
}

function initForUser() {
  loadUserData();
  setAppVisibility();
  applyTheme(userData.settings.theme);
  renderQuote();
  initChart();
  renderAll();
  scheduleReminderCheck();
}

if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const username = usernameSelect.value;
    const password = passwordInput.value.trim();
    const user = users.find(
      (item) => item.username === username && item.password === password
    );

    if (!user) {
      loginError.textContent = 'Invalid username or password.';
      return;
    }

    currentUser = user;
    localStorage.setItem(AUTH_KEY, currentUser.username);
    passwordInput.value = '';
    loginError.textContent = '';
    initForUser();
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem(AUTH_KEY);
    currentUser = null;
    userData = null;
    if (reminderInterval) {
      clearInterval(reminderInterval);
      reminderInterval = null;
    }
    // Redirect to dashboard/login
    window.location.href = 'index.html';
  });
}

if (habitForm) {
  habitForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = habitInput.value.trim();
    const category = habitCategory.value || 'General';
    if (!name) return;

    userData.habits.push({
      id: Date.now(),
      name,
      category,
      checked: false,
      streak: 0,
      badges: [],
      xp: 0,
    });

    habitInput.value = '';
    saveUserData();
    renderAll();
  });
}

if (categoryForm) {
  categoryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    addCategory(categoryInput.value);
    categoryInput.value = '';
  });
}

if (categoryFilter) {
  categoryFilter.addEventListener('change', () => {
    userData.settings.selectedCategory = categoryFilter.value;
    saveUserData();
    renderHabitCards();
  });
}

if (themeToggle) {
  themeToggle.addEventListener('click', toggleTheme);
}

if (notifyToggle) {
  notifyToggle.addEventListener('click', toggleNotifications);
}

if (refreshQuoteBtn) {
  refreshQuoteBtn.addEventListener('click', () => renderQuote(true));
}

if (newChallengeBtn) {
  newChallengeBtn.addEventListener('click', () => {
    const title = prompt('Challenge title');
    const description = prompt('Challenge description');
    if (!title || !description) return;
    const id = Date.now();
    userData.challenges.push({ id, title, description, joined: false, progress: 0, target: 7 });
    saveUserData();
    renderChallenges();
  });
}

if (feedForm) {
  feedForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = feedInput.value.trim();
    if (!message) return;
    addFeedPost(message);
    feedInput.value = '';
  });
}

if (chartViewToggle) {
  chartViewToggle.addEventListener('click', (event) => {
    const button = event.target.closest('.chart-toggle-btn');
    if (!button) return;
    setChartView(button.dataset.view);
  });
}

setAppVisibility();
if (currentUser) {
  initForUser();
}

// Redirect to login if not authenticated on secondary pages
const currentPage = window.location.pathname;
const isSecondaryPage = currentPage.includes('habits.html') || 
                        currentPage.includes('streaks.html') || 
                        currentPage.includes('analytics.html') || 
                        currentPage.includes('community.html') || 
                        currentPage.includes('about.html');

if (isSecondaryPage && !currentUser) {
  window.location.href = 'index.html';
}
