// =============================================
// MAP.JS — карта Ферганы (SVG + геолокация)
// =============================================

const FERGANA_ZONES = [
  { id: 'center',   label: 'Центр города',       x: 50,  y: 45, r: 14, color: '#8b0000' },
  { id: 'police',   label: 'Полицейский участок', x: 38,  y: 32, r: 9,  color: '#6b2737' },
  { id: 'market',   label: 'Базар Куйлюк',        x: 65,  y: 55, r: 10, color: '#6b2737' },
  { id: 'station',  label: 'ЖД Вокзал',           x: 28,  y: 65, r: 9,  color: '#6b2737' },
  { id: 'hospital', label: 'Городская больница',  x: 72,  y: 36, r: 9,  color: '#6b2737' },
  { id: 'park',     label: 'Парк Навои',          x: 55,  y: 70, r: 8,  color: '#6b2737' },
  { id: 'airport',  label: 'Аэропорт',            x: 20,  y: 50, r: 8,  color: '#6b2737' }
];

document.addEventListener('DOMContentLoaded', () => {
  renderMap();
  initGeolocationBtn();
});

function renderMap() {
  const svg = document.getElementById('fergana-map');
  if (!svg) return;

  // Дороги
  const roads = [
    [50,45, 38,32], [50,45, 65,55], [50,45, 28,65],
    [50,45, 72,36], [50,45, 55,70], [50,45, 20,50]
  ];
  roads.forEach(([x1,y1,x2,y2]) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', `${x1}%`); line.setAttribute('y1', `${y1}%`);
    line.setAttribute('x2', `${x2}%`); line.setAttribute('y2', `${y2}%`);
    line.setAttribute('stroke', '#3a1a1a');
    line.setAttribute('stroke-width', '1.5');
    line.setAttribute('stroke-dasharray', '4 3');
    svg.appendChild(line);
  });

  // Зоны
  FERGANA_ZONES.forEach(zone => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'map-zone');
    g.style.cursor = 'pointer';

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', `${zone.x}%`);
    circle.setAttribute('cy', `${zone.y}%`);
    circle.setAttribute('r', `${zone.r}`);
    circle.setAttribute('fill', zone.color);
    circle.setAttribute('fill-opacity', '0.85');
    circle.setAttribute('stroke', '#c0392b');
    circle.setAttribute('stroke-width', '1.5');

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', `${zone.x}%`);
    text.setAttribute('y', `${zone.y + zone.r + 3.5}%`);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('fill', '#e8d5b7');
    text.setAttribute('font-size', '9');
    text.setAttribute('font-family', 'Courier New, monospace');
    text.textContent = zone.label;

    g.appendChild(circle);
    g.appendChild(text);

    g.addEventListener('click', () => showZoneInfo(zone));
    svg.appendChild(g);
  });

  // Попробовать нарисовать сохранённую позицию
  const savedLoc = Storage.loadLocation();
  if (savedLoc) drawUserMarker(svg, null, savedLoc);
}

function initGeolocationBtn() {
  const btn = document.getElementById('btn-geolocation');
  if (!btn) return;

  const savedLoc = Storage.loadLocation();
  if (savedLoc) {
    btn.textContent = '📍 ОБНОВИТЬ ПОЗИЦИЮ';
    showLocationStatus(`Последняя позиция: ${savedLoc.lat.toFixed(4)}, ${savedLoc.lng.toFixed(4)}`);
  }

  btn.addEventListener('click', () => {
    btn.textContent = '⏳ ОПРЕДЕЛЯЕТСЯ...';
    btn.disabled = true;

    requestGeolocation((coords, err) => {
      btn.disabled = false;
      if (err) {
        btn.textContent = '📍 МОЯ ПОЗИЦИЯ';
        showLocationStatus('Ошибка: ' + err, true);
        return;
      }
      btn.textContent = '📍 ОБНОВИТЬ ПОЗИЦИЮ';
      showLocationStatus(`Позиция: ${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`);
      const svg = document.getElementById('fergana-map');
      drawUserMarker(svg, coords, null);
    });
  });
}

function drawUserMarker(svg, coords, saved) {
  // Убрать старый маркер
  const old = svg.querySelector('.user-marker');
  if (old) old.remove();

  // Фергана примерно: 40.38°N, 71.78°E
  // Проецируем на SVG условно (только для визуала)
  const ferLat = 40.38, ferLng = 71.78;
  const lat = coords ? coords.latitude  : saved.lat;
  const lng = coords ? coords.longitude : saved.lng;

  // Грубое смещение в процентах SVG
  const dx = (lng - ferLng) * 18;
  const dy = (ferLat - lat) * 24;
  const cx = Math.max(5, Math.min(95, 50 + dx));
  const cy = Math.max(5, Math.min(95, 45 + dy));

  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'user-marker');

  const pulse = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  pulse.setAttribute('cx', `${cx}%`); pulse.setAttribute('cy', `${cy}%`);
  pulse.setAttribute('r', '10'); pulse.setAttribute('fill', 'none');
  pulse.setAttribute('stroke', '#e74c3c'); pulse.setAttribute('stroke-width', '1');
  pulse.setAttribute('opacity', '0.4');

  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  dot.setAttribute('cx', `${cx}%`); dot.setAttribute('cy', `${cy}%`);
  dot.setAttribute('r', '5'); dot.setAttribute('fill', '#e74c3c');

  const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  label.setAttribute('x', `${cx}%`); label.setAttribute('y', `${cy - 8}%`);
  label.setAttribute('text-anchor', 'middle'); label.setAttribute('fill', '#e74c3c');
  label.setAttribute('font-size', '9'); label.setAttribute('font-family', 'Courier New, monospace');
  label.textContent = 'ВЫ ЗДЕСЬ';

  g.appendChild(pulse); g.appendChild(dot); g.appendChild(label);
  svg.appendChild(g);
}

function showZoneInfo(zone) {
  const info = document.getElementById('zone-info');
  if (info) {
    info.innerHTML = `<span class="zone-dot">●</span> <strong>${zone.label}</strong>`;
    info.style.display = 'block';
  }
}

function showLocationStatus(msg, isError = false) {
  const el = document.getElementById('location-status');
  if (el) {
    el.textContent = msg;
    el.className = 'location-status' + (isError ? ' error' : '');
    el.style.display = 'block';
  }
}
