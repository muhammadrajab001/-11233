(function () {
  // ---- Настройки ----
<<<<<<< HEAD
  var LAT = 38.5598;
  var LON = 68.787;
  var CACHE_MIN = 30;   // как часто обновлять данные (минуты)
  var HOURS_SHOWN = 6;  // сколько ближайших часов показывать
  var LOOKAHEAD = 24;   // на сколько часов вперёд искать смену погоды
=======
  var CITY = 'Душанбе';
  var LAT = 38.5598;
  var LON = 68.787;
  var CACHE_MIN = 30; // как часто обновлять погоду (минуты)
>>>>>>> 07bc0ad928e685cb28bd56726762cd43eaeaee77

  // ---- Иконки (контуры 24×24) ----
  var ICONS = {
    sun:   'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5',
    moon:  'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
    cloud: 'M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z',
    rain:  'M20 16.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 15.25 M8 13v8 M16 13v8 M12 15v8',
    snow:  'M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25 M8 16h.01 M8 20h.01 M12 18h.01 M12 22h.01 M16 16h.01 M16 20h.01'
  };

<<<<<<< HEAD
  // ---- Тексты состояния ----
  var TEXT = { clear: 'Осмони соф', cloud: 'Абрнок', rain: 'Борон', snow: 'Барф' };

  function $(id) { return document.getElementById(id); }
=======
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
>>>>>>> 07bc0ad928e685cb28bd56726762cd43eaeaee77

  // код погоды WMO -> тип значка
  function iconKind(code, isDay) {
    if (code === 0 || code === 1) return isDay ? 'sun' : 'moon'; // ясно
    if (code <= 3 || code === 45 || code === 48) return 'cloud'; // облачно, туман
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    return 'rain'; // дождь, морось, ливень, гроза
  }

<<<<<<< HEAD
  // группа для сравнения: солнце и луна считаются одним состоянием «ясно»
  function group(kind) {
    return (kind === 'sun' || kind === 'moon') ? 'clear' : kind;
  }

  function fmtTemp(t) {
    var r = Math.round(t);
    var sign = r > 0 ? '+' : (r < 0 ? '\u2212' : '');
    return sign + Math.abs(r) + '\u00B0C';
  }

  function hhmm(iso) { return iso.slice(11, 16); } // "2026-12-04T15:00" -> "15:00"

  // ---- Показ данных ----
  function render(data) {
    var c = data.current;
    var hr = data.hourly;

    var kind = iconKind(c.weather_code, c.is_day === 1);
    var g = group(kind);

    $('w-icon').setAttribute('d', ICONS[kind]);
    $('w-temp').textContent = fmtTemp(c.temperature_2m);
    $('w-cond').textContent = TEXT[g];
    $('w-hum').textContent = Math.round(c.relative_humidity_2m) + '%';
    $('w-wind').textContent = Math.round(c.wind_speed_10m) + ' м/с';
    $('w-feels').textContent = fmtTemp(c.apparent_temperature);

    // первый час в прогнозе, который ещё впереди
    var start = 0;
    while (start < hr.time.length && hr.time[start] <= c.time) start++;

    // «что будет дальше»: ищем первый час, когда состояние меняется
    var summary = TEXT[g] + ' \u2014 дар 24 соати оянда бетағйир';
    var end = Math.min(start + LOOKAHEAD, hr.time.length);
    for (var j = start; j < end; j++) {
      var gj = group(iconKind(hr.weather_code[j], hr.is_day[j] === 1));
      if (gj !== g) {
        summary = TEXT[g] + ' то ' + hhmm(hr.time[j]) + ', баъд ' + TEXT[gj].toLowerCase();
        break;
      }
    }
    $('w-summary').textContent = summary;

    // ближайшие часы
    var html = '';
    for (var i = start; i < start + HOURS_SHOWN && i < hr.time.length; i++) {
      var k = iconKind(hr.weather_code[i], hr.is_day[i] === 1);
      html += '<li><span>' + hhmm(hr.time[i]) + '</span>' +
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="' + ICONS[k] + '"/></svg>' +
        '<b>' + fmtTemp(hr.temperature_2m[i]) + '</b></li>';
    }
    $('w-hours').innerHTML = html;
  }

  function showError() {
    $('w-summary').textContent = 'Маълумоти обу ҳаво дастнорас аст';
  }

  // ---- Данные: кэш или запрос к Open-Meteo (ключ не нужен) ----
  var KEY = 'weather-card';

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Date.now() - saved.ts < CACHE_MIN * 60000) {
      render(saved.data);
=======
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
>>>>>>> 07bc0ad928e685cb28bd56726762cd43eaeaee77
      return;
    }
  } catch (e) {}

  var url = 'https://api.open-meteo.com/v1/forecast' +
    '?latitude=' + LAT + '&longitude=' + LON +
<<<<<<< HEAD
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day' +
    '&hourly=temperature_2m,weather_code,is_day' +
    '&wind_speed_unit=ms&forecast_days=2&timezone=Asia%2FDushanbe';
=======
    '&current=temperature_2m,weather_code,is_day' +
    '&timezone=Asia%2FDushanbe';
>>>>>>> 07bc0ad928e685cb28bd56726762cd43eaeaee77

  fetch(url)
    .then(function (r) { return r.json(); })
    .then(function (data) {
<<<<<<< HEAD
      render(data);
      try {
        localStorage.setItem(KEY, JSON.stringify({ data: data, ts: Date.now() }));
      } catch (e) {}
    })
    .catch(showError);
=======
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
>>>>>>> 07bc0ad928e685cb28bd56726762cd43eaeaee77
})();