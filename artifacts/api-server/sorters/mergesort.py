import sys
import time

sys.setrecursionlimit(100000)

def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] < right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result

data = sys.stdin.read().strip().split()
arr = [float(x) for x in data]

start = time.perf_counter()
merge_sort(arr)
end = time.perf_counter()

time_ms = (end - start) * 1000
print(f"{time_ms:.4f}")
