import unittest
from main import contains,review
class Tests(unittest.TestCase):
    def test_match(self): self.assertTrue(contains('ABABAC','abac'))
    def test_review(self): self.assertTrue(review('I need help'))
    def test_normal(self): self.assertFalse(review('Good morning'))
