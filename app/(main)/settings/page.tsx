import { redirect } from 'next/navigation';

// Các chủ đề is the only section so far, so Quản lý opens on it.
const Settings = () => {
  redirect('/settings/decks');
};

export default Settings;
