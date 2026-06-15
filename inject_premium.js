const fs = require('fs');

let content = fs.readFileSync('pages/subscription.html', 'utf-8');

// Replace button to open modal
content = content.replace(
  '<button class="btn btn-red btn-full btn-lg">🔄 Продовжити підписку</button>',
  '<button class="btn btn-red btn-full btn-lg" onclick="openPremiumModal()">💎 Купити / Продовжити Premium</button>'
);

const modalHTML = `
<!-- PREMIUM MODAL -->
<style>
.premium-modal {
  display:none; position:fixed; inset:0;
  background:rgba(0,0,0,0.85); z-index:2000;
  align-items:center; justify-content:center;
  backdrop-filter:blur(6px);
}
.premium-modal.open { display:flex; }
.premium-box {
  background:var(--bg-card); border:1px solid var(--border-color);
  border-radius:16px; padding:32px; width:100%; max-width:480px;
  animation:fadeInUp 0.3s ease; color:var(--text-primary);
  max-height: 90vh; overflow-y:auto;
}
.prem-title { font-size:22px; font-weight:900; margin-bottom:8px; display:flex; align-items:center; gap:8px; }
.prem-sub { font-size:12px; color:var(--text-secondary); margin-bottom:20px; line-height:1.5; }

.prem-grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin-bottom:20px; }
.prem-opt {
  padding:12px; border-radius:10px; background:rgba(255,255,255,0.03);
  border:1px solid var(--border-color); text-align:center; cursor:pointer;
  transition:0.2s;
}
.prem-opt:hover { background:rgba(255,255,255,0.06); }
.prem-opt.active { background:rgba(0,188,212,0.1); border-color:#00bcd4; box-shadow:0 0 10px rgba(0,188,212,0.2); }
.prem-opt-days { font-size:18px; font-weight:900; margin-bottom:4px; }
.prem-opt-price { font-size:11px; color:var(--accent-gold); font-weight:700; }

.prem-pay-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:20px; }
.prem-pay-btn {
  padding:12px; border-radius:10px; background:rgba(255,255,255,0.03);
  border:1px solid var(--border-color); text-align:center; cursor:pointer;
  transition:0.2s; font-size:13px; font-weight:700; display:flex; flex-direction:column; align-items:center; gap:6px;
}
.prem-pay-btn:hover { background:rgba(255,255,255,0.06); }
.prem-pay-btn.active { border-color:var(--accent-color); background:var(--accent-glow); }
.prem-pay-icon { font-size:24px; }

.prem-email-wrap { margin-bottom:20px; }
.prem-email-wrap label { font-size:11px; font-weight:700; color:var(--text-secondary); text-transform:uppercase; margin-bottom:6px; display:block; }
.prem-email-wrap input { width:100%; padding:10px; border-radius:8px; background:rgba(255,255,255,0.05); border:1px solid var(--border-color); color:#fff; }

.prem-close-top { position:absolute; top:16px; right:16px; cursor:pointer; font-size:20px; color:#666; }
.prem-close-top:hover { color:#fff; }

#prem-success { display:none; text-align:center; padding:20px 0; }
#prem-success-icon { font-size:48px; color:#4caf50; margin-bottom:12px; }
#prem-success-text { font-size:14px; margin-bottom:20px; line-height:1.5; }
</style>

<div class="premium-modal" id="modal-premium">
  <div class="premium-box" style="position:relative;">
    <div class="prem-close-top" onclick="closePremiumModal()">✕</div>
    
    <div id="prem-form-view">
      <div class="prem-title">💎 Купити Premium</div>
      <div class="prem-sub">Отримайте VIP-значок, збільшений множник досвіду та ексклюзивні знижки в магазині.</div>
      
      <div class="prem-email-wrap">
        <label>Тривалість підписки</label>
        <div class="prem-grid" id="prem-days-grid">
          <div class="prem-opt active" data-days="3" data-price="2.99" onclick="selectPremDays(this)">
            <div class="prem-opt-days">3 дні</div>
            <div class="prem-opt-price">2.99$</div>
          </div>
          <div class="prem-opt" data-days="7" data-price="5.99" onclick="selectPremDays(this)">
            <div class="prem-opt-days">7 днів</div>
            <div class="prem-opt-price">5.99$</div>
          </div>
          <div class="prem-opt" data-days="30" data-price="14.99" onclick="selectPremDays(this)">
            <div class="prem-opt-days">30 днів</div>
            <div class="prem-opt-price">14.99$</div>
          </div>
          <div class="prem-opt" data-days="90" data-price="39.99" onclick="selectPremDays(this)">
            <div class="prem-opt-days">90 днів</div>
            <div class="prem-opt-price">39.99$</div>
          </div>
          <div class="prem-opt" data-days="120" data-price="49.99" onclick="selectPremDays(this)">
            <div class="prem-opt-days">120 днів</div>
            <div class="prem-opt-price">49.99$</div>
          </div>
          <div class="prem-opt" data-days="180" data-price="69.99" onclick="selectPremDays(this)">
            <div class="prem-opt-days">180 днів</div>
            <div class="prem-opt-price">69.99$</div>
          </div>
          <div class="prem-opt" data-days="365" data-price="119.99" onclick="selectPremDays(this)" style="grid-column: span 3;">
            <div class="prem-opt-days">365 днів (Рік)</div>
            <div class="prem-opt-price">119.99$ 🔥 Найвигідніше</div>
          </div>
        </div>
      </div>

      <div class="prem-email-wrap">
        <label>Спосіб оплати</label>
        <div class="prem-pay-grid">
          <div class="prem-pay-btn active" data-pay="card" onclick="selectPremPay(this)">
            <div class="prem-pay-icon">💳</div> Картою
          </div>
          <div class="prem-pay-btn" data-pay="crypto" onclick="selectPremPay(this)">
            <div class="prem-pay-icon">₿</div> Криптовалютою
          </div>
        </div>
      </div>

      <div class="prem-email-wrap">
        <label>Email для отримання коду</label>
        <input type="email" id="prem-email" value="dboghets@gmail.com"/>
      </div>

      <button class="btn btn-red btn-full btn-lg" id="prem-submit-btn" onclick="submitPremium()">💳 Оплатити <span id="prem-total">2.99$</span></button>
    </div>

    <div id="prem-success">
      <div id="prem-success-icon">✓</div>
      <div class="prem-title" style="justify-content:center;">Успішна оплата!</div>
      <div id="prem-success-text">Ми відправили код активації на вашу електронну пошту <b id="prem-success-email"></b>.<br><br>Скопіюйте код з листа та вставте його у поле "Активація коду" на цій сторінці.</div>
      <button class="btn btn-outline btn-full" onclick="closePremiumModal()">Закрити</button>
    </div>
  </div>
</div>

<script>
function openPremiumModal() {
  document.getElementById('modal-premium').classList.add('open');
  document.getElementById('prem-form-view').style.display = 'block';
  document.getElementById('prem-success').style.display = 'none';
}
function closePremiumModal() {
  document.getElementById('modal-premium').classList.remove('open');
}
function selectPremDays(el) {
  document.querySelectorAll('.prem-opt').forEach(e=>e.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('prem-total').textContent = el.dataset.price + '$';
}
function selectPremPay(el) {
  document.querySelectorAll('.prem-pay-btn').forEach(e=>e.classList.remove('active'));
  el.classList.add('active');
}
function submitPremium() {
  const btn = document.getElementById('prem-submit-btn');
  const email = document.getElementById('prem-email').value;
  btn.innerHTML = '⏳ Обробка...';
  btn.disabled = true;
  
  setTimeout(() => {
    btn.innerHTML = '💳 Оплатити';
    btn.disabled = false;
    document.getElementById('prem-form-view').style.display = 'none';
    document.getElementById('prem-success-email').textContent = email;
    document.getElementById('prem-success').style.display = 'block';
  }, 1500);
}
</script>
`;

if(!content.includes('id="modal-premium"')) {
  content = content.replace('</body>', modalHTML + '\n</body>');
  fs.writeFileSync('pages/subscription.html', content);
}
