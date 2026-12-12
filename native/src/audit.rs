use std::cell::Cell;
thread_local! {
    pub static POLICY: Cell<usize> = const { Cell::new(0) };
    pub static INDEX_ROWS: Cell<u64> = const { Cell::new(0) };
    pub static BUILDS: Cell<u64> = const { Cell::new(0) };
    pub static PROBES: Cell<u64> = const { Cell::new(0) };
    pub static ITERATED: Cell<u64> = const { Cell::new(0) };
}
pub fn reset(policy: usize) {
    POLICY.set(policy);
    INDEX_ROWS.set(0);
    BUILDS.set(0);
    PROBES.set(0);
    ITERATED.set(0);
}
