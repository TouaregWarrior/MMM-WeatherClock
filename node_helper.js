const NodeHelper = require("node_helper");
const currentWeather = require("./weather");

module.exports = NodeHelper.create({
  async socketNotificationReceived(name, payload) {
    if (name !== "WC_FETCH" || !payload?.token || !payload.where || !payload.key) return;
    const result = await currentWeather(payload.where, payload.key);
    if (result.error) console.warn("[MMM-WeatherClock]", result.error, result.code || "");
    this.sendSocketNotification("WC_RESULT", {token:payload.token, ...result});
  }
});
