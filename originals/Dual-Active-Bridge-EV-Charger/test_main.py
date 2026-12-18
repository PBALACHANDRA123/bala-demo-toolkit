import unittest
from math import pi
from main import normalized_power
class Tests(unittest.TestCase):
    def test_endpoints(self):
        self.assertEqual(normalized_power(0),0)
        self.assertEqual(normalized_power(pi/2),1)
    def test_invalid(self):
        with self.assertRaises(ValueError): normalized_power(-1)
