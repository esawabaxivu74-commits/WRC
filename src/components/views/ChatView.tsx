import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  Send, 
  User, 
  Bot, 
  Loader2, 
  Sparkles, 
  Mic, 
  PlusCircle, 
  MessageSquare, 
  Globe, 
  RefreshCw, 
  ExternalLink,
  Save,
  Check,
  AlertCircle,
  Lock,
  Key
} from 'lucide-react';
import { ViewState, UserProfile } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Props {
  onNavigate: (v: ViewState) => void;
  astrbotApiUrl?: string;
  astrbotApiKey?: string;
  chatServerUrl?: string;
  profile?: UserProfile;
  onUpdateProfile?: (p: UserProfile) => void;
}

export function ChatView({ 
  onNavigate, 
  astrbotApiUrl, 
  astrbotApiKey, 
  chatServerUrl, 
  profile, 
  onUpdateProfile 
}: Props) {
  // Tabs: 'ai' (internal chat) or 'external' (custom url frame/redirect)
  const [activeTab, setActiveTab] = useState<'ai' | 'external'>('ai');
  
  // States for internal Chat mode
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '你好！我是您的情感康复助手**小微**。今天感觉怎么样？\n\n如果您已部署了专属的 **AstrBot** 机器人，请点击上方的【连接状态】进行配置，我将通过您的专属模型为您提供更个性化的支持。',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Emotional State Emulation
  const [mood, setMood] = useState<'calm' | 'happy' | 'thinking' | 'waiting'>('calm');
  const [relationshipScore, setRelationshipScore] = useState(85);

  // States for external Web integration mode
  const [urlInput, setUrlInput] = useState(chatServerUrl || '');
  const [iframeUrl, setIframeUrl] = useState<string | null>(chatServerUrl || null);
  const [isUrlSaved, setIsUrlSaved] = useState(false);

  // Local API States for immediate entry and testing directly on this page
  const [localApiUrl, setLocalApiUrl] = useState(astrbotApiUrl || '');
  const [localApiKey, setLocalApiKey] = useState(astrbotApiKey || '');
  const [localApiModel, setLocalApiModel] = useState(profile?.astrbotModel || 'gpt-3.5-turbo');
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [isApiSaved, setIsApiSaved] = useState(false);

  // AstrBot Panel login helper states
  const [authMethod, setAuthMethod] = useState<'key' | 'pwd'>('key'); // 'key' = static API token, 'pwd' = panel account password
  const [panelUsername, setPanelUsername] = useState('Starry');
  const [panelPassword, setPanelPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState<string | null>(null);

  const handleAutoLogin = async () => {
    if (!localApiUrl) {
      setLoginError('请先输入【连接地址 (IP/域名端口)】。');
      return;
    }
    if (!panelPassword) {
      setLoginError('请输入控制台密码。');
      return;
    }

    setIsLoggingIn(true);
    setLoginError(null);
    setLoginSuccess(null);

    try {
      const response = await fetch('/api/login-astrbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          apiUrl: localApiUrl.trim(),
          username: panelUsername.trim(),
          password: panelPassword
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || `认证请求失败，状态码: ${response.status}`);
      }

      if (data.success && data.token) {
        setLocalApiKey(data.token);
        setLoginSuccess(`获取成功！已为您自动装填 Token。`);
        
        // Auto-save the config with the retrieved token
        if (onUpdateProfile && profile) {
          onUpdateProfile({
            ...profile,
            astrbotApiUrl: localApiUrl.trim(),
            astrbotApiKey: data.token.trim(),
            astrbotModel: localApiModel.trim()
          });
        }
        
        setIsApiSaved(true);
        setTimeout(() => setIsApiSaved(false), 2000);
      } else {
        throw new Error('未提取到 token。请重试。');
      }
    } catch (err: any) {
      console.error('AstrBot auto dynamic authentication error:', err);
      setLoginError(err.message || '网络连接超时');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const isLocalOrLanUrl = (url: string) => {
    const text = url.toLowerCase().trim();
    return (
      text.includes('localhost') || 
      text.includes('127.0.0.1') || 
      text.includes('192.168.') || 
      text.includes('10.') || 
      text.includes('172.') ||
      /^[0-9.]+$/.test(text.replace('http://', '').replace('https://', '').split(':')[0])
    );
  };
  
  // Decide if we should call via direct frontend or server-side proxy
  const [useDirectClientCall, setUseDirectClientCall] = useState(() => {
    const url = astrbotApiUrl || '';
    return url.includes('localhost') || url.includes('127.0.0.1') || url.includes('192.168.') || url.includes('10.') || url.includes('172.');
  });

  useEffect(() => {
    setLocalApiUrl(astrbotApiUrl || '');
    if (astrbotApiUrl) {
      setUseDirectClientCall(isLocalOrLanUrl(astrbotApiUrl));
    }
  }, [astrbotApiUrl]);

  useEffect(() => {
    setLocalApiKey(astrbotApiKey || '');
  }, [astrbotApiKey]);

  useEffect(() => {
    if (profile?.astrbotModel) {
      setLocalApiModel(profile.astrbotModel);
    }
  }, [profile?.astrbotModel]);

  useEffect(() => {
    const pendingMsg = sessionStorage.getItem('vitals_query');
    if (pendingMsg) {
      setInput(pendingMsg);
      sessionStorage.removeItem('vitals_query');
    }
  }, []);

  const handleSaveApiConfig = () => {
    if (onUpdateProfile && profile) {
      onUpdateProfile({
        ...profile,
        astrbotApiUrl: localApiUrl.trim(),
        astrbotApiKey: localApiKey.trim(),
        astrbotModel: localApiModel.trim()
      });
    }
    setIsApiSaved(true);
    setTimeout(() => setIsApiSaved(false), 2000);
  };

  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const testConnection = async () => {
    if (!localApiUrl) {
      setTestResult({ success: false, message: '请先输入 API 地址' });
      return;
    }
    
    setIsTestingConnection(true);
    setTestResult(null);

    if (useDirectClientCall) {
      console.log("Direct client call selected, testing from browser.");
      let testUrl = localApiUrl.trim();
      if (!testUrl.toLowerCase().endsWith("/chat/completions") && !testUrl.toLowerCase().endsWith("/completions")) {
        if (testUrl.endsWith("/v1")) {
          testUrl = `${testUrl}/chat/completions`;
        } else if (testUrl.endsWith("/api")) {
          testUrl = `${testUrl}/v1/chat/completions`;
        } else {
          testUrl = `${testUrl.replace(/\/$/, '')}/v1/chat/completions`;
        }
      }

      try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 4000);
        
        const response = await fetch(testUrl, {
          method: 'OPTIONS', // Cors preflight mock
          headers: {
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'content-type'
          },
          signal: controller.signal
        });
        clearTimeout(id);
        
        if (response.ok || response.status === 204 || response.status === 200 || response.status === 401 || response.status === 405) {
          setTestResult({ success: true, message: '✅ 浏览器直接握手成功！跨主机的接口连通正常。' });
        } else {
          setTestResult({ success: false, message: `❌ 浏览器直接连接发出后，收到状态码: HTTP ${response.status}。请检查路径。` });
        }
      } catch (err: any) {
        console.error('Test error:', err);
        if (err.name === 'AbortError') {
          setTestResult({ success: false, message: '❌ 直连超时。另一台机器可能没有开机、没开机器人、或者没监听 0.0.0.0 IP 端口。' });
        } else {
          setTestResult({ 
            success: false, 
            message: '❌ 浏览器直连跨域或拦截失败。提示：既然您的前端和后端都在本机上，建议【关闭浏览器直连】（取消勾选），直接享受完美无感知的本地 Node 代理转发，不要求任何安全设置！' 
          });
        }
      } finally {
        setIsTestingConnection(false);
      }
    } else {
      console.log("Backend request proxy test initiated via server.");
      try {
        const response = await fetch('/api/test-connection', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            apiUrl: localApiUrl.trim(),
            apiKey: localApiKey.trim(),
            model: localApiModel.trim()
          })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.error || `后端测试路由返回错误 (状态码: ${response.status})`);
        }

        if (data.success) {
          setTestResult({ success: true, message: `✅ 后台极速连通：${data.message}` });
        } else {
          setTestResult({ success: false, message: `❌ ${data.message}` });
        }
      } catch (err: any) {
        console.error('Test err:', err);
        setTestResult({ success: false, message: `❌ 后端诊断遇到意外错误: ${err.message}` });
      } finally {
        setIsTestingConnection(false);
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'ai') {
      scrollToBottom();
    }
  }, [messages, isLoading, activeTab]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setMood('thinking');

    try {
      let replyText = "";

      // direct frontend fetch option
      if (useDirectClientCall && localApiUrl.trim()) {
        let directUrl = localApiUrl.trim();
        
        // 自动将基本地址(如 http://192.168.1.100:9527)补全为标准的 OpenAI对话补全路径 
        if (!directUrl.toLowerCase().endsWith("/chat/completions") && !directUrl.toLowerCase().endsWith("/completions")) {
          if (directUrl.endsWith("/v1")) {
            directUrl = `${directUrl}/chat/completions`;
          } else if (directUrl.endsWith("/api")) {
            directUrl = `${directUrl}/v1/chat/completions`;
          } else {
            directUrl = `${directUrl.replace(/\/$/, '')}/v1/chat/completions`;
          }
        }

        console.log("Direct browser fetch calling patched URL:", directUrl, "with model:", localApiModel);
        const response = await fetch(directUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localApiKey.trim()}`
          },
          body: JSON.stringify({
            model: localApiModel.trim(),
            messages: [
              { role: "system", content: "你是一个专业的运动康复助手，名叫'您的小微'。你擅长提供情感支持、康复建议和日常鼓励。你的语气应该是温柔、专业且富有同理心的。" },
              ...messages.map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content })),
              { role: "user", content: userMessage.content }
            ]
          })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          const detail = data?.error?.message || data?.message || JSON.stringify(data);
          throw new Error(`直连请求失败 (${response.status}): ${detail}`);
        }

        replyText = data.choices?.[0]?.message?.content || data.text || "已收到回复，但未能解析出 choices[0].message.content 属性，请检查机器人返回结构。";
      } else {
        // server-side proxy fetch option
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: userMessage.content,
            history: messages.map(m => ({ role: m.role, text: m.content })),
            apiUrl: localApiUrl.trim(),
            apiKey: localApiKey.trim(),
            model: localApiModel.trim()
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.error || `服务器代理请求失败 (状态码: ${response.status})`);
        }

        replyText = data.text || '没能听清，请再说一遍好吗？';
      }
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: replyText,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      setMood('happy');
    } catch (error: any) {
      setMood('calm');
      console.error('Chat error detail:', error);
      
      let errorHint = error.message || '网络连接异常';
      
      // Provide actionable feedback for browser security blocks
      if (error.name === 'TypeError' || error.message.includes('Failed to fetch')) {
        errorHint = '浏览器安全拦截 (已阻止混合内容)。\n\n这通常是因为本 HTTPS 网站无法连接到另一台电脑的 HTTP 地址。请点击下方“配置自定义 API”，按照【2步终极指南】更改浏览器设置后即可解决！';
      }

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ **通信失败**\n\n${errorHint}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Format Helper for input URL
  const getFormattedUrl = (rawUrl: string) => {
    let clean = rawUrl.trim();
    if (!clean) return '';
    if (!/^https?:\/\//i.test(clean)) {
      clean = 'https://' + clean;
    }
    return clean;
  };

  // Save changes to overall configuration
  const handleSaveAndSyncUrl = (url: string) => {
    const formatted = getFormattedUrl(url);
    if (onUpdateProfile && profile) {
      onUpdateProfile({
        ...profile,
        chatServerUrl: formatted
      });
    }
    setIsUrlSaved(true);
    setTimeout(() => setIsUrlSaved(false), 2000);
  };

  // Launch inside this view using iframe
  const handleLoadIframe = () => {
    const formatted = getFormattedUrl(urlInput);
    if (formatted) {
      setIframeUrl(formatted);
      handleSaveAndSyncUrl(urlInput);
    }
  };

  // Jump to URL in a new window/tab
  const handleJumpToNewTab = () => {
    const formatted = getFormattedUrl(urlInput);
    if (formatted) {
      handleSaveAndSyncUrl(urlInput);
      window.open(formatted, '_blank');
    }
  };

  const handleResetIframe = () => {
    setIframeUrl(null);
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-surface-container-lowest relative">
      
      {/* Header Container */}
      <header className="absolute top-0 left-0 w-full z-40 flex flex-col bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="flex justify-between items-center px-4 md:px-8 py-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onNavigate('portal')} 
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-all active:scale-95 border border-slate-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl font-black font-display text-slate-900 tracking-tight leading-none">
                情感交互中心
              </h1>
              <div className="flex items-center gap-2 mt-1.5 focus-within:">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] font-mono">
                  Syncing with Remote Robot
                </span>
                <div className="flex gap-0.5">
                   {[1,2,3].map(i => (
                     <motion.div 
                       key={i}
                       animate={{ height: [2, 6, 2] }}
                       transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                       className="w-0.5 bg-primary/40 rounded-full"
                     />
                   ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Robot Pulsing Status Card */}
            <button 
              onClick={() => setShowApiConfig(!showApiConfig)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border transition-all shadow-sm active:scale-95 ${
                localApiUrl 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                  : 'bg-amber-50 border-amber-200 text-amber-700'
              }`}
            >
              <div className="relative">
                <div className={`w-2 h-2 rounded-full ${localApiUrl ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                <div className={`absolute -inset-1 rounded-full animate-ping opacity-30 ${localApiUrl ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
              </div>
              <div className="flex flex-col items-start leading-none">
                <span className="text-[10px] font-black uppercase tracking-wider">
                  {localApiUrl ? '远程机器人已就绪' : '等待机器人连接'}
                </span>
                <span className="text-[9px] opacity-70 font-bold mt-0.5">
                  {showApiConfig ? '点击隐藏面板' : '点击配置远程模型'}
                </span>
              </div>
              <RefreshCw className={`w-3.5 h-3.5 ml-1 transition-transform duration-500 ${showApiConfig ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Tab System Integrated into Header */}
        <div className="flex px-4 md:px-8 pb-1 gap-6">
          <button
            onClick={() => setActiveTab('ai')}
            className={`relative pb-3 text-xs font-bold transition-all tracking-wide ${
              activeTab === 'ai' ? 'text-primary' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <div className="flex items-center gap-1.5">
               <Sparkles className="w-3.5 h-3.5" />
               情感对话
            </div>
            {activeTab === 'ai' && (
              <motion.div layoutId="header-tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('external')}
            className={`relative pb-3 text-xs font-bold transition-all tracking-wide ${
              activeTab === 'external' ? 'text-primary' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
             <div className="flex items-center gap-1.5">
               <Globe className="w-3.5 h-3.5" />
               外部控制台
            </div>
            {activeTab === 'external' && (
              <motion.div layoutId="header-tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-full" />
            )}
          </button>
        </div>
      </header>

      {/* Relationship Bar - Personality specific */}
      <div className="absolute top-[108px] left-0 w-full z-30 px-8 py-2 flex items-center justify-between pointer-events-none">
         <div className="flex items-center gap-3 bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-100 shadow-sm pointer-events-auto">
            <div className="flex -space-x-1.5">
               <div className="w-6 h-6 rounded-full bg-primary border-2 border-white flex items-center justify-center text-[10px] text-white font-bold">小</div>
               <div className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[10px] text-slate-500"><User className="w-3 h-3" /></div>
            </div>
            <div className="h-4 w-px bg-slate-200"></div>
            <div className="flex flex-col">
               <span className="text-[9px] font-black uppercase text-slate-400 leading-none">交互互信度</span>
               <div className="flex items-center gap-2 mt-1">
                  <div className="w-24 h-1 bg-slate-100 rounded-full overflow-hidden">
                     <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${relationshipScore}%` }}
                        className="h-full bg-primary"
                     />
                  </div>
                  <span className="text-[10px] font-mono text-primary font-bold">{relationshipScore}%</span>
               </div>
            </div>
         </div>

         <div className="bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-100 shadow-sm pointer-events-auto flex items-center gap-3">
             <div className="flex flex-col items-end">
                <span className="text-[9px] font-black uppercase text-slate-400 leading-none">情感波动</span>
                <span className="text-[10px] font-bold text-slate-700 mt-1 uppercase tracking-tighter">
                   {mood === 'calm' && '平静待机'}
                   {mood === 'happy' && '积极互动'}
                   {mood === 'thinking' && '深度拟合中'}
                   {mood === 'waiting' && '等待输入'}
                </span>
             </div>
             <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center">
                {mood === 'calm' && <div className="w-2 h-2 rounded-full bg-slate-400" />}
                {mood === 'happy' && <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity }} className="w-2.5 h-2.5 rounded-sm bg-primary rotate-45" />}
                {mood === 'thinking' && <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="w-3 h-3 border-2 border-t-primary border-slate-200 rounded-full" />}
             </div>
         </div>
      </div>

      {/* Main View Area */}
      <div className="flex-1 w-full h-full pt-20 overflow-hidden relative">
        
        {/* Mode A: AI Chat Dialogue */}
        {activeTab === 'ai' && (
          <div className="flex flex-col h-full overflow-hidden">
            
            {/* 后端 API 抽屉面板 */}
            <AnimatePresence>
              {showApiConfig && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-slate-50 border-b border-slate-200 overflow-hidden shrink-0 z-30"
                >
                  <div className="max-w-4xl mx-auto p-4 md:p-6 text-xs space-y-4">
                    <div className="flex items-center justify-between mb-2">
                       <h3 className="font-display font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                          <PlusCircle className="w-4 h-4 text-primary" />
                          远程 AstrBot 机器人连接配置
                       </h3>
                       <button onClick={() => setShowApiConfig(false)} className="text-slate-400 hover:text-slate-600">
                          <Check className="w-4 h-4" />
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2 space-y-1.5">
                        <label className="block text-slate-500 font-black uppercase tracking-tighter">
                           连接地址 (另一台电脑的 IP/域名)
                        </label>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={localApiUrl}
                            onChange={(e) => setLocalApiUrl(e.target.value)}
                            placeholder="例如: http://192.168.1.10:9527"
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-800 font-mono"
                          />
                          <button
                            onClick={testConnection}
                            disabled={isTestingConnection || !localApiUrl}
                            className="whitespace-nowrap px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {isTestingConnection ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
                            连接测试
                          </button>
                        </div>
                        {testResult && (
                          <motion.div 
                            initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }}
                            className={`p-2.5 rounded-xl text-[10.5px] font-bold border flex items-center gap-2 ${
                              testResult.success ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
                            }`}
                          >
                            <div className={`w-1.5 h-1.5 rounded-full ${testResult.success ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            {testResult.message}
                          </motion.div>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-slate-500 font-black uppercase tracking-tighter text-xs">
                          API Key (即 AstrBot 开放接口 Token)
                        </label>
                        <div className="relative">
                          <input 
                            type="password" 
                            value={localApiKey}
                            onChange={(e) => setLocalApiKey(e.target.value)}
                            placeholder="请输入 AstrBot 开放接口的 Token 密钥"
                            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-800 font-mono shadow-sm"
                          />
                          <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                        </div>
                        
                        <div className="pt-1 flex flex-col gap-1.5">
                          <p className="text-[10px] text-slate-400 leading-normal">
                            💡 <strong>如何获取</strong>: 登录 AstrBot 面板 ──&gt; 点击「配置」 ──&gt; 「开放接口」 ──&gt; 复制 <strong>Token</strong> 填入此处。
                          </p>
                          
                          <div className="text-[10px] text-slate-500 mt-1">
                            {authMethod === 'key' ? (
                              <button 
                                type="button" 
                                onClick={() => setAuthMethod('pwd')}
                                className="text-primary hover:underline font-bold focus:outline-none"
                              >
                                🔑 想要通过面板账号密码自动获取 Token？点击此处展开
                              </button>
                            ) : (
                              <div className="space-y-2 border border-slate-100 rounded-xl p-3 bg-slate-50 mt-1">
                                <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                                  <span className="font-bold text-slate-700 text-[10px]">一键拉取 API Token 辅助器</span>
                                  <button 
                                    type="button" 
                                    onClick={() => setAuthMethod('key')}
                                    className="text-slate-400 hover:text-slate-600 font-semibold"
                                  >
                                    收起 ✕
                                  </button>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <span className="block text-[9px] text-slate-400 font-bold mb-0.5">面板用户名</span>
                                    <input 
                                      type="text" 
                                      value={panelUsername}
                                      onChange={(e) => setPanelUsername(e.target.value)}
                                      placeholder="默认 Starry"
                                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-800 font-medium"
                                    />
                                  </div>
                                  <div>
                                    <span className="block text-[9px] text-slate-400 font-bold mb-0.5">面板登录密码</span>
                                    <input 
                                      type="password" 
                                      value={panelPassword}
                                      onChange={(e) => setPanelPassword(e.target.value)}
                                      placeholder="请输入面板登录密码"
                                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-800 font-mono"
                                    />
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={handleAutoLogin}
                                  disabled={isLoggingIn || !localApiUrl || !panelPassword}
                                  className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] rounded-lg transition-all disabled:opacity-45 flex items-center justify-center gap-1 shadow-sm"
                                >
                                  {isLoggingIn ? <Loader2 className="w-3 h-3 animate-spin" /> : <Lock className="w-3 h-3" />}
                                  {isLoggingIn ? '正在获取 Token...' : '登录并自动获取 Token'}
                                </button>
                                {loginError && <p className="text-[9px] text-rose-500 font-semibold">{loginError}</p>}
                                {loginSuccess && <p className="text-[9px] text-emerald-600 font-semibold">{loginSuccess}</p>}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Connection Mode Quick Selector */}
                    <div className="space-y-2 mt-1">
                      <label className="block text-slate-500 font-black uppercase text-[10.5px] tracking-wider">第一步：选择合适您的物理网络连接模式</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setUseDirectClientCall(false)}
                          className={`p-4 rounded-2xl border-2 text-left transition-all relative overflow-hidden flex flex-col gap-1.5 shadow-sm active:scale-[0.99] ${
                            !useDirectClientCall 
                              ? 'border-primary bg-primary/5 text-slate-900 font-semibold' 
                              : 'border-slate-200/60 bg-white hover:border-slate-300 text-slate-500 font-normal'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-bold text-[12.5px] flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${!useDirectClientCall ? 'bg-primary' : 'bg-slate-300'}`} />
                              模式一：Node.js 后端代理转发 (强烈推荐!)
                            </span>
                            {!useDirectClientCall && (
                              <span className="bg-primary text-white text-[9px] font-black uppercase px-2 py-0.5 rounded tracking-wider font-bold">
                                极力推荐
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] opacity-80 leading-relaxed font-normal text-slate-600">
                            如果您现在前端和后端都运行在此电脑（如在本地控制台跑 <code>npm run dev</code>），请选择此模式。<strong>100% 免疫任何 CORS 跨域、混合安全内容拦截</strong>！后台服务将直接由本机为您发送目标通信，无需更改任何浏览器设置。
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setUseDirectClientCall(true)}
                          className={`p-4 rounded-2xl border-2 text-left transition-all relative overflow-hidden flex flex-col gap-1.5 shadow-sm active:scale-[0.99] ${
                            useDirectClientCall 
                              ? 'border-primary bg-primary/5 text-slate-900 font-semibold' 
                              : 'border-slate-200/60 bg-white hover:border-slate-300 text-slate-500 font-normal'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-bold text-[12.5px] flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${useDirectClientCall ? 'bg-primary' : 'bg-slate-300'}`} />
                              模式二：浏览器直接连接目标端 (备用)
                            </span>
                            {useDirectClientCall && (
                              <span className="bg-amber-500 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded tracking-wider font-bold">
                                需重配沙盒
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] opacity-80 leading-relaxed font-normal text-slate-600">
                            如果您的网页目前仅在云端预览托管（如 HTTPS 网页），想要在在线界面上直接呼叫另一台电脑的局域网接口，请选择此模式。需确保对方已配置文件支持 CORS 跨域请求并放行了不安全内容。
                          </p>
                        </button>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 shadow-sm">
                       <div className="flex flex-col md:flex-row gap-6">
                          <div className="flex-1 space-y-4">
                             <AnimatePresence mode="wait">
                               {!useDirectClientCall ? (
                                 <motion.div 
                                   key="node-proxy"
                                   initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                                   className="space-y-2.5"
                                 >
                                   <div className="flex items-center gap-2 font-black uppercase tracking-wider text-emerald-700 text-[11px]">
                                     <Check className="w-4 h-4 text-emerald-600" />
                                     已启用模式一：Node.js 后端代理转发 (安全且免 CORS)
                                   </div>
                                   <p className="text-[11px] leading-relaxed text-slate-600 font-normal">
                                     <strong>✨ 为什么推荐该方案？</strong> 浏览器具有极其严厉的同源沙盒防御。由您本机运行的 Node.js 后端作为桥梁来转发 API 呼求进程，不接触浏览器客户端同源控制链条，所以可以零阻碍直接穿透访问另一台电脑！
                                   </p>
                                 </motion.div>
                               ) : (
                                 <motion.div 
                                   key="direct-browser"
                                   initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                                   className="space-y-3"
                                 >
                                   <div className="flex items-center gap-2 font-black uppercase tracking-wider text-amber-700 text-[11px]">
                                     <AlertCircle className="w-4 h-4 text-amber-600" />
                                     已启用模式二：浏览器直接连接 • 连接检查指南
                                   </div>
                                   <p className="text-[11px] leading-relaxed text-slate-600 font-normal">
                                     您必须放行浏览器的“不安全内容”，同时确保另一台运行机器的 <code>AstrBot</code> 配置文件中已开放允许跨域。
                                   </p>
                                 </motion.div>
                               )}
                             </AnimatePresence>

                             {/* Setup Completed Indicator */}
                             <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 pt-2 border-t border-slate-100">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                数据流流向：浏览器 ──&gt; {!useDirectClientCall ? 'Node.js 后端代理 (免跨域)' : '直接通信 (要求开启 CORS)'} ──&gt; {localApiUrl || '未配置 IP'}
                             </div>
                          </div>
                          <div className="w-px bg-slate-100 hidden md:block"></div>
                          <div className="flex flex-col justify-between items-end gap-4 min-w-[140px]">
                             <div className="text-right">
                                <span className="text-[9px] text-slate-400 font-black uppercase block">当前模型拟合</span>
                                <input 
                                  type="text" 
                                  value={localApiModel}
                                  onChange={(e) => setLocalApiModel(e.target.value)}
                                  className="text-right text-primary font-black text-sm bg-transparent border-none p-0 focus:ring-0 w-full"
                                />
                             </div>
                             <div className="flex flex-col gap-2 w-full">
                                <button
                                  onClick={handleSaveApiConfig}
                                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl font-bold text-xs hover:bg-primary/95 transition-all shadow-md shadow-primary/20"
                                >
                                  {isApiSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                                  {isApiSaved ? '配置已更新' : '保存并连接'}
                                </button>
                                <button
                                  onClick={() => setShowApiConfig(false)}
                                  className="w-full text-center py-2 text-[10px] text-slate-400 font-bold hover:text-slate-600 transition-colors"
                                >
                                  收起面板
                                </button>
                             </div>
                          </div>
                       </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto pb-32 px-4 md:px-6 lg:px-8 space-y-8 scrollbar-hide pt-20">
              <div className="max-w-4xl mx-auto w-full flex flex-col gap-8 pb-10">
                <AnimatePresence initial={false}>
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 20, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex gap-4 max-w-[90%] sm:max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center text-white shadow-md transition-transform hover:scale-110 ${msg.role === 'user' ? 'bg-primary' : 'bg-secondary'}`}>
                          {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                        </div>
                        <div className={`flex flex-col gap-1.5 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                          <div className={`px-5 py-4 rounded-[1.75rem] text-sm leading-relaxed shadow-sm border transition-all ${
                            msg.role === 'user' 
                              ? 'bg-primary text-on-primary border-primary rounded-tr-none' 
                              : 'bg-white text-slate-800 border-slate-100 rounded-tl-none font-medium'
                          }`}>
                            <div className="markdown-body">
                              <Markdown>{msg.content}</Markdown>
                            </div>
                          </div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mx-2">
                             {msg.role === 'user' ? '用户 (您)' : '小微 (远程助手)'} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-start"
                  >
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary shrink-0 flex items-center justify-center text-white">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="bg-white border border-outline-variant/10 px-4 py-3 rounded-3xl rounded-tl-none shadow-sm flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        <span className="text-xs text-on-surface-variant font-medium italic">小微正在思考...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Area */}
            <div className="absolute bottom-0 left-0 w-full p-6 md:p-10 pointer-events-none z-40 bg-gradient-to-t from-slate-50 via-slate-50/80 to-transparent">
              <div className="max-w-4xl mx-auto w-full pointer-events-auto">
                <div className="bg-white/80 backdrop-blur-xl rounded-full shadow-2xl shadow-primary/10 border border-slate-200 p-2 flex items-center gap-3">
                  <button className="w-12 h-12 rounded-full flex items-center justify-center text-slate-400 hover:text-primary hover:bg-primary/5 transition-all shrink-0">
                    <PlusCircle className="w-6 h-6" />
                  </button>
                  <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="输入消息，开启情感温习..." 
                    className="flex-1 bg-transparent border-none focus:ring-0 text-[15px] text-slate-800 placeholder-slate-400 font-medium h-12"
                  />
                  <div className="flex items-center gap-2 pr-1">
                    <button className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors shrink-0">
                      <Mic className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={handleSend}
                      disabled={!input.trim() || isLoading}
                      className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:shadow-none"
                    >
                      {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
                    </button>
                  </div>
                </div>
                
                <div className="flex justify-center mt-4">
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/40 backdrop-blur-sm border border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-widest shadow-sm"
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${localApiUrl ? 'bg-primary animate-pulse' : 'bg-slate-300'}`} />
                    <span>{localApiUrl ? `连接至远程模型: ${localApiModel}` : '系统默认模型模式'}</span>
                    {localApiUrl && <Check className="w-3 h-3 text-emerald-500" />}
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mode B: External Redirect / Web Jump */}
        {activeTab === 'external' && (
          <div className="w-full h-full flex flex-col overflow-hidden">
            
            {iframeUrl ? (
              /* If URL is loaded in iframe */
              <div className="flex-1 flex flex-col h-full bg-white relative">
                {/* Embedded control bar */}
                <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2 truncate text-slate-600 font-medium font-mono">
                    <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{iframeUrl}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button 
                      onClick={handleResetIframe}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-white hover:bg-slate-200 border border-slate-300 transition-colors font-medium text-slate-700"
                    >
                      <RefreshCw className="w-3 h-3" />
                      更换链接/重新配置
                    </button>
                    <a 
                      href={iframeUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-primary text-on-primary hover:bg-primary/90 transition-colors font-semibold shadow-sm"
                    >
                      <ExternalLink className="w-3 h-3" />
                      在新页签中打开
                    </a>
                  </div>
                </div>

                {/* Substantially secure full height device viewport */}
                <iframe 
                  src={iframeUrl}
                  className="w-full flex-1 border-none bg-white font-sans"
                  title="智能外部交互系统"
                  allow="microphone; camera; clipboard-read; clipboard-write; geolocation"
                />
              </div>
            ) : (
              /* URL Setup View */
              <div className="flex-1 overflow-y-auto p-6 md:p-12 flex flex-col items-center justify-center max-w-2xl mx-auto w-full text-center">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full glass p-8 md:p-10 rounded-3xl border border-outline-variant/30 shadow-lg"
                >
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                    <Globe className="w-8 h-8 text-primary" />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-on-surface mb-3 tracking-tight">
                    连接至您的外部交互系统 (AstrBot 等)
                  </h3>
                  
                  <p className="text-sm text-on-surface-variant mb-8 leading-relaxed">
                    您可以输入您的交互系统、机器人对话控制台或是任何聊天系统的网页端地址，并在本地直接跳转访问。
                  </p>

                  <div className="space-y-4 text-left mb-6">
                    <div>
                      <label className="block text-xs font-bold text-primary tracking-widest uppercase mb-2">
                        专属系统网址 URL
                      </label>
                      <div className="flex gap-2">
                        <input 
                          type="url"
                          value={urlInput}
                          onChange={(e) => setUrlInput(e.target.value)}
                          placeholder="https://your-astrbot-web-interface.com"
                          className="flex-1 bg-white border border-outline-variant/40 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                        />
                        <button
                          onClick={() => handleSaveAndSyncUrl(urlInput)}
                          className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 p-3 rounded-xl transition-all"
                          title="保存地址"
                        >
                          {isUrlSaved ? <Check className="w-5 h-5 text-emerald-600" /> : <Save className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Warning on HTTP vs HTTPS iframe constraints */}
                  <div className="flex items-start gap-2 text-left bg-amber-50 rounded-xl p-3 border border-amber-200 mb-8">
                    <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                    <p className="text-[11px] text-amber-800 leading-normal">
                      提示：由于浏览器的同源安全规则，部分网址可能无法直接嵌入显示（提示拒绝连接）。
                      若遇到此类情况，直接点击下方<strong className="font-semibold text-primary">“外部页签跳转访”</strong>即可在浏览器中完美使用！
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button 
                      onClick={handleLoadIframe}
                      disabled={!urlInput.trim()}
                      className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-6 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
                    >
                      <MessageSquare className="w-4 h-4 text-primary" />
                      在本页窗口中加载
                    </button>
                    
                    <button 
                      onClick={handleJumpToNewTab}
                      disabled={!urlInput.trim()}
                      className="bg-primary hover:bg-primary/95 text-on-primary px-6 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm relative overflow-hidden group"
                    >
                      <ExternalLink className="w-4 h-4 text-white" />
                      外部页签跳转访问
                    </button>
                  </div>
                </motion.div>
              </div>
            )
            }
          </div>
        )}
      </div>
    </div>
  );
}
