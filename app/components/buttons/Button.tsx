import Link from 'next/link';
import React, { ButtonHTMLAttributes, ForwardedRef } from 'react';

const base =
  'block mx-auto min-h-[48px] rounded-button px-8 py-2.5 text-center text-[19px] font-extrabold';
const enabled =
  'bg-action-gradient text-white shadow-action active:translate-y-px';
const disabled = 'cursor-not-allowed bg-line text-muted';

const Button = (
  { className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>,
  ref: ForwardedRef<HTMLButtonElement>
) => {
  const off = props.disabled || props['aria-disabled'];
  return (
    <button
      ref={ref}
      {...props}
      className={`${base} ${off ? disabled : enabled} ${className ?? ''}`}
    />
  );
};

// A link styled as the action button, so a button never sits inside a link.
export const ActionLink = ({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <Link href={href} className={`${base} ${enabled} ${className ?? ''}`}>
      {children}
    </Link>
  );
};

export default React.forwardRef(Button);
