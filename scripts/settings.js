function initSettingsModal() {
  const modalHTML = `
  <style>
    .settings-modal {
      display: none; position: fixed; inset: 0;
      background: rgba(0,0,0,0.85); z-index: 3000;
      align-items: center; justify-content: center;
      backdrop-filter: blur(6px);
    }
    .settings-modal.open { display: flex; }
    .settings-box {
      background: var(--bg-card); border: 1px solid var(--border-color);
      border-radius: 16px; padding: 28px; width: 100%; max-width: 400px;
      animation: fadeInUp 0.25s ease;
      color: var(--text-primary);
    }
    .settings-title { font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
    
    .settings-group { margin-bottom: 24px; }
    .settings-label { font-size: 12px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; }
    
    /* Theme Toggle */
    .theme-toggle { display: flex; gap: 10px; }
    .theme-btn {
      flex: 1; padding: 12px; border-radius: 10px;
      background: rgba(128,128,128,0.05); border: 1px solid var(--border-color);
      color: var(--text-primary); font-size: 13px; font-weight: 600;
      cursor: pointer; transition: 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px;
    }
    .theme-btn:hover { background: rgba(128,128,128,0.1); }
    .theme-btn.active { border-color: var(--accent-color); background: var(--accent-glow); }

    /* Color Toggle */
    .color-options { display: flex; gap: 12px; flex-wrap: wrap; }
    .color-btn {
      width: 36px; height: 36px; border-radius: 50%;
      cursor: pointer; border: 2px solid transparent; transition: 0.2s;
    }
    .color-btn:hover { transform: scale(1.1); }
    .color-btn.active { border-color: var(--text-primary); box-shadow: 0 0 10px currentColor; }
    .color-btn[data-color="red"] { background: #cc2200; color: #cc2200; }
    .color-btn[data-color="blue"] { background: #1565c0; color: #1565c0; }
    .color-btn[data-color="green"] { background: #1b5e20; color: #1b5e20; }
    .color-btn[data-color="purple"] { background: #7b1fa2; color: #7b1fa2; }
    .color-btn[data-color="gold"] { background: #f0a500; color: #f0a500; }

    .settings-close {
      width: 100%; padding: 12px; border-radius: 10px;
      background: var(--accent-gradient); border: none;
      color: #fff; font-size: 14px; font-weight: 700;
      cursor: pointer; transition: 0.2s; margin-top: 10px;
    }
    .settings-close:hover { opacity: 0.9; transform: translateY(-1px); }
  </style>

  <div class="settings-modal" id="settings-modal">
    <div class="settings-box">
      <div class="settings-title">⚙️ Налаштування</div>
      
      <div class="settings-group">
        <div class="settings-label">Тема</div>
        <div class="theme-toggle">
          <button class="theme-btn" id="theme-dark" onclick="switchTheme('dark')">🌙 Темна</button>
          <button class="theme-btn" id="theme-light" onclick="switchTheme('light')">☀️ Світла</button>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-label">Акцентний колір</div>
        <div class="color-options">
          <div class="color-btn" data-color="red" onclick="switchColor('red')"></div>
          <div class="color-btn" data-color="blue" onclick="switchColor('blue')"></div>
          <div class="color-btn" data-color="green" onclick="switchColor('green')"></div>
          <div class="color-btn" data-color="purple" onclick="switchColor('purple')"></div>
          <div class="color-btn" data-color="gold" onclick="switchColor('gold')"></div>
        </div>
      </div>

      <button class="settings-close" onclick="closeSettings()">Зберегти та закрити</button>
    </div>
  </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);

  // Close when clicking outside
  document.getElementById('settings-modal').addEventListener('click', e => {
    if(e.target.id === 'settings-modal') closeSettings();
  });

  // Init UI states
  updateSettingsUI();
}

function openSettings() {
  document.getElementById('settings-modal').classList.add('open');
  updateSettingsUI();
}

function closeSettings() {
  document.getElementById('settings-modal').classList.remove('open');
}

function switchTheme(theme) {
  setTheme(theme);
  updateSettingsUI();
}

function switchColor(color) {
  setColor(color);
  updateSettingsUI();
}

function updateSettingsUI() {
  const currentTheme = themeConfig.theme;
  const currentColor = themeConfig.color;

  document.getElementById('theme-dark').classList.toggle('active', currentTheme === 'dark');
  document.getElementById('theme-light').classList.toggle('active', currentTheme === 'light');

  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.color === currentColor);
  });
}

// Add to DOM when ready
document.addEventListener('DOMContentLoaded', initSettingsModal);
