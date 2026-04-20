/**
 * Format file size from bytes to human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size (e.g., "1.5 MB")
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format date to readable string
 * @param {Date|string|number} date - Date object, ISO string, or timestamp
 * @returns {string} Formatted date string
 */
export function formatDate(date) {
  if (!date) return 'N/A';

  try {
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) return 'Invalid Date';

    return dateObj.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch (error) {
    return 'Invalid Date';
  }
}

/**
 * Format GPS coordinates from decimal to DMS (Degrees, Minutes, Seconds)
 * @param {number} decimal - Decimal coordinate
 * @param {boolean} isLatitude - True for latitude, false for longitude
 * @returns {string} Formatted DMS coordinate
 */
export function formatGPSCoordinate(decimal, isLatitude) {
  if (decimal === null || decimal === undefined) return 'N/A';

  const absolute = Math.abs(decimal);
  const degrees = Math.floor(absolute);
  const minutesNotTruncated = (absolute - degrees) * 60;
  const minutes = Math.floor(minutesNotTruncated);
  const seconds = Math.floor((minutesNotTruncated - minutes) * 60);

  const direction = isLatitude
    ? (decimal >= 0 ? 'N' : 'S')
    : (decimal >= 0 ? 'E' : 'W');

  return `${degrees}° ${minutes}' ${seconds}" ${direction}`;
}

/**
 * Format GPS coordinates (latitude and longitude)
 * @param {number} latitude - Latitude in decimal
 * @param {number} longitude - Longitude in decimal
 * @returns {object} Formatted GPS data
 */
export function formatGPSData(latitude, longitude) {
  if (!latitude || !longitude) return null;

  return {
    decimal: `${latitude}, ${longitude}`,
    dms: `${formatGPSCoordinate(latitude, true)}, ${formatGPSCoordinate(longitude, false)}`,
    googleMapsUrl: `https://www.google.com/maps?q=${latitude},${longitude}`
  };
}

/**
 * Group metadata into logical sections
 * @param {object} metadata - Raw metadata object
 * @param {string} fileType - File MIME type
 * @returns {object} Organized metadata sections
 */
export function organizeMetadata(metadata, fileType) {
  const sections = {};

  // File Information Section (always present)
  sections['File Information'] = {};
  if (metadata.fileName) sections['File Information']['File Name'] = metadata.fileName;
  if (metadata.fileSize) sections['File Information']['File Size'] = formatFileSize(metadata.fileSize);
  if (metadata.fileType) sections['File Information']['File Type'] = metadata.fileType;
  if (metadata.width && metadata.height) {
    sections['File Information']['Dimensions'] = `${metadata.width} × ${metadata.height} px`;
  }

  // Image-specific metadata
  if (fileType.startsWith('image/')) {
    // Camera Information
    if (metadata.Make || metadata.Model || metadata.LensModel) {
      sections['Camera Information'] = {};
      if (metadata.Make) sections['Camera Information']['Make'] = metadata.Make;
      if (metadata.Model) sections['Camera Information']['Model'] = metadata.Model;
      if (metadata.LensModel) sections['Camera Information']['Lens'] = metadata.LensModel;
    }

    // Camera Settings
    if (metadata.ISO || metadata.FNumber || metadata.ExposureTime || metadata.FocalLength) {
      sections['Camera Settings'] = {};
      if (metadata.ISO) sections['Camera Settings']['ISO'] = metadata.ISO;
      if (metadata.FNumber) sections['Camera Settings']['Aperture'] = `f/${metadata.FNumber}`;
      if (metadata.ExposureTime) {
        sections['Camera Settings']['Shutter Speed'] =
          metadata.ExposureTime < 1
            ? `1/${Math.round(1 / metadata.ExposureTime)} sec`
            : `${metadata.ExposureTime} sec`;
      }
      if (metadata.FocalLength) sections['Camera Settings']['Focal Length'] = `${metadata.FocalLength}mm`;
      if (metadata.Flash) sections['Camera Settings']['Flash'] = metadata.Flash;
    }

    // GPS Location
    if (metadata.latitude && metadata.longitude) {
      const gpsData = formatGPSData(metadata.latitude, metadata.longitude);
      if (gpsData) {
        sections['GPS Location'] = {
          'Coordinates (Decimal)': gpsData.decimal,
          'Coordinates (DMS)': gpsData.dms,
          'View on Google Maps': gpsData.googleMapsUrl
        };
        if (metadata.GPSAltitude) {
          sections['GPS Location']['Altitude'] = `${metadata.GPSAltitude}m`;
        }
      }
    }

    // Image Properties
    if (metadata.ColorSpace || metadata.Orientation || metadata.Software) {
      sections['Image Properties'] = {};
      if (metadata.ColorSpace) sections['Image Properties']['Color Space'] = metadata.ColorSpace;
      if (metadata.Orientation) sections['Image Properties']['Orientation'] = metadata.Orientation;
      if (metadata.Software) sections['Image Properties']['Software'] = metadata.Software;
    }

    // Dates
    if (metadata.DateTimeOriginal || metadata.CreateDate || metadata.ModifyDate) {
      sections['Dates'] = {};
      if (metadata.DateTimeOriginal) {
        sections['Dates']['Date Taken'] = formatDate(metadata.DateTimeOriginal);
      }
      if (metadata.CreateDate) {
        sections['Dates']['Created'] = formatDate(metadata.CreateDate);
      }
      if (metadata.ModifyDate) {
        sections['Dates']['Modified'] = formatDate(metadata.ModifyDate);
      }
    }
  }

  // PDF-specific metadata
  if (fileType === 'application/pdf') {
    if (metadata.title || metadata.author || metadata.subject || metadata.keywords) {
      sections['Document Information'] = {};
      if (metadata.title) sections['Document Information']['Title'] = metadata.title;
      if (metadata.author) sections['Document Information']['Author'] = metadata.author;
      if (metadata.subject) sections['Document Information']['Subject'] = metadata.subject;
      if (metadata.keywords) sections['Document Information']['Keywords'] = metadata.keywords;
    }

    if (metadata.producer || metadata.creator || metadata.pdfVersion) {
      sections['PDF Properties'] = {};
      if (metadata.producer) sections['PDF Properties']['Producer'] = metadata.producer;
      if (metadata.creator) sections['PDF Properties']['Creator'] = metadata.creator;
      if (metadata.pdfVersion) sections['PDF Properties']['PDF Version'] = metadata.pdfVersion;
      if (metadata.pageCount) sections['PDF Properties']['Page Count'] = metadata.pageCount;
    }

    if (metadata.creationDate || metadata.modificationDate) {
      sections['Dates'] = {};
      if (metadata.creationDate) {
        sections['Dates']['Created'] = formatDate(metadata.creationDate);
      }
      if (metadata.modificationDate) {
        sections['Dates']['Modified'] = formatDate(metadata.modificationDate);
      }
    }
  }

  return sections;
}

/**
 * Sanitize metadata value to prevent XSS
 * @param {any} value - Metadata value
 * @returns {string} Sanitized value
 */
export function sanitizeValue(value) {
  if (value === null || value === undefined) return 'N/A';

  const str = String(value);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}
