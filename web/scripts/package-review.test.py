import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import zipfile

spec = importlib.util.spec_from_file_location('package_review', Path(__file__).with_name('package-review.py'))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class PackageReviewTest(unittest.TestCase):
    def test_bounds_paths(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            with self.assertRaises(ValueError):
                module.inside(root / '../outside', root)

    def test_preserves_runtime_assets_and_labels_the_archive(self):
        with tempfile.TemporaryDirectory() as folder:
            web = Path(folder) / 'web'
            build = web / '.next-review'
            files = {
                'package.json': '{"version":"1.41.59"}',
                '.next-review/BUILD_ID': 'fixture',
                '.next-review/server/app/de.html': 'Lokale Vorschau · Beispieldaten Weathervio v1.41.58',
                '.next-review/standalone/package.json': '{"version":"1.41.58"}',
                '.next-review/standalone/server.js': '/* generated entry */',
                '.next-review/next-server.js.nft.json': '{"files":[]}',
                '.next-review/static/app.js': '/* asset */',
                'public/icon.svg': '<svg/>',
                '.next-review/prerender-manifest.json': '{"routes":{"/de":{"dataRoute":"/de.rsc"}}}',
            }
            for relative, text in files.items():
                target = web / relative
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(text, encoding='utf-8')
            required = {'config': {'outputFileTracingRoot': str(web)}, 'files': ['.next-review/prerender-manifest.json']}
            (build / 'required-server-files.json').write_text(json.dumps(required))
            output = Path(folder) / 'review.zip'
            result = module.package_review(web, build, output)
            self.assertFalse(result['deployable'])
            self.assertEqual(result['missingPrerenderHtml'], [])
            with zipfile.ZipFile(output) as archive:
                self.assertIn('server.js', archive.namelist())
                self.assertIn('public/icon.svg', archive.namelist())
                self.assertIn('.next-review/static/app.js', archive.namelist())
                manifest = json.loads(archive.read('review-package.json'))
                self.assertEqual(manifest['version'], '1.41.58')
                self.assertEqual(json.loads(archive.read('package.json'))['version'], '1.41.58')
                self.assertTrue(manifest['sampleData'])
                self.assertTrue(all(len(item['sha256']) == 64 for item in manifest['runtimeFiles']))
            with self.assertRaises(ValueError):
                module.package_review(web, build, output)
            (web / '.env.local').write_text('PRIVATE_VALUE=never-export')
            (build / 'next-server.js.nft.json').write_text(json.dumps({'files': ['../.env.local']}))
            with self.assertRaisesRegex(ValueError, 'Environment files'):
                module.package_review(web, build, Path(folder) / 'unsafe.zip')


if __name__ == '__main__':
    unittest.main()
