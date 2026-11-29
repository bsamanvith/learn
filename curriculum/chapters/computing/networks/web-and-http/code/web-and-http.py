import http.server, threading, socket, random, json
from collections import OrderedDict

# 1. A real HTTP exchange on localhost: write the request bytes by hand, read the response bytes.
class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def do_GET(self):
        body = json.dumps({"path": self.path, "agent": self.headers["User-Agent"]}).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body))); self.send_header("Cache-Control", "max-age=60")
        self.end_headers(); self.wfile.write(body)
    def log_message(self, *a): pass
srv = http.server.HTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
with socket.create_connection(srv.server_address) as s:
    s.sendall(b"GET /api/items?id=7 HTTP/1.1\r\nHost: localhost\r\nUser-Agent: learn/1.0\r\nConnection: close\r\n\r\n")
    raw = b""
    while chunk := s.recv(4096): raw += chunk
srv.shutdown()
head, body = raw.split(b"\r\n\r\n", 1)
lines = head.decode().split("\r\n")
print("status line:", lines[0])
print("headers:", [l for l in lines[1:] if l.split(":")[0] in ("Content-Type", "Content-Length", "Cache-Control")])
print("body:", body.decode())

# 2. A CDN edge cache: Zipf-distributed requests over 10,000 objects, LRU caches of several sizes.
rng, N = random.Random(4), 10_000
weights = [1 / (i + 1) for i in range(N)]
reqs = rng.choices(range(N), weights=weights, k=200_000)
def lru_hit_rate(size):
    c, hits = OrderedDict(), 0
    for r in reqs:
        if r in c: hits += 1; c.move_to_end(r)
        else:
            c[r] = 1
            if len(c) > size: c.popitem(last=False)
    return hits / len(reqs)
for size in [10, 100, 1000]:
    h = lru_hit_rate(size)
    print(f"edge cache holding {size / N:5.1%} of objects: hit rate {h:.1%}, mean latency {h * 10 + (1 - h) * 120:5.1f} ms (10 ms edge, 120 ms origin)")

# 3. Theory for the same cache. Under independent requests, the best fixed content is the top k objects,
#    hit rate H_k / H_N; Che's approximation for LRU solves sum_i (1 - exp(-p_i T)) = k for T.
import math
tot = sum(weights); p = [w / tot for w in weights]
def che(k):
    lo, hi = 0.0, 1e9
    for _ in range(100):
        T = (lo + hi) / 2
        if sum(1 - math.exp(-pi * T) for pi in p) < k: lo = T
        else: hi = T
    return sum(pi * (1 - math.exp(-pi * T)) for pi in p)
for size in [10, 100, 1000]:
    print(f"cache {size:>4}: best static (top {size}) {sum(p[:size]):.1%}, Che's LRU estimate {che(size):.1%}")

# 4. Round trips before the first byte of a page, for an RTT of 50 ms.
rtt = 50
setups = {"HTTP/1.1 over TCP + TLS 1.2": 1 + 2, "HTTP/2 over TCP + TLS 1.3": 1 + 1, "HTTP/3 over QUIC": 1, "HTTP/3, resumed (0-RTT)": 0}
for name, n in setups.items():
    print(f"{name:28}: {n} RTT setup + 1 RTT request = {(n + 1) * rtt} ms")

# status line: HTTP/1.1 200 OK
# headers: ['Content-Type: application/json', 'Content-Length: 49', 'Cache-Control: max-age=60']
# body: {"path": "/api/items?id=7", "agent": "learn/1.0"}
# edge cache holding  0.1% of objects: hit rate 13.1%, mean latency 105.6 ms (10 ms edge, 120 ms origin)
# edge cache holding  1.0% of objects: hit rate 39.1%, mean latency  76.9 ms (10 ms edge, 120 ms origin)
# edge cache holding 10.0% of objects: hit rate 67.4%, mean latency  45.8 ms (10 ms edge, 120 ms origin)
# cache   10: best static (top 10) 29.9%, Che's LRU estimate 13.0%
# cache  100: best static (top 100) 53.0%, Che's LRU estimate 39.1%
# cache 1000: best static (top 1000) 76.5%, Che's LRU estimate 67.6%
# HTTP/1.1 over TCP + TLS 1.2 : 3 RTT setup + 1 RTT request = 200 ms
# HTTP/2 over TCP + TLS 1.3   : 2 RTT setup + 1 RTT request = 150 ms
# HTTP/3 over QUIC            : 1 RTT setup + 1 RTT request = 100 ms
# HTTP/3, resumed (0-RTT)     : 0 RTT setup + 1 RTT request = 50 ms
