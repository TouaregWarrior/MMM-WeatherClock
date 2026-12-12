Module.register("MMM-WeatherClock", {
  defaults: {
    header: "Weather Clock", showUpdateTime: true,
    location: "Doncaster", locationID: "2651123", appid: "",
    dateFormat: "dddd, D MMMM", showSeconds: true, timeFormat: 24,
    width: "100%", maxWidth: "450px",
    colorIcon: true, showLocation: true, showFeelsLike: false,
    updateInterval: 600000
  },
  getScripts() { return ["moment.js"]; },
  getStyles() { return ["MMM-WeatherClock.css"]; },
  getHeader() {
    const title = String(this.data.header ?? this.config.header).trim();
    if (!title) return "";
    const time = this.lastSuccess && this.config.showUpdateTime
      ? " (" + this.lastSuccess.toLocaleTimeString("en-GB", {hour:"2-digit", minute:"2-digit"}) + ")"
      : "";
    const label = document.createElement("span");
    label.textContent = title + time;
    return label.innerHTML;
  },
  start() {
    this.data.header ??= this.config.header;
    this.status = this.config.appid ? "Loading…" : "Set appid";
    this.resume();
  },
  suspend() {
    clearInterval(this.timer);
    clearTimeout(this.poll);
    this.request?.abort();
    this.request = null;
  },
  resume() {
    this.suspend();
    this.timer = setInterval(() => this.tick(), 1000);
    if (this.config.appid) this.refresh();
  },
  tick() {
    if (!this.clock) return;
    const now = moment().locale(config.language || "en");
    const set = (node, value) => {
      if (node.textContent !== value) node.textContent = value;
    };
    set(this.date, now.format(this.config.dateFormat));
    set(this.clock, now.format(this.config.timeFormat === 12 ? "h:mm" : "HH:mm"));
    set(this.seconds, (this.config.showSeconds ? now.format("ss") : "") +
      (this.config.timeFormat === 12 ? now.format(" a") : ""));
  },
  async refresh() {
    const c = this.config;
    const controller = this.request = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const query = new URLSearchParams({
        ...(c.locationID ? {id:c.locationID} : {q:c.location}),
        units:"metric", appid:c.appid
      });
      const response = await fetch("https://api.openweathermap.org/data/2.5/weather?" + query,
        {signal:controller.signal});
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      if (!Number.isFinite(data.main?.temp)) throw new Error();
      if (this.request !== controller) return;
      this.weather = data;
      this.lastSuccess = new Date();
      this.status = "";
    } catch (error) {
      this.status = this.weather ? "Last known" :
        ({"401":"Check API key","404":"Check location","429":"Rate limit"}[error.message] || "Unavailable");
    } finally {
      clearTimeout(timeout);
    }
    if (this.request !== controller) return;
    this.updateDom(0);
    this.poll = setTimeout(() => this.refresh(), Math.max(60000, Number(c.updateInterval) || 600000));
  },
  getDom() {
    const c = this.config;
    const root = document.createElement("div");
    root.className = "wc-panel";
    const dimension = (value, fallback) => {
      const raw = String(value).trim();
      const size = /^\d+(\.\d+)?$/.test(raw) ? raw + "px" : raw;
      return parseFloat(size) > 0 && CSS.supports("width", size) ? size : fallback;
    };
    const width = dimension(c.width, "100%");
    const limit = dimension(c.maxWidth, "450px");
    const wrapper = document.getElementById(this.identifier);
    const target = wrapper || root;
    target.style.width = width;
    target.style.maxWidth = "min(100%, " + limit + ")";
    if (wrapper) {
      wrapper.classList.add("wc-wrapper");
      root.style.width = "100%";
    }
    const add = (parent, cls, value = "") => {
      const el = document.createElement("span");
      el.className = cls;
      el.textContent = value;
      parent.appendChild(el);
      return el;
    };
    const labels = add(root, "wc-row");
    const values = add(root, "wc-row");
    // CSS sizes everything from the panel. Only reduce a row further
    // when its content needs extra room, e.g. a negative reading.
    this.sizeObserver?.disconnect();
    this.sizeObserver = new ResizeObserver(() => {
      const available = root.getBoundingClientRect().width;
      if (!available) return;
      for (const row of [labels, values]) {
        const [left, right] = row.children;
        const used = left.getBoundingClientRect().width + right.getBoundingClientRect().width;
        if (!used) continue;
        const current = Number(row.style.getPropertyValue("--fit")) || 1;
        const next = Math.min(1, current * available * 0.966 / used);
        if (Math.abs(next - current) > 0.005) row.style.setProperty("--fit", next.toFixed(4));
      }
    });
    this.sizeObserver.observe(root);
    this.date = add(labels, "wc-date dimmed");
    add(labels, "wc-place dimmed", this.weather && this.status || (c.showLocation ? c.location : ""));
    const time = add(values, "wc-time bright");
    this.clock = add(time, "wc-hour");
    this.seconds = add(time, "wc-sec dimmed");
    this.tick();
    const right = add(values, "wc-weather bright");
    for (const item of [...labels.children, ...values.children]) this.sizeObserver.observe(item);
    if (!this.weather) {
      right.textContent = this.status;
      return root;
    }
    const condition = this.weather.weather?.[0];
    const code = String(condition?.icon || "").slice(0, 2);
    const icons = {
      "01": "sunny", "02": "partlysunny", "03": "partlycloudy",
      "04": "cloudy", "09": "chancerain", "10": "rain",
      "11": "tstorms", "13": "snow", "50": "fog"
    };
    const symbol = add(right, "wc-icon");
    const fallback = () => {
      symbol.textContent = ({"01":"☀","02":"⛅","09":"☂","10":"☂","11":"⚡","13":"❄","50":"≋"})[code] || "☁";
    };
    if (c.colorIcon && Object.hasOwn(icons, code)) {
      const img = document.createElement("img");
      img.alt = condition.description || "";
      img.onerror = fallback;
      img.src = this.file("icons/" + icons[code] + ".png");
      symbol.appendChild(img);
    } else fallback();
    const temp = add(right, "wc-temp", this.weather.main.temp.toFixed(1) + "°C");
    if (c.showFeelsLike && Number.isFinite(this.weather.main.feels_like))
      add(temp, "wc-feels dimmed", "Feels like " + Math.round(this.weather.main.feels_like) + "°C");
    return root;
  }
});
