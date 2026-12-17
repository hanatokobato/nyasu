import React, { InputHTMLAttributes } from 'react';
import { FieldValues, UseFormRegister } from 'react-hook-form';
import { fieldClass } from '@/app/components/inputs/fieldClass';

interface IProps extends InputHTMLAttributes<HTMLInputElement> {
  register: UseFormRegister<FieldValues>;
  name: string;
}

const Input = ({ register, name, className, ...rest }: IProps) => {
  return (
    <input
      {...register(name)}
      {...rest}
      className={`${fieldClass} ${className ?? ''}`}
    />
  );
};

export default Input;
