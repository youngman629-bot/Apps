\set ON_ERROR_STOP on
set client_min_messages = warning;
create temp table results (name text, ok boolean); grant all on results to anon, authenticated;
create function pg_temp.fails(name text, q text) returns void language plpgsql as $$
declare bad boolean := true; n int;
begin
  begin execute q; get diagnostics n = row_count; bad := n > 0; exception when others then bad := false; end;
  insert into results values (name, not bad);
end $$;
create function pg_temp.is(name text, q text, want text) returns void language plpgsql as $$
declare got text; begin execute q into got; insert into results values (name || ' (got ' || coalesce(got,'null') || ')', got is not distinct from want); end $$;
create function pg_temp.mk(id text, nm text, r text) returns void language sql security definer as
$$ insert into auth.users (id, email, raw_user_meta_data) values (id::uuid, nm||'@x.co',
   jsonb_build_object('display_name',nm,'role',r,'state','MO','adult','true','agreed','true')) $$;
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'
\set C '00000000-0000-0000-0000-00000000000c'
\set D '00000000-0000-0000-0000-00000000000d'
\set S '00000000-0000-0000-0000-00000000000e'
select pg_temp.mk(:'A','Alice','artist'), pg_temp.mk(:'B','Bobby','apprentice'), pg_temp.mk(:'C','Casey','guardian'), pg_temp.mk(:'D','Inspector','oversight'), pg_temp.mk(:'S','Staffer','member');
insert into staff values (:'S');
select pg_temp.is('oversight cannot be self-assigned at signup', $$select role::text from profiles where display_name='Inspector'$$, 'member');
select pg_temp.fails('under-18 signup refused', $$insert into auth.users(raw_user_meta_data) values ('{"display_name":"Kid","agreed":"true"}')$$);

set role authenticated; set request.uid = :'A';
select pg_temp.fails('cannot self-verify', $$update profiles set verified=true where display_name='Alice'$$);
select pg_temp.fails('cannot self-promote to oversight', $$update profiles set role='oversight' where display_name='Alice'$$);
select pg_temp.fails('cannot edit another profile', $$update profiles set bio='x' where display_name='Bobby'$$);
select pg_temp.fails('cannot read suspended flag', $$select suspended from profiles$$);
select pg_temp.fails('cannot become staff', $$insert into staff values ('00000000-0000-0000-0000-00000000000a')$$);
select pg_temp.fails('unverified artist cannot list as mentor', $$insert into mentor_listings(user_id,headline,about,disciplines,city,state) values ('00000000-0000-0000-0000-00000000000a','Apprentice wanted','A forty character minimum description of the seat.','{tattoo}','KC','MO')$$);
select pg_temp.fails('artist verification needs a license number', $$insert into verifications(user_id,requested_role) values ('00000000-0000-0000-0000-00000000000a','mentor')$$);
insert into verifications(user_id,requested_role,license_number) values (:'A','mentor','123');
select pg_temp.fails('cannot approve own verification', $$select review_verification((select id from verifications limit 1), true)$$);
select pg_temp.fails('cannot open report queue', $$select * from report_queue()$$);
insert into posts(author_id,category,title,body) values (:'A','technique','Clean lines on ribs','How are you stretching for long pulls?');
select pg_temp.fails('cannot post as someone else', $$insert into posts(author_id,category,title,body) values ('00000000-0000-0000-0000-00000000000b','technique','Spoofed post','Spoofed body text')$$);
select pg_temp.fails('filter blocks slurs', $$insert into posts(author_id,category,title,body) values ('00000000-0000-0000-0000-00000000000a','technique','Some title','you should kys right now')$$);

set request.uid = :'D';
select pg_temp.fails('oversight needs a government email', $$insert into verifications(user_id,requested_role,work_email) values ('00000000-0000-0000-0000-00000000000d','oversight','me@gmail.com')$$);
select pg_temp.fails('lookalike government email refused', $$insert into verifications(user_id,requested_role,work_email) values ('00000000-0000-0000-0000-00000000000d','oversight','me@pr.mo.gov.evil.com')$$);
select pg_temp.fails('public .us domain refused', $$insert into verifications(user_id,requested_role,work_email) values ('00000000-0000-0000-0000-00000000000d','oversight','me@anyone.us')$$);
insert into verifications(user_id,requested_role,work_email) values (:'D','oversight','me@pr.mo.gov');
select pg_temp.is('cannot see others'' verifications', 'select count(*)::text from verifications', '1');

set request.uid = :'S';
select review_verification(id, true) from verifications;
select pg_temp.is('approval grants oversight', $$select role||' '||verified from profiles where display_name='Inspector'$$, 'oversight true');
set request.uid = :'D';
update profiles set display_name='Someone Else' where id = :'D';
select pg_temp.is('renaming clears an oversight badge', $$select role||' '||verified from profiles where display_name='Someone Else'$$, 'member false');

set request.uid = :'A';
insert into mentor_listings(user_id,headline,about,disciplines,city,state) values (:'A','Apprentice seat open','A forty character minimum description of the seat.','{tattoo}','KC','MO');
set request.uid = :'B';
select pg_temp.is('verified listing is public', 'select count(*)::text from mentor_listings', '1');
insert into intros(sender_id,mentor_id,message,contact) values (:'B',:'A','I have been drawing for two years and want to learn properly.','b@x.co');
insert into practice_logs(user_id,day,discipline,hours,procedures) values (:'B','2027-01-01','tattoo',3,1);
insert into replies(post_id,author_id,body) select id, :'B', 'Three point stretch.' from posts;
select pg_temp.fails('sender cannot accept own intro', $$update intros set status='accepted'$$);
select pg_temp.fails('cannot un-hide or hide posts', $$update posts set hidden=true$$);
select pg_temp.fails('cannot delete another member''s post', $$delete from posts$$);
set request.uid = :'C';
select pg_temp.is('intros are private', 'select count(*)::text from intros', '0');
select pg_temp.is('practice logs are private', 'select count(*)::text from practice_logs', '0');
select pg_temp.fails('reports are not readable', $$select * from reports$$);
insert into blocks(blocker_id,blocked_id) values (:'C',:'A');
select pg_temp.is('block hides posts', 'select count(*)::text from posts', '0');
select pg_temp.is('block hides listing', 'select count(*)::text from mentor_listings', '0');
set request.uid = :'A';
insert into blocks(blocker_id,blocked_id) values (:'A',:'B');
set request.uid = :'B';
select pg_temp.fails('blocked member cannot reply', $$insert into replies(post_id,author_id,body) select id,'00000000-0000-0000-0000-00000000000b','again' from posts$$);
reset role; select id as pid from posts \gset
set role authenticated;
set request.uid = :'B'; insert into reports(reporter_id,target_type,target_id,reason) values (:'B','post',:'pid','Spam');
set request.uid = :'D'; insert into reports(reporter_id,target_type,target_id,reason) values (:'D','post',:'pid','Spam');
select pg_temp.is('two reports do not hide', 'select count(*)::text from posts', '1');
set request.uid = :'C'; insert into reports(reporter_id,target_type,target_id,reason) values (:'C','post',:'pid','Spam');
set request.uid = :'D'; select pg_temp.is('three reports hide the post', 'select count(*)::text from posts', '0');
set request.uid = :'S';
select pg_temp.is('staff queue shows author', 'select author_name from report_queue() limit 1', 'Alice');
select resolve_report((select id from report_queue() limit 1),'dismiss');
set request.uid = :'D'; select pg_temp.is('dismiss restores the post', 'select count(*)::text from posts', '1');
insert into reports(reporter_id,target_type,target_id,reason) values (:'D','profile',:'A','Harassment');
select pg_temp.fails('non-staff cannot add videos', $$insert into videos(title,creator,url,topic) values ('abc','me','https://youtu.be/1','hygiene')$$);
set request.uid = :'S'; select resolve_report((select id from report_queue() limit 1),'suspend');
set request.uid = :'A';
select pg_temp.fails('suspended member cannot post', $$insert into posts(author_id,category,title,body) values ('00000000-0000-0000-0000-00000000000a','technique','Hello again','Trying to post again')$$);
set role anon; set request.uid = '';
select pg_temp.is('guest cannot see suspended listing', 'select count(*)::text from mentor_listings', '0');
select pg_temp.fails('guest cannot post', $$insert into posts(author_id,category,title,body) values ('00000000-0000-0000-0000-00000000000b','technique','Guest post','Guest body text')$$);
select pg_temp.fails('guest cannot delete accounts', $$select delete_account()$$);
set role authenticated; set request.uid = :'B'; select delete_account();
reset role;
select pg_temp.is('deleting an account removes its data', $$select ((select count(*) from profiles where id='00000000-0000-0000-0000-00000000000b')+(select count(*) from intros)+(select count(*) from practice_logs)+(select count(*) from replies))::text$$, '0');
select case when ok then 'ok  ' else 'FAIL' end, name from results order by ok, name;
do $$ begin if exists (select 1 from results where not ok) then raise exception 'failures'; end if; end $$;
