const test = require("node:test");
const assert = require("node:assert/strict");
const schema = require("../config.schema.json");
let definition;
global.Module = { register(name, module) { definition = module; } };
require("../MMM-WeatherClock.js");
delete global.Module;

function instance(config) {
  return {...definition, config: {...definition.defaults, appid: "test", ...config}, updateDom() {}};
}

test("schema matches the module defaults", () => {
  assert.deepEqual(Object.keys(schema.properties).sort(), Object.keys(definition.defaults).sort());
  for (const [key, value] of Object.entries(definition.defaults)) {
    if (key !== "appid") assert.equal(schema.properties[key].default, value);
  }
});

test("existing city ID and name configurations", () => {
  assert.deepEqual(instance({}).weatherLocation(), {id:"2651123"});
  assert.deepEqual(instance({locationID:123}).weatherLocation(), {id:123});
  assert.deepEqual(instance({locationID:"", location:"York,GB"}).weatherLocation(), {q:"York,GB"});
});

test("zero, hemispheres and inclusive coordinate limits", () => {
  for (const [lat,lon] of [[0,0],[90,-180],[-90,180],[-33,151]]) {
    assert.deepEqual(instance({latitude:lat,longitude:lon}).weatherLocation(), {lat,lon});
  }
});

test("invalid coordinates stop the request", async t => {
  const fetch = t.mock.method(global, "fetch", async () => ({}));
  for (const [latitude,longitude] of [[91,0],[0,-181],[0,null],[null,0],["",0],[NaN,1]]) {
    const m = instance({latitude,longitude});
    await m.refresh();
    assert.equal(m.status, "Check coordinates");
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("coordinates override city ID and failed refresh retains reading", async t => {
  const m = instance({latitude:53.5228,longitude:-1.1285});
  const current = require("../weather");
  let pending;
  m.sendSocketNotification = (name, {token,where,key}) => {
    pending = current(where,key).then(result=>m.socketNotificationReceived("WC_RESULT",{token,...result}));
  };
  t.after(() => m.suspend());
  const fetch = t.mock.method(global,"fetch",async () => ({
    ok:true, json:async () => ({main:{temp:8.6}})
  }));
  await m.refresh(); await pending;
  const url = new URL(fetch.mock.calls[0].arguments[0]);
  assert.equal(url.pathname,"/data/2.5/weather");
  assert.deepEqual(Object.fromEntries(url.searchParams),{lat:"53.5228",lon:"-1.1285",units:"metric",appid:"test"});
  clearTimeout(m.poll);
  fetch.mock.mockImplementation(async () => ({ok:false,status:429}));
  await m.refresh(); await pending;
  assert.equal(m.status,"Last known");
  assert.equal(m.weather.main.temp,8.6);
});

test("default date works without Moment", () => {
  const m = instance({});
  assert.deepEqual(m.getScripts(), []);
  assert.equal(m.formatDate(new Date(2026,11,22)), "Tuesday, 22 December");
  m.config.dateFormat = "DD/MM/YYYY";
  assert.equal(m.formatDate(new Date(2026,0,2)), "02/01/2026");
});

test("distinguish rejected keys from DNS failures", async t => {
  const current = require("../weather");
  const fetch = t.mock.method(global,"fetch",async () => ({ok:false,status:401}));
  assert.equal((await current({id:1},"dummy")).error,"Check API key");
  fetch.mock.mockImplementation(async () => {throw new Error("offline",{cause:{code:"ENOTFOUND"}});});
  assert.equal((await current({id:1},"dummy")).error,"DNS error");
});

test("scheduled refresh updates the reading, ignores late replies and stops on suspend", t => {
  const jobs = new Map();
  t.mock.method(global, "setTimeout", (fn, delay) => {
    jobs.set(fn, delay);
    return fn;
  });
  t.mock.method(global, "clearTimeout", fn => jobs.delete(fn));
  const m = instance({latitude:53.5228, longitude:-1.1285});
  const tokens = [];
  m.sendSocketNotification = (name, payload) => {
    assert.equal(name, "WC_FETCH");
    tokens.push(payload.token);
  };
  const reply = (token, temp) =>
    m.socketNotificationReceived("WC_RESULT", {token, reading:{main:{temp}}});
  m.refresh();
  reply(tokens[0], 6.3);
  assert.equal(m.weather.main.temp, 6.3);
  assert.deepEqual([...jobs.values()], [600000]);
  const [next] = jobs.keys();
  jobs.delete(next);
  next();
  assert.equal(tokens.length, 2);
  reply(tokens[0], 99);
  assert.equal(m.weather.main.temp, 6.3);
  reply(tokens[1], 6.7);
  assert.equal(m.weather.main.temp, 6.7);
  assert.deepEqual([...jobs.values()], [600000]);
  m.suspend();
  assert.equal(jobs.size, 0);
});
