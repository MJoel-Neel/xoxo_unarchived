(() => {
    'use strict';

    const GAME_CONFIG = Object.freeze({
        symbols: Object.freeze({
            X: 'X',
            O: 'O',
        }),
        // Le joueur O commence, comme dans la version originale.
        startingPlayer: 'O',
        messages: Object.freeze({
            X_TURN: 'Au Joueur ❌ de jouer ✌️',
            O_TURN: 'Au Joueur ⭕ de jouer ✌️',
            X_WINS: 'Le Joueur ❌ gagne',
            O_WINS: 'Le Joueur ⭕ gagne',
            DRAW: 'Match nul 🤝',
        }),
        colors: Object.freeze({
            X: 'darkblue',
            O: 'orangered',
        }),
        winningCombinations: Object.freeze([
            [0, 1, 2],
            [3, 4, 5],
            [6, 7, 8],
            [0, 3, 6],
            [1, 4, 7],
            [2, 5, 8],
            [0, 4, 8],
            [2, 4, 6],
        ]),
    });

    const gameBody = document.getElementById('game-body');
    const resetButton = document.getElementById('reset');
    const playerStatus = document.querySelector('.joueur');

    if (!gameBody || !resetButton || !playerStatus) {
        console.error(
            'XOXO : initialisation impossible. Vérifiez la présence de #game-body, #reset et .joueur dans index.html.'
        );
        return;
    }

    const cells = Array.from(gameBody.querySelectorAll('td'));

    if (cells.length !== 9) {
        console.error(
            `XOXO : le jeu nécessite exactement 9 cases ; ${cells.length} trouvée(s).`
        );
        return;
    }

    const gameState = {
        board: Array(9).fill(''),
        currentPlayer: GAME_CONFIG.startingPlayer,
        status: 'playing', // playing | won | draw
        winner: null,
    };

    function getTurnMessage(player) {
        return player === GAME_CONFIG.symbols.X
            ? GAME_CONFIG.messages.X_TURN
            : GAME_CONFIG.messages.O_TURN;
    }

    function getWinnerMessage(player) {
        return player === GAME_CONFIG.symbols.X
            ? GAME_CONFIG.messages.X_WINS
            : GAME_CONFIG.messages.O_WINS;
    }

    function findWinningCombination() {
        for (const combination of GAME_CONFIG.winningCombinations) {
            const [first, second, third] = combination;
            const symbol = gameState.board[first];

            // Une combinaison de cases vides ne constitue pas une victoire.
            if (
                symbol !== '' &&
                symbol === gameState.board[second] &&
                symbol === gameState.board[third]
            ) {
                return combination;
            }
        }

        return null;
    }

    function isDraw() {
        return (
            gameState.status === 'playing' &&
            gameState.board.every((cell) => cell !== '')
        );
    }

    function renderGame() {
        cells.forEach((cell, index) => {
            const symbol = gameState.board[index];

            cell.textContent = symbol;
            cell.style.color = symbol ? GAME_CONFIG.colors[symbol] : '';
            cell.setAttribute(
                'aria-label',
                symbol
                    ? `Case ${index + 1} : ${symbol}`
                    : `Case ${index + 1} : vide`
            );
        });

        if (gameState.status === 'won') {
            playerStatus.textContent = getWinnerMessage(gameState.winner);
        } else if (gameState.status === 'draw') {
            playerStatus.textContent = GAME_CONFIG.messages.DRAW;
        } else {
            playerStatus.textContent = getTurnMessage(gameState.currentPlayer);
        }
    }

    function handleCellClick(event) {
        // Bloque tout nouveau coup après une victoire ou un match nul.
        if (gameState.status !== 'playing') {
            return;
        }

        const cell = event.currentTarget;
        const cellIndex = cells.indexOf(cell);

        if (cellIndex === -1 || gameState.board[cellIndex] !== '') {
            return;
        }

        gameState.board[cellIndex] = gameState.currentPlayer;

        const winningCombination = findWinningCombination();

        if (winningCombination) {
            gameState.status = 'won';
            gameState.winner = gameState.currentPlayer;
            renderGame();
            return;
        }

        if (isDraw()) {
            gameState.status = 'draw';
            renderGame();
            return;
        }

        gameState.currentPlayer =
            gameState.currentPlayer === GAME_CONFIG.symbols.X
                ? GAME_CONFIG.symbols.O
                : GAME_CONFIG.symbols.X;

        renderGame();
    }

    function resetGame() {
        gameState.board = Array(9).fill('');
        gameState.currentPlayer = GAME_CONFIG.startingPlayer;
        gameState.status = 'playing';
        gameState.winner = null;

        renderGame();
    }

    cells.forEach((cell) => {
        cell.addEventListener('click', handleCellClick);
    });

    resetButton.addEventListener('click', resetGame);

    // Affiche le joueur qui commence dès le chargement du script.
    renderGame();
})();