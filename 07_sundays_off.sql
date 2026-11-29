-- Run once in Supabase > SQL Editor (safe to run again).
-- Every Sunday is a day off: nobody is marked absent on a Sunday, and Sunday does not lower the performance score.

-- 1) Put every Sunday (2026 to 2030) in the holidays list. The app already turns holidays into "Day off" for everyone.
insert into public.holidays (day, name)
select d::date, 'Sunday'
from generate_series(date '2026-01-04', date '2030-12-29', interval '7 days') as d
on conflict (day) do nothing;

-- 2) Past Sundays: people marked "absent" become "Day off". People who worked on a Sunday keep their record.
update public.attendance
   set status = 'dayoff'
 where extract(isodow from day) = 7
   and status = 'absent';

-- 3) Check: how many Sundays are in the list, and how many Sunday absences are left (should be 0)
select (select count(*) from public.holidays where extract(isodow from day) = 7) as sundays_in_list,
       (select count(*) from public.attendance where extract(isodow from day) = 7 and status = 'absent') as sunday_absent_left;
