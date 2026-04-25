// Firebase Storage is not used as we're using external URLs for media
// This file is kept for future use if needed

export const uploadFile = async (file) => {
  // For now, we'll use the file URL directly or create object URLs
  if (file instanceof File) {
    return URL.createObjectURL(file)
  }
  return file // It's already a URL string
}