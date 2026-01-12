import { useState, useMemo } from 'react';
import { OccupancyRecord, BookingData, FilterState } from '@/types/booking';
import { 
  AlertTriangle, 
  TrendingDown, 
  TrendingUp, 
  ArrowUpDown,
  Download,
  CheckCircle,
  XCircle,
  MinusCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { exportToExcel } from '@/utils/excelParser';

interface OccupancyTableProps {
  data: BookingData;
  filters: FilterState;
}

type SortKey = 'route' | 'date' | 'booking' | 'occupancy';
type SortOrder = 'asc' | 'desc';

export function OccupancyTable({ data, filters }: OccupancyTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('booking');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [activeTab, setActiveTab] = useState('all');

  // Generate all occupancy records
  const allRecords = useMemo(() => {
    const records: OccupancyRecord[] = [];
    
    data.routes.forEach(route => {
      // Apply route filters
      if (filters.routeSearch && !route.scheduleName.toLowerCase().includes(filters.routeSearch.toLowerCase())) {
        return;
      }
      if (filters.routeDirection && filters.routeDirection !== 'all-directions' && route.routeDirection !== filters.routeDirection) {
        return;
      }
      if (filters.busType && filters.busType !== 'all-types' && route.busType !== filters.busType) {
        return;
      }

      data.dates.forEach(date => {
        const booking = route.bookings[date] || 0;
        const occupancyPercent = route.seatCapacity > 0 
          ? (booking / route.seatCapacity) * 100 
          : 0;
        
        let status: 'zero' | 'low' | 'high' = 'high';
        if (booking === 0) status = 'zero';
        else if (booking < 10) status = 'low';

        // Apply occupancy filter
        if (filters.occupancyFilter !== 'all' && filters.occupancyFilter !== status) {
          return;
        }

        records.push({
          route,
          date,
          booking,
          occupancyPercent,
          status
        });
      });
    });

    return records;
  }, [data, filters]);

  // Filter by tab
  const filteredRecords = useMemo(() => {
    if (activeTab === 'all') return allRecords;
    return allRecords.filter(r => r.status === activeTab);
  }, [allRecords, activeTab]);

  // Sort records
  const sortedRecords = useMemo(() => {
    return [...filteredRecords].sort((a, b) => {
      let comparison = 0;
      switch (sortKey) {
        case 'route':
          comparison = a.route.scheduleName.localeCompare(b.route.scheduleName);
          break;
        case 'date':
          comparison = a.date.localeCompare(b.date);
          break;
        case 'booking':
          comparison = a.booking - b.booking;
          break;
        case 'occupancy':
          comparison = a.occupancyPercent - b.occupancyPercent;
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [filteredRecords, sortKey, sortOrder]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  const handleExport = (type: 'all' | 'zero' | 'low' | 'high') => {
    const recordsToExport = type === 'all' 
      ? allRecords 
      : allRecords.filter(r => r.status === type);
    
    const exportData = recordsToExport.map(r => ({
      'Route': r.route.scheduleName,
      'Direction': r.route.routeDirection,
      'Bus Type': r.route.busType,
      'Seat Capacity': r.route.seatCapacity,
      'Date': r.date,
      'Bookings': r.booking,
      'Occupancy %': r.occupancyPercent.toFixed(1),
      'Status': r.status === 'zero' ? 'Critical' : r.status === 'low' ? 'Low' : 'High'
    }));

    const filename = type === 'zero' ? 'Zero_Occupancy_Alert' 
      : type === 'low' ? 'Fare_Reduction_Required'
      : type === 'high' ? 'Fare_Increase_Opportunity'
      : 'All_Occupancy_Data';
    
    exportToExcel(exportData, filename);
  };

  const getStatusBadge = (status: 'zero' | 'low' | 'high') => {
    switch (status) {
      case 'zero':
        return (
          <Badge className="status-critical gap-1">
            <XCircle className="w-3 h-3" />
            Critical
          </Badge>
        );
      case 'low':
        return (
          <Badge className="status-warning gap-1">
            <MinusCircle className="w-3 h-3" />
            Low
          </Badge>
        );
      case 'high':
        return (
          <Badge className="status-success gap-1">
            <CheckCircle className="w-3 h-3" />
            High
          </Badge>
        );
    }
  };

  const zeroCount = allRecords.filter(r => r.status === 'zero').length;
  const lowCount = allRecords.filter(r => r.status === 'low').length;
  const highCount = allRecords.filter(r => r.status === 'high').length;

  return (
    <div className="bg-card rounded-xl border shadow-sm">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col md:flex-row md:items-center justify-between p-4 border-b gap-4">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="all" className="gap-2">
              All <Badge variant="secondary" className="ml-1">{allRecords.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="zero" className="gap-2">
              <AlertTriangle className="w-4 h-4 text-critical" />
              Zero <Badge variant="secondary" className="bg-critical/10 text-critical ml-1">{zeroCount}</Badge>
            </TabsTrigger>
            <TabsTrigger value="low" className="gap-2">
              <TrendingDown className="w-4 h-4 text-warning" />
              Low <Badge variant="secondary" className="bg-warning/10 text-warning ml-1">{lowCount}</Badge>
            </TabsTrigger>
            <TabsTrigger value="high" className="gap-2">
              <TrendingUp className="w-4 h-4 text-success" />
              High <Badge variant="secondary" className="bg-success/10 text-success ml-1">{highCount}</Badge>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleExport(activeTab as any)}
            >
              <Download className="w-4 h-4 mr-2" />
              Export {activeTab === 'all' ? 'All' : activeTab === 'zero' ? 'Zero Occupancy' : activeTab === 'low' ? 'Low Occupancy' : 'High Occupancy'}
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto scrollbar-thin">
          <table className="data-table">
            <thead>
              <tr>
                <th className="min-w-[250px]">
                  <button 
                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                    onClick={() => handleSort('route')}
                  >
                    Route
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th>Direction</th>
                <th>Bus Type</th>
                <th>
                  <button 
                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                    onClick={() => handleSort('date')}
                  >
                    Date
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="text-right">
                  <button 
                    className="flex items-center gap-1 hover:text-foreground transition-colors ml-auto"
                    onClick={() => handleSort('booking')}
                  >
                    Bookings
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="text-right">
                  <button 
                    className="flex items-center gap-1 hover:text-foreground transition-colors ml-auto"
                    onClick={() => handleSort('occupancy')}
                  >
                    Occupancy
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedRecords.slice(0, 100).map((record, idx) => (
                <tr key={`${record.route.id}-${record.date}-${idx}`}>
                  <td className="font-medium">{record.route.scheduleName}</td>
                  <td className="text-muted-foreground">{record.route.routeDirection}</td>
                  <td>
                    <Badge variant="outline" className="font-normal">
                      {record.route.busType}
                    </Badge>
                  </td>
                  <td className="text-muted-foreground">{record.date}</td>
                  <td className={cn(
                    "text-right font-mono font-medium",
                    record.booking === 0 ? "text-critical" : 
                    record.booking < 10 ? "text-warning" : "text-success"
                  )}>
                    {record.booking} / {record.route.seatCapacity}
                  </td>
                  <td className={cn(
                    "text-right font-mono",
                    record.booking === 0 ? "text-critical" : 
                    record.booking < 10 ? "text-warning" : "text-success"
                  )}>
                    {record.occupancyPercent.toFixed(1)}%
                  </td>
                  <td>{getStatusBadge(record.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {sortedRecords.length > 100 && (
            <div className="p-4 text-center text-sm text-muted-foreground border-t">
              Showing first 100 of {sortedRecords.length} records
            </div>
          )}
          
          {sortedRecords.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              No records match the current filters
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}
