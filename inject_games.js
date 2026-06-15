const fs = require('fs');

let content = fs.readFileSync('pages/games.html', 'utf-8');

const modals = `
<!-- MINES MODAL -->
<div class="game-modal" id="modal-mines">
  <div class="game-modal-box">
    <div class="gm-close" onclick="closeGame('mines')">✕</div>
    <div class="gm-title">💣 Міни</div>
    <div class="gm-sub">Знайдіть кристали, але не потрапте на міну!</div>
    <div style="text-align:center">
      <div id="mines-grid" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:16px auto;max-width:250px;">
        <!-- 25 cells -->
      </div>
      <div class="dice-bet" style="justify-content:center;margin-bottom:14px">
        <label>Ставка:</label>
        <input type="number" id="mines-bet-input" value="10" min="10" max="1000"/>
        <span style="color:#f0a500">🪙</span>
      </div>
      <div class="dice-result" id="mines-result"></div>
      <button class="btn btn-red btn-full" id="mines-play-btn" onclick="startMines()">Почати гру</button>
      <button class="btn btn-outline btn-full" id="mines-cashout-btn" onclick="cashoutMines()" style="display:none;margin-top:8px">Забрати виграш</button>
    </div>
  </div>
</div>

<!-- BLACKJACK MODAL -->
<div class="game-modal" id="modal-blackjack">
  <div class="game-modal-box">
    <div class="gm-close" onclick="closeGame('blackjack')">✕</div>
    <div class="gm-title">♠️ Блекджек (21)</div>
    <div class="gm-sub">Дилер зупиняється на 17</div>
    <div style="text-align:center">
      <div style="margin-bottom:10px;font-size:12px;color:#888;">Дилер <span id="bj-dealer-score"></span></div>
      <div id="bj-dealer-cards" style="font-size:32px;min-height:45px;margin-bottom:16px;">🎴 🎴</div>
      
      <div style="margin-bottom:10px;font-size:12px;color:#888;">Ви <span id="bj-player-score"></span></div>
      <div id="bj-player-cards" style="font-size:32px;min-height:45px;margin-bottom:16px;"></div>
      
      <div class="dice-bet" style="justify-content:center;margin-bottom:14px" id="bj-bet-area">
        <label>Ставка:</label>
        <input type="number" id="bj-bet-input" value="50" min="50" max="5000"/>
        <span style="color:#f0a500">🪙</span>
      </div>
      <div class="dice-result" id="bj-result"></div>
      
      <div id="bj-controls" style="display:none;gap:10px;">
        <button class="btn btn-outline" style="flex:1" onclick="bjHit()">Взяти ще</button>
        <button class="btn btn-red" style="flex:1" onclick="bjStand()">Зупинитись</button>
      </div>
      <button class="btn btn-red btn-full" id="bj-play-btn" onclick="startBlackjack()" style="margin-top:8px;">Роздати карти</button>
    </div>
  </div>
</div>
`;

if(!content.includes('id="modal-mines"')) {
  content = content.replace('<footer class="footer">', modals + '\n<footer class="footer">');
}

const scripts = `
// MINES LOGIC
let minesActive = false;
let minesMultiplier = 1;
let minesBet = 0;
let minesCrystals = 0;

function initMinesGrid() {
  const grid = document.getElementById('mines-grid');
  grid.innerHTML = '';
  for(let i=0; i<25; i++) {
    const btn = document.createElement('div');
    btn.style.cssText = 'aspect-ratio:1;background:rgba(255,255,255,0.05);border:1px solid #333;border-radius:6px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:20px;';
    btn.onclick = () => clickMine(i, btn);
    grid.appendChild(btn);
  }
}
initMinesGrid();

function startMines() {
  minesBet = parseInt(document.getElementById('mines-bet-input').value);
  if(isNaN(minesBet) || minesBet < 10 || minesBet > balance) return;
  balance -= minesBet;
  updateBalance();
  minesActive = true;
  minesMultiplier = 1;
  minesCrystals = 0;
  document.getElementById('mines-play-btn').style.display = 'none';
  document.getElementById('mines-cashout-btn').style.display = 'block';
  document.getElementById('mines-result').textContent = 'Гра почалась. Шукайте кристали!';
  document.getElementById('mines-result').className = 'dice-result';
  document.getElementById('mines-cashout-btn').textContent = 'Забрати ' + minesBet + ' 🪙';
  initMinesGrid();
}

function clickMine(index, btn) {
  if(!minesActive || btn.innerHTML !== '') return;
  const isMine = Math.random() < 0.2; // 20% chance of mine
  if(isMine) {
    btn.innerHTML = '💣';
    btn.style.background = 'rgba(204,34,0,0.3)';
    endMines(false);
  } else {
    btn.innerHTML = '💎';
    btn.style.background = 'rgba(76,175,80,0.2)';
    minesMultiplier += 0.2;
    minesCrystals++;
    let currentWin = Math.floor(minesBet * minesMultiplier);
    document.getElementById('mines-cashout-btn').textContent = 'Забрати ' + currentWin + ' 🪙 (x'+minesMultiplier.toFixed(1)+')';
  }
}

function cashoutMines() {
  if(!minesActive) return;
  endMines(true);
}

function endMines(won) {
  minesActive = false;
  document.getElementById('mines-play-btn').style.display = 'block';
  document.getElementById('mines-cashout-btn').style.display = 'none';
  const res = document.getElementById('mines-result');
  if(won) {
    let winAmount = Math.floor(minesBet * minesMultiplier);
    balance += winAmount;
    updateBalance();
    res.textContent = 'Виграш: ' + winAmount + ' 🪙';
    res.className = 'dice-result win';
  } else {
    res.textContent = 'БУМ! Ви натрапили на міну. Програш ' + minesBet + ' 🪙';
    res.className = 'dice-result lose';
  }
}

// BLACKJACK LOGIC
let bjActive = false;
let bjBet = 0;
let bjDeck = [];
let bjPlayer = [];
let bjDealer = [];

function getCard() {
  const cards = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
  return cards[Math.floor(Math.random()*cards.length)];
}
function calcScore(hand) {
  let score = 0; let aces = 0;
  for(let c of hand) {
    if(c==='A') { aces++; score+=11; }
    else if(['J','Q','K'].includes(c)) score+=10;
    else score+=parseInt(c);
  }
  while(score > 21 && aces > 0) { score-=10; aces--; }
  return score;
}
function renderBJ() {
  document.getElementById('bj-player-cards').innerHTML = bjPlayer.map(c=>'<span style="background:#fff;color:#000;padding:2px 6px;border-radius:4px;margin:2px;">'+c+'</span>').join(' ');
  document.getElementById('bj-player-score').textContent = '('+calcScore(bjPlayer)+')';
  
  if(bjActive) {
    document.getElementById('bj-dealer-cards').innerHTML = '<span style="background:#fff;color:#000;padding:2px 6px;border-radius:4px;margin:2px;">'+bjDealer[0]+'</span> 🎴';
    document.getElementById('bj-dealer-score').textContent = '';
  } else {
    document.getElementById('bj-dealer-cards').innerHTML = bjDealer.map(c=>'<span style="background:#fff;color:#000;padding:2px 6px;border-radius:4px;margin:2px;">'+c+'</span>').join(' ');
    document.getElementById('bj-dealer-score').textContent = '('+calcScore(bjDealer)+')';
  }
}

function startBlackjack() {
  bjBet = parseInt(document.getElementById('bj-bet-input').value);
  if(isNaN(bjBet) || bjBet < 50 || bjBet > balance) return;
  balance -= bjBet;
  updateBalance();
  bjActive = true;
  bjPlayer = [getCard(), getCard()];
  bjDealer = [getCard(), getCard()];
  
  document.getElementById('bj-play-btn').style.display = 'none';
  document.getElementById('bj-bet-area').style.display = 'none';
  document.getElementById('bj-controls').style.display = 'flex';
  document.getElementById('bj-result').textContent = '';
  renderBJ();
  if(calcScore(bjPlayer)===21) bjStand();
}

function bjHit() {
  if(!bjActive) return;
  bjPlayer.push(getCard());
  renderBJ();
  if(calcScore(bjPlayer)>21) endBJ('lose', 'Перебір! Ви програли.');
}

function bjStand() {
  if(!bjActive) return;
  bjActive = false;
  renderBJ(); // reveal dealer
  let pScore = calcScore(bjPlayer);
  let dScore = calcScore(bjDealer);
  
  const drawDealer = () => {
    if(dScore < 17) {
      setTimeout(()=>{
        bjDealer.push(getCard());
        dScore = calcScore(bjDealer);
        renderBJ();
        drawDealer();
      }, 500);
    } else {
      if(dScore > 21 || pScore > dScore) {
        endBJ('win', 'Ви виграли!');
      } else if(pScore === dScore) {
        endBJ('draw', 'Нічия!');
      } else {
        endBJ('lose', 'Дилер виграв!');
      }
    }
  };
  drawDealer();
}

function endBJ(res, msg) {
  bjActive = false;
  document.getElementById('bj-controls').style.display = 'none';
  document.getElementById('bj-play-btn').style.display = 'block';
  document.getElementById('bj-bet-area').style.display = 'flex';
  
  const rb = document.getElementById('bj-result');
  rb.textContent = msg;
  if(res==='win') {
    balance += bjBet*2; rb.className='dice-result win';
  } else if(res==='draw') {
    balance += bjBet; rb.className='dice-result';
  } else {
    rb.className='dice-result lose';
  }
  updateBalance();
}
`;

if(!content.includes('startMines()')) {
  content = content.replace('</script>', scripts + '\n</script>');
  fs.writeFileSync('pages/games.html', content);
}
