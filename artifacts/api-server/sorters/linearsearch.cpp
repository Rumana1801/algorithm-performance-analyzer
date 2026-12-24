#include <iostream>
#include <vector>
#include <string>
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

    vector<double> arr;
    for (int i = 1; i < (int)lines.size(); i++) {
        arr.push_back(stod(lines[i]));
    }

    auto start = chrono::high_resolution_clock::now();

    int found_index = -1;
    for (int i = 0; i < (int)arr.size(); i++) {
        if (arr[i] == target) {
            found_index = i;
            break;
        }
    }

    auto end = chrono::high_resolution_clock::now();

    double time_ms = chrono::duration<double, milli>(end - start).count();
    cout << fixed << setprecision(4) << time_ms << " " << found_index << endl;
}
