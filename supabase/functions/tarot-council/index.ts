import { timingSafeEqual } from "node:crypto";
const enc = new TextEncoder();
const hex = (b: Uint8Array) =>
  Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const hash = async (s: string) =>
  hex(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s))));
const same = (a: string, b: string) =>
  a.length === 64 && b.length === 64 &&
  timingSafeEqual(enc.encode(a), enc.encode(b));
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization,content-type,apikey,x-client-info",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
  "Cache-Control": "no-store",
};
const reply = (data: unknown, status = 200) =>
  Response.json(data, { headers, status });
const fail = (error: string, status = 400) => reply({ error }, status);
export async function handle(req: Request) {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers, status: 204 });
  }
  if (req.method !== "POST") return fail("仅接受 POST", 405);
  const key = req.headers.get("Authorization")?.match(
    /^Bearer ([!-~]{20,256})$/i,
  )?.[1];
  if (!key) return fail("需要凭证", 401);
  let q;
  try {
    const body = await req.text();
    if (body.length > 8192) return fail("内容过长", 413);
    q = JSON.parse(body);
    if (!q || typeof q !== "object" || Array.isArray(q)) {
      return fail("格式错误");
    }
  } catch {
    return fail("格式错误");
  }
  const secret = Deno.env.get("TAROT_ADMIN_SECRET") || "";
  const expected = (Deno.env.get("TAROT_KEEPER_TOKEN_HASH") || "").trim()
    .toLowerCase();
  const valid = /^[0-9a-f]{64}$/.test(expected);
  const credential = await hash(key);
  const admin = secret.length >= 20 && same(credential, await hash(secret));
  const keeper = !admin && valid && same(credential, expected);
  if (q.action === "keeper_check") {
    if (!valid) return fail("守夜人摘要缺失或格式错误", 503);
    return keeper
      ? reply({ keeper: true, seat: null })
      : fail("凭证不匹配", 403);
  }
  const management = typeof q.action === "string" &&
    q.action.startsWith("admin_");
  if (management && !admin && !keeper) return fail("无管理权限", 403);
  if (admin && !management) return fail("后台密钥不可用于登录", 403);
  if (
    keeper && management &&
    ![
      "admin_list",
      "admin_invite",
      "admin_seat",
      "admin_release",
      "admin_rotate",
      "admin_retire",
    ].includes(q.action)
  ) return fail("需后台管理员审核", 403);
  for (const f of ["id", "seat", "before", "ref"]) {
    if (q[f] != null && (!Number.isSafeInteger(q[f]) || q[f] < 1)) {
      return fail("编号无效");
    }
  }
  for (
    const f of [
      "kind",
      "alias",
      "who",
      "why",
      "seek",
      "body",
      "filter",
      "action",
    ]
  ) if (q[f] != null && typeof q[f] !== "string") return fail("字段类型无效");
  const token = ["admin_invite", "admin_rotate"].includes(q.action)
    ? hex(crypto.getRandomValues(new Uint8Array(32)))
    : null;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!service) return fail("服务未配置", 503);
  try {
    const res = await fetch(
      Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/tarot_request",
      {
        method: "POST",
        headers: {
          apikey: service,
          Authorization: "Bearer " + service,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q,
          credential,
          identity_kind: admin ? "admin" : keeper ? "keeper" : "member",
          replacement: token ? await hash(token) : null,
        }),
      },
    );
    const data = await res.json();
    if (!res.ok) {
      if (data.code === "P0001") return fail(data.message, 403);
      if (data.code === "23505") return fail("代号或席位已占用", 409);
      if (data.code?.startsWith("23")) return fail("内容或席位不符合要求");
      return fail("数据库接口不可用，请核查迁移", 503);
    }
    return reply(token ? { ...data, token } : data);
  } catch {
    return fail("暂时无法访问存档", 503);
  }
}
if (import.meta.main) Deno.serve(handle);
