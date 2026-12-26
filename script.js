(() => {
  "use strict";

  const API_BASE = "https://mansik-santulan-score.onrender.com";
  const THEME_STORAGE_KEY = "mental-health-signal-theme";

  const $ = (id) => document.getElementById(id);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const form = $("predict-form");
  const submitBtn = $("submit-btn");
  const backBtn = $("back-btn");
  const panel = $("panel");
  const result = $("result");
  const resultBtn = $("result-btn");
  const clearBtn = $("clear-btn");
  const bands = $("bands");
  const ringFill = $("ring-fill");

  // ---------------------------------------------------------
  // The StudentData model: which step each answer is on, and its limits (same as the API)
  // ---------------------------------------------------------
  const FIELDS = [
    { name: "age", step: 0, type: "int", min: 10, max: 100, message: "10 to 100" },
    { name: "gender", step: 0, type: "text", message: "Pick one" },
    { name: "country", step: 0, type: "text", message: "Add your country" },
    { name: "academic_level", step: 0, type: "text", message: "Pick one" },
    { name: "most_used_platform", step: 1, type: "text", message: "Pick one" },
    { name: "purpose_of_use", step: 1, type: "text", message: "Pick one" },
    { name: "avg_daily_usage_hours", step: 1, type: "float", min: 0, max: 24, message: "0 to 24" },
    { name: "daily_unlocks", step: 1, type: "int", min: 0, max: Infinity, message: "0 or more" },
    { name: "sleep_hours_per_night", step: 2, type: "float", min: 0, max: 24, message: "0 to 24" },
    { name: "study_hours", step: 2, type: "float", min: 0, max: 24, message: "0 to 24" },
    { name: "physical_activity_hours", step: 2, type: "float", min: 0, max: 24, message: "0 to 24" },
    { name: "stress_level", step: 2, type: "text", message: "Pick one" },
  ];

  const fieldOf = (name) => form.querySelector(`[data-field="${name}"]`);
  const emitInput = (el) => el.dispatchEvent(new Event("input", { bubbles: true }));

  /** "7,5" and "7.5" both read as 7.5. Empty or invalid text gives NaN. */
  function parseNumber(text) {
    const clean = text.trim().replace(",", ".");
    return clean === "" ? NaN : Number(clean);
  }

  // ---------------------------------------------------------
  // Theme: follows the system until the toggle is used
  // ---------------------------------------------------------
  $("theme-toggle").addEventListener("click", () => {
    const root = document.documentElement;
    const theme = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    root.dataset.theme = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(THEME_STORAGE_KEY, root.dataset.theme);
    } catch {
      // Storage can be blocked (private mode). The theme still switches for this visit.
    }
  });

  // ---------------------------------------------------------
  // The signal wave. Its mood eases towards a target, so it settles or stirs smoothly.
  // height: how tall, rough: how jagged, speed: how fast
  // ---------------------------------------------------------
  const wave = (() => {
    const svg = $("wave");
    const MOODS = {
      idle: { height: 50, rough: 0.05, speed: 0.6 },
      Low: { height: 32, rough: 0, speed: 0.4 },
      Medium: { height: 52, rough: 0.12, speed: 0.8 },
      High: { height: 64, rough: 0.35, speed: 1.3 },
      "Very High": { height: 76, rough: 0.7, speed: 1.9 },
      loading: { height: 66, rough: 0.2, speed: 4 },
    };
    const LINES = [
      { width: 2, opacity: 0.18, height: 1.3, length: 0.8, speed: -0.5, shift: 4 },
      { width: 2, opacity: 0.3, height: 1.2, length: 0.65, speed: 0.6, shift: 2.4 },
      { width: 3, opacity: 0.5, height: 0.8, length: 1.2, speed: -0.8, shift: 1.2 },
      { width: 5, opacity: 1, height: 1, length: 1, speed: 1, shift: 0 },
    ];

    const paths = LINES.map((line) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("stroke-width", line.width);
      path.setAttribute("opacity", line.opacity);
      svg.append(path);
      return path;
    });

    const now = { ...MOODS.idle };
    let target = MOODS.idle;
    let time = 0;
    let last = performance.now();

    function draw() {
      const width = svg.clientWidth;
      if (width === 0) return; // hidden on very short phones
      const middle = svg.clientHeight / 2;
      // Smaller waves for a small strip, shorter ones for a narrow screen
      const scale = Math.min(1, svg.clientHeight / 200);
      const stretch = Math.min(125, width / 6);
      LINES.forEach((line, i) => {
        let d = "";
        for (let x = -10; x <= width + 10; x += 10) {
          const angle = (x / stretch) * line.length + time * line.speed + line.shift;
          const swell = 0.55 + 0.45 * Math.sin(x / 420 + time * 0.25 + line.shift);
          const y = Math.sin(angle) * swell + Math.sin(angle * 3.7 + time) * now.rough * 0.5;
          d += `${d ? "L" : "M"}${x} ${(middle + y * now.height * line.height * scale).toFixed(1)}`;
        }
        paths[i].setAttribute("d", d);
      });
    }

    function frame(at) {
      const seconds = Math.max(0, Math.min(0.05, (at - last) / 1000));
      last = at;
      time += seconds * now.speed;
      Object.keys(now).forEach((key) => (now[key] += (target[key] - now[key]) * Math.min(1, seconds * 3)));
      draw();
      if (!reducedMotion.matches) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    window.addEventListener("resize", draw);

    return {
      set(mood) {
        target = MOODS[mood] ?? MOODS.idle;
        if (!reducedMotion.matches) return;
        Object.assign(now, target);
        draw();
      },
    };
  })();

  // ---------------------------------------------------------
  // Dropdowns. A box with a text input (country) filters as you type and keeps any
  // text. The other picks from the list only. Focus stays on the box the whole time.
  // Keys: arrows, Home/End, Enter/Space to pick, Esc to close, letters to jump.
  // ---------------------------------------------------------
  function setupDropdown(root) {
    const list = root.querySelector(".dropdown-list");
    const options = [...list.children];
    const box = root.querySelector('[role="combobox"]');
    const isText = box.tagName === "INPUT";
    const store = isText ? box : root.querySelector('input[type="hidden"]');
    const valueEl = root.querySelector(".dropdown-value");
    let active = null;
    let typed = { text: "", at: 0 };

    options.forEach((option, i) => {
      option.dataset.value = option.textContent;
      option.id = `${list.id}-${i}`;
      option.setAttribute("role", "option");
      option.insertAdjacentHTML("beforeend", '<svg class="icon"><use href="#i-check" /></svg>');
      option.addEventListener("pointermove", () => setActive(option, false));
      option.addEventListener("click", () => choose(option));
    });

    const isOpen = () => !list.hidden;
    const shown = () => options.filter((option) => !option.hidden);

    function setActive(option, scroll = true) {
      active?.classList.remove("is-active");
      active = option;
      if (!option) return box.removeAttribute("aria-activedescendant");
      option.classList.add("is-active");
      box.setAttribute("aria-activedescendant", option.id);
      if (scroll) option.scrollIntoView({ block: "nearest" });
    }

    function sync() {
      const value = store.value.trim();
      options.forEach((option) => option.setAttribute("aria-selected", String(option.dataset.value === value)));
      root.classList.toggle("has-value", value !== "");
      if (valueEl) valueEl.textContent = value || valueEl.dataset.placeholder;
    }

    function open(filter = "") {
      const text = filter.toLowerCase();
      options.forEach((option) => (option.hidden = !option.dataset.value.toLowerCase().includes(text)));
      if (shown().length === 0) return close();
      list.hidden = false;
      // Never taller than the space under the box, so opening it cannot make the page scroll.
      list.style.maxHeight = `${Math.max(130, Math.min(236, innerHeight - box.getBoundingClientRect().bottom - 20))}px`;
      box.setAttribute("aria-expanded", "true");
      box.focus({ preventScroll: true });
      list.scrollIntoView({ block: "nearest" });
      const selected = shown().find((option) => option.dataset.value === store.value);
      setActive(selected ?? (isText ? null : shown()[0]));
    }

    function close() {
      list.hidden = true;
      box.setAttribute("aria-expanded", "false");
      setActive(null);
    }

    function choose(option) {
      store.value = option.dataset.value;
      close();
      emitInput(store);
    }

    function move(to) {
      const items = shown();
      const at = items.indexOf(active);
      const index = { next: at + 1, prev: at < 0 ? items.length - 1 : at - 1, first: 0, last: items.length - 1 }[to];
      setActive(items[Math.max(0, Math.min(items.length - 1, index))]);
    }

    function jumpTo(letter) {
      const now = Date.now();
      typed = { text: (now - typed.at < 700 ? typed.text : "") + letter.toLowerCase(), at: now };
      const match = options.find((option) => option.dataset.value.toLowerCase().startsWith(typed.text));
      if (match) setActive(match);
    }

    box.addEventListener("click", () => (isOpen() ? close() : open()));
    box.addEventListener("blur", close);
    // Pressing on the list must not take focus away from the box.
    list.addEventListener("mousedown", (e) => e.preventDefault());

    box.addEventListener("keydown", (e) => {
      const moves = { ArrowDown: "next", ArrowUp: "prev", Home: "first", End: "last" };
      if (!isOpen()) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp" || (!isText && (e.key === "Enter" || e.key === " "))) {
          e.preventDefault();
          open();
        }
      } else if (e.key in moves && !(isText && (e.key === "Home" || e.key === "End"))) {
        e.preventDefault();
        move(moves[e.key]);
      } else if (e.key === "Enter" || (e.key === " " && !isText)) {
        e.preventDefault();
        if (active) choose(active);
        else close();
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (!isText && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        jumpTo(e.key);
      }
    });

    if (isText) {
      box.addEventListener("input", (e) => {
        // Only typing filters the list. Picking an option also fires "input", but not a trusted one.
        if (e.isTrusted) open(box.value.trim());
      });
    }
    store.addEventListener("input", sync);
    sync();

    return {
      clear() {
        store.value = "";
        close();
        sync();
      },
    };
  }

  const dropdowns = [...form.querySelectorAll(".dropdown")].map(setupDropdown);

  // ---------------------------------------------------------
  // Numbers: - and + buttons (hold to repeat), and the arrow keys
  // ---------------------------------------------------------
  form.querySelectorAll(".number").forEach((root) => {
    const input = root.querySelector("input");
    const { step, start, min, max } = Object.fromEntries(
      Object.entries(input.dataset).map(([key, value]) => [key, Number(value)])
    );

    function change(dir) {
      const value = parseNumber(input.value);
      const next = Number.isNaN(value) ? start : value + dir * step;
      input.value = String(Math.round(Math.max(min, Math.min(max ?? Infinity, next)) * 10) / 10);
      emitInput(input);
    }

    root.querySelectorAll("button").forEach((button) => {
      const dir = Number(button.dataset.dir);
      let timer;
      const stop = () => clearTimeout(timer);
      const repeat = (delay) => {
        timer = setTimeout(() => {
          change(dir);
          repeat(70);
        }, delay);
      };
      button.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        change(dir);
        repeat(450);
      });
      ["pointerup", "pointerleave", "pointercancel"].forEach((type) => button.addEventListener(type, stop));
      // Screen readers click without a pointer.
      button.addEventListener("click", (e) => e.detail === 0 && change(dir));
    });

    input.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      change(e.key === "ArrowUp" ? 1 : -1);
    });
  });

  // ---------------------------------------------------------
  // Gather form data into the exact StudentData shape
  // ---------------------------------------------------------
  function collectPayload() {
    const data = new FormData(form);
    const payload = {};
    FIELDS.forEach(({ name, type }) => {
      const raw = String(data.get(name) ?? "").trim();
      payload[name] = type === "text" ? raw : parseNumber(raw);
    });
    return payload;
  }

  function isValid({ type, min, max }, value) {
    if (type === "text") return value !== "";
    if (type === "int" && !Number.isInteger(value)) return false;
    return value >= min && value <= max;
  }

  // ---------------------------------------------------------
  // Field errors, shown at the end of the label line so nothing moves
  // ---------------------------------------------------------
  function setFieldError(name, message) {
    const field = fieldOf(name);
    field.classList.add("field-error");
    field.querySelector(".error-msg").textContent = message;
    field.querySelectorAll('input:not([type="hidden"]), [role="combobox"]').forEach((el) => {
      el.setAttribute("aria-invalid", "true");
      el.setAttribute("aria-describedby", `${name}-error`);
    });
  }

  function clearFieldError(field) {
    if (!field?.classList.contains("field-error")) return;
    field.classList.remove("field-error");
    field.querySelector(".error-msg").textContent = "";
    field.querySelectorAll("[aria-invalid]").forEach((el) => {
      el.removeAttribute("aria-invalid");
      el.removeAttribute("aria-describedby");
    });
  }

  function focusFirstError() {
    form.querySelector('.is-active .field-error :is(input:not([type="hidden"]), [role="combobox"])')?.focus();
  }

  /** Marks what is missing on one step. True when the step is complete. */
  function checkStep(step) {
    const payload = collectPayload();
    const invalid = FIELDS.filter((field) => field.step === step && !isValid(field, payload[field.name]));
    invalid.forEach(({ name, message }) => setFieldError(name, message));
    return invalid.length === 0;
  }

  // ---------------------------------------------------------
  // Steps
  // ---------------------------------------------------------
  const steps = [...form.querySelectorAll(".step")];
  const stepButtons = [...form.querySelectorAll("[data-goto]")];
  let current = 0;

  function showStep(index, focusHeading = true) {
    current = index;
    steps.forEach((step, i) => {
      step.classList.toggle("is-active", i === index);
      step.classList.toggle("is-past", i < index);
      step.inert = i !== index;
    });
    stepButtons.forEach((button, i) => {
      button.classList.toggle("is-done", i < index);
      if (i === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    backBtn.hidden = index === 0;
    submitBtn.textContent = index === steps.length - 1 ? "Read my signal" : "Next";
    if (focusHeading) steps[index].querySelector("h2").focus({ preventScroll: true });
    revealPanel();
  }

  /** Going back is always fine. Going forward needs every step before it complete. */
  function goTo(index) {
    for (let i = current; i < index; i++) {
      if (!checkStep(i)) {
        if (i !== current) showStep(i);
        focusFirstError();
        return;
      }
    }
    showStep(index);
  }

  // On small screens the top of the panel can be scrolled out of view.
  function revealPanel() {
    if (panel.getBoundingClientRect().top < 0) {
      panel.scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "auto" : "smooth" });
    }
  }

  stepButtons.forEach((button, i) => button.addEventListener("click", () => goTo(i)));
  backBtn.addEventListener("click", () => showStep(current - 1));

  form.addEventListener("input", (e) => {
    clearFieldError(e.target.closest(".field"));
    if (e.target.name === "stress_level") wave.set(e.target.value);
  });

  // ---------------------------------------------------------
  // Result panel: loading, result, error
  // ---------------------------------------------------------
  const BANDS = [
    {
      below: 4,
      title: "Signal: strained",
      copy: "Your responses suggest elevated strain right now. Small shifts in sleep or screen time can go a long way.",
      mood: "High",
    },
    {
      below: 7,
      title: "Signal: balanced",
      copy: "Your rhythm looks fairly steady, with some room to recover and reset.",
      mood: "Medium",
    },
    {
      below: Infinity,
      title: "Signal: strong",
      copy: "Your habits point to a well-supported, resilient baseline. Keep it up.",
      mood: "Low",
    },
  ];

  function showView(view) {
    panel.dataset.view = view;
    form.inert = view !== "form";
    result.inert = view !== "result";
    revealPanel();
  }

  function showResult(state, title, copy, action = "") {
    result.dataset.state = state;
    $("result-title").textContent = title;
    $("result-copy").textContent = copy;
    resultBtn.textContent = action;
    clearBtn.textContent = state === "error" ? "Back to my answers" : "Clear my answers";
    ringFill.style.strokeDasharray = "";
    showView("result");
    $("result-title").focus({ preventScroll: true });
  }

  function showScore(score) {
    const clamped = Math.max(0, Math.min(10, score));
    const index = BANDS.findIndex(({ below }) => clamped < below);
    const { title, copy, mood } = BANDS[index];

    bands.dataset.band = index;
    [...bands.children].forEach((el, i) => el.classList.toggle("is-active", i === index));
    showResult("result", title, copy, "Run another read");
    wave.set(mood);

    // The ring fills and the number counts up together.
    const started = performance.now();
    (function count(at) {
      const part = reducedMotion.matches ? 1 : Math.max(0, Math.min(1, (at - started) / 1100));
      const eased = 1 - (1 - part) ** 4;
      $("score-number").textContent = (score * eased).toFixed(2);
      ringFill.style.strokeDasharray = `${clamped * 10 * eased} 100`;
      if (part < 1) requestAnimationFrame(count);
    })(started);
  }

  let onResultBtn = () => {};

  /** The button under an error sends the same answers again. */
  function showError(title, copy) {
    showResult("error", title, copy, "Try again");
    wave.set("idle");
    onResultBtn = send;
  }

  function backToForm(step) {
    showView("form");
    showStep(step);
    wave.set(collectPayload().stress_level);
  }

  resultBtn.addEventListener("click", () => onResultBtn());

  clearBtn.addEventListener("click", () => {
    if (result.dataset.state === "error") return backToForm(steps.length - 1);
    form.reset();
    dropdowns.forEach((dropdown) => dropdown.clear());
    backToForm(0);
  });

  // ---------------------------------------------------------
  // FastAPI / Pydantic 422 details become field errors where possible.
  // Returns the first step that has one, or -1.
  // ---------------------------------------------------------
  function applyServerErrors(detail) {
    if (!Array.isArray(detail)) return -1;
    const fields = detail.map((err) => FIELDS.find(({ name }) => name === err.loc?.at(-1))).filter(Boolean);
    fields.forEach(({ name, type, message }) => setFieldError(name, type === "text" ? "Not accepted" : message));
    return fields.length ? Math.min(...fields.map(({ step }) => step)) : -1;
  }

  // ---------------------------------------------------------
  // Send the answers
  // ---------------------------------------------------------
  async function send() {
    showResult("loading", "Reading the signal...", "Running your habits through the model.");
    wave.set("loading");
    const slowTimer = setTimeout(() => {
      $("result-copy").textContent = "Still working. The first read after a while can take up to a minute.";
    }, 6000);

    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(collectPayload()),
      });
      const body = await res.json().catch(() => null);

      if (res.status === 422) {
        const step = applyServerErrors(body?.detail);
        if (step >= 0) {
          backToForm(step);
          focusFirstError();
        } else {
          showError("Check your inputs", "Your answers were not accepted. Please review them and try again.");
        }
      } else if (!res.ok) {
        showError("Prediction failed", typeof body?.detail === "string" ? body.detail : `The server responded with status ${res.status}.`);
      } else if (typeof body?.predicted_mental_health_score !== "number") {
        showError("Unexpected response", "The server responded, but the score was missing.");
      } else {
        showScore(body.predicted_mental_health_score);
        onResultBtn = () => backToForm(0);
      }
    } catch (err) {
      // Local backend: uvicorn main:app --port 2200 --reload, then point API_BASE at it.
      console.error(`Could not reach ${API_BASE}:`, err);
      showError("Can't reach the server", "Check your connection and try again. Your answers are still here.");
    } finally {
      clearTimeout(slowTimer);
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (current < steps.length - 1) goTo(current + 1);
    else if (checkStep(current)) send();
    else focusFirstError();
  });

  showStep(0, false);
})();
