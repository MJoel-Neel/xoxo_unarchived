/* Moteur indépendant de l'interface : règles, historique des coups et IA. */
(function (root, factory) {
  const engine = factory();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  if (root) root.XOXOEngine = engine;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const WINNING_LINES = Object.freeze([
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ]);

  const SYMBOLS = Object.freeze(['X', 'O']);
  const otherPlayer = (player) => player === 'X' ? 'O' : 'X';

  function getWinner(board) {
    for (const line of WINNING_LINES) {
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { player: board[a], line: [...line] };
      }
    }
    return null;
  }

  function getStatus(board) {
    if (getWinner(board)) return 'won';
    return board.every(Boolean) ? 'draw' : 'playing';
  }

  function createGame(options = {}) {
    const startingPlayer = SYMBOLS.includes(options.startingPlayer)
      ? options.startingPlayer : 'X';
    return {
      board: Array(9).fill(null),
      currentPlayer: startingPlayer,
      startingPlayer,
      status: 'playing',
      winner: null,
      winningLine: null,
      moves: [],
    };
  }

  function playMove(state, index) {
    if (!state || state.status !== 'playing') return { ...state, board: [...state.board], moves: [...state.moves] };
    if (!Number.isInteger(index) || index < 0 || index > 8 || state.board[index] !== null) {
      return { ...state, board: [...state.board], moves: [...state.moves] };
    }

    const board = [...state.board];
    const player = state.currentPlayer;
    board[index] = player;
    const moves = [...state.moves, { index, player }];
    const winner = getWinner(board);
    const status = winner ? 'won' : board.every(Boolean) ? 'draw' : 'playing';

    return {
      ...state,
      board,
      moves,
      status,
      winner: winner ? winner.player : null,
      winningLine: winner ? winner.line : null,
      currentPlayer: status === 'playing' ? otherPlayer(player) : player,
    };
  }

  function undoMove(state, mode = 'local', humanPlayer = 'X') {
    if (!state || state.moves.length === 0) return state;
    const moves = [...state.moves];
    const lastMove = moves.pop();

    // Si le dernier coup est celui de l'IA, on retire aussi le coup humain précédent.
    if (mode === 'computer' && lastMove.player !== humanPlayer && moves.length) {
      moves.pop();
    }

    let restored = createGame({ startingPlayer: state.startingPlayer });
    for (const move of moves) restored = playMove(restored, move.index);
    return restored;
  }

  function availableMoves(board) {
    return board.reduce((moves, cell, index) => {
      if (cell === null) moves.push(index);
      return moves;
    }, []);
  }

  function minimax(board, player, maximizingPlayer, depth) {
    const result = getWinner(board);
    if (result) return result.player === maximizingPlayer ? 10 - depth : depth - 10;
    const moves = availableMoves(board);
    if (!moves.length) return 0;

    if (player === maximizingPlayer) {
      let best = -Infinity;
      for (const index of moves) {
        board[index] = player;
        best = Math.max(best, minimax(board, otherPlayer(player), maximizingPlayer, depth + 1));
        board[index] = null;
      }
      return best;
    }

    let best = Infinity;
    for (const index of moves) {
      board[index] = player;
      best = Math.min(best, minimax(board, otherPlayer(player), maximizingPlayer, depth + 1));
      board[index] = null;
    }
    return best;
  }

  function chooseAIMove(state, difficulty = 'hard', random = Math.random) {
    const moves = availableMoves(state.board);
    if (state.status !== 'playing' || moves.length === 0) return null;

    if (difficulty === 'easy') {
      return moves[Math.floor(random() * moves.length)];
    }

    if (difficulty === 'medium') {
      for (const index of moves) {
        const board = [...state.board];
        board[index] = state.currentPlayer;
        if (getWinner(board)) return index;
      }
      const opponent = otherPlayer(state.currentPlayer);
      for (const index of moves) {
        const board = [...state.board];
        board[index] = opponent;
        if (getWinner(board)) return index;
      }
      return moves[Math.floor(random() * moves.length)];
    }

    let bestScore = -Infinity;
    let bestMoves = [];
    const board = [...state.board];
    for (const index of moves) {
      board[index] = state.currentPlayer;
      const score = minimax(board, otherPlayer(state.currentPlayer), state.currentPlayer, 0);
      board[index] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMoves = [index];
      } else if (score === bestScore) {
        bestMoves.push(index);
      }
    }
    return bestMoves[Math.floor(random() * bestMoves.length)];
  }

  return Object.freeze({
    WINNING_LINES,
    SYMBOLS,
    createGame,
    getWinner,
    getStatus,
    playMove,
    undoMove,
    availableMoves,
    chooseAIMove,
  });
});
