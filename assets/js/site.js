/**
 * Amir Abdulsalam — site behaviour.
 * No dependencies. Each effect is gated by SITE_CONFIG.motion.<name>.
 */
(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var motion = cfg.motion || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var root = document.documentElement;

  function on(name) {
    return motion[name] !== false && !reduce;
  }
  function clean(v) {
    return typeof v === "string" ? v.trim() : "";
  }

  /* ---------- motion classes ---------- */
  Object.keys(motion).forEach(function (name) {
    if (motion[name] !== false && !reduce) root.classList.add("fx-" + name);
  });

  /* ---------- toast ---------- */
  var toastHost = null;
  function toast(msg) {
    if (!toastHost) {
      toastHost = document.createElement("div");
      toastHost.className = "toasts";
      toastHost.setAttribute("role", "status");
      toastHost.setAttribute("aria-live", "polite");
      document.body.appendChild(toastHost);
    }
    var el = document.createElement("div");
    el.className = "toast";
    el.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
    var span = document.createElement("span");
    span.textContent = msg;
    el.appendChild(span);
    toastHost.appendChild(el);
    setTimeout(function () {
      el.classList.add("is-out");
      setTimeout(function () {
        el.remove();
      }, 240);
    }, 2400);
  }

  /* ---------- clipboard ---------- */
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard
        .writeText(text)
        .then(function () {
          return true;
        })
        .catch(function () {
          return legacyCopy(text);
        });
    }
    return Promise.resolve(legacyCopy(text));
  }

  /* ---------- contact wiring ---------- */
  function waUrl(text) {
    var num = clean(cfg.whatsapp) || "2349046048471";
    return (
      "https://wa.me/" +
      num +
      "?text=" +
      encodeURIComponent(text || cfg.whatsappGreeting || "Hello Amir.")
    );
  }

  function initContact() {
    var greeting =
      clean(cfg.whatsappGreeting) ||
      "Hello Amir — I'd like to talk about a website.";
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = waUrl(greeting);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });

    var email = clean(cfg.email);
    document.querySelectorAll("[data-email-row]").forEach(function (row) {
      if (!email) {
        row.remove();
        return;
      }
      row.hidden = false;
      var link = row.querySelector("[data-email-link]");
      if (link) {
        link.href = "mailto:" + email;
        link.textContent = email;
      }
    });
    if (!email)
      console.info(
        "[site] No email set. Add it in assets/js/config.js to show email contact and enable the email button.",
      );

    var projects = cfg.projects || {};
    Object.keys(projects).forEach(function (key) {
      var p = projects[key] || {};
      var card = document.querySelector("[data-project='" + key + "']");
      if (!card || !clean(p.screenshot)) return;
      var fig = document.createElement("figure");
      fig.className = "project__shot";
      var img = document.createElement("img");
      img.src = clean(p.screenshot);
      img.alt = clean(p.alt) || key + " screenshot";
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 1200;
      img.height = 750;
      fig.appendChild(img);
      card.appendChild(fig);
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.getElementById("nav");
    if (!toggle || !nav) return;

    function set(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      var t = toggle.querySelector(".nav-toggle__text");
      if (t) t.textContent = open ? "Close" : "Menu";
    }
    toggle.addEventListener("click", function () {
      set(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) set(false);
    });
    document.addEventListener("keydown", function (e) {
      if (
        e.key === "Escape" &&
        toggle.getAttribute("aria-expanded") === "true"
      ) {
        set(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (
        toggle.getAttribute("aria-expanded") === "true" &&
        !e.target.closest(".site-head")
      )
        set(false);
    });
    var mq = window.matchMedia("(min-width: 901px)");
    if (mq.addEventListener)
      mq.addEventListener("change", function () {
        if (mq.matches) set(false);
      });
  }

  /* ---------- progress + spy ---------- */
  function initScroll() {
    var bar = document.querySelector("[data-progress]");
    if (bar && on("progress")) {
      var ticking = false;
      var draw = function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width =
          (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + "%";
        ticking = false;
      };
      window.addEventListener(
        "scroll",
        function () {
          if (!ticking) {
            ticking = true;
            requestAnimationFrame(draw);
          }
        },
        { passive: true },
      );
      window.addEventListener("resize", draw);
      draw();
    }

    if (!("IntersectionObserver" in window)) return;
    var links = [].slice.call(document.querySelectorAll("[data-spy]"));
    if (!links.length) return;
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (l) {
            if (l.getAttribute("data-spy") === entry.target.id)
              l.setAttribute("aria-current", "true");
            else l.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    links.forEach(function (l) {
      var s = document.getElementById(l.getAttribute("data-spy"));
      if (s) spy.observe(s);
    });
  }

  /* ---------- reveals + rolls ---------- */
  function initReveals() {
    var items = [].slice.call(
      document.querySelectorAll(".reveal, [data-stagger], [data-milestones]"),
    );
    var rolls = [].slice.call(document.querySelectorAll("[data-roll]"));

    function settle(el) {
      el.classList.add("in");
      if (on("rolls") && el.hasAttribute("data-roll")) roll(el);
      var child = el.querySelector ? el.querySelector("[data-roll]") : null;
      if (on("rolls") && child) roll(child);
    }

    if (!("IntersectionObserver" in window) || !on("reveal")) {
      items.forEach(function (el) {
        el.classList.add("in");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            settle(e.target);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    items.forEach(function (el) {
      io.observe(el);
    });
    rolls.forEach(function (el) {
      if (!el.closest(".reveal")) io.observe(el);
    });
  }

  function roll(el) {
    if (el.dataset.rolled) return;
    el.dataset.rolled = "1";
    var final = el.textContent.trim();
    var frames = 5,
      i = 0;
    var id = setInterval(function () {
      i++;
      if (i >= frames) {
        clearInterval(id);
        el.textContent = final;
        return;
      }
      el.textContent = String(Math.floor(Math.random() * 90) + 10);
    }, 45);
  }

  /* ---------- scramble ---------- */
  function initScramble() {
    if (!on("scramble")) return;
    var glyphs = "//_-=+*<>#$%&";
    document.querySelectorAll("[data-scramble]").forEach(function (el) {
      var final = el.textContent;
      var locked = 0,
        frame = 0;
      var id = setInterval(function () {
        frame++;
        if (frame % 2 === 0) locked++;
        if (locked >= final.length) {
          clearInterval(id);
          el.textContent = final;
          return;
        }
        var out = final.slice(0, locked);
        for (var i = locked; i < final.length; i++) {
          out +=
            final[i] === " "
              ? " "
              : glyphs[Math.floor(Math.random() * glyphs.length)];
        }
        el.textContent = out;
      }, 34);
    });
  }

  /* ---------- hero diff ---------- */
  function initPatch() {
    var patch = document.querySelector("[data-patch]");
    if (!patch) return;
    var dels = [].slice.call(patch.querySelectorAll(".pl--del"));
    var adds = [].slice.call(patch.querySelectorAll(".pl--add"));
    var all = dels.concat(adds);
    var status = patch.querySelector("[data-patch-status]");
    var count = patch.querySelector("[data-patch-count]");
    var replay = patch.querySelector("[data-patch-replay]");
    var timers = [];

    function clear() {
      timers.forEach(clearTimeout);
      timers = [];
    }
    function later(fn, ms) {
      timers.push(setTimeout(fn, ms));
    }

    function run() {
      clear();
      all.forEach(function (l) {
        l.classList.remove("is-in", "is-struck");
      });
      if (!on("diff")) {
        all.forEach(function (l) {
          l.classList.add("is-in");
        });
        dels.forEach(function (l) {
          l.classList.add("is-struck");
        });
        if (status) status.textContent = "handed over";
        if (count) count.textContent = "−" + dels.length + " +" + adds.length;
        return;
      }
      if (status) status.textContent = "reading current site";
      if (count) count.textContent = "−0 +0";

      dels.forEach(function (l, i) {
        later(
          function () {
            l.classList.add("is-in");
            if (count) count.textContent = "−" + (i + 1) + " +0";
            if (status)
              status.textContent =
                "found " + (i + 1) + " issue" + (i ? "s" : "");
          },
          220 + i * 190,
        );
      });

      var start = 220 + dels.length * 190 + 260;
      adds.forEach(function (l, i) {
        later(
          function () {
            l.classList.add("is-in");
            if (dels[i]) dels[i].classList.add("is-struck");
            if (count) count.textContent = "−" + dels.length + " +" + (i + 1);
            if (status) status.textContent = "applying changes";
          },
          start + i * 210,
        );
      });

      later(
        function () {
          if (status) status.textContent = "handed over";
        },
        start + adds.length * 210 + 240,
      );
    }

    if (replay) replay.addEventListener("click", run);
    window.addEventListener("pagehide", clear);
    run();
  }

  /* ---------- magnetic ---------- */
  function initMagnetic() {
    if (!on("magnetic") || !finePointer) return;
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform =
          "translate(" +
          (dx * 5).toFixed(2) +
          "px," +
          (dy * 3).toFixed(2) +
          "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "";
      });
      el.addEventListener("blur", function () {
        el.style.transform = "";
      });
    });
  }

  /* ---------- case studies ---------- */
  function initCases() {
    document.querySelectorAll("[data-case]").forEach(function (d) {
      var summary = d.querySelector("summary");
      var close = d.querySelector("[data-case-close]");
      if (close)
        close.addEventListener("click", function () {
          d.open = false;
          if (summary) {
            summary.focus();
            summary.scrollIntoView({
              block: "nearest",
              behavior: reduce ? "auto" : "smooth",
            });
          }
        });
    });
  }

  /* ---------- dialog helper ---------- */
  function openDialog(d, opener) {
    d._opener = opener || null;
    if (typeof d.showModal === "function") d.showModal();
    else d.setAttribute("open", "");
    document.body.style.overflow = "hidden";
    d.addEventListener("close", function handle() {
      document.body.style.overflow = "";
      if (d._opener) d._opener.focus();
      d.removeEventListener("close", handle);
    });
    d.addEventListener("click", function (e) {
      if (e.target === d) d.close();
    });
  }

  /* ---------- enquiry composer ---------- */
  function initEnquiry() {
    var openers = document.querySelectorAll("[data-enquiry-open]");
    if (!openers.length) return;
    var email = clean(cfg.email);
    var dlg = null;

    var fields = [
      { id: "enq-name", label: "Your name", kind: "input", required: true },
      {
        id: "enq-business",
        label: "Business name",
        kind: "input",
        required: true,
        hint: "Used in the subject.",
      },
      {
        id: "enq-site",
        label: "Current website",
        kind: "input",
        required: false,
        hint: "Leave blank if starting from scratch.",
      },
      {
        id: "enq-option",
        label: "Option",
        kind: "select",
        required: false,
        options: ["Not sure yet", "Basic", "Standard", "Premium"],
      },
      {
        id: "enq-message",
        label: "What you're trying to do",
        kind: "textarea",
        required: true,
        hint: "A few sentences is enough.",
      },
    ];

    function val(id) {
      var el = document.getElementById(id);
      return el && "value" in el ? String(el.value).trim() : "";
    }

    function build() {
      var d = document.createElement("dialog");
      d.className = "enq";
      d.setAttribute("aria-labelledby", "enq-title");

      var head = document.createElement("div");
      head.className = "enq__head";
      head.innerHTML =
        '<div><h2 class="enq__title" id="enq-title">Write an enquiry</h2>' +
        '<p class="enq__sub">Nothing is sent to a server. You choose WhatsApp or email.</p></div>';
      var x = document.createElement("button");
      x.type = "button";
      x.className = "enq__x";
      x.setAttribute("aria-label", "Close enquiry");
      x.addEventListener("click", function () {
        d.close();
      });
      head.appendChild(x);

      var body = document.createElement("div");
      body.className = "enq__body";
      var form = document.createElement("form");
      form.noValidate = true;
      form.addEventListener("submit", function (e) {
        e.preventDefault();
      });

      fields.forEach(function (f) {
        var wrap = document.createElement("div");
        wrap.className = "field";
        var label = document.createElement("label");
        label.htmlFor = f.id;
        label.textContent = f.label + (f.required ? " *" : "");
        var control;
        if (f.kind === "select") {
          control = document.createElement("select");
          f.options.forEach(function (o) {
            var opt = document.createElement("option");
            opt.value = o;
            opt.textContent = o;
            control.appendChild(opt);
          });
        } else {
          control = document.createElement(
            f.kind === "textarea" ? "textarea" : "input",
          );
          if (f.kind === "input") control.type = "text";
        }
        control.id = f.id;
        control.name = f.id;
        control.autocomplete =
          f.id === "enq-name"
            ? "name"
            : f.id === "enq-business"
              ? "organization"
              : "off";
        control.setAttribute("aria-describedby", f.id + "-err");
        var err = document.createElement("p");
        err.className = "field__err";
        err.id = f.id + "-err";
        err.setAttribute("aria-live", "polite");
        wrap.appendChild(label);
        wrap.appendChild(control);
        wrap.appendChild(err);
        if (f.hint) {
          var hint = document.createElement("p");
          hint.className = "field__hint";
          hint.textContent = f.hint;
          wrap.appendChild(hint);
        }
        form.appendChild(wrap);
        control.addEventListener("input", function () {
          control.removeAttribute("aria-invalid");
          err.textContent = "";
          update();
        });
        control.addEventListener("change", update);
      });

      var preview = document.createElement("div");
      preview.className = "preview";
      preview.innerHTML =
        '<p class="preview__label">// exactly what will be sent</p>';
      var out = document.createElement("pre");
      out.className = "preview__out";
      preview.appendChild(out);

      body.appendChild(form);
      body.appendChild(preview);

      var foot = document.createElement("div");
      foot.className = "enq__foot";
      var statusEl = document.createElement("p");
      statusEl.className = "enq__status";
      statusEl.setAttribute("aria-live", "polite");
      var timer = null;
      function status(msg) {
        statusEl.textContent = msg;
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          statusEl.textContent = "";
        }, 2600);
      }

      function payload() {
        var business = val("enq-business");
        var subject = "Website enquiry — " + (business || "[Business name]");
        var text =
          "Business: " +
          business +
          "\n" +
          "Current website: " +
          (val("enq-site") || "none yet") +
          "\n" +
          "Option: " +
          (val("enq-option") || "Not sure yet") +
          "\n\n" +
          val("enq-message") +
          "\n\n— " +
          val("enq-name");
        return { subject: subject, text: text };
      }
      function update() {
        var p = payload();
        out.textContent = "Subject: " + p.subject + "\n\n" + p.text;
        preview.classList.add("is-live");
        setTimeout(function () {
          preview.classList.remove("is-live");
        }, 320);
      }
      function validate() {
        var bad = null;
        fields.forEach(function (f) {
          if (!f.required) return;
          var el = document.getElementById(f.id);
          var err = document.getElementById(f.id + "-err");
          if (!el) return;
          if (!el.value.trim()) {
            el.setAttribute("aria-invalid", "true");
            if (err) err.textContent = "Required.";
            if (!bad) bad = el;
          } else {
            el.removeAttribute("aria-invalid");
            if (err) err.textContent = "";
          }
        });
        if (bad) {
          bad.focus();
          status("Fill the required fields.");
          return false;
        }
        return true;
      }

      var wa = document.createElement("button");
      wa.type = "button";
      wa.className = "btn btn--primary";
      wa.textContent = "Send on WhatsApp";
      wa.addEventListener("click", function () {
        if (!validate()) return;
        var p = payload();
        window.open(waUrl(p.subject + "\n\n" + p.text), "_blank", "noopener");
        status("WhatsApp opened.");
        toast("WhatsApp opened");
      });
      foot.appendChild(wa);

      if (email) {
        var mail = document.createElement("button");
        mail.type = "button";
        mail.className = "btn btn--ghost";
        mail.textContent = "Open email app";
        mail.addEventListener("click", function () {
          if (!validate()) return;
          var p = payload();
          window.location.href =
            "mailto:" +
            email +
            "?subject=" +
            encodeURIComponent(p.subject) +
            "&body=" +
            encodeURIComponent(p.text);
          status("Email app requested.");
        });
        foot.appendChild(mail);
      }

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn--quiet";
      copyBtn.textContent = "Copy enquiry";
      copyBtn.addEventListener("click", function () {
        if (!validate()) return;
        var p = payload();
        copy(p.subject + "\n\n" + p.text).then(function (ok) {
          status(ok ? "Copied." : "Copy failed — select the text manually.");
          if (ok) toast("Enquiry copied");
        });
      });
      foot.appendChild(copyBtn);
      foot.appendChild(statusEl);

      d.appendChild(head);
      d.appendChild(body);
      d.appendChild(foot);
      document.body.appendChild(d);
      update();
      return d;
    }

    openers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!dlg) dlg = build();
        openDialog(dlg, btn);
        var first = document.getElementById("enq-name");
        if (first) first.focus();
      });
    });
  }

  /* ---------- private mark export (#mark or Alt+Shift+A) ---------- */
  function drawProfile(size) {
    var c = document.createElement("canvas");
    c.width = c.height = size;
    var g = c.getContext("2d");
    g.fillStyle = "#FAF7F2";
    g.fillRect(0, 0, size, size);
    g.fillStyle = "#2B2A28";
    var fs = Math.round(size * 0.34);
    g.font = "600 " + fs + 'px "Instrument Sans", Helvetica, Arial, sans-serif';
    g.textBaseline = "alphabetic";
    var gap = size * 0.02;
    var w = g.measureText("A").width;
    var total = w * 2 + gap;
    var x = (size - total) / 2,
      y = size * 0.56;
    g.fillText("A", x, y);
    g.fillText("A", x + w + gap, y);
    g.fillStyle = "#A66E4E";
    var rw = size * 0.42,
      rh = Math.max(2, size * 0.035);
    g.fillRect((size - rw) / 2, size * 0.68, rw, rh);
    return c;
  }

  function svgMark() {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<rect width="64" height="64" rx="8" fill="#FAF7F2"/>' +
      '<rect x="0.75" y="0.75" width="62.5" height="62.5" rx="7.5" fill="none" stroke="#D3C9BB" stroke-width="1.5"/>' +
      '<text x="32" y="40" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="26" font-weight="600" letter-spacing="1" fill="#2B2A28">AA</text>' +
      '<rect x="18" y="47" width="28" height="2.5" fill="#A66E4E"/></svg>'
    );
  }

  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function initMarkExport() {
    var dlg = null;

    function build() {
      var d = document.createElement("dialog");
      d.className = "enq enq--narrow";
      d.setAttribute("aria-labelledby", "mark-title");
      d.innerHTML =
        '<div class="enq__head"><div><h2 class="enq__title" id="mark-title">Mark export</h2>' +
        '<p class="enq__sub">Private. Not linked anywhere on the site.</p></div></div>' +
        '<div class="mark-dlg__body">' +
        '<div class="mark-dlg__preview" data-preview></div>' +
        '<p class="mark-dlg__note">// PNG is full-bleed for a circular profile crop.<br>// SVG keeps the bordered web mark.</p>' +
        '<div class="actions" style="margin-top:4px">' +
        '<button class="btn btn--primary" type="button" data-png="640">PNG 640</button>' +
        '<button class="btn btn--ghost" type="button" data-png="1024">PNG 1024</button>' +
        '<button class="btn btn--quiet" type="button" data-svg>SVG</button>' +
        "</div></div>";
      var x = document.createElement("button");
      x.type = "button";
      x.className = "enq__x";
      x.setAttribute("aria-label", "Close mark export");
      x.addEventListener("click", function () {
        d.close();
      });
      d.querySelector(".enq__head").appendChild(x);

      var small = drawProfile(192);
      d.querySelector("[data-preview]").appendChild(small);
      var caption = document.createElement("p");
      caption.className = "mark-dlg__note";
      caption.textContent = "AA · paper, ink, clay";
      d.querySelector("[data-preview]").appendChild(caption);

      d.querySelectorAll("[data-png]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var size = parseInt(btn.getAttribute("data-png"), 10);
          drawProfile(size).toBlob(function (blob) {
            if (!blob) {
              toast("Export failed");
              return;
            }
            saveBlob(blob, "aa-mark-" + size + ".png");
            toast("PNG " + size + " saved");
          }, "image/png");
        });
      });
      d.querySelector("[data-svg]").addEventListener("click", function () {
        saveBlob(
          new Blob([svgMark()], { type: "image/svg+xml" }),
          "aa-mark.svg",
        );
        toast("SVG saved");
      });

      document.body.appendChild(d);
      return d;
    }

    function open() {
      if (!dlg) dlg = build();
      openDialog(dlg, document.activeElement);
    }

    function checkHash() {
      if (location.hash === "#mark") open();
    }
    window.addEventListener("hashchange", checkHash);
    checkHash();

    document.addEventListener("keydown", function (e) {
      if (e.altKey && e.shiftKey && (e.key === "A" || e.key === "a")) {
        e.preventDefault();
        open();
      }
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    initContact();
    initNav();
    initScroll();
    initReveals();
    initScramble();
    initPatch();
    initMagnetic();
    initCases();
    initEnquiry();
    initMarkExport();
    document.querySelectorAll("[data-year]").forEach(function (n) {
      n.textContent = String(new Date().getFullYear());
    });
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
