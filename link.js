/* The page behind a SomaFlo link (core/model SomaLinks): opens the app, or says what to do without it.
   It asks no server about the person or the work: the names are shown by the app to those signed in. */
(function () {
  "use strict";
  var TEXTS = {
    ru: {
      u: ["Профиль в SomaFlo", "Открой его в приложении, чтобы посмотреть и добавить в друзья"],
      p: ["Программа тренировок", "Открой её в приложении, чтобы посмотреть и забрать себе"],
      r: ["Рецепт в SomaFlo", "Открой его в приложении, чтобы посмотреть и забрать себе"],
      none: ["Ссылка не работает", "Попроси прислать её ещё раз"],
      open: "Открыть в SomaFlo",
      noApp: "SomaFlo на этом телефоне не найден",
      noAppCode: "SomaFlo на этом телефоне не найден. Код пригодится, когда поставишь приложение: Сообщество, Друзья, поле для кода",
      phone: "SomaFlo работает на Android. Открой ссылку на телефоне с приложением",
      code: "Код друга", copy: "Копировать", copied: "Скопирован", more: "Что такое SomaFlo"
    },
    en: {
      u: ["A SomaFlo profile", "Open it in the app to see it and add a friend"],
      p: ["A training program", "Open it in the app to see it and take a copy"],
      r: ["A SomaFlo recipe", "Open it in the app to see it and take a copy"],
      none: ["This link does not work", "Ask to send it once more"],
      open: "Open in SomaFlo",
      noApp: "SomaFlo is not found on this phone",
      noAppCode: "SomaFlo is not found on this phone. Keep the code for later: Community, Friends, the code field",
      phone: "SomaFlo runs on Android. Open the link on the phone with the app",
      code: "Friend code", copy: "Copy", copied: "Copied", more: "What is SomaFlo"
    }
  };
  var ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  var CODE = /^soma-\d{8}$/;
  var language = (navigator.language || "").toLowerCase();
  var text = /^(ru|uk|be|kk)/.test(language) ? TEXTS.ru : TEXTS.en;

  // Both forms work: /u/?soma-12345678 and /u/soma-12345678 (the second one is served by 404.html).
  var path = location.pathname.split("/").filter(Boolean);
  var section = (path[0] || "").toLowerCase();
  var query = location.search.slice(1).split("&")[0].replace(/=$/, "");
  var key = (path[1] && path[1] !== "index.html" ? path[1] : query).toLowerCase();
  var isCode = section === "u" && CODE.test(key);
  var isValid = isCode || (/^[upr]$/.test(section) && ID.test(key));
  var isAndroid = /android/i.test(navigator.userAgent);
  var isAppMissing = location.hash === "#noapp";

  var show = function (id, value) {
    var element = document.getElementById(id);
    element.hidden = !value;
    if (value) element.textContent = value;
  };
  var title = isValid ? text[section] : text.none;
  document.documentElement.lang = text === TEXTS.ru ? "ru" : "en";
  document.title = title[0];
  show("title", title[0]);
  show("lead", title[1]);
  show("more", text.more);
  if (!isValid) return;

  if (isAndroid) {
    var fallback = location.origin + "/" + section + "/?" + key + "#noapp";
    var open = document.getElementById("open");
    open.href = "intent://" + section + "/" + key + "#Intent;scheme=somaflo;S.browser_fallback_url=" +
      encodeURIComponent(fallback) + ";end";
    show("open", text.open);
    if (isAppMissing) show("hint", isCode ? text.noAppCode : text.noApp);
  } else {
    show("hint", text.phone);
  }
  if (isCode) {
    var code = document.getElementById("code");
    code.hidden = false;
    show("code-label", text.code);
    show("code-value", key.toUpperCase());
    show("code-copy", text.copy);
    code.addEventListener("click", function () {
      navigator.clipboard.writeText(key.toUpperCase()).then(function () { show("code-copy", text.copied); });
    });
  }
})();
