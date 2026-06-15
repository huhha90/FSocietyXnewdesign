const fs = require('fs');
const path = require('path');

let css = fs.readFileSync('styles/main.css', 'utf-8');
const newCSS = `
/* ============================================================
   USER DROPDOWN
   ============================================================ */
.nav-user-dropdown {
  position: relative;
  display: inline-block;
  cursor: pointer;
  outline: none;
}
.nav-user-toggle {
  display: flex; align-items: center; gap: 8px;
  padding: 4px 10px 4px 4px;
  background: rgba(255,255,255,0.05);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  transition: var(--transition);
}
.nav-user-toggle:hover, .nav-user-dropdown:focus-within .nav-user-toggle {
  background: rgba(255,255,255,0.1);
  border-color: #444;
}
.nav-user-av {
  width: 24px; height: 24px; border-radius: 50%;
  background: linear-gradient(135deg, #1a1a1a, #2a2a2a);
  border: 1px solid #333;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 800;
  overflow: hidden;
  background-size: cover !important;
  background-position: center !important;
}
.nav-user-name {
  font-size: 12px; font-weight: 700; color: #e8e8e8;
}
.nav-user-arrow {
  font-size: 9px; color: #777; transition: 0.2s;
}
.nav-user-dropdown:focus-within .nav-user-arrow {
  transform: rotate(180deg);
}
.nav-user-menu {
  position: absolute; top: calc(100% + 8px); right: 0;
  width: 220px;
  background: #141414;
  border: 1px solid #252525;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.8);
  padding: 8px;
  opacity: 0; visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 2000;
}
.nav-user-dropdown:focus-within .nav-user-menu {
  opacity: 1; visibility: visible;
  transform: translateY(0);
}
.nu-item {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12px; font-weight: 600; color: #aaa;
  transition: 0.15s;
}
.nu-item:hover {
  background: rgba(255,255,255,0.05); color: #fff;
}
.nu-item.text-red:hover {
  color: var(--accent-red);
}
.nu-divider {
  height: 1px; background: #222; margin: 6px 0;
}
.nu-label {
  font-size: 10px; font-weight: 800; color: #555;
  text-transform: uppercase; letter-spacing: 0.5px;
  padding: 4px 12px; margin-top: 4px;
}
.nu-av {
  width: 20px; height: 20px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 800; color: #fff;
}
.av-alt { background: linear-gradient(135deg, #1565c0, #4fc3f7); }
`;
if (!css.includes('USER DROPDOWN')) {
  fs.writeFileSync('styles/main.css', css + newCSS);
}

const dropDownTemplate = (isRoot) => `
      <div class="nav-user-dropdown" tabindex="0">
        <div class="nav-user-toggle">
          <div class="nav-user-av" id="nav-av-mini">H</div>
          <span class="nav-user-name">huhha</span>
          <span class="nav-user-arrow">▼</span>
        </div>
        <div class="nav-user-menu">
          <div class="nu-item" onclick="location.href='${isRoot ? 'pages/profile.html' : 'profile.html'}'">👤 Мій профіль</div>
          <div class="nu-item" onclick="location.href='${isRoot ? 'pages/inventory.html' : 'inventory.html'}'">🎒 Інвентар</div>
          <div class="nu-divider"></div>
          <div class="nu-label">Інші акаунти</div>
          <div class="nu-item">
             <div class="nu-av av-alt">S</div>
             <span>sladka_buloska</span>
          </div>
          <div class="nu-item">
             <div class="nu-av" style="background:linear-gradient(135deg,#cc2200,#ff4400)">A</div>
             <span>admin</span>
          </div>
          <div class="nu-item text-red" onclick="location.href='${isRoot ? 'login.html' : '../login.html'}'">+ Додати акаунт</div>
          <div class="nu-divider"></div>
          <div class="nu-item" onclick="location.href='${isRoot ? 'index.html' : '../index.html'}'">↪️ Вихід</div>
        </div>
      </div>`.trim();

function processFile(filePath, isRoot) {
  let content = fs.readFileSync(filePath, 'utf-8');
  // Support both versions of the navbar that might exist:
  const regex1 = /<span class="nav-badge online">huhha<\/span>[\s\S]*?<button class="nav-btn"[^>]*>Вихід<\/button>/;
  const regex2 = /<span class="nav-badge online">huhha<\/span>[\s\S]*?<button class="nav-btn"[^>]*>Вихід<\/button>\s*<\/div>/;

  if (regex1.test(content)) {
    content = content.replace(regex1, dropDownTemplate(isRoot));
    fs.writeFileSync(filePath, content);
  }
}

if (fs.existsSync('dashboard.html')) {
  processFile('dashboard.html', true);
}
const pages = fs.readdirSync('pages').filter(f => f.endsWith('.html'));
for (const p of pages) {
  processFile(path.join('pages', p), false);
}

let profile = fs.readFileSync('pages/profile.html', 'utf-8');
if (!profile.includes('avatar-upload')) {
  profile = profile.replace(
    '<button class="banner-upload-btn">📁 Завантажити банер</button>',
    `<button class="banner-upload-btn" onclick="document.getElementById('banner-upload').click()">📁 Завантажити банер</button>
      <input type="file" id="banner-upload" accept="image/*" style="display:none" onchange="updateBanner(this)"/>`
  );
  profile = profile.replace(
    'class="profile-banner"',
    'class="profile-banner" id="profile-banner-bg"'
  );
  profile = profile.replace(
    '<div class="profile-avatar">H</div>',
    `<div class="profile-avatar" id="profile-avatar-img" onclick="document.getElementById('avatar-upload').click()" style="cursor:pointer; position:relative; overflow:hidden; background-size: cover; background-position: center;">
        <span id="avatar-text">H</span>
        <div class="av-overlay" style="position:absolute;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;opacity:0;transition:0.2s;font-size:16px;">📷</div>
      </div>
      <style>.profile-avatar:hover .av-overlay { opacity:1; }</style>
      <input type="file" id="avatar-upload" accept="image/*" style="display:none" onchange="updateAvatar(this)"/>`
  );
  const scriptAppend = `
function updateBanner(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      document.getElementById('profile-banner-bg').style.background = \`url(\${e.target.result}) center/cover\`;
    }
    reader.readAsDataURL(input.files[0]);
  }
}
function updateAvatar(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const av = document.getElementById('profile-avatar-img');
      const navAv = document.getElementById('nav-av-mini');
      document.getElementById('avatar-text').style.display = 'none';
      av.style.backgroundImage = \`url(\${e.target.result})\`;
      if(navAv) {
        navAv.innerHTML = '';
        navAv.style.backgroundImage = \`url(\${e.target.result})\`;
      }
    }
    reader.readAsDataURL(input.files[0]);
  }
}
`;
  profile = profile.replace('</script>', scriptAppend + '</script>');
  fs.writeFileSync('pages/profile.html', profile);
}
