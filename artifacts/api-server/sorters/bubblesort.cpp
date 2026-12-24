#include <iostream>
#include <vector>
#include <string>
#include <chrono>
#include <iomanip>
using namespace std;

int main() {
    vector<double> arr;
    string line;

    while (getline(cin, line)) {
        if (!line.empty()) {
            arr.push_back(stod(line));
        }
    }

    auto start = chrono::high_resolution_clock::now();

    int n = (int)arr.size();
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
            }
        }
    }

    auto end = chrono::high_resolution_clock::now();

    double time_ms = chrono::duration<double, milli>(end - start).count();
    cout << fixed << setprecision(4) << time_ms << endl;
}
