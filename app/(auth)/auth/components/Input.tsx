import React, { InputHTMLAttributes } from 'react';
import { FieldValues, UseFormRegister } from 'react-hook-form';
import { fieldClass } from '@/app/components/inputs/fieldClass';

interface IProps extends InputHTMLAttributes<HTMLInputElement> {
  register: UseFormRegister<FieldValues>;
  name: string;
}

const Input = (props: IProps) => {
  return (
    <input
      {...props.register(props.name)}
      {...props}
      className={`${fieldClass} ${props.className ?? ''}`}
    />
  );
};

export default Input;
