use std::io::{self, Read};
use std::time::Instant;

fn merge(left: Vec<f64>, right: Vec<f64>) -> Vec<f64> {
    let mut result = Vec::with_capacity(left.len() + right.len());
    let mut i = 0;
    let mut j = 0;

    while i < left.len() && j < right.len() {
        if left[i] < right[j] {
            result.push(left[i]);
            i += 1;
        } else {
            result.push(right[j]);
            j += 1;
        }
    }

    result.extend_from_slice(&left[i..]);
    result.extend_from_slice(&right[j..]);
    result
}

fn mergesort(arr: Vec<f64>) -> Vec<f64> {
    if arr.len() <= 1 {
        return arr;
    }

    let mid = arr.len() / 2;
    let left = mergesort(arr[..mid].to_vec());
    let right = mergesort(arr[mid..].to_vec());

    merge(left, right)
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
    let _sorted = mergesort(arr);
    let duration = start.elapsed();

    let time_ms = duration.as_secs_f64() * 1000.0;
    println!("{:.4}", time_ms);
}
