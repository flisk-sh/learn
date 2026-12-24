test "$(sort data/train.jsonl data/valid.jsonl data/test.jsonl | uniq -d | wc -l)" -eq 0
