/**
 * Offline unit tests for the security helpers. No network, database or running server needed.
 * Run with: npm test
 */
import test from "node:test";
import assert from "node:assert/strict";
import { safeRedirectPath, getClientIp } from "../lib/requestUtils";
import { filterSafe, searchSafe } from "../lib/safeFilter";
import { sanitizeRichHtml, safeJsonLd } from "../lib/sanitizeHtml";

test("safeRedirectPath allows only same-origin relative paths", () => {
  assert.equal(safeRedirectPath("/account/orders?x=1", "/"), "/account/orders?x=1");
  for (const bad of [
    "javascript:alert(1)",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "\\\\evil.example",
    "data:text/html,x",
    "/ok\nSet-Cookie: a=b",
    "",
    null,
    undefined,
  ]) {
    assert.equal(safeRedirectPath(bad as any, "/safe"), "/safe", `should reject ${String(bad)}`);
  }
});

test("filterSafe removes PostgREST filter syntax", () => {
  assert.equal(filterSafe("my-slug_1"), "my-slug_1");
  assert.equal(filterSafe("x,id.neq.0"), "xid.neq.0");
  assert.ok(!/[,()]/.test(filterSafe("a),or(b.eq.1,c")));
  assert.equal(filterSafe("a@b.com"), "a@b.com");
});

test("searchSafe strips wildcard and filter characters", () => {
  assert.ok(!/[,()%*]/.test(searchSafe("shelter%,title.eq.x)")));
});

test("sanitizeRichHtml strips script, handlers, js urls and foreign iframes", () => {
  const dirty =
    '<p onclick="x()">hi</p><script>alert(1)</script><svg/onload=alert(1)>' +
    '<img src=x onerror=alert(1)><a href="javascript:alert(1)">l</a>' +
    '<iframe src="https://evil.example/x"></iframe><iframe srcdoc="<script>1</script>"></iframe>' +
    '<iframe src="https://www.youtube-nocookie.com/embed/abc"></iframe><style>*{}</style>';
  const clean = sanitizeRichHtml(dirty);
  assert.ok(!/<script|onclick|onerror|onload|javascript:|srcdoc|evil\.example|<svg|<style/i.test(clean), clean);
  assert.ok(clean.includes("youtube-nocookie.com/embed/abc"));
  assert.ok(clean.includes("<p>hi</p>"));
});

test("safeJsonLd cannot break out of a script tag", () => {
  const out = safeJsonLd({ name: "</script><script>alert(1)</script>" });
  assert.ok(!out.includes("</script>") && !out.includes("<"));
  assert.equal(JSON.parse(out).name, "</script><script>alert(1)</script>");
});

test("getClientIp prefers platform headers over client-appendable x-forwarded-for", () => {
  const withReal = new Request("http://x", { headers: { "x-real-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9" } });
  assert.equal(getClientIp(withReal), "1.2.3.4");
  const xffOnly = new Request("http://x", { headers: { "x-forwarded-for": "6.6.6.6, 5.5.5.5" } });
  assert.equal(getClientIp(xffOnly), "5.5.5.5");
});
