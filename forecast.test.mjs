import test from "node:test";
import assert from "node:assert/strict";
import { forecast, temperature, condition, currentLocation } from "./components/forecast.mjs";

test("location uses rounded coordinates without a city lookup", async t => {
  const place = await currentLocation({
    getCurrentPosition(success) {
      success({ coords: { latitude: 0, longitude: -73.9867 } });
    }
  });
  const fetch = t.mock.method(globalThis, "fetch", async url => {
    const { hostname, searchParams } = new URL(url);
    assert.equal(hostname, "api.open-meteo.com");
    assert.equal(searchParams.get("latitude"), "0.00");
    assert.equal(searchParams.get("longitude"), "-73.99");
    return Response.json({ current: {}, daily: { time: Array(7) } });
  });
  assert.equal((await forecast(place)).name, "Current location");
  assert.equal(fetch.mock.callCount(), 1);
});

test("location errors offer city search", async () => {
  await assert.rejects(currentLocation(undefined), /Search by city/);
  for (const code of [1, 2, 3]) {
    await assert.rejects(currentLocation({
      getCurrentPosition(_, fail) { fail({ code }); }
    }), /search by city/);
  }
});

test("temperature conversion and rounding", () => {
  assert.equal(temperature(0, true), "32°");
  assert.equal(temperature(-2.7, false), "-3°");
});

test("night and snow conditions", () => {
  assert.equal(condition(0, true), "Clear night");
  assert.equal(condition(86), "Snow");
});

test("unknown city stops before fetching conditions", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async url => {
    assert.equal(new URL(url).searchParams.get("name"), "A & B");
    return Response.json({});
  });
  await assert.rejects(forecast(" A & B "), /City not found/);
  assert.equal(fetch.mock.callCount(), 1);
});

test("service outage", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  await assert.rejects(forecast("Dhaka"), /unavailable/);
});
