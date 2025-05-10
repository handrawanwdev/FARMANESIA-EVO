import React, { useState, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import debounce from 'lodash.debounce';
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { 
  FaSearch, 
  FaCalendarAlt, 
  FaFilter, 
  FaTimes, 
  FaCheck, 
  FaFileExport
} from 'react-icons/fa';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { PatientFilters } from '@/services/api/poliUmumService';

// Form validation schema
const filterSchema = z.object({
  name: z.string().optional(),
  mrNumber: z.string().optional(),
  insurance: z.string().optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  status: z.string().optional()
});

type FilterValues = z.infer<typeof filterSchema>;

// Component props interface
interface AdvancedPatientSearchProps {
  onSearch: (filters: PatientFilters) => void;
  onExport?: () => void;
  showExport?: boolean;
  className?: string;
}

const AdvancedPatientSearch: React.FC<AdvancedPatientSearchProps> = ({ 
  onSearch, 
  onExport, 
  showExport = false,
  className = '' 
}) => {
  const [showFilters, setShowFilters] = useState(false);
  
  // Initialize form with react-hook-form
  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      name: '',
      mrNumber: '',
      insurance: '',
      status: ''
    }
  });
  
  // Create a debounced search function for immediate fields
  const debouncedSearch = useCallback(
    debounce((values: Partial<FilterValues>) => {
      // Convert dates to strings for API
      const formattedFilters: PatientFilters = {
        ...values,
        dateFrom: values.dateFrom ? format(values.dateFrom, 'yyyy-MM-dd') : undefined,
        dateTo: values.dateTo ? format(values.dateTo, 'yyyy-MM-dd') : undefined
      };
      
      onSearch(formattedFilters);
    }, 300),
    [onSearch]
  );
  
  // Watch name and mrNumber for immediate search
  const watchedName = form.watch('name');
  const watchedMrNumber = form.watch('mrNumber');
  
  // Apply debounced search when immediate fields change
  useEffect(() => {
    const values = form.getValues();
    debouncedSearch({
      name: values.name,
      mrNumber: values.mrNumber
    });
    
    // Cleanup debounce on component unmount
    return () => {
      debouncedSearch.cancel();
    };
  }, [watchedName, watchedMrNumber, form, debouncedSearch]);
  
  // Handle form submission for advanced filters
  const onSubmit = (values: FilterValues) => {
    // Convert dates to strings for API
    const formattedFilters: PatientFilters = {
      ...values,
      dateFrom: values.dateFrom ? format(values.dateFrom, 'yyyy-MM-dd') : undefined,
      dateTo: values.dateTo ? format(values.dateTo, 'yyyy-MM-dd') : undefined
    };
    
    onSearch(formattedFilters);
    setShowFilters(false);
  };
  
  // Reset all filters
  const resetFilters = () => {
    form.reset({
      name: '',
      mrNumber: '',
      insurance: '',
      dateFrom: undefined,
      dateTo: undefined,
      status: ''
    });
    
    onSearch({});
    setShowFilters(false);
  };
  
  // Toggle filter visibility
  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };
  
  return (
    <div className={`space-y-3 ${className}`}>
      {/* Basic search inputs - always visible */}
      <div className="flex flex-col md:flex-row gap-2">
        <div className="relative flex-grow">
          <Form {...form}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="flex-grow">
                  <div className="relative">
                    <FormControl>
                      <Input
                        placeholder="Cari nama pasien..."
                        {...field}
                        className="pl-10"
                      />
                    </FormControl>
                    <div className="absolute left-3 top-2.5 text-gray-400">
                      <FaSearch size={15} />
                    </div>
                  </div>
                </FormItem>
              )}
            />
          </Form>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            className={`${showFilters ? 'bg-gray-100' : ''}`}
            onClick={toggleFilters}
          >
            <FaFilter className="mr-2" size={14} />
            Filter
          </Button>
          
          {showExport && onExport && (
            <Button
              variant="outline"
              className="border-green-100 hover:bg-green-50 text-green-600"
              onClick={onExport}
            >
              <FaFileExport className="mr-2" size={14} />
              Ekspor
            </Button>
          )}
        </div>
      </div>
      
      {/* Advanced filters - conditionally visible */}
      {showFilters && (
        <Card className="border-gray-200">
          <CardContent className="pt-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="mrNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nomor Rekam Medis</FormLabel>
                        <FormControl>
                          <Input placeholder="Masukkan No. RM" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="insurance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Asuransi</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Semua Asuransi" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">Semua Asuransi</SelectItem>
                            <SelectItem value="BPJS">BPJS Kesehatan</SelectItem>
                            <SelectItem value="mandiri">Mandiri</SelectItem>
                            <SelectItem value="prudential">Prudential</SelectItem>
                            <SelectItem value="allianz">Allianz</SelectItem>
                            <SelectItem value="cigna">Cigna</SelectItem>
                            <SelectItem value="other">Lainnya</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Semua Status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">Semua Status</SelectItem>
                            <SelectItem value="waiting">Menunggu</SelectItem>
                            <SelectItem value="in_progress">Sedang Diperiksa</SelectItem>
                            <SelectItem value="completed">Selesai</SelectItem>
                            <SelectItem value="cancelled">Dibatalkan</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="dateFrom"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Tanggal Dari</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: id })
                                ) : (
                                  <span>Pilih tanggal</span>
                                )}
                                <FaCalendarAlt className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="dateTo"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Tanggal Sampai</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: id })
                                ) : (
                                  <span>Pilih tanggal</span>
                                )}
                                <FaCalendarAlt className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </FormItem>
                    )}
                  />
                </div>
              </form>
            </Form>
          </CardContent>
          
          <CardFooter className="flex justify-between bg-gray-50 px-6 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
            >
              <FaTimes className="mr-2" size={14} />
              Reset
            </Button>
            
            <Button
              type="submit"
              onClick={form.handleSubmit(onSubmit)}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              <FaCheck className="mr-2" size={14} />
              Terapkan Filter
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};

export default AdvancedPatientSearch;
