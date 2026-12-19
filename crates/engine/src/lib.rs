//! Prealgebra 계산 엔진. 시각화에 필요한 수치 계산을 담당합니다.
use wasm_bindgen::prelude::*;

/// n의 소인수분해를 [소수, 지수, 소수, 지수, ...] 형태로 반환.
#[wasm_bindgen]
pub fn prime_factors(mut n: u32) -> Vec<u32> {
    let mut out = Vec::new();
    let mut p = 2;
    while p * p <= n {
        let mut e = 0;
        while n % p == 0 {
            n /= p;
            e += 1;
        }
        if e > 0 {
            out.push(p);
            out.push(e);
        }
        p += 1;
    }
    if n > 1 {
        out.push(n);
        out.push(1);
    }
    out
}

/// 최대공약수 (유클리드 호제법).
#[wasm_bindgen]
pub fn gcd(a: u32, b: u32) -> u32 {
    if b == 0 { a } else { gcd(b, a % b) }
}

/// 분수를 기약분수로: [분자, 분모].
#[wasm_bindgen]
pub fn simplify_fraction(num: i32, den: i32) -> Vec<i32> {
    if den == 0 {
        return vec![num, den];
    }
    let g = gcd(num.unsigned_abs(), den.unsigned_abs()) as i32;
    let s = if den < 0 { -1 } else { 1 };
    vec![s * num / g, s * den / g]
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn factors() {
        assert_eq!(prime_factors(360), vec![2, 3, 3, 2, 5, 1]);
    }
    #[test]
    fn fractions() {
        assert_eq!(simplify_fraction(6, -8), vec![-3, 4]);
    }
}
