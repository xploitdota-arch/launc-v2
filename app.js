// ====== Amaterasu v2 - Улучшенный UI ======

document.addEventListener('DOMContentLoaded', () => {
  const sideButtons = document.querySelectorAll('.side-btn');
  const tooltip = document.getElementById('tooltip');

  // === Кастомный tooltip ===
  sideButtons.forEach(btn => {
    btn.addEventListener('mouseenter', (e) => {
      const label = btn.dataset.label;
      if (!label) return;
      
      tooltip.textContent = label;
      tooltip.style.opacity = '1';
      
      const rect = btn.getBoundingClientRect();
      tooltip.style.left = (rect.right + 12) + 'px';
      tooltip.style.top = (rect.top + rect.height / 2 - 14) + 'px';
    });

    btn.addEventListener('mouseleave', () => {
      tooltip.style.opacity = '0';
    });

    btn.addEventListener('click', () => {
      // Закрываем модалку версий, если она открыта
      if (versionsModal && versionsModal.classList.contains('active')) {
        versionsModal.classList.remove('active');
      }
      
      sideButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      handleAction(btn.dataset.action);
    });
  });

  // === Кнопка аккаунта ===
  const accountBtn = document.getElementById('accountBtn');
  if (accountBtn) {
    accountBtn.addEventListener('click', () => {
      alert('Открыть меню аккаунтов');
    });
  }

  // === Кнопка PLAY ===
  const playBtn = document.getElementById('playBtn');
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      alert('Запуск Minecraft...');
    });
  }

  // === Кнопки окна (свернуть / закрыть) ===
  const minBtn = document.getElementById('minBtn');
  const closeBtn = document.getElementById('closeBtn');

  if (minBtn) {
    minBtn.addEventListener('click', () => {
      if (window.require) {
        const { ipcRenderer } = window.require('electron');
        ipcRenderer.send('window-minimize');
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (window.require) {
        const { ipcRenderer } = window.require('electron');
        ipcRenderer.send('window-close');
      }
    });
  }

  // === Менеджер версий ===
  initVersionsModal();

  // === Загрузка данных сервера ===
  loadServerData();

  console.log('%c[Amaterasu v2] UI загружен', 'color:#888');
});

function handleAction(action) {
  switch(action) {
    case 'play': console.log('Играть'); break;
    case 'versions': openVersionsModal(); break;
    case 'friends': alert('Друзья'); break;
    case 'news': alert('Новости'); break;
    case 'theme': alert('Тема'); break;
    case 'settings': alert('Настройки'); break;
  }
}

// === Менеджер версий ===
let versionsModal, versionsClose;

function initVersionsModal() {
  versionsModal = document.getElementById('versionsModal');
  versionsClose = document.getElementById('versionsClose');

  if (versionsClose) {
    versionsClose.addEventListener('click', closeVersionsModal);
  }

  if (versionsModal) {
    versionsModal.addEventListener('click', (e) => {
      if (e.target === versionsModal) {
        closeVersionsModal();
      }
    });
  }
}

function openVersionsModal() {
  if (versionsModal) {
    versionsModal.style.display = 'flex';
    setTimeout(() => {
      versionsModal.classList.add('active');
    }, 10);
    loadVersionsList();
  }
}

function closeVersionsModal() {
  if (versionsModal) {
    versionsModal.classList.remove('active');
  }
}

let currentFilter = 'release';
let allVersions = [];

function loadVersionsList() {
  const list = document.getElementById('versionsList');
  if (!list) return;

  // Полный список версий (как в старом лаунчере)
  allVersions = [
    { id: "1.21.4", type: "release", date: "12.03.2025" },
    { id: "1.21.3", type: "release", date: "05.02.2025" },
    { id: "1.21.1", type: "release", date: "20.12.2024" },
    { id: "1.20.1", type: "release", date: "15.06.2024", installed: true },
    { id: "1.19.4", type: "release", date: "14.03.2023" },
    { id: "1.18.2", type: "release", date: "28.02.2022" },
    
    { id: "1.21.4-forge", type: "forge", date: "20.03.2025" },
    { id: "1.20.1-forge", type: "forge", date: "20.06.2024", installed: true },
    { id: "1.19.2-forge", type: "forge", date: "05.08.2023" },
    
    { id: "1.21.4-OptiFine", type: "optifine", date: "18.03.2025" },
    { id: "1.20.1-OptiFine", type: "optifine", date: "18.06.2024", installed: true },
    { id: "1.19.4-OptiFine", type: "optifine", date: "20.03.2023" },
    
    { id: "1.21.4-forge-OptiFine", type: "forge-optifine", date: "22.03.2025" },
    { id: "1.20.1-forge-OptiFine", type: "forge-optifine", date: "25.06.2024" }
  ];

  renderVersions();
  
  // Добавляем обработчики на фильтры
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.onclick = () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentFilter = chip.dataset.filter;
      renderVersions();
    };
  });
}

function renderVersions() {
  const list = document.getElementById('versionsList');
  if (!list) return;

  let filtered = allVersions;

  if (currentFilter === 'release') {
    filtered = allVersions.filter(v => v.type === 'release');
  } else if (currentFilter === 'forge') {
    filtered = allVersions.filter(v => v.type === 'forge');
  } else if (currentFilter === 'optifine') {
    filtered = allVersions.filter(v => v.type === 'optifine');
  } else if (currentFilter === 'forge-optifine') {
    filtered = allVersions.filter(v => v.type === 'forge-optifine');
  }

  if (filtered.length === 0) {
    list.innerHTML = `<div class="versions-empty">Ничего не найдено</div>`;
    return;
  }

  list.innerHTML = filtered.map(v => `
    <div class="version-card">
      <div class="version-info">
        <div class="version-name">${v.id}</div>
        <div class="version-meta">${v.type.toUpperCase()} • ${v.date}</div>
      </div>
      <div class="version-actions">
        ${v.installed 
          ? `<button style="background:#ef4444; color:white; border:none;" onclick="deleteVersion('${v.id}')">Удалить</button>`
          : `<button style="background:#22c55e; color:white; border:none;" onclick="downloadVersion('${v.id}')">Скачать</button>`
        }
      </div>
    </div>
  `).join('');
}

function downloadVersion(id) {
  alert(`Скачивание версии ${id}... (здесь будет реальный скачиватель)`);
}

function deleteVersion(id) {
  if (confirm(`Удалить версию ${id}?`)) {
    alert(`Версия ${id} удалена`);
    // Здесь можно обновить список
  }
}

// === Загрузка данных сервера (из старого лаунчера) ===
async function loadServerData() {
  try {
    const res = await fetch('http://185.9.145.151:30795/api/purple/status');
    const data = await res.json();

    if (data.online) {
      document.getElementById('serverPing').textContent = `${data.ping || 0} мс`;
      document.getElementById('serverPlayers').textContent = `${data.players.online} / ${data.players.max}`;
    } else {
      document.getElementById('serverPing').textContent = '—';
      document.getElementById('serverPlayers').textContent = '0 / 30';
    }
  } catch (e) {
    console.warn('Не удалось загрузить данные сервера');
    document.getElementById('serverPing').textContent = '—';
    document.getElementById('serverPlayers').textContent = '—';
  }
}