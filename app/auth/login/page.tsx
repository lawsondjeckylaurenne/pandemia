import { LoginForm } from '@/components/forms/login-form';

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
      <LoginForm />
    </main>
  );
}
