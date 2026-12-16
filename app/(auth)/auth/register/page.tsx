'use client';

import AuthCard from '@/app/components/AuthCard';
import Button from '@/app/components/buttons/Button';
import axios, { AxiosError } from 'axios';
import { join } from 'lodash';
import Link from 'next/link';
import React, { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { toast, ToastContainer } from 'react-toastify';
import Input from '../components/Input';
import { signIn } from 'next-auth/react';
import { CONFIRMATION_SENT_KEY } from '@/app/components/ConfirmationSentNotice';

const Register = () => {
  const { register, handleSubmit } = useForm();

  const submitHandler = useCallback(async (data: any) => {
    try {
      const { email, password } = data;
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/signup`,
        { email, password }
      );
      const { token } = res.data;
      sessionStorage.setItem(CONFIRMATION_SENT_KEY, res.data.data.user.email);
      await signIn('credentials', { token });
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        toast(
          join(
            err.response?.data?.errors?.map((e: any) => e.message),
            '\n'
          ),
          { type: 'error' }
        );
      }
    }
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      <AuthCard>
        <form
          className="flex flex-col gap-4"
          onSubmit={handleSubmit(submitHandler)}
        >
          <Input
            name="email"
            register={register}
            type="text"
            placeholder="Nhập chính xác email của bạn"
          />
          <Input
            name="password"
            register={register}
            type="password"
            placeholder="Tạo mật khẩu (dễ nhớ chút nhé ^^)"
          />
          <Button className="mt-2 w-full">Tạo tài khoản</Button>
        </form>
        <p className="mt-6 text-center">
          <span>Bạn đã có tài khoản?</span>
          <Link href="/auth/login" className="ml-2 font-bold text-action-dark">
            Đăng nhập ngay
          </Link>
        </p>
      </AuthCard>
    </div>
  );
};

export default Register;
