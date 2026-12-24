use std::io::{self, Read};
use std::time::Instant;

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();

    let mut lines = input.lines().filter(|l| !l.trim().is_empty());

    let target_line = lines.next().unwrap();
    let target: f64 = target_line.split(':').nth(1).unwrap().parse().unwrap();

    let nums: Vec<f64> = lines.map(|l| l.parse::<f64>().unwrap()).collect();

    // Store value + original index
    let mut indexed: Vec<(f64, usize)> = nums
        .iter()
        .copied()
        .enumerate()
        .map(|(i, v)| (v, i))
        .collect();

    indexed.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap()); // not timed

    let start = Instant::now();

    let found_index: i64 = match indexed.binary_search_by(|x| x.0.partial_cmp(&target).unwrap()) {
        Ok(pos) => indexed[pos].1 as i64, // original unsorted index
        Err(_) => -1,
    };

    let duration = start.elapsed();
    let time_ms = duration.as_secs_f64() * 1000.0;

    println!("{:.4} {}", time_ms, found_index);
}
