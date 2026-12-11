/* حجز الترابيزة في تلات خطوات
   الخطوات بتتبني من مواعيد العمل اللي في smouha-hours.js، عشان ما نحجزش
   في وقت المكان مقفول. آخر خطوة بتفتح واتساب برسالة جاهزة، والرد عليها
   هو تأكيد الحجز. */

(function () {
  "use strict";

  var JAWAL = (document.body.dataset.wa || "").trim();
  var S = window.SMOUHA;
  if (!S) return;

  var box = document.querySelector("[data-hagz]");
  if (!box) return;

  var form = box.querySelector("[data-hagz-form]");
  var steps = box.querySelectorAll("[data-step]");
  var dots = box.querySelectorAll("[data-step-dot]");
  var daysBox = box.querySelector("[data-days]");
  var timesBox = box.querySelector("[data-times]");
  var timeHint = box.querySelector("[data-time-hint]");
  var khulasaLine = box.querySelector("[data-khulasa-line]");
  var formHint = box.querySelector("[data-form-hint]");

  var hal = { guests: 0, day: null, time: null, name: "", phone: "", note: "" };
  var ayyam = [];

  /* ---------- بناء الأيام: ٧ أيام من النهاردة ---------- */
  function ebniAyyam() {
    var now = new Date();
    ayyam = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      ayyam.push({
        offset: i,
        date: d,
        dow: d.getDay(),
        slots: mawaidElYom(d.getDay(), i === 0 ? S.dilwaqti() : -1)
      });
    }

    daysBox.innerHTML = "";
    ayyam.forEach(function (y) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset.day = y.offset;
      b.disabled = y.slots.length === 0;
      var nom = document.createElement("b");
      nom.textContent = y.offset === 0 ? "النهاردة" : y.offset === 1 ? "بكرة" : S.YOM[y.dow];
      var tarikh = document.createElement("small");
      tarikh.textContent = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long" }).format(y.date);
      b.append(nom, tarikh);
      b.addEventListener("click", function () { ekhtarYom(y.offset); });
      daysBox.appendChild(b);
    });

    /* لو النهاردة مافيهوش مواعيد فاضلة، بنقف على أول يوم فيه */
    var awel = ayyam.find(function (y) { return y.slots.length; });
    if (awel) ekhtarYom(awel.offset);
  }

  /* المواعيد المتاحة في يوم معين. لو اليوم ده هو النهاردة، بنشيل اللي عدّى
     وبنطلب ٢٠ دقيقة على الأقل قبل الميعاد. */
  function mawaidElYom(dow, nowMin) {
    var w = S.MAWAID[dow];
    if (!w) return [];
    var out = [];
    for (var m = w[0]; m <= w[1] - 30; m += 30) {
      if (nowMin >= 0 && m < nowMin + 20) continue;
      out.push(m);
    }
    return out;
  }

  function ekhtarYom(offset) {
    hal.day = offset;
    hal.time = null;
    Array.prototype.forEach.call(daysBox.children, function (b) {
      b.classList.toggle("is-on", +b.dataset.day === offset);
    });
    var y = ayyam[offset];
    timesBox.innerHTML = "";
    y.slots.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset.time = m;
      b.textContent = S.waqt(m);
      b.addEventListener("click", function () { ekhtarWaqt(m); });
      timesBox.appendChild(b);
    });
    timeHint.classList.remove("is-ghalat");
    timeHint.textContent = y.slots.length
      ? "المواعيد المتاحة على حسب مواعيد العمل في اليوم ده."
      : "مفيش مواعيد فاضلة في اليوم ده. اختار يوم تاني.";
    ersimKhulasa();
  }

  function ekhtarWaqt(m) {
    hal.time = m;
    Array.prototype.forEach.call(timesBox.children, function (b) {
      b.classList.toggle("is-on", +b.dataset.time === m);
    });
    ersimKhulasa();
  }

  /* ---------- الخطوات ---------- */
  function ru7(step) {
    Array.prototype.forEach.call(steps, function (f) {
      f.classList.toggle("is-on", +f.dataset.step === step);
    });
    Array.prototype.forEach.call(dots, function (d) {
      var n = +d.dataset.stepDot;
      d.classList.toggle("is-on", n === step);
      d.classList.toggle("is-khallas", n < step);
    });
    var f = box.querySelector('[data-step="' + step + '"]');
    if (f) {
      var first = f.querySelector("input, .chip");
      if (first) first.focus({ preventScroll: true });
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  /* ---------- الملخص ---------- */
  function ersimKhulasa() {
    var parts = [];
    if (hal.guests) parts.push(S.beAr(hal.guests) + (hal.guests === 1 ? " فرد" : " أفراد"));
    if (hal.day !== null) {
      var y = ayyam[hal.day];
      var tarikh = new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long" }).format(y.date);
      parts.push(tarikh);
    }
    if (hal.time !== null) parts.push(S.waqt(hal.time));
    khulasaLine.textContent = parts.length ? parts.join(" · ") : "لسه ما اخترتش حاجة.";
  }

  /* ---------- الواتساب ---------- */
  function hagzText() {
    var y = ayyam[hal.day];
    var tarikh = new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long" }).format(y.date);
    var lines = [
      "حجز ترابيزة في كافيه ١٩٥٢",
      "عدد الأفراد: " + S.beAr(hal.guests),
      "اليوم: " + tarikh,
      "الساعة: " + S.waqt(hal.time)
    ];
    if (hal.name) lines.push("الاسم: " + hal.name);
    if (hal.phone) lines.push("الموبايل: " + hal.phone);
    if (hal.note) lines.push("ملاحظة: " + hal.note);
    return lines.join("\n");
  }

  function ghalat(msg) {
    formHint.hidden = false;
    formHint.textContent = msg;
    formHint.classList.add("is-ghalat");
  }

  /* ---------- الأحداث ---------- */
  box.querySelectorAll("[data-guest]").forEach(function (b) {
    b.addEventListener("click", function () {
      hal.guests = +b.dataset.guest;
      box.querySelectorAll("[data-guest]").forEach(function (x) {
        x.classList.toggle("is-on", x === b);
      });
      ersimKhulasa();
      formHint.hidden = true;
    });
  });

  box.querySelectorAll("[data-next]").forEach(function (b) {
    b.addEventListener("click", function () {
      var target = +b.dataset.next;
      if (target === 2 && !hal.guests) return ghalat("اختار عدد الأفراد الأول.");
      if (target === 3 && (hal.day === null || hal.time === null)) return ghalat("اختار اليوم والساعة.");
      formHint.hidden = true;
      ru7(target);
    });
  });

  box.querySelectorAll("[data-back]").forEach(function (b) {
    b.addEventListener("click", function () { formHint.hidden = true; ru7(+b.dataset.back); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    hal.name = (fd.get("name") || "").trim();
    hal.phone = (fd.get("phone") || "").trim();
    hal.note = (fd.get("note") || "").trim();

    if (!hal.guests) return ghalat("اختار عدد الأفراد.");
    if (hal.day === null || hal.time === null) return ghalat("اختار اليوم والساعة.");
    if (hal.name.length < 2) {
      form.querySelector('[name="name"]').classList.add("is-ghalat");
      return ghalat("اكتب اسم الحجز، عشان نعرف ننده عليك.");
    }

    var url = "https://wa.me/" + JAWAL + "?text=" + encodeURIComponent(hagzText());
    window.open(url, "_blank", "noopener");

    formHint.hidden = false;
    formHint.classList.remove("is-ghalat");
    formHint.innerHTML = "لو الواتساب ما فتحش لوحده، اضغط على اللينك ده: ";
    var a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "فتح الحجز على واتساب";
    a.style.color = "inherit";
    a.style.textDecoration = "underline";
    formHint.appendChild(a);
  });

  /* شيل علامة الغلط أول ما يكتب */
  form.querySelectorAll("input").forEach(function (i) {
    i.addEventListener("input", function () {
      i.classList.remove("is-ghalat");
      formHint.hidden = true;
    });
  });

  ebniAyyam();
  ersimKhulasa();

  /* TODO(زياد): لو المكان بياخد حجوزات من تطبيق تاني، لازم نمنع نفس
     الوقت هنا كمان. دلوقتي مفيش مصدر مواعيد مشغولة. */
})();
