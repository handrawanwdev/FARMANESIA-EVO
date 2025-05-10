import React, { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { FaCalendarAlt, FaStethoscope, FaUserMd, FaArrowRight } from 'react-icons/fa';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface FollowUpFormProps {
  form: UseFormReturn<any>;
  readOnly?: boolean;
}

// Pilihan poliklinik spesialis
const specialistOptions = [
  { value: 'internal', label: 'Penyakit Dalam' },
  { value: 'surgical', label: 'Bedah' },
  { value: 'cardiology', label: 'Kardiologi' },
  { value: 'neurology', label: 'Neurologi' },
  { value: 'pediatric', label: 'Anak' },
  { value: 'obgyn', label: 'Obstetri & Ginekologi' },
  { value: 'eye', label: 'Mata' },
  { value: 'ent', label: 'THT' },
  { value: 'dermatology', label: 'Kulit & Kelamin' },
  { value: 'pulmonology', label: 'Paru' },
  { value: 'orthopedic', label: 'Ortopedi' },
  { value: 'psychiatry', label: 'Jiwa' },
  { value: 'dental', label: 'Gigi' },
];

const FollowUpForm: React.FC<FollowUpFormProps> = ({ form, readOnly = false }) => {
  const followUpType = form.watch('followUp.type') || 'discharge';
  const referDate = form.watch('followUp.referralDate') ? new Date(form.watch('followUp.referralDate')) : undefined;
  const followUpDate = form.watch('followUp.followUpDate') ? new Date(form.watch('followUp.followUpDate')) : undefined;
  
  return (
    <div className="space-y-6">
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Tindakan Lanjut
          </CardTitle>
          <CardDescription>
            Tentukan tindakan lanjut untuk pasien setelah pemeriksaan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <FormField
              control={form.control}
              name="followUp.type"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Tindakan Lanjut</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={readOnly}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="discharge" id="option-discharge" />
                        <Label htmlFor="option-discharge" className="font-normal cursor-pointer">Pasien pulang</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="referral" id="option-referral" />
                        <Label htmlFor="option-referral" className="font-normal cursor-pointer">Rujuk ke spesialis</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="followup" id="option-followup" />
                        <Label htmlFor="option-followup" className="font-normal cursor-pointer">Kontrol kembali</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {followUpType === 'referral' && (
              <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <h3 className="text-sm font-medium text-blue-800 flex items-center">
                  <FaUserMd className="mr-2" />
                  Detail Rujukan ke Spesialis
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="followUp.specialist"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Poliklinik Spesialis</FormLabel>
                        <Select
                          defaultValue={field.value}
                          onValueChange={field.onChange}
                          disabled={readOnly}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih spesialis" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {specialistOptions.map(option => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="followUp.referralDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Tanggal Rujukan</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                                disabled={readOnly}
                              >
                                {field.value ? (
                                  format(new Date(field.value), "PPP", { locale: id })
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
                              selected={field.value ? new Date(field.value) : undefined}
                              onSelect={(date) => field.onChange(date ? date.toISOString() : '')}
                              disabled={(date) => date < new Date()}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="followUp.referralReason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Alasan Rujukan</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Jelaskan alasan pasien dirujuk ke spesialis..."
                          className="min-h-[80px]"
                          disabled={readOnly}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="followUp.referralNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Catatan untuk Dokter Spesialis</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Catatan tambahan untuk dokter spesialis..."
                          className="min-h-[80px]"
                          disabled={readOnly}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
            
            {followUpType === 'followup' && (
              <div className="space-y-4 p-4 bg-green-50 rounded-lg border border-green-100">
                <h3 className="text-sm font-medium text-green-800 flex items-center">
                  <FaStethoscope className="mr-2" />
                  Detail Kontrol Kembali
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="followUp.followUpDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Tanggal Kontrol</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                                disabled={readOnly}
                              >
                                {field.value ? (
                                  format(new Date(field.value), "PPP", { locale: id })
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
                              selected={field.value ? new Date(field.value) : undefined}
                              onSelect={(date) => field.onChange(date ? date.toISOString() : '')}
                              disabled={(date) => date < new Date()}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="followUp.followUpDuration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Durasi</FormLabel>
                        <Select
                          defaultValue={field.value}
                          onValueChange={field.onChange}
                          disabled={readOnly}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih durasi" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="3">3 hari</SelectItem>
                            <SelectItem value="7">1 minggu</SelectItem>
                            <SelectItem value="14">2 minggu</SelectItem>
                            <SelectItem value="30">1 bulan</SelectItem>
                            <SelectItem value="90">3 bulan</SelectItem>
                            <SelectItem value="180">6 bulan</SelectItem>
                            <SelectItem value="custom">Kustom</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="followUp.followUpReason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tujuan Kontrol</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Jelaskan tujuan pasien melakukan kontrol kembali..."
                          className="min-h-[80px]"
                          disabled={readOnly}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
            
            {followUpType === 'discharge' && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-800">
                  Instruksi untuk Pasien Pulang
                </h3>
                
                <FormField
                  control={form.control}
                  name="followUp.dischargeInstructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Petunjuk ke Pasien</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Instruksi yang harus diikuti pasien di rumah..."
                          className="min-h-[100px]"
                          disabled={readOnly}
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Petunjuk terkait pengobatan, istirahat, diet, atau tindakan yang harus diikuti pasien
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Catatan Penutup
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="followUp.finalNotes"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea 
                    placeholder="Catatan tambahan untuk pemeriksaan ini..."
                    className="min-h-[100px]"
                    disabled={readOnly}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Catatan penting lain yang perlu dicatat dalam rekam medis pasien
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default FollowUpForm;
