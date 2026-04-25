import { useState, useRef, useEffect } from 'react'
import { validatePostDescription } from '../../utils/validation'
import toast from 'react-hot-toast'

const CameraPostForm = ({ onSubmit }) => {
  const [posterUrl, setPosterUrl] = useState('')
  const [description, setDescription] = useState('')
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordedVideoUrl, setRecordedVideoUrl] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [streamReady, setStreamReady] = useState(false)
  
  const videoRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (recordedVideoUrl) {
        URL.revokeObjectURL(recordedVideoUrl)
      }
    }
  }, [])

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: true,
      })
      
      streamRef.current = stream
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.muted = true // Mute to prevent feedback
        videoRef.current.playsInline = true
        
        // Wait for video to be ready
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play()
          setStreamReady(true)
        }
      }
      
      setIsCameraOpen(true)
    } catch (error) {
      console.error('Camera error:', error)
      toast.error('Unable to access camera. Please check permissions.')
    }
  }

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsCameraOpen(false)
    setIsRecording(false)
    setStreamReady(false)
  }

  const startRecording = () => {
    if (!streamRef.current || !streamReady) {
      toast.error('Camera not ready. Please wait.')
      return
    }

    try {
      chunksRef.current = []
      
      // Check for supported MIME types
      let mimeType = 'video/webm'
      if (!MediaRecorder.isTypeSupported('video/webm')) {
        mimeType = 'video/mp4'
        if (!MediaRecorder.isTypeSupported('video/mp4')) {
          toast.error('Video recording not supported in this browser')
          return
        }
      }
      
      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType: mimeType
      })
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType })
        const url = URL.createObjectURL(blob)
        setRecordedVideoUrl(url)
      }

      mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event)
        toast.error('Recording error occurred')
      }

      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start(1000) // Collect data every second
      setIsRecording(true)
    } catch (error) {
      console.error('Start recording error:', error)
      toast.error('Failed to start recording')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const useRecording = () => {
    setVideoUrl(recordedVideoUrl)
    toast.success('Recording added! You can now post it.')
  }

  const handlePosterFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setPosterUrl(url)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const finalVideoUrl = videoUrl || recordedVideoUrl
    
    if (!finalVideoUrl) {
      toast.error('Please record a video or provide a video URL')
      return
    }

    if (!validatePostDescription(description)) {
      toast.error('Description must be 500 characters or less')
      return
    }

    onSubmit({
      mediaUrl: finalVideoUrl,
      mediaType: 'video',
      posterUrl: posterUrl,
      description: description.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Camera Section */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
        <div className="relative bg-black min-h-[300px]">
          {isCameraOpen ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
              style={{ minHeight: '300px' }}
            />
          ) : (
            <div className="flex items-center justify-center h-full min-h-[300px] text-gray-400">
              <div className="text-center">
                <span className="text-5xl block mb-3">📷</span>
                <p>Camera is off</p>
              </div>
            </div>
          )}
          
          {/* Recording indicator */}
          {isRecording && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-500 text-white px-3 py-1 rounded-full">
              <span className="w-3 h-3 bg-white rounded-full animate-pulse" />
              <span className="text-sm font-medium">REC</span>
            </div>
          )}
        </div>
        
        <div className="p-4 flex flex-wrap gap-2 bg-gray-50 dark:bg-gray-900">
          {!isCameraOpen ? (
            <button
              type="button"
              onClick={openCamera}
              className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors flex items-center gap-2"
            >
              <span>📷</span> Open Camera
            </button>
          ) : (
            <>
              {!isRecording ? (
                <>
                  <button
                    type="button"
                    onClick={startRecording}
                    disabled={!streamReady}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2 disabled:opacity-50"
                  >
                    <span className="w-3 h-3 bg-white rounded-full animate-pulse" />
                    Start Recording
                  </button>
                  <button
                    type="button"
                    onClick={closeCamera}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Close Camera
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="px-4 py-2 bg-red-700 text-white rounded-lg hover:bg-red-800 transition-colors flex items-center gap-2"
                  >
                    <span>⏹</span> Stop Recording
                  </button>
                  <button
                    type="button"
                    onClick={closeCamera}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Close Camera
                  </button>
                </>
              )}
            </>
          )}
          
          {recordedVideoUrl && !isCameraOpen && (
            <button
              type="button"
              onClick={useRecording}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
            >
              <span>✅</span> Use Recording
            </button>
          )}
        </div>
      </div>

      {/* Recorded Video Preview */}
      {recordedVideoUrl && (
        <div className="rounded-lg overflow-hidden bg-black">
          <video
            src={recordedVideoUrl}
            controls
            className="w-full max-h-64"
            style={{ backgroundColor: '#000' }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}

      {/* Video URL Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Or Paste Video URL
        </label>
        <input
          type="text"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="Paste video URL here if not recording"
          className="input-field"
        />
      </div>

      {/* Poster URL Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Poster/Thumbnail Image URL
        </label>
        <input
          type="text"
          value={posterUrl}
          onChange={(e) => setPosterUrl(e.target.value)}
          placeholder="Enter poster image URL"
          className="input-field"
        />
      </div>

      {/* Poster File Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Or Upload Poster Image
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={handlePosterFileSelect}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
        />
      </div>

      {/* Poster Preview */}
      {posterUrl && (
        <div className="rounded-lg overflow-hidden">
          <img
            src={posterUrl}
            alt="Poster preview"
            className="w-full max-h-48 object-cover"
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
      )}

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Video Description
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
      <button type="submit" className="btn-primary w-full">
        Post Video
      </button>
    </form>
  )
}

export default CameraPostForm