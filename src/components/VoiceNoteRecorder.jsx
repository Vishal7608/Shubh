import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, Trash2, Upload, Volume2, AlertCircle } from 'lucide-react';

export const VoiceNoteRecorder = ({
  initialAudioUrl,
  onAudioSave,
  disabled = false,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(initialAudioUrl);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [micError, setMicError] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setAudioUrl(initialAudioUrl);
  }, [initialAudioUrl]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = reader.result;
          setAudioUrl(base64Audio);
          onAudioSave(base64Audio, recordingTime);
        };
        // Stop all tracks to release mic
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = window.setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Microphone access error:', err);
      setMicError('Microphone permission blocked or unavailable. You can upload an audio file instead.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      setAudioUrl(result);
      onAudioSave(result, 15);
    };
    reader.readAsDataURL(file);
  };

  const togglePlayback = () => {
    if (!audioPlayerRef.current || !audioUrl) return;
    if (isPlaying) {
      audioPlayerRef.current.pause();
      setIsPlaying(false);
    } else {
      audioPlayerRef.current.play();
      setIsPlaying(true);
    }
  };

  const deleteRecording = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    setAudioUrl(undefined);
    setIsPlaying(false);
    setRecordingTime(0);
    onAudioSave(undefined);
  };

  const formatSeconds = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-sans">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
          <Volume2 className="h-3.5 w-3.5 text-blue-600" />
          Field Voice Note (Optional)
        </span>
        {isRecording && (
          <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-rose-600 animate-pulse">
            <span className="h-2 w-2 rounded-full bg-rose-500"></span>
            REC {formatSeconds(recordingTime)}
          </span>
        )}
      </div>

      {micError && (
        <div className="mt-2 flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800 border border-amber-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{micError}</span>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!audioUrl && !isRecording && (
          <>
            <button
              type="button"
              id="btn-start-voice-recording"
              disabled={disabled}
              onClick={startRecording}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <Mic className="h-3.5 w-3.5 text-rose-600" />
              Record Voice
            </button>

            <button
              type="button"
              id="btn-upload-voice-note"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-100 transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <Upload className="h-3.5 w-3.5 text-slate-500" />
              Upload Audio
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="audio/*"
              className="hidden"
            />
          </>
        )}

        {isRecording && (
          <button
            type="button"
            id="btn-stop-voice-recording"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700 shadow-xs transition-colors cursor-pointer"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop Recording
          </button>
        )}

        {audioUrl && (
          <div className="flex w-full items-center justify-between gap-2 rounded-lg bg-white px-3.5 py-2.5 border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                id="btn-toggle-voice-playback"
                onClick={togglePlayback}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer border border-blue-200"
              >
                {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current ml-0.5" />}
              </button>
              <audio
                ref={audioPlayerRef}
                src={audioUrl}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-800">Voice Note Attached</span>
                <span className="text-[10px] text-slate-500">Ready for admin verification playback</span>
              </div>
            </div>

            {!disabled && (
              <button
                type="button"
                id="btn-delete-voice-recording"
                onClick={deleteRecording}
                className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                title="Remove audio"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
