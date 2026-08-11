// =============================================
// APP.JS — общая логика, навигация, геолокация
// =============================================

// ЗАМЕНИТЕ на реальную ссылку вашей Telegram-группы
const TELEGRAM_GAME_LINK = "https://t.me/+nkmmf31FHEE1ZTgy";

// Пароль администратора — измените перед деплоем
const ADMIN_PASSWORD = "admin007";

// Активная страница
const currentPage = window.location.pathname.split('/').pop() || 'index.html';

document.addEventListener('DOMContentLoaded', () => {
  highlightNav();
  initTelegramLinks();
  initGeolocation();
  updateProfileNav();
});

function highlightNav() {
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && currentPage.includes(href.replace('./', ''))) {
      link.classList.add('active');
    }
  });
}

function initTelegramLinks() {
  document.querySelectorAll('[data-telegram]').forEach(el => {
    el.href = TELEGRAM_GAME_LINK;
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
  });
}

function updateProfileNav() {
  const player = Storage.load();
  const profileLink = document.getElementById('nav-profile');
  if (profileLink && player) {
    profileLink.textContent = `ДОСЬЕ [${player.gameId}]`;
  }
}

function initGeolocation() {
  if (!navigator.geolocation) return;
  // Запрашиваем геолокацию только если пользователь ещё не давал разрешение
  const savedLoc = Storage.loadLocation();
  if (!savedLoc) {
    // Не запрашиваем автоматически — только по клику на карте
    return;
  }
}

function requestGeolocation(callback) {
  if (!navigator.geolocation) {
    callback(null, 'Геолокация не поддерживается браузером');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => {
      Storage.saveLocation(pos.coords);
      callback(pos.coords, null);
    },
    err => {
      callback(null, err.message);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function formatProfession(key) {
  const map = {
    detective: 'ГЛАВНЫЙ ДЕТЕКТИВ',
    medical:   'СУДМЕДЭКСПЕРТ',
    it:        'IT-СПЕЦИАЛИСТ ФБР'
  };
  return map[key] || key;
}

function professionIcon(key) {
  const map = {
    detective: '🔍',
    medical:   '🧬',
    it:        '💻'
  };
  return map[key] || '👤';
}
