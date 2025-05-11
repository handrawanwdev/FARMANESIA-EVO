import React, { useState, useEffect } from 'react'
import { 
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage 
} from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { format } from 'date-fns'
import { FaRandom, FaKeyboard, FaCheckCircle, FaSearch } from 'react-icons/fa'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'

// Define supplier type
interface Supplier {
  id: string;
  name: string;
  address?: string;
  contact?: string;
  terms?: string;
}

// Mock data for suppliers - will be replaced with API data
const mockSuppliers = [
  { id: "sup001", name: "PT Kimia Farma", address: "Jakarta", contact: "021-5555-1234", terms: "Net 30" },
  { id: "sup002", name: "PT Phapros", address: "Semarang", contact: "024-7777-5678", terms: "Net 14" },
  { id: "sup003", name: "PT Kalbe Farma", address: "Jakarta", contact: "021-4444-9012", terms: "COD" },
  { id: "sup004", name: "PT Dexa Medica", address: "Palembang", contact: "0711-333-3456", terms: "Net 45" },
  { id: "sup005", name: "PT Sanbe Farma", address: "Bandung", contact: "022-6666-7890", terms: "Net 30" },
];

// Form schema
const formSchema = z.object({
  supplier: z.string().min(1, { message: "Supplier harus dipilih" }),
  poNumber: z.string().min(1, { message: "Nomor PO diperlukan" }),
});

export function EnhancedPOForm() {
  const { toast } = useToast();
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [supplierSearchQuery, setSupplierSearchQuery] = useState<string>("");
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [recentlySelectedSuppliers, setRecentlySelectedSuppliers] = useState<Supplier[]>([]);
  const [isLoadingSuppliers, setIsLoadingSuppliers] = useState<boolean>(false);
  const [poNumberFormat, setPONumberFormat] = useState<"standard" | "short" | "detailed">("standard");
  
  // Form setup
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      supplier: "",
      poNumber: "",
    }
  });

  // Add supplier to recently selected list when chosen
  const addToRecentlySelected = (supplierId: string) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    if (supplier) {
      // Add to the beginning of recently selected and limit to 5 recent suppliers
      setRecentlySelectedSuppliers(prev => {
        const filtered = prev.filter(s => s.id !== supplierId);
        return [supplier, ...filtered].slice(0, 5);
      });
    }
  };
  
  // Filter suppliers when user types in search input
  useEffect(() => {
    if (supplierSearchQuery && supplierSearchQuery.length >= 2) {
      setIsLoadingSuppliers(true);
      // Add a small delay to simulate real-time searching and avoid excessive filtering
      const timer = setTimeout(() => {
        const query = supplierSearchQuery.toLowerCase();
        // Enhanced search that can handle partial matches
        const filtered = suppliers.filter(supplier => {
          const nameMatch = supplier.name.toLowerCase().includes(query);
          const addressMatch = supplier.address ? supplier.address.toLowerCase().includes(query) : false;
          const contactMatch = supplier.contact ? supplier.contact.toLowerCase().includes(query) : false;
          
          // Check for matches in name, address, or contact
          return nameMatch || addressMatch || contactMatch;
        });
        
        setFilteredSuppliers(filtered);
        setIsLoadingSuppliers(false);
      }, 250);
      
      return () => clearTimeout(timer);
    } else {
      // When query is empty or too short, show recently selected suppliers first, then all
      const combinedList = [...recentlySelectedSuppliers, ...suppliers.filter(s => 
        !recentlySelectedSuppliers.some(recent => recent.id === s.id)
      )];
      
      setFilteredSuppliers(combinedList);
      setIsLoadingSuppliers(false);
    }
  }, [supplierSearchQuery, suppliers, recentlySelectedSuppliers]);
  
  // Generate a PO number with different format options
  const generatePONumber = (format: "standard" | "short" | "detailed" = poNumberFormat) => {
    const today = new Date();
    const year = today.getFullYear().toString();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    const hours = today.getHours().toString().padStart(2, '0');
    const minutes = today.getMinutes().toString().padStart(2, '0');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    
    switch(format) {
      case "short":
        // Format: PO/YYMM/XXXX
        return `PO/${year.slice(2)}${month}/${randomNum}`;
      case "detailed":
        // Format: PO/YYYYMMDD/HHMM/XXXX
        return `PO/${year}${month}${day}/${hours}${minutes}/${randomNum}`;
      case "standard":
      default:
        // Format: PO/YYYYMMDD/XXXX
        return `PO/${year}${month}${day}/${randomNum}`;
    }
  };

  // Fetch suppliers from API
  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const response = await fetch('/api/suppliers');
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setSuppliers(data);
            setFilteredSuppliers(data);
          }
        }
      } catch (error) {
        console.error('Error fetching suppliers:', error);
        // Fallback to mock data if API fails
      }
    };
    
    fetchSuppliers();
  }, []);

  // Handle form submission
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log(values);
    // Process form...
    toast({
      title: "Form submitted",
      description: `Supplier: ${values.supplier}, PO: ${values.poNumber}`,
    });
  };

  return (
    <div className="space-y-4 bg-white p-4 rounded-lg border border-red-100 shadow-sm">
      <h3 className="text-lg font-medium text-gray-800 mb-4">Detail Pesanan</h3>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Supplier Selection with Enhanced Auto-suggest */}
            <div className="md:col-span-6">
              <FormField
                control={form.control}
                name="supplier"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Supplier</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full justify-between border",
                              field.value ? "border-red-200" : "border-input",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value
                              ? suppliers.find((supplier) => supplier.id === field.value)?.name
                              : "Pilih supplier"}
                            <FaSearch className={cn(
                              "ml-2 h-4 w-4 shrink-0", 
                              field.value ? "text-red-600" : "opacity-50"
                            )} />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-[320px] p-0" align="start">
                        <Command>
                          <div className="relative">
                            <CommandInput 
                              placeholder="Ketik minimal 2 huruf untuk mencari..." 
                              className="h-10"
                              onValueChange={(value) => setSupplierSearchQuery(value)}
                            />
                            {isLoadingSuppliers && (
                              <div className="absolute right-3 top-2.5">
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-600 border-t-transparent"></div>
                              </div>
                            )}
                          </div>
                          <CommandEmpty className="py-6 text-center text-sm flex flex-col items-center space-y-1">
                            <div className="text-red-500">Supplier tidak ditemukan.</div>
                            <div className="text-xs text-gray-500">Coba kata kunci lain</div>
                          </CommandEmpty>
                          <CommandList>
                            {supplierSearchQuery.length > 0 && supplierSearchQuery.length < 2 && (
                              <div className="py-6 px-2 text-center text-xs">
                                <span className="text-red-600 font-medium">Ketik minimal 2 huruf</span> untuk mencari supplier
                              </div>
                            )}
                            
                            {supplierSearchQuery.length === 0 && recentlySelectedSuppliers.length > 0 && (
                              <CommandGroup heading="Terakhir Dipilih">
                                {recentlySelectedSuppliers.map((supplier) => (
                                  <CommandItem
                                    value={supplier.name}
                                    key={`recent-${supplier.id}`}
                                    onSelect={() => {
                                      field.onChange(supplier.id);
                                      addToRecentlySelected(supplier.id);
                                    }}
                                    className="text-sm flex items-center"
                                  >
                                    <div className="h-6 w-6 rounded-full bg-gradient-to-br from-red-500 to-orange-400 flex items-center justify-center mr-2 text-white text-xs">
                                      {supplier.name.charAt(0)}
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="font-medium">{supplier.name}</span>
                                      {supplier.address && (
                                        <span className="text-xs text-gray-500">{supplier.address}</span>
                                      )}
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            )}
                            
                            <CommandGroup heading={supplierSearchQuery.length >= 2 ? "Hasil Pencarian" : "Semua Supplier"}>
                              {filteredSuppliers.map((supplier) => (
                                <CommandItem
                                  value={supplier.name}
                                  key={supplier.id}
                                  onSelect={() => {
                                    field.onChange(supplier.id);
                                    addToRecentlySelected(supplier.id);
                                  }}
                                  className="text-sm"
                                >
                                  <div className="flex items-center space-x-2 w-full">
                                    <FaCheckCircle
                                      className={cn(
                                        "h-4 w-4",
                                        supplier.id === field.value 
                                          ? "text-red-600" 
                                          : "text-gray-200"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <div className="font-medium">{supplier.name}</div>
                                      {supplier.contact && (
                                        <div className="text-xs text-gray-500">{supplier.contact}</div>
                                      )}
                                    </div>
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormDescription className="text-xs mt-1 flex items-center">
                      <span>Ketik minimal 2 huruf untuk pencarian, atau pilih dari daftar</span>
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Enhanced PO Number with Format Options */}
            <div className="md:col-span-6">
              <FormField
                control={form.control}
                name="poNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nomor PO</FormLabel>
                    <div className="flex flex-col space-y-2">
                      <div className="relative w-full">
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Masukkan nomor PO"
                            className={cn(
                              "pr-10",
                              field.value ? "border-red-200" : "border-input"
                            )}
                          />
                        </FormControl>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-full px-3 text-red-600 hover:text-red-700"
                              title="Generate nomor PO otomatis"
                            >
                              <FaRandom className="h-4 w-4" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-64 p-2" align="end">
                            <div className="flex flex-col space-y-2">
                              <h4 className="font-medium text-sm px-1">Format Nomor PO</h4>
                              <div className="grid grid-cols-1 gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className={cn(
                                    "h-auto py-2 justify-start text-left border",
                                    poNumberFormat === "standard" && "border-red-300 bg-red-50"
                                  )}
                                  onClick={() => {
                                    setPONumberFormat("standard");
                                    const generatedPO = generatePONumber("standard");
                                    field.onChange(generatedPO);
                                    toast({
                                      title: "Nomor PO dibuat",
                                      description: `Format: Standar (${generatedPO})`,
                                    });
                                  }}
                                >
                                  <div className="flex flex-col">
                                    <span className="font-medium">Standar</span>
                                    <code className="text-xs bg-gray-100 rounded px-1 py-0.5 mt-1">
                                      PO/YYYYMMDD/XXXX
                                    </code>
                                  </div>
                                </Button>
                                
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className={cn(
                                    "h-auto py-2 justify-start text-left border",
                                    poNumberFormat === "short" && "border-red-300 bg-red-50"
                                  )}
                                  onClick={() => {
                                    setPONumberFormat("short");
                                    const generatedPO = generatePONumber("short");
                                    field.onChange(generatedPO);
                                    toast({
                                      title: "Nomor PO dibuat",
                                      description: `Format: Singkat (${generatedPO})`,
                                    });
                                  }}
                                >
                                  <div className="flex flex-col">
                                    <span className="font-medium">Singkat</span>
                                    <code className="text-xs bg-gray-100 rounded px-1 py-0.5 mt-1">
                                      PO/YYMM/XXXX
                                    </code>
                                  </div>
                                </Button>
                                
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className={cn(
                                    "h-auto py-2 justify-start text-left border",
                                    poNumberFormat === "detailed" && "border-red-300 bg-red-50"
                                  )}
                                  onClick={() => {
                                    setPONumberFormat("detailed");
                                    const generatedPO = generatePONumber("detailed");
                                    field.onChange(generatedPO);
                                    toast({
                                      title: "Nomor PO dibuat",
                                      description: `Format: Detail (${generatedPO})`,
                                    });
                                  }}
                                >
                                  <div className="flex flex-col">
                                    <span className="font-medium">Detail</span>
                                    <code className="text-xs bg-gray-100 rounded px-1 py-0.5 mt-1">
                                      PO/YYYYMMDD/HHMM/XXXX
                                    </code>
                                  </div>
                                </Button>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    <FormDescription className="text-xs mt-1 flex items-center justify-between">
                      <div className="flex items-center">
                        <FaKeyboard className="h-3 w-3 mr-1 text-gray-400" />
                        <span>Input manual atau generate otomatis</span>
                      </div>
                      {field.value && (
                        <Badge variant="outline" className="h-5 text-[10px] px-1 border-red-200 text-red-600">
                          {poNumberFormat === "standard" ? "Standar" : 
                           poNumberFormat === "short" ? "Singkat" : "Detail"}
                        </Badge>
                      )}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          
          <div className="flex justify-end">
            <Button 
              type="submit" 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              Lanjutkan
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

export default EnhancedPOForm;
