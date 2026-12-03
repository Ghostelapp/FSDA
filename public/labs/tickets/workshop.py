"""FSDA support tickets. Run: python workshop.py. Edit and restart to test."""
from contextlib import closing
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import sqlite3
import time
from urllib.parse import urlsplit

DATABASE = Path(__file__).with_name("fsda-workshop.sqlite3")

# Ticket 4: add status, backfill the old rows and provide a default for new rows.
MIGRATION = """
ALTER TABLE tasks ADD COLUMN status TEXT;
"""

# Ticket 2: repeated requests with the same key should create exactly one order.
def create_order(db, key):
    return db.execute("INSERT INTO orders(request_key) VALUES (?)", (key,)).lastrowid


def seed(db):
    db.execute("CREATE TABLE tasks(id INTEGER PRIMARY KEY, title TEXT NOT NULL)")
    db.executemany("INSERT INTO tasks(title) VALUES (?)",
                   [(f"Task {i}",) for i in range(1, 501)])


def check_migration():
    with closing(sqlite3.connect(":memory:")) as db:
        seed(db)
        before = db.execute("SELECT id,title FROM tasks ORDER BY id").fetchall()
        db.executescript(MIGRATION)
        assert before == db.execute("SELECT id,title FROM tasks ORDER BY id").fetchall(), "Lost tasks"
        assert db.execute("SELECT count(*) FROM tasks WHERE status='open'").fetchone()[0] == 500, "500 old tasks must be open"
        db.execute("INSERT INTO tasks(title) VALUES ('New')")
        assert db.execute("SELECT count(*) FROM tasks WHERE status='open'").fetchone()[0] == 501, "Check the default"
        db.execute("UPDATE tasks SET status='done' WHERE id=1")
        assert db.execute("SELECT id FROM tasks WHERE status='done'").fetchall() == [(1,)], "Check filtering"

        try:
            db.execute("INSERT INTO tasks(title,status) VALUES ('Invalid','other')")
        except sqlite3.IntegrityError:
            pass
        else:
            raise AssertionError("Reject unknown status values")


def check_orders():
    """Run against the local server. Each run simulates two distinct purchases."""
    from concurrent.futures import ThreadPoolExecutor
    from urllib.request import Request, urlopen
    from uuid import uuid4

    def send(key):
        request = Request("http://127.0.0.1:8765/api/orders",
                          data=json.dumps({"key": key}).encode(),
                          headers={"Content-Type": "application/json"})
        with urlopen(request, timeout=5) as response:
            return json.load(response)["id"]

    key = str(uuid4())
    with ThreadPoolExecutor(2) as pool:
        first, second = pool.map(send, [key, key])
    assert first == second == send(key), "Retry must return the original order ID"
    assert send(str(uuid4())) != first, "A new purchase needs its own ID"
    with closing(sqlite3.connect(DATABASE)) as db:
        assert db.execute("SELECT COUNT(*) FROM orders WHERE request_key=?", (key,)).fetchone()[0] == 1
    print("PASS: concurrent purchase, retry and new purchase")


PAGE = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>FSDA workshop</title><style>
body{max-width:42rem;margin:3rem auto;padding:1rem;font:18px system-ui}input,button{padding:.6rem;font:inherit}
</style><main><h1>FSDA · Support tickets</h1>
<section><h2>Tasks</h2><form id="tasks"><label for="title">Title</label>
<input id="title"><button>Save</button></form><p id="message" role="status"></p><ul id="list"></ul></section>
<section><h2>Orders</h2><button id="order">Place order</button>
<button id="retry">Retry same request</button><p id="orders" role="status"></p></section>
<section><h2>Contact</h2><form id="contact" novalidate>
<span>Email</span> <input type="email" id="email" required>
<span id="send" style="cursor:pointer">Send</span><p id="error"></p></form></section></main>
<script>
const el = id => document.getElementById(id);
async function listTasks() {
  const rows = await (await fetch('/api/tasks')).json();
  el('list').replaceChildren(...rows.map(row => {
    const item = document.createElement('li');
    item.textContent = row.title;
    return item;
  }));
}
listTasks();
el('tasks').onsubmit = async event => {
  event.preventDefault();
  const response = await fetch('/api/tasks', {method:'POST',
    headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:el('title').value})});
  const data = await response.json();
  if (response.status !== 200) {
    el('message').textContent = data.error || 'Save failed';
    return;
  }
  el('message').textContent = 'Saved';
  el('tasks').reset();
  await listTasks();
};
let key = crypto.randomUUID();
async function place() {
  const response = await fetch('/api/orders', {method:'POST',
    headers:{'Content-Type':'application/json'}, body:JSON.stringify({key})});
  const data = await response.json();
  el('orders').textContent = 'Order #' + data.id + ' / total: ' + data.count;
}
el('order').onclick = place;
el('retry').onclick = place;
el('send').onclick = () => {
  el('error').textContent = el('email').validity.valid ? 'Sent' : 'Enter a valid email address';
};
</script></html>"""


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, value, html=False):
        body = (value if html else json.dumps(value)).encode()
        self.send_response(status)
        self.send_header("Content-Type", ("text/html" if html else "application/json") + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/":
            return self.reply(200, PAGE, True)
        if path == "/api/tasks":
            with closing(sqlite3.connect(DATABASE)) as db:
                rows = db.execute("SELECT title FROM submissions ORDER BY id").fetchall()
            return self.reply(200, [{"title": row[0]} for row in rows])
        self.reply(404, {"error": "Not found"})

    def do_POST(self):
        try:
            data = json.loads(self.rfile.read(int(self.headers.get("Content-Length", "0"))))
        except (ValueError, UnicodeError):
            return self.reply(400, {"error": "Invalid JSON"})
        if not isinstance(data, dict):
            return self.reply(400, {"error": "Expected an object"})
        with closing(sqlite3.connect(DATABASE)) as db, db:
            if self.path == "/api/tasks":
                title = data.get("title")
                if not isinstance(title, str) or not title.strip():
                    return self.reply(422, {"error": "Field title is required"})
                db.execute("INSERT INTO submissions(title) VALUES (?)", (title.strip(),))
                db.commit()
                return self.reply(201, {"title": title.strip()})
            if self.path == "/api/orders" and isinstance(data.get("key"), str):
                time.sleep(0.5)
                order_id = create_order(db, data["key"])
                count = db.execute("SELECT count(*) FROM orders").fetchone()[0]
                db.commit()
                return self.reply(200, {"id": order_id, "count": count})
        self.reply(404, {"error": "Unknown request"})


if __name__ == "__main__":
    import sys
    if "--migration" in sys.argv:
        check_migration()
        print("PASS: 500 old tasks, new task and filter")
    elif "--orders" in sys.argv:
        check_orders()
    else:
        with closing(sqlite3.connect(DATABASE)) as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS submissions(id INTEGER PRIMARY KEY, title TEXT NOT NULL);
                CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, request_key TEXT NOT NULL);
            """)
        print("http://127.0.0.1:8765", flush=True)
        ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
