"""Daily discovery only: never writes the published catalogue or editorial approval."""
import argparse
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
import hashlib
import json
from pathlib import Path
import re
import sys
import urllib.request
from urllib.parse import urlsplit, urlunsplit
import xml.etree.ElementTree as ET

MAX_BYTES = 2 * 1024 * 1024
MONTHS = ('janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro').split()
SOURCES = {
    'agencia-brasil': ('agenciabrasil.ebc.com.br', '/saude/noticia/'),
    'ministerio-saude': ('www.gov.br', '/saude/pt-br/assuntos/noticias/'),
}


def canonical_url(raw, source):
    url = urlsplit(raw.strip())
    host, prefix = SOURCES[source]
    if (url.scheme != 'https' or url.netloc != host or not url.path.startswith(prefix)
            or re.search(r'[\\\s]|%2f|%5c|%2e', raw, re.I)):
        raise ValueError('URL fora da fonte autorizada')
    path = url.path.rstrip('/')
    # Exclude year/month/category folders, even when delivered as RSS items.
    if source == 'ministerio-saude' and not re.fullmatch(prefix + r'\d{4}/[a-z]+/[^/]+', path):
        raise ValueError('Pasta não é notícia')
    if source == 'agencia-brasil' and not re.fullmatch(prefix + r'\d{4}-\d{2}/[^/]+', path):
        raise ValueError('Caminho de notícia inválido')
    return urlunsplit(('https', host, path, '', ''))


def local_name(tag):
    return tag.rsplit('}', 1)[-1]


def field(node, *names):
    for name in names:
        for child in node:
            if local_name(child.tag) == name:
                return ''.join(child.itertext()).strip()
    return ''


def parse_feed(data, source, now):
    if len(data) > MAX_BYTES or b'\x00' in data or b'<!DOCTYPE' in data.upper() or b'<!ENTITY' in data.upper():
        raise ValueError('XML excede limite ou contém declaração proibida')
    root = ET.fromstring(data)
    if local_name(root.tag) not in ('rss', 'RDF', 'feed'):
        raise ValueError('Resposta não é RSS/Atom')
    rows, rejected = [], 0
    for node in root.iter():
        if local_name(node.tag) not in ('item', 'entry'):
            continue
        try:
            raw_url = field(node, 'link')
            if not raw_url:
                raw_url = next((child.get('href', '') for child in node
                                if local_name(child.tag) == 'link' and child.get('rel', 'alternate') == 'alternate'), '')
            url = canonical_url(raw_url, source)
            title = field(node, 'title')
            if not title or len(title) > 240 or re.search(r'[<>\x00-\x1f]', title):
                raise ValueError('Título inválido')
            raw_date = field(node, 'pubDate', 'published', 'date')
            try:
                published = datetime.fromisoformat(raw_date.replace('Z', '+00:00'))
            except ValueError:
                published = parsedate_to_datetime(raw_date)
            if published.tzinfo is None or published > now:
                raise ValueError('Data sem fuso ou futura')
            rows.append({
                'id': 'rss-' + hashlib.sha256(url.encode()).hexdigest()[:24],
                'sourceId': source, 'sourceUrl': url, 'title': title,
                'publishedDate': published.astimezone(timezone(timedelta(hours=-3))).date().isoformat(),
                'sourcePublishedAt': published.astimezone(timezone.utc).isoformat(),
                'humanReview': 'pending',
            })
        except (ValueError, TypeError, OverflowError, StopIteration):
            rejected += 1
    if not rows:
        raise ValueError('Feed sem notícias válidas; verificar formato e pastas')
    return rows, rejected


class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        old, new = urlsplit(req.full_url), urlsplit(newurl)
        if new.scheme != 'https' or new.netloc != old.netloc:
            raise ValueError('Redirecionamento externo bloqueado')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def download(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'InfoVida-NewsDiscovery/1.0', 'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml'})
    with urllib.request.build_opener(SafeRedirect()).open(request, timeout=25) as response:
        body = response.read(MAX_BYTES + 1)
        if len(body) > MAX_BYTES:
            raise ValueError('Feed excede limite')
        return body


def feed_urls(now):
    local = now.astimezone(timezone(timedelta(hours=-3)))
    first = local.replace(day=1)
    previous = first - timedelta(days=1)
    urls = [('agencia-brasil', 'https://agenciabrasil.ebc.com.br/rss/saude/feed.xml')]
    for date in (local, previous):
        urls.append(('ministerio-saude', f'https://www.gov.br/saude/pt-br/assuntos/noticias/{date.year}/{MONTHS[date.month - 1]}/RSS'))
    return urls


def collect(catalogue, now, fetch=download):
    known = {canonical_url(item['sourceUrl'], item['sourceId']): item for item in catalogue['items']}
    candidates, reports = {}, []
    for source, url in feed_urls(now):
        try:
            rows, rejected = parse_feed(fetch(url), source, now)
            for row in rows:
                if row['id'] in catalogue.get('withdrawnIds', []):
                    continue
                current = known.get(row['sourceUrl'])
                if current and current['title'] == row['title'] and current['publishedDate'] == row['publishedDate']:
                    continue
                row['change'] = 'changed' if current else 'new'
                if current:
                    row['existingId'] = current['id']
                # Candidate IDs never authorize reintroducing tombstones or publication.
                candidates[row['sourceUrl']] = row
            reports.append({'sourceId': source, 'feedUrl': url, 'status': 'ok', 'validItems': len(rows), 'rejectedItems': rejected})
        except Exception as error:  # Each source is independent; preserve partial results on failure.
            reports.append({'sourceId': source, 'feedUrl': url, 'status': 'error', 'error': str(error)})
    return {'schemaVersion': 1, 'generatedAt': now.isoformat(), 'baseRevision': catalogue['revision'],
            'publicationAllowed': False, 'sources': reports,
            'candidates': sorted(candidates.values(), key=lambda item: (item['publishedDate'], item['id']), reverse=True)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[2]
    catalogue = json.loads((root / 'content/news/catalogue.json').read_text())
    report = collect(catalogue, datetime.now(timezone.utc))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    temporary = args.output.with_suffix('.tmp')
    temporary.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    temporary.replace(args.output)
    print(f"{len(report['candidates'])} candidatas; revisão humana pendente. Relatório: {args.output}")
    return 1 if any(source['status'] == 'error' for source in report['sources']) else 0


if __name__ == '__main__':
    sys.exit(main())
