"""Local-only personal journal. Python 3.10+ with Pillow."""
import sys, threading, base64, json, os, re, secrets, sqlite3, time, webbrowser
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from http.cookies import SimpleCookie

ROOT = Path(__file__).resolve().parent
WEB = ROOT / 'public'
HOST = '127.0.0.1'
sessions = {}
login_lock = threading.Lock()
failures = []

def digest(password,salt):
    return hashlib.pbkdf2_hmac('sha256',password.encode('ascii'),salt,600000)

def setup_password(reset=False):
    with sqlite3.connect(db) as c:
        c.execute('BEGIN IMMEDIATE')
        c.execute('CREATE TABLE IF NOT EXISTS owner(id INTEGER PRIMARY KEY CHECK(id=1), salt BLOB NOT NULL, verifier BLOB NOT NULL)')
        if not reset and c.execute('SELECT 1 FROM owner').fetchone():
            return
        if not sys.stdout.isatty():
            raise SystemExit('처음 실행하거나 비밀번호를 재발급할 때는 터미널에서 직접 시작하세요.')
        password = ''.join(secrets.choice('0123456789') for _ in range(12))
        salt = secrets.token_bytes(16)
        c.execute('INSERT OR REPLACE INTO owner VALUES (1,?,?)',(salt,digest(password,salt)))
    print('작성자 비밀번호 (이번에만 표시됩니다. 안전하게 보관하세요.)',flush=True)
    print(' '.join(password[i:i+4] for i in range(0,12,4)),flush=True)

def digits(value):
    return value.replace(' ','').replace('-','') if isinstance(value,str) else ''

def authenticate(value):
    # Caller holds login_lock through session creation or password replacement.
    now = time.monotonic()
    failures[:] = [t for t in failures if now-t < 60]
    if len(failures) >= 5:
        return 429
    password = digits(value)
    if re.fullmatch('[0-9]{12}',password):
        with sqlite3.connect(db) as c:
            row = c.execute('SELECT salt,verifier FROM owner WHERE id=1').fetchone()
        if row and secrets.compare_digest(digest(password,row[0]),row[1]):
            failures.clear()
            return 200
    failures.append(now)
    return 403

categories = ['tech','culture','life','thoughts']

def read_post(raw):
    post = json.loads(raw)
    if post.get('category') == 'fashion':
        post['category'] = 'tech'
    return post

def init(folder):
    global db
    folder.mkdir(exist_ok=True, parents=True)
    db = folder/'journal.sqlite'
    with sqlite3.connect(db) as c:
        c.execute('CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, published TEXT,draft TEXT, revision INTEGER NOT NULL)')

        prepare(c)

import io,hashlib
from PIL import Image

def store(c,raw,parent=None,settings=None):
    if not 0<len(raw)<=16000000: raise ValueError()
    try:
        with Image.open(io.BytesIO(raw), formats=['JPEG','PNG','WEBP']) as im:
            if im.width*im.height>32000000 or getattr(im,'is_animated',False): raise ValueError()
            im.load()
            mime='image/'+im.format.lower()
    except Exception as e:
        raise ValueError() from e
    if parent:
        if not isinstance(parent,str) or not isinstance(settings or {},dict):raise ValueError()
        if mime!='image/jpeg' or not c.execute('SELECT 1 FROM media WHERE id=? AND parent IS NULL',(parent,)).fetchone():raise ValueError()
    cfg=json.dumps(settings or {},sort_keys=True)
    if len(cfg)>1024:raise ValueError()
    key=hashlib.sha256((str(parent)+cfg).encode()+raw).hexdigest()
    c.execute('INSERT OR IGNORE INTO media VALUES(?,?,?,?,?)',(key,parent,cfg,mime,raw))
    return key

def refs(p):
    return {url[7:] for url in [p.get('photo','')]+[m['url'] for m in p.get('pictures',{}).values()] if url.startswith('/media/')}

def prepare(c):
    c.execute('CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY,parent TEXT,cfg TEXT,mime TEXT,raw BLOB)')
    for key,p,d in c.execute('SELECT id,published,draft FROM posts').fetchall():
        for col,row in [('published',p),('draft',d)]:
            if not row:continue
            x=json.loads(row)
            if x.get('photo','').startswith('data:image/jpeg;base64,'):
                raw=base64.b64decode(x['photo'].split(',',1)[1],validate=True)
                orig=store(c,raw)
                x['photo']='/media/'+store(c,raw,orig)
                c.execute('UPDATE posts SET '+col+'=? WHERE id=?',(json.dumps(x),key))

def check(c,url):
    if not re.fullmatch('/media/[0-9a-f]{64}',url) or not c.execute('SELECT 1 FROM media WHERE id=? AND parent IS NOT NULL',(url[7:],)).fetchone():raise ValueError()
    return url

def field(x,key):
    v=x.get(key,'')
    if not isinstance(v,str) or len(v)>400:raise ValueError()
    return v

def media_get(self,path):
    with sqlite3.connect(db) as c:
        if path=='/library':
            if not self.author():return self.respond(403,{})
            return self.respond(200,[dict(id=k,parent=p,cfg=json.loads(cfg)) for k,p,cfg in c.execute('SELECT id,parent,cfg FROM media ORDER BY rowid DESC')])
        key=path[7:]
        if not self.author() and not any(key in refs(json.loads(row)) for row, in c.execute('SELECT published FROM posts WHERE published IS NOT NULL')):
            return self.respond(404,{})
        row=c.execute('SELECT raw,mime FROM media WHERE id=?',(key,)).fetchone()
        if row:return self.respond(200,*row)
        self.respond(404,{})

def clean(c,x):
    title, sub, body, category, tags, photo = [x[k].strip() for k in ('title','sub','body','category','tags','photo')]
    if category not in categories or len(title)>120 or len(sub)>150 or len(body)>100000 or len(tags)>180:
        raise ValueError()
    if photo and not re.fullmatch('a/(061908|062608|uniform0|excess0|city0|moon)\\.webp',photo):
        check(c,photo)
    body=x['body']
    rich=x.get('rich') is True
    pictures={}
    if rich:
        for uid in re.findall(r'^!photo:([a-z0-9]{8,24})$',body,re.M):
            if uid in pictures:raise ValueError()
            m=x['pictures'][uid]
            pictures[uid]=dict(url=check(c,m['url']),alt=field(m,'alt'),caption=field(m,'caption'))
    if len(body)>100000 or len(pictures)>80:raise ValueError()
    tags = ', '.join(dict.fromkeys(t.strip().lstrip('#').strip().lower() for t in tags.split(',') if t.strip().strip('#').strip()))
    return dict(pictures=pictures,rich=rich,overlay=x.get('overlay') is True,coverAlt=field(x,'coverAlt'),title=title,sub=sub,body=body,category=category,tags=tags,photo=photo,featured=x.get('featured') is True)

def save(c,x):
    c.execute('BEGIN IMMEDIATE')
    action=x['action']
    key=int(x.get('id',0))
    if key:
        row=c.execute('SELECT published,draft,revision FROM posts WHERE id=?',(key,)).fetchone()
        if not row or row[2]!=x.get('revision'):
            return 409,dict(error='다른 창에서 변경되었습니다. 내용을 복사한 뒤 새로 열어 주세요.')
        public,draft,rev=row
    else:
        public=draft=None
        rev=0
        key=c.execute('INSERT INTO posts(revision) VALUES (0)').lastrowid
    if action=='withdraw' and public:
        draft,public=draft or public,None
    elif action in ('draft','publish'):
        p=clean(c,x)
        if action=='draft':
            draft=json.dumps(p)
        else:
            if not p['title'] or not p['body'].strip():
                raise ValueError()
            p['date']=json.loads(public)['date'] if public else datetime.now().isoformat(timespec='seconds')
            public,draft=json.dumps(p),None
    else:
        raise ValueError()
    c.execute('UPDATE posts SET published=?,draft=?,revision=? WHERE id=?',(public,draft,rev+1,key))
    return 200,dict(id=key,revision=rev+1)

class Handler(BaseHTTPRequestHandler):
    def respond(self,status,obj,kind='application/json'):
        data=obj if isinstance(obj,bytes) else json.dumps(obj).encode()
        self.send_response(status)
        self.send_header('Content-Type',kind)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
        self.send_header('Cache-Control','no-store')
        if hasattr(self,'token'):
            self.send_header('Set-Cookie',f'studio_{self.server.server_port}={self.token}; HttpOnly; SameSite=Strict; Path=/')
        self.end_headers()
        self.wfile.write(data)

    def valid(self):
        return self.headers.get('Host')==f'{HOST}:{self.server.server_port}'

    def cookie(self):
        item=SimpleCookie(self.headers.get('Cookie','')).get(f'studio_{self.server.server_port}')
        return item.value if item else ''

    def author(self):
        return sessions.get(self.cookie(),0)>time.time()

    def do_GET(self):
        if not self.valid():return self.respond(403,{})
        path=self.path.split('?')[0]
        if path=='/library' or path.startswith('/media/'):return media_get(self,path)
        if path in ('/blog','/manage'):
            editing=path=='/manage'
            if editing and not self.author():return self.respond(403,{})
            with sqlite3.connect(db) as c:
                rows=[]
                for key,p,d,r in c.execute('SELECT * FROM posts ORDER BY id DESC'):
                    if editing:
                        rows.append(dict(read_post(d or p),id=key,revision=r,live=bool(p),pending=bool(d)))
                    elif p:
                        rows.append(dict(read_post(p),id=key))
            if not editing:rows.sort(key=lambda p:p['date'],reverse=True)
            return self.respond(200,dict(posts=rows,categories=categories,author=self.author()))
        if path=='/':path='/index.html'
        if re.fullmatch(r'/(index.html|app.js|style.css|a/[a-zA-Z0-9_-]+\.(webp|woff2))',path):
            f=WEB/path[1:]
            if f.is_file():
                return self.respond(200,f.read_bytes(),{'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}[f.suffix])
        self.respond(404,{})

    def credentials(self,x):
        changing=self.path=='/password'
        with login_lock:
            if changing and not self.author():
                return 403,dict(error='작성자 로그인이 필요합니다.')
            status=authenticate(x.get('password'))
            if status!=200:
                return status,dict(error='잠시 후 다시 시도하세요. 1분에 5회까지 가능합니다.' if status==429 else '현재 비밀번호를 확인하세요.')
            if changing:
                new=digits(x.get('newPassword'))
                if not re.fullmatch('[0-9]{12}',new):
                    return 400,dict(error='새 비밀번호는 숫자 12자리로 입력하세요.')
                if new!=digits(x.get('confirmPassword')):
                    return 400,dict(error='새 비밀번호가 서로 다릅니다.')
                if new==digits(x['password']):
                    return 400,dict(error='현재와 다른 비밀번호를 입력하세요.')
                salt=secrets.token_bytes(16)
                with sqlite3.connect(db) as c:
                    c.execute('UPDATE owner SET salt=?,verifier=? WHERE id=1',(salt,digest(new,salt)))
                sessions.clear()
            sessions.pop(self.cookie(),None)
            self.token=secrets.token_urlsafe()
            sessions[self.token]=time.time()+43200
            return 200,{}

    def do_POST(self):
        if not self.valid() or self.headers.get('Origin')!='http://'+self.headers['Host'] or self.headers.get('Content-Type')!='application/json':
            return self.respond(403,{})
        try:
            n=int(self.headers['Content-Length'])
            if not 0<n<=(22000000 if self.path=='/upload' else 1024 if self.path in ('/login','/password') else 5000000):raise ValueError()
            x=json.loads(self.rfile.read(n))
            if self.path in ('/login','/password'):
                return self.respond(*self.credentials(x))
            if not self.author():return self.respond(403,dict(error='작성자 로그인이 필요합니다.'))
            if self.path=='/upload':
                with sqlite3.connect(db) as c:
                    key=store(c,base64.b64decode(x['raw'],validate=True),x.get('parent') or None,x.get('cfg'))
                return self.respond(200,dict(id=key))
            if self.path=='/logout':
                sessions.pop(self.cookie(),None)
                self.token=''
                return self.respond(200,{})
            if self.path=='/save':
                with sqlite3.connect(db) as c:result=save(c,x)
                return self.respond(*result)
            self.respond(404,{})
        except (TypeError,ValueError,KeyError,AttributeError):
            self.respond(400,dict(error='사진 형식(JPG·PNG·WebP, 16MB 및 3200만 화소 이하, 정지 사진), 분류와 글자 수, 사진 용량을 확인하세요. 게시하려면 제목과 본문이 필요합니다.'))
        except sqlite3.Error:
            self.respond(500,dict(error='저장하지 못했습니다. 저장 공간과 폴더 권한을 확인하세요.'))

if __name__=='__main__':
    init(ROOT/'data')
    http=ThreadingHTTPServer((HOST,8765),Handler)
    url=f'http://{HOST}:8765/'
    setup_password(sys.argv[1:]==['--reset-password'])
    print(url,flush=True)
    webbrowser.open(url)
    try:http.serve_forever()
    except KeyboardInterrupt:pass
