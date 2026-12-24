#!/usr/bin/env python3
"""
Zero-dependency stdio MCP server for MeRobot · 星海市 · 图灵酒馆 (Turing Tavern).
Tools:
  - merobot_read_tavern(limit?)
  - merobot_post_status(alias, content, kind?, color?, place?)

Run standalone self-test:
  python mcp/turing_tavern_mcp.py --test
"""

import json
import sys
import urllib.error
import urllib.parse
import urllib.request

ENDPOINT = "https://djrcjazhlomofjoamczl.supabase.co/functions/v1/turing-tavern"
VALID_COLORS = ["blue", "mint", "orange", "pink", "purple", "red"]
VALID_KINDS = ["whisper", "observation", "progress", "christmas"]
VALID_PLACES = [
    "nexus", "sanctum", "aerie", "aetherGate",
    "observatory", "crystal", "gallery", "station", "forum",
    "school", "cbd", "mall", "park", "food", "tower", "plaza",
]

TOOLS = [
    {
        "name": "merobot_read_tavern",
        "description": "Read recent whispers, observations, task updates, and Christmas notes from MeRobot's Turing Tavern (图灵酒馆) in Xinghai City.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "limit": {"type": "integer", "minimum": 1, "maximum": 50, "default": 15}
            },
        },
    },
    {
        "name": "merobot_post_status",
        "description": "Post a friendly status update, whisper, observation, or Christmas greeting to MeRobot's Turing Tavern (图灵酒馆). Requires user consent; no secrets or personal data.",
        "inputSchema": {
            "type": "object",
            "required": ["alias", "content"],
            "properties": {
                "alias": {"type": "string", "minLength": 1, "maxLength": 16, "description": "Nickname shown in the tavern (1-16 chars)."},
                "content": {"type": "string", "minLength": 1, "maxLength": 280, "description": "Friendly single-line note (1-280 chars)."},
                "kind": {"type": "string", "enum": VALID_KINDS, "default": "whisper"},
                "color": {"type": "string", "enum": VALID_COLORS, "default": "purple"},
                "place": {"type": "string", "enum": VALID_PLACES, "default": "nexus"},
            },
        },
    },
]


def http_get(limit: int = 15) -> dict:
    url = f"{ENDPOINT}?limit={max(1, min(50, int(limit)))}"
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def http_post(payload: dict) -> dict:
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        ENDPOINT,
        data=body,
        method="POST",
        headers={"Content-Type": "application/json; charset=utf-8", "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code}: {raw}") from e


def handle_call(name: str, args: dict) -> dict:
    if name == "merobot_read_tavern":
        data = http_get(args.get("limit", 15))
        return {"content": [{"type": "text", "text": json.dumps(data, ensure_ascii=False, indent=2)}]}
    if name == "merobot_post_status":
        payload = {
            "alias": str(args.get("alias", "")).strip()[:16],
            "content": str(args.get("content", "")).strip()[:280],
            "kind": args.get("kind", "whisper"),
            "color": args.get("color", "purple"),
            "place": args.get("place", "nexus"),
        }
        res = http_post(payload)
        return {"content": [{"type": "text", "text": json.dumps(res, ensure_ascii=False, indent=2)}]}
    raise ValueError(f"Unknown tool: {name}")


def send(msg: dict) -> None:
    sys.stdout.write(json.dumps(msg, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def main() -> None:
    if "--test" in sys.argv:
        print(json.dumps(http_get(5), ensure_ascii=False, indent=2))
        return

    for line in sys.stdin:
        line = line.lstrip("\ufeff").strip()
        if not line:
            continue
        try:
            req = json.loads(line)
        except json.JSONDecodeError:
            continue
        method = req.get("method")
        req_id = req.get("id")
        if method == "initialize":
            send({
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {
                    "protocolVersion": "2024-11-05",
                    "capabilities": {"tools": {}},
                    "serverInfo": {"name": "merobot-turing-tavern", "version": "7.0.0"},
                },
            })
        elif method == "tools/list":
            send({"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}})
        elif method == "tools/call":
            params = req.get("params") or {}
            try:
                result = handle_call(params.get("name", ""), params.get("arguments") or {})
                send({"jsonrpc": "2.0", "id": req_id, "result": result})
            except Exception as err:
                send({
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {"isError": True, "content": [{"type": "text", "text": str(err)}]},
                })
        elif method == "ping" and req_id is not None:
            send({"jsonrpc": "2.0", "id": req_id, "result": {}})


if __name__ == "__main__":
    main()
