(function(){
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  document.body.classList.add('ready');

  /* data saver: swap video for poster */
  var conn = navigator.connection || {};
  if (conn.saveData) {
    document.querySelectorAll('video').forEach(function(v){ v.removeAttribute('autoplay'); v.pause(); v.remove(); });
  }
  if (rm) {
    document.querySelectorAll('video').forEach(function(v){ v.removeAttribute('autoplay'); v.pause(); });
  }

  /* hero slow push + band parallax */
  var heroVid = document.getElementById('heroVid');
  var hero = document.querySelector('.hero-film');
  var pImg = document.querySelector('.parallax img');
  var ticking = false;
  function onScroll(){
    var y = window.scrollY;
    if (heroVid && !rm && y < window.innerHeight * 1.2) {
      heroVid.style.transform = 'scale(1.06) translateY(' + (y * 0.06) + 'px)';
    }
    if (pImg) {
      var r = pImg.parentElement.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        var p = (r.top - window.innerHeight / 2) / window.innerHeight;
        pImg.style.transform = 'translateY(' + (p * -26).toFixed(1) + 'px) scale(1.04)';
      }
    }
    ticking = false;
  }
  window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
  onScroll();

  /* reveals */
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !rm) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, {rootMargin:'0px 0px -12% 0px', threshold:0.12});
    items.forEach(function(el){ io.observe(el); });
  } else {
    items.forEach(function(el){ el.classList.add('in'); });
  }

  /* count-up */
  var nums = document.querySelectorAll('[data-count]');
  function countUp(el){
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var sep = el.getAttribute('data-sep');
    var start = performance.now(), dur = 900;
    function frame(t){
      var k = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      var v = Math.round(target * e);
      el.textContent = (sep ? v.toLocaleString('en-IN') : v) + suffix;
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window && !rm) {
    var io2 = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ countUp(e.target); io2.unobserve(e.target); } });
    }, {threshold:0.6});
    nums.forEach(function(el){ io2.observe(el); });
  }

  /* page fade between internal pages */
  if (!rm) {
    document.addEventListener('click', function(ev){
      var a = ev.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (a.target === '_blank' || href.charAt(0) === '#' || href.indexOf('http') === 0 || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return;
      if (!/\.html?$/.test(href)) return;
      ev.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(function(){ window.location.href = href; }, 220);
    });
    window.addEventListener('pageshow', function(){ document.body.classList.remove('leaving'); });
  }
})();

/* compact sticky nav */
(function(){
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var last = 0;
  window.addEventListener('scroll', function(){
    var y = window.scrollY;
    if (y > 120 && !nav.classList.contains('compact')) nav.classList.add('compact');
    if (y < 60 && nav.classList.contains('compact')) nav.classList.remove('compact');
    last = y;
  }, {passive:true});
})();

/* word-by-word display headings */
(function(){
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (rm || !('IntersectionObserver' in window)) return;
  var heads = document.querySelectorAll('h2.serif, h1.serif');
  heads.forEach(function(h){
    if (h.children.length) return;
    var words = h.textContent.trim().split(/\s+/);
    h.classList.add('wsplit');
    h.innerHTML = words.map(function(w,i){
      return '<span class="w"><i style="transition-delay:' + (i*45) + 'ms">' + w + '</i></span>';
    }).join(' ');
  });
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:0.35});
  heads.forEach(function(h){ io.observe(h); });
})();
