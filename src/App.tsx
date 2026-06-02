import React, { useState } from 'react';
import { ViewState, PlanTask, CustomVideo, UserProfile } from './types';
import { PortalView } from './components/views/PortalView';
import { VideosView } from './components/views/VideosView';
import { PlanView } from './components/views/PlanView';
import { ChatView } from './components/views/ChatView';
import { VitalsView } from './components/views/VitalsView';
import { SettingsView } from './components/views/SettingsView';
import { Sidebar } from './components/Sidebar';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('portal');
  const [profile, setProfile] = useState<UserProfile>({
    name: '李向阳',
    familyName: '王梅 (妻子)',
    idNumber: '1101********0032',
    gender: '男',
    age: '45 岁',
    chatServerUrl: ''
  });
  const [tasks, setTasks] = useState<PlanTask[]>([
    { id: '1', title: '晨间膝关节伸展', method: '物理治疗', time: '08:30', duration: '15分钟', progress: 80, completed: true },
    { id: '2', title: '渐进式平衡走', method: '器械辅助', time: '14:00', duration: '20分钟', progress: 0, completed: false },
    { id: '3', title: '晚间呼吸冥想', method: '心理冥想', time: '20:30', duration: '10分钟', progress: 0, completed: false },
  ]);
  const [customVideos, setCustomVideos] = useState<CustomVideo[]>([]);

  return (
    <div className="min-h-screen flex w-full overflow-hidden relative">
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute w-[400px] h-[400px] bg-primary-fixed rounded-full blur-[80px] opacity-40 -top-[100px] -left-[100px]"></div>
        <div className="absolute w-[500px] h-[500px] bg-secondary rounded-full blur-[80px] opacity-40 -bottom-[150px] -right-[100px]"></div>
      </div>
      
      {currentView !== 'portal' && (
        <Sidebar currentView={currentView} onNavigate={setCurrentView} />
      )}
      
      <div className={`flex-1 flex flex-col h-screen overflow-x-hidden ${currentView !== 'portal' ? 'md:ml-72' : ''}`}>
        {currentView === 'portal' && <PortalView onNavigate={setCurrentView} />}
        {currentView === 'videos' && <VideosView onNavigate={setCurrentView} customVideos={customVideos} onUploadVideo={(v) => setCustomVideos([...customVideos, v])} onUpdateVideo={(v) => setCustomVideos(customVideos.map(cv => cv.id === v.id ? v : cv))} onDeleteVideo={(id) => setCustomVideos(customVideos.filter(cv => cv.id !== id))} />}
        {currentView === 'plan' && <PlanView onNavigate={setCurrentView} profile={profile} tasks={tasks} onUpdateTasks={setTasks} />}
        {currentView === 'chat' && (
          <ChatView 
            onNavigate={setCurrentView} 
            astrbotApiUrl={profile.astrbotApiUrl} 
            astrbotApiKey={profile.astrbotApiKey} 
            chatServerUrl={profile.chatServerUrl}
            profile={profile}
            onUpdateProfile={setProfile}
          />
        )}
        {currentView === 'vitals' && <VitalsView onNavigate={setCurrentView} />}
        {currentView === 'settings' && <SettingsView onNavigate={setCurrentView} profile={profile} onUpdateProfile={setProfile} />}
      </div>
    </div>
  );
}
