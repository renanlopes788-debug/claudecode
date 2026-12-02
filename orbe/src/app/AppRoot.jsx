import { useEffect } from 'react';
import '../styles/app.css';
import { match, navigate } from '../lib/router.js';
import { useAuth } from './auth.jsx';
import AppShell from './AppShell.jsx';
import { Loading, useT } from './ui.jsx';
import { ForgotPage, LoginPage, RegisterPage, ResetPage, UnsubscribedPage, VerifyPage } from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import Portfolio from './pages/Portfolio.jsx';
import CV from './pages/CV.jsx';
import Opportunities from './pages/Opportunities.jsx';
import Learn, { Flashcards, Glossary, Lesson } from './pages/Learn.jsx';
import Library from './pages/Library.jsx';
import Tools from './pages/Tools.jsx';
import Account from './pages/Account.jsx';
import { Candidates, CompanyProfile, ProfessionalView, Vacancies } from './pages/Company.jsx';
import { Crm, CrmCompany, ProfessionalHr, Professionals, Sends, Templates } from './pages/Hr.jsx';
import { Analytics, Audit, Content, Mail, Users } from './pages/Admin.jsx';
import Share from './pages/Share.jsx';
import DesignSystem from './pages/DesignSystem.jsx';

const PUBLIC = {
  '/entrar': LoginPage, '/app/registar': RegisterPage, '/app/verificar': VerifyPage, '/app/recuperar': ForgotPage,
  '/app/redefinir': ResetPage, '/app/anulado': UnsubscribedPage, '/design-system': DesignSystem,
};

// [pattern, roles, nav key for the crumb, component]
const PRO = ['professional'];
const CO = ['company'];
const STAFF = ['hr', 'admin'];
const ADMIN = ['admin'];
const ALL = ['professional', 'company', 'hr', 'admin'];
const ROUTES = [
  ['/app', ALL, 'dashboard', ({ user }) => (user.role === 'admin' ? <Analytics /> : <Dashboard />)],
  ['/app/perfil', PRO, 'profile', () => <Profile />],
  ['/app/portfolio', PRO, 'portfolio', () => <Portfolio />],
  ['/app/cv', PRO, 'cv', () => <CV />],
  ['/app/oportunidades', PRO, 'opportunities', () => <Opportunities />],
  ['/app/linguas', PRO.concat(STAFF), 'learn', () => <Learn />],
  ['/app/licao/:id', PRO.concat(STAFF), 'learn', ({ id }) => <Lesson id={id} />],
  ['/app/flashcards', PRO.concat(STAFF), 'learn', () => <Flashcards />],
  ['/app/glossario', ALL, 'learn', () => <Glossary />],
  ['/app/biblioteca', PRO.concat(STAFF), 'library', () => <Library />],
  ['/app/ferramentas', ALL, 'tools', () => <Tools />],
  ['/app/conta', ALL, 'account', () => <Account />],
  ['/app/empresa', CO, 'company', () => <CompanyProfile />],
  ['/app/vagas', CO, 'vacancies', () => <Vacancies />],
  ['/app/candidatos', CO, 'candidates', () => <Candidates />],
  ['/app/candidatos/:id', CO, 'candidates', ({ id }) => <ProfessionalView id={id} />],
  ['/app/crm', STAFF, 'crm', () => <Crm />],
  ['/app/crm/:id', STAFF, 'crm', ({ id }) => <CrmCompany id={id} />],
  ['/app/profissionais', STAFF, 'professionals', () => <Professionals />],
  ['/app/profissionais/:id', STAFF, 'professionals', ({ id }) => <ProfessionalHr id={id} />],
  ['/app/envios', STAFF, 'sends', () => <Sends />],
  ['/app/modelos', STAFF, 'templates', () => <Templates />],
  ['/app/utilizadores', ADMIN, 'users', () => <Users />],
  ['/app/conteudos', ADMIN, 'content', () => <Content />],
  ['/app/auditoria', ADMIN, 'audit', () => <Audit />],
  ['/app/correio', ADMIN, 'mail', () => <Mail />],
];

function Redirect({ to }) {
  useEffect(() => navigate(to, { replace: true }), [to]);
  return <Loading />;
}

export default function AppRoot({ path }) {
  const t = useT();
  const { user, loading } = useAuth();
  const share = match('/p/:token', path);
  if (share) return <Share token={share.token} />;
  if (PUBLIC[path]) {
    if (path === '/entrar' && user) return <Redirect to="/app" />;
    const Page = PUBLIC[path];
    return <Page />;
  }
  if (loading) return <Loading />;
  if (!user) return <Redirect to={`/entrar?next=${encodeURIComponent(path)}`} />;
  for (const [pattern, roles, key, render] of ROUTES) {
    const params = match(pattern, path);
    if (!params) continue;
    if (!roles.includes(user.role)) return <Redirect to="/app" />;
    return (
      <AppShell path={path} title={t(`nav.${key}`)}>
        {render({ ...params, user })}
      </AppShell>
    );
  }
  return <Redirect to="/app" />;
}
