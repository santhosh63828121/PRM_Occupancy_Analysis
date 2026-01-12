import { BookingData } from '@/types/booking';
import { 
  Route, 
  Calendar, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  ArrowUpCircle,
  ArrowDownCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardsProps {
  data: BookingData;
}

export function KPICards({ data }: KPICardsProps) {
  const { summary } = data;
  
  const kpis = [
    {
      label: 'Total Routes',
      value: summary.totalRoutes,
      icon: Route,
      color: 'primary',
      bgClass: 'bg-primary/10',
      iconClass: 'text-primary',
    },
    {
      label: 'Total Dates',
      value: summary.totalDates,
      icon: Calendar,
      color: 'accent',
      bgClass: 'bg-accent/10',
      iconClass: 'text-accent',
    },
    {
      label: 'Total Seats Booked',
      value: summary.totalSeatsBooked.toLocaleString(),
      icon: Users,
      color: 'success',
      bgClass: 'bg-success/10',
      iconClass: 'text-success',
    },
    {
      label: 'Avg Occupancy',
      value: `${summary.averageOccupancy.toFixed(1)}%`,
      icon: TrendingUp,
      color: 'primary',
      bgClass: 'bg-primary/10',
      iconClass: 'text-primary',
    },
    {
      label: 'Zero Occupancy',
      value: summary.zeroOccupancyCount,
      subtitle: 'Critical Alert',
      icon: AlertTriangle,
      color: 'critical',
      bgClass: 'bg-critical/10',
      iconClass: 'text-critical',
    },
    {
      label: 'High Occupancy (≥10)',
      value: summary.highOccupancyCount,
      icon: ArrowUpCircle,
      color: 'success',
      bgClass: 'bg-success/10',
      iconClass: 'text-success',
    },
    {
      label: 'Low Occupancy (<10)',
      value: summary.lowOccupancyCount,
      icon: ArrowDownCircle,
      color: 'warning',
      bgClass: 'bg-warning/10',
      iconClass: 'text-warning',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
      {kpis.map((kpi, index) => (
        <div 
          key={kpi.label} 
          className="kpi-card animate-fade-in"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className={cn("p-2 rounded-lg", kpi.bgClass)}>
              <kpi.icon className={cn("w-5 h-5", kpi.iconClass)} />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
            <p className="text-xs text-muted-foreground font-medium">{kpi.label}</p>
            {kpi.subtitle && (
              <p className={cn("text-xs font-medium", kpi.iconClass)}>{kpi.subtitle}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
