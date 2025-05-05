import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface): Promise<void> {
  try {
    // Buat tabel finance_billing_transactions
    await queryInterface.createTable('finance_billing_transactions', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      financeEntryId: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'ID entri pada buku besar keuangan',
      },
      billingInvoiceId: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'ID invoice pada modul billing',
      },
      amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        comment: 'Jumlah transaksi',
      },
      transactionType: {
        type: DataTypes.ENUM('payment', 'refund', 'adjustment'),
        allowNull: false,
        comment: 'Jenis transaksi: pembayaran, pengembalian, atau penyesuaian',
      },
      transactionDate: {
        type: DataTypes.DATE,
        allowNull: false,
        comment: 'Tanggal transaksi',
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Deskripsi transaksi',
      },
      status: {
        type: DataTypes.ENUM('pending', 'completed', 'canceled'),
        allowNull: false,
        defaultValue: 'pending',
        comment: 'Status transaksi',
      },
      tenantId: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'ID tenant',
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    });

    // Tambahkan indeks pada tabel
    await queryInterface.addIndex('finance_billing_transactions', ['tenantId'], {
      name: 'fin_bill_tenant_idx',
    });
    await queryInterface.addIndex('finance_billing_transactions', ['billingInvoiceId'], {
      name: 'fin_bill_invoice_idx',
    });
    await queryInterface.addIndex('finance_billing_transactions', ['financeEntryId'], {
      name: 'fin_bill_finance_entry_idx',
    });

    console.log('✅ Migrasi tabel finance_billing_transactions berhasil');
  } catch (error) {
    console.error('❌ Error saat migrasi finance_billing_transactions:', error);
    throw error;
  }
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  try {
    // Hapus tabel finance_billing_transactions
    await queryInterface.dropTable('finance_billing_transactions');
    console.log('✅ Rollback migrasi finance_billing_transactions berhasil');
  } catch (error) {
    console.error('❌ Error saat rollback migrasi finance_billing_transactions:', error);
    throw error;
  }
}
