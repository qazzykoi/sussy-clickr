(() => {
  const reactorButton = document.getElementById('reactor-button');
  if (!reactorButton) return;

  const reward = (rate) => {
    const amount = Math.max(1, Math.floor(game.susPoints * rate));
    game.susPoints += amount;
    saveGame();
    updateUI();
    showSitePopup(`Coderot trial cleared: +$${formatCompactNumber(amount)} SUS.`, { type: 'success' });
  };

  let reactorState = 'idle';
  let reactorTimer = 0;
  let reactorReadyAt = 0;
  reactorButton.addEventListener('click', () => {
    const output = document.getElementById('reactor-status');
    if (reactorState === 'idle') {
      reactorState = 'waiting';
      reactorButton.textContent = 'Wait for the signal…';
      reactorButton.disabled = true;
      output.textContent = 'Hold steady. The reactor is charging.';
      reactorTimer = window.setTimeout(() => {
        reactorState = 'ready';
        reactorReadyAt = performance.now();
        reactorButton.disabled = false;
        reactorButton.textContent = 'HIT THE REACTOR';
        output.textContent = 'NOW! Tap the reactor before the pulse fades.';
      }, 900 + Math.random() * 1800);
      return;
    }
    if (reactorState === 'waiting') {
      window.clearTimeout(reactorTimer);
      reactorState = 'idle';
      reactorButton.disabled = false;
      reactorButton.textContent = 'Start reactor run';
      output.textContent = 'Too early! The reactor is safe; start another run when ready.';
      return;
    }
    const elapsed = performance.now() - reactorReadyAt;
    reactorState = 'idle';
    reactorButton.textContent = 'Start reactor run';
    if (elapsed < 850) {
      output.textContent = `Pulse caught in ${Math.round(elapsed)}ms. Reactor Rhythm cleared!`;
      reward(0.012);
    } else {
      output.textContent = `The pulse faded after ${Math.round(elapsed)}ms. Try again for a better run.`;
    }
  });

  let signedIn = false;
  let cipherChallengeId = null;
  let cipherRequestPending = false;
  const cipherStatus = document.getElementById('cipher-status');
  const cipherInput = document.getElementById('cipher-guess');
  const newCipher = async () => {
    if (!signedIn) {
      cipherStatus.textContent = 'Log in to start a verified leaderboard cipher.';
      return;
    }
    if (cipherRequestPending) return;
    cipherRequestPending = true;
    try {
      let response = await fetch('/api/leaderboard/challenge', {
        credentials: 'same-origin',
      });
      let result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to start a cipher.');
      if (!result.challengeId) {
        response = await fetch('/api/leaderboard/challenge', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: '{}'
        });
        result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to start a cipher.');
      }
      cipherChallengeId = result.challengeId;
      cipherInput.value = '';
      cipherStatus.textContent = `Crack the six unique digits in ${result.attempts} guesses. Solve the full code to earn verified arcade points.`;
    } catch (error) {
      cipherStatus.textContent = error.message;
    } finally {
      cipherRequestPending = false;
    }
  };
  document.getElementById('cipher-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!signedIn || !cipherChallengeId || cipherRequestPending) {
      cipherStatus.textContent = signedIn ? 'Start a new cipher before guessing.' : 'Log in to start a verified leaderboard cipher.';
      return;
    }
    cipherRequestPending = true;
    fetch('/api/leaderboard/solve', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: cipherChallengeId, guess: cipherInput.value })
    }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to check that guess.');
      if (result.solved) {
        cipherChallengeId = null;
        cipherStatus.textContent = `Cipher cracked! +${result.points} verified arcade points.`;
        reward(0.025);
        window.dispatchEvent(new CustomEvent('leaderboard:refresh'));
        return;
      }
      if (!result.attemptsRemaining) cipherChallengeId = null;
      cipherStatus.textContent = result.attemptsRemaining
        ? `${result.exact} digit${result.exact === 1 ? '' : 's'} in the right position · ${result.attemptsRemaining} guesses remain.`
        : 'Cipher closed. Start a new challenge when you are ready.';
      cipherInput.value = '';
    }).catch((error) => {
      cipherStatus.textContent = error.message;
    }).finally(() => {
      cipherRequestPending = false;
    });
  });
  document.getElementById('cipher-new').addEventListener('click', () => { newCipher(); });
  window.addEventListener('account:changed', (event) => {
    signedIn = Boolean(event.detail?.user);
    cipherChallengeId = null;
    cipherStatus.textContent = signedIn
      ? 'Start a server-checked cipher to earn verified arcade points.'
      : 'Log in and start a server-checked six-digit cipher to earn arcade points.';
  });

  const symbols = ['🔷', '🟣', '🟢', '🟡'];
  const memoryButtons = document.getElementById('memory-buttons');
  const memoryStatus = document.getElementById('memory-status');
  let memorySequence = [];
  let memoryPosition = 0;
  let memoryActive = false;
  symbols.forEach((symbol, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = symbol;
    button.disabled = true;
    button.setAttribute('aria-label', `Memory symbol ${index + 1}`);
    button.addEventListener('click', () => {
      if (!memoryActive) return;
      if (symbols[index] !== memorySequence[memoryPosition]) {
        memoryActive = false;
        memoryButtons.querySelectorAll('button').forEach((item) => { item.disabled = true; });
        memoryStatus.textContent = 'Sequence broken. Your wallet is safe—start a new memory run.';
        return;
      }
      memoryPosition += 1;
      if (memoryPosition === memorySequence.length) {
        memoryActive = false;
        memoryButtons.querySelectorAll('button').forEach((item) => { item.disabled = true; });
        memoryStatus.textContent = 'Perfect recall! Memory Glitch cleared.';
        reward(0.018);
        return;
      }
      memoryStatus.textContent = `${memoryPosition} / ${memorySequence.length} symbols matched.`;
    });
    memoryButtons.append(button);
  });
  document.getElementById('memory-start').addEventListener('click', () => {
    const buttons = [...memoryButtons.querySelectorAll('button')];
    memorySequence = Array.from({ length: 5 }, () => symbols[Math.floor(Math.random() * symbols.length)]);
    memoryPosition = 0;
    memoryActive = false;
    buttons.forEach((button) => { button.disabled = true; });
    memoryStatus.textContent = `Remember: ${memorySequence.join('  ')}`;
    window.setTimeout(() => {
      memoryStatus.textContent = 'Repeat the sequence.';
      memoryActive = true;
      buttons.forEach((button) => { button.disabled = false; });
    }, 1800);
  });
})();
