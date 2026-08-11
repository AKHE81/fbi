// =============================================
// REGISTER.JS — логика регистрации
// =============================================

document.addEventListener('DOMContentLoaded', () => {
  // Если игрок уже зарегистрирован — перенаправить на профиль
  const existing = Storage.load();
  if (existing && document.getElementById('step-name')) {
    showAlreadyRegistered(existing);
    return;
  }

  initSteps();
});

function initSteps() {
  const stepName = document.getElementById('step-name');
  const stepProfession = document.getElementById('step-profession');
  const btnNext = document.getElementById('btn-next-name');
  const nameInput = document.getElementById('player-name');

  if (!stepName) return;

  // Шаг 1 → Шаг 2
  btnNext.addEventListener('click', () => {
    const name = nameInput.value.trim();
    if (!name || name.length < 2) {
      showError('name-error', 'Введите игровое имя (минимум 2 символа)');
      return;
    }
    hideError('name-error');
    stepName.classList.remove('active');
    stepProfession.classList.add('active');
    updateStepIndicator(2);
  });

  nameInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') btnNext.click();
  });

  // Выбор профессии
  document.querySelectorAll('.profession-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.profession-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      document.getElementById('btn-complete').disabled = false;
    });
  });

  // Завершить регистрацию
  document.getElementById('btn-complete').addEventListener('click', completeRegistration);
}

function completeRegistration() {
  const name = document.getElementById('player-name').value.trim();
  const selected = document.querySelector('.profession-card.selected');

  if (!selected) {
    showError('profession-error', 'Выберите профессию');
    return;
  }

  const profession = selected.dataset.profession;
  const gameId = Storage.generateUniqueId();

  const playerData = {
    name,
    profession,
    gameId,
    registeredAt: new Date().toISOString()
  };

  Storage.save(playerData);

  // Анимация → переход на профиль
  document.getElementById('step-profession').classList.remove('active');
  document.getElementById('step-complete').classList.add('active');
  renderCompleteCard(playerData);
  updateStepIndicator(3);
}

function renderCompleteCard(player) {
  const container = document.getElementById('complete-card');
  container.innerHTML = `
    <div class="fbi-badge">
      <div class="badge-header">
        <span class="badge-seal">FBI</span>
        <div>
          <div class="badge-title">FEDERAL BUREAU OF INVESTIGATION</div>
          <div class="badge-sub">ДЕЛО №007 · ФЕРГАНА</div>
        </div>
      </div>
      <div class="badge-divider"></div>
      <div class="badge-field">
        <span class="badge-label">ИМЯ АГЕНТА</span>
        <span class="badge-value">${escapeHtml(player.name.toUpperCase())}</span>
      </div>
      <div class="badge-field">
        <span class="badge-label">ДОЛЖНОСТЬ</span>
        <span class="badge-value">${formatProfession(player.profession)}</span>
      </div>
      <div class="badge-field id-field">
        <span class="badge-label">ИГРОВОЙ ID</span>
        <span class="badge-value id-value">${player.gameId}</span>
      </div>
      <div class="badge-warning">
        ⚠ СОХРАНИТЕ ЭТОТ ID.<br>ОН ПОТРЕБУЕТСЯ ДЛЯ РЕГИСТРАЦИИ В TELEGRAM.
      </div>
    </div>
  `;

  document.getElementById('btn-to-telegram').href = TELEGRAM_GAME_LINK;
  document.getElementById('btn-to-telegram').target = '_blank';
  document.getElementById('btn-to-profile').href = 'profile.html';
}

function showAlreadyRegistered(player) {
  const wrapper = document.getElementById('register-wrapper');
  wrapper.innerHTML = `
    <div class="already-registered">
      <div class="stamp">УЖЕ ЗАРЕГИСТРИРОВАН</div>
      <p>Агент <strong>${escapeHtml(player.name)}</strong>, вы уже прошли регистрацию.</p>
      <div class="badge-field id-field" style="margin:20px 0">
        <span class="badge-label">ВАШ ID:</span>
        <span class="badge-value id-value">${player.gameId}</span>
      </div>
      <div class="btn-row">
        <a href="profile.html" class="btn btn-primary">МОЁ ДОСЬЕ</a>
        <a href="${TELEGRAM_GAME_LINK}" class="btn btn-telegram" target="_blank" rel="noopener">В ИГРУ →</a>
        <button class="btn btn-danger" onclick="resetRegistration()">СБРОСИТЬ</button>
      </div>
    </div>
  `;
}

function resetRegistration() {
  if (confirm('Сбросить регистрацию? Ваш ID будет удалён.')) {
    Storage.clear();
    location.reload();
  }
}

function updateStepIndicator(step) {
  document.querySelectorAll('.step-dot').forEach((dot, i) => {
    dot.classList.toggle('done', i + 1 < step);
    dot.classList.toggle('current', i + 1 === step);
  });
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

function hideError(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
