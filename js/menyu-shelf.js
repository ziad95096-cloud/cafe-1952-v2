/* رف المنيو: تصنيفات + طلب بيتبعت واتساب
   الأصناف نفسها مكتوبة في الـ HTML (بتشتغل من غير جافاسكريبت وبتتفهرس)،
   والملف ده بيقراها وبيضيف عليها الفلترة والطلب. السعر المصدر بتاعه
   data-price عشان الحساب، واللي مكتوب في الشاشة أرقام عربية. */

(function () {
  "use strict";

  var JAWAL = (document.body.dataset.wa || "").trim();

  var kolElsotoor = document.querySelectorAll(".sanf");
  if (!kolElsotoor.length) return;

  var raft = document.querySelectorAll("[data-raft]");
  var talab = {};   /* الاسم => { price, qty } */

  var traya = document.querySelector("[data-traya]");
  var trayaCount = document.querySelector("[data-traya-count]");
  var trayaSum = document.querySelector("[data-traya-sum]");
  var sheet = document.querySelector("[data-talab]");
  var sheetList = document.querySelector("[data-talab-list]");
  var sheetTotal = document.querySelector("[data-talab-total]");

  function ar(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  function esm(el) { return el.querySelector("h4").textContent.trim(); }
  function se3r(el) { return +el.dataset.price; }

  /* ---------- عدّادات التصنيفات ---------- */
  Array.prototype.forEach.call(raft, function (tab) {
    var cat = tab.dataset.raft;
    var n = cat === "kol" ? kolElsotoor.length : document.querySelectorAll('.sanf[data-cat="' + cat + '"]').length;
    var i = tab.querySelector("[data-count]");
    if (i) i.textContent = ar(n);
  });

  /* ---------- فلترة التصنيفات ---------- */
  Array.prototype.forEach.call(raft, function (tab) {
    tab.addEventListener("click", function () {
      var cat = tab.dataset.raft;
      Array.prototype.forEach.call(raft, function (t) {
        var on = t === tab;
        t.classList.toggle("is-on", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      Array.prototype.forEach.call(kolElsotoor, function (li) {
        li.classList.toggle("is-makhfi", cat !== "kol" && li.dataset.cat !== cat);
      });
      Array.prototype.forEach.call(document.querySelectorAll("[data-head]"), function (h) {
        h.style.display = (cat === "kol" || h.dataset.head === cat) ? "" : "none";
      });
    });
  });

  /* ---------- حساب الطلب ---------- */
  function ijma3() {
    var n = 0, s = 0;
    Object.keys(talab).forEach(function (k) { n += talab[k].qty; s += talab[k].qty * talab[k].price; });
    return { n: n, sum: s };
  }

  function ersimTraya() {
    var t = ijma3();
    trayaCount.textContent = ar(t.n) + " " + (t.n === 1 ? "صنف" : "أصناف");
    trayaSum.textContent = ar(t.sum) + " ج";
    traya.hidden = t.n === 0;
    document.body.classList.toggle("is-traya", t.n > 0);
    /* بنستنى فريم عشان الانتقال يشتغل بعد ما العنصر يظهر */
    requestAnimationFrame(function () { traya.classList.toggle("is-fateh", t.n > 0); });
  }

  function ersimSheet() {
    sheetList.innerHTML = "";
    var keys = Object.keys(talab);
    if (!keys.length) {
      var farigh = document.createElement("li");
      farigh.textContent = "الطلب فاضي. اختار من المنيو فوق.";
      sheetList.appendChild(farigh);
    }
    keys.forEach(function (k) {
      var row = talab[k];
      var li = document.createElement("li");

      var qty = document.createElement("div");
      qty.className = "qty";
      var minus = document.createElement("button");
      minus.type = "button"; minus.textContent = "−";
      minus.setAttribute("aria-label", "قلل " + k);
      minus.addEventListener("click", function () { zayed(k, -1); });
      var num = document.createElement("b");
      num.textContent = ar(row.qty);
      var plus = document.createElement("button");
      plus.type = "button"; plus.textContent = "+";
      plus.setAttribute("aria-label", "زود " + k);
      plus.addEventListener("click", function () { zayed(k, 1); });
      qty.append(minus, num, plus);

      var name = document.createElement("span");
      name.textContent = k;

      var sum = document.createElement("span");
      sum.className = "line-sum";
      sum.textContent = ar(row.qty * row.price) + " ج";

      var drop = document.createElement("button");
      drop.type = "button"; drop.className = "drop"; drop.textContent = "شيل";
      drop.addEventListener("click", function () { delete talab[k]; ersimSheet(); ersimTraya(); });

      li.append(qty, name, sum, drop);
      sheetList.appendChild(li);
    });
    sheetTotal.textContent = ar(ijma3().sum) + " ج";
  }

  function zayed(k, delta) {
    if (!talab[k]) return;
    talab[k].qty += delta;
    if (talab[k].qty <= 0) delete talab[k];
    ersimSheet();
    ersimTraya();
  }

  /* ---------- نص الواتساب ---------- */
  function talabText() {
    var lines = ["طلب من كافيه ١٩٥٢"];
    Object.keys(talab).forEach(function (k) {
      var r = talab[k];
      lines.push("• " + ar(r.qty) + " × " + k + " — " + ar(r.qty * r.price) + " ج");
    });
    lines.push("الإجمالي: " + ar(ijma3().sum) + " ج");
    lines.push("(الطلب من الموقع)");
    return lines.join("\n");
  }

  function eftahWhatsApp(text) {
    /* wa.me ما بتحبش %0A في بعض المتصفحات القديمة، encodeURIComponent آمن */
    var url = "https://wa.me/" + JAWAL + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");
  }

  /* ---------- الأحداث ---------- */
  Array.prototype.forEach.call(kolElsotoor, function (li) {
    var btn = li.querySelector("[data-add]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var k = esm(li);
      if (!talab[k]) talab[k] = { price: se3r(li), qty: 0 };
      talab[k].qty += 1;
      ersimTraya();
      if (!sheet.hidden) ersimSheet();

      btn.classList.add("is-fi");
      var asl = btn.textContent;
      btn.textContent = "✓ اتضاف";
      setTimeout(function () { btn.classList.remove("is-fi"); btn.textContent = asl; }, 1100);
    });
  });

  if (traya) {
    document.querySelector("[data-traya-see]").addEventListener("click", function () {
      ersimSheet();
      sheet.hidden = false;
      document.body.style.overflow = "hidden";
      var x = sheet.querySelector("[data-talab-close]");
      if (x) x.focus();
    });

    document.querySelector("[data-traya-send]").addEventListener("click", function () {
      if (!ijma3().n) return;
      eftahWhatsApp(talabText());
    });
  }

  if (sheet) {
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet) sufoor();
    });
    sheet.querySelector("[data-talab-close]").addEventListener("click", sufoor);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !sheet.hidden) sufoor();
    });
    sheet.querySelector("[data-talab-send]").addEventListener("click", function () {
      if (!ijma3().n) return;
      eftahWhatsApp(talabText());
    });
    sheet.querySelector("[data-talab-clear]").addEventListener("click", function () {
      talab = {};
      ersimSheet();
      ersimTraya();
    });
  }

  function sufoor() {
    sheet.hidden = true;
    document.body.style.overflow = "";
  }

  ersimTraya();

  /* TODO(زياد): لما يبقى فيه مخزون حقيقي، نعلّم على الأصناف اللي خلصت
     بدل ما نسيبها قابلة للإضافة. */
})();
