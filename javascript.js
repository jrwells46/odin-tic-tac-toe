const gameboard = (() => {
  const cells = [
    [null, null, null],
    [null, null, null],
    [null, null, null]
  ];

  const getRow1 = () => cells[0];
  const getRow2 = () => cells[1];
  const getRow3 = () => cells[2];

  const getColumn1 = () => cells.map(row => row[0]);
  const getColumn2 = () => cells.map(row => row[1]);
  const getColumn3 = () => cells.map(row => row[2]);

  const getDiagonal1 = () => [cells[0][0], cells[1][1], cells[2][2]];
  const getDiagonal2 = () => [cells[0][2], cells[1][1], cells[2][0]];

  function checkTrackForWinner(cell1, cell2, cell3) {
    if (cell1 && (cell1 === cell2 && cell1 === cell3)) {
      return cell1;
    }
  }

  function checkForWinner() {
    const tracks = [
      getRow1(), getRow2(), getRow3(), getColumn1(), getColumn2(), getColumn3(), getDiagonal1(), getDiagonal2()
    ];

    for (const track of tracks) {
      const winner = checkTrackForWinner(...track);
      if (winner) {
        return winner;
      }
    }

    if (!cells.flat().some(cell => cell === null)) {
      return 'TIE';
    }
  }

  function setCell(mark, row, column) {
    if (cells[row][column]) {
      throw Error('This cell has already been set.');
    }

    cells[row][column] = mark;
  }

  function getCells() {
    return cells.flat();
  }

  return { checkForWinner, setCell, getCells };
})();

function createPlayer(name) {
  let assignedName = name;
  let assignedMark = null;

  function getName() {
    return assignedName;
  }

  function assignName(name) {
    assignedName = name;
  }

  function getMark() {
    return assignedMark;
  }

  function assignMark(mark) {
    assignedMark = mark;
  }

  return { getName, assignName, getMark, assignMark };
}

function createGame(player1, player2) {
  let activePlayer;
  let winner;

  function assignMarks() {
    player1.assignMark(Math.random() < 0.5 ? 'X' : 'O');
    player2.assignMark(player1.getMark() === 'O' ? 'X' : 'O');
  }

  function chooseFirstPlayer() {
    activePlayer = Math.random() < 0.5 ? player1 : player2;
  }

  function getPlayerByAssignedMark(mark) {
    return [player1, player2].find(player => player.assignMark === mark); 
  }

  function attemptToFillCell(row, column) {
    gameboard.setCell(activePlayer.getMark(), row, column);

    winner = gameboard.checkForWinner();

    if (!winner) {
      activePlayer = activePlayer === player1 ? player2 : player1;
    }
  }

  function fillCell(row, column) {
    try {
      attemptToFillCell(row, column);
    } catch (error) {
      console.log(error.message);
    }
  }

  function getActivePlayer() {
    return activePlayer;
  }

  function checkForWinner() {
    return winner;
  }

  assignMarks();
  chooseFirstPlayer();

  return { fillCell, getActivePlayer, checkForWinner };
}

const player1 = createPlayer('Player 1');
const player2 = createPlayer('Player 2');
let game;

const header = document.querySelector('.header');
header.addEventListener('click', (e) => {
  if (e.target.matches('.header button')) {
    const form = document.createElement('form');
    form.id = e.target.id;

    const input = document.createElement('input');
    input.type = 'text';
    input.name = 'player_name';
    input.classList = 'header-button';
    input.required = true;
    input.value = form.id === 'player1' ? player1.getName() : player2.getName();

    const buttonWidth = e.target.getBoundingClientRect().width;
    input.style.width = `${buttonWidth}px`;
    form.appendChild(input);
    e.target.replaceWith(form);
    input.focus();
  }
});

header.addEventListener('submit', (e) => {
  if (e.target.matches('.header form')) {
    e.preventDefault()
    const formData = Object.fromEntries(new FormData(e.target));

    const player = e.target.id === 'player1' ? player1 : player2;
    player.assignName(formData.player_name);

    const button = document.createElement('button');
    button.id = e.target.id;
    button.classList = 'header-button';
    button.textContent = player.getName();
    e.target.replaceWith(button);
  }
});

const tiles = document.querySelectorAll('.tile');

const mainContent = document.querySelector('.main-content');
mainContent.addEventListener('click', (e) => {
  if (e.target.matches('.tile button')) {
    e.target.remove();
    game = createGame(player1, player2);
    const player1Mark = document.querySelector('.player1-info > div:first-child');
    const player2Mark = document.querySelector('.player2-info > div:first-child');
    player1Mark.textContent = `playing as ${player1.getMark()}`;
    player2Mark.textContent = `playing as ${player2.getMark()}`;

    setTurnIndicator();

    tiles.forEach(tile => tile.classList.add('available'));
  }

  if (e.target.matches('.tile.available')) {
    game.fillCell(
      parseInt(e.target.dataset.row),
      parseInt(e.target.dataset.column),
    );

    updateGameboard();
    setTurnIndicator();
    checkForWinner();
  }
});

function updateGameboard() {
  gameboard.getCells().forEach((cell, index) => {
    if (cell) {
      console.log(cell);
      tiles[index].classList.remove('available');
      tiles[index].textContent = cell;
    }
  });
}

function setTurnIndicator() {
  const player1Turn = document.querySelector('.player1-info > div:last-child');
  const player2Turn = document.querySelector('.player2-info > div:last-child');

  if (game.getActivePlayer() === player1) {
    player1Turn.textContent = 'your turn!';
    player2Turn.textContent = '';
  } else {
    player2Turn.textContent = 'your turn!';
    player1Turn.textContent = '';
  }
}

function checkForWinner() {
  const winner = game.checkForWinner();

  if (winner) {
    tiles.forEach(tile => tile.classList.remove('available'));
 
    const player1Turn = document.querySelector('.player1-info > div:last-child');
    const player2Turn = document.querySelector('.player2-info > div:last-child');

    if (winner === player1.getMark()) {
      player1Turn.textContent = 'WINNER!';
      player2Turn.textContent = '';
    } else if (winner === player2.getMark()) {
      player2Turn.textContent = 'WINNER!';
      player1Turn.textContent = '';
    } else {
      player1Turn.textContent = 'TIE!';
      player2Turn.textContent = 'TIE';
    }
  }
}