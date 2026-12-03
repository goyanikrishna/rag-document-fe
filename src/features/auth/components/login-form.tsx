'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { loginSchema, LoginInput } from '../schemas/auth.schema';
import { useLogin } from '../hooks/use-auth-mutations';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Mail, Lock, LogIn, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = (data: LoginInput) => {
    login(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
      <Input
        label='Email Address'
        isRequired
        type='email'
        placeholder='name@company.com'
        leftIcon={<Mail className='w-4 h-4' />}
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        label='Password'
        isRequired
        type={showPassword ? 'text' : 'password'}
        placeholder='••••••••'
        leftIcon={<Lock className='w-4 h-4' />}
        rightIcon={
          <button
            type='button'
            onClick={() => setShowPassword((prev) => !prev)}
            className='text-slate-400 hover:text-slate-200 transition-colors p-0.5 focus:outline-none flex items-center justify-center'
            tabIndex={-1}
            title={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff className='w-4 h-4' />
            ) : (
              <Eye className='w-4 h-4' />
            )}
          </button>
        }
        error={errors.password?.message}
        {...register('password')}
      />

      <Button
        type='submit'
        isLoading={isPending}
        className='w-full mt-2'
        size='lg'
      >
        <LogIn className='w-4 h-4' />
        <span>Sign In</span>
      </Button>

      <p className='text-center text-xs text-slate-400 mt-4'>
        Don&apos;t have an account?{' '}
        <Link
          href='/register'
          className='text-blue-400 hover:text-blue-300 font-medium'
        >
          Create one now
        </Link>
      </p>
    </form>
  );
}
