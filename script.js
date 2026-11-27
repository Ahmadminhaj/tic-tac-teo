// Screens & Inputs
const setupScreen = document.getElementById("setup-screen");
const gameScreen = document.getElementById("game-screen");
const modePvpBtn = document.getElementById("mode-pvp");
const modeAiBtn = document.getElementById("mode-ai");
const playerXInput = document.getElementById("player-x-name");
const playerOInput = document.getElementById("player-o-name");
const playerOGroup = document.getElementById("player-o-group");
const startBtn = document.getElementById("start-btn");

// Game Elements
const cells = document.querySelectorAll(".cell");
const statusEl = document.getElementById("status");
const labelXEl = document.getElementById("label-x");
const labelOEl = document.getElementById("label-o");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");
const restartBtn = document.getElementById("restart-btn");
const backBtn = document.getElementById("back-btn");

// Result Popup Modal Elements
const winnerModal = document.getElementById("winner-modal");
const modalBox = winnerModal.querySelector(".modal-box");
const trophyEl = winnerModal.querySelector(".trophy");
const winnerTextEl = document.getElementById("winner-text");
const winnerSubtextEl = document.getElementById("winner-subtext");
const popupRestartBtn = document.getElementById("popup-restart-btn");
const popupExitBtn = document.getElementById("popup-exit-btn");

// Stats Modal Elements
const openStatsBtn = document.getElementById("open-stats-btn");
const statsModal = document.getElementById("stats-modal");
const closeStatsBtn = document.getElementById("close-stats-btn");
const resetStatsBtn = document.getElementById("reset-stats-btn");
const statTotalEl = document.getElementById("stat-total");
const statWinsEl = document.getElementById("stat-wins");
const statLossesEl = document.getElementById("stat-losses");
const statDrawsEl = document.getElementById("stat-draws");
const statRateEl = document.getElementById("stat-rate");

const WIN_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

let isVsComputer = false;
let names = { X: "Player X", O: "Player O" };
let scores = { X: 0, O: 0, draw: 0 };
let boardState = Array(9).fill("");
let currentPlayer = "X";
let gameActive = false;

// Load Permanent Stats from localStorage
let careerStats = JSON.parse(localStorage.getItem("ttt_career_stats")) || {
  played: 0,
  wins: 0,
  losses: 0,
  draws: 0
};

function saveCareerStats() {
  localStorage.setItem("ttt_career_stats", JSON.stringify(careerStats));
}

function renderCareerStats() {
  statTotalEl.textContent = careerStats.played;
  statWinsEl.textContent = careerStats.wins;
  statLossesEl.textContent = careerStats.losses;
  statDrawsEl.textContent = careerStats.draws;

  const rate = careerStats.played > 0
    ? Math.round((careerStats.wins / careerStats.played) * 100)
    : 0;
  statRateEl.textContent = `${rate}%`;
}

// Open / Close Stats Modal
openStatsBtn.addEventListener("click", () => {
  renderCareerStats();
  statsModal.classList.remove("hidden");
});

closeStatsBtn.addEventListener("click", () => {
  statsModal.classList.add("hidden");
});

resetStatsBtn.addEventListener("click", () => {
  careerStats = { played: 0, wins: 0, losses: 0, draws: 0 };
  saveCareerStats();
  renderCareerStats();
});

function openResultModal({ type, icon, title, subtext }) {
  modalBox.classList.remove("result-win", "result-loss", "result-draw");
  if (type) modalBox.classList.add(type);
  trophyEl.textContent = icon;
  winnerTextEl.textContent = title;
  winnerSubtextEl.textContent = subtext;
  winnerModal.classList.remove("hidden");
}

function closeResultModal() {
  winnerModal.classList.add("hidden");
}

// Mode Selection
modePvpBtn.addEventListener("click", () => {
  isVsComputer = false;
  modePvpBtn.classList.add("active");
  modeAiBtn.classList.remove("active");
  playerOGroup.classList.remove("hidden");
});

modeAiBtn.addEventListener("click", () => {
  isVsComputer = true;
  modeAiBtn.classList.add("active");
  modePvpBtn.classList.remove("active");
  playerOGroup.classList.add("hidden");
});

// Start Game
startBtn.addEventListener("click", () => {
  names.X = playerXInput.value.trim() || "Player X";
  names.O = isVsComputer ? "Computer" : (playerOInput.value.trim() || "Player O");

  labelXEl.textContent = names.X;
  labelOEl.textContent = names.O;
  scores = { X: 0, O: 0, draw: 0 };
  updateScoreboard();

  closeResultModal();
  setupScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  restartRound();
});

// Exit to Setup Screen
function exitToSetup() {
  closeResultModal();
  gameScreen.classList.add("hidden");
  setupScreen.classList.remove("hidden");
  gameActive = false;
}

backBtn.addEventListener("click", exitToSetup);
popupExitBtn.addEventListener("click", exitToSetup);

function updateScoreboard() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreDrawEl.textContent = scores.draw;
}

function makeMove(index, player) {
  boardState[index] = player;
  cells[index].textContent = player;
  cells[index].classList.add(player.toLowerCase());
}

function checkResult() {
  for (const combo of WIN_COMBINATIONS) {
    const [a, b, c] = combo;
    if (
      boardState[a] &&
      boardState[a] === boardState[b] &&
      boardState[a] === boardState[c]
    ) {
      gameActive = false;
      combo.forEach((idx) => cells[idx].classList.add("win"));

      const winnerSymbol = boardState[a];
      const winnerName = names[winnerSymbol];
      statusEl.textContent = `${winnerName} Wins!`;
      scores[winnerSymbol] += 1;
      updateScoreboard();

      // Update Career Stats (Player X = You)
      careerStats.played += 1;
      if (winnerSymbol === "X") {
        careerStats.wins += 1;
      } else {
        careerStats.losses += 1;
      }
      saveCareerStats();

      const isPlayerLoss = isVsComputer && winnerSymbol === "O";

      setTimeout(() => {
        if (isPlayerLoss) {
          openResultModal({
            type: "result-loss",
            icon: "😔",
            title: "You Lost!",
            subtext: `${winnerName} (${winnerSymbol}) ഈ റൗണ്ട് വിജയിച്ചു. വീണ്ടും ശ്രമിക്കാം!`
          });
        } else {
          openResultModal({
            type: "result-win",
            icon: "🏆",
            title: `${winnerName} Wins!`,
            subtext: `ചിഹ്നം (${winnerSymbol}) ഉപയോഗിച്ച് ${winnerName} വിജയിച്ചു.`
          });
        }
      }, 250);

      return true;
    }
  }

  if (!boardState.includes("")) {
    gameActive = false;
    statusEl.textContent = "It's a Draw!";
    scores.draw += 1;
    updateScoreboard();

    // Update Career Stats for Draw
    careerStats.played += 1;
    careerStats.draws += 1;
    saveCareerStats();

    setTimeout(() => {
      openResultModal({
        type: "result-draw",
        icon: "🤝",
        title: "Match Draw!",
        subtext: "കളി സമനിലയിൽ (Draw) അവസാനിച്ചിരിക്കുന്നു."
      });
    }, 250);

    return true;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusEl.textContent = `${names[currentPlayer]}'s Turn (${currentPlayer})`;
  return false;
}

// Smart AI Move
function computerMove() {
  if (!gameActive) return;

  const findBestSpot = (symbol) => {
    for (const [a, b, c] of WIN_COMBINATIONS) {
      const line = [boardState[a], boardState[b], boardState[c]];
      if (line.filter((v) => v === symbol).length === 2 && line.includes("")) {
        return [a, b, c][line.indexOf("")];
      }
    }
    return null;
  };

  let move = findBestSpot("O");
  if (move === null) move = findBestSpot("X");
  if (move === null && boardState[4] === "") move = 4;
  if (move === null) {
    const empty = boardState
      .map((val, idx) => (val === "" ? idx : null))
      .filter((val) => val !== null);
    move = empty[Math.floor(Math.random() * empty.length)];
  }

  makeMove(move, "O");
  checkResult();
}

function handleCellClick(e) {
  const index = Number(e.target.dataset.index);
  if (!gameActive || boardState[index] !== "") return;
  if (isVsComputer && currentPlayer === "O") return;

  makeMove(index, currentPlayer);
  const ended = checkResult();

  if (!ended && isVsComputer && currentPlayer === "O") {
    setTimeout(computerMove, 350);
  }
}

function restartRound() {
  closeResultModal();
  boardState = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;
  statusEl.textContent = `${names.X}'s Turn (X)`;

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.className = "cell";
  });
}

cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
restartBtn.addEventListener("click", restartRound);
popupRestartBtn.addEventListener("click", restartRound);