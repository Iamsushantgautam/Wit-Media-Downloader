import React, { useState } from 'react';
import { Button } from './Button';
import { triggerZipDownload } from '../../utils/zipDownloader';

/**
 * ZipDownloadButton Component
 * Animated download button that handles ZIP file downloads without URL redirects or icons.
 */
export function ZipDownloadButton({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children = 'Download ZIP',
  className = '',
  style = {},
  onClick,
  ...props
}) {
  const [downloadState, setDownloadState] = useState({
    isDownloading: false,
    isSuccess: false,
    progress: 0,
    text: '',
  });

  const handleClick = async (e) => {
    if (downloadState.isDownloading) return;
    if (onClick) onClick(e);
    await triggerZipDownload(setDownloadState);
  };

  const getButtonVariant = () => {
    if (downloadState.isSuccess) return 'success';
    return variant;
  };

  const getButtonText = () => {
    if (downloadState.isDownloading) {
      return downloadState.text || 'Downloading...';
    }
    if (downloadState.isSuccess) {
      return 'Downloaded!';
    }
    return children;
  };

  return (
    <Button
      variant={getButtonVariant()}
      size={size}
      fullWidth={fullWidth}
      isDisabled={downloadState.isDownloading}
      isLoading={downloadState.isDownloading}
      onClick={handleClick}
      className={className}
      style={style}
      {...props}
    >
      {getButtonText()}
    </Button>
  );
}
