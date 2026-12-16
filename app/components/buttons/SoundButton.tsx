import React from 'react';

interface IProps {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const SoundButton = ({ onClick }: IProps) => {
  return (
    <button
      type="button"
      aria-label="Phát âm"
      className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy text-white"
      onClick={onClick}
    >
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05A4.5 4.5 0 0 0 16.5 12zM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54z" />
      </svg>
    </button>
  );
};

export default SoundButton;
