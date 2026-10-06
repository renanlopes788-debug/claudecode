"""Geração do currículo padronizado em PDF e DOCX, com modelos visuais selecionáveis."""

import io
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt, RGBColor
from fpdf import FPDF

from app.schemas import ResumeContent

TEMPLATES = {
    "classic": {"label": "Clássico", "accent": (33, 37, 41)},
    "modern": {"label": "Moderno", "accent": (13, 110, 253)},
    "executive": {"label": "Executivo", "accent": (25, 80, 60)},
}

FONT_DIRS = [Path("/usr/share/fonts/truetype/dejavu"), Path(__file__).resolve().parent.parent / "static" / "fonts"]

SECTION_TITLES = {
    "summary": "Resumo profissional",
    "experiences": "Experiência profissional",
    "education": "Formação acadêmica",
    "skills": "Competências",
    "languages": "Idiomas",
    "certifications": "Cursos e certificações",
    "projects": "Projetos",
}


def contact_line(content: ResumeContent) -> str:
    c = content.contact
    return "  |  ".join(x for x in [c.email, c.phone, c.location, c.linkedin, c.github, c.portfolio] if x)


# ---------------------------------------------------------------- PDF


class _ResumePDF(FPDF):
    def __init__(self, accent: tuple[int, int, int]):
        super().__init__(format="A4")
        self.accent = accent
        self.set_margins(18, 16, 18)
        self.set_auto_page_break(True, margin=16)
        self.unicode_font = False
        for directory in FONT_DIRS:
            regular, bold = directory / "DejaVuSans.ttf", directory / "DejaVuSans-Bold.ttf"
            if regular.exists() and bold.exists():
                self.add_font("Body", "", str(regular))
                self.add_font("Body", "B", str(bold))
                self.unicode_font = True
                break
        self.family = "Body" if self.unicode_font else "Helvetica"

    def txt(self, text: str) -> str:
        if self.unicode_font:
            return text
        replacements = {"–": "-", "—": "-", "•": "-", "“": '"', "”": '"', "‘": "'", "’": "'", "…": "..."}
        for old, new in replacements.items():
            text = text.replace(old, new)
        return text.encode("latin-1", errors="replace").decode("latin-1")

    def footer(self):
        self.set_y(-12)
        self.set_font(self.family, "", 7)
        self.set_text_color(150, 150, 150)
        self.cell(0, 5, self.txt(f"{self.page_no()}"), align="R")

    def section(self, title: str):
        self.ln(3)
        self.set_font(self.family, "B", 11)
        self.set_text_color(*self.accent)
        self.cell(0, 6, self.txt(title.upper()), new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(*self.accent)
        self.set_line_width(0.4)
        self.line(self.l_margin, self.get_y(), self.w - self.r_margin, self.get_y())
        self.ln(2)
        self.set_text_color(33, 37, 41)

    def paragraph(self, text: str, size: float = 9.5, style: str = ""):
        self.set_font(self.family, style, size)
        self.multi_cell(0, 4.8, self.txt(text), new_x="LMARGIN", new_y="NEXT")

    def bullet(self, text: str):
        self.set_font(self.family, "", 9.5)
        x = self.get_x()
        self.cell(4, 4.8, self.txt("•"))
        self.set_x(x + 4)
        self.multi_cell(0, 4.8, self.txt(text), new_x="LMARGIN", new_y="NEXT")


def render_pdf(content: ResumeContent, template: str = "classic") -> bytes:
    accent = TEMPLATES.get(template, TEMPLATES["classic"])["accent"]
    pdf = _ResumePDF(accent)
    pdf.set_title(pdf.txt(f"Currículo - {content.full_name}"))
    pdf.set_author(pdf.txt(content.full_name))
    pdf.add_page()

    align = "C" if template == "classic" else "L"
    pdf.set_font(pdf.family, "B", 20)
    pdf.set_text_color(*accent)
    pdf.multi_cell(0, 9, pdf.txt(content.full_name or "Seu nome"), align=align, new_x="LMARGIN", new_y="NEXT")
    if content.headline:
        pdf.set_font(pdf.family, "", 11.5)
        pdf.set_text_color(80, 80, 80)
        pdf.multi_cell(0, 6, pdf.txt(content.headline), align=align, new_x="LMARGIN", new_y="NEXT")
    contacts = contact_line(content)
    if contacts:
        pdf.set_font(pdf.family, "", 8.5)
        pdf.set_text_color(90, 90, 90)
        pdf.multi_cell(0, 4.5, pdf.txt(contacts), align=align, new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(33, 37, 41)

    if content.summary:
        pdf.section(SECTION_TITLES["summary"])
        pdf.paragraph(content.summary)

    if content.experiences:
        pdf.section(SECTION_TITLES["experiences"])
        for exp in content.experiences:
            title = " — ".join(x for x in [exp.role, exp.company] if x)
            pdf.paragraph(title, size=10.5, style="B")
            meta = "  |  ".join(x for x in [exp.period, exp.location] if x)
            if meta:
                pdf.set_text_color(110, 110, 110)
                pdf.paragraph(meta, size=8.5)
                pdf.set_text_color(33, 37, 41)
            for b in exp.bullets:
                pdf.bullet(b)
            pdf.ln(1.5)

    if content.education:
        pdf.section(SECTION_TITLES["education"])
        for edu in content.education:
            pdf.paragraph(" — ".join(x for x in [edu.degree, edu.institution] if x), size=10, style="B")
            meta = "  |  ".join(x for x in [edu.period, edu.details] if x)
            if meta:
                pdf.paragraph(meta, size=9)
            pdf.ln(1)

    if content.skills:
        pdf.section(SECTION_TITLES["skills"])
        pdf.paragraph(" • ".join(content.skills))

    if content.projects:
        pdf.section(SECTION_TITLES["projects"])
        for proj in content.projects:
            pdf.paragraph(proj.name, size=10, style="B")
            if proj.description:
                pdf.paragraph(proj.description)
            if proj.url:
                pdf.paragraph(proj.url, size=8.5)

    for key in ("languages", "certifications"):
        items = getattr(content, key)
        if items:
            pdf.section(SECTION_TITLES[key])
            for item in items:
                pdf.bullet(item)

    return bytes(pdf.output())


# ---------------------------------------------------------------- DOCX


def render_docx(content: ResumeContent, template: str = "classic") -> bytes:
    accent = RGBColor(*TEMPLATES.get(template, TEMPLATES["classic"])["accent"])
    doc = Document()
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(10.5)

    align = WD_ALIGN_PARAGRAPH.CENTER if template == "classic" else WD_ALIGN_PARAGRAPH.LEFT
    name = doc.add_paragraph()
    name.alignment = align
    run = name.add_run(content.full_name or "Seu nome")
    run.bold = True
    run.font.size = Pt(20)
    run.font.color.rgb = accent
    if content.headline:
        p = doc.add_paragraph(content.headline)
        p.alignment = align
    contacts = contact_line(content)
    if contacts:
        p = doc.add_paragraph(contacts)
        p.alignment = align
        for r in p.runs:
            r.font.size = Pt(9)

    def heading(title: str):
        p = doc.add_paragraph()
        r = p.add_run(title.upper())
        r.bold = True
        r.font.size = Pt(11.5)
        r.font.color.rgb = accent

    if content.summary:
        heading(SECTION_TITLES["summary"])
        doc.add_paragraph(content.summary)
    if content.experiences:
        heading(SECTION_TITLES["experiences"])
        for exp in content.experiences:
            p = doc.add_paragraph()
            p.add_run(" — ".join(x for x in [exp.role, exp.company] if x)).bold = True
            meta = "  |  ".join(x for x in [exp.period, exp.location] if x)
            if meta:
                p.add_run("\n" + meta).italic = True
            for b in exp.bullets:
                doc.add_paragraph(b, style="List Bullet")
    if content.education:
        heading(SECTION_TITLES["education"])
        for edu in content.education:
            p = doc.add_paragraph()
            p.add_run(" — ".join(x for x in [edu.degree, edu.institution] if x)).bold = True
            meta = "  |  ".join(x for x in [edu.period, edu.details] if x)
            if meta:
                p.add_run("\n" + meta)
    if content.skills:
        heading(SECTION_TITLES["skills"])
        doc.add_paragraph(" • ".join(content.skills))
    if content.projects:
        heading(SECTION_TITLES["projects"])
        for proj in content.projects:
            p = doc.add_paragraph()
            p.add_run(proj.name).bold = True
            if proj.description:
                p.add_run("\n" + proj.description)
            if proj.url:
                p.add_run("\n" + proj.url)
    for key in ("languages", "certifications"):
        items = getattr(content, key)
        if items:
            heading(SECTION_TITLES[key])
            for item in items:
                doc.add_paragraph(item, style="List Bullet")

    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()
