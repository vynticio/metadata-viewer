import exifr from 'exifr';

/**
 * Extract metadata from image files (JPG, PNG, HEIC)
 * @param {File} file - Image file object
 * @returns {Promise<object>} Extracted metadata
 */
export async function extractImageMetadata(file) {
  try {
    // Parse EXIF data using exifr
    const exifData = await exifr.parse(file, {
      // Enable all metadata types
      tiff: true,
      exif: true,
      gps: true,
      iptc: true,
      icc: true,
      jfif: true,
      ihdr: true, // PNG specific
      // Translate tag names to readable format
      translateKeys: true,
      translateValues: true,
      reviveValues: true,
      sanitize: true,
      mergeOutput: true,
    });

    // Get image dimensions
    const img = new Image();
    const imageUrl = URL.createObjectURL(file);

    const dimensions = await new Promise((resolve) => {
      img.onload = () => {
        URL.revokeObjectURL(imageUrl);
        resolve({
          width: img.width,
          height: img.height,
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(imageUrl);
        resolve({
          width: null,
          height: null,
        });
      };
      img.src = imageUrl;
    });

    // Build metadata object
    const metadata = {
      // File information
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      width: dimensions.width,
      height: dimensions.height,
    };

    // Add EXIF data if available
    if (exifData) {
      // Camera information
      if (exifData.Make) metadata.Make = exifData.Make;
      if (exifData.Model) metadata.Model = exifData.Model;
      if (exifData.LensModel) metadata.LensModel = exifData.LensModel;

      // Camera settings
      if (exifData.ISO) metadata.ISO = exifData.ISO;
      if (exifData.FNumber !== undefined) metadata.FNumber = exifData.FNumber;
      if (exifData.ExposureTime !== undefined) metadata.ExposureTime = exifData.ExposureTime;
      if (exifData.FocalLength !== undefined) metadata.FocalLength = exifData.FocalLength;
      if (exifData.Flash !== undefined) metadata.Flash = exifData.Flash;
      if (exifData.WhiteBalance !== undefined) metadata.WhiteBalance = exifData.WhiteBalance;

      // GPS data
      if (exifData.latitude !== undefined) metadata.latitude = exifData.latitude;
      if (exifData.longitude !== undefined) metadata.longitude = exifData.longitude;
      if (exifData.GPSAltitude !== undefined) metadata.GPSAltitude = exifData.GPSAltitude;

      // Image properties
      if (exifData.ColorSpace !== undefined) metadata.ColorSpace = exifData.ColorSpace;
      if (exifData.Orientation !== undefined) metadata.Orientation = exifData.Orientation;
      if (exifData.Software) metadata.Software = exifData.Software;

      // Dates
      if (exifData.DateTimeOriginal) metadata.DateTimeOriginal = exifData.DateTimeOriginal;
      if (exifData.CreateDate) metadata.CreateDate = exifData.CreateDate;
      if (exifData.ModifyDate) metadata.ModifyDate = exifData.ModifyDate;

      // Additional EXIF fields
      if (exifData.Artist) metadata.Artist = exifData.Artist;
      if (exifData.Copyright) metadata.Copyright = exifData.Copyright;
      if (exifData.ImageDescription) metadata.ImageDescription = exifData.ImageDescription;
      if (exifData.XResolution !== undefined) metadata.XResolution = exifData.XResolution;
      if (exifData.YResolution !== undefined) metadata.YResolution = exifData.YResolution;
      if (exifData.ResolutionUnit !== undefined) metadata.ResolutionUnit = exifData.ResolutionUnit;
    }

    return metadata;
  } catch (error) {
    console.error('Error extracting image metadata:', error);

    // Return basic file information even if EXIF extraction fails
    return {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      error: 'Could not extract EXIF data from this image',
    };
  }
}
