gib = 2**30
weights = 2**32 * 2
batch, layers, heads, width, bytes_per_value = 8, 32, 8, 128, 2
per_position = 2 * batch * layers * heads * width * bytes_per_value
for length in (1024, 4096, 8192, 16384):
    cache = length * per_position
    print(f"T={length:5d}  total={(weights+cache)/gib:4.1f} GiB  "
          f"halve weights={(weights/2+cache)/gib:4.1f} GiB  "
          f"halve cache={(weights+cache/2)/gib:4.1f} GiB")
print(f"equal savings at T={weights // per_position}")

# T= 1024  total= 9.0 GiB  halve weights= 5.0 GiB  halve cache= 8.5 GiB
# T= 4096  total=12.0 GiB  halve weights= 8.0 GiB  halve cache=10.0 GiB
# T= 8192  total=16.0 GiB  halve weights=12.0 GiB  halve cache=12.0 GiB
# T=16384  total=24.0 GiB  halve weights=20.0 GiB  halve cache=16.0 GiB
# equal savings at T=8192
