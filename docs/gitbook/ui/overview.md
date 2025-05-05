# UI Components

FARMANESIA-EVO menggunakan skema desain yang konsisten di seluruh aplikasi, dengan penekanan pada skema warna merah-oranye pada semua modul.

## Skema Warna

FARMANESIA-EVO menggunakan skema warna merah-oranye yang konsisten di seluruh aplikasi:

- Gradien utama: `from-red-600 to-orange-500`
- Background hover: `bg-red-50`
- Text hover: `text-red-600`
- Border: `border-red-100`
- Card dengan background putih dan `shadow-sm`

![Color Scheme](../assets/color-scheme.png)

## Komponen UI Umum

### Navigasi Horizontal

Setiap halaman dalam FARMANESIA-EVO menggunakan komponen navigasi horizontal yang konsisten:

```jsx
<div className="mb-6">
  <div className="bg-white border border-red-100 rounded-md shadow-sm">
    <div className="flex flex-wrap">
      {navItems.map((item) => (
        <div key={item.path} className="mr-1">
          <Link href={item.path}>
            <a
              className={`px-4 py-2 block rounded-md text-sm font-medium ${
                router.pathname === item.path
                  ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                  : "text-gray-700 hover:bg-red-50 hover:text-red-600"
              }`}
            >
              {item.name}
            </a>
          </Link>
        </div>
      ))}
    </div>
  </div>
</div>
```

### Card Container

Card container digunakan sebagai wrapper untuk semua konten:

```jsx
<div className="bg-white border border-red-100 rounded-md shadow-sm p-6">
  {/* Card content */}
</div>
```

### Button Styles

Tombol utama menggunakan gradien merah-oranye:

```jsx
<button 
  className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
  onClick={handleClick}
>
  {buttonText}
</button>
```

Tombol sekunder:

```jsx
<button 
  className="px-4 py-2 border border-red-300 text-red-600 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
  onClick={handleClick}
>
  {buttonText}
</button>
```

## Customers UI

### Customer List Page

Halaman daftar pelanggan dengan fitur pencarian dan filter:

![Customers List Page](../assets/customers-list.png)

#### Komponen Utama

1. **Horizontal Navigation**
   - Navigasi ke halaman Customers, Segments, Analytics
   - Item aktif dengan gradient merah-oranye

2. **Filter Bar**
   - Pencarian berdasarkan nama, email, atau telepon
   - Filter berdasarkan segment
   - Sorting berdasarkan nama, tanggal ditambahkan

3. **Customer Cards**
   - Card individual untuk setiap pelanggan
   - Badge segment
   - Tombol aksi (Lihat Detail, Edit, Hapus)

4. **Pagination**
   - Navigasi halaman dengan desain merah-oranye

### Customer Detail Page

Halaman detail pelanggan dengan multiple tab:

![Customer Detail Page](../assets/customer-detail.png)

#### Komponen Utama

1. **Profile Header**
   - Photo/avatar pelanggan
   - Informasi kontak utama

2. **Tab Navigation**
   - Info - Informasi dasar pelanggan
   - Notes - Catatan dan riwayat interaksi
   - Appointments - Riwayat dan jadwal appointment
   - Transactions - Riwayat transaksi

3. **Action Buttons**
   - Edit Profile
   - Add Note
   - Schedule Appointment

### Segment Management Page

Halaman pengelolaan segment pelanggan:

![Segment Management Page](../assets/segment-management.png)

#### Komponen Utama

1. **Segment List**
   - Card untuk setiap segment dengan jumlah anggota
   - Persentase pelanggan per segment

2. **Segment Detail**
   - Daftar anggota segment
   - Form edit segment
   - Kriteria auto-assign

## Schedules UI

### Schedule Calendar Page

Halaman kalender jadwal dengan view mingguan/bulanan:

![Schedule Calendar Page](../assets/schedule-calendar.png)

#### Komponen Utama

1. **Calendar View**
   - Toggle antara view mingguan dan bulanan
   - Indikator shift dengan kode warna

2. **Employee Filter**
   - Filter kalender berdasarkan karyawan
   - Filter berdasarkan peran karyawan

3. **Schedule Details**
   - Detail shift ketika jadwal diklik
   - Opsi untuk edit atau request exchange

### Appointment Management Page

Halaman pengelolaan appointment:

![Appointment Management Page](../assets/appointment-management.png)

#### Komponen Utama

1. **Appointment List**
   - Daftar appointment dengan status
   - Filter berdasarkan tanggal, karyawan, layanan

2. **Appointment Form**
   - Form untuk membuat appointment baru
   - Pemilihan pelanggan dengan pencarian
   - Pemilihan layanan dan karyawan
   - Pemilihan slot waktu yang tersedia

3. **Status Management**
   - Perubahan status (pending, confirmed, cancelled, completed)
   - Notifikasi untuk perubahan status

### Service Management Page

Halaman pengelolaan layanan:

![Service Management Page](../assets/service-management.png)

#### Komponen Utama

1. **Service List**
   - Card untuk setiap layanan dengan durasi dan harga
   - Status aktif/tidak aktif

2. **Service Form**
   - Form untuk menambah/edit layanan
   - Setting durasi dan harga
   - Pemilihan peran karyawan yang dibutuhkan

## Integrasi UI

### Customer with Appointments

UI untuk menampilkan pelanggan beserta appointment:

```jsx
<div className="bg-white border border-red-100 rounded-md shadow-sm p-6">
  <div className="flex items-start">
    <div className="flex-shrink-0">
      <div className="w-16 h-16 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white text-2xl font-bold">
        {customer.name.charAt(0)}
      </div>
    </div>
    <div className="ml-4 flex-1">
      <h2 className="text-xl font-semibold">{customer.name}</h2>
      <p className="text-gray-600">{customer.email}</p>
      <p className="text-gray-600">{customer.phone}</p>
      
      <div className="mt-2">
        {customer.segments.map(segment => (
          <span 
            key={segment.id} 
            className="inline-block bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs px-2 py-1 rounded-full mr-2"
          >
            {segment.name}
          </span>
        ))}
      </div>
      
      <div className="mt-6">
        <h3 className="text-lg font-medium mb-3">Appointments</h3>
        {customer.appointments.length > 0 ? (
          <div className="space-y-3">
            {customer.appointments.map(appointment => (
              <div 
                key={appointment.id} 
                className="border border-red-100 rounded-md p-4 hover:bg-red-50"
              >
                <div className="flex justify-between">
                  <div>
                    <h4 className="font-medium">{appointment.service.name}</h4>
                    <p className="text-sm text-gray-600">
                      {new Date(appointment.scheduled_date).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600">
                      with {appointment.employee.name}
                    </p>
                  </div>
                  <div>
                    <span className={`inline-block text-xs px-2 py-1 rounded-full ${
                      appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {appointment.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 italic">No appointments found</p>
        )}
      </div>
    </div>
  </div>
</div>
```

### Create Appointment with Customer Selection

Form untuk membuat appointment dengan pemilihan pelanggan:

```jsx
<div className="bg-white border border-red-100 rounded-md shadow-sm p-6">
  <h2 className="text-xl font-semibold mb-4">Create New Appointment</h2>
  
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">
      Customer
    </label>
    <div className="relative">
      <input
        type="text"
        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
        placeholder="Search customer by name, email or phone"
        value={customerSearch}
        onChange={handleCustomerSearchChange}
      />
      {customerSearchResults.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {customerSearchResults.map(customer => (
            <div
              key={customer.id}
              className="px-4 py-2 hover:bg-red-50 cursor-pointer"
              onClick={() => selectCustomer(customer)}
            >
              <div className="font-medium">{customer.name}</div>
              <div className="text-sm text-gray-600">{customer.phone}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
  
  {selectedCustomer && (
    <>
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Service
        </label>
        <select
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
          value={selectedService}
          onChange={handleServiceChange}
        >
          <option value="">Select a service</option>
          {services.map(service => (
            <option key={service.id} value={service.id}>
              {service.name} - {formatCurrency(service.price)} - {service.duration} min
            </option>
          ))}
        </select>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Date & Time
        </label>
        <input
          type="datetime-local"
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
          value={appointmentDate}
          onChange={handleDateChange}
        />
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Employee
        </label>
        <select
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
          value={selectedEmployee}
          onChange={handleEmployeeChange}
        >
          <option value="">Select an employee</option>
          {availableEmployees.map(employee => (
            <option key={employee.id} value={employee.id}>
              {employee.name} - {employee.role}
            </option>
          ))}
        </select>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes
        </label>
        <textarea
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
          rows="3"
          value={notes}
          onChange={handleNotesChange}
        ></textarea>
      </div>
      
      <div className="flex justify-end">
        <button
          type="button"
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md mr-2 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          onClick={handleCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          onClick={handleSubmit}
        >
          Create Appointment
        </button>
      </div>
    </>
  )}
</div>
```

## Responsivitas UI

FARMANESIA-EVO dirancang dengan pendekatan mobile-first untuk memastikan UI responsif di berbagai perangkat:

1. **Layout Responsif**
   - Card dan container menyesuaikan ukuran layar
   - Navigasi horizontal berubah menjadi dropdown pada layar kecil

2. **Media Queries**
   - Implementasi breakpoint standar dengan Tailwind CSS
   - Optimasi untuk mobile, tablet, dan desktop

3. **Optimasi Konten**
   - Prioritas informasi pada tampilan mobile
   - Progressive disclosure untuk detail tambahan pada layar kecil

```jsx
// Contoh komponen responsif dengan Tailwind CSS
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {customers.map(customer => (
    <div key={customer.id} className="bg-white border border-red-100 rounded-md shadow-sm p-4">
      <div className="flex flex-col sm:flex-row items-center sm:items-start">
        <div className="flex-shrink-0 mb-3 sm:mb-0">
          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white text-xl font-bold">
            {customer.name.charAt(0)}
          </div>
        </div>
        <div className="sm:ml-4 text-center sm:text-left">
          <h3 className="font-medium">{customer.name}</h3>
          <p className="text-sm text-gray-600">{customer.phone}</p>
        </div>
      </div>
    </div>
  ))}
</div>
```
