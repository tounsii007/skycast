"""Package a labelled local Next build without copying a second runtime tree."""
import argparse
import hashlib
import json
from pathlib import Path
import sys
import zipfile


def inside(path, root):
    resolved = path.resolve()
    if not resolved.is_relative_to(root.resolve()):
        raise ValueError(f'Artifact path leaves its allowed root: {path.name}')
    return resolved


def package_review(web, build, output):
    web = web.resolve()
    build = inside(build, web)
    output = inside(output, web.parent)
    if output.exists():
        raise ValueError('Choose a new output file; existing artifacts are preserved')
    required = json.loads((build / 'required-server-files.json').read_text(encoding='utf-8'))
    tracing_root = Path(required['config']['outputFileTracingRoot']).resolve()
    if tracing_root != web:
        raise ValueError('This review packager requires an application-local tracing root')
    sample_page = next((page for page in [build / 'server/app/de.html', build / 'server/app/index.html'] if page.exists()), None)
    if sample_page is None:
        raise ValueError('A generated, labelled home page is required')
    html = sample_page.read_text(encoding='utf-8')
    if 'Lokale Vorschau' not in html or 'Beispieldaten' not in html:
        raise ValueError('Only explicitly labelled sample builds may use this review packager')
    built_package = build / 'standalone/package.json'
    version = json.loads(built_package.read_text(encoding='utf-8'))['version']
    if f'v{version}' not in html:
        raise ValueError('Built package and rendered application versions differ')

    selected = {}

    def add(source, name=None):
        source = inside(source, web)
        if not source.is_file():
            raise ValueError(f'Missing runtime input: {source.name}')
        relative = name or source.relative_to(web).as_posix()
        parts = Path(relative).parts
        if any(part.startswith('.env') for part in parts) and not relative.endswith('.env.example'):
            raise ValueError('Environment files must not enter review packages')
        if Path(relative).is_absolute() or '..' in parts:
            raise ValueError('Unsafe archive entry')
        selected[relative] = source

    traces = [build / 'next-server.js.nft.json', *sorted((build / 'server').rglob('*.nft.json'))]
    for trace in traces:
        data = json.loads(trace.read_text(encoding='utf-8'))
        for relative in data['files']:
            add(trace.parent / relative)
    for relative in required['files']:
        add(web / relative)
    for relative in ['BUILD_ID', 'required-server-files.json']:
        add(build / relative)
    for folder in [build / 'server/app', build / 'server/pages', build / 'static', web / 'public']:
        if folder.exists():
            for source in sorted(folder.rglob('*')):
                if source.is_file():
                    add(source)
    add(built_package, 'package.json')
    add(build / 'standalone/server.js', 'server.js')

    prerender = json.loads((build / 'prerender-manifest.json').read_text(encoding='utf-8'))
    missing_html = []
    for route in prerender['routes']:
        cache_file = build / 'server/app' / (route.strip('/') or 'index')
        # API/text/metadata routes are not HTML pages.
        if (prerender['routes'][route].get('dataRoute') or '').endswith('.rsc') and not Path(str(cache_file) + '.html').exists():
            missing_html.append(route)
    manifest = {
        'kind': 'local-review-only', 'deployable': False,
        'buildId': (build / 'BUILD_ID').read_text().strip(),
        'version': version,
        'platform': sys.platform, 'sampleData': True,
        'missingPrerenderHtml': missing_html,
        'runtimeFiles': [],
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for name, source in sorted(selected.items()):
            digest = hashlib.sha256()
            with source.open('rb') as reader, archive.open(name, 'w', force_zip64=True) as writer:
                while block := reader.read(1024 * 1024):
                    digest.update(block)
                    writer.write(block)
            manifest['runtimeFiles'].append({'path': name, 'bytes': source.stat().st_size, 'sha256': digest.hexdigest()})
        archive.writestr('review-package.json', json.dumps(manifest, indent=2))
    with zipfile.ZipFile(output) as archive:
        if archive.testzip() is not None:
            raise ValueError('Archive integrity check failed')
    return {'artifact': str(output), 'bytes': output.stat().st_size,
            'runtimeBytes': sum(item['bytes'] for item in manifest['runtimeFiles']),
            'files': len(selected), 'deployable': False, 'missingPrerenderHtml': missing_html}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--build', default='.next-optimization-build')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    web = Path(__file__).resolve().parent.parent
    print(json.dumps(package_review(web, web / args.build, Path(args.output)), indent=2))
