import importlib.util
from datetime import datetime, timezone
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('collect', Path(__file__).resolve().parents[2] / 'scripts/news/collect.py')
collect = importlib.util.module_from_spec(spec)
spec.loader.exec_module(collect)
NOW = datetime(2026, 11, 30, 12, tzinfo=timezone.utc)
URL = 'https://agenciabrasil.ebc.com.br/saude/noticia/2026-11/teste'


def rss(title='Título', url=URL, date='Mon, 30 Nov 2026 08:00:00 -0300'):
    return f'<rss><channel><item><title>{title}</title><link>{url}</link><pubDate>{date}</pubDate><description>Não copiar corpo</description></item></channel></rss>'.encode()


class DiscoveryTest(unittest.TestCase):
    def test_rss_metadata_only_and_stable_id(self):
        rows, rejected = collect.parse_feed(rss(), 'agencia-brasil', NOW)
        self.assertEqual(rejected, 0)
        self.assertEqual(rows[0]['humanReview'], 'pending')
        self.assertNotIn('description', rows[0])
        again, _ = collect.parse_feed(rss(title='Correção'), 'agencia-brasil', NOW)
        self.assertEqual(rows[0]['id'], again[0]['id'])

    def test_rdf_rejects_folders_accepts_news(self):
        xml = b'''<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/" xmlns:dc="http://purl.org/dc/elements/1.1/">
        <item><title>2026</title><link>https://www.gov.br/saude/pt-br/assuntos/noticias/2026</link><dc:date>2026-11-20T12:00:00Z</dc:date></item>
        <item><title>Noticia</title><link>https://www.gov.br/saude/pt-br/assuntos/noticias/2026/novembro/teste</link><dc:date>2026-11-20T12:00:00Z</dc:date></item></rdf:RDF>'''
        rows, rejected = collect.parse_feed(xml, 'ministerio-saude', NOW)
        self.assertEqual((len(rows), rejected), (1, 1))

    def test_atom(self):
        xml = f'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Título</title><link href="{URL}"/><published>2026-11-29T12:00:00Z</published></entry></feed>'.encode()
        rows, _ = collect.parse_feed(xml, 'agencia-brasil', NOW)
        self.assertEqual(rows[0]['sourceUrl'], URL)

    def test_malformed_unsafe_and_future_fail_closed(self):
        for data in (b'<html/>', b'<rss>', b'<!DOCTYPE rss><rss/>', '<!DOCTYPE rss><rss/>'.encode('utf-16'), b'x' * (collect.MAX_BYTES + 1),
                     rss(url='https://evil.example/noticia'), rss(date='Mon, 30 Nov 2027 08:00:00 -0300'), rss(title='&lt;script&gt;')):
            with self.subTest(data=data[:50]), self.assertRaises((ValueError, collect.ET.ParseError)):
                collect.parse_feed(data, 'agencia-brasil', NOW)

    def test_dedup_changes_and_partial_failure(self):
        catalogue = {'revision': 1, 'items': [{'id': 'existing', 'sourceId': 'agencia-brasil', 'sourceUrl': URL, 'title': 'Anterior', 'publishedDate': '2026-11-30'}], 'withdrawnIds': ['old']}
        def fetch(url):
            if 'gov.br' in url:
                raise TimeoutError('Fonte indisponível')
            return rss()
        report = collect.collect(catalogue, NOW, fetch)
        self.assertFalse(report['publicationAllowed'])
        self.assertEqual(len(report['candidates']), 1)
        self.assertEqual(report['candidates'][0]['existingId'], 'existing')
        self.assertEqual(report['candidates'][0]['change'], 'changed')
        self.assertEqual(sum(s['status'] == 'error' for s in report['sources']), 2)
        self.assertEqual(catalogue['withdrawnIds'], ['old'])
        catalogue['items'][0]['title'] = 'Título'
        self.assertEqual(collect.collect(catalogue, NOW, fetch)['candidates'], [])

    def test_year_rollover_and_canonicalization(self):
        urls = collect.feed_urls(datetime(2027, 1, 2, tzinfo=timezone.utc))
        self.assertIn('/2026/dezembro/RSS', urls[2][1])
        self.assertEqual(collect.canonical_url(URL + '?utm_source=rss#fragment', 'agencia-brasil'), URL)
        self.assertEqual(collect.canonical_url(URL + '/', 'agencia-brasil'), URL)

    def test_duplicates_and_withdrawn_candidate_stay_out(self):
        row = collect.parse_feed(rss(), 'agencia-brasil', NOW)[0][0]
        catalogue = {'revision': 2, 'items': [], 'withdrawnIds': []}
        duplicate = rss().replace(b'</channel>', rss().split(b'<channel>')[1].split(b'</channel>')[0] + b'</channel>')
        def fetch(url):
            if 'gov.br' in url:
                raise TimeoutError('offline')
            return duplicate
        self.assertEqual(len(collect.collect(catalogue, NOW, fetch)['candidates']), 1)
        catalogue['withdrawnIds'] = [row['id']]
        self.assertEqual(collect.collect(catalogue, NOW, fetch)['candidates'], [])

    def test_redirect_does_not_follow_external_host(self):
        request = collect.urllib.request.Request(URL)
        with self.assertRaises(ValueError):
            collect.SafeRedirect().redirect_request(request, None, 302, 'Moved', {}, 'https://evil.example/')


if __name__ == '__main__':
    unittest.main()
