const params = new URLSearchParams(window.location.search);
const player1Name = params.get("p1") || "Player 1";
const player2Name = params.get("p2") || "Player 2";

const p1Board = document.getElementById("p1-board");
const p2Board = document.getElementById("p2-board");
const turnText = document.getElementById("turn");
const timerText = document.getElementById("timer");
const result = document.getElementById("result");

document.querySelector("#p1 h2").innerText = player1Name;
document.querySelector("#p2 h2").innerText = player2Name;

let currentPlayer = 1;
let time = 30;
let interval;
let gameOver = false;

function shuffle() {
  return [...Array(25).keys()].map(n => n + 1).sort(() => Math.random() - 0.5);
}

function createBoard(board) {
  const nums = shuffle();
  const cells = [];
  const labels = ["B","I","N","G","O"];

  for (let i = 0; i < 5; i++) {
    const l = document.createElement("div");
    l.innerText = labels[i];
    l.className = "label";
    board.appendChild(l);

    for (let j = 0; j < 5; j++) {
      const cell = document.createElement("div");
      cell.innerText = nums[i*5 + j];
      cell.className = "cell";
      cell.dataset.num = cell.innerText;
      board.appendChild(cell);
      cells.push(cell);
    }
  }
  return cells;
}

const p1Cells = createBoard(p1Board);
const p2Cells = createBoard(p2Board);

function cut(num, player) {
  [...p1Cells, ...p2Cells].forEach(c => {
    if (c.dataset.num == num) {
      c.classList.add(player === 1 ? "cut-p1" : "cut-p2");
    }
  });
}

function checkBingo(cells) {
  const lines = [
    [0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14],
    [15,16,17,18,19],[20,21,22,23,24],
    [0,5,10,15,20],[1,6,11,16,21],[2,7,12,17,22],
    [3,8,13,18,23],[4,9,14,19,24],
    [0,6,12,18,24],[4,8,12,16,20]
  ];
  return lines.filter(l =>
    l.every(i =>
      cells[i].classList.contains("cut-p1") ||
      cells[i].classList.contains("cut-p2")
    )
  ).length >= 5;
}

function randomPick(cells, player) {
  const available = cells.filter(
    c => !c.classList.contains("cut-p1") && !c.classList.contains("cut-p2")
  );
  if (available.length) {
    cut(available[Math.floor(Math.random()*available.length)].dataset.num, player);
  }
}

function switchTurn() {
  clearInterval(interval);
  time = 30;
  timerText.innerText = time;

  document.getElementById("p1").classList.remove("player1-active");
  document.getElementById("p2").classList.remove("player2-active");

  currentPlayer = currentPlayer === 1 ? 2 : 1;

  document.getElementById("p1").classList.toggle("hidden");
  document.getElementById("p2").classList.toggle("hidden");

  if (currentPlayer === 1)
    document.getElementById("p1").classList.add("player1-active");
  else
    document.getElementById("p2").classList.add("player2-active");

  turnText.innerText =
    currentPlayer === 1 ? `${player1Name}'s Turn` : `${player2Name}'s Turn`;

  startTimer();
}

function startTimer() {
  interval = setInterval(() => {
    time--;
    timerText.innerText = time;
    if (time === 0) {
      randomPick(currentPlayer === 1 ? p1Cells : p2Cells, currentPlayer);
      switchTurn();
    }
  }, 1000);
}

function attachClick(cells, name) {
  cells.forEach(cell => {
    cell.addEventListener("click", () => {
      if (gameOver) return;
      if ((currentPlayer === 1 && cells !== p1Cells) ||
          (currentPlayer === 2 && cells !== p2Cells)) return;

      cut(cell.dataset.num, currentPlayer);

      if (checkBingo(cells)) {
        result.innerText = `💥 Boom! You Win, ${name}`;
        gameOver = true;
        clearInterval(interval);
      } else {
        switchTurn();
      }
    });
  });
}

attachClick(p1Cells, player1Name);
attachClick(p2Cells, player2Name);

document.getElementById("p1").classList.add("player1-active");
turnText.innerText = `${player1Name}'s Turn`;
startTimer();