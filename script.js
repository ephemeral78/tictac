// Player Factory Function
const Player = (name, marker) => {
    return { name, marker };
};

// Gameboard Module
const Gameboard = (() => {
    let board = Array(9).fill('');

    const getBoard = () => board;

    const makeMove = (index, marker) => {
        if (board[index] === '') {
            board[index] = marker;
            return true;
        }
        return false;
    };

    const reset = () => {
        board = Array(9).fill('');
    };

    return { getBoard, makeMove, reset };
})();

// Game Controller Module
const GameController = (() => {
    let players = [];
    let currentPlayerIndex = 0;
    let gameOver = false;

    const start = (player1Name, player2Name) => {
        players = [
            Player(player1Name, 'X'),
            Player(player2Name, 'O')
        ];
        currentPlayerIndex = 0;
        gameOver = false;
        Gameboard.reset();
    };

    const getCurrentPlayer = () => players[currentPlayerIndex];

    const switchPlayer = () => {
        currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
    };

    const checkWin = () => {
        const board = Gameboard.getBoard();
        const winConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6] // Diagonals
        ];

        return winConditions.some(condition => {
            return condition.every(index => {
                return board[index] === getCurrentPlayer().marker;
            });
        });
    };

    const checkTie = () => {
        return Gameboard.getBoard().every(cell => cell !== '');
    };

    const playRound = (index) => {
        if (gameOver || !Gameboard.makeMove(index, getCurrentPlayer().marker)) {
            return false;
        }

        if (checkWin()) {
            gameOver = true;
            return 'win';
        }

        if (checkTie()) {
            gameOver = true;
            return 'tie';
        }

        switchPlayer();
        return 'continue';
    };

    const isGameOver = () => gameOver;

    return { start, getCurrentPlayer, playRound, isGameOver };
})();

// Display Controller Module
const DisplayController = (() => {
    const gameSetupDiv = document.getElementById('gameSetup');
    const gameBoardDiv = document.getElementById('gameBoard');
    const statusDiv = document.getElementById('status');
    const cells = document.querySelectorAll('.cell');
    const startButton = document.getElementById('startGame');
    const restartButton = document.getElementById('restartGame');
    const player1Input = document.getElementById('player1');
    const player2Input = document.getElementById('player2');

    const updateBoard = () => {
        const board = Gameboard.getBoard();
        cells.forEach((cell, index) => {
            cell.textContent = board[index];
        });
    };

    const updateStatus = () => {
        const currentPlayer = GameController.getCurrentPlayer();
        statusDiv.textContent = `${currentPlayer.name}'s turn (${currentPlayer.marker})`;
    };

    const handleCellClick = (e) => {
        const index = e.target.dataset.index;
        const result = GameController.playRound(parseInt(index));

        if (result === 'win') {
            statusDiv.textContent = `${GameController.getCurrentPlayer().name} wins!`;
        } else if (result === 'tie') {
            statusDiv.textContent = "It's a tie!";
        } else if (result === 'continue') {
            updateStatus();
        }

        updateBoard();
    };

    const startGame = () => {
        const player1Name = player1Input.value.trim() || 'Player 1';
        const player2Name = player2Input.value.trim() || 'Player 2';

        GameController.start(player1Name, player2Name);
        gameSetupDiv.style.display = 'none';
        gameBoardDiv.style.display = 'block';
        updateStatus();
        updateBoard();
    };

    const init = () => {
        cells.forEach(cell => {
            cell.addEventListener('click', handleCellClick);
        });

        startButton.addEventListener('click', startGame);
        restartButton.addEventListener('click', () => {
            gameSetupDiv.style.display = 'block';
            gameBoardDiv.style.display = 'none';
            player1Input.value = '';
            player2Input.value = '';
        });
    };

    return { init };
})();

// Initialize the game
DisplayController.init();