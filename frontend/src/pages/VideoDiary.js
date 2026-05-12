import React, { useState, useEffect, useRef } from 'react';
import Webcam from 'react-webcam';
import { diaryService } from '../services/api';
import './VideoDiary.css';

const VideoDiary = ({ user }) => {
  const webcamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [videoBlob, setVideoBlob] = useState(null);
  const [entries, setEntries] = useState([]);
  const [showWebcam, setShowWebcam] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [selectedEntry, setSelectedEntry] = useState(null);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    try {
      const response = await diaryService.getEntries();
      setEntries(response.data);
    } catch (error) {
      console.error('Error loading entries:', error);
    }
  };

  const startRecording = () => {
    setRecording(true);
    const stream = webcamRef.current.video.srcObject;
    mediaRecorderRef.current = new MediaRecorder(stream);
    const chunks = [];

    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      setVideoBlob(blob);
    };

    mediaRecorderRef.current.start();
  };

  const stopRecording = () => {
    setRecording(false);
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
  };

  const uploadVideo = async () => {
    if (!videoBlob) return;

    const formDataObj = new FormData();
    formDataObj.append('video', videoBlob, 'diary-entry.webm');
    formDataObj.append('title', formData.title);
    formDataObj.append('description', formData.description);
    formDataObj.append('date', formData.date);

    try {
      await diaryService.uploadVideo(formDataObj);
      setVideoBlob(null);
      setShowWebcam(false);
      setFormData({
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
      });
      loadEntries();
    } catch (error) {
      console.error('Error uploading video:', error);
    }
  };

  const deleteEntry = async (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      try {
        await diaryService.deleteEntry(id);
        loadEntries();
      } catch (error) {
        console.error('Error deleting entry:', error);
      }
    }
  };

  return (
    <div className="container">
      <h1>Video Diary</h1>
      
      <button 
        className="btn btn-primary"
        onClick={() => setShowWebcam(!showWebcam)}
        style={{ margin: '20px 0' }}
      >
        {showWebcam ? 'Close Camera' : 'Record New Entry'}
      </button>

      {showWebcam && (
        <div className="card">
          <div className="webcam-container">
            <Webcam
              ref={webcamRef}
              audio={true}
              mirrored={true}
              style={{ width: '100%', borderRadius: '8px' }}
            />
            <div className="recording-controls">
              {!recording ? (
                <button onClick={startRecording} className="btn btn-danger">
                  Start Recording
                </button>
              ) : (
                <button onClick={stopRecording} className="btn btn-secondary">
                  Stop Recording
                </button>
              )}
            </div>
          </div>

          {videoBlob && (
            <div className="preview-section">
              <h3>Preview</h3>
              <video 
                src={URL.createObjectURL(videoBlob)} 
                controls 
                style={{ width: '100%', borderRadius: '8px' }}
              />
              <div className="upload-form">
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="Title"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <textarea
                    placeholder="Description (optional)"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows="3"
                  />
                </div>
                <div className="input-group">
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>
                <button onClick={uploadVideo} className="btn btn-success">
                  Save Entry
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="entries-grid grid grid-3">
        {entries.map(entry => (
          <div key={entry._id} className="card entry-card">
            <h3>{entry.title}</h3>
            <video 
              src={`http://localhost:5000${entry.videoUrl}`}
              controls
              style={{ width: '100%', borderRadius: '8px', marginTop: '8px' }}
              onClick={() => setSelectedEntry(entry)}
            />
            <p>{new Date(entry.date).toLocaleDateString()}</p>
            {entry.description && <p>{entry.description}</p>}
            <button 
              onClick={() => deleteEntry(entry._id)}
              className="btn btn-danger"
              style={{ marginTop: '8px' }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {selectedEntry && (
        <div className="modal" onClick={() => setSelectedEntry(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>{selectedEntry.title}</h2>
            <video 
              src={`http://localhost:5000${selectedEntry.videoUrl}`}
              controls
              autoPlay
              style={{ width: '100%', borderRadius: '8px' }}
            />
            <p>{new Date(selectedEntry.date).toLocaleDateString()}</p>
            <p>{selectedEntry.description}</p>
            <button 
              onClick={() => setSelectedEntry(null)}
              className="btn btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoDiary;