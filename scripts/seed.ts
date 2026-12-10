import { openDatabase, getDefaultDatabasePath } from "../src/lib/db/connection";
import { seedDatabase } from "../src/lib/db/ensure-seeded";

async function main() {
  const force = process.argv.includes("--force");
  const dbPath = getDefaultDatabasePath();
  console.log(`[CASNMap] Membuka database SQLite: ${dbPath}`);
  const db = openDatabase(dbPath);
  try {
    const result = await seedDatabase(db, { force });
    if (result.skipped) {
      console.log(
        "[CASNMap] Database sudah berisi data. Gunakan flag --force untuk memperbarui data seed."
      );
    } else {
      console.log(
        `[CASNMap] Berhasil mengisi ${result.upserted} formasi realistis lintas Indonesia ke SQLite.`
      );
    }
  } finally {
    db.close();
  }
}

main().catch((err) => {
  console.error("[CASNMap] Gagal menjalankan seed:", err);
  process.exit(1);
});
