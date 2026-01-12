export interface RouteData {
  id: string;
  scheduleName: string;
  routeDirection: string;
  busType: string;
  seatCapacity: number;
  bookings: { [date: string]: number };
}

export interface BookingData {
  routes: RouteData[];
  dates: string[];
  summary: {
    totalRoutes: number;
    totalDates: number;
    totalSeatsBooked: number;
    averageOccupancy: number;
    zeroOccupancyCount: number;
    lowOccupancyCount: number;
    highOccupancyCount: number;
  };
}

export interface FilterState {
  routeSearch: string;
  routeDirection: string;
  dateRange: { start: Date | null; end: Date | null };
  dayFilter: string[];
  occupancyFilter: 'all' | 'zero' | 'low' | 'high';
  busType: string;
}

export interface OccupancyRecord {
  route: RouteData;
  date: string;
  booking: number;
  occupancyPercent: number;
  status: 'zero' | 'low' | 'high';
}
