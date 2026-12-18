import unittest
from compare import compare
from engine import evaluate
class Routes(unittest.TestCase):
    def test_grid(self):
        self.assertEqual(compare()["synthetic_grid_pairs"],100)
    def test_missing_coordinate(self):
        with self.assertRaises(ValueError):
            evaluate(dict(start="x",goal="y",roads=[],algorithm="astar",coordinates={}))
    def test_disconnected(self):
        self.assertIsNone(evaluate(dict(start="x",goal="y",roads=[]))["seconds"])
