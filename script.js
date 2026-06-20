const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const modeSelect = document.getElementById('modeSelect');
const firstSelect = document.getElementById('firstSelect');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');

let board = Array(9).fill('');
let currentPlayer = 'X';
let running = false;
let vsComputer = false;
const humanPlayer = 'X';
const computerPlayer = 'O';

const WIN_COMBINATIONS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function createBoard(){
  boardEl.innerHTML = '';
  for(let i=0;i<9;i++){
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i;
    cell.addEventListener('click', handleCellClick);
    cell.textContent = board[i];
    boardEl.appendChild(cell);
  }
}

function startGame(){
  vsComputer = modeSelect.value === 'pvc';
  board.fill('');
  currentPlayer = firstSelect.value;
  running = true;
  statusEl.textContent = `${currentPlayer}'s turn`;
  createBoard();
  if(vsComputer && currentPlayer === computerPlayer){
    setTimeout(aiMove, 250);
  }
}

function resetGame(){
  board.fill('');
  running = false;
  currentPlayer = 'X';
  statusEl.textContent = 'Click Start to play.';
  createBoard();
}

function handleCellClick(e){
  if(!running) return;
  const idx = Number(e.currentTarget.dataset.index);
  if(board[idx] !== '') return;
  if(vsComputer && currentPlayer === computerPlayer) return; // block clicks when computer's turn

  board[idx] = currentPlayer;
  renderBoard();

  if(checkWin(currentPlayer)){
    running = false;
    statusEl.textContent = `${currentPlayer} wins!`;
    return;
  }
  if(checkDraw()){
    running = false;
    statusEl.textContent = `It's a draw.`;
    return;
  }
  switchPlayer();
  if(vsComputer && currentPlayer === computerPlayer){
    setTimeout(aiMove, 250);
  }
}

function renderBoard(){
  for(let i=0;i<9;i++){
    const cell = boardEl.querySelector(`.cell[data-index='${i}']`);
    if(cell) cell.textContent = board[i];
  }
}

function switchPlayer(){
  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  statusEl.textContent = `${currentPlayer}'s turn`;
}

function checkWin(player){
  return WIN_COMBINATIONS.some(combo => combo.every(i => board[i] === player));
}

function checkDraw(){
  return board.every(cell => cell !== '');
}

function aiMove(){
  if(!running) return;
  // minimax to choose best move
  const best = minimax(board.slice(), computerPlayer);
  board[best.index] = computerPlayer;
  renderBoard();

  if(checkWin(computerPlayer)){
    running = false;
    statusEl.textContent = `${computerPlayer} wins!`;
    return;
  }
  if(checkDraw()){
    running = false;
    statusEl.textContent = `It's a draw.`;
    return;
  }
  switchPlayer();
}

function minimax(newBoard, player){
  const avail = newBoard.map((v,i)=> v === '' ? i : null).filter(i => i !== null);

  if(checkWinOnBoard(newBoard, humanPlayer)){
    return {score: -10};
  } else if(checkWinOnBoard(newBoard, computerPlayer)){
    return {score: 10};
  } else if(avail.length === 0){
    return {score: 0};
  }

  const moves = [];
  for(const i of avail){
    const move = {};
    move.index = i;
    newBoard[i] = player;

    const result = minimax(newBoard, player === computerPlayer ? humanPlayer : computerPlayer);
    move.score = result.score;

    newBoard[i] = '';
    moves.push(move);
  }

  let bestMove;
  if(player === computerPlayer){
    let bestScore = -Infinity;
    for(const m of moves){ if(m.score > bestScore){ bestScore = m.score; bestMove = m; } }
  } else {
    let bestScore = Infinity;
    for(const m of moves){ if(m.score < bestScore){ bestScore = m.score; bestMove = m; } }
  }
  return bestMove;
}

function checkWinOnBoard(b, player){
  return WIN_COMBINATIONS.some(combo => combo.every(i => b[i] === player));
}

startBtn.addEventListener('click', ()=>{
  startGame();
  // mark plan step completed and next in-progress if available (optional)
});
resetBtn.addEventListener('click', resetGame);

// initialize UI
createBoard();
