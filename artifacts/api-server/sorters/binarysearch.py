import sys
import time

lines = sys.stdin.read().strip().splitlines()

target = float(lines[0].split(":")[1])
arr = [float(x) for x in lines[1:]]

# Keep original indices before sorting
indexed = list(enumerate(arr))  # (original_index, value)
indexed.sort(key=lambda x: x[1])  # sort by value, not timed

start = time.perf_counter()

left, right = 0, len(indexed) - 1
found_index = -1

while left <= right:
    mid = (left + right) // 2
    if indexed[mid][1] == target:
        found_index = indexed[mid][0]  # original unsorted index
        break
    elif indexed[mid][1] < target:
        left = mid + 1
    else:
        right = mid - 1

end = time.perf_counter()

time_ms = (end - start) * 1000
print(f"{time_ms:.4f} {found_index}")
