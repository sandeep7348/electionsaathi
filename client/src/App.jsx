import { Navigate, Route, Routes } from 'react-router';
import { AuthProvider } from './context/AuthContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { Layout } from './components/Layout.jsx';
import { AdminOnly, GuestOnly } from './components/RouteGuards.jsx';
import { Account } from './pages/Account.jsx';
import { Announcements } from './pages/Announcements.jsx';
import { Assistant } from './pages/Assistant.jsx';
import { ForgotPassword, ResetPassword } from './pages/EmailLinks.jsx';
import { Forms } from './pages/Forms.jsx';
import { Home } from './pages/Home.jsx';
import { More } from './pages/More.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { Review } from './pages/Review.jsx';
import { SignIn } from './pages/SignIn.jsx';

export function App() {
  return (
    <LanguageProvider><AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} /><Route path="forms" element={<Forms />} /><Route path="assistant" element={<Assistant />} /><Route path="announcements" element={<Announcements />} /><Route path="more" element={<More />} />
          {['dashboard', 'register', 'reminders', 'applications'].map(p => <Route key={p} path={p} element={<Navigate to="/" replace />} />)}{/* Old addresses, also used by apps already installed. */}
          <Route element={<GuestOnly />}><Route path="sign-in" element={<SignIn />} /><Route path="forgot" element={<ForgotPassword />} /></Route><Route path="reset" element={<ResetPassword />} />
          <Route element={<AdminOnly />}><Route path="review" element={<Review />} /><Route path="account" element={<Account />} /></Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider></LanguageProvider>
  );
}
