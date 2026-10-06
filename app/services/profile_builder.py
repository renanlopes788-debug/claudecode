"""Converte o perfil salvo no banco na estrutura padronizada de currículo."""

from app.models import User
from app.schemas import ContactInfo, ResumeContent, ResumeEducation, ResumeExperience, ResumeProject


def lines(text: str) -> list[str]:
    return [ln.strip(" -•\t") for ln in (text or "").splitlines() if ln.strip(" -•\t")]


def period(start: str, end: str, current: bool = False) -> str:
    end_label = "Atual" if current else end
    if start and end_label:
        return f"{start} – {end_label}"
    return start or end_label or ""


def profile_to_resume(user: User) -> ResumeContent:
    p = user.profile
    experiences = [
        ResumeExperience(
            company=e.company,
            role=e.role,
            period=period(e.start, e.end, e.current),
            location=e.location,
            bullets=lines(e.description) + lines(e.achievements),
        )
        for e in user.experiences
    ]
    education = [
        ResumeEducation(
            institution=ed.institution,
            degree=" em ".join(x for x in [ed.degree, ed.field] if x),
            period=period(ed.start, ed.end),
            details=ed.details,
        )
        for ed in user.educations
    ]
    projects = []
    for ln in lines(p.projects if p else ""):
        name, _, desc = ln.partition(":")
        projects.append(ResumeProject(name=name.strip(), description=desc.strip()))
    if p is None:
        return ResumeContent(full_name=user.name, contact=ContactInfo(email=user.email))
    return ResumeContent(
        full_name=p.full_name or user.name,
        headline=p.headline or p.desired_role,
        contact=ContactInfo(
            email=p.email or user.email,
            phone=p.phone,
            location=p.location,
            linkedin=p.linkedin,
            github=p.github,
            portfolio=p.portfolio,
        ),
        summary=p.summary,
        experiences=experiences,
        education=education,
        skills=lines(p.skills.replace(",", "\n")),
        languages=lines(p.languages),
        certifications=lines(p.certifications),
        projects=projects,
    )


def profile_context(user: User) -> str:
    """Texto com tudo o que sabemos do candidato, incluindo informações extras não estruturadas."""
    content = profile_to_resume(user)
    p = user.profile
    extra = []
    if p:
        if p.desired_role:
            extra.append(f"Cargo desejado: {p.desired_role}")
        if p.salary_expectation:
            extra.append(f"Pretensão salarial: {p.salary_expectation}")
        if p.availability:
            extra.append(f"Disponibilidade: {p.availability}")
        if p.extra_info:
            extra.append(f"Informações adicionais: {p.extra_info}")
    return content.model_dump_json(indent=2) + ("\n\n" + "\n".join(extra) if extra else "")
