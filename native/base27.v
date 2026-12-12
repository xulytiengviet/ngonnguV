// Vlang integer kernel for the V language. GPL-3.0-or-later.
// B27 digits a..z, space. Three balanced trits are ordered high to low.
module main

pub fn digit(code int) int {
	if code == 32 {
		return 26
	}
	if code < 97 || code > 122 {
		return -1
	}
	return code - 97
}

pub fn symbol(d int) int {
	if d == 26 {
		return 32
	}
	if d < 0 || d >= 26 {
		return -1
	}
	return 97 + d
}

pub fn trit(d int, pos int) int {
	if d < 0 || d > 26 || pos < 0 || pos > 2 {
		return -2
	}
	if pos == 0 {
		return d / 9 - 1
	}
	if pos == 1 {
		return (d / 3) % 3 - 1
	}
	return d % 3 - 1
}

pub fn restore(a int, b int, c int) int {
	if a < -1 || a > 1 || b < -1 || b > 1 || c < -1 || c > 1 {
		return -1
	}
	return 9 * a + 3 * b + c + 13
}

pub fn crt(a int, b int) int {
	if a < 0 || a > 3 || b < 0 || b > 26 {
		return -1
	}
	return (81 * a + 28 * b) % 108
}
