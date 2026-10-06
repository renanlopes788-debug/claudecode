"""Estrutura padronizada de um currículo, usada pela IA, pelo editor e pelos geradores de PDF/DOCX."""

from pydantic import BaseModel, Field


class ContactInfo(BaseModel):
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    github: str = ""
    portfolio: str = ""


class ResumeExperience(BaseModel):
    company: str = ""
    role: str = ""
    period: str = ""
    location: str = ""
    bullets: list[str] = Field(default_factory=list)


class ResumeEducation(BaseModel):
    institution: str = ""
    degree: str = ""
    period: str = ""
    details: str = ""


class ResumeProject(BaseModel):
    name: str = ""
    description: str = ""
    url: str = ""


class ResumeContent(BaseModel):
    full_name: str = ""
    headline: str = ""
    contact: ContactInfo = Field(default_factory=ContactInfo)
    summary: str = ""
    experiences: list[ResumeExperience] = Field(default_factory=list)
    education: list[ResumeEducation] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    projects: list[ResumeProject] = Field(default_factory=list)

    def plain_text(self) -> str:
        parts = [self.full_name, self.headline, self.summary]
        for exp in self.experiences:
            parts += [exp.role, exp.company, *exp.bullets]
        for edu in self.education:
            parts += [edu.degree, edu.institution, edu.details]
        parts += self.skills + self.languages + self.certifications
        for proj in self.projects:
            parts += [proj.name, proj.description]
        return "\n".join(p for p in parts if p)


class JobAnalysis(BaseModel):
    company: str = ""
    title: str = ""
    contact_email: str = ""
    contact_name: str = ""
    location: str = ""
    keywords: list[str] = Field(default_factory=list)


class ApplicationEmail(BaseModel):
    subject: str
    body: str
