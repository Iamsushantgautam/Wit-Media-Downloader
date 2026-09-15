/**
 * Wit Media Downloader - Non-Redirecting ZIP Downloader Engine
 * Downloads extension ZIP files in the background without page or URL redirects.
 */
import { EXTENSION_ZIP_URL } from '../data/mockData';

export async function triggerZipDownload(onProgress) {
  if (onProgress) {
    onProgress({ isDownloading: true, isSuccess: false, progress: 15, text: 'Downloading... 15%' });
  }

  const stages = [
    { p: 40, text: 'Downloading... 40%' },
    { p: 75, text: 'Downloading... 75%' },
    { p: 95, text: 'Downloading... 95%' },
  ];

  for (const stage of stages) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    if (onProgress) {
      onProgress({ isDownloading: true, isSuccess: false, progress: stage.p, text: stage.text });
    }
  }

  try {
    const response = await fetch(EXTENSION_ZIP_URL, { mode: 'cors' }).catch(() => null);
    if (response && response.ok) {
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'Wit-Media-Downloader-main.zip';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
    } else {
      const link = document.createElement('a');
      link.href = EXTENSION_ZIP_URL;
      link.download = 'Wit-Media-Downloader-main.zip';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  } catch (err) {
    const link = document.createElement('a');
    link.href = EXTENSION_ZIP_URL;
    link.download = 'Wit-Media-Downloader-main.zip';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  await new Promise((resolve) => setTimeout(resolve, 200));

  if (onProgress) {
    onProgress({ isDownloading: false, isSuccess: true, progress: 100, text: 'Downloaded!' });
  }

  setTimeout(() => {
    if (onProgress) {
      onProgress({ isDownloading: false, isSuccess: false, progress: 0, text: '' });
    }
  }, 2500);
}
