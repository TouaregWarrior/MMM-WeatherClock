// Return only display data and fixed diagnostics. Never log the request URL or key.
module.exports = async function currentWeather(where, key) {
  const query = new URLSearchParams({...where, units:"metric", appid:String(key).trim()});
  try {
    const response = await fetch("https://api.openweathermap.org/data/2.5/weather?" + query,
      {signal:AbortSignal.timeout(15000), redirect:"error"});
    if (!response.ok) {
      const label = {400:"Bad request",401:"Check API key",403:"Access denied",404:"Check location",429:"Rate limit"};
      return {error:label[response.status] || "HTTP " + response.status, code:response.status};
    }
    const data = await response.json();
    if (!Number.isFinite(data?.main?.temp)) return {error:"No temperature"};
    const {temp, feels_like} = data.main;
    return {reading:{main:{temp, feels_like},weather:[{icon:data.weather?.[0]?.icon}]}};
  } catch (err) {
    const code = err.cause?.code || err.name;
    if (/ENOTFOUND|EAI_AGAIN/.test(code)) return {error:"DNS error"};
    if (/TIMEOUT|TIMEDOUT/i.test(code)) return {error:"Timed out"};
    if (/CERT|TLS|SSL/.test(code)) return {error:"TLS error"};
    if (err instanceof SyntaxError) return {error:"Invalid reply"};
    return {error:"Network error"};
  }
};
