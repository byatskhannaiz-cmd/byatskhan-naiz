create table public.lesson_reports (
 id uuid primary key, grade integer not null check(grade between 1 and 5),
 topic text not null check(length(topic) between 1 and 120),
 exercise text not null check(length(exercise) between 1 and 180),
 kind text not null check(kind in ('open','audio','answer','text','other')),
 created_at timestamptz not null default now()
);
alter table public.lesson_reports enable row level security;
revoke all on public.lesson_reports from public,anon,authenticated;
create function public.report_lesson(p_id uuid,p_grade integer,p_topic text,p_exercise text,p_kind text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 insert into public.lesson_reports(id,grade,topic,exercise,kind)
 values(p_id,p_grade,p_topic,p_exercise,p_kind) on conflict(id) do nothing;
 return true;
end; $$;
revoke all on function public.report_lesson(uuid,integer,text,text,text) from public;
grant execute on function public.report_lesson(uuid,integer,text,text,text) to anon,authenticated;