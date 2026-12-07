# Manual do Tubista — fonte

- `build/curso.json` — fonte única do curso (níveis, módulos, aulas TUB-Mx-Ay, horas de oficina). Também alimenta a plataforma e os slides.
- `build/pages/*.html` — conteúdo das páginas (aberturas e divisórias são geradas a partir do curso.json).
- `img/` — fotografias (Pexels/Unsplash, ver Anexo E) e desenhos técnicos.

Gerar o PDF:

```bash
cd build && python3 build.py && NODE_PATH=$(npm root -g) node render.js ../../OrbeTech-Manual-do-Tubista.pdf
```

Requer Python 3, Node com Playwright e a fonte Inter instalada.
