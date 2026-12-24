import sys
import time

# Read input
arr = [float(x) for x in sys.stdin.read().strip().split()]

start = time.perf_counter()

# Bubble Sort
n = len(arr)
for i in range(n):
    for j in range(0, n - i - 1):
        if arr[j] > arr[j + 1]:
            arr[j], arr[j + 1] = arr[j + 1], arr[j]

end = time.perf_counter()

time_ms = (end - start) * 1000
print(f"{time_ms:.4f}")
