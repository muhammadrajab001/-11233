
(function () {
  // Настройки
  var LAT = 38.5598;
  var LON = 68.787;

  var CACHE_MIN = 30;
  var HOURS_SHOWN = 6;
  var LOOKAHEAD = 24;

  var KEY = 'weather-card';

  // Иконки погоды
  var ICONS = {
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5',

    moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',

    cloud: 'M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z',

    rain: 'M20 16.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 15.25 M8 13v8 M16 13v8 M12 15v8',

    snow: 'M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25 M8 16h.01 M8 20h.01 M12 18h.01 M12 22h.01 M16 16h.01 M16 20h.01'
  };

  // Тексты погоды на таджикском
  var TEXT = {
    clear: 'Осмони соф',
    cloud: 'Абрнок',
    rain: 'Борон',
    snow: 'Барф'
  };

  function $(id) {
    return document.getElementById(id);
  }

  // Тип погоды по коду WMO
  function iconKind(code, isDay) {
    if (code === 0 || code === 1) {
      return isDay ? 'sun' : 'moon';
    }

    if (code <= 3 || code === 45 || code === 48) {
      return 'cloud';
    }

    if (
      (code >= 71 && code <= 77) ||
      code === 85 ||
      code === 86
    ) {
      return 'snow';
    }

    return 'rain';
  }

  // Группировка погоды
  function group(kind) {
    if (kind === 'sun' || kind === 'moon') {
      return 'clear';
    }

    return kind;
  }

  // Формат температуры
  function fmtTemp(temp) {
    var rounded = Math.round(temp);

    var sign = rounded > 0
      ? '+'
      : rounded < 0
        ? '−'
        : '';

    return sign + Math.abs(rounded) + '°C';
  }

  // Формат времени
  function hhmm(iso) {
    return iso.slice(11, 16);
  }

  // Текущее время Душанбе
  function updateTime() {
    var time = new Intl.DateTimeFormat('tg-TJ', {
      timeZone: 'Asia/Dushanbe',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date());

    $('w-time').textContent = time;
  }

  // Отображение погоды
  function render(data) {
    if (!data.current || !data.hourly) {
      throw new Error('Маълумоти обу ҳаво нодуруст аст');
    }

    var current = data.current;
    var hourly = data.hourly;

    var kind = iconKind(
      current.weather_code,
      current.is_day === 1
    );

    var currentGroup = group(kind);

    // Основная информация
    $('w-icon').setAttribute('d', ICONS[kind]);

    $('w-temp').textContent = fmtTemp(
      current.temperature_2m
    );

    $('w-cond').textContent = TEXT[currentGroup];

    $('w-hum').textContent =
      Math.round(current.relative_humidity_2m) + '%';

    $('w-wind').textContent =
      Math.round(current.wind_speed_10m) + ' м/с';

    $('w-feels').textContent =
      fmtTemp(current.apparent_temperature);

    // Находим ближайший будущий час
    var start = 0;

    while (
      start < hourly.time.length &&
      hourly.time[start] <= current.time
    ) {
      start++;
    }

    // Прогноз изменения погоды
    var summary =
      TEXT[currentGroup] +
      ' — дар 24 соати оянда бетағйир';

    var end = Math.min(
      start + LOOKAHEAD,
      hourly.time.length
    );

    for (var j = start; j < end; j++) {
      var futureKind = iconKind(
        hourly.weather_code[j],
        hourly.is_day[j] === 1
      );

      var futureGroup = group(futureKind);

      if (futureGroup !== currentGroup) {
        summary =
          TEXT[currentGroup] +
          ' то ' +
          hhmm(hourly.time[j]) +
          ', баъд ' +
          TEXT[futureGroup].toLowerCase();

        break;
      }
    }

    $('w-summary').textContent = summary;

    // Прогноз на ближайшие 6 часов
    var html = '';

    for (
      var i = start;
      i < start + HOURS_SHOWN &&
      i < hourly.time.length;
      i++
    ) {
      var hourKind = iconKind(
        hourly.weather_code[i],
        hourly.is_day[i] === 1
      );

      html +=
        '<li>' +
          '<span>' + hhmm(hourly.time[i]) + '</span>' +

          '<svg width="24" height="24" viewBox="0 0 24 24"' +
          ' fill="none" stroke="currentColor"' +
          ' stroke-width="1.8" stroke-linecap="round"' +
          ' stroke-linejoin="round" aria-hidden="true">' +
            '<path d="' + ICONS[hourKind] + '"></path>' +
          '</svg>' +

          '<b>' + fmtTemp(hourly.temperature_2m[i]) + '</b>' +
        '</li>';
    }

    $('w-hours').innerHTML = html;
  }

  // Ошибка загрузки
  function showError() {
    $('w-cond').textContent = 'Маълумот дастрас нест';

    $('w-summary').textContent =
      'Маълумоти обу ҳаво дастрас нест. Лутфан баъдтар кӯшиш кунед.';
  }

  // Проверка кэша
  function loadWeather() {
    try {
      var saved = JSON.parse(
        localStorage.getItem(KEY) || 'null'
      );

      if (
        saved &&
        saved.data &&
        Date.now() - saved.ts < CACHE_MIN * 60000
      ) {
        render(saved.data);
        return;
      }
    } catch (error) {
      console.warn('Cache error:', error);
    }

    // Запрос к Open-Meteo
    var url =
      'https://api.open-meteo.com/v1/forecast' +
      '?latitude=' + LAT +
      '&longitude=' + LON +
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day' +
      '&hourly=temperature_2m,weather_code,is_day' +
      '&wind_speed_unit=ms' +
      '&forecast_days=2' +
      '&timezone=Asia%2FDushanbe';

    fetch(url)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Ошибка получения погоды');
        }

        return response.json();
      })
      .then(function (data) {
        render(data);

        try {
          localStorage.setItem(
            KEY,
            JSON.stringify({
              data: data,
              ts: Date.now()
            })
          );
        } catch (error) {
          console.warn('Не удалось сохранить кэш:', error);
        }
      })
      .catch(function (error) {
        console.error(error);
        showError();
      });
  }

  // Запуск
  updateTime();
  loadWeather();

  // Обновляем время каждую минуту
  setInterval(updateTime, 60000);

})();
