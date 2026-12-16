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

const Login = () => {
  const { register, handleSubmit } = useForm();

  const submitHandler = useCallback(async (data: any) => {
    try {
      const { email, password } = data;
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
        { email, password }
      );
      const { token } = res.data;
      await signIn('credentials', { token });
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        toast(
          join(
            err.response?.data.errors.map((e: any) => e.message),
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
            type="text"
            name="email"
            register={register}
            placeholder="Nhập email tài khoản học"
          />
          <Input
            type="password"
            name="password"
            register={register}
            placeholder="Nhập chính xác mật khẩu của bạn"
          />
          <Button className="mt-2 w-full">Đăng nhập</Button>
        </form>
        <p className="mt-6 text-center">
          <span>Chưa có tài khoản?</span>
          <Link
            href="/auth/register"
            className="ml-2 font-bold text-action-dark"
          >
            Tạo tài khoản học mới
          </Link>
        </p>
      </AuthCard>
    </div>
  );
};

export default Login;
