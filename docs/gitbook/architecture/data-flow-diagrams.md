# Data Flow Diagram (DFD) FARMANESIA-EVO

## 1. Pendahuluan

Data Flow Diagram (DFD) menggambarkan aliran data di seluruh sistem FARMANESIA-EVO, memperlihatkan bagaimana data bergerak antara proses-proses utama, penyimpanan data, dan entitas eksternal. Dokumen ini menjelaskan DFD level 0 (Context Diagram) hingga DFD level 2 untuk proses utama.

## 2. Context Diagram (DFD Level 0)

Context Diagram menunjukkan sistem FARMANESIA-EVO secara keseluruhan dan interaksinya dengan entitas eksternal.

```
┌─────────────────┐                             ┌────────────────┐
│                 │  Login/Autentikasi          │                │
│                 │ ─────────────────────────>  │                │
│                 │                             │                │
│                 │  Profil Pengguna            │                │
│     Admin       │ <─────────────────────────  │                │
│                 │                             │                │
│                 │  Kelola Partner/User        │                │
│                 │ ─────────────────────────>  │                │
│                 │                             │                │
└─────────────────┘                             │                │
                                               │                │
┌─────────────────┐                             │                │
│                 │  Login/Autentikasi          │                │
│                 │ ─────────────────────────>  │                │
│                 │                             │                │
│                 │  Kelola Inventory           │                │
│   Pharmacist    │ ─────────────────────────>  │   FARMANESIA   │
│                 │                             │      EVO       │
│                 │  Data Stok/Produk           │                │
│                 │ <─────────────────────────  │                │
│                 │                             │                │
└─────────────────┘                             │                │
                                               │                │
┌─────────────────┐                             │                │
│                 │  Login/Autentikasi          │                │
│                 │ ─────────────────────────>  │                │
│                 │                             │                │
│                 │  Kelola Transaksi           │                │
│     Cashier     │ ─────────────────────────>  │                │
│                 │                             │                │
│                 │  Data Penjualan             │                │
│                 │ <─────────────────────────  │                │
│                 │                             │                │
└─────────────────┘                             │                │
                                               │                │
┌─────────────────┐                             │                │
│                 │  Login/Autentikasi          │                │
│                 │ ─────────────────────────>  │                │
│                 │                             │                │
│                 │  Invoice & Subscription     │                │
│  Partner Admin  │ <─────────────────────────  │                │
│                 │                             │                │
│                 │  Pembayaran                 │                │
│                 │ ─────────────────────────>  │                │
│                 │                             │                │
└─────────────────┘                             └────────────────┘
                                                     │  ▲
                                                     │  │
                                                     ▼  │
┌─────────────────┐                             ┌────────────────┐
│                 │                             │                │
│  Payment Gateway│ <─────────────────────────> │  External APIs │
│                 │                             │                │
└─────────────────┘                             └────────────────┘
```

## 3. DFD Level 1

DFD Level 1 memecah sistem menjadi subsistem utama dan menunjukkan aliran data antar subsistem.

```
┌────────────┐          ┌─────────────────┐          ┌─────────────┐
│            │          │                 │          │             │
│  External  │          │   Authentication│          │  User Data  │
│  Entities  │◄────────►│     System      │◄────────►│  Storage    │
│            │          │                 │          │             │
└────────────┘          └─────────────────┘          └─────────────┘
     ▲                         │                           ▲
     │                         │                           │
     │                         ▼                           │
     │                 ┌─────────────────┐                 │
     │                 │                 │                 │
     └────────────────►│  User & Partner │─────────────────┘
     │                 │   Management    │                 │
     │                 │                 │                 │
     │                 └─────────────────┘                 │
     │                         │                           │
     │                         │                           │
     │                         ▼                           │
┌────┴───────┐          ┌─────────────────┐          ┌─────┴───────┐
│            │          │                 │          │             │
│ Inventory  │◄────────►│    Inventory    │◄────────►│ Product &   │
│ Management │          │     System      │          │ Stock Data  │
│            │          │                 │          │             │
└────────────┘          └─────────────────┘          └─────────────┘
     ▲                         │                           ▲
     │                         │                           │
     │                         ▼                           │
     │                 ┌─────────────────┐                 │
     │                 │                 │                 │
     └────────────────►│  Point of Sale  │─────────────────┘
     │                 │     System      │                 │
     │                 │                 │                 │
     │                 └─────────────────┘                 │
     │                         │                           │
     │                         │                           │
     │                         ▼                           │
┌────┴───────┐          ┌─────────────────┐          ┌─────┴───────┐
│            │          │                 │          │             │
│  Billing   │◄────────►│    Billing &    │◄────────►│ Invoice &   │
│   System   │          │   Subscription  │          │Subscription │
│            │          │                 │          │    Data     │
└────────────┘          └─────────────────┘          └─────────────┘
     ▲                         │                           ▲
     │                         │                           │
     │                         ▼                           │
     │                 ┌─────────────────┐                 │
     │                 │                 │                 │
     └────────────────►│  Finance System │─────────────────┘
                      │                 │
                      └─────────────────┘
                             │
                             │
                             ▼
                      ┌─────────────────┐
                      │                 │
                      │  External APIs  │
                      │                 │
                      └─────────────────┘
```

## 4. DFD Level 2 - Proses Billing & Subscription

DFD Level 2 untuk sistem Billing & Subscription menunjukkan detail aliran data dalam modul Billing.

```
                      ┌────────────────┐
                      │                │
┌───────────┐         │   Partner &    │         ┌───────────┐
│           │         │   Subscription │         │           │
│  Partner  │◄───────►│     Data       │◄───────►│  Partner  │
│  Admin    │         │                │         │ Database  │
│           │         └────────────────┘         │           │
└───────────┘                │  ▲               └───────────┘
      │                      │  │                     ▲
      │                      ▼  │                     │
      │              ┌────────────────┐               │
      │              │                │               │
      └─────────────►│  Subscription  │───────────────┘
      │              │   Management   │               │
      │              │                │               │
      │              └────────────────┘               │
      │                      │  ▲                     │
      │                      │  │                     │
      │                      ▼  │                     ▼
      │              ┌────────────────┐         ┌───────────┐
      │              │                │         │           │
      └─────────────►│   Free Trial   │◄───────►│Invoice &  │
      │              │   Management   │         │Subscription│
      │              │                │         │ Database  │
      │              └────────────────┘         │           │
      │                      │  ▲               └───────────┘
      │                      │  │                     ▲
      │                      ▼  │                     │
      │              ┌────────────────┐               │
      │              │                │               │
      └─────────────►│    Invoice     │───────────────┘
      │              │   Generation   │               │
      │              │                │               │
      │              └────────────────┘               │
      │                      │  ▲                     │
      │                      │  │                     │
      │                      ▼  │                     ▼
      │              ┌────────────────┐         ┌───────────┐
      │              │                │         │           │
      └─────────────►│    Payment     │◄───────►│ Payment   │
                    │   Processing   │         │  Logs     │
                    │                │         │           │
                    └────────────────┘         └───────────┘
                            │  ▲
                            │  │
                            ▼  │
                    ┌────────────────┐
                    │                │
                    │    Payment     │
                    │    Gateway     │
                    │                │
                    └────────────────┘
```

## 5. Aliran Proses Subscription

### 5.1. Proses Registrasi Free Trial

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Create   │     │  Validate  │     │ Create Free│     │  Send Trial│
│  Partner   │────►│   Data     │────►│   Trial    │────►│Confirmation│
│            │     │            │     │            │     │            │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
                                           │
                                           ▼
                                     ┌────────────┐
                                     │            │
                                     │ Schedule   │
                                     │Trial End   │
                                     │Notification│
                                     │            │
                                     └────────────┘
```

### 5.2. Proses Konversi Trial ke Paid Subscription

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Select   │     │   Choose   │     │  Generate  │     │  Process   │
│  Convert   │────►│Package &   │────►│   Invoice  │────►│  Payment   │
│   Trial    │     │   Period   │     │            │     │            │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
                                                              │
                                                              ▼
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Send     │     │   Update   │     │   Create   │◄────┤   Payment  │
│Confirmation│◄────┤  Trial to  │◄────┤Subscription│     │  Success   │
│   Email    │     │ Converted  │     │   Record   │     │            │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
```

### 5.3. Proses Renewal Subscription

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│  Check for │     │  Generate  │     │    Send    │     │ Automatic  │
│Subscriptions│────►│  Renewal   │────►│ Renewal    │────►│Payment     │
│Expiring Soon│     │  Invoice   │     │Notification│     │(if enabled)│
└────────────┘     └────────────┘     └────────────┘     └────────────┘
                                                              │
                                                              ▼
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Send     │     │   Update   │     │   Extend   │◄────┤  Payment   │
│Confirmation│◄────┤  Invoice   │◄────┤Subscription│     │ Processing │
│   Email    │     │  to Paid   │     │Period      │     │            │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
```

## 6. Aliran Proses Pembayaran Invoice

### 6.1. Payment Gateway Flow

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Select   │     │   Choose   │     │Initialize  │     │  Redirect  │
│   Invoice  │────►│  Payment   │────►│  Payment   │────►│ to Payment │
│            │     │   Method   │     │   Gateway  │     │   Gateway  │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
                                                              │
                                                              ▼
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Update   │     │   Process  │     │  Receive   │◄────┤   User     │
│  Invoice   │◄────┤  Webhook   │◄────┤  Payment   │     │  Completes │
│   Status   │     │Notification│     │Notification│     │   Payment  │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
      │
      ▼
┌────────────┐     ┌────────────┐
│            │     │            │
│   Update   │     │    Send    │
│Subscription│────►│Confirmation│
│   Status   │     │   Email    │
└────────────┘     └────────────┘
```

### 6.2. Manual Payment Flow

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Select   │     │  Download  │     │   Make     │     │   Upload   │
│   Invoice  │────►│   Invoice  │────►│  Payment   │────►│   Payment  │
│            │     │    PDF     │     │ via Bank   │     │    Proof   │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
                                                              │
                                                              ▼
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Update   │     │   Verify   │     │   Review   │◄────┤   Admin    │
│  Invoice   │◄────┤   Payment  │◄────┤   Payment  │     │  Receives  │
│   Status   │     │    Info    │     │    Proof   │     │Notification│
└────────────┘     └────────────┘     └────────────┘     └────────────┘
      │
      ▼
┌────────────┐     ┌────────────┐
│            │     │            │
│   Update   │     │    Send    │
│Subscription│────►│Confirmation│
│   Status   │     │   Email    │
└────────────┘     └────────────┘
```

## 7. Aliran Proses Upgrade/Downgrade Paket

### 7.1. Upgrade Subscription

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Request  │     │   Select   │     │  Calculate │     │  Generate  │
│  Upgrade   │────►│New Package │────►│Pro-rata    │────►│  Upgrade   │
│            │     │            │     │  Payment   │     │  Invoice   │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
                                                              │
                                                              ▼
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Update   │     │   Process  │     │   Make     │◄────┤   Send     │
│Subscription│◄────┤   Upgrade  │◄────┤  Payment   │     │  Upgrade   │
│  Package   │     │            │     │            │     │Notification│
└────────────┘     └────────────┘     └────────────┘     └────────────┘
```

### 7.2. Downgrade Subscription

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Request  │     │   Select   │     │  Validate  │     │   Confirm  │
│  Downgrade │────►│New Package │────►│ Eligibility│────►│  Downgrade │
│            │     │            │     │            │     │  Request   │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
                                                              │
                                                              ▼
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Schedule │     │    Send    │     │   Schedule │◄────┤   Record   │
│ Downgrade  │◄────┤ Confirmation│◄───┤  Downgrade │     │ Downgrade  │
│   Date     │     │   Email    │     │   Process  │     │  Request   │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
```

## 8. Aliran Proses Peringkat Kredit

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Collect  │     │ Calculate  │     │  Calculate │     │  Generate  │
│  Financial │────►│  Financial │────►│ Credit     │────►│   Credit   │
│    Data    │     │  Metrics   │     │  Score     │     │   Report   │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
      ▲                                                        │
      │                                                        ▼
      │                                                  ┌────────────┐
      │                                                  │            │
      │                                                  │   Store    │
      │                                                  │  Credit    │
      │                                                  │   Rating   │
      │                                                  └────────────┘
      │                                                        │
      │                                                        ▼
┌─────┴────┐      ┌────────────┐     ┌────────────┐     ┌────────────┐
│          │      │            │     │            │     │            │
│Transaction│◄────┤  Financial │◄────┤   Update   │◄────┤   Notify   │
│  History  │     │   History  │     │Credit Score│     │ Stakeholders│
│          │      │            │     │            │     │            │
└──────────┘      └────────────┘     └────────────┘     └────────────┘
```

## 9. Aliran Proses Point of Sale (POS)

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Scan or  │     │    Add     │     │ Apply Disc.│     │  Calculate │
│  Search    │────►│  Product   │────►│& Promotions│────►│   Total    │
│  Product   │     │  to Cart   │     │            │     │            │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
                          ▲                                    │
                          │                                    ▼
                          │                              ┌────────────┐
                          │                              │            │
                          └──────────────────────────────┤   Modify   │
                                                         │  Quantity  │
                                                         │            │
                                                         └────────────┘
                                                              │
                                                              ▼
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Print    │     │   Update   │     │  Process   │◄────┤   Select   │
│  Receipt   │◄────┤  Inventory │◄────┤  Payment   │     │  Payment   │
│            │     │            │     │            │     │   Method   │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
      │
      ▼
┌────────────┐     ┌────────────┐
│            │     │            │
│   Record   │     │   Update   │
│Transaction │────►│ Financial  │
│            │     │  Records   │
└────────────┘     └────────────┘
```

## 10. Aliran Proses Inventory Management

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│    Add     │     │   Update   │     │   Set      │     │   Set      │
│New Product │────►│  Product   │────►│Pricing     │────►│Stock Levels│
│            │     │Information │     │Information │     │            │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
                                                              │
                                                              ▼
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│   Generate │     │  Receive   │     │   Update   │◄────┤  Purchase  │
│Stock Reports│◄───┤   Stock    │◄────┤  Inventory │     │   Order    │
│            │     │            │     │            │     │            │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
      │
      ▼
┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │
│Check Stock │     │ Generate   │     │   Process  │
│ Alerts     │────►│Purchase    │────►│  Inventory │
│            │     │Order       │     │Adjustments │
└────────────┘     └────────────┘     └────────────┘
```

## 11. Integrasi DFD dengan Sistem Eksternal

```
┌────────────────────────────────────────────────────────────────────┐
│                                                                    │
│                       FARMANESIA-EVO SYSTEM                        │
│                                                                    │
│  ┌────────────┐    ┌────────────┐    ┌────────────┐                │
│  │            │    │            │    │            │                │
│  │  Billing   │    │  Payment   │    │ Notification│               │
│  │  Module    │◄──►│  Module    │◄──►│  Module    │                │
│  │            │    │            │    │            │                │
│  └────────────┘    └────────────┘    └────────────┘                │
│        ▲                 ▲                 ▲                       │
└────────┼─────────────────┼─────────────────┼───────────────────────┘
         │                 │                 │
         ▼                 ▼                 ▼
┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │
│  Midtrans  │     │   Bank     │     │   Email    │
│  Payment   │     │  Transfer  │     │  Service   │
│  Gateway   │     │  System    │     │            │
└────────────┘     └────────────┘     └────────────┘
```

## 12. DFD untuk Credit Rating System

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│            │     │            │     │            │     │            │
│  Financial │     │  Payment   │     │ Inventory  │     │Transaction │
│   Module   │────►│   History  │────►│ Turnover   │────►│  History   │
│            │     │            │     │            │     │            │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
      │                 │                 │                    │
      │                 │                 │                    │
      ▼                 ▼                 ▼                    ▼
┌────────────────────────────────────────────────────────────────────┐
│                                                                    │
│                     CREDIT RATING ENGINE                           │
│                                                                    │
│  ┌────────────┐    ┌────────────┐    ┌────────────┐                │
│  │            │    │            │    │            │                │
│  │  Financial │    │  Business  │    │ Historical │                │
│  │   Metrics  │◄──►│  Analysis  │◄──►│  Analysis  │                │
│  │            │    │            │    │            │                │
│  └────────────┘    └────────────┘    └────────────┘                │
│        │                 │                 │                       │
│        └─────────────────┼─────────────────┘                       │
│                          │                                         │
│                          ▼                                         │
│                   ┌────────────┐                                   │
│                   │            │                                   │
│                   │ Credit Score│                                  │
│                   │ Calculation │                                  │
│                   │            │                                   │
│                   └────────────┘                                   │
│                          │                                         │
└──────────────────────────┼─────────────────────────────────────────┘
                           │
                           ▼
                    ┌────────────┐
                    │            │
                    │  Partner   │
                    │Credit Rating│
                    │            │
                    └────────────┘
```

Dengan Data Flow Diagram di atas, Anda dapat memahami aliran data pada semua proses bisnis utama di FARMANESIA-EVO, serta bagaimana data mengalir antara berbagai modul dan sistem eksternal.
