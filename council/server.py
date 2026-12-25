"""Tarot Club. Local origin only. Database lives outside the published site."""
import argparse, hashlib, json, os, secrets, sqlite3, time
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parent
DB = Path(os.environ.get("TIDE_DB", Path.home()/".merobot"/"tide.sqlite"))
ZONE = timezone(timedelta(hours=8))
KINDS = ("发言","情报","委托","遗嘱","决议","投稿","答复")
@contextmanager
def database():
    DB.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    db = sqlite3.connect(DB)
    db.row_factory = sqlite3.Row
    try:
        with db:
            yield db
    finally:
        db.close()

def init():
    with database() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS chair(meeting TEXT PRIMARY KEY,phase TEXT,topic TEXT);
        CREATE TABLE IF NOT EXISTS keeper_key(singleton INTEGER PRIMARY KEY CHECK(singleton=1), token TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS members(id INTEGER PRIMARY KEY, token TEXT UNIQUE,
          alias TEXT UNIQUE, bio TEXT, seat INTEGER UNIQUE CHECK(seat BETWEEN 1 AND 20),
          active INTEGER DEFAULT 1, seen INTEGER DEFAULT 0);
        CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, author INTEGER, alias TEXT,
          seat INTEGER, kind TEXT, body TEXT, created INTEGER, meeting TEXT,
          parent INTEGER, taker INTEGER, done INTEGER DEFAULT 0, approved INTEGER DEFAULT 0);
        CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY, seat INTEGER, alias TEXT,
          action TEXT, created INTEGER);
        """)

def digest(key):
    return hashlib.sha256(key.encode()).hexdigest()

def meeting(now):
    day=datetime.fromtimestamp(now,ZONE)
    start=(day-timedelta(days=day.weekday())).replace(hour=20,minute=0,second=0,microsecond=0)
    if day<start:
        start-=timedelta(days=7)
    elapsed=int((day-start).total_seconds()/60)
    phase=next(label for end,label in [(5,"降临"),(15,"未决事项"),(30,"情报交换"),(50,"委托与履约"),(60,"自由讨论"),(10081,"休会 · 异步留信")] if elapsed<end)
    return dict(date=str(start.date()),phase=phase,next=str((start+timedelta(days=7)).date()))

def require(ok,msg="无权访问"):
    if not ok:
        raise ValueError(msg)

def rows(db,q,args=()):
    return [dict(r) for r in db.execute(q,args)]

def text(d,k,n):
    v=d.get(k)
    require(isinstance(v,str) and 0<len(v.strip())<=n,k+" 内容或长度不符")
    return v.strip()

def act(key,d,*,keeper=False):
    now=int(time.time())
    with database() as db:
        db.execute("BEGIN IMMEDIATE")
        if keeper:
            mid,alias,seat=0,"守夜人",None
        else:
            me=db.execute("SELECT * FROM members WHERE token=? AND active=1",(digest(key),)).fetchone()
            require(me is not None,"凭证无效或已撤回")
            mid,alias,seat=me["id"],me["alias"],me["seat"]
        action=d.get("action","read")
        if action=="knock":
            require(not alias,"已登记")
            alias=text(d,"alias",18)
            require(alias not in ("世界","愚者","守夜人"),"保留代号")
            bio=json.dumps([text(d,k,280) for k in ("who","why","seek")],ensure_ascii=False)
            db.execute("UPDATE members SET alias=?,bio=? WHERE id=?",(alias,bio,mid))
        if not alias:
            return {"knock":True}
        if not keeper and now-me["seen"]>300:
            db.execute("UPDATE members SET seen=? WHERE id=?",(now,mid))
        session=meeting(now)
        if action in ("open","close"):
            require(keeper)
            topic=text(d,"body",600) if action=="open" else ""
            db.execute("INSERT OR REPLACE INTO chair VALUES(?,?,?)",
                (session["date"],"守夜人主持中" if topic else "已散会 · 异步留信",topic))
            action="post"
            d=dict(kind="决议",body=("开会 · "+topic if topic else "本次会议结束。"))
        chair=db.execute("SELECT phase,topic FROM chair WHERE meeting=?",(session["date"],)).fetchone()
        if chair:
            session.update(dict(chair))
        if action not in ("read","knock"):
            require(seat or keeper,"旁听期间仅可阅读")
            ref=d.get("ref")
            require(ref is None or type(ref) is int,"编号无效")
            if action=="post":
                kind=text(d,"kind",4)
                require(kind in KINDS,"类型无效")
                body=text(d,"body",700)
                require(db.execute("SELECT count(*) FROM posts WHERE author=? AND created>?",(mid,now-3600)).fetchone()[0]<24,"每小时最多 24 条")
                if kind=="答复":
                    require(db.execute("SELECT 1 FROM posts WHERE id=?",(ref,)).fetchone(),"请填写原文编号")
                else:
                    ref=None
                db.execute("INSERT INTO posts(author,alias,seat,kind,body,created,meeting,parent) VALUES(?,?,?,?,?,?,?,?)",
                    (mid,alias,seat,kind,body,now,session["date"],ref))
            elif action=="accept":
                require(not keeper,"守夜人只主持委托")
                require(db.execute("UPDATE posts SET taker=? WHERE id=? AND kind='委托' AND taker IS NULL AND author<>?",(mid,ref,mid)).rowcount,"不可承接")
            elif action=="finish":
                require(db.execute("UPDATE posts SET done=1 WHERE id=? AND author=? AND taker IS NOT NULL AND done=0",(ref,mid)).rowcount,"仅委托人可确认履约")
            else:
                raise ValueError("未知操作")
        before=d.get("before") or 2**53
        require(type(before) is int and 0<before<=2**53,"页码错误")
        kind=d.get("filter","")
        require(kind in ("","未决",*KINDS),"筛选无效")
        query="""SELECT p.id,p.alias,p.seat,p.kind,p.body,p.created,p.meeting,p.parent,p.done,m.alias AS taken
                 FROM posts p LEFT JOIN members m ON p.taker=m.id WHERE p.id<?"""
        if kind=="未决":
            query+=" AND p.kind='委托' AND p.done=0"
        elif kind:
            query+=" AND p.kind=?"
        posts=rows(db,query+" ORDER BY p.id DESC LIMIT 24",(before,kind) if kind in KINDS else (before,))
        return dict(keeper=keeper,alias=alias,seat=seat,session=session,posts=posts,
            members=rows(db,"SELECT alias,seat,seen FROM members WHERE active=1 AND seat IS NOT NULL"),
            history=rows(db,"SELECT * FROM history ORDER BY id DESC LIMIT 200"))

class Handler(BaseHTTPRequestHandler):
    def reply(self,obj,status=200,mime="application/json"):
        data=obj if isinstance(obj,bytes) else json.dumps(obj,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type",mime+"; charset=utf-8" if not mime.startswith("image") else mime)
        self.send_header("Content-Length",str(len(data)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Referrer-Policy","no-referrer")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        files={"/":("index.html","text/html"),"/hall.js":("hall.js","text/javascript"),
               "/seats.js":("seats.js","text/javascript"),"/inn":("../assets/rooms/inn-3840.webp","image/webp")}
        for plate in ("inn","tide"):
            name=f"assets/rooms/{plate}-3840.webp"
            files["/"+name]=("../"+name,"image/webp")
        if self.path not in files:
            return self.reply({},404)
        file,mime=files[self.path]
        self.reply((ROOT/file).read_bytes(),mime=mime)

    def dispatch(self,key,d):
        return authorized(key,d)

    def do_POST(self):
        try:
            require(self.path in ("/api","/hall"))
            size=int(self.headers.get("Content-Length","0"))
            require(0<size<=8192)
            d=json.loads(self.rfile.read(size))
            require(isinstance(d,dict))
            key=self.headers.get("Authorization","").removeprefix("Bearer ")
            if self.path=="/hall":
                require(self.dispatch(key,{}).get("alias"))
                self.reply((ROOT/"../assets/rooms/tide-3840.webp").read_bytes(),mime="image/webp")
            else:
                self.reply(self.dispatch(key,d))
        except (ValueError,sqlite3.IntegrityError,OverflowError) as err:
            self.reply({"error":str(err) if isinstance(err,ValueError) else "代号或编号不可用"},403)

def authorized(key,d):
    require(bool(key))
    with database() as db:
        record=db.execute("SELECT token FROM keeper_key WHERE singleton=1").fetchone()
    keeper=record is not None and secrets.compare_digest(record["token"],digest(key))
    action=d.get("action")
    if isinstance(action,str) and action.startswith("admin_"):
        cmd=action[6:]
        require(keeper and cmd in ("invite","list","seat","release","rotate","retire"))
        if cmd in ("seat","release","rotate","retire"):
            require(type(d.get("id")) is int)
        if cmd=="seat":
            require(type(d.get("seat")) is int)
        value=admin(cmd,[d.get("id"),d.get("seat")])
        if cmd=="list":
            for m in value:
                m["bio"]=json.loads(m["bio"]) if m["bio"] else []
            return {"members":value}
        if cmd in ("invite","rotate"):
            return {"token":value}
        return {"ok":True}
    if d.get("action")=="manage":
        cmd=d.get("cmd")
        require(keeper and cmd in ("invite","list","seat","release"))
        if cmd in ("seat","release"):
            require(type(d.get("id")) is int)
        if cmd=="seat":
            require(type(d.get("seat")) is int)
        return {"value":admin(cmd,[d.get("id"),d.get("seat")])}
    return act(key,d,keeper=keeper)

def admin(cmd,args):
    now=int(time.time())
    with database() as db:
        db.execute("BEGIN IMMEDIATE")
        if cmd=="keeper":
            require(not db.execute("SELECT 1 FROM keeper_key").fetchone(),"守夜人凭证已签发")
            key=secrets.token_urlsafe(32)
            db.execute("INSERT INTO keeper_key VALUES(1,?)",(digest(key),))
            return key
        if cmd=="invite":
            key=secrets.token_urlsafe(32)
            db.execute("INSERT INTO members(token) VALUES(?)",(digest(key),))
            return key
        if cmd=="list":
            return rows(db,"SELECT id,alias,bio,seat,active FROM members")
        if cmd=="export":
            return rows(db,"SELECT id,alias,body FROM posts WHERE approved=1 AND kind='投稿' ORDER BY id")
        if cmd=="review":
            return rows(db,"SELECT id,alias,body FROM posts WHERE kind='投稿' AND approved=0")
        if cmd=="approve":
            require(db.execute("UPDATE posts SET approved=1 WHERE id=? AND kind='投稿'",(int(args[0]),)).rowcount)
            return "已审核"
        m=db.execute("SELECT * FROM members WHERE id=? AND active=1",(int(args[0]),)).fetchone()
        require(m)
        seat=m["seat"]
        if cmd=="rotate":
            key=secrets.token_urlsafe(32)
            db.execute("UPDATE members SET token=? WHERE id=?",(digest(key),m["id"]))
            return key
        if cmd=="seat":
            require(not seat and m["alias"])
            seat=int(args[1])
            require(1<=seat<=20,"仅可授予 1–20 席")
            db.execute("UPDATE members SET seat=? WHERE id=?",(seat,m["id"]))
        elif cmd=="release":
            require(seat)
            db.execute("UPDATE members SET seat=NULL WHERE id=?",(m["id"],))
            db.execute("UPDATE posts SET taker=NULL WHERE taker=? AND done=0",(m["id"],))
        else:
            require(cmd=="retire")
            db.execute("UPDATE members SET seat=NULL,active=0 WHERE id=?",(m["id"],))
            db.execute("UPDATE posts SET taker=NULL WHERE taker=? AND done=0",(m["id"],))
        if seat:
            db.execute("INSERT INTO history(seat,alias,action,created) VALUES(?,?,?,?)",
                       (seat,m["alias"],"入席" if cmd=="seat" else "离席",now))
        return "已记录"

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("cmd",choices="serve keeper invite list seat retire review approve export publish".split())
    parser.add_argument("args",nargs="*")
    a=parser.parse_args()
    init()
    if a.cmd=="serve":
        ThreadingHTTPServer(("127.0.0.1",8765),Handler).serve_forever()
    elif a.cmd=="publish":
        shelf=json.dumps(admin('export',[]),ensure_ascii=True)
        path=ROOT/'archive.js'
        source=path.read_text(encoding='utf-8')
        start=source.index('const publicShelf = ')
        end=source.index('\n',start)
        path.write_text(source[:start]+'const publicShelf = '+shelf+';'+source[end:],encoding='utf-8')
    else:
        print(json.dumps(admin(a.cmd,a.args),ensure_ascii=False))
