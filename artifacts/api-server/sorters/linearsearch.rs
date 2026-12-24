use std::io::{self, Read};
use std::time::Instant;

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();

    let mut lines = input.lines().filter(|l| !l.trim().is_empty());

    let target_line = lines.next().unwrap();
    let target: f64 = target_line.split(':').nth(1).unwrap().parse().unwrap();

    let nums: Vec<f64> = lines.map(|l| l.parse::<f64>().unwrap()).collect();

    let start = Instant::now();

    let found_index: i64 = nums
        .iter()
        .position(|x| *x == target)
        .map(|i| i as i64)
        .unwrap_or(-1);

    let duration = start.elapsed();
    let time_ms = duration.as_secs_f64() * 1000.0;

    println!("{:.4} {}", time_ms, found_index);
}
