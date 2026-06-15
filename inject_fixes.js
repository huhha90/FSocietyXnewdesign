const fs = require('fs');

// --- 1. PATCH GAMES.HTML ---
let gamesHtml = fs.readFileSync('pages/games.html', 'utf-8');

const gamesModals = `
<!-- MEMORY MODAL -->
<div class="game-modal" id="modal-memory">
  <div class="game-modal-box">
    <div class="gm-close" onclick="closeGame('memory')">✕</div>
    <div class="gm-title">🃏 Пам'ять</div>
    <div class="gm-sub">Знайдіть усі пари карт!</div>
    <div style="text-align:center">
      <div id="memory-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:16px auto;max-width:280px;perspective:1000px;">
        <!-- cards -->
      </div>
      <div class="dice-bet" style="justify-content:center;margin-bottom:14px">
        <label>Ставка:</label>
        <input type="number" id="memory-bet-input" value="20" min="20" max="500"/>
        <span style="color:#f0a500">🪙</span>
      </div>
      <div class="dice-result" id="memory-result"></div>
      <button class="btn btn-red btn-full" id="memory-play-btn" onclick="startMemory()">🃏 Почати гру</button>
    </div>
  </div>
</div>

<!-- SNAKE MODAL -->
<div class="game-modal" id="modal-snake">
  <div class="game-modal-box">
    <div class="gm-close" onclick="closeGame('snake')">✕</div>
    <div class="gm-title">🐍 Змійка</div>
    <div class="gm-sub">Збирайте їжу та не врізайтеся! (Управління: стрілки)</div>
    <div style="text-align:center">
      <canvas id="snake-canvas" width="280" height="280" style="background:#111;border:1px solid #333;border-radius:8px;margin:16px auto;display:block;"></canvas>
      <div class="dice-bet" style="justify-content:center;margin-bottom:14px">
        <label>Вхід:</label>
        <input type="number" id="snake-bet-input" value="10" min="10" max="100"/>
        <span style="color:#f0a500">🪙</span>
      </div>
      <div class="dice-result" id="snake-result"></div>
      <button class="btn btn-red btn-full" id="snake-play-btn" onclick="startSnake()">🐍 Почати гру</button>
    </div>
  </div>
</div>
`;

if (!gamesHtml.includes('id="modal-memory"')) {
  gamesHtml = gamesHtml.replace('<!-- MINES MODAL -->', gamesModals + '\n<!-- MINES MODAL -->');
}

const gamesScript = `
// MEMORY
let memoryActive = false;
let memCards = [];
let memFlipped = [];
let memMatched = 0;
let memBet = 0;

function startMemory() {
  memBet = parseInt(document.getElementById('memory-bet-input').value);
  if(isNaN(memBet) || memBet < 20 || memBet > balance) return;
  balance -= memBet;
  updateBalance();
  memoryActive = true;
  memMatched = 0;
  memFlipped = [];
  document.getElementById('memory-play-btn').style.display = 'none';
  document.getElementById('memory-result').textContent = 'Шукайте пари!';
  document.getElementById('memory-result').className = 'dice-result';
  
  const emojis = ['🍎','🍌','🍇','🍉','🍓','🍒','🍍','🥝'];
  const deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
  
  const grid = document.getElementById('memory-grid');
  grid.innerHTML = '';
  deck.forEach((e, i) => {
    const card = document.createElement('div');
    card.style.cssText = 'aspect-ratio:1;background:rgba(255,255,255,0.05);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:24px;transition:0.3s transform;transform-style:preserve-3d;';
    card.dataset.val = e;
    card.dataset.idx = i;
    card.onclick = () => flipMemCard(card);
    grid.appendChild(card);
  });
}

function flipMemCard(card) {
  if(!memoryActive || memFlipped.length >= 2 || card.classList.contains('flipped') || card.classList.contains('matched')) return;
  card.classList.add('flipped');
  card.textContent = card.dataset.val;
  card.style.background = '#fff';
  memFlipped.push(card);
  
  if(memFlipped.length === 2) {
    setTimeout(checkMemMatch, 800);
  }
}

function checkMemMatch() {
  const [c1, c2] = memFlipped;
  if(c1.dataset.val === c2.dataset.val) {
    c1.classList.add('matched'); c2.classList.add('matched');
    c1.style.background = 'rgba(76,175,80,0.3)'; c2.style.background = 'rgba(76,175,80,0.3)';
    memMatched += 2;
    if(memMatched === 16) {
      memoryActive = false;
      const win = memBet * 3;
      balance += win; updateBalance();
      document.getElementById('memory-result').textContent = 'Виграш: ' + win + ' 🪙';
      document.getElementById('memory-result').className = 'dice-result win';
      document.getElementById('memory-play-btn').style.display = 'block';
    }
  } else {
    c1.classList.remove('flipped'); c2.classList.remove('flipped');
    c1.textContent = ''; c2.textContent = '';
    c1.style.background = 'rgba(255,255,255,0.05)'; c2.style.background = 'rgba(255,255,255,0.05)';
  }
  memFlipped = [];
}

// SNAKE
let snakeCtx = null;
let snakeTimer = null;
let sSnake = [];
let sFood = null;
let sDir = 'R';
let sNextDir = 'R';
let sScore = 0;
let sBet = 0;

document.addEventListener('keydown', e => {
  if(!document.getElementById('modal-snake').classList.contains('open')) return;
  if(e.key==='ArrowUp' && sDir!=='D') sNextDir='U';
  if(e.key==='ArrowDown' && sDir!=='U') sNextDir='D';
  if(e.key==='ArrowLeft' && sDir!=='R') sNextDir='L';
  if(e.key==='ArrowRight' && sDir!=='L') sNextDir='R';
});

function startSnake() {
  sBet = parseInt(document.getElementById('snake-bet-input').value);
  if(isNaN(sBet) || sBet < 10 || sBet > balance) return;
  balance -= sBet; updateBalance();
  
  const canvas = document.getElementById('snake-canvas');
  snakeCtx = canvas.getContext('2d');
  
  sSnake = [{x:5,y:5},{x:4,y:5},{x:3,y:5}];
  sDir = 'R'; sNextDir = 'R'; sScore = 0;
  spawnFood();
  
  document.getElementById('snake-play-btn').style.display = 'none';
  document.getElementById('snake-result').textContent = 'Очки: 0';
  document.getElementById('snake-result').className = 'dice-result';
  
  if(snakeTimer) clearInterval(snakeTimer);
  snakeTimer = setInterval(updateSnake, 120);
}

function spawnFood() {
  sFood = { x:Math.floor(Math.random()*14), y:Math.floor(Math.random()*14) };
}

function updateSnake() {
  sDir = sNextDir;
  let head = {x: sSnake[0].x, y: sSnake[0].y};
  if(sDir==='U') head.y--;
  if(sDir==='D') head.y++;
  if(sDir==='L') head.x--;
  if(sDir==='R') head.x++;
  
  if(head.x<0 || head.x>=14 || head.y<0 || head.y>=14 || sSnake.some(s=>s.x===head.x&&s.y===head.y)) {
    endSnake(); return;
  }
  
  sSnake.unshift(head);
  if(head.x===sFood.x && head.y===sFood.y) {
    sScore++;
    document.getElementById('snake-result').textContent = 'Очки: ' + sScore;
    spawnFood();
  } else {
    sSnake.pop();
  }
  drawSnake();
}

function drawSnake() {
  snakeCtx.fillStyle = '#111';
  snakeCtx.fillRect(0,0,280,280);
  
  snakeCtx.fillStyle = '#f0a500';
  snakeCtx.fillRect(sFood.x*20, sFood.y*20, 20, 20);
  
  snakeCtx.fillStyle = '#4caf50';
  sSnake.forEach(s => {
    snakeCtx.fillRect(s.x*20, s.y*20, 20, 20);
  });
}

function endSnake() {
  clearInterval(snakeTimer);
  const win = sScore * Math.floor(sBet * 0.5);
  balance += win; updateBalance();
  document.getElementById('snake-result').textContent = 'Гра закінчена! Виграш: ' + win + ' 🪙';
  document.getElementById('snake-result').className = 'dice-result win';
  document.getElementById('snake-play-btn').style.display = 'block';
}
`;

if (!gamesHtml.includes('function startMemory()')) {
  gamesHtml = gamesHtml.replace('// BLACKJACK LOGIC', gamesScript + '\n// BLACKJACK LOGIC');
  fs.writeFileSync('pages/games.html', gamesHtml);
}

// --- 2. PATCH SUBSCRIPTION.HTML ---
let subHtml = fs.readFileSync('pages/subscription.html', 'utf-8');

// The user wants Premium purchase to deduct coins from balance, 
// simulated by letting them choose "Card / Crypto" but actually subtracting 🪙.
const newSubmitPremium = `
function submitPremium() {
  const btn = document.getElementById('prem-submit-btn');
  const email = document.getElementById('prem-email').value;
  
  // Calculate price in coins. 1$ = 100 coins
  const activeOpt = document.querySelector('.prem-opt.active');
  const priceDollars = parseFloat(activeOpt.dataset.price);
  const costCoins = Math.floor(priceDollars * 100);
  
  if (balance < costCoins) {
    alert('❌ Недостатньо монет на балансі! Потрібно ' + costCoins + ' 🪙');
    return;
  }
  
  btn.innerHTML = '⏳ Обробка...';
  btn.disabled = true;
  
  setTimeout(() => {
    // Deduct coins
    balance -= costCoins;
    document.getElementById('nav-coins').textContent = balance.toLocaleString('uk');
    
    btn.innerHTML = '💳 Оплатити';
    btn.disabled = false;
    document.getElementById('prem-form-view').style.display = 'none';
    document.getElementById('prem-success-email').textContent = email;
    document.getElementById('prem-success').style.display = 'block';
  }, 1500);
}
`;

if (subHtml.includes('function submitPremium() {')) {
  // Replace the old submitPremium logic
  subHtml = subHtml.replace(
    /function submitPremium\(\) \{[\s\S]*?\n\}/,
    newSubmitPremium.trim()
  );
  
  // Also add balance to subscription so it knows what "balance" is (just simulating for the page)
  if(!subHtml.includes('let balance = ')) {
    subHtml = subHtml.replace('<script>', '<script>\nlet balance = 10850;\n');
  }
  
  fs.writeFileSync('pages/subscription.html', subHtml);
}
