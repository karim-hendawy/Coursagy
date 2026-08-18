(function () {
  // Counter animation: reads data-target, data-decimals, data-prefix, data-shorten
  function formatValue(value, decimals, shorten) {
    if (shorten && Math.abs(value) >= 1000) {
      // show as K with at most one decimal when needed
      var v = value / 1000;
      return (v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)) + 'K';
    }
    if (decimals > 0) return value.toFixed(decimals);
    return Math.round(value).toLocaleString();
  }

  function animateStat(el) {
    var target = parseFloat(el.getAttribute('data-target')) || 0;
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var shorten = el.getAttribute('data-shorten') === 'true';
    var duration = 2500; // ms (slower)

    var start = null;
    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      // easeOutCubic
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = target * eased;
      var display = formatValue(current, decimals, shorten);
      el.textContent = prefix + display;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        // ensure final value
        var final = prefix + (shorten && target >= 1000 ? (target / 1000 % 1 === 0 ? (target/1000).toFixed(0) + 'K' : (target/1000).toFixed(1) + 'K') : (decimals ? target.toFixed(decimals) : Math.round(target).toLocaleString()));
        el.textContent = final;
        // remove animating class after a short delay so the pop finishes
        setTimeout(function () {
          el.classList.remove('is-animating');
        }, 300);
      }
    }
    window.requestAnimationFrame(step);
  }

  function initCounters() {
    var stats = document.querySelectorAll('.statNumber[data-target]');
    if (!stats.length) return;

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateStat(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    stats.forEach(function (el) {
      // reset initial text
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      el.textContent = decimals > 0 ? (0).toFixed(decimals) : '0';
      observer.observe(el);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCounters);
  } else {
    initCounters();
  }
})();
