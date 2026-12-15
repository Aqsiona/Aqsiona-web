#!/usr/bin/env python3
"""Arma la sección Insights de index.html a partir de insights/articulos.json.

Uso:  python scripts/build_insights.py [index.html] [insights/articulos.json]

- Muestra en la página los 3 informes más recientes de cada sección
  ("intl" = Aqsiona Insights International, "ar" = Aqsiona Argentina).
- Todos los informes, incluidos los anteriores, quedan guardados en el JSON
  y se pueden abrir desde el botón "Ver anteriores" de cada sección.
- Para publicar un informe nuevo: agregarlo al principio del JSON (con su
  fecha) y volver a correr este script.

PLANTILLA PARA ARTÍCULOS NUEVOS: "Research Briefing" (modelo: arg261214b).
  Campos: id, section, date, min, "tpl": "briefing", y "es" / "en" con
  cat, eyebrow ("TEMA / PAÍS / DD.MM.AAAA"), title, summary (bajada) y blocks.
  El encabezado (logo como "A" + qsiona, y debajo "El cambio no espera") y el pie se agregan solos.
  Bloques, en el orden habitual:
    ["split", {"text": [párrafos], "title": "HALLAZGOS CLAVE", "metrics": [[dato, etiqueta] x3]}]
    ["h", título]  ["p", párrafo, admite **negrita**]  ["formula", texto]  ["cap", nota o fuente]
    ["ex", "TABLA 1. ..." o "GRÁFICO 1. ..."]
    ["dt", {"head": [], "rows": [[]], "bold": [filas], "hot": [filas en naranja]}]
    ["img", {"src": "insights/img/ID-1-es.png", "alt": descripción}]
    ["cols", [[[pregunta, respuesta], ...], [[pregunta, respuesta], ...]]]
    ["quote", frase destacada]  ["sign", firma]  ["ref", [fuentes, aclaración]]
  Gráficos: PNG de unos 1440 px de ancho, fondo blanco, naranja #E46315 y gris #777C7F.
"""
import html
import json
import re
import sys

INDEX = sys.argv[1] if len(sys.argv) > 1 else "index.html"
DATA = sys.argv[2] if len(sys.argv) > 2 else "insights/articulos.json"
VISIBLE = 3

MES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
          "septiembre", "octubre", "noviembre", "diciembre"]
MES_EN = ["January", "February", "March", "April", "May", "June", "July", "August",
          "September", "October", "November", "December"]


def esc(t):
    return html.escape(t, quote=True)


def month(date, en=False):
    y, m = date[:4], int(date[5:7])
    return ("%s %s" % (MES_EN[m - 1], y)) if en else ("%s %s" % (MES_ES[m - 1].capitalize(), y))


def card(a):
    es, en = a["es"], a["en"]
    return (
        '    <div class="insight" data-article="{id}" role="button" tabindex="0" aria-haspopup="dialog">\n'
        '      <span class="cat" data-en="{cat_en}">{cat}</span>\n'
        '      <h3 data-en="{title_en}">{title}</h3>\n'
        '      <p data-en="{sum_en}">{sum}</p>\n'
        '      <div class="meta"><span data-en="{mon_en}">{mon}</span> · <span data-en="{min} min read">Lectura de {min} min</span>'
        ' <span class="read-more" data-en="Read article &rarr;">Leer artículo &rarr;</span></div>\n'
        '    </div>'
    ).format(id=a["id"], cat=esc(es["cat"]), cat_en=esc(en["cat"]), title=esc(es["title"]),
             title_en=esc(en["title"]), sum=esc(es["summary"]), sum_en=esc(en["summary"]),
             mon=month(a["date"]), mon_en=month(a["date"], True), min=a["min"])


def main():
    arts = json.load(open(DATA, encoding="utf-8"))
    ids = [a["id"] for a in arts]
    if len(ids) != len(set(ids)):
        sys.exit("Hay ids repetidos en %s" % DATA)
    for a in arts:
        if not re.fullmatch(r"\w+", a["id"]):
            sys.exit("Id inválido (solo letras, números y _): %s" % a["id"])
        if a["section"] not in ("intl", "ar"):
            sys.exit("Sección inválida en %s: %s" % (a["id"], a["section"]))
    # Orden estable: más nuevo primero; dentro de una misma fecha se respeta el orden del archivo.
    arts = sorted(arts, key=lambda a: a["date"], reverse=True)

    s = open(INDEX, encoding="utf-8").read()
    for sec in ("intl", "ar"):
        cards = "\n".join(card(a) for a in [a for a in arts if a["section"] == sec][:VISIBLE])
        pat = re.compile(r"(<!-- INSIGHTS:%s -->).*?(<!-- /INSIGHTS:%s -->)" % (sec, sec), re.S)
        if not pat.search(s):
            sys.exit("No se encontró el bloque INSIGHTS:%s en %s" % (sec, INDEX))
        s = pat.sub(lambda m: m.group(1) + "\n" + cards + "\n    " + m.group(2), s, count=1)

    data = json.dumps({"visible": VISIBLE, "articles": arts}, ensure_ascii=False, separators=(",", ":"))
    data = data.replace("</", "<\\/")
    pat = re.compile(r'(<script type="application/json" id="articles-data">).*?(</script>)', re.S)
    if not pat.search(s):
        sys.exit("No se encontró el bloque articles-data en %s" % INDEX)
    s = pat.sub(lambda m: m.group(1) + data + m.group(2), s, count=1)
    open(INDEX, "w", encoding="utf-8", newline="").write(s)
    for sec in ("intl", "ar"):
        n = len([a for a in arts if a["section"] == sec])
        print("%s: %d informes (%d visibles, %d en anteriores)" % (sec, n, min(n, VISIBLE), max(0, n - VISIBLE)))


if __name__ == "__main__":
    main()
