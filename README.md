# عادت‌نگار — هر روز، کمی بهتر

اپ وب (PWA) فارسی و راست‌به‌چپ برای ثبت عادت‌ها با تقویم شمسی. همه‌چیز روی همین مرورگر (localStorage) ذخیره می‌شود و آفلاین کار می‌کند.

## نسخه‌ی 1.4.0

- یک خانواده‌ی آیکن خطی در همه‌جا (جای ✓ ▾ ▲▼ ✎ ↺ ▶ ■ ⭐ و فلش‌های متنی).
- کاشی رنگی فقط برای ردیف عادت‌ها؛ در تنظیمات، آمار و برگه‌ها آیکن ساده کنار متن.
- صفحه‌ی امروز آرام‌تر: یک نوار اعلان زیر خلاصه (تایمر در حال اجرا ← جبران ← مرور جمعه ← فریز ← یادآور شب) با شمارنده برای دیدن بقیه؛ توقف تایمر با یک لمس.
- حذف شعار «به وقتِ خودت» از نوار بالا.
- رنگ پیشرفت یکدست (رنگ تأکید تم)؛ رنگ «کامل» فقط برای حالت‌های تمام‌شده.
- مقیاس تایپ ۴ پله‌ای (12/14/16/28) و دو وزن (400/700) با متغیرهای CSS.
- نقشه‌ی سال فقط نمایشی است؛ انتخاب روز از تقویم ماه.
- نشان‌ها: نشان‌های گرفته‌شده + نشان بعدی با پیشرفت؛ «همه‌ی نشان‌ها» در یک برگه.

## نسخه‌ی 1.3.1

- بازبینی طراحی و دسترس‌پذیری: کنتراست متن (WCAG AA) در هر دو تم، رنگ متن روی بخش پرشده‌ی ردیف عادت، اسم‌های بلند دوخطی، ناحیه‌ی لمس ۴۴ پیکسلی، برچسب برای همه‌ی فیلدها، برگه‌ها به‌صورت dialog با بستن از دستگیره و Esc، علامت +/− درست در راست‌به‌چپ، اعداد یکدست انگلیسی، فونت گوگل بدون مسدود کردن نمایش.

## امکانات نسخه‌ی 1.3.0

- **مرور هفتگی:** جمعه‌ها (آخر هفته‌ی شمسی) کارتی روی «امروز» ظاهر می‌شود؛ از «آمار» هم در دسترس است. نرخ تکمیل هفته، بهترین و ضعیف‌ترین عادت، رکوردهای پیاپی و سه سؤال کوتاه (چی خوب پیش رفت؟ / کجا گیر کردی؟ / هدف هفته‌ی بعد) برای هر هفته ذخیره می‌شود و مرورهای قبلی قابل دیدن‌اند.
- **عادت ترک (بد):** نوع جدید «ترک»؛ هر لغزش ثبت می‌شود و روز بدون لغزش روز پاک است. می‌شود هزینه‌ی هر بار (تومان) گذاشت یا آن را به یک دسته‌ی خرج در اپ «بودجه» وصل کرد تا «با ترکش X تومان نگه داشتی» نمایش داده شود. داده‌های بودجه (`bd-home-v1`) فقط خوانده می‌شوند.
- **کارت اشتراکی:** تصویر استوری ۱۰۸۰×۱۹۲۰ از هر عادت (رکورد پیاپی، ۳۰ روز اخیر) و از مرور هفته، با تم فعلی؛ روی گوشی با منوی اشتراک‌گذاری و در غیر این صورت دانلود.
- **همگام‌سازی آنلاین با Supabase:** از تنظیمات. اگر اپ «بودجه» روی همین دامنه همگام‌سازی را روشن کرده باشد، آدرس سرور و نشست ورود از همان خوانده می‌شود.

## راه‌اندازی همگام‌سازی (یک بار)

در Supabase › SQL Editor این را اجرا کن (در تنظیمات اپ هم دکمه‌ی کپی دارد):

```sql
-- Run once in Supabase › SQL Editor (habits app sync table)
create table if not exists public.habits_data (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  rev bigint not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.habits_data enable row level security;
drop policy if exists "habits_data_select_own" on public.habits_data;
drop policy if exists "habits_data_insert_own" on public.habits_data;
drop policy if exists "habits_data_update_own" on public.habits_data;
drop policy if exists "habits_data_delete_own" on public.habits_data;
create policy "habits_data_select_own" on public.habits_data for select to authenticated using (auth.uid() = user_id);
create policy "habits_data_insert_own" on public.habits_data for insert to authenticated with check (auth.uid() = user_id);
create policy "habits_data_update_own" on public.habits_data for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habits_data_delete_own" on public.habits_data for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.habits_data to authenticated;
```

بعد در تنظیمات › همگام‌سازی آنلاین، آدرس پروژه و کلید **anon public** را بزن (یا اگر در «بودجه» وارد شده‌ای، خودکار وصل می‌شود) و با ایمیل و رمز وارد شو.

هیچ کلید یا رمزی در این مخزن نیست؛ آدرس، کلید anon و نشست فقط در localStorage مرورگر خودت می‌ماند.

### نحوه‌ی ادغام

هر تکه‌ی داده (یک عادت، مقدار یک عادت در یک روز، یک یادداشت، یک مرور هفته، …) زمان آخرین تغییر خودش را دارد. در همگام‌سازی برای هر تکه نسخه‌ی جدیدتر برنده می‌شود و ثبت‌های روزانه‌ی دو دستگاه با هم جمع می‌شوند؛ حذف‌ها هم به‌صورت نشانه‌ی حذف منتقل می‌شوند. ردیف سرور با `rev` قفل خوش‌بینانه دارد تا دو دستگاه هم‌زمان روی هم ننویسند. آفلاین هم همه‌چیز محلی ذخیره می‌شود و بعداً همگام می‌شود.

## فونت

فونت Vazirmatn (مجوز SIL OFL 1.1) در `fonts/` همراه اپ است تا متن فارسی در حالت آفلاین و در کارت اشتراکی (canvas) روی iOS درست نمایش داده شود.
