import React, { useState, useEffect } from 'react';
import { ArrowLeft, Activity, Heart, Thermometer, Droplet, Wind, RefreshCw, Check, AlertCircle, Brain, BookOpen } from 'lucide-react';
import { ViewState } from '../../types';

interface Props {
  onNavigate: (v: ViewState) => void;
}

export function VitalsView({ onNavigate }: Props) {
  // Mock live/historic states
  const [hr, setHr] = useState<number>(72);
  const [spo2, setSpo2] = useState<number>(98);
  const [temp, setTemp] = useState<number>(36.6);
  const [bpSystolic, setBpSystolic] = useState<number>(118);
  const [bpDiastolic, setBpDiastolic] = useState<number>(76);
  const [hrv, setHrv] = useState<number>(45);
  const [mood, setMood] = useState<string>("正常 (Normal)");

  // Measurement State
  const [isMeasuring, setIsMeasuring] = useState<boolean>(false);
  const [measureProgress, setMeasureProgress] = useState<number>(0);
  const [showSyncSuccess, setShowSyncSuccess] = useState<boolean>(false);

  // Trigger simulated non-camera measurement
  const handleStartSimulatedMeasure = () => {
    setIsMeasuring(true);
    setMeasureProgress(0);
    setShowSyncSuccess(false);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isMeasuring) {
      interval = setInterval(() => {
        setMeasureProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval!);
            setIsMeasuring(false);
            
            // Randomize slightly within healthy ranges
            const newHr = Math.round(68 + Math.random() * 12);
            const newSpo2 = Math.round(97 + Math.random()* 3);
            const newTemp = Number((36.4 + Math.random() * 0.4).toFixed(1));
            const newHrv = Math.round(35 + Math.random() * 25);
            const newSbp = Math.round(115 + Math.random() * 10);
            const newDbp = Math.round(72 + Math.random() * 8);

            let newMood = "正常 (Normal)";
            if (newHrv > 50) newMood = "放松愉快 (Relaxed)";
            else if (newHrv < 25) newMood = "轻微焦虑 (Anxious)";

            setHr(newHr);
            setSpo2(Math.min(100, newSpo2));
            setTemp(newTemp);
            setHrv(newHrv);
            setBpSystolic(newSbp);
            setBpDiastolic(newDbp);
            setMood(newMood);
            setShowSyncSuccess(true);
            
            return 100;
          }
          return prev + 10;
        });
      }, 300);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isMeasuring]);

  return (
    <div className="flex-1 flex flex-col min-h-screen pb-10">
      {/* Mobile Header */}
      <header className="sticky top-0 right-0 w-full z-30 flex justify-between items-center px-6 py-3 glass shadow-sm border-b border-outline-variant/10 md:hidden">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('portal')} className="text-on-surface-variant hover:text-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display text-xl font-bold text-primary">VitalFlow</span>
        </div>
      </header>

      <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
        
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold text-on-surface tracking-tight">生理体征大盘</h2>
            <p className="text-on-surface-variant mt-1 text-sm font-medium">
              查看每日自主录入及穿戴式物联设备接入的康复生理指标
            </p>
          </div>
          <button 
            disabled={isMeasuring}
            onClick={handleStartSimulatedMeasure}
            className={`self-start sm:self-auto px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 active:scale-95 ${
              isMeasuring 
                ? 'bg-primary/20 text-primary cursor-not-allowed'
                : 'bg-primary text-on-primary hover:bg-primary/95'
            }`}
          >
            {isMeasuring ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                正在智能测定 ({measureProgress}%)
              </>
            ) : (
              <>
                <Activity className="w-3.5 h-3.5" />
                模拟一键快速同步
              </>
            )}
          </button>
        </div>

        {/* Sync Status Banner */}
        {showSyncSuccess && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-500 rounded-2xl px-5 py-4 flex items-center gap-3 text-sm font-medium">
            <Check className="w-5 h-5 flex-shrink-0" />
            <span>智能生理穿戴设备采集同步成功！数据已更新为最新采样时刻状态。</span>
          </div>
        )}

        {/* Dashboard Vitals Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <VitalCard 
            icon={<Heart className="w-6 h-6 text-error animate-pulse" />}
            title="静息心率"
            value={hr.toString()}
            unit="BPM"
            trend={hr > 75 ? "偏快" : "平稳正常"}
            trendType={hr > 78 ? "negative" : "positive"}
            subtitle="健康区间: 60-90 BPM"
            chartData={[68, 70, 72, 71, 69, 72, hr]}
          />
          <VitalCard 
            icon={<Droplet className="w-6 h-6 text-primary" />}
            title="血氧饱和度"
            value={`${spo2}%`}
            unit="SpO2"
            trend={spo2 >= 95 ? "充沛安全" : "偏低"}
            trendType={spo2 >= 95 ? "positive" : "negative"}
            subtitle="正常区间: 95% - 100%"
            chartData={[98, 97, 98, 98, 98, 97, spo2]}
          />
          <VitalCard 
            icon={<Thermometer className="w-6 h-6 text-secondary" />}
            title="体表温度"
            value={temp.toString()}
            unit="°C"
            trend="正常"
            trendType="positive"
            subtitle="正常区间: 36.1 - 37.2°C"
            chartData={[36.5, 36.6, 36.6, 36.7, 36.5, 36.6, temp]}
          />
          <VitalCard 
            icon={<Wind className="w-6 h-6 text-tertiary" />}
            title="均值动脉收缩压等"
            value={`${bpSystolic}/${bpDiastolic}`}
            unit="mmHg"
            trend={bpSystolic > 130 ? "偏高" : "正常"}
            trendType={bpSystolic > 130 ? "negative" : "positive"}
            subtitle="目标血压: <120/80 mmHg"
            chartData={[116, 118, 120, bpSystolic - 2, 117, 119, bpSystolic]}
          />
        </div>

        {/* Info Grid & Smart Guides */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Autonomic Stress Monitor (HRV) */}
          <div className="lg:col-span-2 glass p-6 rounded-2xl border border-outline-variant/30 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Brain className="w-5.5 h-5.5 text-primary" />
                <div>
                  <h3 className="font-semibold text-on-surface">精神压力与神经变动性 (HRV)</h3>
                  <p className="text-xs text-on-surface-variant font-medium">自律神经系统平衡度和压力的综合检测读数</p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-primary/10 text-primary">
                SDNN: {hrv} ms
              </span>
            </div>

            <div className="p-4 rounded-xl bg-surface-container/30 border border-outline-variant/10 space-y-4">
              <div className="flex justify-between text-xs font-semibold text-on-surface-variant font-mono">
                <span>当前自律情感状态：<strong className="text-primary font-sans">{mood}</strong></span>
                <span>测量基线正常率: 94%</span>
              </div>
              <div className="h-2 rounded-full bg-surface-container-high/60 overflow-hidden">
                <div 
                  className="bg-primary h-full transition-all duration-500 rounded-full" 
                  style={{ width: `${Math.min(100, Math.max(10, (hrv / 80) * 100))}%` }}
                ></div>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                HRV (SDNN) 精准描记了两次连续心跳时间间隔的变异。对于45岁的正常恢复期的个人，HRV
                在 30-60 ms 为稳态。较高值通常指示副交感神经活性优良，代表处于放松与平稳情绪下。
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-on-surface flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-secondary" />
                运动康复心率区间指引 (Target Training Zone)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/15">
                  <div className="text-xs font-bold text-outline">热身心率区间</div>
                  <div className="text-base font-semibold mt-0.5 text-on-surface">85 - 102 <span className="text-xs text-on-surface-variant font-normal">BPM</span></div>
                  <p className="text-[10px] text-on-surface-variant mt-1">舒缓慢走、关节预热。舒张阻力训练。</p>
                </div>
                <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/15">
                  <div className="text-xs font-bold text-outline">有氧燃脂心率</div>
                  <div className="text-base font-semibold mt-0.5 text-on-surface">103 - 120 <span className="text-xs text-on-surface-variant font-normal">BPM</span></div>
                  <p className="text-[10px] text-on-surface-variant mt-1">平衡恢复性走跑。提升心肺代偿功能。</p>
                </div>
                <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/15">
                  <div className="text-xs font-bold text-outline">警戒高限心率</div>
                  <div className="text-base font-semibold mt-0.5 text-error">135 <span className="text-xs text-on-surface-variant font-normal">BPM</span></div>
                  <p className="text-[10px] text-on-surface-variant mt-1">康复期间严禁长时间高于此临界值，防骤性痉挛。</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Doctor Recommendations */}
          <div className="glass p-6 rounded-2xl border border-outline-variant/30 flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-on-surface mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-secondary" />
                医疗康复温馨警示
              </h3>
              <div className="space-y-3.5 text-xs text-on-surface-variant font-medium leading-relaxed">
                <p>
                  1. 若静息心率持续<strong>小于 55 BPM</strong> 或在未剧烈运动状态下<strong>高过 95 BPM</strong>，请停用负荷拉伸活动，并进行自主深呼吸冥想。
                </p>
                <p>
                  2. 血压检测数值收缩压若<strong>大于 135 mmHg</strong>，或舒张压<strong>大于 85 mmHg</strong>，请暂缓平衡站立障碍性抗阻锻炼。
                </p>
                <p>
                  3. 康复锻炼请尽量通过多功能穿戴设备辅助心率实时监测。请保证日常水分按标摄入。
                </p>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-outline-variant/20">
              <button 
                onClick={() => onNavigate('chat')}
                className="w-full py-2.5 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary transition-colors text-xs font-semibold flex items-center justify-center gap-1.5 border border-primary/15"
              >
                点此咨询健康助手“小微”
              </button>
            </div>
          </div>

        </div>

        {/* History Table records */}
        <div className="glass p-6 rounded-2xl shadow-sm border border-outline-variant/30">
          <h3 className="text-lg font-semibold text-on-surface mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            历史生理指标存档 (History Log)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/30 text-xs text-outline font-semibold select-none bg-surface-container/20">
                  <th className="py-3 px-4 rounded-l-xl">检测导入时间</th>
                  <th className="py-3 px-4">平均心率 (HR)</th>
                  <th className="py-3 px-4">外周估计血压 (BP)</th>
                  <th className="py-3 px-4">血氧浓度 (SpO2)</th>
                  <th className="py-3 px-4">变异变动性 (HRV)</th>
                  <th className="py-3 px-4 rounded-r-xl">导入渠道</th>
                </tr>
              </thead>
              <tbody className="text-xs font-medium text-on-surface-variant divide-y divide-outline-variant/10">
                <tr className="hover:bg-surface-container/10 transition-colors">
                  <td className="py-3.5 px-4 text-on-surface font-semibold">2026-06-01 10:24</td>
                  <td className="py-3.5 px-4 font-mono">71 BPM</td>
                  <td className="py-3.5 px-4 font-mono">118/77 mmHg</td>
                  <td className="py-3.5 px-4 font-mono">98%</td>
                  <td className="py-3.5 px-4 font-mono">48 ms</td>
                  <td className="py-3.5 px-4 text-primary">穿戴物联同步</td>
                </tr>
                <tr className="hover:bg-surface-container/10 transition-colors">
                  <td className="py-3.5 px-4 text-on-surface font-semibold">2026-05-30 16:10</td>
                  <td className="py-3.5 px-4 font-mono">75 BPM</td>
                  <td className="py-3.5 px-4 font-mono">122/80 mmHg</td>
                  <td className="py-3.5 px-4 font-mono">98%</td>
                  <td className="py-3.5 px-4 font-mono">38 ms</td>
                  <td className="py-3.5 px-4 text-on-surface-variant/70">自主手动录入</td>
                </tr>
                <tr className="hover:bg-surface-container/10 transition-colors">
                  <td className="py-3.5 px-4 text-on-surface font-semibold">2026-05-28 09:12</td>
                  <td className="py-3.5 px-4 font-mono">68 BPM</td>
                  <td className="py-3.5 px-4 font-mono">115/75 mmHg</td>
                  <td className="py-3.5 px-4 font-mono">99%</td>
                  <td className="py-3.5 px-4 font-mono">57 ms</td>
                  <td className="py-3.5 px-4 text-primary">穿戴物联同步</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

function VitalCard({ icon, title, value, unit, trend, trendType, subtitle, chartData }: any) {
  return (
    <div className="glass-card p-6 rounded-2xl shadow-sm hover:-translate-y-1 transition-all duration-300">
       <div className="flex justify-between items-start mb-4">
         <div className="p-3 glass rounded-xl">
           {icon}
         </div>
         <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
           trendType === 'positive' 
             ? 'bg-green-500/10 text-green-500' 
             : trendType === 'negative'
             ? 'bg-error/10 text-error'
             : 'bg-surface-container-high text-on-surface-variant'
         }`}>
           {trend}
         </span>
       </div>
       <h4 className="text-on-surface-variant font-medium text-sm">{title}</h4>
       <div className="flex items-baseline gap-1 mt-1 mb-2">
         <span className="text-4xl font-bold font-display tracking-tight text-on-surface">{value}</span>
         {unit && <span className="text-xs font-semibold text-on-surface-variant opacity-70 ml-0.5">{unit}</span>}
       </div>
       <div className="text-[10px] text-outline font-semibold select-none mb-4">{subtitle}</div>
       
       <div className="flex items-end gap-1 h-8 w-full mt-auto">
          {chartData.map((d: number, i: number) => {
             const min = Math.min(...chartData);
             const max = Math.max(...chartData);
             const range = max - min;
             const h = range === 0 ? 50 : ((d - min) / range) * 100;
             return (
                <div key={i} className="flex-1 bg-primary/20 rounded-t-xs hover:bg-primary/50 transition-colors" style={{ height: `${Math.max(15, h)}%` }}></div>
             )
          })}
       </div>
    </div>
  )
}
