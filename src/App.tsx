import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  Phone, 
  ShieldCheck, 
  Settings, 
  History, 
  Info,
  ChevronRight,
  Flame,
  BellRing
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatTime } from './lib/utils';
import { DeviceStatus, FlowDataPoint, SensorState } from './types';

// Constants
const FLOW_THRESHOLD = 80; // RPM above which we consider it a major leak
const SUDDEN_CHANGE_THRESHOLD = 30; // Sudden jump in RPM
const MAX_HISTORY_POINTS = 30;

export default function App() {
  const [state, setState] = useState<SensorState>({
    currentFlow: 12,
    status: DeviceStatus.OK,
    isAlertActive: false,
    history: [],
  });

  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const lastFlowRef = useRef(12);

  // Simulation effect
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => {
        // Normal base flow (small fluctuations)
        let delta = (Math.random() - 0.5) * 4;
        let nextFlow = Math.max(0, prev.currentFlow + delta);

        // Random spike simulation (1 in 50 chance)
        if (Math.random() > 0.98 && !prev.isAlertActive) {
          nextFlow = 95; // Trigger alert
        }

        // Logic check
        const isSuddenChange = Math.abs(nextFlow - lastFlowRef.current) > SUDDEN_CHANGE_THRESHOLD;
        const isHighFlow = nextFlow > FLOW_THRESHOLD;
        
        let newStatus = DeviceStatus.OK;
        let triggerAlert = prev.isAlertActive;

        if (isHighFlow || isSuddenChange) {
          newStatus = DeviceStatus.CRITICAL;
          triggerAlert = true;
        } else if (nextFlow > 40) {
          newStatus = DeviceStatus.WARNING;
        }

        const newPoint: FlowDataPoint = {
          time: formatTime(new Date()),
          value: Number(nextFlow.toFixed(1)),
        };

        const newHistory = [...prev.history, newPoint].slice(-MAX_HISTORY_POINTS);
        
        lastFlowRef.current = nextFlow;
        
        return {
          ...prev,
          currentFlow: Number(nextFlow.toFixed(1)),
          status: newStatus,
          isAlertActive: triggerAlert,
          history: newHistory,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleResetAlert = () => {
    setState(prev => ({ ...prev, isAlertActive: false, status: DeviceStatus.OK, currentFlow: 12 }));
  };

  const handleCallEmergency = () => {
    // In a real app, this would use window.location.href = 'tel:116' or similar
    alert('Realizando llamada de emergencia a los Bomberos (116)...');
    setIsEmergencyModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0D0D12] text-slate-100 font-sans selection:bg-red-500/30">
      {/* Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{
            backgroundColor: state.isAlertActive ? "rgba(153, 27, 27, 0.4)" : "rgba(30, 58, 138, 0.2)"
          }}
          className="absolute -top-24 -left-24 w-96 h-96 blur-[120px] transition-colors duration-1000 bg-blue-900/20"
        />
      </div>

      {/* Header */}
      <header className="relative border-b border-white/5 bg-black/20 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="bg-red-600 p-2 rounded-xl">
            <Flame className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">GasSafe <span className="text-red-500 italic font-mono italic">V1</span></h1>
            <div className="flex items-center gap-2">
              <div className={cn("w-2 h-2 rounded-full animate-pulse", 
                state.status === DeviceStatus.CRITICAL ? "bg-red-500" : "bg-green-500"
              )} />
              <span className="text-[10px] uppercase tracking-widest text-white/50 font-mono">Monitoreo Sensor Hall</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/10"
          >
            <Settings className="w-5 h-5 text-white/70" />
          </button>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Status & Gauge Area */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Real-time Flow Value */}
            <motion.div 
              layout
              className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden"
            >
              <div className="absolute top-4 left-6 flex items-center gap-2">
                <Activity className="w-4 h-4 text-white/40" />
                <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono">Flujo de Gas</span>
              </div>
              
              <div className="relative mt-4">
                <span className={cn(
                  "text-8xl font-black font-mono tracking-tighter transition-colors duration-300",
                  state.currentFlow > FLOW_THRESHOLD ? "text-red-500" : "text-white"
                )}>
                  {state.currentFlow}
                </span>
                <span className="absolute -bottom-4 left-full ml-2 text-xl font-bold text-white/30 italic">RPM</span>
              </div>

              <div className="mt-8 w-full bg-white/5 rounded-full h-2 overflow-hidden">
                <motion.div 
                  className={cn("h-full transition-colors", 
                    state.currentFlow > FLOW_THRESHOLD ? "bg-red-500" : "bg-blue-500"
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (state.currentFlow / 120) * 100)}%` }}
                />
              </div>
              
              <p className="mt-4 text-[10px] text-white/30 uppercase tracking-[0.2em]">Rotación de Turbina Neodimio</p>
            </motion.div>

            {/* Device Status Card */}
            <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <ShieldCheck className="w-4 h-4 text-white/40" />
                <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono">Diagnóstico del Sistema</span>
              </div>
              
              <div className="flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-4 mb-2">
                  <div className={cn(
                    "p-3 rounded-2xl",
                    state.status === DeviceStatus.OK ? "bg-green-500/10 text-green-500" : 
                    state.status === DeviceStatus.WARNING ? "bg-yellow-500/10 text-yellow-500" : 
                    "bg-red-500/10 text-red-500"
                  )}>
                    {state.status === DeviceStatus.OK ? <ShieldCheck /> : <AlertTriangle />}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">
                      {state.status === DeviceStatus.OK ? 'Sistema Seguro' : 
                       state.status === DeviceStatus.WARNING ? 'Fuga Menor' : '¡PELIGRO: FUGA!'}
                    </h3>
                    <p className="text-sm text-white/50 leading-tight">
                      {state.status === DeviceStatus.OK ? 'Flujo de gas estable. No se detectan anomalías.' : 
                       state.status === DeviceStatus.WARNING ? 'Se detectó una variación ligera en las RPM.' : 
                       'Detección de flujo masivo. Posible ruptura o válvula abierta.'}
                    </p>
                  </div>
                </div>
              </div>

              {state.isAlertActive && (
                <button 
                  onClick={handleResetAlert}
                  className="mt-6 w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium transition-all"
                >
                  Restablecer Sensor
                </button>
              )}
            </div>
          </div>

          {/* History Chart */}
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 flex flex-col h-[350px]">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-white/40" />
                <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono">Pulso del Flujo (Sensor Hall)</span>
              </div>
              <div className="flex items-center gap-4 text-[10px] font-mono text-white/30 uppercase tracking-tighter">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  Estable
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  Alta Presión
                </div>
              </div>
            </div>
            
            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={state.history}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    stroke="#ffffff30" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    interval={Math.floor(MAX_HISTORY_POINTS / 5)}
                  />
                  <YAxis 
                    stroke="#ffffff30" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    domain={[0, 120]}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #ffffff10', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                    labelStyle={{ color: '#ffffff50', fontSize: '10px', marginBottom: '4px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke={state.isAlertActive ? "#ef4444" : "#3b82f6"} 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill={state.isAlertActive ? "url(#colorValue)" : "url(#colorBlue)"} 
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Sidebar Controls */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Emergency Button */}
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              "p-8 rounded-[3rem] flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-500",
              state.isAlertActive 
                ? "bg-red-600 shadow-[0_0_50px_rgba(220,38,38,0.4)]" 
                : "bg-zinc-900 border border-white/5 grayscale opacity-50"
            )}
            onClick={() => setIsEmergencyModalOpen(true)}
          >
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-red-600 mb-2">
              <Phone className="w-8 h-8 fill-current" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-black uppercase tracking-tighter text-white">EMERGENCIA</h2>
              <p className="text-xs text-white/80 font-medium">Llamar a Bomberos (116)</p>
            </div>
          </motion.div>

          {/* Safety Checklist */}
          <div className="bg-zinc-900/30 border border-white/5 rounded-3xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-6">
              <Info className="w-4 h-4 text-white/40" />
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono">Protocolo en caso de fuga</span>
            </div>
            
            <ul className="space-y-4">
              {[
                { title: 'Ventilar Espacios', desc: 'Abra ventanas y puertas inmediatamente si es seguro.', icon: <ChevronRight className="w-4 h-4 text-red-400" /> },
                { title: 'Evitar Chispas', desc: 'No encienda fósforos, encendedores ni luces.', icon: <ChevronRight className="w-4 h-4 text-red-400" /> },
                { title: 'Válvula de Balón', desc: 'Cierre la válvula manual del cilindro de gas.', icon: <ChevronRight className="w-4 h-4 text-red-400" /> },
              ].map((tip, i) => (
                <li key={i} className="flex gap-3 group cursor-default">
                  <div className="mt-1">{tip.icon}</div>
                  <div>
                    <h4 className="text-sm font-semibold group-hover:text-red-400 transition-colors">{tip.title}</h4>
                    <p className="text-xs text-white/40 leading-relaxed">{tip.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Technical Specs (Hardware focus) */}
          <div className="bg-black/40 border border-white/10 rounded-3xl p-6 font-mono text-[9px] text-white/40 flex flex-col gap-3">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span>DEVICE_TYPE:</span>
              <span className="text-white/60 uppercase">NEODYMIUM_FLOW_METER</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span>SENSOR_CHIP:</span>
              <span className="text-white/60">HALL_EFFECT_AS5600</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span>LATENCY:</span>
              <span className="text-green-500">14ms</span>
            </div>
            <div className="flex justify-between items-center">
              <span>FIRMWARE:</span>
              <span className="text-white/60 italic">v2.4.1-STABLE</span>
            </div>
          </div>

        </aside>
      </main>

      {/* Emergency Modal Overlay */}
      <AnimatePresence>
        {isEmergencyModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-zinc-900 border border-white/10 rounded-[40px] p-10 max-w-md w-full text-center relative overflow-hidden"
            >
              {/* Top Warning Strip */}
              <div className="absolute top-0 inset-x-0 h-1.5 bg-red-600 animate-pulse" />
              
              <div className="w-24 h-24 rounded-full bg-red-600/20 text-red-600 flex items-center justify-center mx-auto mb-8 animate-bounce">
                <Phone className="w-10 h-10 fill-current" />
              </div>

              <h2 className="text-3xl font-black mb-4 tracking-tighter">¿LLAMAR A LOS BOMBEROS?</h2>
              <p className="text-white/60 mb-10 leading-relaxed text-sm">
                Se realizará una llamada directa al 116 para reportar la fuga de gas detectada por su equipo GasSafe.
              </p>

              <div className="flex flex-col gap-4">
                <button 
                  onClick={handleCallEmergency}
                  className="w-full py-6 bg-red-600 hover:bg-red-500 text-white rounded-3xl font-black text-lg transition-all flex items-center justify-center gap-3 shadow-[0_10px_40px_rgba(220,38,38,0.4)]"
                >
                  <Phone className="w-6 h-6 fill-current" />
                  CONFIRMAR LLAMADA
                </button>
                <button 
                  onClick={() => setIsEmergencyModalOpen(false)}
                  className="w-full py-4 text-white/40 hover:text-white transition-colors uppercase tracking-[0.3em] text-[10px] font-bold"
                >
                  Cancelar Operación
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Alert Bar */}
      <AnimatePresence>
        {state.isAlertActive && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-48px)] max-w-xl"
          >
            <div className="bg-red-600 px-6 py-5 rounded-[2rem] flex items-center justify-between shadow-2xl border-b-4 border-red-800">
              <div className="flex items-center gap-4">
                <div className="bg-white/20 p-2 rounded-full animate-ping">
                   <AlertTriangle className="w-5 h-5 text-white" />
                </div>
                <div className="text-white">
                  <p className="text-[10px] uppercase font-black tracking-widest opacity-80 mb-0.5">ALERTA DE SEGURIDAD</p>
                  <p className="font-bold text-lg leading-none italic">Fuga Crítica Detectada</p>
                </div>
              </div>
              <button 
                onClick={handleResetAlert}
                className="bg-black text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-zinc-800 transition-colors"
              >
                Ignorar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
