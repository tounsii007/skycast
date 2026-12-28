import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('edge_health', Path(__file__).with_name('edge-health.py'))
edge = importlib.util.module_from_spec(spec)
spec.loader.exec_module(edge)


class EdgeHealthTest(unittest.TestCase):
    def test_distinguishes_connection_rate_and_prefetch_failures(self):
        report = edge.summarize([
            'request status=200 pf=0',
            'request status=429 rl=REJECTED cl=- pf=1',
            'request status=429 rl=- cl=REJECTED pf=0',
            'legacy status=429',
            'request status=502 pf=0',
        ])
        self.assertEqual(report['counts']['requests'], 5)
        self.assertEqual(report['counts']['connection_rejections'], 1)
        self.assertEqual(report['counts']['rate_rejections'], 1)
        self.assertEqual(report['counts']['server_errors'], 1)
        self.assertEqual(report['limited_by_request_kind'], {'prefetch': 1, 'non_prefetch': 1, 'unknown': 1})
        self.assertEqual(report['limited_percent'], 60)

    def test_reads_metric_fields_outside_the_request_and_user_agent(self):
        report = edge.summarize([
            'time local "GET /weather?status=502 HTTP/2.0" status=200 agent="pf=1" pf=0',
            'time local "GET /weather HTTP/2.0" status=429 agent="pf=1 cl=REJECTED" rl=REJECTED cl=- pf=0',
        ])
        self.assertEqual(report['counts'], {'requests': 2, 'limited': 1, 'rate_rejections': 1})
        self.assertEqual(report['limited_by_request_kind'], {'non_prefetch': 1})


if __name__ == '__main__':
    unittest.main()
