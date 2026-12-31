import tempfile
import unittest
from pathlib import Path

from check_writing_review import verified_reads


class ReviewEvidenceTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.directory = Path(temp.name) / ".claude/skills"
        self.path = self.directory / "potato-writing-review/SKILL.md"
        self.path.parent.mkdir(parents=True)
        self.path.write_text("title\nbody\n", encoding="utf-8")
        self.call = dict(
            type="tool_use", name="Read", id="a", input={"file_path": str(self.path)}
        )
        self.result = dict(
            type="tool_result", tool_use_id="a", content="1\ttitle\n2\tbody\n3\t"
        )

    def test_complete_read(self):
        self.assertEqual(
            verified_reads([self.call, self.result], self.directory),
            {"potato-writing-review"},
        )

    def test_unverified_reads(self):
        for change in (
            dict(is_error=True),
            dict(content="title"),
            dict(content="title\nold body"),
            dict(tool_use_id="b"),
        ):
            with self.subTest(change=change):
                self.assertFalse(
                    verified_reads([self.call, self.result | change], self.directory)
                )

    def test_wrong_install_and_other_turn(self):
        other = self.directory.parent / "potato-writing-review/SKILL.md"
        wrong = self.call | {"input": {"file_path": str(other)}}
        self.assertFalse(verified_reads([wrong, self.result], self.directory))
        self.assertFalse(verified_reads([self.call], self.directory))
        self.assertFalse(verified_reads([self.result], self.directory))
