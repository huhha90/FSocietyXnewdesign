const themeConfig = {
  theme: localStorage.getItem('fs-theme') || 'dark', // 'dark' | 'light'
  color: localStorage.getItem('fs-color') || 'red'   // 'red' | 'blue' | 'green' | 'purple' | 'gold'
};

function applyTheme() {
  document.documentElement.setAttribute('data-theme', themeConfig.theme);
  document.documentElement.setAttribute('data-color', themeConfig.color);
}

function setTheme(theme) {
  themeConfig.theme = theme;
  localStorage.setItem('fs-theme', theme);
  applyTheme();
}

function setColor(color) {
  themeConfig.color = color;
  localStorage.setItem('fs-color', color);
  applyTheme();
}

// Initial apply
applyTheme();
