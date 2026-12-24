import sys
import time

lines = sys.stdin.read().strip().splitlines()

target = float(lines[0].split(":")[1])
arr = [float(x) for x in lines[1:]]

start = time.perf_counter()

found_index = -1
for i, x in enumerate(arr):
    if x == target:
        found_index = i
        break

end = time.perf_counter()

time_ms = (end - start) * 1000
print(f"{time_ms:.4f} {found_index}")
