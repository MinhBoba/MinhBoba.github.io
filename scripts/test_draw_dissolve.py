import unittest

import draw_dissolve


class DissolveTest(unittest.TestCase):
    def test_a_block_that_came_up_stays_up(self):
        drawings = draw_dissolve.frames()
        for before, after in zip(drawings, drawings[1:]):
            self.assertTrue(all(b == "x" for a, b in zip(before, after) if a == "x"))
            self.assertGreater(after.count("x"), before.count("x"))

    def test_the_committed_stylesheet_matches_the_script(self):
        self.assertEqual(draw_dissolve.OUTPUT.read_text(encoding="utf-8"), draw_dissolve.stylesheet())


if __name__ == "__main__":
    unittest.main()
