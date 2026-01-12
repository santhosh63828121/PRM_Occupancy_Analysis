import { useMemo, useState } from 'react';
import { BookingData } from '@/types/booking';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { BarChart3, LineChartIcon, PieChartIcon } from 'lucide-react';

interface ChartsProps {
  data: BookingData;
}

const COLORS = {
  primary: 'hsl(213 56% 24%)',
  accent: 'hsl(38 92% 50%)',
  success: 'hsl(142 71% 45%)',
  warning: 'hsl(38 92% 50%)',
  critical: 'hsl(0 72% 51%)',
};

export function Charts({ data }: ChartsProps) {
  const [selectedRoute, setSelectedRoute] = useState<string>(data.routes[0]?.id || '');

  // Route-wise average occupancy for bar chart
  const routeOccupancyData = useMemo(() => {
    return data.routes.slice(0, 15).map(route => {
      const totalBookings = Object.values(route.bookings).reduce((sum, b) => sum + b, 0);
      const avgBookings = totalBookings / data.dates.length;
      const avgOccupancy = (avgBookings / route.seatCapacity) * 100;
      
      return {
        name: route.scheduleName.length > 25 
          ? route.scheduleName.substring(0, 22) + '...' 
          : route.scheduleName,
        fullName: route.scheduleName,
        avgOccupancy: parseFloat(avgOccupancy.toFixed(1)),
        avgBookings: parseFloat(avgBookings.toFixed(1)),
      };
    }).sort((a, b) => b.avgOccupancy - a.avgOccupancy);
  }, [data]);

  // Date-wise booking data for selected route (line chart)
  const dateWiseData = useMemo(() => {
    const route = data.routes.find(r => r.id === selectedRoute);
    if (!route) return [];

    return data.dates.slice(0, 30).map(date => ({
      date: date.split(' ').slice(0, 2).join(' '),
      bookings: route.bookings[date] || 0,
      capacity: route.seatCapacity,
    }));
  }, [data, selectedRoute]);

  // Occupancy distribution for pie chart
  const occupancyDistribution = useMemo(() => {
    let zero = 0, low = 0, high = 0;
    
    data.routes.forEach(route => {
      Object.values(route.bookings).forEach(booking => {
        if (booking === 0) zero++;
        else if (booking < 10) low++;
        else high++;
      });
    });

    return [
      { name: 'Zero (0)', value: zero, color: COLORS.critical },
      { name: 'Low (<10)', value: low, color: COLORS.warning },
      { name: 'High (≥10)', value: high, color: COLORS.success },
    ];
  }, [data]);

  const selectedRouteData = data.routes.find(r => r.id === selectedRoute);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Bar Chart - Route-wise Average Occupancy */}
      <div className="chart-container">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">Top Routes by Average Occupancy</h3>
        </div>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={routeOccupancyData} layout="vertical" margin={{ left: 0, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              type="number" 
              tickFormatter={(v) => `${v}%`}
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <YAxis 
              type="category" 
              dataKey="name" 
              width={150}
              stroke="hsl(var(--muted-foreground))"
              fontSize={11}
              tickLine={false}
            />
            <Tooltip 
              formatter={(value: number) => [`${value}%`, 'Avg Occupancy']}
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
              labelFormatter={(_, payload) => payload[0]?.payload?.fullName}
            />
            <Bar 
              dataKey="avgOccupancy" 
              fill={COLORS.primary}
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Line Chart - Date-wise Bookings */}
      <div className="chart-container">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <LineChartIcon className="w-5 h-5 text-accent" />
            <h3 className="font-semibold text-foreground">Date-wise Bookings</h3>
          </div>
          <Select value={selectedRoute} onValueChange={setSelectedRoute}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select route" />
            </SelectTrigger>
            <SelectContent>
              {data.routes.slice(0, 50).map(route => (
                <SelectItem key={route.id} value={route.id}>
                  {route.scheduleName.length > 30 
                    ? route.scheduleName.substring(0, 27) + '...' 
                    : route.scheduleName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={dateWiseData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="date" 
              stroke="hsl(var(--muted-foreground))"
              fontSize={11}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
            />
            <Line 
              type="monotone" 
              dataKey="bookings" 
              stroke={COLORS.accent}
              strokeWidth={2}
              dot={{ fill: COLORS.accent, strokeWidth: 0, r: 3 }}
              activeDot={{ r: 6, stroke: COLORS.accent, strokeWidth: 2, fill: 'white' }}
            />
            <Line 
              type="monotone" 
              dataKey="capacity" 
              stroke="hsl(var(--muted-foreground))"
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
        {selectedRouteData && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Capacity: {selectedRouteData.seatCapacity} seats • {selectedRouteData.routeDirection}
          </p>
        )}
      </div>

      {/* Pie Chart - Occupancy Distribution */}
      <div className="chart-container lg:col-span-2">
        <div className="flex items-center gap-2 mb-6">
          <PieChartIcon className="w-5 h-5 text-success" />
          <h3 className="font-semibold text-foreground">Occupancy Distribution</h3>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
          <ResponsiveContainer width={300} height={250}>
            <PieChart>
              <Pie
                data={occupancyDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {occupancyDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number, name: string) => [value.toLocaleString(), name]}
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          
          <div className="space-y-4">
            {occupancyDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-3">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <div>
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-2xl font-bold text-foreground">
                    {item.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {((item.value / occupancyDistribution.reduce((a, b) => a + b.value, 0)) * 100).toFixed(1)}% of total
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
