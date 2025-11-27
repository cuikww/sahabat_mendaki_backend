export class CashflowStatsDto {
  totalRevenue: number;     // Pendapatan kotor (semua status settled/confirmed)
  pendingRevenue: number;   // Potensi pendapatan (status pending)
  totalBookings: number;    // Jumlah transaksi
  completedBookings: number;// Jumlah transaksi sukses
  recentTransactions: any[];// List transaksi terakhir
}