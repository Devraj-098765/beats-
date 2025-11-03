import { useEffect, useRef } from 'react'
import './DownloadModal.css'

function DownloadModal({ isOpen, onClose, item, onDownload }) {
  const modalRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose()
      }
    }

    function handleEscape(e) {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden'
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleEscape)
    } else {
      // Restore body scroll when modal is closed
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const formats = [
    { id: 'mp3', label: 'MP3', desc: '320 kbps' },
    { id: 'wav', label: 'WAV', desc: 'Lossless' },
    { id: 'flac', label: 'FLAC', desc: 'High Quality' }
  ]

  const handleFormatClick = (format, e) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Save the download callback before closing modal
    const downloadCallback = onDownload
    
    // Close modal first to prevent any state issues
    if (onClose) {
      onClose()
    }
    
    // Then trigger download handler after modal has closed
    setTimeout(() => {
      if (downloadCallback && typeof downloadCallback === 'function') {
        try {
          downloadCallback(format)
        } catch (error) {
          console.error('Download callback error:', error)
        }
      }
    }, 200)
  }

  const handleOverlayClick = (e) => {
    // Only close if clicking directly on overlay, not on modal content
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <>
      <div className="download-modal-overlay" onClick={handleOverlayClick}></div>
      <div className="download-modal" ref={modalRef}>
        <div className="download-modal-header">
          <h3>Download Format</h3>
          <button className="download-modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="download-modal-body">
          {item && (
            <div className="download-modal-item">
              {item.img && (
                <img src={item.img} alt={item.title || 'Download item'} className="download-modal-thumb" />
              )}
              <div className="download-modal-info">
                <div className="download-modal-title">{item.title || item.name || 'Track'}</div>
                {item.by && <div className="download-modal-by">{item.by}</div>}
              </div>
            </div>
          )}
          <div className="download-modal-formats">
            {formats.map((format) => (
              <button
                key={format.id}
                type="button"
                className="download-modal-format-btn"
                onClick={(e) => handleFormatClick(format.id, e)}
              >
                <div className="download-modal-format-info">
                  <span className="download-modal-format-label">{format.label}</span>
                  <span className="download-modal-format-desc">{format.desc}</span>
                </div>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 3v12m0 0l-4-4m4 4l4-4M3 21h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default DownloadModal

