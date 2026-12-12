use gj::{audit, join::*, sql::Attribute, trie::*, util::View, ColInner};
use serde::{Deserialize, Serialize};
use std::{fs, rc::Rc};
#[derive(Deserialize)]
struct Case {
    id: String,
    pattern: String,
    size: usize,
    seed: usize,
    r: Vec<i32>,
    relations: Vec<Vec<[i32; 3]>>,
}
#[derive(Serialize)]
struct Record {
    case_id: String,
    policy: String,
    index_rows: u64,
    builds: u64,
    probes: u64,
    iterated: u64,
    output: Vec<Vec<i32>>,
}
fn attr(name: &str) -> Attribute {
    Attribute {
        table_name: "q".into(),
        attr_name: name.into(),
    }
}
fn main() {
    let cases: Vec<Case> =
        serde_json::from_slice(&fs::read("../study/cohort.json").unwrap()).unwrap();
    let mut records = Vec::new();
    for c in cases {
        let _ = (&c.pattern, c.size, c.seed);
        for (policy, name) in ["exact", "estimate", "fixed"].iter().enumerate() {
            let mut tables = vec![Table::Arr {
                id_cols: vec![Rc::new(ColInner::Int(c.r.clone()))],
                data_cols: vec![],
            }];
            for rows in &c.relations {
                let cols: Vec<_> = (0..3)
                    .map(|i| Rc::new(ColInner::Int(rows.iter().map(|r| r[i]).collect())))
                    .collect();
                tables.push(Table::Trie(TrieRoot::new(TrieSchema::new(
                    cols[..2].to_vec(),
                    vec![cols[2].clone()],
                ))));
            }
            let plan = vec![
                Instruction2::Lookup(
                    (0..3)
                        .map(|i| Lookup2 {
                            key: 0,
                            relation: i,
                            left: attr("x"),
                            right: attr("x"),
                        })
                        .collect(),
                ),
                Instruction2::Intersect(
                    (0..3)
                        .map(|i| Intersection2 {
                            relation: i,
                            attr: attr("z"),
                        })
                        .collect(),
                ),
            ];
            let mut out = View {
                arity: 5,
                vec: vec![],
            };
            audit::reset(policy);
            free_join(16, 0, &tables, &plan, &mut out);
            let mut output: Vec<Vec<i32>> = out
                .vec
                .chunks(5)
                .map(|r| r.iter().map(|v| v.as_num()).collect())
                .collect();
            output.sort();
            records.push(Record {
                case_id: c.id.clone(),
                policy: name.to_string(),
                index_rows: audit::INDEX_ROWS.get(),
                builds: audit::BUILDS.get(),
                probes: audit::PROBES.get(),
                iterated: audit::ITERATED.get(),
                output,
            });
        }
    }
    fs::write(
        "../results/records.json",
        serde_json::to_vec(&records).unwrap(),
    )
    .unwrap();
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn duplicate_and_disjoint_controls() {
        for (right, expected) in [
            (
                vec![4, 4],
                vec![vec![4, 0, 0], vec![4, 0, 1], vec![4, 1, 0], vec![4, 1, 1]],
            ),
            (vec![7, 7], vec![]),
        ] {
            for policy in 0..3 {
                let roots: Vec<_> = [vec![4, 4], right.clone()]
                    .iter()
                    .map(|keys| {
                        TrieRoot::new(TrieSchema::new(
                            vec![Rc::new(ColInner::Int(keys.clone()))],
                            vec![Rc::new(ColInner::Int(vec![0, 1]))],
                        ))
                    })
                    .collect();
                audit::reset(policy);
                let refs: Vec<_> = roots.iter().map(|t| t.as_ref()).collect();
                let selected = (0..2)
                    .min_by_key(|&i| match policy {
                        0 => refs[i].len(),
                        1 => refs[i].guess_len(),
                        _ => i,
                    })
                    .unwrap();
                let mut rows = vec![];
                refs[selected].for_each(|key, sub| {
                    if let Some(other) = refs[1 - selected].get(key) {
                        sub.for_each_data(|a| {
                            other.for_each_data(|b| {
                                let mut r = vec![key, a[0].as_num(), b[0].as_num()];
                                if selected == 1 {
                                    r.swap(1, 2)
                                }
                                rows.push(r)
                            })
                        });
                    }
                });
                rows.sort();
                assert_eq!(rows, expected);
            }
        }
    }
}
