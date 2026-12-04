(function () {
  // ---- Настройки ----
  var CITY = 'Душанбе';
  var LAT = 38.5598;
  var LON = 68.787;
  var CACHE_MIN = 30; // как часто обновлять погоду (минуты)

  // ---- Иконки (контуры 24×24) ----
  var ICONS = {
    sun:   'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5',
    moon:  'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
    cloud: 'M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z',
    rain:  'M20 16.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 15.25 M8 13v8 M16 13v8 M12 15v8',
    snow:  'M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25 M8 16h.01 M8 20h.01 M12 18h.01 M12 22h.01 M16 16h.01 M16 20h.01'
  };

  var elIcon = document.getElementById('greet-icon');
  var elText = document.getElementById('greet-text');
  var elWeather = document.getElementById('greet-weather');

  // ---- 1. Приветствие по времени суток (время на устройстве посетителя) ----
  var h = new Date().getHours();
  var greeting;
  if (h >= 5 && h < 12) {
    greeting = 'Субҳатон ба хайр';      // утро
  } else if (h >= 12 && h < 18) {
    greeting = 'Рӯзатон ба хайр';       // день
  } else if (h >= 18 && h < 23) {
    greeting = 'Шоматон ба хайр';       // вечер
  } else {
    greeting = 'Шабатон ба хайр';       // ночь
  }
  elText.textContent = greeting + '!';

  // значок по умолчанию, пока нет данных о погоде: солнце днём, луна ночью
  var isNight = h < 6 || h >= 18;
  elIcon.setAttribute('d', ICONS[isNight ? 'moon' : 'sun']);

  // ---- 2. Погода (Open-Meteo, ключ не нужен) ----
  function formatTemp(t) {
    var r = Math.round(t);
    var sign = r > 0 ? '+' : (r < 0 ? '\u2212' : '');
    return sign + Math.abs(r) + '\u00B0C';
  }

  // код погоды WMO -> тип значка
  function iconKind(code, isDay) {
    if (code === 0 || code === 1) return isDay ? 'sun' : 'moon'; // ясно
    if (code <= 3 || code === 45 || code === 48) return 'cloud'; // облачно, туман
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    return 'rain'; // дождь, морось, ливень, гроза
  }

  function show(tempText, kind) {
    elIcon.setAttribute('d', ICONS[kind]);
    elWeather.textContent = CITY + ' ' + tempText;
  }

  var KEY = 'greet-weather';

  // берём из кэша, чтобы не обращаться к API на каждой странице
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Date.now() - saved.ts < CACHE_MIN * 60000) {
      show(saved.temp, saved.kind);
      return;
    }
  } catch (e) {}

  var url = 'https://api.open-meteo.com/v1/forecast' +
    '?latitude=' + LAT + '&longitude=' + LON +
    '&current=temperature_2m,weather_code,is_day' +
    '&timezone=Asia%2FDushanbe';

  fetch(url)
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var c = data.current;
      var temp = formatTemp(c.temperature_2m);
      var kind = iconKind(c.weather_code, c.is_day === 1);
      show(temp, kind);
      try {
        localStorage.setItem(KEY, JSON.stringify({ temp: temp, kind: kind, ts: Date.now() }));
      } catch (e) {}
    })
    .catch(function () {
      // нет сети или API недоступен: остаётся только приветствие
    });
})();