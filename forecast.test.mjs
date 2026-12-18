import test from "node:test";
import assert from "node:assert/strict";
import { forecast, temperature, condition } from "./components/forecast.mjs";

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
