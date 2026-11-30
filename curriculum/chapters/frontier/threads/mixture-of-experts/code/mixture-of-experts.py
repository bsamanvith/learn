from math import ceil

requests = [[8, 4, 2, 2] for _ in range(4)]
tokens = sum(map(sum, requests))
for factor in (1.0, 1.25, 1.5, 2.0):
    capacity = ceil(factor * tokens / 4)
    used = [0] * 4
    remote = 0
    for source, row in enumerate(requests):
        for expert, requested in enumerate(row):
            accepted = min(requested, capacity - used[expert])
            used[expert] += accepted
            if source != expert:
                remote += accepted
    dropped = tokens - sum(used)
    payload = 2 * remote * 256 * 2
    print(f"slots={capacity:2d}  dropped={dropped:2d}  "
          f"remote={remote:2d}  traffic={payload // 1024} KiB")

# slots=16  dropped=16  remote=32  traffic=32 KiB
# slots=20  dropped=12  remote=36  traffic=36 KiB
# slots=24  dropped= 8  remote=40  traffic=40 KiB
# slots=32  dropped= 0  remote=48  traffic=48 KiB
