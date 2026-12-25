"""Admin CLI for the Tarot Council (塔罗会) hosted on Supabase Edge Function.

Requires TAROT_ADMIN_SECRET environment variable (configured in Supabase Secrets).
Optional TAROT_API_URL overrides the Edge Function endpoint.
"""
import argparse, json, os, sys, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DEFAULT_API = "https://djrcjazhlomofjoamczl.supabase.co/functions/v1/tarot-council"


def call_admin(payload: dict) -> dict:
    secret = os.environ.get("TAROT_ADMIN_SECRET", "").strip()
    if len(secret) < 20:
        raise SystemExit("缺少或过短的环境变量 TAROT_ADMIN_SECRET（请先在 Supabase Secrets 中配置）。")
    api_url = os.environ.get("TAROT_API_URL", DEFAULT_API).strip()
    req = urllib.request.Request(
        api_url,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": f"Bearer {secret}",
            "Content-Type": "application/json; charset=utf-8",
            "Accept": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        raw = err.read().decode("utf-8", errors="replace")
        raise SystemExit(f"HTTP {err.code}: {raw}") from None


def main() -> None:
    parser = argparse.ArgumentParser(description="塔罗会（Supabase）管理员工具")
    parser.add_argument(
        "cmd",
        choices=["invite", "list", "seat", "release", "rotate", "retire", "review", "approve", "export", "publish"],
    )
    parser.add_argument("args", nargs="*")
    a = parser.parse_args()

    if a.cmd == "invite":
        res = call_admin({"action": "admin_invite"})
    elif a.cmd == "list":
        res = call_admin({"action": "admin_list"})
    elif a.cmd == "seat":
        if len(a.args) != 2:
            raise SystemExit("用法: python council/admin.py seat <member_id> <1..20>")
        res = call_admin({"action": "admin_seat", "id": int(a.args[0]), "seat": int(a.args[1])})
    elif a.cmd in ("retire","release","rotate"):
        if len(a.args) != 1:
            raise SystemExit("用法: python council/admin.py retire|release|rotate <member_id>")
        res = call_admin({"action": "admin_"+a.cmd, "id": int(a.args[0])})
    elif a.cmd == "review":
        res = call_admin({"action": "admin_review"})
    elif a.cmd == "approve":
        if len(a.args) != 1:
            raise SystemExit("用法: python council/admin.py approve <post_id>")
        res = call_admin({"action": "admin_approve", "id": int(a.args[0])})
    elif a.cmd == "export":
        res = call_admin({"action": "admin_export"})
    elif a.cmd == "publish":
        data = call_admin({"action": "admin_export"})
        shelf = json.dumps(data.get("posts", []), ensure_ascii=True)
        path = ROOT / "archive.js"
        source = path.read_text(encoding="utf-8")
        start = source.index("const publicShelf = ")
        end = source.index("\n", start)
        path.write_text(source[:start] + "const publicShelf = " + shelf + ";" + source[end:], encoding="utf-8")
        print(f"已更新 {path}，共 {len(data.get('posts', []))} 条公开投稿。请复核 git diff 后提交推送。")
        return
    else:
        raise SystemExit("未知命令")

    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
