import sys
import time

sys.setrecursionlimit(100000)

def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

data = sys.stdin.read().strip().split()
arr = [float(x) for x in data]

start = time.perf_counter()
quicksort(arr)
end = time.perf_counter()

time_ms = (end - start) * 1000
print(f"{time_ms:.4f}")
