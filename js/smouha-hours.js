/* مواعيد سموحة وحالة الفتح
   كل حاجة ليها علاقة بالوقت بتتحسب من الكائن ده: الحالة في الهيدر، سطر
   «النهاردة» في جدول المواعيد، ومواعيد الحجز في hagz-steps.js.
   لو المواعيد اتغيرت، بتتغير هنا بس. */

(function () {
  "use strict";

  var YOM = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];

  /* [وقت الفتح، وقت القفل] بالدقايق من نص الليل. القفل بعد ١٤٤٠ يعني بعد
     نص الليل — الجمعة بنقفل ١ ص، فالرقم بيزيد عن اليوم. */
  var MAWAID = {
    6: [450, 1440],   // السبت ٧:٣٠ ص – ١٢ م
    0: [450, 1440],   // الأحد
    1: [450, 1440],   // الاتنين
    2: [450, 1440],   // التلات
    3: [450, 1440],   // الأربع
    4: [450, 1440],   // الخميس
    5: [540, 1500]    // الجمعة ٩:٠٠ ص – ١:٠٠ ص
  };

  var ARQAM = "٠١٢٣٤٥٦٧٨٩";

  function beAr(n) {
    return String(n).replace(/\d/g, function (d) { return ARQAM[+d]; });
  }

  /* ١٤٤٠ دقيقة = ١٢ بالليل، بنكتبها بالكلام لأن «٠:٠٠» بتلخبط الناس */
  function waqt(min) {
    var m = min % 1440;
    var h = Math.floor(m / 60);
    var mm = m % 60;
    var nus = h < 12 ? "ص" : "م";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    /* الساعة الكاملة بتتكتب «١٢ بالليل» مش «١٢:٠٠ م» — أقرب لكلام الناس */
    if (m === 0) return "١٢ بالليل";
    if (mm === 0) return beAr(h12) + " " + nus;
    return beAr(h12) + ":" + (mm < 10 ? "٠" + beAr(mm) : beAr(mm)) + " " + nus;
  }

  function dilwaqti() {
    var d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }

  /* بنشوف امبارح كمان، لأن الجمعة بتقفل بعد نص الليل */
  function fatehDilwaqti(now) {
    var d = new Date();
    var naharda = MAWAID[d.getDay()];
    if (naharda && now >= naharda[0] && now < Math.min(naharda[1], 1440)) return true;
    var embareh = MAWAID[(d.getDay() + 6) % 7];
    if (embareh && embareh[1] > 1440 && now + 1440 < embareh[1]) return true;
    return false;
  }

  function awelFateh(now) {
    var d = new Date();
    for (var i = 0; i < 8; i++) {
      var w = MAWAID[(d.getDay() + i) % 7];
      if (!w) continue;
      if (i === 0 && now < w[0]) return { yom: i, waqt: w[0] };
      if (i > 0) return { yom: i, waqt: w[0] };
    }
    return null;
  }

  /* حالة الهيدر */
  function ersimHala() {
    var el = document.querySelector("[data-hala]");
    if (!el) return;
    var now = dilwaqti();
    var txt = el.querySelector(".hala__txt");
    var d = new Date();

    if (fatehDilwaqti(now)) {
      el.classList.add("is-fateh");
      el.classList.remove("is-afel");
      var w = MAWAID[d.getDay()];
      var k = w[1] > 1440 ? w[1] - 1440 : w[1];
      txt.textContent = "فاتحين لحد " + waqt(k);
    } else {
      el.classList.add("is-afel");
      el.classList.remove("is-fateh");
      var n = awelFateh(now);
      txt.textContent = n
        ? "مقفولين · بنفتح " + (n.yom === 0 ? "دلوقتي" : n.yom === 1 ? "بكرة" : YOM[(d.getDay() + n.yom) % 7]) + " " + waqt(n.waqt)
        : "مقفولين";
    }
  }

  /* سطر النهاردة في جدول المواعيد + سطر «بنفتح بكرة» */
  function ersimMawaid() {
    var d = new Date();
    var now = dilwaqti();
    var sotoor = document.querySelectorAll("[data-mawaid] tr[data-day]");
    Array.prototype.forEach.call(sotoor, function (tr) {
      if (+tr.dataset.day === d.getDay()) tr.classList.add("is-naharda");
    });

    var note = document.querySelector("[data-next-open]");
    if (!note) return;
    var w = MAWAID[d.getDay()];
    if (fatehDilwaqti(now)) {
      var k = w[1] > 1440 ? w[1] - 1440 : w[1];
      var baqi = (w[1] - now);
      note.textContent = "فاتحين دلوقتي، وبنسكّر " + waqt(k) +
        (baqi < 90 ? " — يعني باقي أقل من ساعة ونص." : ".");
    } else {
      var n = awelFateh(now);
      note.textContent = n
        ? "مقفولين دلوقتي. بنفتح " + (n.yom === 1 ? "بكرة " : "") + waqt(n.waqt) + "."
        : "مقفولين دلوقتي.";
    }
  }

  window.SMOUHA = {
    YOM: YOM,
    MAWAID: MAWAID,
    beAr: beAr,
    waqt: waqt,
    fatehDilwaqti: fatehDilwaqti,
    dilwaqti: dilwaqti
  };

  ersimHala();
  ersimMawaid();
  /* الحالة بتتحدث كل دقيقة؛ الصفحة ممكن تفضل مفتوحة على ترابيزة */
  setInterval(function () { ersimHala(); ersimMawaid(); }, 60000);
})();
