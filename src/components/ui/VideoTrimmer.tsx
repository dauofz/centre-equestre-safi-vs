import React from 'react';
import { useTranslation } from 'react-i18next';
import { Scissors, Play, Pause, X, Check, Loader2, FastForward } from 'lucide-react';
import { motion, useDragControls } from 'motion/react';
import { cn } from '../../lib/utils';
import { Button } from './Button';
import { useNotifications } from '../../context/NotificationContext';

interface VideoTrimmerProps {
  file: File | string; // Allow File or existing URL
  onTrim: (blob: Blob) => void;
  onCancel: () => void;
}

export const VideoTrimmer: React.FC<VideoTrimmerProps> = ({ file, onTrim, onCancel }) => {
  const { t } = useTranslation();
  const [videoUrl, setVideoUrl] = React.useState<string>('');
  const [startTime, setStartTime] = React.useState(0);
  const [endTime, setEndTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isTrimming, setIsTrimming] = React.useState(false);
  const [playbackSpeed, setPlaybackSpeed] = React.useState(1);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const sliderRef = React.useRef<HTMLDivElement>(null);
  const { showAlert } = useNotifications();

  React.useEffect(() => {
    if (file instanceof File) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setVideoUrl(file);
    }
  }, [file]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const d = videoRef.current.duration;
      setDuration(d);
      setEndTime(Math.min(5, d)); // Default to first 5 seconds
    }
  };

  const handleTrim = async () => {
    if (!videoRef.current) return;
    setIsTrimming(true);

    try {
      const video = videoRef.current;
      const stream = (video as any).captureStream() as MediaStream;
      
      // Robust Multi-tier quality capture
      const options = [
        { mimeType: 'video/webm;codecs=vp9', bitsPerSecond: 8000000 },
        { mimeType: 'video/webm;codecs=vp8', bitsPerSecond: 5000000 },
        { mimeType: 'video/webm', bitsPerSecond: 2500000 }
      ];

      let recorder: MediaRecorder | null = null;
      for (const opt of options) {
        try {
          if (MediaRecorder.isTypeSupported(opt.mimeType)) {
            recorder = new MediaRecorder(stream, opt);
            break;
          }
        } catch (e) {}
      }

      if (!recorder) recorder = new MediaRecorder(stream);

      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        onTrim(blob);
        setIsTrimming(false);
      };

      // Play and record
      // NOTE: We record what is playing. If we want the output to have the speed applied,
      // we play it at that speed while recording.
      video.currentTime = startTime;
      video.playbackRate = playbackSpeed; 
      recorder.start();
      video.play();

      const checkInterval = setInterval(() => {
        if (video.currentTime >= endTime || video.currentTime >= duration) {
          clearInterval(checkInterval);
          video.pause();
          recorder.stop();
        }
      }, 30); 

    } catch (error) {
      console.error('Trimming error:', error);
      showAlert({ title: t('error'), message: t('videoTrimCaptureFailed'), type: 'error' });
      setIsTrimming(false);
    }
  };

  const updateStartTime = (val: number) => {
    const newStart = Math.max(0, Math.min(val, endTime - 0.5)); // Min 0.5s duration
    setStartTime(newStart);
    if (videoRef.current) videoRef.current.currentTime = newStart;
  };

  const updateEndTime = (val: number) => {
    const newEnd = Math.min(duration, Math.max(val, startTime + 0.5));
    setEndTime(newEnd);
    if (videoRef.current) videoRef.current.currentTime = newEnd;
  };

  return (
    <div 
      className="fixed inset-0 z-[9999] bg-stone-950/20 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-2xl bg-white rounded-[32px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gold/10 flex items-center justify-center text-gold shadow-sm">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-olive tracking-tight">{t('videoTrimTitle')}</h3>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                setStartTime(0);
                setEndTime(duration);
                setPlaybackSpeed(1);
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  videoRef.current.playbackRate = 1;
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-stone-100 text-olive text-[8px] font-black uppercase tracking-widest hover:bg-stone-200 transition-all font-display"
            >
              Reset
            </button>
            <button 
              onClick={onCancel} 
              className="w-8 h-8 flex items-center justify-center hover:bg-rose-50 hover:text-rose-500 rounded-full transition-all duration-300 group"
            >
              <X className="w-4 h-4 text-olive/20 group-hover:text-rose-500" />
            </button>
          </div>
        </div>

        <div className="flex-1 p-4 space-y-6 overflow-y-auto no-scrollbar max-h-[70vh]">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-black shadow-lg group flex items-center justify-center ring-1 ring-black/5">
            <video
              ref={videoRef}
              src={videoUrl}
              onLoadedMetadata={handleLoadedMetadata}
              className="w-full h-full object-contain"
              muted
              playsInline
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center">
              <button 
                onClick={() => {
                  if (videoRef.current) {
                    if (isPlaying) videoRef.current.pause();
                    else videoRef.current.play();
                    setIsPlaying(!isPlaying);
                  }
                }}
                className="w-24 h-24 rounded-full bg-white/10 backdrop-blur-xl border border-white/30 flex items-center justify-center text-white hover:scale-110 transition-all active:scale-95 shadow-2xl group/play"
              >
                {isPlaying ? <Pause className="w-10 h-10" /> : <Play className="w-10 h-10 ml-2" />}
              </button>
            </div>
            {/* Speed Badge */}
            <div className="absolute top-6 right-6 bg-gold text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl pointer-events-none">
              {playbackSpeed}x
            </div>
          </div>

          <div className="space-y-12">
             {/* Integrated Speed Control */}
             <div className="bg-stone-50 rounded-[40px] p-8 space-y-6 border border-stone-100 shadow-inner">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center">
                      <FastForward className="w-5 h-5 text-gold" />
                    </div>
                    <div>
                      <h5 className="text-[11px] font-black uppercase tracking-[0.2em] text-olive/60">{t('videoTrimSpeed')}</h5>
                      <p className="text-[10px] text-olive/30 italic">{t('videoTrimSpeedDesc')}</p>
                    </div>
                  </div>
                  <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-stone-100">
                    {[0.5, 1, 1.5, 2].map(speed => (
                      <button 
                         key={speed}
                         onClick={() => {
                           setPlaybackSpeed(speed);
                           if (videoRef.current) videoRef.current.playbackRate = speed;
                         }}
                         className={cn(
                           "px-4 py-2 rounded-xl text-[10px] font-black transition-all",
                           playbackSpeed === speed ? "bg-stone-900 text-white shadow-lg" : "text-stone-400 hover:text-stone-900"
                         )}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                </div>
                <input 
                  type="range" min="0.25" max="2.5" step="0.25"
                  value={playbackSpeed}
                  onChange={(e) => {
                    const speed = parseFloat(e.target.value);
                    setPlaybackSpeed(speed);
                    if (videoRef.current) videoRef.current.playbackRate = speed;
                  }}
                  className="w-full accent-gold h-2 bg-stone-200 rounded-full appearance-none cursor-pointer"
                />
             </div>

             <div className="space-y-8">
                <div className="flex justify-between items-end">
                   <div>
                     <h4 className="text-[12px] font-black uppercase tracking-[0.3em] text-olive mb-1">{t('videoTrimCutPassage')}</h4>
                     <p className="text-[11px] text-olive/40">{t('videoTrimCutPassageDesc')}</p>
                   </div>
                   <div className="bg-olive text-cream px-6 py-2 rounded-full shadow-xl">
                     <span className="text-sm font-black tracking-tighter">{(endTime - startTime).toFixed(1)}s</span>
                   </div>
                </div>

                {/* Professional Single Multi-Handle Slider */}
                <div className="relative h-20 flex items-center mx-12">
                   {/* Background Track */}
                   <div 
                     ref={sliderRef}
                     className="absolute inset-x-0 h-2 bg-stone-100 rounded-full w-full"
                     onClick={(e) => {
                        if (!sliderRef.current) return;
                        const rect = sliderRef.current.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const percent = x / rect.width;
                        const time = percent * duration;
                        if (videoRef.current) {
                          videoRef.current.currentTime = time;
                        }
                     }}
                   />
                   
                   {/* Active Selection Track */}
                   <div 
                     className="absolute h-2 bg-gold/30 rounded-full pointer-events-none"
                     style={{
                       left: `${(startTime / duration) * 100}%`,
                       width: `${((endTime - startTime) / duration) * 100}%`
                     }}
                   />

                   {/* Start Handle */}
                   <motion.div 
                     onPan={(e, info) => {
                       const rect = sliderRef.current?.getBoundingClientRect();
                       if (rect) {
                         const x = Math.max(0, info.point.x - rect.left);
                         const newStart = Math.min((x / rect.width) * duration, endTime - 0.5);
                         updateStartTime(newStart);
                       }
                     }}
                     className="absolute w-8 h-8 bg-white shadow-xl rounded-full border-2 border-gold flex items-center justify-center cursor-grab active:cursor-grabbing z-20 -ml-4 transition-transform hover:scale-110 active:scale-95"
                     style={{ left: `${(startTime / duration) * 100}%` }}
                   >
                     <div className="w-1 h-3 bg-gold/40 rounded-full" />
                     <div className="absolute -top-10 text-[9px] font-black text-white bg-stone-900 px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                       {startTime.toFixed(1)}s
                     </div>
                   </motion.div>

                   {/* End Handle */}
                   <motion.div 
                     onPan={(e, info) => {
                       const rect = sliderRef.current?.getBoundingClientRect();
                       if (rect) {
                         const x = Math.min(rect.width, Math.max(0, info.point.x - rect.left));
                         const newEnd = Math.max((x / rect.width) * duration, startTime + 0.5);
                         updateEndTime(Math.min(newEnd, duration));
                       }
                     }}
                     className="absolute w-8 h-8 bg-white shadow-xl rounded-full border-2 border-gold flex items-center justify-center cursor-grab active:cursor-grabbing z-20 -ml-4 transition-transform hover:scale-110 active:scale-95"
                     style={{ left: `${(endTime / duration) * 100}%` }}
                   >
                     <div className="w-1 h-3 bg-gold/40 rounded-full" />
                     <div className="absolute -top-10 text-[9px] font-black text-white bg-stone-900 px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                       {endTime.toFixed(1)}s
                     </div>
                   </motion.div>
                </div>
             </div>

             <div className="p-6 bg-stone-900 rounded-[32px] text-white flex items-center justify-between shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gold/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">{t('videoTrimMemoryImpact')}</h4>
                  <p className="text-lg font-serif italic text-white leading-none">
                    ~{((endTime - startTime) * 0.1).toFixed(2)} Mo <span className="text-[9px] text-white/30 font-sans not-italic font-black">{t('videoTrimEstimated')}</span>
                  </p>
                </div>
                <div className="h-1.5 w-32 bg-white/10 rounded-full overflow-hidden relative">
                   <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (((endTime - startTime) * 0.1) / 0.6) * 100)}%` }}
                    className={cn(
                      "h-full transition-all duration-700",
                      (endTime - startTime) * 0.1 >= 0.5 ? "bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]" : "bg-emerald-500"
                    )}
                   />
                </div>
             </div>
          </div>
        </div>

        <div className="p-6 bg-stone-50 border-t border-stone-100 flex gap-4">
          <button 
            onClick={onCancel} 
            className="flex-1 py-4 rounded-2xl border border-stone-200 text-olive/40 text-[9px] font-black uppercase tracking-widest hover:bg-white hover:text-olive transition-all"
          >
            {t('videoTrimCancel')}
          </button>
          <Button 
            onClick={handleTrim} 
            disabled={isTrimming}
            className="flex-[2] py-4 rounded-2xl shadow-xl shadow-gold/20 text-[9px] font-black uppercase tracking-widest"
          >
            {isTrimming ? (
              <span className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin" />
                {t('videoTrimCapturing')}
              </span>
            ) : (
              <span className="flex items-center gap-3">
                <Check className="w-5 h-5" />
                {t('videoTrimValidate')}
              </span>
            )}
          </Button>
        </div>
      </motion.div>
    </div>

  );
};
