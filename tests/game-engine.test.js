const test = require('node:test');
const assert = require('node:assert/strict');
const Engine = require('../game-engine.js');

function playSequence(sequence, startingPlayer = 'X') {
  let state = Engine.createGame({ startingPlayer });
  for (const index of sequence) state = Engine.playMove(state, index);
  return state;
}

test('une nouvelle partie démarre avec un plateau vide', () => {
  const state = Engine.createGame();
  assert.equal(state.board.length, 9);
  assert.ok(state.board.every((cell) => cell === null));
  assert.equal(state.currentPlayer, 'X');
  assert.equal(state.status, 'playing');
});

test('le premier coup est attribué au joueur qui commence', () => {
  const state = Engine.playMove(Engine.createGame({ startingPlayer: 'O' }), 4);
  assert.equal(state.board[4], 'O');
  assert.equal(state.currentPlayer, 'X');
});

test('une case déjà occupée ne peut pas être rejouée', () => {
  const state = playSequence([0, 1, 0]);
  assert.equal(state.moves.length, 2);
  assert.equal(state.board[0], 'X');
  assert.equal(state.currentPlayer, 'X');
});

test('un index invalide est ignoré', () => {
  const state = Engine.playMove(Engine.createGame(), 12);
  assert.equal(state.moves.length, 0);
});

test('détecte une victoire horizontale de X', () => {
  const state = playSequence([0, 3, 1, 4, 2]);
  assert.equal(state.status, 'won');
  assert.equal(state.winner, 'X');
  assert.deepEqual(state.winningLine, [0, 1, 2]);
});

test('détecte une victoire verticale de O', () => {
  const state = playSequence([0, 1, 3, 2, 6], 'O');
  assert.equal(state.status, 'won');
  assert.equal(state.winner, 'O');
});

test('détecte une victoire diagonale', () => {
  const state = playSequence([0, 1, 4, 2, 8]);
  assert.equal(state.status, 'won');
  assert.deepEqual(state.winningLine, [0, 4, 8]);
});

test('une ligne de cases vides ne constitue pas une victoire', () => {
  assert.equal(Engine.getWinner(Array(9).fill(null)), null);
});

test('détecte un match nul', () => {
  const state = playSequence([0, 1, 2, 4, 3, 5, 7, 6, 8]);
  assert.equal(state.status, 'draw');
  assert.equal(state.winner, null);
});

test('aucun coup ne peut être joué après la fin', () => {
  const state = playSequence([0, 3, 1, 4, 2]);
  const after = Engine.playMove(state, 8);
  assert.equal(after.moves.length, state.moves.length);
  assert.equal(after.board[8], null);
});

test('annule le dernier coup en mode local', () => {
  const state = playSequence([0, 1, 2]);
  const undone = Engine.undoMove(state);
  assert.equal(undone.moves.length, 2);
  assert.equal(undone.board[2], null);
  assert.equal(undone.currentPlayer, 'X');
});

test('annule le tour humain et la réponse IA en mode ordinateur', () => {
  const state = playSequence([4, 0]);
  const undone = Engine.undoMove(state, 'computer', 'X');
  assert.equal(undone.moves.length, 0);
  assert.equal(undone.board[4], null);
  assert.equal(undone.currentPlayer, 'X');
});

test('l’IA intermédiaire saisit une victoire immédiate', () => {
  const state = playSequence([0, 3, 1, 4]);
  assert.equal(Engine.chooseAIMove(state, 'medium'), 2);
});

test('l’IA intermédiaire bloque une victoire immédiate adverse', () => {
  const state = playSequence([0, 3, 1]);
  assert.equal(Engine.chooseAIMove(state, 'medium'), 2);
});

test('l’IA difficile ne laisse pas passer une victoire immédiate', () => {
  const state = playSequence([0, 3, 1, 4]);
  assert.equal(Engine.chooseAIMove(state, 'hard'), 2);
});

test('l’IA ne propose pas de coup lorsque la partie est terminée', () => {
  const state = playSequence([0, 3, 1, 4, 2]);
  assert.equal(Engine.chooseAIMove(state, 'hard'), null);
});
