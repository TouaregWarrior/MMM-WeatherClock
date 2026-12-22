Module.register("MMM-WeatherClock", {
  defaults: {
    header: "Weather Clock",
    location: "Doncaster", locationID: "2651123", appid: "",
    latitude: null, longitude: null,
    dateFormat: "dddd, D MMMM", showSeconds: true, timeFormat: 24,
    width: "100%", maxWidth: "450px",
    colorIcon: true, showLocation: true, showFeelsLike: false,
    updateInterval: 600000
  },
  getScripts() {
    // Only advanced date patterns need the optional local Moment script.
    const remaining = String(this.config.dateFormat).replace(/\[[^\]]*\]|YYYY|YY|MMMM|MMM|MM|M|dddd|ddd|DD|D/g, "");
    return /[a-z]/i.test(remaining)
      ? [this.file("node_modules/moment/min/moment-with-locales.min.js")] : [];
  },
  getStyles() { return ["MMM-WeatherClock.css"]; },
  getHeader() {
    const title = String(this.data.header ?? this.config.header).trim();
    if (!title) return "";
    const label = document.createElement("span");
    label.textContent = title;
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
    clearTimeout(this.deadline);
    this.request = null;
  },
  resume() {
    this.suspend();
    this.timer = setInterval(() => this.tick(), 1000);
    if (this.config.appid) this.refresh();
  },
  formatDate(now) {
    const locale = String(globalThis.config?.language || "en").replaceAll("_", "-");
    const pattern = String(this.config.dateFormat);
    if (typeof globalThis.moment === "function") {
      return globalThis.moment(now).locale(locale).format(pattern);
    }
    const label = options => {
      try { return now.toLocaleDateString(locale, options); }
      catch { return now.toLocaleDateString("en", options); }
    };
    const pad = value => String(value).padStart(2, "0");
    const tokens = {
      YYYY: String(now.getFullYear()), YY: pad(now.getFullYear() % 100),
      MMMM: label({month:"long"}), MMM: label({month:"short"}),
      MM: pad(now.getMonth()+1), M: now.getMonth()+1,
      dddd: label({weekday:"long"}), ddd: label({weekday:"short"}),
      DD: pad(now.getDate()), D: now.getDate()
    };
    const format = this.getScripts().length ? this.defaults.dateFormat : pattern;
    return format.replace(/\[[^\]]*\]|YYYY|YY|MMMM|MMM|MM|M|dddd|ddd|DD|D/g,
      token => token.startsWith("[") ? token.slice(1,-1) : tokens[token]);
  },
  tick() {
    if (!this.clock) return;
    const now = new Date();
    const pad = value => String(value).padStart(2, "0");
    const hour = now.getHours();
    const twelve = this.config.timeFormat === 12;
    const set = (node, value) => {
      if (node.textContent !== value) node.textContent = value;
    };
    const day = now.toDateString();
    if (this.renderedDate !== day || !this.date.textContent) {
      set(this.date, this.formatDate(now));
      this.renderedDate = day;
    }
    set(this.clock, (twelve ? hour % 12 || 12 : pad(hour)) + ":" + pad(now.getMinutes()));
    set(this.seconds, (this.config.showSeconds ? pad(now.getSeconds()) : "") +
      (twelve ? (hour < 12 ? " am" : " pm") : ""));
  },
  weatherLocation() {
    const {latitude, longitude, locationID, location} = this.config;
    // Never silently fall back to a different city for a malformed pair.
    if (latitude != null || longitude != null) {
      if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
          !Number.isFinite(longitude) || Math.abs(longitude) > 180) return null;
      return {lat: latitude, lon: longitude};
    }
    return locationID ? {id: locationID} : {q: location};
  },
  async refresh() {
    const c = this.config;
    const where = this.weatherLocation();
    if (!where) {
      this.status = "Check coordinates";
      this.updateDom(0);
      return;
    }
    clearTimeout(this.poll);
    clearTimeout(this.deadline);
    const token = this.request = crypto.randomUUID ? crypto.randomUUID() :
      this.identifier + "-" + Date.now() + "-" + Math.random();
    this.deadline = setTimeout(() => {
      this.socketNotificationReceived("WC_RESULT", {token, error:"Helper timeout"});
    }, 20000);
    this.sendSocketNotification("WC_FETCH", {token, where, key:c.appid});
  },
  socketNotificationReceived(name, payload) {
    if (name !== "WC_RESULT" || !this.request || payload?.token !== this.request) return;
    clearTimeout(this.deadline);
    this.request = null;
    if (payload.reading) {
      this.weather = payload.reading;
      this.status = "";
    } else {
      this.status = this.weather ? "Last known" : payload.error;
    }
    this.updateDom(0);
    this.poll = setTimeout(() => this.refresh(), Math.max(60000, Number(this.config.updateInterval) || 600000));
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
