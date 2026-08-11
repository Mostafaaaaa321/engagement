/* =====================================================================
   MOSTAFA & RAHMA — ENGAGEMENT INVITATION
   Vanilla JS only. No dependencies, no build step.

   CUSTOMIZE HERE:
     - EVENT_DATE_ISO  → the event date/time used for the countdown
     - ICS event details → see buildICS()
   ===================================================================== */

(function () {
  "use strict";

  /* ---------------------------------------------------------------
     CUSTOMIZE: Date
     The countdown targets local midnight on the event date. Guests
     in any timezone see an accurate countdown to their own midnight
     on 20 September 2026.
     --------------------------------------------------------------- */
  var EVENT_DATE = new Date(2026, 8, 20, 0, 0, 0); // month is 0-indexed: 8 = September

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------------------------------------------------------------
     Ambient floating particles
     --------------------------------------------------------------- */
  function initParticles() {
    if (prefersReducedMotion) return;
    var container = document.getElementById("particles");
    if (!container) return;
    var count = window.innerWidth < 560 ? 10 : 18;

    for (var i = 0; i < count; i++) {
      var p = document.createElement("span");
      p.className = "particle";
      p.style.left = Math.random() * 100 + "vw";
      p.style.animationDuration = 10 + Math.random() * 14 + "s";
      p.style.animationDelay = Math.random() * 12 + "s";
      p.style.opacity = (0.25 + Math.random() * 0.35).toFixed(2);
      container.appendChild(p);
    }
  }

  /* ---------------------------------------------------------------
     Scroll-triggered reveal
     --------------------------------------------------------------- */
  function initReveal() {
    var targets = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      targets.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------------------------------------------------------------
     Countdown
     --------------------------------------------------------------- */
  function initCountdown() {
    var daysEl = document.getElementById("cd-days");
    var hoursEl = document.getElementById("cd-hours");
    var minutesEl = document.getElementById("cd-minutes");
    var secondsEl = document.getElementById("cd-seconds");
    var countdownEl = document.getElementById("countdown");
    var doneEl = document.getElementById("countdownDone");

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    var previous = { d: null, h: null, m: null, s: null };

    function setValue(el, value, key) {
      var padded = String(value).padStart(2, "0");
      if (previous[key] !== value) {
        el.textContent = padded;
        if (!prefersReducedMotion) {
          el.classList.remove("flip");
          // force reflow so the animation can restart
          void el.offsetWidth;
          el.classList.add("flip");
        }
        previous[key] = value;
      }
    }

    function tick() {
      var now = new Date();
      var diff = EVENT_DATE.getTime() - now.getTime();

      if (diff <= 0) {
        if (countdownEl) countdownEl.hidden = true;
        if (doneEl) doneEl.hidden = false;
        clearInterval(timer);
        return;
      }

      var totalSeconds = Math.floor(diff / 1000);
      var days = Math.floor(totalSeconds / 86400);
      var hours = Math.floor((totalSeconds % 86400) / 3600);
      var minutes = Math.floor((totalSeconds % 3600) / 60);
      var seconds = totalSeconds % 60;

      setValue(daysEl, days, "d");
      setValue(hoursEl, hours, "h");
      setValue(minutesEl, minutes, "m");
      setValue(secondsEl, seconds, "s");
    }

    tick();
    var timer = setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------------
     Music toggle — never autoplays; only starts on explicit tap
     --------------------------------------------------------------- */
  function initMusic() {
    var btn = document.getElementById("musicToggle");
    var audio = document.getElementById("bgMusic");
    if (!btn || !audio) return;

    btn.addEventListener("click", function () {
      var isPlaying = btn.getAttribute("aria-pressed") === "true";

      if (isPlaying) {
        audio.pause();
        btn.setAttribute("aria-pressed", "false");
        btn.querySelector(".music-label").textContent = "Music";
        btn.setAttribute("aria-label", "Play background music");
      } else {
        var playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise
            .then(function () {
              btn.setAttribute("aria-pressed", "true");
              btn.querySelector(".music-label").textContent = "Playing";
              btn.setAttribute("aria-label", "Pause background music");
            })
            .catch(function () {
              // No music file uploaded yet, or playback blocked.
              // Fails silently so the page never shows an error.
              btn.setAttribute("aria-pressed", "false");
            });
        }
      }
    });
  }

  /* ---------------------------------------------------------------
     Hello World easter egg
     --------------------------------------------------------------- */
  function initHelloWorld() {
    var btn = document.getElementById("helloBtn");
    var text = document.getElementById("helloText");
    if (!btn || !text) return;

    var revealed = false;

    btn.addEventListener("click", function () {
      if (revealed) return;
      revealed = true;

      text.style.transition = prefersReducedMotion
        ? "none"
        : "opacity 0.3s ease";
      text.style.opacity = "0";

      setTimeout(
        function () {
          text.textContent = "Hello, Forever! ❤️";
          text.style.opacity = "1";
          btn.classList.add("done");

          setTimeout(function () {
            var line = document.createElement("div");
            line.textContent = "Mostafa + Rahma";
            line.style.marginTop = "0.5rem";
            line.style.fontFamily = "var(--font-display)";
            line.style.fontStyle = "italic";
            line.style.opacity = "0";
            line.style.transition = prefersReducedMotion
              ? "none"
              : "opacity 0.6s ease";
            btn.appendChild(line);
            requestAnimationFrame(function () {
              line.style.opacity = "1";
            });
          }, 500);
        },
        prefersReducedMotion ? 0 : 300
      );
    });
  }

  /* ---------------------------------------------------------------
     Hidden coding easter egg — click the </> icon a few times,
     or the terminal card itself, to reveal a secret message.
     --------------------------------------------------------------- */
  function initSecretMessage() {
    var trigger = document.getElementById("easterTrigger");
    var overlay = document.getElementById("secretMessage");
    var closeBtn = document.getElementById("secretClose");
    if (!trigger || !overlay || !closeBtn) return;

    var clickCount = 0;
    var requiredClicks = 3;
    var resetTimer = null;

    function open() {
      overlay.hidden = false;
      closeBtn.focus();
    }
    function close() {
      overlay.hidden = true;
      trigger.focus();
    }

    trigger.addEventListener("click", function () {
      clickCount++;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        clickCount = 0;
      }, 1800);

      if (clickCount >= requiredClicks) {
        clickCount = 0;
        open();
      }
    });

    closeBtn.addEventListener("click", close);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !overlay.hidden) close();
    });

    // Keyboard shortcut alternative: press "m" + "r" in sequence
    var keySequence = "";
    document.addEventListener("keydown", function (e) {
      if (overlay.hidden === false) return;
      if (/^[a-z]$/i.test(e.key)) {
        keySequence = (keySequence + e.key.toLowerCase()).slice(-2);
        if (keySequence === "mr") open();
      }
    });
  }

  /* ---------------------------------------------------------------
     Save the Date — generates an .ics file client-side
     --------------------------------------------------------------- */
  function pad(num) {
    return String(num).padStart(2, "0");
  }

  function buildICS() {
    /* -------------------------------------------------------------
       CUSTOMIZE: ICS event details
       No confirmed time exists yet, so this is created as an
       all-day event. Update start/end below if a time is set later.
       ------------------------------------------------------------- */
    var start = EVENT_DATE; // 2026-09-20
    var end = new Date(start.getTime() + 24 * 60 * 60 * 1000); // next day, all-day event

    var dtStart =
      start.getFullYear() + pad(start.getMonth() + 1) + pad(start.getDate());
    var dtEnd = end.getFullYear() + pad(end.getMonth() + 1) + pad(end.getDate());

    var now = new Date();
    var dtStamp =
      now.getUTCFullYear() +
      pad(now.getUTCMonth() + 1) +
      pad(now.getUTCDate()) +
      "T" +
      pad(now.getUTCHours()) +
      pad(now.getUTCMinutes()) +
      pad(now.getUTCSeconds()) +
      "Z";

    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Mostafa & Rahma//Engagement Invitation//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:mostafa-rahma-engagement-2026@invitation",
      "DTSTAMP:" + dtStamp,
      "DTSTART;VALUE=DATE:" + dtStart,
      "DTEND;VALUE=DATE:" + dtEnd,
      "SUMMARY:Mostafa & Rahma — Engagement",
      "LOCATION:Bride's Home",
      "DESCRIPTION:Join us in celebrating the engagement of Mostafa & Rahma.",
      "END:VEVENT",
      "END:VCALENDAR",
    ];

    return lines.join("\r\n");
  }

  function initSaveDate() {
    var btn = document.getElementById("saveDateBtn");
    if (!btn) return;

    btn.addEventListener("click", function () {
      var icsContent = buildICS();
      var blob = new Blob([icsContent], {
        type: "text/calendar;charset=utf-8",
      });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "Mostafa-Rahma-Engagement.ics";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    });
  }

  /* ---------------------------------------------------------------
     Init
     --------------------------------------------------------------- */
  function init() {
    initParticles();
    initReveal();
    initCountdown();
    initMusic();
    initHelloWorld();
    initSecretMessage();
    initSaveDate();

    // trigger the terminal typing sequence once it scrolls into view
    var terminalCard = document.getElementById("terminalCard");
    if (terminalCard) {
      if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        terminalCard.classList.add("is-visible");
      } else {
        var obs = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                obs.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.35 }
        );
        obs.observe(terminalCard);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
