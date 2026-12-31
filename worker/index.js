// Runs the Blood site (edge.blood, compiled to WebAssembly) on Cloudflare Workers.
import wasm from "./bloodapps.wasm";
import apps from "../data/apps.json";

const encoder = new TextEncoder();
const decoder = new TextDecoder();
let site;

function start() {
  const x = new WebAssembly.Instance(wasm, {}).exports;
  x.__wasm_call_ctors?.();

  // Copies each input into Wasm memory, calls fn with (pointer, length) pairs, then frees them.
  const withBytes = (inputs, fn) => {
    const held = inputs.map((bytes) => {
      const p = x.blood_alloc(bytes.length || 1, 16) >>> 0;
      if (!p) throw new Error("out of memory");
      new Uint8Array(x.memory.buffer, p, bytes.length).set(bytes);
      return [p, bytes.length];
    });
    const result = fn(...held.flat());
    for (const [p, n] of held) x.blood_free(p, n || 1);
    return result;
  };

  const handle = withBytes([encoder.encode(JSON.stringify(apps))], x.site_open);
  if (!handle) throw new Error("data/apps.json could not be read");

  return (base, method, target) => {
    const inputs = [base, method, target].map((s) => encoder.encode(s));
    const reply = withBytes(inputs, (...args) => x.site_answer(handle, ...args));
    if (!reply) throw new Error("no reply");
    const size = x.reply_len(reply) >>> 0;
    const p = x.blood_alloc(size, 16) >>> 0;
    if (!p) throw new Error("out of memory");
    x.reply_take(reply, p, size);
    const text = decoder.decode(new Uint8Array(x.memory.buffer, p, size));
    x.blood_free(p, size);
    return JSON.parse(text);
  };
}

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    // The site has one address. Every other host, and plain HTTP, leads there.
    if (env.SITE_URL && url.origin !== env.SITE_URL) {
      return Response.redirect(env.SITE_URL + url.pathname + url.search, 301);
    }
    let reply;
    try {
      site ??= start();
      reply = site(env.SITE_URL || url.origin, request.method, url.pathname + url.search);
    } catch (error) {
      // A trapped instance can't be reused, so the next request starts a new one.
      site = undefined;
      console.error(error);
      return new Response("Something went wrong. Please try again.\n", { status: 500 });
    }
    const headers = new Headers();
    if (reply.content_type) headers.set("Content-Type", reply.content_type);
    for (const line of reply.headers.split("\r\n")) {
      const colon = line.indexOf(":");
      if (colon > 0) headers.append(line.slice(0, colon), line.slice(colon + 1).trim());
    }
    const empty = request.method === "HEAD" || reply.status === 301;
    return new Response(empty ? null : reply.body, { status: reply.status, headers });
  },
};
