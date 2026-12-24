use std::io::{self, Read};
use std::time::Instant;

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();

    let mut nums: Vec<f64> = input
        .lines()
        .filter(|l| !l.trim().is_empty())
        .map(|l| l.trim().parse::<f64>().unwrap())
        .collect();

    let start = Instant::now();

    let n = nums.len();
    for i in 0..n {
        for j in 0..n - i - 1 {
            if nums[j] > nums[j + 1] {
                nums.swap(j, j + 1);
            }
        }
    }

    let duration = start.elapsed();
    let time_ms = duration.as_secs_f64() * 1000.0;

    println!("{:.4}", time_ms);
}
