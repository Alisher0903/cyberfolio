import documents from '@/generated/library.json';

export interface LibraryDocument {
  id: string;
  kind: string;
  category: string;
  title: string;
  url: string;
  bytes: number;
}

export const library: LibraryDocument[] = documents;
export const currentResume = library.find((document) => document.kind === 'resume');
export const htbProfile =
  'https://profile.hackthebox.com/profile/019e1bf3-a274-728d-a832-9cc0ebef4898';

export function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
