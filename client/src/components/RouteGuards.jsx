import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

function Wait({ children }) {
  const { status, retry } = useAuth(), { t, tError } = useLanguage();
  if (status === 'loading') return <p className="mx-auto max-w-5xl px-4 py-16" role="status">{t('loading')}</p>;
  if (status === 'offline') return <div className="mx-auto grid max-w-5xl justify-items-start gap-4 px-4 py-16"><p role="alert">{tError('offline')}</p><button className="btn" onClick={retry}>{t('retry')}</button></div>;
  return children;
}
export function AdminOnly() {
  const { user } = useAuth(), at = useLocation();
  return <Wait>{user ? <Outlet /> : <Navigate to="/sign-in" replace state={{ from: at.pathname }} />}</Wait>;
}
export function GuestOnly() {
  const { user } = useAuth(), from = useLocation().state?.from;
  return <Wait>{user ? <Navigate to={typeof from === 'string' && /^\/[a-z]/.test(from) ? from : '/review'} replace /> : <Outlet />}</Wait>;
}
