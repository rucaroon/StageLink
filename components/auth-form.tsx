
'use client';

/* eslint-disable react/no-unescaped-entities */

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Music2,
  Users,
  Store,
  CalendarDays,
  Check,
} from 'lucide-react';

type Role = 'musician' | 'audience' | 'venue_owner' | 'event_organizer';

const genres = [
  'Pop', 'Rock', 'Jazz', 'R&B', 'Hip-Hop', 'Indie',
  'Alternative', 'Metal', 'Punk', 'Electronic',
  'Classical', 'Reggae', 'Folk', 'Dangdut', 'K-Pop',
  'Acoustic', 'Blues', 'Soul',
];

const roles: {
  value: Role;
  label: string;
  description: string;
  icon: typeof Music2;
}[] = [
  {
    value: 'musician',
    label: 'Musician / Band',
    description: 'I perform and create music.',
    icon: Music2,
  },
  {
    value: 'audience',
    label: 'Audience',
    description: 'I enjoy discovering live music.',
    icon: Users,
  },
  {
    value: 'venue_owner',
    label: 'Venue',
    description: 'I manage a music venue.',
    icon: Store,
  },
  {
    value: 'event_organizer',
    label: 'Event Organizer',
    description: 'I organize music events.',
    icon: CalendarDays,
  },
];

const registrationSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter.'),
  email: z.string().email('Email tidak valid.'),
  phone: z.string().regex(
    /^(\+62|62|0)8[0-9]{7,11}$/,
    'Nomor telepon Indonesia tidak valid.'
  ),
  password: z.string().min(8, 'Password minimal 8 karakter.'),
});

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role | null>(null);
  const [selections, setSelections] = useState<string[]>([]);

  const isGenreRole = role === 'musician' || role === 'audience';

  const categories =
    role === 'venue_owner'
      ? ['Cafe', 'Restaurant']
      : ['Event', 'Concert', 'Festival'];

  const inputClass =
    'mt-2 w-full rounded-lg border border-[#ddd] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C8102E]';

  function toggleSelection(value: string) {
    setSelections((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  }

  function validateStep() {
    if (step === 1) {
      const result = registrationSchema.safeParse({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });

      if (!result.success) {
        toast.error(result.error.issues[0].message);
        return false;
      }
    }

    if (step === 2 && !role) {
      toast.error('Silakan pilih role terlebih dahulu.');
      return false;
    }

    if (step === 3 && selections.length === 0) {
      toast.error('Silakan pilih minimal satu preferensi.');
      return false;
    }

    return true;
  }

  function nextStep() {
    if (!validateStep()) return;
    setStep((current) => Math.min(current + 1, 4));
  }

  async function submitRegistration() {
    const validation = registrationSchema.safeParse({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });

    if (!validation.success) {
      toast.error(validation.error.issues[0].message);
      setStep(1);
      return;
    }

    if (!role) {
      toast.error('Silakan pilih role terlebih dahulu.');
      setStep(2);
      return;
    }

    if (selections.length === 0) {
      toast.error('Silakan pilih minimal satu preferensi.');
      setStep(3);
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
            phone_number: phone.trim(),
            role,
            music_genres: role === 'musician' ? selections : [],
            favorite_genres: role === 'audience' ? selections : [],
            venue_category: role === 'venue_owner' ? selections[0] : null,
            organizer_category:
              role === 'event_organizer' ? selections[0] : null,
          },
        },
      });

      if (error) throw error;

      if (data.session) {
        toast.success('Account created successfully!');
        router.push('/dashboard');
        router.refresh();
      } else {
        toast.success(
          'Registrasi berhasil. Silakan cek email untuk verifikasi.'
        );
        router.push('/login');
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Registrasi gagal.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim() || password.length < 8) {
      toast.error('Masukkan email dan password minimal 8 karakter.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await createClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      toast.success('Welcome back!');
      router.push('/dashboard');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Login gagal.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword() {
    const resetEmail = prompt('Masukkan email untuk reset password:');

    if (!resetEmail) return;

    try {
      const { error } = await createClient().auth.resetPasswordForEmail(
        resetEmail.trim(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) throw error;

      toast.success('Link reset password berhasil diminta.');
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Gagal mengirim link reset.'
      );
    }
  }

  if (mode === 'login') {
    return (
      <form onSubmit={handleLogin} className="space-y-4">
        <label className="block text-xs font-bold">
          Email address
          <input
            type="email"
            className={inputClass}
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="block text-xs font-bold">
          Password
          <input
            type="password"
            className={inputClass}
            placeholder="At least 8 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary flex w-full items-center justify-center gap-2 py-3.5"
        >
          {loading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <>
              Log in <ArrowRight size={16} />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleResetPassword}
          className="w-full text-center text-xs font-bold text-[#B5121B]"
        >
          Forgot password?
        </button>

        <p className="text-center text-xs text-[#777]">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-black text-[#B5121B]">
            Sign up
          </Link>
        </p>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex justify-between text-[10px] font-black uppercase tracking-widest text-[#999]">
          <span>Registration</span>
          <span>Step {step} of 4</span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-[#eee]">
          <div
            className="h-full rounded-full bg-[#C8102E] transition-all duration-300"
            style={{ width: `${step * 25}%` }}
          />
        </div>
      </div>

      {step === 1 && (
        <section className="space-y-5">
          <div>
            <p className="section-label">
              Step 01 — Personal Information
            </p>
            <h2 className="display text-4xl font-bold uppercase">
              YOUR DETAILS.
            </h2>
            <p className="mt-2 text-sm text-[#777]">
              First, tell us a little about yourself.
            </p>
          </div>

          <label className="block text-xs font-bold">
            Full name
            <input
              className={inputClass}
              placeholder="Your full name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label className="block text-xs font-bold">
            Email address
            <input
              type="email"
              className={inputClass}
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="block text-xs font-bold">
            Phone number
            <input
              type="tel"
              className={inputClass}
              placeholder="+628123456789"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
          </label>

          <label className="block text-xs font-bold">
            Password
            <input
              type="password"
              className={inputClass}
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-5">
          <div>
            <p className="section-label">
              Step 02 — Choose Your Role
            </p>
            <h2 className="display text-4xl font-bold uppercase">
              I&apos;M JOINING AS...
            </h2>
            <p className="mt-2 text-sm text-[#777]">
              Choose how you want to be part of StageLink.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {roles.map((item) => {
              const Icon = item.icon;
              const active = role === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setRole(item.value);
                    setSelections([]);
                  }}
                  className={`relative rounded-xl border p-5 text-left transition ${
                    active
                      ? 'border-[#C8102E] bg-[#C8102E]/5'
                      : 'border-[#e5e5e5] hover:border-[#aaa]'
                  }`}
                >
                  <Icon
                    size={25}
                    className={
                      active ? 'text-[#C8102E]' : 'text-[#777]'
                    }
                  />

                  <p className="mt-4 text-sm font-black">
                    {item.label}
                  </p>

                  <p className="mt-1 text-xs text-[#888]">
                    {item.description}
                  </p>

                  {active && (
                    <Check
                      size={18}
                      className="absolute right-4 top-4 text-[#C8102E]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-5">
          <div>
            <p className="section-label">Step 03 — Preferences</p>

            <h2 className="display text-4xl font-bold uppercase">
              {role === 'musician' && 'YOUR SOUND.'}
              {role === 'audience' && 'YOUR FAVORITE SOUND.'}
              {role === 'venue_owner' && 'YOUR VENUE.'}
              {role === 'event_organizer' && 'YOUR EVENTS.'}
            </h2>

            <p className="mt-2 text-sm text-[#777]">
              {role === 'musician' &&
                'Which music genres do you perform? Select all that apply.'}
              {role === 'audience' &&
                'Which music genres do you enjoy? Select all that apply.'}
              {role === 'venue_owner' &&
                'What type of venue do you manage?'}
              {role === 'event_organizer' &&
                'What type of events do you organize?'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(isGenreRole ? genres : categories).map((item) => {
              const active = selections.includes(item);

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleSelection(item)}
                  className={`rounded-full border px-4 py-3 text-xs font-bold transition ${
                    active
                      ? 'border-[#C8102E] bg-[#C8102E] text-white'
                      : 'border-[#ddd] bg-white text-[#555] hover:border-[#C8102E]'
                  }`}
                >
                  {active && (
                    <Check size={12} className="mr-1 inline" />
                  )}
                  {item}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#999]">
            {selections.length} selected
          </p>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-5">
          <div>
            <p className="section-label">Step 04 — Final Review</p>
            <h2 className="display text-4xl font-bold uppercase">
              READY TO JOIN?
            </h2>
            <p className="mt-2 text-sm text-[#777]">
              Review your information before creating your account.
            </p>
          </div>

          <div className="space-y-4 rounded-xl border border-[#e5e5e5] p-5 text-sm">
            <div>
              <p className="text-xs text-[#999]">Full name</p>
              <p className="mt-1 font-bold">{name}</p>
            </div>

            <div>
              <p className="text-xs text-[#999]">Email address</p>
              <p className="mt-1 font-bold">{email}</p>
            </div>

            <div>
              <p className="text-xs text-[#999]">Phone number</p>
              <p className="mt-1 font-bold">{phone}</p>
            </div>

            <div>
              <p className="text-xs text-[#999]">Joining as</p>
              <p className="mt-1 font-bold">
                {roles.find((item) => item.value === role)?.label}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#999]">
                {isGenreRole ? 'Music genres' : 'Category'}
              </p>
              <p className="mt-1 font-bold">
                {selections.join(', ')}
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="flex gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((current) => current - 1)}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#ddd] py-3.5 text-xs font-black uppercase"
          >
            <ArrowLeft size={15} />
            Back
          </button>
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={nextStep}
            className="btn-primary flex flex-1 items-center justify-center gap-2 py-3.5"
          >
            Continue <ArrowRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={submitRegistration}
            disabled={loading}
            className="btn-primary flex flex-1 items-center justify-center gap-2 py-3.5"
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <>
                Create account <ArrowRight size={16} />
              </>
            )}
          </button>
        )}
      </div>

      <p className="text-center text-xs text-[#777]">
        Already have an account?{' '}
        <Link href="/login" className="font-black text-[#B5121B]">
          Log in
        </Link>
      </p>
    </div>
  );
}
