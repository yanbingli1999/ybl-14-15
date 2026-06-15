import useGameStore, { TicketNotification } from '@/store/useGameStore';
import { CANDY_CONFIG, STATIONS } from '@/data/config';
import { getSealCount, getActiveDiscount } from '@/engine/ticketSystem';
import { Ticket, Shield, Percent, Gift, ArrowRight } from 'lucide-react';

function NotificationToast({ notification }: { notification: TicketNotification }) {
  const colorMap: Record<string, string> = {
    reward: 'from-green-500 to-emerald-600',
    reset: 'from-red-500 to-orange-600',
    seal: 'from-blue-500 to-cyan-600',
    complete: 'from-yellow-500 to-amber-600',
    lit: 'from-purple-500 to-pink-600',
  };

  return (
    <div
      className={`px-4 py-2 rounded-xl text-white text-sm font-bold shadow-lg bg-gradient-to-r ${colorMap[notification.type]} animate-bounce`}
    >
      {notification.message}
    </div>
  );
}

export default function CandyTicketPanel() {
  const { candyTicket, ticketNotifications, currentStationId } = useGameStore();

  if (!candyTicket) return null;

  const progress = (candyTicket.totalLitCount / candyTicket.steps.length) * 100;
  const sealCount = getSealCount(candyTicket);
  const discount = getActiveDiscount(candyTicket);
  const currentStation = STATIONS.find(s => s.id === currentStationId);

  return (
    <div className="relative">
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 space-y-2">
        {ticketNotifications.map(notification => (
          <NotificationToast key={notification.id} notification={notification} />
        ))}
      </div>

      <div
        className="rounded-2xl p-4 shadow-lg border-2 overflow-hidden relative"
        style={{
          background: `linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fcd34d 100%)`,
          borderColor: '#f59e0b',
        }}
      >
        <div className="absolute top-0 right-0 w-16 h-16 bg-amber-400/30 rounded-full -translate-y-8 translate-x-8" />
        <div className="absolute bottom-0 left-0 w-20 h-20 bg-amber-400/20 rounded-full translate-y-10 -translate-x-10" />

        <div className="relative">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-amber-700" />
              <h3 className="text-lg font-bold text-amber-900">糖果记忆车票</h3>
            </div>
            {candyTicket.isComplete && (
              <span className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full">
                🏆 已完成
              </span>
            )}
          </div>

          <div className="mb-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-amber-800 font-medium">进度</span>
              <span className="text-amber-700 font-bold">
                {candyTicket.totalLitCount} / {candyTicket.steps.length}
              </span>
            </div>
            <div className="h-3 bg-amber-200/60 rounded-full overflow-hidden border border-amber-300">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${progress}%`,
                  background: `linear-gradient(90deg, #f59e0b, #ef4444, #ec4899)`,
                }}
              />
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="text-xs font-semibold text-amber-800 mb-1">乘车序列（按顺序装入）:</div>
            <div className="flex flex-wrap gap-2">
              {candyTicket.steps.map((step, index) => {
                const config = CANDY_CONFIG[step.candyType];
                const station = STATIONS.find(s => s.id === step.stationId);
                const isCurrentStep = index === candyTicket.currentStepIndex;
                const isStationMatch = step.stationId === currentStationId;

                return (
                  <div
                    key={step.id}
                    className={`relative rounded-xl p-2 transition-all duration-300 ${step.isLit
                      ? 'bg-white/80 shadow-md scale-105 ring-2 ring-green-400'
                      : isCurrentStep
                      ? 'bg-white/60 shadow-md scale-105 ring-2 ring-amber-500 animate-pulse'
                      : 'bg-white/40'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1 min-w-[56px]">
                      <div className="flex items-center gap-1 text-[10px] font-medium text-gray-600">
                        <span>#{index + 1}</span>
                        {step.reward && <Gift className="w-3 h-3 text-pink-500" />}
                      </div>

                      <div
                        className="text-2xl transition-all duration-300"
                        style={{
                          filter: step.isLit ? 'none' : isCurrentStep ? 'none' : 'grayscale(0.5)',
                          opacity: step.isLit || isCurrentStep ? 1 : 0.6,
                        }}
                      >
                        {config.emoji}
                      </div>

                      <div className="text-[9px] text-gray-700 font-medium truncate max-w-[52px]">
                        {config.name}
                      </div>

                      <div
                        className={`flex items-center gap-0.5 text-[9px] px-1 py-0.5 rounded-full ${isStationMatch
                          ? 'text-white font-bold'
                          : 'text-gray-600 bg-gray-200/60'
                        }`}
                        style={
                          isStationMatch
                            ? { backgroundColor: station?.themeColor }
                            : {}
                        }
                        title={`产地: ${station?.name}${isStationMatch ? '（当前车站）' : ''}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        <span className="truncate">{station?.name}</span>
                      </div>

                      {step.isLit && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs shadow-md">
                          ✓
                        </div>
                      )}

                      {!step.isLit && step.reward && (
                        <div
                          className="text-[9px] px-1.5 py-0.5 rounded-full font-bold text-white"
                          style={{
                            background: 'linear-gradient(135deg, #ec4899, #f43f5e)',
                          }}
                          title={step.reward.description}
                        >
                          奖励
                        </div>
                      )}
                    </div>

                    {index < candyTicket.steps.length - 1 && (
                      <ArrowRight
                        className={`absolute top-1/2 -right-3 w-4 h-4 -translate-y-1/2 z-10 ${step.isLit ? 'text-green-500' : 'text-amber-400/70'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {(sealCount > 0 || discount > 0 || candyTicket.unlockedRewards.length > 0) && (
            <div className="pt-3 border-t border-amber-300/60 space-y-2">
              <div className="text-xs font-semibold text-amber-800">已获得奖励:</div>
              <div className="flex flex-wrap gap-2">
                {sealCount > 0 && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold">
                    <Shield className="w-3.5 h-3.5" />
                    <span>封签 x{sealCount}</span>
                  </div>
                )}
                {discount > 0 && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-bold">
                    <Percent className="w-3.5 h-3.5" />
                    <span>折扣 {discount}%</span>
                  </div>
                )}
                {candyTicket.unlockedRewards
                  .filter(r => r.type === 'extra_moves')
                  .map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold"
                    >
                      <span>👟</span>
                      <span>+{r.value} 步数</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div className="mt-3 p-2 bg-amber-100/60 rounded-lg border border-amber-200/60">
            <div className="text-[11px] text-amber-800 leading-relaxed">
              <div className="font-semibold mb-0.5">💡 玩法提示:</div>
              <div>当前在 <b style={{ color: currentStation?.themeColor }}>{currentStation?.name}</b>。</div>
              <div>消除当前步骤要求的糖果 + 匹配产地车站 = 点亮车票</div>
              <div>不匹配会重置进度，使用 <b>封签</b> 可保护一次！</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
