/* حركة الصفحة: ظل الهيدر بعد ما تسكرول، وظهور العناصر مع النزول
   الاتنين اختياريين — الصفحة شغالة تمام من غيرهم. */

(function () {
  "use strict";

  var shatr = document.getElementById("shatr");
  var namozag = document.querySelector(".namozag-bar");

  /* ارتفاع الشريط بيتقاس بالبكسل، عشان الهيدر يثبت تحته بالظبط
     حتى لو الكلام لف على سطرين على شاشة ضيقة. */
  function qisNamozag() {
    if (!namozag) return;
    document.documentElement.style.setProperty("--namozag-h", namozag.offsetHeight + "px");
  }
  qisNamozag();
  window.addEventListener("resize", qisNamozag);

  function ersimShatr() {
    if (!shatr) return;
    shatr.classList.toggle("is-lazzaq", window.scrollY > 12);
  }
  ersimShatr();
  window.addEventListener("scroll", ersimShatr, { passive: true });

  /* الظهور التدريجي: العناصر اللي في الشاشة من الأول ما بتستناش سكرول */
  var yetla3 = document.querySelectorAll(".fasl__head, .hamasa__fig, .hamasa__txt, .dafaa, .makan__card, .makan__side, .hikaya__quote, .hikaya__fig");

  if (!("IntersectionObserver" in window)) return;

  var moraqeb = new IntersectionObserver(function (madkhalat) {
    madkhalat.forEach(function (m) {
      if (m.isIntersecting) {
        m.target.classList.add("is-zahir");
        moraqeb.unobserve(m.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  Array.prototype.forEach.call(yetla3, function (el) {
    el.classList.add("tala3");
    moraqeb.observe(el);
  });

  /* أمان: لو المراقب ما اشتغلش لأي سبب، كل حاجة تظهر بعد شوية.
     المحتوى مايستناش الأنيميشن عشان يبان. */
  setTimeout(function () {
    Array.prototype.forEach.call(yetla3, function (el) { el.classList.add("is-zahir"); });
  }, 1500);
})();

