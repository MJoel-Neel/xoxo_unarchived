/* Contrôleur et rendu de l'interface XOXO. */
(() => {
  'use strict';

  const Engine = window.XOXOEngine;
  if (!Engine) {
    console.error('XOXO : le moteur game-engine.js est introuvable.');
    return;
  }

  const $ = (selector) => document.querySelector(selector);
  const cells = [...document.querySelectorAll('.cell')];
  const elements = {
    board: $('#game-board'),
    status: $('#status-message'),
    indicator: $('#turn-indicator'),
    banner: $('#turn-banner'),
    modeLabel: $('#game-mode-label'),
    round: $('#round-label'),
    scoreX: $('#score-x'),
    scoreO: $('#score-o'),
    nameX: $('#score-name-x'),
    nameO: $('#score-name-o'),
    cardX: $('#score-card-x'),
    cardO: $('#score-card-o'),
    mode: $('#mode-select'),
    computerOptions: $('#computer-options'),
    symbol: $('#symbol-select'),
    difficulty: $('#difficulty-select'),
    starter: $('#starter-select'),
    apply: $('#apply-settings'),
    undo: $('#undo-button'),
    rematch: $('#rematch-button'),
    history: $('#history-list'),
    historyCount: $('#history-count'),
    clearHistory: $('#clear-history'),
    resetScores: $('#reset-scores'),
  };

  const STORAGE = {
    scores: 'xoxo-unarchived:scores:v1',
    history: 'xoxo-unarchived:history:v1',
  };

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  let scores = readStorage(STORAGE.scores, { X: 0, O: 0, draw: 0 });
  let history = readStorage(STORAGE.history, []);
  if (!scores || typeof scores !== 'object') scores = { X: 0, O: 0, draw: 0 };
  if (!Array.isArray(history)) history = [];

  let settings = {
    mode: 'local',
    humanPlayer: 'X',
    difficulty: 'hard',
    startingPlayer: 'X',
  };
  let state = Engine.createGame({ startingPlayer: settings.startingPlayer });
  let roundNumber = 1;
  let aiTimer = null;
  let resultRecorded = false;
  let recordedOutcome = null;

  function persist() {
    try {
      localStorage.setItem(STORAGE.scores, JSON.stringify(scores));
      localStorage.setItem(STORAGE.history, JSON.stringify(history.slice(0, 12)));
    } catch (error) {
      console.warn('XOXO : stockage local indisponible.', error);
    }
  }

  function symbolName(symbol) {
    return symbol === 'X' ? 'Croix' : 'Cercle';
  }

  function isHumanTurn() {
    return settings.mode === 'local' || state.currentPlayer === settings.humanPlayer;
  }

  function updateStatus() {
    const finished = state.status !== 'playing';
    elements.banner.classList.toggle('is-over', finished);
    if (state.status === 'won') {
      const winnerName = settings.mode === 'computer'
        ? (state.winner === settings.humanPlayer ? 'Tu gagnes !' : "L'ordinateur gagne")
        : `Le joueur ${state.winner} gagne !`;
      elements.status.textContent = winnerName;
      elements.indicator.textContent = state.winner === 'X' ? '×' : '○';
    } else if (state.status === 'draw') {
      elements.status.textContent = 'Match nul — bien joué !';
      elements.indicator.textContent = '＝';
    } else if (!isHumanTurn()) {
      elements.status.textContent = "L'ordinateur réfléchit…";
      elements.indicator.textContent = state.currentPlayer === 'X' ? '×' : '○';
    } else {
      elements.status.textContent = `Au joueur ${state.currentPlayer} de jouer`;
      elements.indicator.textContent = state.currentPlayer === 'X' ? '×' : '○';
    }

    elements.cardX.classList.toggle('active', state.status === 'playing' && state.currentPlayer === 'X');
    elements.cardO.classList.toggle('active', state.status === 'playing' && state.currentPlayer === 'O');
  }

  function render() {
    cells.forEach((cell, index) => {
      const symbol = state.board[index];
      cell.textContent = symbol === 'X' ? '×' : symbol === 'O' ? '○' : '';
      cell.classList.toggle('mark-x', symbol === 'X');
      cell.classList.toggle('mark-o', symbol === 'O');
      cell.classList.toggle('winning', Boolean(state.winningLine && state.winningLine.includes(index)));
      cell.disabled = state.status !== 'playing' || symbol !== null || !isHumanTurn();
      cell.setAttribute('aria-label', `Case ${index + 1}, ${symbol ? `occupée par ${symbol}` : 'vide'}`);
    }); 

    elements.scoreX.textContent = String(scores.X || 0);
    elements.scoreO.textContent = String(scores.O || 0);
    elements.nameX.textContent = settings.mode === 'computer' && settings.humanPlayer === 'O' ? 'Ordinateur' :
      settings.mode === 'computer' ? 'Toi' : 'Joueur X';
    elements.nameO.textContent = settings.mode === 'computer' && settings.humanPlayer === 'X' ? 'Ordinateur' :
      settings.mode === 'computer' ? 'Toi' : 'Joueur O';
    elements.modeLabel.textContent = settings.mode === 'computer' ? 'Défi contre l’IA' : 'Duel local';
    elements.round.textContent = `MANCHE ${String(roundNumber).padStart(2, '0')}`;
    elements.undo.disabled = state.moves.length === 0 || (settings.mode === 'computer' && state.moves.length === 0);
    updateStatus();
    renderHistory();
  }

  function recordResult() {
    if (resultRecorded || state.status === 'playing') return;
    resultRecorded = true;
    if (state.status === 'draw') {
      scores.draw = (scores.draw || 0) + 1;
    } else {
      scores[state.winner] = (scores[state.winner] || 0) + 1;
    }
    const result = state.status === 'draw'
      ? 'Match nul'
      : settings.mode === 'computer'
        ? (state.winner === settings.humanPlayer ? 'Victoire' : 'Défaite')
        : `Joueur ${state.winner}`;
    const historyEntry = {
      result,
      mode: settings.mode === 'computer' ? 'Contre l’ordinateur' : 'Deux joueurs',
      date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
    };
    history.unshift(historyEntry);
    history = history.slice(0, 12);
    recordedOutcome = { status: state.status, winner: state.winner, historyEntry };
    persist();
  }

  function renderHistory() {
    elements.historyCount.textContent = String(history.length);
    elements.history.replaceChildren();
    if (!history.length) {
      const empty = document.createElement('li');
      empty.className = 'history-empty';
      empty.textContent = 'Tes résultats apparaîtront ici.';
      elements.history.append(empty);
      return;
    }
    history.slice(0, 6).forEach((item) => {
      const row = document.createElement('li');
      row.className = 'history-item';
      const left = document.createElement('span');
      left.textContent = item.result;
      left.className = 'history-result';
      const right = document.createElement('span');
      right.textContent = `${item.mode} · ${item.date}`;
      right.className = 'history-meta';
      row.append(left, right);
      elements.history.append(row);
    });
  }

  function finishIfNeeded() {
    if (state.status !== 'playing') {
      recordResult();
      if (aiTimer !== null) {
        window.clearTimeout(aiTimer);
        aiTimer = null;
      }
    }
  }

  function applyMove(index) {
    if (state.status !== 'playing' || !isHumanTurn() && settings.mode === 'computer') return;
    const previousMoves = state.moves.length;
    state = Engine.playMove(state, index);
    if (state.moves.length === previousMoves) return;
    finishIfNeeded();
    render();
    scheduleAI();
  }

  function scheduleAI() {
    if (settings.mode !== 'computer' || state.status !== 'playing' || isHumanTurn()) return;
    if (aiTimer !== null) window.clearTimeout(aiTimer);
    aiTimer = window.setTimeout(() => {
      aiTimer = null;
      const move = Engine.chooseAIMove(state, settings.difficulty);
      if (move !== null && state.status === 'playing') {
        state = Engine.playMove(state, move);
        finishIfNeeded();
        render();
      }
    }, 420);
    render();
  }

  function resolveStarter() {
    if (settings.startingPlayer === 'random') {
      return Math.random() < 0.5 ? 'X' : 'O';
    }
    return settings.startingPlayer;
  }

  function startNewGame(incrementRound = true) {
    if (aiTimer !== null) window.clearTimeout(aiTimer);
    aiTimer = null;
    if (incrementRound) roundNumber += 1;
    settings.mode = elements.mode.value;
    settings.humanPlayer = elements.symbol.value;
    settings.difficulty = elements.difficulty.value;
    settings.startingPlayer = elements.starter.value;
    state = Engine.createGame({ startingPlayer: resolveStarter() });
    resultRecorded = false;
    recordedOutcome = null;
    elements.computerOptions.hidden = settings.mode !== 'computer';
    render();
    scheduleAI();
  }

  function undoTurn() {
    if (!state.moves.length) return;
    if (aiTimer !== null) window.clearTimeout(aiTimer);
    aiTimer = null;
    if (resultRecorded && recordedOutcome) {
      if (recordedOutcome.status === 'draw') {
        scores.draw = Math.max(0, (scores.draw || 0) - 1);
      } else {
        scores[recordedOutcome.winner] = Math.max(0, (scores[recordedOutcome.winner] || 0) - 1);
      }
      history = history.filter((item) => item !== recordedOutcome.historyEntry);
      persist();
    }
    state = Engine.undoMove(state, settings.mode, settings.humanPlayer);
    resultRecorded = false;
    recordedOutcome = null;
    render();
    scheduleAI();
  }

  cells.forEach((cell) => {
    cell.addEventListener('click', () => applyMove(Number(cell.dataset.index)));
  });

  elements.mode.addEventListener('change', () => {
    elements.computerOptions.hidden = elements.mode.value !== 'computer';
  });
  elements.apply.addEventListener('click', () => startNewGame(true));
  elements.rematch.addEventListener('click', () => startNewGame(true));
  elements.undo.addEventListener('click', undoTurn);
  elements.clearHistory.addEventListener('click', () => {
    history = [];
    persist();
    renderHistory();
  });
  elements.resetScores.addEventListener('click', () => {
    scores = { X: 0, O: 0, draw: 0 };
    persist();
    render();
  });

  elements.computerOptions.hidden = true;
  render();
  scheduleAI();
})();
