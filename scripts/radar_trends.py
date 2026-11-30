#!/usr/bin/env python3
"""Radar de trends semanal do BrasiliaTwT.

Junta assuntos em alta (Google Trends) e notícias recentes sobre Brasília/DF
(Google News) num relatório em Markdown. Usa só fontes públicas via RSS:
não precisa de chave de API, token ou login.

Uso:
    python3 scripts/radar_trends.py               # imprime o relatório
    python3 scripts/radar_trends.py -o radar.md   # grava em arquivo
    python3 scripts/radar_trends.py --trends-file t.xml --news-file n.xml  # testa com arquivos locais

Só a biblioteca padrão do Python é usada.
"""

from __future__ import annotations

import argparse
import datetime as dt
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from email.utils import parsedate_to_datetime

# Regiões do Google Trends, na ordem de preferência. Se o DF vier vazio,
# usa o Brasil inteiro.
TRENDS_GEOS = [("BR-DF", "Distrito Federal"), ("BR", "Brasil")]
TRENDS_URL = "https://trends.google.com/trending/rss?geo={geo}"

NEWS_QUERY = '(Brasília OR "Distrito Federal" OR "Entorno do DF") when:7d'
NEWS_URL = (
    "https://news.google.com/rss/search?q={q}&hl=pt-BR&gl=BR&ceid=BR:pt-419"
)

USER_AGENT = "Mozilla/5.0 (compatible; radar-trends/1.0)"
TIMEOUT = 30
MAX_TRENDS = 20
MAX_NEWS = 15

BRT = dt.timezone(dt.timedelta(hours=-3), "BRT")


@dataclass
class Trend:
    title: str
    traffic: str = ""
    news: list[tuple[str, str, str]] = field(default_factory=list)  # (título, fonte, url)


@dataclass
class News:
    title: str
    source: str
    url: str
    published: dt.datetime | None


def _local(tag: str) -> str:
    """Nome da tag sem namespace ('{ns}approx_traffic' -> 'approx_traffic')."""
    return tag.rsplit("}", 1)[-1]


def _child_text(elem: ET.Element, name: str) -> str:
    for child in elem:
        if _local(child.tag) == name:
            return (child.text or "").strip()
    return ""


def _children(elem: ET.Element, name: str) -> list[ET.Element]:
    return [child for child in elem if _local(child.tag) == name]


def fetch(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        return response.read()


def parse_trends(xml_bytes: bytes) -> list[Trend]:
    root = ET.fromstring(xml_bytes)
    trends = []
    for item in root.iter("item"):
        title = _child_text(item, "title")
        if not title:
            continue
        trend = Trend(title=title, traffic=_child_text(item, "approx_traffic"))
        for news_item in _children(item, "news_item"):
            news_title = _child_text(news_item, "news_item_title")
            news_url = _child_text(news_item, "news_item_url")
            if news_title and news_url:
                trend.news.append(
                    (news_title, _child_text(news_item, "news_item_source"), news_url)
                )
        trends.append(trend)
    return trends


def parse_news(xml_bytes: bytes) -> list[News]:
    root = ET.fromstring(xml_bytes)
    items = []
    seen = set()
    for item in root.iter("item"):
        title = _child_text(item, "title")
        url = _child_text(item, "link")
        source = _child_text(item, "source")
        # O Google News põe a fonte no fim do título: "Manchete - Fonte".
        if source and title.endswith(f" - {source}"):
            title = title[: -len(f" - {source}")]
        if not title or not url or title.lower() in seen:
            continue
        seen.add(title.lower())
        published = None
        pub_date = _child_text(item, "pubDate")
        if pub_date:
            try:
                published = parsedate_to_datetime(pub_date)
            except (TypeError, ValueError):
                published = None
        items.append(News(title=title, source=source, url=url, published=published))
    items.sort(
        key=lambda n: n.published or dt.datetime.min.replace(tzinfo=dt.timezone.utc),
        reverse=True,
    )
    return items


def _md(text: str) -> str:
    """Escapa caracteres que quebrariam links e tabelas em Markdown."""
    return text.replace("|", "\\|").replace("[", "\\[").replace("]", "\\]")


def build_report(
    trends: list[Trend],
    trends_region: str,
    news: list[News],
    errors: list[str],
    today: dt.date,
) -> str:
    lines = [
        f"# Radar de trends — semana de {today.strftime('%d/%m/%Y')}",
        "",
        "Relatório automático para alimentar a linha editorial. "
        "Fontes públicas (Google Trends e Google News), sem login nem chave de API.",
        "",
        f"## 🔥 Em alta agora no Google ({trends_region})",
        "",
    ]
    if trends:
        lines += [
            "_Retrato das últimas ~24h no momento da execução._",
            "",
            "| # | Assunto | Buscas | Notícia relacionada |",
            "|---|---------|--------|---------------------|",
        ]
        for index, trend in enumerate(trends[:MAX_TRENDS], start=1):
            related = ""
            if trend.news:
                news_title, news_source, news_url = trend.news[0]
                label = _md(news_title)
                related = f"[{label}]({news_url})" + (f" ({_md(news_source)})" if news_source else "")
            lines.append(f"| {index} | {_md(trend.title)} | {trend.traffic or '—'} | {related or '—'} |")
    else:
        lines.append("Nenhum assunto encontrado nesta execução.")

    lines += ["", "## 📰 Notícias sobre Brasília e DF (últimos 7 dias)", ""]
    if news:
        for item in news[:MAX_NEWS]:
            when = item.published.astimezone(BRT).strftime("%d/%m") if item.published else ""
            meta = " · ".join(part for part in (_md(item.source), when) if part)
            lines.append(f"- [{_md(item.title)}]({item.url})" + (f" — {meta}" if meta else ""))
    else:
        lines.append("Nenhuma notícia encontrada nesta execução.")

    lines += [
        "",
        "## ✅ Para a reunião de pauta",
        "",
        "- [ ] Algum assunto acima cabe nos pilares (DF & Entorno, Política Local, Eventos & Cultura)?",
        "- [ ] Escolher 1–3 pautas e levar para o calendário no Metricool",
        "- [ ] Fechar esta issue depois da reunião",
    ]
    if errors:
        lines += ["", "<details><summary>Avisos da coleta</summary>", ""]
        lines += [f"- {error}" for error in errors]
        lines += ["", "</details>"]
    lines.append("")
    return "\n".join(lines)


def collect(trends_file: str | None, news_file: str | None) -> tuple[list[Trend], str, list[News], list[str]]:
    errors: list[str] = []
    trends: list[Trend] = []
    region = TRENDS_GEOS[-1][1]

    if trends_file:
        with open(trends_file, "rb") as handle:
            trends = parse_trends(handle.read())
        region = "arquivo local"
    else:
        for geo, name in TRENDS_GEOS:
            try:
                trends = parse_trends(fetch(TRENDS_URL.format(geo=geo)))
            except Exception as exc:  # noqa: BLE001 — uma fonte fora do ar não deve derrubar o relatório
                errors.append(f"Google Trends ({name}): {exc}")
                continue
            if trends:
                region = name
                break
            errors.append(f"Google Trends ({name}): nenhum assunto retornado")

    if news_file:
        with open(news_file, "rb") as handle:
            news = parse_news(handle.read())
    else:
        try:
            news = parse_news(fetch(NEWS_URL.format(q=urllib.parse.quote(NEWS_QUERY))))
        except Exception as exc:  # noqa: BLE001
            errors.append(f"Google News: {exc}")
            news = []

    return trends, region, news, errors


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("-o", "--output", help="arquivo de saída (padrão: imprime na tela)")
    parser.add_argument("--trends-file", help="usar um RSS do Google Trends salvo em disco")
    parser.add_argument("--news-file", help="usar um RSS do Google News salvo em disco")
    args = parser.parse_args(argv)

    trends, region, news, errors = collect(args.trends_file, args.news_file)
    report = build_report(trends, region, news, errors, dt.datetime.now(BRT).date())

    if args.output:
        with open(args.output, "w", encoding="utf-8") as handle:
            handle.write(report)
    else:
        sys.stdout.write(report)

    for error in errors:
        print(f"aviso: {error}", file=sys.stderr)
    # Falha só se as duas fontes vierem vazias: aí não há relatório útil.
    return 0 if (trends or news) else 1


if __name__ == "__main__":
    sys.exit(main())
