const fs = require('fs');
const path = require('path');

// 1. Update CSS
let css = fs.readFileSync('styles/main.css', 'utf-8');

// Replace static variables with dynamic ones for light/dark and colors
const themeCSS = `
/* ============================================================
   THEMING
   ============================================================ */
:root[data-theme="dark"] {
  --bg-primary: #050505;
  --bg-secondary: #0f0f0f;
  --bg-card: #141414;
  --bg-card-hover: #1a1a1a;
  --text-primary: #e8e8e8;
  --text-secondary: #aaa;
  --text-muted: #555;
  --border-color: #222;
}

:root[data-theme="light"] {
  --bg-primary: #f5f5f7;
  --bg-secondary: #ebebeb;
  --bg-card: #ffffff;
  --bg-card-hover: #fafafa;
  --text-primary: #111111;
  --text-secondary: #444;
  --text-muted: #888;
  --border-color: #e0e0e0;
}

/* Color Palette Overrides */
:root[data-color="red"] {
  --accent-color: #cc2200;
  --accent-glow: rgba(204,34,0,0.15);
  --accent-gradient: linear-gradient(135deg, #cc2200, #ff4400);
}
:root[data-color="blue"] {
  --accent-color: #1565c0;
  --accent-glow: rgba(21,101,192,0.15);
  --accent-gradient: linear-gradient(135deg, #1565c0, #4fc3f7);
}
:root[data-color="green"] {
  --accent-color: #1b5e20;
  --accent-glow: rgba(27,94,32,0.15);
  --accent-gradient: linear-gradient(135deg, #1b5e20, #4caf50);
}
:root[data-color="purple"] {
  --accent-color: #7b1fa2;
  --accent-glow: rgba(123,31,162,0.15);
  --accent-gradient: linear-gradient(135deg, #7b1fa2, #e1bee7);
}
:root[data-color="gold"] {
  --accent-color: #f0a500;
  --accent-glow: rgba(240,165,0,0.15);
  --accent-gradient: linear-gradient(135deg, #f0a500, #ffc107);
}
`;

// Replace occurrences of hardcoded red/dark
css = css.replace(/var\(--bg-primary\)/g, 'var(--bg-primary)'); // already using vars, but need to make sure buttons use accent-color
css = css.replace(/linear-gradient\(135deg,#cc2200,#e03300\)/g, 'var(--accent-gradient)');
css = css.replace(/linear-gradient\(135deg,#e03300,#ff4400\)/g, 'var(--accent-gradient)');
css = css.replace(/var\(--accent-red\)/g, 'var(--accent-color)');
css = css.replace(/#cc2200/g, 'var(--accent-color)');

if (!css.includes('[data-theme="dark"]')) {
  // Prepend the theme variables at the top of the file or after :root
  css = css.replace(/:root\s*\{[^}]+\}/, themeCSS);
  fs.writeFileSync('styles/main.css', css);
}

// 2. Update HTML Files
const scriptInject = (isRoot) => `
<script src="${isRoot ? 'scripts/theme.js' : '../scripts/theme.js'}"></script>
<script src="${isRoot ? 'scripts/settings.js' : '../scripts/settings.js'}"></script>
`;

function processFile(filePath, isRoot) {
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Remove standalone profile link
  content = content.replace(/<a href="[^"]*profile\.html" class="nav-link[^>]*>Профіль<\/a>/g, '');
  
  // Add Settings to Dropdown
  if (!content.includes('openSettings()')) {
    content = content.replace(
      '<div class="nu-divider"></div>\n          <div class="nu-item" onclick="location.href=',
      `<div class="nu-item" onclick="openSettings()">⚙️ Налаштування</div>\n          <div class="nu-divider"></div>\n          <div class="nu-item" onclick="location.href=`
    );
  }

  // Inject scripts in head
  if (!content.includes('scripts/theme.js')) {
    content = content.replace('</head>', scriptInject(isRoot) + '</head>');
  }

  fs.writeFileSync(filePath, content);
}

const allPages = ['index.html', 'login.html', 'dashboard.html', 'register.html', '2fa.html'];
for(const p of allPages) {
  if (fs.existsSync(p)) processFile(p, true);
}
const innerPages = fs.readdirSync('pages').filter(f => f.endsWith('.html'));
for(const p of innerPages) {
  processFile(path.join('pages', p), false);
}

console.log("Migration complete");
