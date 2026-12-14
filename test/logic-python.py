"""Run with python3 test/logic-python.py."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sdk"))
from vlogic import VLogic


class SessionTest(unittest.TestCase):
    def test_pipeline(self):
        with VLogic() as client:
            self.assertEqual(client.analyze("xuv lij")["output"], "xử lý")
            self.assertEqual(client.analyze("ses", "strict")["words"][0]["selected"], None)
            with self.assertRaisesRegex(ValueError, "E_LOGIC"):
                client.analyze("xuv lij", pairs=(("xử", "không hợp lệ"),))
            reply = client.analyze("xuv lij", pairs=(("xử", "lí"),))
            self.assertEqual(reply["words"][1]["reason"], "conflict")
            self.assertEqual(client.analyze("xuv lij")["output"], "xử lý")
        self.assertRaises(RuntimeError, client.analyze, "xuv lij")


if __name__ == "__main__":
    unittest.main()
