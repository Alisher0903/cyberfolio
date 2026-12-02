import documents from '@/generated/library.json';

export interface LibraryDocument {
  id: string;
  kind: string;
  category: string;
  title: string;
  url: string;
  bytes: number;
}

// Preserve existing PDF URLs while displaying the platform's full name.
export const library: LibraryDocument[] = documents.map((document) => ({
  ...document,
  category: document.category === 'MS' ? 'MahadSec' : document.category,
}));
export const labPlatforms = [
  { name: 'DockerLabs', category: 'DockerLabs', url: 'https://dockerlabs.es/', code: 'DL' },
  {
    name: 'Hack The Box',
    category: 'Hack The Box',
    url: 'https://app.hackthebox.com/machines',
    code: 'HTB',
  },
  { name: 'MahadSec', category: 'MahadSec', url: 'https://mahadsec.com/', code: 'MS' },
  { name: 'OffSec', category: 'OffSec', url: 'https://portal.offsec.com/labs/play-1', code: 'OS' },
  { name: 'VulNyx', category: 'Vulnyx', url: 'https://vulnyx.com/machines/', code: 'VN' },
  { name: 'VulnHub', category: 'VulnHub', url: 'https://www.vulnhub.com/', code: 'VH' },
] as const;
export const reportCount = library.filter((document) => document.kind === 'reports').length;
export const platformCount = new Set(
  library.filter((document) => document.kind === 'reports').map((document) => document.category),
).size;
export const currentResume = library.find((document) => document.kind === 'resume');
export const htbProfile =
  'https://profile.hackthebox.com/profile/019e1bf3-a274-728d-a832-9cc0ebef4898';

export function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
