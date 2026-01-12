import { useState } from 'react';
import { FilterState, BookingData } from '@/types/booking';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface FilterPanelProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  data: BookingData;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const OCCUPANCY_OPTIONS = [
  { value: 'all', label: 'All Occupancy' },
  { value: 'zero', label: 'Zero (0)' },
  { value: 'low', label: 'Low (<10)' },
  { value: 'high', label: 'High (≥10)' },
];

export function FilterPanel({ filters, onFilterChange, data }: FilterPanelProps) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const uniqueDirections = [...new Set(data.routes.map(r => r.routeDirection))];
  const uniqueBusTypes = [...new Set(data.routes.map(r => r.busType))];

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const toggleDayFilter = (day: string) => {
    const newDays = filters.dayFilter.includes(day)
      ? filters.dayFilter.filter(d => d !== day)
      : [...filters.dayFilter, day];
    updateFilter('dayFilter', newDays);
  };

  const clearFilters = () => {
    onFilterChange({
      routeSearch: '',
      routeDirection: '',
      dateRange: { start: null, end: null },
      dayFilter: [],
      occupancyFilter: 'all',
      busType: '',
    });
  };

  const hasActiveFilters = 
    filters.routeSearch || 
    filters.routeDirection || 
    filters.dateRange.start || 
    filters.dayFilter.length > 0 || 
    filters.occupancyFilter !== 'all' ||
    filters.busType;

  return (
    <div className="filter-section space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-muted-foreground" />
          <h3 className="font-semibold text-foreground">Filters</h3>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {/* Route Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search routes..."
            value={filters.routeSearch}
            onChange={(e) => updateFilter('routeSearch', e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Route Direction */}
        <Select
          value={filters.routeDirection}
          onValueChange={(value) => updateFilter('routeDirection', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Direction" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-directions">All Directions</SelectItem>
            {uniqueDirections.map(dir => (
              <SelectItem key={dir} value={dir}>{dir}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Bus Type */}
        <Select
          value={filters.busType}
          onValueChange={(value) => updateFilter('busType', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Bus Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-types">All Types</SelectItem>
            {uniqueBusTypes.map(type => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Occupancy Filter */}
        <Select
          value={filters.occupancyFilter}
          onValueChange={(value) => updateFilter('occupancyFilter', value as FilterState['occupancyFilter'])}
        >
          <SelectTrigger>
            <SelectValue placeholder="Occupancy" />
          </SelectTrigger>
          <SelectContent>
            {OCCUPANCY_OPTIONS.map(opt => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Date Range Picker */}
        <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="justify-start text-left font-normal">
              {filters.dateRange.start ? (
                filters.dateRange.end ? (
                  <>
                    {format(filters.dateRange.start, 'MMM d')} - {format(filters.dateRange.end, 'MMM d')}
                  </>
                ) : (
                  format(filters.dateRange.start, 'MMM d, yyyy')
                )
              ) : (
                <span className="text-muted-foreground">Date Range</span>
              )}
              <ChevronDown className="ml-auto h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              selected={{
                from: filters.dateRange.start || undefined,
                to: filters.dateRange.end || undefined,
              }}
              onSelect={(range) => {
                updateFilter('dateRange', {
                  start: range?.from || null,
                  end: range?.to || null,
                });
              }}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>

        {/* Day Filter */}
        <div className="flex items-center gap-1 flex-wrap">
          {DAYS.map(day => (
            <Badge
              key={day}
              variant={filters.dayFilter.includes(day) ? 'default' : 'outline'}
              className={cn(
                "cursor-pointer text-xs px-2 py-0.5 transition-colors",
                filters.dayFilter.includes(day) 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-muted"
              )}
              onClick={() => toggleDayFilter(day)}
            >
              {day}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
