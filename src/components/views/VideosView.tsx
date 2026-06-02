import React, { useState, useRef } from 'react';
import { Search, Flame, Play, ArrowLeft, Upload, Pencil, Trash2 } from 'lucide-react';
import { ViewState, CustomVideo } from '../../types';

interface Props {
  onNavigate: (v: ViewState) => void;
  customVideos: CustomVideo[];
  onUploadVideo: (v: CustomVideo) => void;
  onUpdateVideo: (v: CustomVideo) => void;
  onDeleteVideo?: (id: string) => void;
}

export function VideosView({ onNavigate, customVideos, onUploadVideo, onUpdateVideo, onDeleteVideo }: Props) {
  const [filter, setFilter] = useState('全部视频');
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const title = window.prompt("请输入视频标题", file.name) || file.name;
      onUploadVideo({
        id: Date.now().toString(),
        title,
        category: filter !== '全部视频' ? filter : '物理治疗',
        url,
        time: '自定义',
        author: '用户上传',
        isCustom: true
      });
    }
    if (e.target) e.target.value = '';
  };

  const allVideos = customVideos.map(v => ({
     id: v.id,
     img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA1s6E6y1zGXXL0n43N3qXZ4u3m_w59A08wDqGvXb1BfQc0k-7zKz2kUvR_8R2vN1vJ4I7Q2u7nN5P7A4Z1P0E2vK3T8R6H5lU3D4cT7R9vP1mQ2oZ7sJ3nL5F8O0cTtP5B2V2eR8zM7qO4dE2vI1R7pW2N9vF9A4xPZN3uF7R2H9A4wV8H0yQ2Y9B5xM9X7dK1R6E', // fallback icon logic or generic video icon
     time: v.time,
     tags: [{ label: v.category, type: 'primary' }, { label: '自定义', type: 'default' }],
     title: v.title,
     author: v.author,
     category: v.category,
     url: v.url
  }));

  const filteredVideos = filter === '全部视频' ? allVideos : allVideos.filter(v => v.category === filter);

  return (
    <div className="flex-1 flex flex-col min-h-screen pb-10">
      <header className="sticky top-0 right-0 w-full z-30 flex justify-between items-center px-6 py-3 glass border-b border-outline-variant/10 shadow-sm md:justify-end">
        <div className="md:hidden flex items-center gap-3">
          <button onClick={() => onNavigate('portal')} className="text-on-surface-variant hover:text-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display text-xl font-bold text-primary">VitalFlow</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
            <input 
              type="text" 
              placeholder="搜索专家或课程..." 
              className="pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant/50 rounded-full text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-64 transition-all"
            />
          </div>
          <button className="sm:hidden text-on-surface-variant p-2 rounded-full hover:bg-surface-container-highest/50">
            <Search className="w-5 h-5" />
          </button>
          <button className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant/20">
             <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBII_l0LEZq3mtXyoKcMWoYKnI0AH5PV_QiIPqSKT_MyIOAiR6tgtZDaChDlAB1yniWeWX9gPGAgINoDew0e65W-hJxw637seoFGrfenm3CJ6Mr5F2WXuFTdEmlD7z_vrEu4SL9IEPaeO8VTRwtRPrNNpo5QOWAdmMSmlHn_iZ4GXS-i1NP0eJmwzio9R9faNddAl-jULEfjNkb6nycs0xdWDXQnfQUYf24LcHsHcbyVJjQ3iJ5_lwB11qo_WTcMMSi4dTebNNLf3VQ" alt="User profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </button>
        </div>
      </header>

      <div className="p-6 md:p-8 w-full max-w-7xl mx-auto space-y-10 flex-1">
        <h2 className="text-3xl font-semibold text-on-surface tracking-tight">专家指导视频</h2>



        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide shrink-0">
          <button onClick={() => setFilter('全部视频')} className={`px-5 py-2 rounded-full font-medium text-sm whitespace-nowrap shadow-sm transition-colors ${filter === '全部视频' ? 'bg-primary text-on-primary' : 'border border-outline-variant text-on-surface-variant hover:bg-surface-container-high'}`}>全部视频 (All)</button>
          <button onClick={() => setFilter('物理治疗')} className={`px-5 py-2 rounded-full font-medium text-sm whitespace-nowrap shadow-sm transition-colors ${filter === '物理治疗' ? 'bg-primary text-on-primary' : 'border border-outline-variant text-on-surface-variant hover:bg-surface-container-high'}`}>物理治疗 (Physiotherapy)</button>
          <button onClick={() => setFilter('心理辅导')} className={`px-5 py-2 rounded-full font-medium text-sm whitespace-nowrap shadow-sm transition-colors ${filter === '心理辅导' ? 'bg-primary text-on-primary' : 'border border-outline-variant text-on-surface-variant hover:bg-surface-container-high'}`}>心理辅导 (Psychology)</button>
          <button onClick={() => setFilter('术后康复')} className={`px-5 py-2 rounded-full font-medium text-sm whitespace-nowrap shadow-sm transition-colors ${filter === '术后康复' ? 'bg-primary text-on-primary' : 'border border-outline-variant text-on-surface-variant hover:bg-surface-container-high'}`}>术后康复 (Post-Op)</button>
          
          <div className="ml-auto flex items-center border-l pl-3 ml-2 border-outline-variant/30">
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="video/*" className="hidden" />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary-container/30 text-primary font-bold text-sm hover:bg-primary-container/50 transition-colors shadow-sm ml-auto whitespace-nowrap"
            >
              <Upload className="w-4 h-4" /> 上传视频
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
           {filteredVideos.map(v => (
             <VideoCard 
               key={v.id}
               video={v}
               onPlay={(url: string) => {
                 if (url) setPlayingVideo(url);
               }}
               onUpdate={(title: string) => {
                  const custom = customVideos.find(cv => cv.id === v.id);
                  if (custom && onUpdateVideo) {
                    onUpdateVideo({ ...custom, title });
                  }
               }}
               onDelete={() => onDeleteVideo && onDeleteVideo(v.id)}
             />
           ))}
        </div>
      </div>
      
      {playingVideo && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
          <button 
            className="absolute top-6 right-6 text-white p-2 rounded-full bg-surface/20 hover:bg-surface/40 transition-colors cursor-pointer"
            onClick={() => setPlayingVideo(null)}
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <video 
            src={playingVideo} 
            controls 
            autoPlay 
            className="max-w-full max-h-[80vh] rounded-lg shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}

function VideoCard({ video, onPlay, onUpdate, onDelete }: any) {
  const { img, time, tags, title, author, url } = video;
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);

  return (
    <article 
      className="glass rounded-xl shadow-sm border border-outline-variant/10 overflow-hidden flex flex-col group cursor-pointer hover:-translate-y-1 hover:shadow-md transition-all duration-300 relative"
      onClick={() => {
        if (!isEditing && onPlay && url) {
           onPlay(url);
        }
      }}
    >
      <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
        <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
        <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 backdrop-blur-md">
          <Play className="w-3 h-3 fill-current" /> {time}
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex gap-1.5 mb-3 flex-wrap">
          {tags.map((tag: any, i: number) => (
             <span key={i} className={`px-2 py-0.5 text-[11px] font-semibold rounded-sm ${
               tag.type === 'primary' ? 'bg-primary-container/20 text-primary' :
               tag.type === 'secondary' ? 'bg-secondary-container text-on-secondary-container' :
               tag.type === 'tertiary' ? 'bg-tertiary-container/10 text-tertiary' :
               'bg-surface-variant text-on-surface-variant'
             }`}>
               {tag.label}
             </span>
          ))}
        </div>
        
        {isEditing ? (
          <div className="mb-2 w-full" onClick={e => e.stopPropagation()}>
            <input 
              autoFocus
              className="bg-surface-container-high/50 border border-outline-variant/50 px-2 py-1 rounded text-sm text-on-surface w-full focus:outline-none focus:border-primary transition-all mb-2"
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
            />
            <div className="flex gap-2">
              <button 
                className="px-3 py-1 bg-primary text-on-primary text-xs rounded font-semibold hover:bg-primary/90 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdate(editTitle);
                  setIsEditing(false);
                }}
              >
                保存
              </button>
              <button 
                className="px-3 py-1 bg-surface-container-high text-on-surface-variant text-xs rounded hover:bg-surface-container-highest transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditTitle(title);
                  setIsEditing(false);
                }}
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-2 group/title">
            <h4 className="text-base font-semibold text-on-surface mb-1 line-clamp-2 leading-snug group-hover:text-primary transition-colors flex-1">{title}</h4>
            <div className="flex gap-1">
              <button 
                className="p-1.5 rounded-full hover:bg-surface-container-highest text-on-surface-variant opacity-0 group-hover/title:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button 
                className="p-1.5 rounded-full hover:bg-error-container hover:text-error text-on-surface-variant opacity-0 group-hover/title:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete && onDelete();
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
        
        <div className="mt-auto pt-3 flex items-center gap-2">
           <div className="w-5 h-5 rounded-full bg-surface-variant overflow-hidden"></div>
           <span className="text-xs font-medium text-on-surface-variant">{author}</span>
        </div>
      </div>
    </article>
  )
}
