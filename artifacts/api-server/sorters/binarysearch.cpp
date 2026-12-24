#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <chrono>
#include <iomanip>
using namespace std;

int main() {
    vector<string> lines;
    string line;

    while (getline(cin, line)) {
        if (!line.empty()) {
            lines.push_back(line);
        }
    }

    double target = stod(lines[0].substr(lines[0].find(":") + 1));

    // Store value + original index
    vector<pair<double, int>> indexed;
    for (int i = 1; i < (int)lines.size(); i++) {
        indexed.push_back({stod(lines[i]), i - 1});
    }

    sort(indexed.begin(), indexed.end()); // not timed

    auto start = chrono::high_resolution_clock::now();

    int found_index = -1;
    int left = 0, right = (int)indexed.size() - 1;

    while (left <= right) {
        int mid = (left + right) / 2;
        if (indexed[mid].first == target) {
            found_index = indexed[mid].second; // original unsorted index
            break;
        } else if (indexed[mid].first < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    auto end = chrono::high_resolution_clock::now();

    double time_ms = chrono::duration<double, milli>(end - start).count();
    cout << fixed << setprecision(4) << time_ms << " " << found_index << endl;
}
