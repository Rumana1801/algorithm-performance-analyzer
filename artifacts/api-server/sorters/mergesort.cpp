#include <iomanip>
#include <iostream>
#include <vector>
#include <string>
#include <chrono>

using namespace std;

vector<double> merge_vectors(const vector<double>& left, const vector<double>& right) {
    vector<double> result;
    int i = 0, j = 0;

    while (i < (int)left.size() && j < (int)right.size()) {
        if (left[i] < right[j]) {
            result.push_back(left[i]);
            i++;
        } else {
            result.push_back(right[j]);
            j++;
        }
    }

    while (i < (int)left.size()) {
        result.push_back(left[i]);
        i++;
    }

    while (j < (int)right.size()) {
        result.push_back(right[j]);
        j++;
    }

    return result;
}

vector<double> mergesort(vector<double> arr) {
    if (arr.size() <= 1) return arr;

    int mid = arr.size() / 2;
    vector<double> left(arr.begin(), arr.begin() + mid);
    vector<double> right(arr.begin() + mid, arr.end());

    left = mergesort(left);
    right = mergesort(right);

    return merge_vectors(left, right);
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
    mergesort(arr);
    auto end = chrono::high_resolution_clock::now();

    double time_ms = chrono::duration<double, milli>(end - start).count();
    cout << fixed << setprecision(4) << time_ms << endl;

    return 0;
}
