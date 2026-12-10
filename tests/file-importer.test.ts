import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { openDatabase } from "@/lib/db/connection";
import { importFormationsFromFile } from "@/lib/ingestion/file-importer";
import { countFormations, queryFormations } from "@/lib/db/repository";

describe("Hybrid file importer (JSON & CSV)", () => {
  it("imports SSCASN JSON wrapper and CSV files idempotently", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "casnmap-test-"));
    const jsonFile = path.join(tmpDir, "dump.json");
    const csvFile = path.join(tmpDir, "dump.csv");

    fs.writeFileSync(
      jsonFile,
      JSON.stringify({
        code: 200,
        data: {
          data: [
            {
              formasi_id: "imp-json-1",
              ins_nm: "Pemerintah Kota Semarang",
              jabatan_nm: "Ahli Pertama - Analis Data",
              jp_nama: "CPNS",
              formasi_nm: "UMUM",
              lokasi_nm: "DINAS KOMUNIKASI DAN INFORMATIKA KOTA SEMARANG",
              pendidikan: "S-1 Sains Data / S-1 Statistika",
              jumlah_formasi: 5,
              jumlah_ms: 15,
              gaji_min: 6500000,
              gaji_max: 9000000,
            },
          ],
        },
      }),
      "utf-8"
    );

    fs.writeFileSync(
      csvFile,
      [
        'formasi_id,ins_nm,jabatan_nm,jp_nama,formasi_nm,lokasi_nm,pendidikan,jumlah_formasi,jumlah_pelamar,gaji_min,gaji_max',
        '"imp-csv-1","Pemerintah Kota Denpasar","Terampil - Bidan","PPPK Nakes","UMUM","DINAS KESEHATAN | PUSKESMAS DENPASAR SELATAN","D-III Kebidanan",4,12,5500000,7200000',
      ].join("\n"),
      "utf-8"
    );

    const db = openDatabase(":memory:");
    try {
      const r1 = await importFormationsFromFile(db, jsonFile);
      expect(r1.totalRead).toBe(1);
      expect(r1.upserted).toBe(1);

      // Re-importing same formasi_id updates idempotently without duplicate rows
      await importFormationsFromFile(db, jsonFile);
      expect(countFormations(db)).toBe(1);

      const r2 = await importFormationsFromFile(db, csvFile);
      expect(r2.totalRead).toBe(1);
      expect(countFormations(db)).toBe(2);

      const denpasar = queryFormations(db, {
        lat: -8.6705,
        lng: 115.2126,
        radiusKm: 15,
      });
      expect(denpasar.total).toBe(1);
      expect(denpasar.items[0].formasi_id).toBe("imp-csv-1");
    } finally {
      db.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
