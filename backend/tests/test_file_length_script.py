import importlib.util
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "check_file_length.py"
spec = importlib.util.spec_from_file_location("check_file_length", SCRIPT)
check = importlib.util.module_from_spec(spec)
spec.loader.exec_module(check)


def write(root: Path, name: str, lines: int) -> None:
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("x = 1\n" * lines)


def test_flags_only_files_over_the_limit(tmp_path):
    write(tmp_path, "ok.py", 200)
    write(tmp_path, "too_long.py", 201)
    assert check.find_violations(tmp_path, 200) == [("too_long.py", 201)]


def test_generated_and_non_source_files_are_exempt(tmp_path):
    write(tmp_path, "app/migrations/0001_initial.py", 500)
    write(tmp_path, "frontend/package-lock.json", 500)
    write(tmp_path, "notes.md", 500)
    assert check.find_violations(tmp_path, 200) == []


def test_exit_code_reflects_result(tmp_path, capsys):
    write(tmp_path, "big.css", 300)
    assert check.main([str(tmp_path)]) == 1
    assert "big.css: 300 lines" in capsys.readouterr().out
    (tmp_path / "big.css").write_text("a{}\n")
    assert check.main([str(tmp_path)]) == 0
