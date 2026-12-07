(() => {
  const form = document.getElementById('account-form');
  const accountPage = Boolean(form);
  const status = document.getElementById('account-status');
  const userSummary = document.getElementById('account-summary');
  const logoutButton = document.getElementById('account-logout');
  const leaderboard = document.getElementById('leaderboard-list');
  const submitButtons = form ? [...form.querySelectorAll('button[type="submit"]')] : [];
  let currentUser = null;

  function showMessage(message, isError = false) {
    if (!status) return;
    status.textContent = message;
    status.dataset.state = isError ? 'error' : 'success';
  }

  async function readApiResponse(response) {
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      throw new Error('The server returned a webpage instead of account API data. Start the app with `npm start` and open http://localhost:3000; static preview servers do not provide the account API.');
    }

    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error('The account service returned invalid JSON. Restart it with `npm start` and try again.');
    }
    if (!result || typeof result !== 'object' || Array.isArray(result)) {
      throw new Error('The account service returned an unexpected response. Restart it with `npm start` and try again.');
    }
    if (!response.ok) throw new Error(result.error || 'The account service rejected the request.');
    return result;
  }

  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options
    });
    return readApiResponse(response);
  }

  function renderAccount() {
    if (!accountPage) return;
    const authenticated = Boolean(currentUser);
    form.hidden = authenticated;
    logoutButton.hidden = !authenticated;
    userSummary.hidden = !authenticated;
    userSummary.textContent = authenticated ? `Signed in as ${currentUser.username}` : '';
  }

  async function refreshLeaderboard() {
    if (!leaderboard) return;
    const result = await api('/api/leaderboard');
    leaderboard.replaceChildren();
    if (!result.leaderboard.length) {
      const empty = document.createElement('li');
      empty.textContent = 'No scores yet. Be the first to join the board!';
      leaderboard.append(empty);
      return;
    }
    result.leaderboard.forEach((entry, index) => {
      const row = document.createElement('li');
      const rank = document.createElement('span');
      const name = document.createElement('strong');
      const score = document.createElement('span');
      rank.textContent = `#${index + 1}`;
      name.textContent = entry.username;
      score.textContent = `${new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(entry.score)} pts`;
      row.append(rank, name, score);
      leaderboard.append(row);
    });
  }

  async function refreshSession() {
    try {
      const result = await api('/api/auth/me');
      currentUser = result.user;
      renderAccount();
      window.dispatchEvent(new CustomEvent('account:changed', { detail: { user: currentUser } }));
      await refreshLeaderboard();
      if (accountPage) {
        showMessage(currentUser
          ? `Signed in as ${currentUser.username}. Solve Coderot Cipher challenges to earn verified arcade points.`
          : 'Create an account or log in to join the shared leaderboard.');
      }
    } catch (error) {
      if (accountPage) showMessage(`Account service unavailable: ${error.message}`, true);
    }
  }

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const action = event.submitter?.value;
      const username = form.elements.namedItem('username').value;
      const password = form.elements.namedItem('password').value;
      submitButtons.forEach((button) => { button.disabled = true; });
      try {
        const path = action === 'register' ? '/api/auth/register' : '/api/auth/login';
        const result = await api(path, {
          method: 'POST',
          body: JSON.stringify({ username, password })
        });
        currentUser = result.user;
        form.reset();
        renderAccount();
        window.dispatchEvent(new CustomEvent('account:changed', { detail: { user: currentUser } }));
        showMessage(`Welcome, ${currentUser.username}.`);
        await refreshLeaderboard();
      } catch (error) {
        showMessage(error.message, true);
      } finally {
        submitButtons.forEach((button) => { button.disabled = false; });
      }
    });

    logoutButton.addEventListener('click', async () => {
      try {
        await api('/api/auth/logout', { method: 'POST', body: '{}' });
        currentUser = null;
        renderAccount();
        window.dispatchEvent(new CustomEvent('account:changed', { detail: { user: null } }));
        showMessage('You are signed out.');
      } catch (error) {
        showMessage(error.message, true);
      }
    });

    window.addEventListener('leaderboard:refresh', () => {
      refreshLeaderboard().catch((error) => showMessage(error.message, true));
    });
  }

  refreshSession();
})();
