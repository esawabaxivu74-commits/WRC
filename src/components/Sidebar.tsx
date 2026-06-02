import React from 'react';
import { Droplets, PlayCircle, Calendar, MessageCircle, Settings, ArrowLeft, Activity } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const getTabClass = (view: ViewState) => {
    const isActive = currentView === view;
    return `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
      isActive 
        ? 'text-primary border-r-4 border-primary bg-primary-container/10 active:scale-95' 
        : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
    }`;
  };

  return (
    <aside className="fixed left-0 top-0 h-full py-6 px-4 z-40 bg-surface-container-low glass w-72 hidden md:flex flex-col border-r border-outline-variant/30 shadow-sm">
      <div className="mb-10 px-3 flex flex-col gap-6">
        <button onClick={() => onNavigate('portal')} className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors text-sm font-medium w-fit">
          <ArrowLeft className="w-4 h-4" />
          返回主页
        </button>

        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('portal')}>
          <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container shadow-sm">
            <Droplets className="w-6 h-6 fill-current" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-primary tracking-tight font-display">VitalFlow</h1>
            <p className="text-sm font-medium text-secondary">Active Recovery</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 flex flex-col gap-1">
        <button className={getTabClass('videos')} onClick={() => onNavigate('videos')}>
          <PlayCircle className={currentView === 'videos' ? 'fill-current opacity-20' : ''} />
          <span>专家视频</span>
        </button>
        
        <button className={getTabClass('plan')} onClick={() => onNavigate('plan')}>
          <Calendar className={currentView === 'plan' ? 'fill-current opacity-20' : ''} />
          <span>康复计划</span>
        </button>
        
        <button className={getTabClass('vitals')} onClick={() => onNavigate('vitals')}>
          <Activity className={currentView === 'vitals' ? 'fill-current opacity-20' : ''} />
          <span>生理指标</span>
        </button>
        
        <button className={getTabClass('chat')} onClick={() => onNavigate('chat')}>
          <MessageCircle className={currentView === 'chat' ? 'fill-current opacity-20' : ''} />
          <span>情感交互</span>
        </button>
      </nav>

      <div className="mt-auto pt-6 border-t border-outline-variant/30 flex flex-col gap-1">
        <button onClick={() => onNavigate('settings')} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-colors ${currentView === 'settings' ? 'text-primary bg-primary-container/10' : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'}`}>
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">设置</span>
        </button>
        
        <div className="flex items-center gap-3 px-4 py-3 mt-4 bg-surface-container-high/50 rounded-xl border border-outline-variant/10">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBOB76uOdHQifIZbuMrR_RPzKYj4quKyyq6Hwj1tlItXf3_DNnddt2meuMeFvaA73ccQO_QBqJZ0dbCMsp4ZH5-Byq0pE7l6BcFztN_ldLR40x5oK_3XqltPyX8SF7qVZVoJvc_1zlUKSwC0XFm5Vlr5-VP_8qQL9R28DlQHoY620oQC1Btz7Jz9S7ZFDBq3qHFpGQsz1Y2m275H9RC-2OnfqLyYLoBDKDjfIAj0Y5WiDBl7ZdiuImKhignJEXZ32M5G1OK8NmIidd5" 
            alt="Doctor" 
            className="w-10 h-10 rounded-full object-cover border border-outline-variant/20"
            referrerPolicy="no-referrer"
          />
          <div className="overflow-hidden">
            <p className="text-sm font-semibold truncate text-on-surface">张伟 医生</p>
            <p className="text-xs text-outline truncate mt-0.5">首席治疗师</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
