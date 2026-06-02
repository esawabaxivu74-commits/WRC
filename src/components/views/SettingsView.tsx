import React, { useState } from 'react';
import { ArrowLeft, Save, User } from 'lucide-react';
import { ViewState, UserProfile } from '../../types';

interface Props {
  onNavigate: (v: ViewState) => void;
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
}

export function SettingsView({ onNavigate, profile, onUpdateProfile }: Props) {
  const [formData, setFormData] = useState(profile);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    onUpdateProfile(formData);
    onNavigate('plan');
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen pb-10">
      <header className="sticky top-0 right-0 w-full z-30 flex justify-between items-center px-6 py-3 glass shadow-sm border-b border-outline-variant/10 md:hidden">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('portal')} className="text-on-surface-variant hover:text-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display text-xl font-bold text-primary">设置</span>
        </div>
      </header>

      <div className="flex-1 p-6 md:p-8 max-w-3xl mx-auto w-full space-y-8">
         <div className="flex items-center gap-3 mb-6">
            <button onClick={() => onNavigate('portal')} className="hidden md:flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors text-sm font-medium">
              <ArrowLeft className="w-4 h-4" /> 返回主页
            </button>
         </div>

         <div className="mb-8">
           <h2 className="text-3xl font-semibold text-on-surface tracking-tight mb-2">个人资料设置</h2>
           <p className="text-on-surface-variant font-medium">更新您的基本信息，这些信息将同步至康复计划中。</p>
         </div>

         <div className="glass p-8 rounded-2xl shadow-sm relative overflow-hidden">
            <div className="space-y-5">
               <div>
                 <label className="block text-sm font-medium text-on-surface-variant mb-1.5">用户名</label>
                 <input name="name" value={formData.name} onChange={handleChange} className="w-full glass bg-transparent border border-outline-variant/50 rounded-xl px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
               </div>
               <div>
                 <label className="block text-sm font-medium text-on-surface-variant mb-1.5">家人姓名</label>
                 <input name="familyName" value={formData.familyName} onChange={handleChange} className="w-full glass bg-transparent border border-outline-variant/50 rounded-xl px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
               </div>
               <div>
                 <label className="block text-sm font-medium text-on-surface-variant mb-1.5">身份证号</label>
                 <input name="idNumber" value={formData.idNumber} onChange={handleChange} className="w-full glass bg-transparent border border-outline-variant/50 rounded-xl px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
               </div>
               <div>
                 <label className="block text-sm font-medium text-on-surface-variant mb-1.5">性别</label>
                 <select name="gender" value={formData.gender} onChange={handleChange} className="w-full glass bg-transparent border border-outline-variant/50 rounded-xl px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all [&>option]:bg-slate-900">
                    <option value="男">男</option>
                    <option value="女">女</option>
                    <option value="其他">其他</option>
                 </select>
               </div>
               <div>
                 <label className="block text-sm font-medium text-on-surface-variant mb-1.5">年龄</label>
                 <input name="age" value={formData.age} onChange={handleChange} className="w-full glass bg-transparent border border-outline-variant/50 rounded-xl px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
               </div>
               <div>
                 <label className="block text-sm font-medium text-on-surface-variant mb-1.5">AstrBot API 地址</label>
                 <input name="astrbotApiUrl" value={formData.astrbotApiUrl || ''} onChange={handleChange} placeholder="https://your-astrbot-api.com/v1/chat/completions" className="w-full glass bg-transparent border border-outline-variant/50 rounded-xl px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
                 <p className="mt-1 text-[10px] text-on-surface-variant">通常为 OpenAI 兼容的接口地址</p>
               </div>
               <div>
                 <label className="block text-sm font-medium text-on-surface-variant mb-1.5">AstrBot API Key</label>
                 <input name="astrbotApiKey" type="password" value={formData.astrbotApiKey || ''} onChange={handleChange} placeholder="sk-..." className="w-full glass bg-transparent border border-outline-variant/50 rounded-xl px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
               </div>
               <div>
                 <label className="block text-sm font-medium text-on-surface-variant mb-1.5">AstrBot 默认模型 (Model)</label>
                 <input name="astrbotModel" value={formData.astrbotModel || ''} onChange={handleChange} placeholder="gpt-3.5-turbo 等" className="w-full glass bg-transparent border border-outline-variant/50 rounded-xl px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
               </div>
               <div>
                 <label className="block text-sm font-medium text-on-surface-variant mb-1.5">或：直接嵌入网页地址 (iframe)</label>
                 <input name="chatServerUrl" value={formData.chatServerUrl || ''} onChange={handleChange} placeholder="https://your-chat-web-ui.com" className="w-full glass bg-transparent border border-outline-variant/50 rounded-xl px-4 py-2.5 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
               </div>
            </div>

            <div className="mt-8 pt-6 border-t border-outline-variant/20 flex justify-end">
               <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 text-on-primary rounded-xl font-medium transition-colors shadow-sm cursor-pointer border border-transparent">
                  <Save className="w-4 h-4" /> 保存并同步
               </button>
            </div>
         </div>
      </div>
    </div>
  );
}
