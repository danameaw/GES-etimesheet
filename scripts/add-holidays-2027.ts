/**
 * เพิ่มวันหยุดประจำปี 2570 (ประกาศกลุ่มบริษัทกัลฟ์ ฉบับที่ 20/2569)
 * + วันหยุดพิเศษ 16 ธ.ค. 2569 (พระราชพิธีถวายพระเพลิงพระบรมศพ สมเด็จพระนางเจ้าสิริกิติ์)
 * แล้ว backfill ชั่วโมง Holiday ให้ timesheet ที่มีอยู่แล้ว (เหมือนเพิ่มผ่านหน้า Manage)
 *
 *   TS_NODE_BASEURL=. TS_NODE_TRANSPILE_ONLY=1 TS_NODE_COMPILER_OPTIONS='{"module":"CommonJS","moduleResolution":"node"}' \
 *     npx ts-node -r tsconfig-paths/register scripts/add-holidays-2027.ts
 *
 * รันซ้ำได้ — วันที่มีอยู่แล้วจะข้าม
 */
import "dotenv/config";
import { prisma } from "@/lib/prisma";
import { backfillHoliday } from "@/lib/holiday-backfill";

const HOLIDAYS: [string, string][] = [
  ["2026-12-16", "Special Public Holiday for the Royal Cremation Ceremony of Queen Sirikit"],
  ["2027-01-01", "New Year's Day"],
  ["2027-02-22", "Substitution for Makha Bucha Day"],
  ["2027-04-06", "Chakri Memorial Day"],
  ["2027-04-13", "Songkran Festival"],
  ["2027-04-14", "Songkran Festival"],
  ["2027-04-15", "Songkran Festival"],
  ["2027-05-03", "Substitution for National Labor Day"],
  ["2027-05-04", "Coronation Day"],
  ["2027-05-20", "Visakha Bucha Day"],
  ["2027-06-03", "H.M. Queen Suthida's Birthday"],
  ["2027-07-19", "Substitution for Asarnha Bucha Day"],
  ["2027-07-28", "H.M. King Maha Vajiralongkorn's Birthday"],
  ["2027-08-12", "H.M. Queen Sirikit the Queen Mother's Birthday Anniversary and National Mother's Day"],
  ["2027-10-13", "H.M. King Bhumibol Adulyadej the Great Memorial Day"],
  ["2027-10-25", "Substitution for King Chulalongkorn the Great Memorial Day"],
  ["2027-12-06", "Substitution for King Bhumibol's Birthday"],
  ["2027-12-10", "Constitution Day"],
  ["2027-12-31", "New Year's Eve"],
];

(async () => {
  for (const [date, name] of HOLIDAYS) {
    const d = new Date(date + "T00:00:00.000Z");
    const exists = await prisma.holiday.findFirst({ where: { date: d } });
    if (exists) { console.log(`skip  ${date} (มีแล้ว: ${exists.name})`); continue; }

    await prisma.holiday.create({ data: { date: d, name, type: "public_holiday" } });
    const b = await backfillHoliday(date);
    const filled = Object.values(b.filled).reduce((s, n) => s + n, 0);
    console.log(`added ${date} ${name} — backfill ${filled}/${b.timesheets} timesheets${b.skipped ? ` (${b.skipped})` : ""}`);
  }
  await prisma.$disconnect();
})();
