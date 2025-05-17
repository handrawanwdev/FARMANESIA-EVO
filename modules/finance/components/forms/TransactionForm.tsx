import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { Transaction, TransactionCategory } from '../../types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

// Define form schema using Zod
const transactionFormSchema = z.object({
  date: z.date({
    required_error: 'Tanggal transaksi harus diisi',
  }),
  description: z.string().min(3, {
    message: 'Deskripsi minimal 3 karakter',
  }),
  amount: z.number().min(1, {
    message: 'Jumlah harus lebih dari 0',
  }),
  type: z.enum(['income', 'expense', 'transfer']),
  categoryId: z.string().min(1, {
    message: 'Kategori harus dipilih',
  }),
  paymentMethod: z.string().min(1, {
    message: 'Metode pembayaran harus dipilih',
  }),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

type TransactionFormValues = z.infer<typeof transactionFormSchema>;

interface TransactionFormProps {
  initialData?: Partial<Transaction>;
  categories: TransactionCategory[];
  paymentMethods: Array<{ id: string; name: string }>;
  onSubmit: (data: TransactionFormValues) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  initialData,
  categories,
  paymentMethods,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const defaultValues = {
    date: initialData?.date ? new Date(initialData.date) : new Date(),
    description: initialData?.description || '',
    amount: initialData?.amount || 0,
    type: initialData?.type || 'expense',
    categoryId: initialData?.categoryId || '',
    paymentMethod: initialData?.paymentMethod || '',
    referenceNumber: initialData?.referenceNumber || '',
    notes: initialData?.notes || '',
  };

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues,
  });

  const transactionType = form.watch('type');

  // Filter categories based on transaction type
  const filteredCategories = categories.filter(
    (category) => category.type === transactionType
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Date Picker */}
        <div className="space-y-2">
          <Label htmlFor="date">Tanggal</Label>
          <Controller
            control={form.control}
            name="date"
            render={({ field }) => (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !field.value && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {field.value ? (
                      format(field.value, 'PPP')
                    ) : (
                      <span>Pilih tanggal</span>
                    )}
                  </Button>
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
            )}
          />
          {form.formState.errors.date && (
            <p className="text-sm font-medium text-destructive">
              {form.formState.errors.date.message}
            </p>
          )}
        </div>

        {/* Transaction Type */}
        <div className="space-y-2">
          <Label htmlFor="type">Jenis Transaksi</Label>
          <Controller
            control={form.control}
            name="type"
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis transaksi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Pemasukan</SelectItem>
                  <SelectItem value="expense">Pengeluaran</SelectItem>
                  <SelectItem value="transfer">Transfer</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {form.formState.errors.type && (
            <p className="text-sm font-medium text-destructive">
              {form.formState.errors.type.message}
            </p>
          )}
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label htmlFor="categoryId">Kategori</Label>
          <Controller
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {filteredCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {form.formState.errors.categoryId && (
            <p className="text-sm font-medium text-destructive">
              {form.formState.errors.categoryId.message}
            </p>
          )}
        </div>

        {/* Payment Method */}
        <div className="space-y-2">
          <Label htmlFor="paymentMethod">Metode Pembayaran</Label>
          <Controller
            control={form.control}
            name="paymentMethod"
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih metode pembayaran" />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method.id} value={method.id}>
                      {method.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {form.formState.errors.paymentMethod && (
            <p className="text-sm font-medium text-destructive">
              {form.formState.errors.paymentMethod.message}
            </p>
          )}
        </div>

        {/* Amount */}
        <div className="space-y-2">
          <Label htmlFor="amount">Jumlah</Label>
          <Controller
            control={form.control}
            name="amount"
            render={({ field }) => (
              <Input
                type="number"
                placeholder="0"
                {...field}
                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
              />
            )}
          />
          {form.formState.errors.amount && (
            <p className="text-sm font-medium text-destructive">
              {form.formState.errors.amount.message}
            </p>
          )}
        </div>

        {/* Reference Number */}
        <div className="space-y-2">
          <Label htmlFor="referenceNumber">Nomor Referensi (Opsional)</Label>
          <Input
            {...form.register('referenceNumber')}
            placeholder="Contoh: INV-001"
          />
          {form.formState.errors.referenceNumber && (
            <p className="text-sm font-medium text-destructive">
              {form.formState.errors.referenceNumber.message}
            </p>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Textarea
          {...form.register('description')}
          placeholder="Deskripsi transaksi"
          className="min-h-[100px]"
        />
        {form.formState.errors.description && (
          <p className="text-sm font-medium text-destructive">
            {form.formState.errors.description.message}
          </p>
        )}
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">Catatan (Opsional)</Label>
        <Textarea
          {...form.register('notes')}
          placeholder="Catatan tambahan"
          className="min-h-[80px]"
        />
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-4 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Batal
        </Button>
        <Button 
          type="submit" 
          disabled={isLoading}
          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
        >
          {isLoading ? 'Menyimpan...' : 'Simpan'}
        </Button>
      </div>
    </form>
  );
};

export default TransactionForm;
