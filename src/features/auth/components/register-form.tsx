'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { registerSchema, RegisterInput } from '../schemas/auth.schema';
import { useRegister } from '../hooks/use-auth-mutations';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { User, Mail, Lock, UserPlus, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: registerUser, isPending } = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: yupResolver(registerSchema),
  });

  const onSubmit = (data: RegisterInput) => {
    registerUser(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
      <Input
        label='Full Name'
        isRequired
        type='text'
        placeholder='John Doe'
        leftIcon={<User className='w-4 h-4' />}
        error={errors.name?.message}
        {...register('name')}
      />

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
        placeholder='Min 8 chars (A-Z, a-z, 0-9, symbol)'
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
        <UserPlus className='w-4 h-4' />
        <span>Create Account</span>
      </Button>

      <p className='text-center text-xs text-slate-400 mt-4'>
        Already have an account?{' '}
        <Link
          href='/login'
          className='text-blue-400 hover:text-blue-300 font-medium'
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
