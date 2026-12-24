#include <iomanip>
#include <iostream>
#include <vector>
#include <sstream>
#include <chrono>

using namespace std;

vector<double> quicksort(vector<double> arr) {
    if (arr.size() <= 1) return arr;

    double pivot = arr[arr.size() / 2];
    vector<double> left, middle, right;

    for (double x : arr) {
        if (x < pivot) left.push_back(x);
        else if (x == pivot) middle.push_back(x);
        else right.push_back(x);
    }

    vector<double> result = quicksort(left);
    result.insert(result.end(), middle.begin(), middle.end());
    vector<double> right_sorted = quicksort(right);
    result.insert(result.end(), right_sorted.begin(), right_sorted.end());

    return result;
}

int main() {
    vector<double> arr;
    string line;

    while (getline(cin, line)) {
        if (!line.empty()) {
            arr.push_back(stod(line));
        }
    }

    auto start = chrono::high_resolution_clock::now();
    quicksort(arr);
    auto end = chrono::high_resolution_clock::now();

    double time_ms = chrono::duration<double, milli>(end - start).count();
    cout << fixed << setprecision(4) << time_ms << endl;

    return 0;
}
