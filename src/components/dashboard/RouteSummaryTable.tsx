import { useMemo, useState } from 'react';
import { BookingData, FilterState } from '@/types/booking';
import { ArrowUpDown, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface RouteSummaryTableProps {
  data: BookingData;
  filters: FilterState;
}

type SortKey = 'name' | 'avgBookings' | 'avgOccupancy' | 'zeroDays' | 'lowDays' | 'highDays';

export function RouteSummaryTable({ data, filters }: RouteSummaryTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('avgOccupancy');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const routeSummaries = useMemo(() => {
    return data.routes
      .filter(route => {
        if (filters.routeSearch && !route.scheduleName.toLowerCase().includes(filters.routeSearch.toLowerCase())) {
          return false;
        }
        if (filters.routeDirection && filters.routeDirection !== 'all-directions' && route.routeDirection !== filters.routeDirection) {
          return false;
        }
        if (filters.busType && filters.busType !== 'all-types' && route.busType !== filters.busType) {
          return false;
        }
        return true;
      })
      .map(route => {
        const bookings = Object.values(route.bookings);
        const totalBookings = bookings.reduce((sum, b) => sum + b, 0);
        const avgBookings = totalBookings / bookings.length;
        const avgOccupancy = (avgBookings / route.seatCapacity) * 100;
        
        const zeroDays = bookings.filter(b => b === 0).length;
        const lowDays = bookings.filter(b => b > 0 && b < 10).length;
        const highDays = bookings.filter(b => b >= 10).length;

        return {
          route,
          totalBookings,
          avgBookings,
          avgOccupancy,
          zeroDays,
          lowDays,
          highDays,
        };
      });
  }, [data, filters]);

  const sortedSummaries = useMemo(() => {
    return [...routeSummaries].sort((a, b) => {
      let comparison = 0;
      switch (sortKey) {
        case 'name':
          comparison = a.route.scheduleName.localeCompare(b.route.scheduleName);
          break;
        case 'avgBookings':
          comparison = a.avgBookings - b.avgBookings;
          break;
        case 'avgOccupancy':
          comparison = a.avgOccupancy - b.avgOccupancy;
          break;
        case 'zeroDays':
          comparison = a.zeroDays - b.zeroDays;
          break;
        case 'lowDays':
          comparison = a.lowDays - b.lowDays;
          break;
        case 'highDays':
          comparison = a.highDays - b.highDays;
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [routeSummaries, sortKey, sortOrder]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  const getTrendIcon = (avgOccupancy: number) => {
    if (avgOccupancy >= 30) return <TrendingUp className="w-4 h-4 text-success" />;
    if (avgOccupancy >= 15) return <Minus className="w-4 h-4 text-warning" />;
    return <TrendingDown className="w-4 h-4 text-critical" />;
  };

  return (
    <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-foreground">Route Performance Summary</h3>
        <p className="text-sm text-muted-foreground">
          {sortedSummaries.length} routes • Sorted by {sortKey.replace(/([A-Z])/g, ' $1').toLowerCase()}
        </p>
      </div>
      
      <div className="overflow-x-auto scrollbar-thin">
        <table className="data-table">
          <thead>
            <tr>
              <th className="min-w-[280px]">
                <button 
                  className="flex items-center gap-1 hover:text-foreground transition-colors"
                  onClick={() => handleSort('name')}
                >
                  Route
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th>Direction</th>
              <th>Bus Type</th>
              <th className="text-right">
                <button 
                  className="flex items-center gap-1 hover:text-foreground transition-colors ml-auto"
                  onClick={() => handleSort('avgBookings')}
                >
                  Avg Bookings
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="text-right min-w-[150px]">
                <button 
                  className="flex items-center gap-1 hover:text-foreground transition-colors ml-auto"
                  onClick={() => handleSort('avgOccupancy')}
                >
                  Avg Occupancy
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="text-center">
                <button 
                  className="flex items-center gap-1 hover:text-foreground transition-colors mx-auto"
                  onClick={() => handleSort('zeroDays')}
                >
                  Zero
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="text-center">
                <button 
                  className="flex items-center gap-1 hover:text-foreground transition-colors mx-auto"
                  onClick={() => handleSort('lowDays')}
                >
                  Low
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="text-center">
                <button 
                  className="flex items-center gap-1 hover:text-foreground transition-colors mx-auto"
                  onClick={() => handleSort('highDays')}
                >
                  High
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th>Trend</th>
            </tr>
          </thead>
          <tbody>
            {sortedSummaries.slice(0, 50).map((summary) => (
              <tr key={summary.route.id}>
                <td className="font-medium">{summary.route.scheduleName}</td>
                <td className="text-muted-foreground">{summary.route.routeDirection}</td>
                <td>
                  <Badge variant="outline" className="font-normal">
                    {summary.route.busType}
                  </Badge>
                </td>
                <td className="text-right font-mono">
                  {summary.avgBookings.toFixed(1)} / {summary.route.seatCapacity}
                </td>
                <td className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <Progress 
                      value={Math.min(summary.avgOccupancy, 100)} 
                      className="w-16 h-2"
                    />
                    <span className={cn(
                      "font-mono font-medium min-w-[3rem] text-right",
                      summary.avgOccupancy >= 30 ? "text-success" :
                      summary.avgOccupancy >= 15 ? "text-warning" : "text-critical"
                    )}>
                      {summary.avgOccupancy.toFixed(1)}%
                    </span>
                  </div>
                </td>
                <td className="text-center">
                  {summary.zeroDays > 0 ? (
                    <Badge className="status-critical">{summary.zeroDays}</Badge>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </td>
                <td className="text-center">
                  {summary.lowDays > 0 ? (
                    <Badge className="status-warning">{summary.lowDays}</Badge>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </td>
                <td className="text-center">
                  {summary.highDays > 0 ? (
                    <Badge className="status-success">{summary.highDays}</Badge>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </td>
                <td>{getTrendIcon(summary.avgOccupancy)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {sortedSummaries.length > 50 && (
          <div className="p-4 text-center text-sm text-muted-foreground border-t">
            Showing first 50 of {sortedSummaries.length} routes
          </div>
        )}
      </div>
    </div>
  );
}
