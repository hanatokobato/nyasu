import { redirect } from 'next/navigation';

// Quản lý opens on its first section.
const Settings = () => {
  redirect('/settings/decks');
};

export default Settings;
