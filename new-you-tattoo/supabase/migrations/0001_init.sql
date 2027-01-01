-- New You Tattoo: schema, row level security, moderation.
-- Rule of thumb: the client is never trusted. Every privilege is enforced here.

create type public.member_role as enum
  ('member','apprentice','artist','mentor','studio','guardian','educator','oversight');
create type public.review_status as enum ('pending','approved','rejected');
create type public.report_target as enum ('post','reply','profile','mentor','intro','guide','video');

create table public.staff (
  user_id uuid primary key references auth.users on delete cascade
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 40),
  role public.member_role not null default 'member',
  state char(2) not null default 'MO' check (state ~ '^[A-Z]{2}$'),
  city text not null default '' check (char_length(city) <= 60),
  bio text not null default '' check (char_length(bio) <= 500),
  verified boolean not null default false,
  suspended boolean not null default false,
  agreed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  requested_role public.member_role not null,
  license_state char(2) not null default 'MO' check (license_state ~ '^[A-Z]{2}$'),
  license_number text not null default '' check (char_length(license_number) <= 40),
  work_email text not null default '' check (char_length(work_email) <= 120),
  note text not null default '' check (char_length(note) <= 500),
  status public.review_status not null default 'pending',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  check (requested_role in ('artist','mentor','studio','educator','oversight')),
  check (requested_role <> 'oversight' or work_email ~* '^[^@\s]+@(([a-z0-9-]+\.)+gov|([a-z0-9-]+\.)*state\.[a-z]{2}\.us)$'),
  check (requested_role not in ('artist','mentor','studio') or license_number <> '')
);
create unique index one_pending_verification on public.verifications (user_id) where status = 'pending';

create table public.mentor_listings (
  user_id uuid primary key references public.profiles on delete cascade,
  headline text not null check (char_length(headline) between 10 and 100),
  about text not null check (char_length(about) between 40 and 2000),
  disciplines text[] not null check (cardinality(disciplines) > 0 and disciplines <@ array['tattoo','piercing','branding']),
  styles text not null default '' check (char_length(styles) <= 200),
  expectations text not null default '' check (char_length(expectations) <= 1000),
  studio text not null default '' check (char_length(studio) <= 80),
  city text not null check (char_length(city) between 2 and 60),
  state char(2) not null check (state ~ '^[A-Z]{2}$'),
  website text not null default '' check (website = '' or (website ~* '^https://' and char_length(website) <= 200)),
  accepting boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.intros (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles on delete cascade,
  mentor_id uuid not null references public.mentor_listings on delete cascade,
  message text not null check (char_length(message) between 40 and 1500),
  contact text not null check (char_length(contact) between 5 and 120),
  status text not null default 'sent' check (status in ('sent','accepted','declined')),
  reply text not null default '' check (char_length(reply) <= 1500),
  created_at timestamptz not null default now(),
  unique (sender_id, mentor_id),
  check (sender_id <> mentor_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles on delete cascade,
  category text not null check (category in ('apprenticeship','technique','missouri','parents','business','gear','local')),
  title text not null check (char_length(btrim(title)) between 5 and 120),
  body text not null check (char_length(btrim(body)) between 10 and 5000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index posts_recent on public.posts (created_at desc);

create table public.replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts on delete cascade,
  author_id uuid not null references public.profiles on delete cascade,
  body text not null check (char_length(btrim(body)) between 2 and 3000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index replies_by_post on public.replies (post_id, created_at);

create table public.blocks (
  blocker_id uuid not null references public.profiles on delete cascade,
  blocked_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles on delete set null,
  target_type public.report_target not null,
  target_id text not null check (char_length(target_id) <= 80),
  reason text not null check (char_length(reason) between 2 and 60),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','dismissed','actioned')),
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 140),
  creator text not null check (char_length(creator) between 2 and 80),
  url text not null unique check (url ~* '^https://(www\.)?(youtube\.com|youtu\.be|vimeo\.com)/'),
  topic text not null check (topic in ('hygiene','technique','drawing','apprenticeship','aftercare','newyou')),
  why text not null default '' check (char_length(why) <= 300),
  created_at timestamptz not null default now()
);

create table public.practice_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  day date not null,
  discipline text not null check (discipline in ('tattoo','piercing','branding')),
  hours numeric(4,2) not null check (hours >= 0 and hours <= 16),
  procedures int not null default 0 check (procedures between 0 and 30),
  supervisor text not null default '' check (char_length(supervisor) <= 80),
  notes text not null default '' check (char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  check (hours > 0 or procedures > 0)
);
create index practice_logs_user on public.practice_logs (user_id, day desc);

-- Lower-case regular expressions, matched on word boundaries. Extend from the SQL editor.
create table public.blocked_terms (pattern text primary key);

-- ---------- helpers ----------
create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.staff where user_id = auth.uid()) $$;

create function public.can_post() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = auth.uid() and not suspended) $$;

create function public.i_blocked(other uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.blocks where blocker_id = auth.uid() and blocked_id = other) $$;

create function public.blocked_me(other uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.blocks where blocker_id = other and blocked_id = auth.uid()) $$;

create function public.listing_visible(owner uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = owner and verified and not suspended
                  and role in ('artist','mentor','studio')) $$;

create function public.assert_clean(txt text) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if exists (select 1 from public.blocked_terms t where lower(txt) ~ ('\m(' || t.pattern || ')\M')) then
    raise exception 'That wording is not allowed here. Please rephrase it.' using errcode = 'P0001';
  end if;
end $$;

-- ---------- triggers ----------
create function public.on_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb); r text := coalesce(m->>'role','member');
begin
  if coalesce(m->>'adult','') <> 'true' or coalesce(m->>'agreed','') <> 'true' then
    raise exception 'Members must be 18 or older and accept the community rules.';
  end if;
  -- Oversight is never self-assigned: it is granted by staff after verification.
  if r = 'oversight' or r not in (select unnest(enum_range(null::public.member_role))::text) then r := 'member'; end if;
  perform public.assert_clean(coalesce(m->>'display_name',''));
  insert into public.profiles (id, display_name, role, state)
  values (new.id, btrim(m->>'display_name'), r::public.member_role, coalesce(m->>'state','MO'));
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function public.on_signup();

create function public.guard_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if current_setting('app.trusted', true) is distinct from 'on' then
    if new.role = 'oversight' and old.role <> 'oversight' then
      raise exception 'Oversight access is granted after verification.';
    end if;
    perform public.assert_clean(new.display_name || ' ' || new.bio || ' ' || new.city);
    -- A badge vouches for a specific name and role, so changing either one clears it.
    if (new.role, new.display_name) is distinct from (old.role, old.display_name) then
      new.verified := false;
      if old.role = 'oversight' then new.role := 'member'; end if;
    end if;
  end if;
  return new;
end $$;
create trigger guard_profile before update on public.profiles for each row execute function public.guard_profile();

create function public.guard_content() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if tg_table_name = 'posts' then
    perform public.assert_clean(new.title || ' ' || new.body);
    select count(*) into n from public.posts where author_id = new.author_id and created_at > now() - interval '1 hour';
    if n >= 5 then raise exception 'You have posted a lot this hour. Please try again later.'; end if;
  elsif tg_table_name = 'replies' then
    perform public.assert_clean(new.body);
    select count(*) into n from public.replies where author_id = new.author_id and created_at > now() - interval '1 hour';
    if n >= 30 then raise exception 'You have replied a lot this hour. Please try again later.'; end if;
  elsif tg_table_name = 'mentor_listings' then
    perform public.assert_clean(concat_ws(' ', new.headline, new.about, new.styles, new.expectations, new.studio, new.city));
    new.updated_at := now();
  elsif tg_table_name = 'intros' then
    perform public.assert_clean(new.message || ' ' || new.reply);
    if tg_op = 'INSERT' then
      select count(*) into n from public.intros where sender_id = new.sender_id and created_at > now() - interval '1 day';
      if n >= 5 then raise exception 'You can contact five mentors a day.'; end if;
    end if;
  end if;
  return new;
end $$;
create trigger guard_posts before insert on public.posts for each row execute function public.guard_content();
create trigger guard_replies before insert on public.replies for each row execute function public.guard_content();
create trigger guard_listings before insert or update on public.mentor_listings for each row execute function public.guard_content();
create trigger guard_intros before insert or update on public.intros for each row execute function public.guard_content();

-- Three different members reporting the same post or reply hides it until staff look.
create function public.auto_hide() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if new.target_type not in ('post','reply') then return new; end if;
  select count(distinct reporter_id) into n from public.reports
   where target_type = new.target_type and target_id = new.target_id and status = 'open';
  if n >= 3 then
    if new.target_type = 'post' then update public.posts set hidden = true where id::text = new.target_id;
    else update public.replies set hidden = true where id::text = new.target_id; end if;
  end if;
  return new;
end $$;
create trigger auto_hide after insert on public.reports for each row execute function public.auto_hide();

-- ---------- RPCs ----------
create function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  delete from auth.users where id = auth.uid();   -- everything else cascades
end $$;

create function public.review_verification(vid uuid, approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.verifications;
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  update public.verifications set status = case when approve then 'approved' else 'rejected' end::public.review_status,
         reviewed_at = now() where id = vid and status = 'pending' returning * into v;
  if v.id is null then raise exception 'Already reviewed'; end if;
  if approve then
    perform set_config('app.trusted','on',true);
    update public.profiles set role = v.requested_role, verified = true where id = v.user_id;
    perform set_config('app.trusted','off',true);
  end if;
end $$;

create function public.report_queue()
returns table (id uuid, target_type public.report_target, target_id text, reason text, details text,
               created_at timestamptz, excerpt text, author_id uuid, author_name text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  return query
  select r.id, r.target_type, r.target_id, r.reason, r.details, r.created_at, x.excerpt, x.uid, p.display_name
  from public.reports r
  left join lateral (
    select left(po.title || ': ' || po.body, 400) as excerpt, po.author_id as uid from public.posts po where r.target_type='post' and po.id::text = r.target_id
    union all select left(re.body,400), re.author_id from public.replies re where r.target_type='reply' and re.id::text = r.target_id
    union all select left(pr.display_name || ': ' || pr.bio,400), pr.id from public.profiles pr where r.target_type='profile' and pr.id::text = r.target_id
    union all select left(m.headline || ': ' || m.about,400), m.user_id from public.mentor_listings m where r.target_type='mentor' and m.user_id::text = r.target_id
    union all select left(i.message || ' / reply: ' || i.reply,400),
                     case when r.reporter_id = i.sender_id then i.mentor_id else i.sender_id end
              from public.intros i where r.target_type='intro' and i.id::text = r.target_id
  ) x on true
  left join public.profiles p on p.id = x.uid
  where r.status = 'open' order by r.created_at limit 100;
end $$;

-- action: dismiss (restores hidden content) | remove (deletes it) | suspend (hides everything by that member)
create function public.resolve_report(rid uuid, action text) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.reports; uid uuid;
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  if action not in ('dismiss','remove','suspend') then raise exception 'Unknown action'; end if;
  select q.author_id into uid from public.report_queue() q where q.id = rid;
  select * into r from public.reports where id = rid and status = 'open';
  if r.id is null then raise exception 'Already handled'; end if;
  if action = 'dismiss' then
    update public.posts set hidden = false where r.target_type='post' and id::text = r.target_id;
    update public.replies set hidden = false where r.target_type='reply' and id::text = r.target_id;
  elsif action = 'remove' then
    delete from public.posts where r.target_type='post' and id::text = r.target_id;
    delete from public.replies where r.target_type='reply' and id::text = r.target_id;
    delete from public.mentor_listings where r.target_type='mentor' and user_id::text = r.target_id;
    delete from public.intros where r.target_type='intro' and id::text = r.target_id;
  else
    if uid is null then raise exception 'No member is attached to this report'; end if;
    if exists (select 1 from public.staff where user_id = uid) then raise exception 'Staff cannot be suspended here'; end if;
    perform set_config('app.trusted','on',true);
    update public.profiles set suspended = true, verified = false where id = uid;
    perform set_config('app.trusted','off',true);
    update public.posts set hidden = true where author_id = uid;
    update public.replies set hidden = true where author_id = uid;
  end if;
  update public.reports set status = case when action='dismiss' then 'dismissed' else 'actioned' end
   where target_type = r.target_type and target_id = r.target_id and status = 'open';
end $$;

-- ---------- row level security ----------
alter table public.staff enable row level security;
alter table public.profiles enable row level security;
alter table public.verifications enable row level security;
alter table public.mentor_listings enable row level security;
alter table public.intros enable row level security;
alter table public.posts enable row level security;
alter table public.replies enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.videos enable row level security;
alter table public.practice_logs enable row level security;
alter table public.blocked_terms enable row level security;

-- Start from nothing, then grant exactly what each screen needs.
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant usage on schema public to anon, authenticated;

grant execute on function public.is_staff(), public.i_blocked(uuid), public.listing_visible(uuid) to anon, authenticated;
grant execute on function public.can_post(), public.blocked_me(uuid), public.delete_account(),
  public.review_verification(uuid, boolean), public.report_queue(), public.resolve_report(uuid, text) to authenticated;

grant select (id, display_name, role, state, city, bio, verified, created_at) on public.profiles to anon, authenticated;
grant update (display_name, role, state, city, bio) on public.profiles to authenticated;
create policy read_profiles on public.profiles for select using (not suspended or id = auth.uid() or public.is_staff());
create policy edit_own_profile on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and not suspended);

grant select on public.verifications to authenticated;
grant insert (user_id, requested_role, license_state, license_number, work_email, note) on public.verifications to authenticated;
create policy read_verifications on public.verifications for select to authenticated using (user_id = auth.uid() or public.is_staff());
create policy ask_verification on public.verifications for insert to authenticated with check (user_id = auth.uid() and public.can_post());

grant select on public.mentor_listings to anon, authenticated;
grant insert (user_id, headline, about, disciplines, styles, expectations, studio, city, state, website, accepting),
      update (user_id, headline, about, disciplines, styles, expectations, studio, city, state, website, accepting),
      delete on public.mentor_listings to authenticated;
create policy read_listings on public.mentor_listings for select
  using ((public.listing_visible(user_id) and not public.i_blocked(user_id)) or user_id = auth.uid() or public.is_staff());
create policy add_listing on public.mentor_listings for insert to authenticated with check (user_id = auth.uid() and public.listing_visible(user_id));
create policy edit_listing on public.mentor_listings for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and public.can_post());
create policy drop_listing on public.mentor_listings for delete to authenticated using (user_id = auth.uid());

grant select, delete on public.intros to authenticated;
grant insert (sender_id, mentor_id, message, contact), update (status, reply) on public.intros to authenticated;
create policy read_intros on public.intros for select to authenticated
  using (sender_id = auth.uid() or (mentor_id = auth.uid() and not public.i_blocked(sender_id)));
create policy send_intro on public.intros for insert to authenticated with check (
  sender_id = auth.uid() and public.can_post() and public.listing_visible(mentor_id) and not public.blocked_me(mentor_id)
  and exists (select 1 from public.mentor_listings m where m.user_id = mentor_id and m.accepting));
create policy answer_intro on public.intros for update to authenticated using (mentor_id = auth.uid()) with check (mentor_id = auth.uid() and public.can_post());
create policy withdraw_intro on public.intros for delete to authenticated using (sender_id = auth.uid());

grant select on public.posts, public.replies to anon, authenticated;
grant delete on public.posts, public.replies to authenticated;
grant insert (author_id, category, title, body) on public.posts to authenticated;
grant insert (post_id, author_id, body) on public.replies to authenticated;
create policy read_posts on public.posts for select using ((not hidden and not public.i_blocked(author_id)) or author_id = auth.uid() or public.is_staff());
create policy write_posts on public.posts for insert to authenticated with check (author_id = auth.uid() and public.can_post());
create policy delete_posts on public.posts for delete to authenticated using (author_id = auth.uid());
create policy read_replies on public.replies for select using ((not hidden and not public.i_blocked(author_id)) or author_id = auth.uid() or public.is_staff());
create policy write_replies on public.replies for insert to authenticated with check (
  author_id = auth.uid() and public.can_post()
  and exists (select 1 from public.posts p where p.id = post_id and not p.hidden and not public.blocked_me(p.author_id)));
create policy delete_replies on public.replies for delete to authenticated using (author_id = auth.uid());

grant select, delete on public.blocks to authenticated;
grant insert (blocker_id, blocked_id) on public.blocks to authenticated;
create policy own_blocks on public.blocks for all to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

grant insert (reporter_id, target_type, target_id, reason, details) on public.reports to authenticated;
create policy file_report on public.reports for insert to authenticated with check (reporter_id = auth.uid() and public.can_post());

grant select on public.videos to anon, authenticated;
grant insert (title, creator, url, topic, why), delete on public.videos to authenticated;
create policy read_videos on public.videos for select using (true);
create policy add_videos on public.videos for insert to authenticated with check (public.is_staff());
create policy drop_videos on public.videos for delete to authenticated using (public.is_staff());

grant select, delete on public.practice_logs to authenticated;
grant insert (user_id, day, discipline, hours, procedures, supervisor, notes) on public.practice_logs to authenticated;
create policy own_logs on public.practice_logs for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

insert into public.blocked_terms (pattern) values
  ('kill yourself'),('kys'),('n[i1]gg(er|a)s?'),('f[a4]gg?[o0]ts?'),('k[i1]kes?'),('sp[i1]cs?'),('ch[i1]nks?'),
  ('tr[a4]nn(y|ies)'),('r[e3]t[a4]rds?'),('child porn'),('cp links?'),('onlyfans\.com'),('porn'),('nudes'),
  ('buy (meth|cocaine|fentanyl|heroin)');
