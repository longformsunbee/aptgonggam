-- 2026-12-13 해결 요약 칸 추가 (문제 / 해결 방법 / 걸린 기간 / 참고 규정)
-- Supabase → SQL Editor 에 이 파일 내용을 그대로 붙여 넣고 Run 을 한 번 누르세요. 여러 번 실행해도 괜찮아요.
-- 같은 내용이 supabase/schema.sql 에도 들어 있어요.

alter table public.posts add column if not exists res_problem text check (res_problem is null or char_length(res_problem) <= 500);
alter table public.posts add column if not exists res_duration text check (res_duration is null or char_length(res_duration) <= 50);
alter table public.posts add column if not exists res_reference text check (res_reference is null or char_length(res_reference) <= 500);

drop function if exists public.admin_set_status(bigint, text, text);
create or replace function public.admin_set_status(p_post bigint, p_status text, p_resolution text,
  p_problem text default null, p_duration text default null, p_reference text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception '운영진만 할 수 있어요.'; end if;
  if p_status not in ('gathering', 'solving', 'solved') then raise exception '알 수 없는 단계예요.'; end if;
  if p_status = 'solved' and char_length(btrim(coalesce(p_resolution, ''))) < 10 then
    raise exception '해결 요약을 10자 이상 적어 주세요.';
  end if;
  update posts set status = p_status,
    resolution = nullif(btrim(coalesce(p_resolution, '')), ''),
    res_problem = nullif(btrim(coalesce(p_problem, '')), ''),
    res_duration = nullif(btrim(coalesce(p_duration, '')), ''),
    res_reference = nullif(btrim(coalesce(p_reference, '')), ''),
    solved_at = case when p_status = 'solved' then coalesce(solved_at, now()) else null end
  where id = p_post;
end $$;

revoke execute on function public.admin_set_status from public, anon;
grant execute on function public.admin_set_status to authenticated;

-- 화면이 새 칸을 바로 읽도록 API 정보를 새로 고친다.
notify pgrst, 'reload schema';
