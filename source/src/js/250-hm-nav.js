/* hm-nav: دوال تنقّل صغيرة بدل handlers inline متكررة (tab='x';render();scrollTo(0,0) و date=addD(date,n);render()).
   معرّفة في نفس النطاق العام فبتشوف tab/date/render زي الـ inline handlers بالظبط. */
window.hmGo = function (t) { tab = t; render(); scrollTo(0, 0); };
window.hmDay = function (n) { date = addD(date, n); render(); };
window.hmToday = function () { date = T; render(); };
