import { useState, useRef } from 'react'
import { validatePostDescription } from '../../utils/validation'
import toast from 'react-hot-toast'

const ImagePostForm = ({ onSubmit }) => {
  const [imageUrl, setImageUrl] = useState('')
  const [description, setDescription] = useState('')
  const [preview, setPreview] = useState('')
  const [imageError, setImageError] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const fileInputRef = useRef(null)

  const handleImageUrlChange = (e) => {
    const url = e.target.value
    setImageUrl(url)
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (url) {
      setPreview(url)
      setImageError(false)
    } else {
      setPreview('')
    }
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file')
        return
      }
      
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size should be less than 10MB')
        return
      }
      
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setImageUrl(url)
      setPreview(url)
      setImageError(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!imageUrl.trim()) {
      toast.error('Please provide an image URL or select a file')
      return
    }

    if (!validatePostDescription(description)) {
      toast.error('Description must be 500 characters or less')
      return
    }

    onSubmit({
      mediaUrl: imageUrl,
      mediaType: 'image',
      description: description.trim(),
    })
  }

  const handleClearImage = () => {
    setImageUrl('')
    setPreview('')
    setImageError(false)
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Image URL Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Image URL
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={imageUrl}
            onChange={handleImageUrlChange}
            placeholder="Paste image URL here (e.g., https://example.com/image.jpg)"
            className="input-field flex-1"
          />
          {imageUrl && (
            <button
              type="button"
              onClick={handleClearImage}
              className="px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              title="Clear image"
            >
              ✕
            </button>
          )}
        </div>
        <p className="text-xs text-gray-400 mt-1">Paste a direct image link (must end with .jpg, .png, .gif, .webp)</p>
      </div>

      {/* OR Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-3 bg-white dark:bg-gray-800 text-gray-500">OR</span>
        </div>
      </div>

      {/* File Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select from Computer
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-gray-700 dark:file:text-gray-200"
        />
        <p className="text-xs text-gray-400 mt-1">
          {selectedFile 
            ? `Selected: ${selectedFile.name} (${(selectedFile.size / 1024 / 1024).toFixed(2)}MB)` 
            : 'Supported: JPG, PNG, GIF, WebP (Max: 10MB)'}
        </p>
      </div>

      {/* Preview */}
      {preview && !imageError && (
        <div className="rounded-lg overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600 p-1">
          <img
            src={preview}
            alt="Preview"
            className="w-full max-h-64 object-contain rounded-lg"
            onError={() => {
              setImageError(true)
              toast.error('Failed to load image. Please check the URL or try uploading.')
            }}
          />
        </div>
      )}

      {imageError && (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-center">
          <span className="text-2xl block mb-2">⚠️</span>
          <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">Image preview failed</p>
          <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-1">
            The URL might not be a direct image link. Try uploading a file instead.
          </p>
          <button
            type="button"
            onClick={handleClearImage}
            className="mt-2 text-sm text-primary-500 hover:underline"
          >
            Clear and try again
          </button>
        </div>
      )}

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Write a description for your image..."
          rows={3}
          maxLength={500}
          className="input-field resize-none"
        />
        <p className="text-xs text-gray-400 mt-1">{description.length}/500</p>
      </div>

      {/* Submit */}
      <button 
        type="submit" 
        className="btn-primary w-full"
        disabled={!preview || imageError}
      >
        {!preview ? 'Please add an image first' : 'Post Image'}
      </button>
    </form>
  )
}

export default ImagePostForm