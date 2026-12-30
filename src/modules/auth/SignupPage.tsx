import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await signUp(email, password, nome);
    setLoading(false);
    if (error) setError(error);
    else {
      setInfo('Conta criada. Verifique seu e-mail para confirmar o acesso.');
      setTimeout(() => navigate('/login'), 2500);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <h1 className="mb-1 text-xl font-semibold text-prospera-700 dark:text-prospera-400">Próspera</h1>
        <p className="mb-6 text-sm text-gray-500">Crie sua conta gratuita.</p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
          <Input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input
            type="password"
            placeholder="Senha (mín. 6 caracteres)"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          {info && <p className="text-sm text-prospera-700">{info}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Criando…' : 'Criar conta'}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-500">
          Já tem conta?{' '}
          <Link to="/login" className="font-medium text-prospera-600">
            Entrar
          </Link>
        </p>
      </Card>
    </div>
  );
}
