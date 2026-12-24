use std::io::{self, Read};
use std::time::Instant;

fn quicksort(arr: Vec<f64>) -> Vec<f64> {
    if arr.len() <= 1 {
        return arr;
    }

    let pivot = arr[arr.len() / 2];
    let mut left = Vec::new();
    let mut middle = Vec::new();
    let mut right = Vec::new();

    for x in arr {
        if x < pivot {
            left.push(x);
        } else if x == pivot {
            middle.push(x);
        } else {
            right.push(x);
        }
    }

    let mut result = quicksort(left);
    result.extend(middle);
    result.extend(quicksort(right));
    result
}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();

    let arr: Vec<f64> = input
        .lines()
        .filter(|line| !line.trim().is_empty())
        .map(|line| line.trim().parse::<f64>().unwrap())
        .collect();

    let start = Instant::now();
    let _sorted = quicksort(arr);
    let duration = start.elapsed();

    let time_ms = duration.as_secs_f64() * 1000.0;
    println!("{:.4}", time_ms);
}
