import struct, ipaddress

# 1. Encapsulation: each layer wraps the one above with its own header.
payload = b"GET / HTTP/1.1\r\nHost: example.com\r\n\r\n"
tcp = struct.pack("!HHIIBBHHH", 51000, 80, 1000, 0, 5 << 4, 0x18, 65535, 0, 0) + payload   # 20-byte header
def checksum(data):
    if len(data) % 2: data += b"\0"
    s = sum(struct.unpack(f"!{len(data) // 2}H", data))
    while s >> 16: s = (s & 0xFFFF) + (s >> 16)              # ones'-complement sum
    return ~s & 0xFFFF
src, dst = ipaddress.ip_address("192.168.1.20").packed, ipaddress.ip_address("93.184.215.14").packed
ip_hdr = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(tcp), 1, 0, 64, 6, 0, src, dst)
ip_hdr = ip_hdr[:10] + struct.pack("!H", checksum(ip_hdr)) + ip_hdr[12:]
frame = b"\xaa" * 14 + ip_hdr + tcp + b"\0" * 4                 # Ethernet: 14-byte header, 4-byte trailer
print(f"application {len(payload)} B -> TCP segment {len(tcp)} B -> IP packet {len(ip_hdr) + len(tcp)} B -> Ethernet frame {len(frame)} B")
print(f"IP header checksum {struct.unpack('!H', ip_hdr[10:12])[0]:#06x}; "
      f"re-checking the whole header gives {checksum(ip_hdr):#06x} (0 means intact)")

# 2. Addresses and prefixes.
net = ipaddress.ip_network("10.20.0.0/14")
print(f"{net}: {net.num_addresses:,} addresses, netmask {net.netmask}, contains 10.23.7.9: {ipaddress.ip_address('10.23.7.9') in net}")

# 3. Latency and bandwidth: time to fetch an object = handshake + propagation + transmission.
def fetch_ms(size_bytes, rtt_ms, mbps, rtts=2):              # 1 RTT for TCP setup, 1 for request/response
    return rtts * rtt_ms + size_bytes * 8 / (mbps * 1e6) * 1e3
for size in [10e3, 1e6, 100e6]:
    print(f"{size / 1e3:>8,.0f} kB over 100 Mb/s, RTT 80 ms: {fetch_ms(size, 80, 100):8.1f} ms")
bdp = 80e-3 * 100e6 / 8
print(f"bandwidth-delay product, 100 Mb/s x 80 ms = {bdp / 1e3:,.0f} kB in flight to fill the pipe")
print(f"light in fibre, London-Sydney 17,000 km: one-way at least {17_000 / 200_000 * 1e3:.0f} ms")

# 4. DNS: iterative resolution from the root, following referrals.
zones = {".": {"com.": "a.gtld-servers.net"}, "com.": {"example.com.": "a.iana-servers.net"},
         "example.com.": {"www.example.com.": "93.184.215.14"}}
def resolve(name):
    zone, path = ".", []
    while True:
        for suffix, answer in zones[zone].items():
            if name.endswith(suffix):
                path.append(f"{zone} -> {answer}")
                if suffix == name: return answer, path
                zone = suffix; break
ip, path = resolve("www.example.com.")
print("resolve www.example.com:", " | ".join(path))

# 5. The checksum, done properly: a router decrements the TTL and patches the checksum
#    incrementally (RFC 1624), and every single-bit error in the header is caught.
old_word = struct.unpack("!H", ip_hdr[8:10])[0]                  # TTL and protocol share one 16-bit word
new_hdr = ip_hdr[:8] + bytes([ip_hdr[8] - 1]) + ip_hdr[9:]
new_word = struct.unpack("!H", new_hdr[8:10])[0]
hc = struct.unpack("!H", ip_hdr[10:12])[0]
s = (~hc & 0xFFFF) + (~old_word & 0xFFFF) + new_word              # HC' = ~(~HC + ~m + m')
while s >> 16: s = (s & 0xFFFF) + (s >> 16)
new_hdr = new_hdr[:10] + struct.pack("!H", ~s & 0xFFFF) + new_hdr[12:]
print(f"TTL 64 -> 63: incremental checksum {~s & 0xFFFF:#06x}, header re-checks to {checksum(new_hdr):#06x}")
caught = sum(checksum(bytes(b ^ (1 << j) if i == k else b for i, b in enumerate(ip_hdr))) != 0
             for k in range(20) for j in range(8))
print(f"single-bit errors detected: {caught} of {20 * 8}")

# application 37 B -> TCP segment 57 B -> IP packet 77 B -> Ethernet frame 95 B
# IP header checksum 0x8427; re-checking the whole header gives 0x0000 (0 means intact)
# 10.20.0.0/14: 262,144 addresses, netmask 255.252.0.0, contains 10.23.7.9: True
#       10 kB over 100 Mb/s, RTT 80 ms:    160.8 ms
#    1,000 kB over 100 Mb/s, RTT 80 ms:    240.0 ms
#  100,000 kB over 100 Mb/s, RTT 80 ms:   8160.0 ms
# bandwidth-delay product, 100 Mb/s x 80 ms = 1,000 kB in flight to fill the pipe
# light in fibre, London-Sydney 17,000 km: one-way at least 85 ms
# resolve www.example.com: . -> a.gtld-servers.net | com. -> a.iana-servers.net | example.com. -> 93.184.215.14
# TTL 64 -> 63: incremental checksum 0x8527, header re-checks to 0x0000
# single-bit errors detected: 160 of 160
