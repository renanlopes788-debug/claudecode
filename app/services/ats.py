"""Análise de compatibilidade (estilo ATS) entre um currículo e a descrição da vaga."""

import re
import unicodedata
from collections import Counter

STOPWORDS = set(
    """
    a o as os um uma uns umas de da do das dos em no na nos nas por para pelo pela com sem sob sobre entre e ou
    que se ser estar ter como mais menos muito muita seu sua seus suas nosso nossa voce você ao aos à às é são
    the and or of to in for with on at by from as is are be an this that will you your our we it its
    vaga vagas empresa trabalho experiencia experiência conhecimento conhecimentos requisitos desejavel desejável
    atividades responsabilidades diferencial diferenciais area área anos ano boa bom bons boas forte fortes
    sera será deve devem buscamos procuramos profissional candidato candidata time equipe nivel nível
    requirements responsibilities experience knowledge years strong good ability skills work team
    envie enviar envio curriculo currículo email e-mail contato talentos interessados pleno junior júnior senior sênior
    empresa empresas cargo local salario salário beneficios benefícios
    """.split()
)


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFKD", text.lower())
    return "".join(c for c in text if not unicodedata.combining(c))


def tokenize(text: str) -> list[str]:
    return [t for t in re.findall(r"[a-z0-9][a-z0-9+#.\-]*[a-z0-9+#]|[a-z0-9]", normalize(text)) if len(t) > 1]


URL_OR_EMAIL = re.compile(r"\S+@\S+|https?://\S+|www\.\S+")


def extract_keywords(description: str, limit: int = 25) -> list[str]:
    description = URL_OR_EMAIL.sub(" ", description)
    tokens = [t for t in tokenize(description) if t not in STOPWORDS and not t.isdigit()]
    counts = Counter(tokens)
    # Bigramas relevantes (ex.: "power bi", "machine learning").
    for a, b in zip(tokens, tokens[1:]):
        counts[f"{a} {b}"] += 0.5
    ranked = [k for k, c in counts.most_common() if c >= 1]
    result: list[str] = []
    for kw in ranked:
        if any(kw in r for r in result):
            continue
        result.append(kw)
        if len(result) >= limit:
            break
    return result


def match_report(resume_text: str, keywords: list[str]) -> dict:
    norm = " " + " ".join(tokenize(resume_text)) + " "
    found, missing = [], []
    for kw in keywords:
        (found if f" {' '.join(tokenize(kw))} " in norm else missing).append(kw)
    score = round(100 * len(found) / len(keywords), 1) if keywords else 0.0
    return {"score": score, "found": found, "missing": missing}
