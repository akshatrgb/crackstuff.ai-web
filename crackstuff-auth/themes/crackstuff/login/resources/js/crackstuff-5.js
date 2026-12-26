// Brand panel with a question-and-answer preview and a dot field. Decoration only: the form works without it.
(function () {
  var question = "Tell me about a time you improved performance.";
  var answer = "Start with the problem. Say what you measured, the fix you chose, and the result.";

  function start() {
    var login = document.querySelector(".pf-v5-c-login");
    if (!login || login.querySelector(".cs-brand")) return;
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var brand = document.createElement("aside");
    brand.className = "cs-brand";
    brand.innerHTML =
      '<canvas aria-hidden="true"></canvas>' +
      '<div class="cs-logo"><i></i>crackstuff.ai</div>' +
      '<div class="cs-story">' +
      "<h2>Know what to say <span>before they finish asking.</span></h2>" +
      '<div class="cs-call" aria-hidden="true"><header><span class="cs-bars"><b></b><b></b><b></b><b></b><b></b></span></header>' +
      '<p class="cs-line"><strong>Interviewer</strong>' + question + "</p>" +
      '<p class="cs-line"><strong>crackstuff</strong><span class="cs-type"><span class="cs-ghost">' + answer + '</span><span class="cs-live"></span></span></p></div>' +
      "</div>" +
      '<p class="cs-foot">Answers drawn from your resume and the job description.</p>';
    login.prepend(brand);
    document.body.classList.add("cs-ready");

    var registering = !!document.getElementById("kc-register-form");
    if (registering) document.body.classList.add("cs-register");
    var title = document.getElementById("kc-page-title");
    if (title && (registering || document.getElementById("kc-form-login"))) {
      var sub = document.createElement("p");
      sub.className = "cs-sub";
      sub.textContent = registering ? "Set up your interview copilot." : "Sign in to your interview copilot.";
      title.after(sub);
    }
    var hints = { username: registering ? "Choose a username" : "Enter your username", email: "you@example.com",
      password: registering ? "At least 10 characters" : "Enter your password", "password-confirm": "Type it again" };
    Object.keys(hints).forEach(function (id) {
      var field = document.getElementById(id);
      if (field) field.placeholder = hints[id];
    });

    var form = document.getElementById("kc-form-login");
    if (form && new URLSearchParams(window.location.search).has("cs_registered")) {
      var done = document.createElement("p");
      done.className = "cs-done";
      done.setAttribute("role", "status");
      done.textContent = "Account created. Sign in to continue.";
      form.before(done);
      var password = document.getElementById("password");
      if (password) password.focus();
    }

    var live = brand.querySelector(".cs-live");
    var shown = still ? answer.length : 0;
    live.textContent = answer.slice(0, shown);
    if (!still) {
      setInterval(function () {
        shown = shown > answer.length + 90 ? 0 : shown + 1;
        live.textContent = answer.slice(0, shown);
      }, 38);
    }

    var canvas = brand.querySelector("canvas");
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0, cols = 0, rows = 0;
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = brand.clientWidth;
      h = brand.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = w < 600 ? 60 : 100;
      rows = w < 600 ? 24 : 34;
      if (still) draw(1500);
    }
    function draw(ms) {
      var t = ms / 1000;
      ctx.clearRect(0, 0, w, h);
      var focal = Math.max(w, h) * 0.75;
      for (var i = 0; i < cols; i++) {
        var u = i / (cols - 1);
        var x = (u - 0.5) * 26;
        var voice = Math.exp(-Math.pow(x - Math.sin(t * 0.5) * 5, 2) / 8);
        // violet (the interviewer) to green (you)
        ctx.fillStyle = "rgb(" + Math.round(139 - 78 * u) + "," + Math.round(124 + 96 * u) + "," + Math.round(255 - 123 * u) + ")";
        for (var j = 0; j < rows; j++) {
          var z = (j / (rows - 1) - 0.5) * 11;
          var y = Math.sin(x * 0.7 + t * 1.2) * 0.35 + Math.cos(z * 1.1 + t * 0.8) * 0.25 + voice * Math.sin(x * 3.2 - t * 5) * 0.7;
          var depth = 9 - z;
          var scale = focal / depth / 1.25;
          ctx.globalAlpha = Math.min(1, Math.max(0.2, 1 - depth / 18));
          ctx.beginPath();
          ctx.arc(w / 2 + x * scale * 0.9, h * (w < 600 ? 0.5 : 0.7) + (2.2 - y) * scale * (w < 600 ? 0.6 : 0.38), Math.max(1, scale * 0.017), 0, 6.283);
          ctx.fill();
        }
      }
      if (!still) requestAnimationFrame(draw);
    }
    new ResizeObserver(size).observe(brand);
    size();
    if (!still) requestAnimationFrame(draw);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
