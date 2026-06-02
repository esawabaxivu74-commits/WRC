import React, { useState } from 'react';
import { ExternalLink, CheckCircle, Cross, Dumbbell, Waves, Brain, Clock, Trophy, ArrowLeft, Pencil, Plus } from 'lucide-react';
import { ViewState, UserProfile, PlanTask } from '../../types';

interface Props {
  onNavigate: (v: ViewState) => void;
  profile: UserProfile;
  tasks: PlanTask[];
  onUpdateTasks: (tasks: PlanTask[]) => void;
}

export function PlanView({ onNavigate, profile, tasks, onUpdateTasks }: Props) {
  const updateTask = (updatedTask: PlanTask) => {
    onUpdateTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen pb-10 p-6 md:p-10 max-w-7xl mx-auto w-full">
      <header className="flex justify-between items-end mb-10 w-full">
        <div>
          <button onClick={() => onNavigate('portal')} className="md:hidden flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors text-sm font-medium mb-4">
            <ArrowLeft className="w-4 h-4" /> 返回主页
          </button>
          <h2 className="text-4xl md:text-5xl font-bold font-display text-primary tracking-tight">康复计划详情</h2>
          <p className="text-on-surface-variant text-lg mt-2 font-medium">定制化康复路径：为持续进步而设计</p>
        </div>
        <button className="px-5 py-2.5 rounded-xl border-2 border-outline-variant/30 text-primary font-semibold hover:bg-surface-container-high transition-all lg:flex hidden items-center gap-2 cursor-pointer">
          导出计划 <ExternalLink className="w-4 h-4" />
        </button>
      </header>

      <div className="w-full">
        <section className="flex flex-col gap-6">
          <div className="glass p-6 rounded-2xl shadow-sm flex-1">
             <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
                <div className="flex items-center gap-3">
                   <div className="bg-tertiary-container/10 p-1.5 rounded-full"><CheckCircle className="text-tertiary w-6 h-6" /></div>
                   <h3 className="text-xl font-semibold text-on-surface">今日康复计划</h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-outline hidden sm:block">2023年10月24日</span>
                  <button 
                    onClick={() => onUpdateTasks([...tasks, { id: Date.now().toString(), title: '新康复项目', method: '物理治疗', time: '12:00', duration: '10分钟', progress: 0, completed: false }])}
                    className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-sm font-semibold hover:bg-primary/20 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    添加计划
                  </button>
                </div>
             </div>

             <div className="space-y-4">
               {tasks.map(task => (
                 <TaskItem key={task.id} task={task} onUpdate={updateTask} />
               ))}
             </div>
          </div>
        </section>
      </div>
    </div>
  );
}

interface TaskItemProps {
  task: PlanTask;
  onUpdate: (task: PlanTask) => void;
  key?: string | number;
}

function TaskItem({ task, onUpdate }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(task);

  if (isEditing) {
    return (
      <div className="flex flex-col gap-4 p-4 md:p-5 border border-primary/40 rounded-2xl glass transition-all bg-primary-container/10">
        <div className="flex flex-col gap-3">
          <input 
            className="bg-surface-container-high/50 border border-outline-variant/30 px-3 py-2 rounded-xl text-sm text-on-surface w-full focus:outline-none focus:ring-1 focus:ring-primary transition-all" 
            value={editForm.title} 
            onChange={e => setEditForm({...editForm, title: e.target.value})} 
            placeholder="康复项目名称" 
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
               <label className="text-xs text-on-surface-variant font-medium mb-1.5 block">康复方式</label>
               <input 
                 className="bg-surface-container-high/50 border border-outline-variant/30 px-3 py-2 rounded-xl text-sm text-on-surface w-full focus:outline-none focus:ring-1 focus:ring-primary transition-all" 
                 value={editForm.method} 
                 onChange={e => setEditForm({...editForm, method: e.target.value})} 
                 placeholder="例如: 物理治疗" 
               />
            </div>
            <div>
               <label className="text-xs text-on-surface-variant font-medium mb-1.5 block">康复时间</label>
               <input 
                 type="time" 
                 className="bg-surface-container-high/50 border border-outline-variant/30 px-3 py-2 rounded-xl text-sm text-on-surface w-full focus:outline-none focus:ring-1 focus:ring-primary transition-all [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" 
                 value={editForm.time} 
                 onChange={e => setEditForm({...editForm, time: e.target.value})} 
               />
            </div>
            <div>
               <label className="text-xs text-on-surface-variant font-medium mb-1.5 block">持续时长</label>
               <input 
                 className="bg-surface-container-high/50 border border-outline-variant/30 px-3 py-2 rounded-xl text-sm text-on-surface w-full focus:outline-none focus:ring-1 focus:ring-primary transition-all" 
                 value={editForm.duration} 
                 onChange={e => setEditForm({...editForm, duration: e.target.value})} 
                 placeholder="例如: 15分钟" 
               />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-2">
            <button className="px-4 py-2 rounded-xl text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer" onClick={() => setIsEditing(false)}>取消</button>
            <button className="px-5 py-2 rounded-xl text-xs font-semibold bg-primary text-on-primary transition-colors hover:bg-primary/90 shadow-sm cursor-pointer" onClick={() => { onUpdate(editForm); setIsEditing(false); }}>保存修改</button>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-4 md:p-5 border border-outline-variant/30 rounded-2xl hover:border-primary/40 glass hover:bg-primary-container/10 transition-all cursor-pointer">
       <div className={`w-14 h-14 shrink-0 rounded-full border-4 flex items-center justify-center glass shadow-sm transition-colors ${task.completed ? 'border-primary border-r-transparent' : 'border-outline-variant/30'}`}>
       </div>
       <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-lg font-semibold text-on-surface tracking-tight group-hover:text-primary transition-colors">{task.title}</h4>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-surface-container-highest/50 text-on-surface-variant border border-outline-variant/20">{task.method}</span>
          </div>
          <p className="text-sm text-outline font-medium">持续时间: {task.duration}</p>
       </div>
       <div className={`flex items-center gap-4 shrink-0 font-semibold ${task.completed ? 'text-primary' : 'text-on-surface-variant'}`}>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span className="text-sm">{task.time}</span>
          </div>
          <button 
            className="w-8 h-8 flex items-center justify-center rounded-full glass hover:bg-primary/20 text-outline hover:text-primary opacity-0 group-hover:opacity-100 transition-all cursor-pointer shadow-sm"
            onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
            title="编辑"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
       </div>
    </div>
  )
}
