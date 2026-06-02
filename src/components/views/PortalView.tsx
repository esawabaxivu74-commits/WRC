import React from 'react';
import { Leaf, Settings } from 'lucide-react';
import { ViewState } from '../../types';

interface PortalViewProps {
  onNavigate: (view: ViewState) => void;
}

export function PortalView({ onNavigate }: PortalViewProps) {
  return (
    <div className="min-h-screen relative flex flex-col z-0 overflow-x-hidden">

      {/* Header */}
      <header className="glass shadow-sm w-full top-0 sticky z-50 border-b border-surface-container-high">
        <div className="flex justify-between items-center h-16 px-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('portal')}>
            <Leaf className="text-primary w-8 h-8" />
            <span className="font-display text-2xl font-semibold text-primary tracking-tight">VitalFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => onNavigate('settings')} className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant/50 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-full overflow-hidden border border-surface-variant/30 ml-2">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBII_l0LEZq3mtXyoKcMWoYKnI0AH5PV_QiIPqSKT_MyIOAiR6tgtZDaChDlAB1yniWeWX9gPGAgINoDew0e65W-hJxw637seoFGrfenm3CJ6Mr5F2WXuFTdEmlD7z_vrEu4SL9IEPaeO8VTRwtRPrNNpo5QOWAdmMSmlHn_iZ4GXS-i1NP0eJmwzio9R9faNddAl-jULEfjNkb6nycs0xdWDXQnfQUYf24LcHsHcbyVJjQ3iJ5_lwB11qo_WTcMMSi4dTebNNLf3VQ" 
                alt="User profile" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 md:p-10 max-w-7xl mx-auto w-full relative z-20">
        <div className="text-center mb-10 max-w-2xl">
          <h1 className="font-display text-primary mb-4 text-4xl md:text-5xl font-bold tracking-wide drop-shadow-sm">运动康复情感交互系统</h1>
          <p className="text-lg text-on-surface-variant font-medium">请选择以下模块，继续您今天的康复之旅。</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
          {/* Card 1 */}
          <button onClick={() => onNavigate('plan')} className="group relative glass rounded-2xl p-6 border border-outline/10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden min-h-[240px] text-left hover:scale-[1.02]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10 flex items-start justify-between mb-6">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 9V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v5m4 0v5" />
                </svg>
              </div>
            </div>
            <div className="relative z-10">
              <h2 className="font-display text-2xl font-semibold text-on-surface mb-2">生理指标</h2>
              <p className="text-on-surface-variant">适时化身心检测</p>
            </div>
          </button>

          {/* Card 2 */}
          <button onClick={() => onNavigate('chat')} className="group relative glass rounded-2xl p-6 border border-outline/10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden min-h-[240px] text-left hover:scale-[1.02]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-tertiary-container/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10 flex items-start justify-between mb-6">
              <div className="w-14 h-14 rounded-xl bg-tertiary-container/10 flex items-center justify-center text-tertiary-container">
                 <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
            </div>
            <div className="relative z-10">
              <h2 className="font-display text-2xl font-semibold text-on-surface mb-2">情感交互</h2>
              <p className="text-on-surface-variant">智能化情感支持</p>
            </div>
          </button>

          {/* Card 3 */}
          <button onClick={() => onNavigate('plan')} className="group relative glass rounded-2xl p-6 border border-outline/10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden min-h-[240px] text-left hover:scale-[1.02]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10 flex items-start justify-between mb-6">
              <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              </div>
            </div>
            <div className="relative z-10">
              <h2 className="font-display text-2xl font-semibold text-on-surface mb-2">康复计划</h2>
              <p className="text-on-surface-variant">个性化康复方案</p>
            </div>
          </button>

          {/* Card 4 */}
          <button onClick={() => onNavigate('videos')} className="group relative glass rounded-2xl p-6 border border-outline/10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden min-h-[240px] text-left hover:scale-[1.02]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-fixed-dim/20 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10 flex items-start justify-between mb-6">
              <div className="w-14 h-14 rounded-xl bg-primary-fixed-dim/30 flex items-center justify-center text-primary">
                 <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="relative z-10">
              <h2 className="font-display text-2xl font-semibold text-on-surface mb-2">专家视频</h2>
              <p className="text-on-surface-variant">专业康复指导</p>
            </div>
          </button>
        </div>
      </main>
    </div>
  );
}
