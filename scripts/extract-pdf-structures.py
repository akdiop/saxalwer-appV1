#!/usr/bin/env python3
"""
Extrait le texte d'un PDF officiel (répertoire des structures de santé, tableau
de l'Ordre des médecins...) vers du texte brut, à parser ensuite.

Usage :  python3 scripts/extract-pdf-structures.py <fichier.pdf> > sortie.txt

Ces PDF utilisent des polices à sous-ensembles (CID) : une extraction naïve des
flux donne des indices de glyphes illisibles. pypdf résout les CMap ToUnicode.

Note environnement : dans certains sandbox, le binding rust de `cryptography`
(dépendance optionnelle de pypdf, utile seulement pour les PDF chiffrés) plante
à l'import. On le neutralise ci-dessous — sans effet sur un PDF non chiffré.
"""
import sys

for _name in ("cryptography", "_cffi_backend", "cffi"):
    # None => l'import lève ImportError proprement, pypdf retombe sur son
    # chemin sans chiffrement.
    sys.modules.setdefault(_name, None)

from pypdf import PdfReader  # noqa: E402  (après la neutralisation ci-dessus)


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: extract-pdf-structures.py <fichier.pdf>")
    reader = PdfReader(sys.argv[1])
    print(f"PAGES {len(reader.pages)}", file=sys.stderr)
    parts = []
    for page in reader.pages:
        try:
            parts.append(page.extract_text() or "")
        except Exception as exc:  # noqa: BLE001
            parts.append(f"[erreur page: {exc}]")
    sys.stdout.write("\n".join(parts))


if __name__ == "__main__":
    main()
