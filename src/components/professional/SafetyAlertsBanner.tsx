import { AlertTriangle, ShieldAlert } from 'lucide-react';
import type { SafetyAlert } from '../../core/types';

interface SafetyAlertsBannerProps {
  alerts: SafetyAlert[];
}

export function SafetyAlertsBanner({ alerts }: SafetyAlertsBannerProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-3">
      {alerts.map((alert) => {
        const isCritical = alert.level === 'critical';
        return (
          <div
            key={alert.id}
            role="alert"
            className={`rounded-2xl border-2 p-4 sm:p-5 space-y-2 ${
              isCritical
                ? 'border-red-400 bg-red-50 text-red-950'
                : 'border-amber-300 bg-amber-50 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-3">
              {isCritical ? (
                <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full ${
                      isCritical ? 'bg-red-200 text-red-900' : 'bg-amber-200 text-amber-900'
                    }`}
                  >
                    {isCritical ? 'Alerta Crítica' : 'Bandera Clínica'}
                  </span>
                  <span className="text-xs font-semibold">{alert.sourceScale}</span>
                </div>
                <h3 className="font-bold text-base">{alert.title}</h3>
                <p>{alert.description}</p>
                <p className="text-xs font-medium pt-1">
                  Acción clínica sugerida: {alert.clinicianAction}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
