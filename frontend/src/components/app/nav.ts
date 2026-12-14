import {
  IconLayout,
  IconClipboard,
  IconChat,
  IconBook,
  IconUsers,
  IconFlag,
  IconDownload,
} from '@/components/icons/LineIcons';

export type Role = 'personnel' | 'admin';

export type Screen =
  | 'dashboard'
  | 'checkin'
  | 'assistant'
  | 'resources'
  | 'profile'
  | 'admin-overview'
  | 'admin-initiatives'
  | 'admin-reports';

export const PERSONNEL_NAV: { key: Screen; label: string; icon: typeof IconLayout }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: IconLayout },
  { key: 'checkin', label: 'Check-in', icon: IconClipboard },
  { key: 'assistant', label: 'Assistant', icon: IconChat },
  { key: 'resources', label: 'Resources', icon: IconBook },
];

export const ADMIN_NAV: { key: Screen; label: string; icon: typeof IconLayout }[] = [
  { key: 'admin-overview', label: 'Overview', icon: IconUsers },
  { key: 'admin-initiatives', label: 'Initiatives', icon: IconFlag },
  { key: 'admin-reports', label: 'Reports', icon: IconDownload },
];

export const SCREEN_TITLES: Record<Screen, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Your check-in trend and latest observation' },
  checkin: { title: 'Check-in', subtitle: 'A short, voluntary wellness reflection' },
  assistant: { title: 'Wellness assistant', subtitle: 'Non-clinical, grounded support' },
  resources: { title: 'Resources', subtitle: 'Welfare initiatives available to you' },
  profile: { title: 'Profile', subtitle: 'Your details and privacy choices' },
  'admin-overview': { title: 'Overview', subtitle: 'Aggregated, privacy-conscious patterns' },
  'admin-initiatives': { title: 'Initiatives', subtitle: 'Manage welfare programs' },
  'admin-reports': { title: 'Reports', subtitle: 'Export summary reports for leadership' },
};
