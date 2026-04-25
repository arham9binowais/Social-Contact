import { useState, useRef } from 'react'
import { validatePostDescription } from '../../utils/validation'
import toast from 'react-hot-toast'

const VideoPostForm = ({ onSubmit }) => {
  const [videoUrl, setVideoUrl] = useState('')
  const [posterUrl, setPosterUrl] = useState('')
  const [description, setDescription] = useState('')
  const [posterPreview, setPosterPreview] = useState('')
  const [selectedVideoFile, setSelectedVideoFile] = useState(null)
  const [selectedPosterFile, setSelectedPosterFile] = useState(null)
  const videoFileRef = useRef(null)
  const posterFileRef = useRef(null)

  const handleVideoUrlChange = (e) => {
    setVideoUrl(e.target.value)
    setSelectedVideoFile(null)
    if (videoFileRef.current) videoFileRef.current.value = ''
  }

  const handleVideoFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.type.startsWith('video/')) {
        toast.error('Please select a video file')
        return
      }
      
      if (file.size > 50 * 1024 * 1024) {
        toast.error('Video size should be less than 50MB')
        return
      }
      
      setSelectedVideoFile(file)
      const url = URL.createObjectURL(file)
      setVideoUrl(url)
    }
  }

  const handlePosterUrlChange = (e) => {
    setPosterUrl(e.target.value)
    setSelectedPosterFile(null)
    if (posterFileRef.current) posterFileRef.current.value = ''
    if (e.target.value) {
      setPosterPreview(e.target.value)
    } else {
      setPosterPreview('')
    }
  }

  const handlePosterFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file for poster')
        return
      }
      setSelectedPosterFile(file)
      const url = URL.createObjectURL(file)
      setPosterUrl(url)
      setPosterPreview(url)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!videoUrl.trim()) {
      toast.error('Please provide a video URL or select a file')
      return
    }

    if (!validatePostDescription(description)) {
      toast.error('Description must be 500 characters or less')
      return
    }

    onSubmit({
      mediaUrl: videoUrl,
      mediaType: 'video',
      posterUrl: posterUrl,
      description: description.trim(),
    })
  }

  const handleClearVideo = () => {
    setVideoUrl('')
    setSelectedVideoFile(null)
    if (videoFileRef.current) videoFileRef.current.value = ''
  }

  const handleClearPoster = () => {
    setPosterUrl('')
    setPosterPreview('')
    setSelectedPosterFile(null)
    if (posterFileRef.current) posterFileRef.current.value = ''
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Video URL Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Video URL
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={videoUrl}
            onChange={handleVideoUrlChange}
            placeholder="Paste video URL here (e.g., https://example.com/video.mp4)"
            className="input-field flex-1"
          />
          {videoUrl && (
            <button
              type="button"
              onClick={handleClearVideo}
              className="px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              title="Clear video"
            >
              ✕
            </button>
          )}
        </div>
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

      {/* Video File Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select Video File
        </label>
        <input
          ref={videoFileRef}
          type="file"
          accept="video/*"
          onChange={handleVideoFileSelect}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-gray-700 dark:file:text-gray-200"
        />
        {selectedVideoFile && (
          <p className="text-xs text-gray-400 mt-1">
            Selected: {selectedVideoFile.name} ({(selectedVideoFile.size / 1024 / 1024).toFixed(2)}MB)
          </p>
        )}
      </div>

      {/* Video Preview */}
      {videoUrl && (
        <div className="rounded-lg overflow-hidden bg-black">
          <video
            src={videoUrl}
            poster={posterUrl}
            controls
            className="w-full max-h-64"
            preload="metadata"
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}

      {/* Divider */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Poster/Thumbnail (Optional)</h4>
        
        {/* Poster URL Input */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              Poster Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={posterUrl}
                onChange={handlePosterUrlChange}
                placeholder="Paste poster image URL"
                className="input-field flex-1 text-sm"
              />
              {posterUrl && (
                <button
                  type="button"
                  onClick={handleClearPoster}
                  className="px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors text-sm"
                  title="Clear poster"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Poster File Input */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              Or Upload Poster Image
            </label>
            <input
              ref={posterFileRef}
              type="file"
              accept="image/*"
              onChange={handlePosterFileSelect}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-gray-700 dark:file:text-gray-200"
            />
          </div>
        </div>
      </div>

      {/* Poster Preview */}
      {posterPreview && (
        <div className="rounded-lg overflow-hidden">
          <img
            src={posterPreview}
            alt="Poster preview"
            className="w-full max-h-32 object-cover rounded-lg"
          />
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
          placeholder="Write a description for your video..."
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
        disabled={!videoUrl}
      >
        {!videoUrl ? 'Please add a video first' : 'Post Video'}
      </button>
    </form>
  )
}

export default VideoPostForm