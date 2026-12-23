import { useState } from 'react';
import { Lock, Play, Pause, Trash2, Video, Volume2, VolumeX } from 'lucide-react';
import {
  SharedVideoItem,
  UploadContentType,
  UserPrefs,
  purchaseKeyFor,
} from '../types/app';
import { getStrings } from '../i18n/strings';

interface VideoShortsScreenProps {
  prefs: UserPrefs;
  isAdmin: boolean;
  videos: SharedVideoItem[];
  ownedKeys: Set<string>;
  onUnlockVideo: (video: SharedVideoItem) => void;
  onDeleteVideo?: (video: SharedVideoItem) => void;
}

export function VideoShortsScreen({
  prefs,
  isAdmin,
  videos,
  ownedKeys,
  onUnlockVideo,
  onDeleteVideo,
}: VideoShortsScreenProps) {
  const s = getStrings(prefs.language);
  const [muted, setMuted] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(videos[0]?.id || null);

  if (videos.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#17201E] dark:text-[#E7EFED]">
          {s.videoTitle}
        </h1>
        <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#F6DFC9]/70 dark:bg-[#583316] text-[#B86B2B] dark:text-[#E8A86D] flex items-center justify-center mx-auto mb-4">
            <Video className="w-7 h-7" />
          </div>
          <p className="font-display font-bold text-lg text-[#17201E] dark:text-[#E7EFED]">
            {s.videoEmptyTitle}
          </p>
          <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2] mt-1 max-w-md mx-auto">
            {prefs.age < 18 ? s.videoMinorHint : s.videoEmptySub}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#17201E] dark:text-[#E7EFED]">
          {s.videoTitle}
        </h1>
        <button
          type="button"
          onClick={() => setMuted((v) => !v)}
          className="h-10 px-3.5 rounded-xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{muted ? s.videoMuted : s.videoSoundOn}</span>
        </button>
      </div>

      {/* Responsive Shorts Grid / Vertical Snap */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {videos.map((video) => {
          const owned =
            video.priceKgs <= 0 ||
            isAdmin ||
            ownedKeys.has(purchaseKeyFor(UploadContentType.VIDEO, video.id));
          const isActive = playingId === video.id;

          return (
            <div
              key={video.id}
              className="rounded-3xl overflow-hidden bg-[#0F1617] border border-[#263437] text-white shadow-md flex flex-col"
            >
              <div className="relative aspect-[9/14] max-h-[540px] bg-black overflow-hidden">
                {owned ? (
                  <video
                    src={video.videoUrl}
                    poster={video.coverImageUrl || '/assets/aistudio/img_shorts_backdrop_1797951410986_92d087f8.jpg'}
                    controls
                    playsInline
                    muted={muted}
                    preload="metadata"
                    onPlay={() => setPlayingId(video.id)}
                    onPause={() => {
                      if (isActive) setPlayingId(null);
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <img
                      src={video.coverImageUrl || '/assets/aistudio/img_shorts_backdrop_1797951410986_92d087f8.jpg'}
                      alt={video.title}
                      className="w-full h-full object-cover opacity-50 blur-[2px]"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/45">
                      <div className="w-14 h-14 rounded-2xl bg-[#B86B2B] flex items-center justify-center mb-3 shadow-lg">
                        <Lock className="w-6 h-6" />
                      </div>
                      <p className="font-bold text-base mb-1">{video.title}</p>
                      {video.previewText && (
                        <p className="text-xs text-white/80 mb-4 line-clamp-3">{video.previewText}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => onUnlockVideo(video)}
                        className="h-11 px-5 rounded-xl bg-[#B86B2B] hover:bg-[#9C5A23] text-white text-sm font-semibold cursor-pointer"
                      >
                        {s.videoUnlockBtn(video.priceKgs)}
                      </button>
                    </div>
                  </>
                )}

                {isAdmin && onDeleteVideo && (
                  <button
                    type="button"
                    onClick={() => onDeleteVideo(video)}
                    aria-label={s.delete}
                    className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-black/60 backdrop-blur text-[#FFB4AB] hover:bg-[#B42318] hover:text-white flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#5AD1B8] tabular-nums mb-1">
                    {video.language}
                    {video.durationSec > 0 ? ` · ${video.durationSec} сек` : ''}
                    {video.priceKgs > 0 ? ` · ${video.priceKgs} ${s.currency}` : ` · ${s.freeBadge}`}
                    {video.isAdultContent ? ` · ${s.adultBadge}` : ''}
                  </p>
                  <h3 className="font-bold text-sm line-clamp-2">{video.title}</h3>
                  {video.description && (
                    <p className="text-xs text-white/70 mt-1 line-clamp-2">{video.description}</p>
                  )}
                </div>
                {owned && (
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
