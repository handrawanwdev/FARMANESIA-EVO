import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { financeService } from '@/services/finance.service';

// Schema validasi menggunakan Zod
const transactionFormSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']),
  date: z.date({
    required_error: 'Tanggal transaksi harus diisi',
  }),
  amount: z.string()
    .min(1, 'Jumlah transaksi harus diisi')
    .refine((val) => !isNaN(Number(val.replace(/\./g, '').replace(',', '.'))), {
      message: 'Jumlah harus berupa angka',
    }),
  categoryId: z.string().optional(),
  paymentMethodId: z.string().optional(),
  accountId: z.string().optional(),
  toAccountId: z.string().optional(),
  description: z.string().min(1, 'Deskripsi harus diisi'),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
  isRecurring: z.boolean().default(false),
  recurringInterval: z.string().optional(),
  recurringEndDate: z.date().optional(),
});

type TransactionFormValues = z.infer<typeof transactionFormSchema>;

export default function NewTransactionPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  
  // State untuk data referensi
  const [categories, setCategories] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inisialisasi form
  const { 
    control, 
    handleSubmit, 
    watch, 
    setValue, 
    formState: { errors } 
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      type: 'EXPENSE',
      date: new Date(),
      amount: '',
      description: '',
      isRecurring: false,
    },
  });

  const watchType = watch('type');
  const watchIsRecurring = watch('isRecurring');
  const watchAccountId = watch('accountId');

  // Ambil data referensi
  useEffect(() => {
    const fetchReferences = async () => {
      if (!session?.user?.tenantId) return;
      
      try {
        setIsLoading(true);
        
        // Ambil data kategori, metode pembayaran, dan rekening
        const [categoriesRes, paymentMethodsRes, accountsRes] = await Promise.all([
          financeService.getCategories(),
          financeService.getPaymentMethods(),
          financeService.getAccounts(),
        ]);
        
        setCategories(categoriesRes.data || []);
        setPaymentMethods(paymentMethodsRes.data || []);
        setAccounts(accountsRes.data || []);
        
        // Set default account jika ada
        if (accountsRes.data?.length > 0 && !watchAccountId) {
          setValue('accountId', accountsRes.data[0].id);
        }
      } catch (err) {
        console.error('Error fetching references:', err);
        toast({
          title: 'Error',
          description: 'Gagal memuat data referensi',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchReferences();
  }, [session, setValue, watchAccountId, toast]);

  // Handle amount input (format number)
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: (value: string) => void) => {
    const value = e.target.value;
    // Hapus semua karakter non-digit kecuali koma dan titik
    const cleanValue = value.replace(/[^0-9,.]/g, '');
    // Ganti koma dengan titik untuk parsing
    const numericValue = cleanValue.replace(/\./g, '').replace(',', '.');
    
    // Validasi angka
    if (numericValue === '' || !isNaN(Number(numericValue))) {
      // Format ulang dengan pemisah ribuan
      const formattedValue = cleanValue
        .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
        .replace(/(\d)\.([^.]*)$/, '$1,$2')
        .replace(/[^\d,]/g, '');
      
      onChange(formattedValue);
    }
  };

  // Handle form submission
  const onSubmit = async (data: TransactionFormValues) => {
    if (!session?.user?.tenantId) return;
    
    try {
      setIsSubmitting(true);
      
      // Format amount ke number (ganti koma dengan titik dan hapus pemisah ribuan)
      const amount = parseFloat(
        data.amount.replace(/\./g, '').replace(',', '.')
      );
      
      // Siapkan payload
      const payload: any = {
        ...data,
        amount: watchType === 'EXPENSE' ? -Math.abs(amount) : Math.abs(amount),
        date: data.date.toISOString(),
        tenantId: session.user.tenantId,
      };
      
      // Hapus field yang tidak perlu
      if (watchType !== 'TRANSFER') {
        delete payload.toAccountId;
      }
      
      if (!watchIsRecurring) {
        delete payload.recurringInterval;
        delete payload.recurringEndDate;
      }
      
      // Kirim ke API
      await financeService.createTransaction(payload);
      
      // Tampilkan notifikasi sukses
      toast({
        title: 'Sukses',
        description: 'Transaksi berhasil ditambahkan',
      });
      
      // Redirect ke halaman daftar transaksi
      router.push('/finance/transactions');
    } catch (err) {
      console.error('Error creating transaction:', err);
      toast({
        title: 'Error',
        description: 'Gagal menambahkan transaksi. Silakan coba lagi.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Tampilkan loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Icons.spinner className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transaksi Baru</h1>
          <p className="text-sm text-muted-foreground">
            Tambahkan transaksi keuangan baru
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => router.push('/finance/transactions')}
        >
          <Icons.arrowLeft className="mr-2 h-4 w-4" />
          Kembali
        </Button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Kolom kiri */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informasi Transaksi</CardTitle>
                <CardDescription>
                  Masukkan detail transaksi dengan lengkap dan benar.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="type">Jenis Transaksi</Label>
                    <Controller
                      name="type"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih jenis transaksi" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="EXPENSE">Pengeluaran</SelectItem>
                            <SelectItem value="INCOME">Pemasukan</SelectItem>
                            <SelectItem value="TRANSFER">Transfer</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.type && (
                      <p className="text-sm font-medium text-destructive">
                        {errors.type.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date">Tanggal</Label>
                    <Controller
                      name="date"
                      control={control}
                      render={({ field }) => (
                        <DatePicker
                          selected={field.value}
                          onChange={field.onChange}
                          showTimeSelect
                          timeFormat="HH:mm"
                          timeIntervals={15}
                          dateFormat="dd MMMM yyyy, HH:mm"
                          className="w-full"
                        />
                      )}
                    />
                    {errors.date && (
                      <p className="text-sm font-medium text-destructive">
                        {errors.date.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">
                    Deskripsi <span className="text-destructive">*</span>
                  </Label>
                  <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Contoh: Belanja bulanan, Gaji bulan Januari, dll"
                      />
                    )}
                  />
                  {errors.description && (
                    <p className="text-sm font-medium text-destructive">
                      {errors.description.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">
                    Jumlah <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-muted-foreground">
                      Rp
                    </span>
                    <Controller
                      name="amount"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          onChange={(e) => {
                            handleAmountChange(e, field.onChange);
                          }}
                          value={field.value}
                          placeholder="0,00"
                          className="pl-10"
                        />
                      )}
                    />
                  </div>
                  {errors.amount && (
                    <p className="text-sm font-medium text-destructive">
                      {errors.amount.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="categoryId">Kategori</Label>
                    <Controller
                      name="categoryId"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kategori" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.categoryId && (
                      <p className="text-sm font-medium text-destructive">
                        {errors.categoryId.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentMethodId">Metode Pembayaran</Label>
                    <Controller
                      name="paymentMethodId"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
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
                    {errors.paymentMethodId && (
                      <p className="text-sm font-medium text-destructive">
                        {errors.paymentMethodId.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="referenceNumber">Nomor Referensi</Label>
                  <Controller
                    name="referenceNumber"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Contoh: INV-001, TRX-001, dll"
                      />
                    )}
                  />
                  {errors.referenceNumber && (
                    <p className="text-sm font-medium text-destructive">
                      {errors.referenceNumber.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Catatan</Label>
                  <Controller
                    name="notes"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        placeholder="Tulis catatan tambahan di sini"
                        rows={3}
                      />
                    )}
                  />
                  {errors.notes && (
                    <p className="text-sm font-medium text-destructive">
                      {errors.notes.message}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recurring Transaction */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle>Transaksi Berulang</CardTitle>
                  <Controller
                    name="isRecurring"
                    control={control}
                    render={({ field }) => (
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="isRecurring"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                        <Label htmlFor="isRecurring">
                          {field.value ? 'Aktif' : 'Nonaktif'}
                        </Label>
                      </div>
                    )}
                  />
                </div>
              </CardHeader>
              {watchIsRecurring && (
                <CardContent className="pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="recurringInterval">Interval</Label>
                      <Controller
                        name="recurringInterval"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih interval" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="DAILY">Harian</SelectItem>
                              <SelectItem value="WEEKLY">Mingguan</SelectItem>
                              <SelectItem value="MONTHLY">Bulanan</SelectItem>
                              <SelectItem value="YEARLY">Tahunan</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.recurringInterval && (
                        <p className="text-sm font-medium text-destructive">
                          {errors.recurringInterval.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="recurringEndDate">Berakhir Pada</Label>
                      <Controller
                        name="recurringEndDate"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            selected={field.value}
                            onChange={field.onChange}
                            minDate={new Date()}
                            placeholderText="Pilih tanggal berakhir"
                            className="w-full"
                          />
                        )}
                      />
                      {errors.recurringEndDate && (
                        <p className="text-sm font-medium text-destructive">
                          {errors.recurringEndDate.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Transaksi ini akan dibuat secara otomatis sesuai interval yang ditentukan.
                  </p>
                </CardContent>
              )}
            </Card>
          </div>

          {/* Kolom kanan */}
          <div className="space-y-6">
            {/* Account Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Rekening</CardTitle>
                <CardDescription>
                  Pilih rekening sumber dana
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {accounts.map((account) => (
                    <div 
                      key={account.id}
                      className={`p-4 border rounded-md cursor-pointer transition-colors ${
                        watchAccountId === account.id 
                          ? 'border-primary bg-primary/5' 
                          : 'hover:bg-accent/50'
                      }`}
                      onClick={() => setValue('accountId', account.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{account.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {account.accountNumber}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            {new Intl.NumberFormat('id-ID', {
                              style: 'currency',
                              currency: 'IDR',
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0,
                            }).format(account.balance || 0)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {account.bankName}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {errors.accountId && (
                  <p className="mt-2 text-sm font-medium text-destructive">
                    {errors.accountId.message}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Transfer Details */}
            {watchType === 'TRANSFER' && (
              <Card>
                <CardHeader>
                  <CardTitle>Tujuan Transfer</CardTitle>
                  <CardDescription>
                    Pilih rekening tujuan transfer
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {accounts
                      .filter(account => account.id !== watchAccountId)
                      .map((account) => (
                        <div 
                          key={account.id}
                          className={`p-4 border rounded-md cursor-pointer transition-colors ${
                            watch('toAccountId') === account.id 
                              ? 'border-primary bg-primary/5' 
                              : 'hover:bg-accent/50'
                          }`}
                          onClick={() => setValue('toAccountId', account.id)}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{account.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {account.accountNumber}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">
                                {new Intl.NumberFormat('id-ID', {
                                  style: 'currency',
                                  currency: 'IDR',
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 0,
                                }).format(account.balance || 0)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {account.bankName}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                  {errors.toAccountId && (
                    <p className="mt-2 text-sm font-medium text-destructive">
                      {errors.toAccountId.message}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="sticky top-6 space-y-2">
              <Button 
                type="submit" 
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  'Simpan Transaksi'
                )}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="w-full"
                onClick={() => router.push('/finance/transactions')}
              >
                Batal
              </Button>
              
              {/* Transaction Summary */}
              <Card className="mt-4">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Ringkasan Transaksi
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Jenis</span>
                    <span className="font-medium">
                      {watchType === 'INCOME' 
                        ? 'Pemasukan' 
                        : watchType === 'EXPENSE' 
                        ? 'Pengeluaran' 
                        : 'Transfer'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Jumlah</span>
                    <span className="font-medium">
                      {watch('amount') 
                        ? new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0,
                          }).format(
                            parseFloat(
                              watch('amount').replace(/\./g, '').replace(',', '.')
                            ) || 0
                          )
                        : 'Rp0'}
                    </span>
                  </div>
                  {watchIsRecurring && (
                    <div className="pt-2 mt-2 border-t">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Berulang</span>
                        <span className="font-medium">Ya</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Interval</span>
                        <span className="font-medium">
                          {watch('recurringInterval') === 'DAILY' ? 'Harian' :
                           watch('recurringInterval') === 'WEEKLY' ? 'Mingguan' :
                           watch('recurringInterval') === 'MONTHLY' ? 'Bulanan' :
                           watch('recurringInterval') === 'YEARLY' ? 'Tahunan' : '-'}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
